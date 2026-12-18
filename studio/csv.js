// Pasted or uploaded item lists: name, price, category, unit, description, badge. The header row
// is optional. Quoted fields may hold commas and doubled quotes; tabs work too, so a range
// copied from a spreadsheet can be pasted as it is.

export function parseCsv(text) {
  const rows = []
  let row = []
  let field = ''
  let quoted = false
  const delimiter = text.includes('\t') && !text.includes(',') ? '\t' : ','
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (c === '"') quoted = false
      else field += c
    } else if (c === '"' && field === '') quoted = true
    else if (c === delimiter) {
      row.push(field)
      field = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else field += c
  }
  row.push(field)
  rows.push(row)
  return rows.filter((r) => r.some((f) => f.trim() !== ''))
}

const COLUMNS = ['name', 'price', 'category', 'unit', 'description', 'badge', 'mrp']

/** -> { items: [{name, price, category, unit, description, badge}], skipped: number } */
export function itemsFromCsv(text) {
  let rows = parseCsv(String(text))
  if (rows.length && rows[0][0].trim().toLowerCase() === 'name') rows = rows.slice(1)
  const items = []
  let skipped = 0
  for (const r of rows) {
    const cell = (i) => (r[i] ?? '').trim()
    const price = Number(cell(1).replace(/[^0-9.]/g, ''))
    if (!cell(0) || !/\d/.test(cell(1)) || !Number.isFinite(price)) {
      skipped++
      continue
    }
    const item = {}
    COLUMNS.forEach((key, i) => (item[key] = key === 'price' ? price : key === 'mrp' ? Number(cell(i).replace(/[^0-9.]/g, '')) || 0 : cell(i)))
    items.push(item)
  }
  return { items, skipped }
}

export function itemsToCsv(items) {
  const quote = (v) => (/[",\n\r\t]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v))
  const lines = [COLUMNS.join(',')]
  for (const it of items) lines.push(COLUMNS.map((k) => quote(it[k] ?? '')).join(','))
  return lines.join('\n') + '\n'
}
