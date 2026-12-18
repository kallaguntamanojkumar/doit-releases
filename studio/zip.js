// A small ZIP writer and reader, so the studio needs no library. The writer stores files
// uncompressed (the images are already compressed, the text is small). The reader also opens
// archives made by Finder, Explorer or `zip`, which deflate their files: it inflates them with
// the browser's DecompressionStream. A zip a visitor uploads is untrusted, so the reader caps
// the number of files and their sizes, and refuses names that climb out of the folder.

export const LIMITS = {
  entries: 600,
  entryBytes: 12 * 1024 * 1024,
  totalBytes: 48 * 1024 * 1024
}

const enc = new TextEncoder()
const dec = new TextDecoder('utf-8', { fatal: false })

let table
function crcTable() {
  if (table) return table
  table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
}

export function crc32(bytes) {
  const t = crcTable()
  let c = 0xffffffff
  for (let i = 0; i < bytes.length; i++) c = t[(c ^ bytes[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function dosDateTime(date) {
  const year = Math.max(1980, date.getFullYear())
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1)
  const day = ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()
  return { time, day }
}

/** files: [{ path, data: string | Uint8Array }] -> Uint8Array of a .zip */
export function writeZip(files, date = new Date()) {
  const { time, day } = dosDateTime(date)
  const parts = []
  const central = []
  let offset = 0
  for (const file of files) {
    const name = enc.encode(file.path)
    const data = typeof file.data === 'string' ? enc.encode(file.data) : file.data
    const crc = crc32(data)
    const local = new DataView(new ArrayBuffer(30))
    local.setUint32(0, 0x04034b50, true)
    local.setUint16(4, 20, true)
    local.setUint16(6, 0x0800, true) // names are UTF-8
    local.setUint16(8, 0, true) // stored
    local.setUint16(10, time, true)
    local.setUint16(12, day, true)
    local.setUint32(14, crc, true)
    local.setUint32(18, data.length, true)
    local.setUint32(22, data.length, true)
    local.setUint16(26, name.length, true)
    local.setUint16(28, 0, true)
    parts.push(new Uint8Array(local.buffer), name, data)

    const entry = new DataView(new ArrayBuffer(46))
    entry.setUint32(0, 0x02014b50, true)
    entry.setUint16(4, 20, true)
    entry.setUint16(6, 20, true)
    entry.setUint16(8, 0x0800, true)
    entry.setUint16(10, 0, true)
    entry.setUint16(12, time, true)
    entry.setUint16(14, day, true)
    entry.setUint32(16, crc, true)
    entry.setUint32(20, data.length, true)
    entry.setUint32(24, data.length, true)
    entry.setUint16(28, name.length, true)
    entry.setUint32(42, offset, true)
    central.push(new Uint8Array(entry.buffer), name)
    offset += 30 + name.length + data.length
  }
  let centralSize = 0
  for (const p of central) centralSize += p.length
  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true)
  end.setUint16(8, files.length, true)
  end.setUint16(10, files.length, true)
  end.setUint32(12, centralSize, true)
  end.setUint32(16, offset, true)
  const all = [...parts, ...central, new Uint8Array(end.buffer)]
  const out = new Uint8Array(offset + centralSize + 22)
  let at = 0
  for (const p of all) {
    out.set(p, at)
    at += p.length
  }
  return out
}

function cleanName(raw) {
  const name = raw.replace(/\\/g, '/')
  if (name.startsWith('/') || /^[a-zA-Z]:/.test(name)) throw new Error('The zip has a file with an absolute path.')
  const parts = name.split('/').filter((p) => p !== '' && p !== '.')
  if (parts.includes('..')) throw new Error('The zip has a file that points outside its folder.')
  return parts.join('/')
}

async function inflate(bytes, limit) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
  const reader = stream.getReader()
  const chunks = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > limit) {
      await reader.cancel()
      throw new Error('A file in the zip is larger than it says, so the zip was not opened.')
    }
    chunks.push(value)
  }
  const out = new Uint8Array(size)
  let at = 0
  for (const c of chunks) {
    out.set(c, at)
    at += c.length
  }
  return out
}

/** bytes -> Map(path -> Uint8Array). Folders and macOS metadata are left out. */
export async function readZip(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let eocd = -1
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 65535); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i
      break
    }
  }
  if (eocd < 0) throw new Error('This is not a zip file.')
  const count = view.getUint16(eocd + 10, true)
  const cdSize = view.getUint32(eocd + 12, true)
  let at = view.getUint32(eocd + 16, true)
  if (count === 0xffff || at === 0xffffffff || cdSize === 0xffffffff) {
    throw new Error('Zips this large are not supported.')
  }
  if (count > LIMITS.entries) throw new Error('The zip has too many files.')
  if (at + cdSize > bytes.length) throw new Error('The zip is damaged.')

  const out = new Map()
  let total = 0
  for (let n = 0; n < count; n++) {
    if (at + 46 > bytes.length || view.getUint32(at, true) !== 0x02014b50) throw new Error('The zip is damaged.')
    const flags = view.getUint16(at + 8, true)
    const method = view.getUint16(at + 10, true)
    const compressed = view.getUint32(at + 20, true)
    const size = view.getUint32(at + 24, true)
    const nameLen = view.getUint16(at + 28, true)
    const extraLen = view.getUint16(at + 30, true)
    const commentLen = view.getUint16(at + 32, true)
    const local = view.getUint32(at + 42, true)
    const rawName = dec.decode(bytes.subarray(at + 46, at + 46 + nameLen))
    at += 46 + nameLen + extraLen + commentLen

    const name = cleanName(rawName)
    if (rawName.endsWith('/') || name === '') continue
    if (name.startsWith('__MACOSX/') || name.split('/').pop() === '.DS_Store') continue
    if (flags & 1) throw new Error('The zip is password-protected.')
    if (size > LIMITS.entryBytes) throw new Error('A file in the zip is too large.')
    total += size
    if (total > LIMITS.totalBytes) throw new Error('The zip is too large.')
    if (local + 30 > bytes.length || view.getUint32(local, true) !== 0x04034b50) throw new Error('The zip is damaged.')
    const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true)
    if (start + compressed > bytes.length) throw new Error('The zip is damaged.')
    const raw = bytes.subarray(start, start + compressed)
    let data
    if (method === 0) data = raw.slice()
    else if (method === 8) data = await inflate(raw, size)
    else throw new Error('The zip uses a compression this page cannot open.')
    if (data.length !== size) throw new Error('The zip is damaged.')
    out.set(name, data)
  }
  return out
}
