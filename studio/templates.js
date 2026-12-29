// The starting points, and the one place a project's settings are made safe. `normalize` runs on
// everything the generator reads, including a config imported from a zip someone else made, so
// the rest of the studio can trust its shape.

import { TEMPLATES } from './catalog.js'

export const SCHEMA_VERSION = 1
export const PROJECT_FILE = 'doit-studio.json'
export const MAX_ITEMS = 300

export { TEMPLATES }

export const DEFAULT_COLOR = '#2563eb'

function str(v, max) {
  return String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, max).trim()
}

export const LAYOUTS = ['store', 'menu', 'services']
export const STYLES = ['modern', 'elegant', 'bold']

function rating(v) {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 && n <= 5 ? Math.round(n * 10) / 10 : 0
}

function catImages(v) {
  const out = {}
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out
  for (const [name, path] of Object.entries(v).slice(0, 24)) {
    const key = str(name, 40)
    if (key && validImagePath(path)) out[key] = path
  }
  return out
}

function money(v) {
  const n = Number(v)
  return Number.isFinite(n) && n >= 0 && n < 1e9 ? Math.round(n * 100) / 100 : 0
}

export function slug(text, fallback = 'my-website') {
  const s = String(text ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
  return s || fallback
}

const IMAGE_PATH = /^assets\/[a-z0-9][a-z0-9._-]{0,60}\.(webp|jpg|png)$/

export function validImagePath(p) {
  return typeof p === 'string' && IMAGE_PATH.test(p)
}

/** Any object (a template, a draft, an imported file) -> a config of the exact shape the studio uses. */
export function normalize(input) {
  const src = input && typeof input === 'object' ? input : {}
  const b = src.business && typeof src.business === 'object' ? src.business : {}
  const o = src.ordering && typeof src.ordering === 'object' ? src.ordering : {}
  const template = Object.hasOwn(TEMPLATES, src.template) ? src.template : 'business'
  const upi = str(o.upi, 60)
  const seen = new Set()
  const items = (Array.isArray(src.items) ? src.items : []).slice(0, MAX_ITEMS).map((it, i) => {
    const raw = it && typeof it === 'object' ? it : {}
    let id = slug(raw.id, 'item-' + (i + 1))
    while (seen.has(id)) id += '-' + (i + 1)
    seen.add(id)
    const price = money(raw.price)
    const mrp = money(raw.mrp)
    return {
      id,
      name: str(raw.name, 80) || 'Item ' + (i + 1),
      price,
      mrp: mrp > price ? mrp : 0,
      rating: rating(raw.rating),
      unit: str(raw.unit, 24),
      category: str(raw.category, 40),
      description: str(raw.description, 240),
      badge: str(raw.badge, 40),
      emoji: Array.from(str(raw.emoji, 16)).slice(0, 2).join(''),
      image: validImagePath(raw.image) ? raw.image : '',
      available: raw.available !== false
    }
  })
  return {
    version: SCHEMA_VERSION,
    template,
    business: {
      name: str(b.name, 60) || 'My business',
      tagline: str(b.tagline, 120),
      heading: str(b.heading, 60),
      banner: str(b.banner, 80),
      offer: str(b.offer, 100),
      perks: (Array.isArray(b.perks) ? b.perks : []).map((p) => str(p, 60)).filter(Boolean).slice(0, 4),
      layout: LAYOUTS.includes(b.layout) ? b.layout : o.cart === false ? 'services' : 'store',
      style: STYLES.includes(b.style) ? b.style : 'modern',
      about: str(b.about, 600),
      logo: validImagePath(b.logo) ? b.logo : '',
      hero: validImagePath(b.hero) ? b.hero : '',
      catImages: catImages(b.catImages),
      color: /^#[0-9a-fA-F]{6}$/.test(b.color) ? b.color.toLowerCase() : DEFAULT_COLOR,
      currency: str(b.currency, 4) || '₹',
      phone: str(b.phone, 24).replace(/[^0-9+()\- ]/g, ''),
      whatsapp: str(b.whatsapp, 24).replace(/\D/g, '').slice(0, 15),
      email: /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(str(b.email, 120)) ? str(b.email, 120) : '',
      address: str(b.address, 160),
      hours: str(b.hours, 120)
    },
    ordering: {
      cart: o.cart !== false,
      whatsapp: o.whatsapp !== false,
      email: o.email === true,
      upi: /^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(upi) ? upi : ''
    },
    items
  }
}

/** A fresh config for a template, with its sample items. */
export function fromTemplate(id) {
  const t = TEMPLATES[id]
  const cfg = t.config
  return normalize({
    template: id,
    business: { ...cfg.business, ...stockPaths(cfg.stock), phone: '', whatsapp: '', email: '' },
    ordering: cfg.ordering,
    items: cfg.items.map(([name, price, category, unit, description, badge, emoji, mrp], i) => ({
      id: slug(name, 'item-' + (i + 1)),
      name,
      price,
      mrp: mrp || 0,
      category,
      unit,
      description,
      badge,
      emoji
    }))
  })
}

/** A template's stock photos -> the project paths they get once copied into the project. */
function stockPaths(stock) {
  if (!stock) return {}
  const catImages = {}
  for (const name of Object.keys(stock.cats ?? {})) catImages[name] = 'assets/cat-' + slug(name, 'category') + '.webp'
  return { hero: stock.hero ? 'assets/hero.webp' : '', catImages }
}

/** [{ path, url }]: where each stock photo of a template lives, to copy into a new project. */
export function stockFiles(id) {
  const stock = TEMPLATES[id]?.config.stock
  if (!stock) return []
  const paths = stockPaths(stock)
  const files = []
  if (stock.hero) files.push({ path: paths.hero, url: 'stock/' + stock.hero })
  for (const [name, file] of Object.entries(stock.cats ?? {})) files.push({ path: paths.catImages[name], url: 'stock/' + file })
  return files
}
