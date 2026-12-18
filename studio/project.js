// Opening and saving a project: the zip a visitor downloads is the whole project, so uploading
// it again brings the studio back to where they left off.

import { readZip, writeZip } from './zip.js'
import { buildProject } from './generate.js'
import { normalize, validImagePath, PROJECT_FILE } from './templates.js'

function sniff(path, b) {
  const ext = path.split('.').pop()
  if (ext === 'png') return b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47
  if (ext === 'jpg') return b[0] === 0xff && b[1] === 0xd8
  if (ext === 'webp') return b.length > 12 && String.fromCharCode(...b.subarray(0, 4)) === 'RIFF' && String.fromCharCode(...b.subarray(8, 12)) === 'WEBP'
  return false
}

/** zip bytes -> { config, images: Map, warnings: string[] }. Throws a sentence a visitor can read. */
export async function openProject(bytes) {
  const files = await readZip(bytes)
  // A folder zipped by Finder or Explorer has the project one level down.
  const found = [...files.keys()].filter((n) => n === PROJECT_FILE || n.endsWith('/' + PROJECT_FILE))
  if (!found.length) {
    throw new Error(`This zip has no ${PROJECT_FILE}, so it was not made by doIT Studio. Pick the zip you downloaded from the studio.`)
  }
  found.sort((a, b) => a.length - b.length)
  const root = found[0].slice(0, found[0].length - PROJECT_FILE.length)
  let raw
  try {
    raw = JSON.parse(new TextDecoder().decode(files.get(found[0])))
  } catch {
    throw new Error(`${PROJECT_FILE} in this zip is damaged.`)
  }
  const config = normalize(raw)
  const images = new Map()
  const warnings = []
  const want = new Set([config.business.logo, config.business.hero, ...Object.values(config.business.catImages), ...config.items.map((i) => i.image)].filter(Boolean))
  for (const path of want) {
    const data = validImagePath(path) ? files.get(root + path) : undefined
    if (data && sniff(path, data)) images.set(path, data)
    else warnings.push(`A picture (${path}) is missing from the zip and was left out.`)
  }
  const dropped = (p) => p && !images.has(p)
  if (dropped(config.business.logo)) config.business.logo = ''
  if (dropped(config.business.hero)) config.business.hero = ''
  for (const [k, p] of Object.entries(config.business.catImages)) if (dropped(p)) delete config.business.catImages[k]
  for (const it of config.items) if (dropped(it.image)) it.image = ''
  return { config, images, warnings }
}

/** config + images -> zip bytes */
export function saveProject(config, images) {
  return writeZip(buildProject(config, images))
}
