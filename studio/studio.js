// doIT Studio: the page. Everything runs in the browser; nothing is uploaded. All text a visitor
// types, or reads from a zip they open, is put on the page with textContent, never innerHTML.

import { TEMPLATES, fromTemplate, normalize, slug, MAX_ITEMS, stockFiles } from './templates.js'
import { buildProject, mimeFor } from './generate.js'
import { openProject, saveProject } from './project.js'
import { itemsFromCsv } from './csv.js'
import { LIMITS } from './zip.js'
import * as auth from './auth.js'

const $ = (id) => document.getElementById(id)

function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue
    if (k === 'class') e.className = v
    else if (k.startsWith('on')) e.addEventListener(k.slice(2).toLowerCase(), v)
    else if (k === 'value') e.value = v
    else if (k === 'checked') e.checked = !!v
    else e.setAttribute(k, v === true ? '' : v)
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) e.append(kid.nodeType ? kid : document.createTextNode(String(kid)))
  return e
}

const state = {
  config: null,
  images: new Map(), // path -> Uint8Array
  tab: 'shop',
  dirty: false,
  openItems: new Set(),
  nextId: 1,
  cloudId: null // the saved project being edited, when it came from or went to the account
}

// ---------- status ----------
function say(message, isError = false) {
  const s = $('status')
  s.textContent = message
  s.className = 'status' + (isError ? ' error' : '')
  s.hidden = !message
}

// ---------- views ----------
function show(view) {
  $('start').hidden = view !== 'start'
  $('edit').hidden = view !== 'edit'
  $('bar-actions').hidden = view !== 'edit'
  $('next').hidden = true
  if (view === 'start') {
    state.config = null
    state.images = new Map()
    state.dirty = false
    state.cloudId = null
    say('')
    renderSaved()
  }
}

function startProject(config, images = new Map(), cloudId = null) {
  state.cloudId = cloudId
  state.config = config
  state.images = images
  state.dirty = false
  state.tab = 'shop'
  state.openItems = new Set()
  show('edit')
  $('save-online').hidden = !auth.session()
  renderTabs()
  renderPanel()
  refreshPreview()
}

// ---------- start page ----------
for (const t of Object.values(TEMPLATES)) {
  $('templates').append(
    h(
      'li',
      {},
      h(
        'button',
        {
          type: 'button',
          class: 'tcard',
          onClick: async () => {
            if (state.dirty && !confirm('Start over? Changes you have not downloaded will be lost.')) return
            say('')
            const cfg = fromTemplate(t.id)
            const images = new Map()
            for (const f of stockFiles(t.id)) {
              try {
                const res = await fetch(f.url)
                if (res.ok) images.set(f.path, new Uint8Array(await res.arrayBuffer()))
              } catch {
                /* offline: the template works without its photos */
              }
            }
            if (cfg.business.hero && !images.has(cfg.business.hero)) cfg.business.hero = ''
            for (const [k, p] of Object.entries(cfg.business.catImages)) if (!images.has(p)) delete cfg.business.catImages[k]
            startProject(cfg, images)
          }
        },
        h('span', { class: 'icon', 'aria-hidden': 'true' }, t.icon),
        h('strong', {}, t.name),
        h('span', { class: 'blurb' }, t.blurb)
      )
    )
  )
}

$('back').addEventListener('click', () => {
  if (state.dirty && !confirm('Go back to the templates? Changes you have not downloaded will be lost.')) return
  show('start')
})

// ---------- opening a project ----------
async function openFile(file) {
  if (!file) return
  if (file.size > LIMITS.totalBytes) return say('That file is too large to be a studio project.', true)
  if (state.dirty && !confirm('Open another project? Changes you have not downloaded will be lost.')) return
  try {
    const { config, images, warnings } = await openProject(new Uint8Array(await file.arrayBuffer()))
    startProject(config, images)
    say(warnings.length ? warnings.join(' ') : 'Project opened. Change anything, then download it again.', warnings.length > 0)
  } catch (err) {
    say(err instanceof Error ? err.message : 'That zip could not be opened.', true)
  }
}
for (const id of ['open-file', 'open-file-edit']) {
  $(id).addEventListener('change', (e) => {
    openFile(e.target.files[0])
    e.target.value = ''
  })
}
const drop = $('drop')
document.addEventListener('dragover', (e) => {
  if (!$('start').hidden) {
    e.preventDefault()
    drop.classList.add('drag')
  }
})
document.addEventListener('dragleave', () => drop.classList.remove('drag'))
document.addEventListener('drop', (e) => {
  drop.classList.remove('drag')
  if ($('start').hidden) return
  e.preventDefault()
  openFile(e.dataTransfer?.files?.[0])
})

// ---------- downloading ----------
$('download').addEventListener('click', () => {
  try {
    const bytes = saveProject(state.config, state.images)
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/zip' }))
    const a = h('a', { href: url, download: slug(state.config.business.name) + '-website.zip' })
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
    state.dirty = false
    say('')
    $('next').hidden = false
  } catch (err) {
    say('The project could not be built: ' + (err instanceof Error ? err.message : String(err)), true)
  }
})
$('next-close').addEventListener('click', () => ($('next').hidden = true))
window.addEventListener('beforeunload', (e) => {
  if (state.dirty) e.preventDefault()
})

// ---------- preview ----------
let previewUrls = []
let previewTimer
function refreshPreview() {
  clearTimeout(previewTimer)
  previewTimer = setTimeout(() => {
    const made = []
    const urlFor = (path, data, mime) => {
      const url = URL.createObjectURL(new Blob([data], { type: mime }))
      made.push(url)
      return url
    }
    const [index] = buildProject(state.config, state.images, { urlFor })
    $('frame').src = urlFor('index.html', index.data, 'text/html')
    for (const u of previewUrls) URL.revokeObjectURL(u)
    previewUrls = made
  }, 250)
}
function changed() {
  state.dirty = true
  refreshPreview()
}
for (const size of ['phone', 'wide']) {
  $('size-' + size).addEventListener('click', () => {
    $('frame-wrap').dataset.size = size
    $('size-phone').setAttribute('aria-pressed', String(size === 'phone'))
    $('size-wide').setAttribute('aria-pressed', String(size === 'wide'))
  })
}

// ---------- pictures ----------
async function shrink(file, max) {
  if (!file.type.startsWith('image/')) throw new Error('Choose a picture (JPEG, PNG or WebP).')
  if (file.size > 20 * 1024 * 1024) throw new Error('That picture is too large. Choose one under 20 MB.')
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close?.()
  let blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.82))
  if (!blob || blob.type !== 'image/webp') blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.85))
  return { bytes: new Uint8Array(await blob.arrayBuffer()), ext: blob.type === 'image/webp' ? 'webp' : 'jpg' }
}

function pictureControl({ current, max, stem, emoji, set, label }) {
  const holder = h('div', { class: 'pic-row' })
  const render = () => {
    holder.textContent = ''
    const path = current()
    const thumb = h('span', { class: 'thumb', 'aria-hidden': 'true' })
    if (path && state.images.has(path)) {
      const url = URL.createObjectURL(new Blob([state.images.get(path)], { type: mimeFor(path) }))
      const img = h('img', { class: 'thumb', alt: '', src: url })
      img.addEventListener('load', () => URL.revokeObjectURL(url))
      holder.append(img)
    } else {
      thumb.textContent = emoji?.() || '🖼️'
      holder.append(thumb)
    }
    const input = h('input', {
      class: 'file',
      type: 'file',
      accept: 'image/*',
      'aria-label': label,
      onChange: async (e) => {
        const file = e.target.files[0]
        e.target.value = ''
        if (!file) return
        try {
          const { bytes, ext } = await shrink(file, max)
          const old = current()
          if (old) state.images.delete(old)
          const name = `assets/${stem()}-${state.nextId++}.${ext}`
          state.images.set(name, bytes)
          set(name)
          say('')
          changed()
          render()
        } catch (err) {
          say(err instanceof Error ? err.message : 'That picture could not be used.', true)
        }
      }
    })
    holder.append(h('label', { class: 'btn small' }, path ? 'Change picture' : 'Add a picture', input))
    if (path) {
      holder.append(
        h(
          'button',
          {
            type: 'button',
            class: 'btn small ghost',
            onClick: () => {
              state.images.delete(current())
              set('')
              changed()
              render()
            }
          },
          'Remove'
        )
      )
    }
  }
  render()
  return holder
}

// ---------- form pieces ----------
function field(label, control, hint) {
  return h('label', { class: 'field' }, h('span', {}, label), control, hint ? h('small', {}, hint) : null)
}
function text(obj, key, { type = 'text', ...rest } = {}) {
  return h('input', {
    type,
    value: obj[key],
    ...rest,
    onInput: (e) => {
      obj[key] = e.target.value
      changed()
    }
  })
}
function choose(obj, key, options) {
  const sel = h('select', { onChange: (e) => { obj[key] = e.target.value; changed() } }, options.map(([v, label]) => h('option', { value: v }, label)))
  sel.value = obj[key]
  return sel
}
function area(obj, key, rows = 3) {
  return h('textarea', {
    rows,
    value: obj[key],
    onInput: (e) => {
      obj[key] = e.target.value
      changed()
    }
  })
}
function check(obj, key, label, hint, after) {
  return h(
    'label',
    { class: 'check' },
    h('input', {
      type: 'checkbox',
      checked: obj[key],
      onChange: (e) => {
        obj[key] = e.target.checked
        changed()
        after?.()
      }
    }),
    h('span', {}, label, hint ? h('small', {}, hint) : null)
  )
}

// ---------- tabs ----------
const TABS = [
  ['shop', 'Shop'],
  ['items', 'Items'],
  ['ordering', 'Ordering']
]
function renderTabs() {
  const tabs = $('tabs')
  tabs.textContent = ''
  for (const [id, label] of TABS) {
    tabs.append(
      h(
        'button',
        {
          type: 'button',
          role: 'tab',
          'aria-selected': String(state.tab === id),
          onClick: () => {
            state.tab = id
            renderTabs()
            renderPanel()
          }
        },
        id === 'items' ? `${state.config.ordering.cart ? 'Products' : 'Services'} (${state.config.items.length})` : label
      )
    )
  }
}

function renderPanel() {
  const panel = $('panel')
  panel.textContent = ''
  panel.append(...{ shop: shopPanel, items: itemsPanel, ordering: orderingPanel }[state.tab]())
}

function categoryPhotos(b) {
  const names = [...new Set(state.config.items.map((i) => i.category).filter(Boolean))]
  if (names.length < 3 || b.layout !== 'store') return []
  return [
    h('p', { class: 'muted' }, 'Category pictures (shown as round tiles on the front page)'),
    ...names.slice(0, 12).map((name) =>
      field(
        name,
        pictureControl({
          current: () => b.catImages[name] ?? '',
          max: 360,
          stem: () => 'cat-' + slug(name, 'category'),
          set: (p) => (p ? (b.catImages[name] = p) : delete b.catImages[name]),
          label: 'Picture for ' + name
        })
      )
    )
  ]
}

function perkFields(b) {
  while (b.perks.length < 4) b.perks.push('')
  return [0, 1, 2, 3].map((i) => field(i === 0 ? 'Promises under the banner' : '', text(b.perks, i, { maxlength: 60, placeholder: ['Free delivery', 'Easy returns', 'Pay on delivery', 'Genuine products'][i] })))
}

function shopPanel() {
  const b = state.config.business
  return [
    field('Shop name', text(b, 'name', { maxlength: 60 })),
    field('Tagline', text(b, 'tagline', { maxlength: 120 }), 'One line under the name.'),
    field('Heading above the list', text(b, 'heading', { maxlength: 60 })),
    field('Banner headline', text(b, 'banner', { maxlength: 80 }), 'The big line on the front page.'),
    field('Offer strip', text(b, 'offer', { maxlength: 100, placeholder: 'Free delivery above ₹499' }), 'A thin bar at the very top. Leave empty to hide it.'),
    h(
      'div',
      { class: 'row' },
      field('Layout', choose(b, 'layout', [['store', 'Online store (photo cards)'], ['menu', 'Menu list (food)'], ['services', 'Services (booking)']])),
      field('Style', choose(b, 'style', [['modern', 'Modern'], ['elegant', 'Elegant (serif)'], ['bold', 'Bold (dark header)']]))
    ),
    field(
      'Logo',
      pictureControl({ current: () => b.logo, max: 256, stem: () => 'logo', set: (p) => (b.logo = p), label: 'Logo picture' })
    ),
    h('div', { class: 'row' }, field('Colour', text(b, 'color', { type: 'color' })), field('Currency', text(b, 'currency', { maxlength: 4, list: 'currencies' }))),
    h('datalist', { id: 'currencies' }, ['₹', '$', '€', '£', 'Rs'].map((c) => h('option', { value: c }))),
    field(
      'Banner photo',
      pictureControl({ current: () => b.hero, max: 1400, stem: () => 'hero', set: (p) => (b.hero = p), label: 'Banner photo' }),
      'A wide picture behind the headline on the front page.'
    ),
    ...categoryPhotos(b),
    field('About', area(b, 'about', 4)),
    ...perkFields(b),
    h('hr'),
    field('WhatsApp number', text(b, 'whatsapp', { type: 'tel', inputmode: 'numeric' }), 'With the country code and no + or spaces, such as 919876543210. Orders are sent here.'),
    field('Phone', text(b, 'phone', { type: 'tel' })),
    field('Email', text(b, 'email', { type: 'email' })),
    field('Address', text(b, 'address', { maxlength: 160 })),
    field('Opening hours', text(b, 'hours', { maxlength: 120 }))
  ]
}

// ---------- items ----------
function newItem() {
  const cfg = state.config
  const last = cfg.items[cfg.items.length - 1]
  let n = cfg.items.length + 1
  let id = 'item-' + n
  while (cfg.items.some((i) => i.id === id)) id = 'item-' + ++n
  return { id, name: 'New item', price: 0, mrp: 0, rating: 0, unit: '', category: last?.category ?? '', description: '', badge: '', emoji: '', image: '', available: true }
}

function itemsPanel() {
  const cfg = state.config
  const list = h('div', { class: 'items' })
  const heading = cfg.ordering.cart ? 'products' : 'services'
  const categories = [...new Set(cfg.items.map((i) => i.category).filter(Boolean))]

  const redraw = () => {
    renderTabs()
    renderPanel()
  }
  const importBox = h('div', { class: 'import-box', hidden: true })
  const paste = h('textarea', { rows: 6, placeholder: 'Rice,120,Staples,1 kg,Long grain,\nDal,150,Staples,1 kg,,' })
  importBox.append(
    h('p', { class: 'muted' }, 'One item per line: name, price, category, unit, description, badge, original price. Paste straight from a spreadsheet, or choose a CSV file.'),
    paste,
    h(
      'div',
      { class: 'toolbar' },
      h(
        'button',
        {
          type: 'button',
          class: 'btn small primary',
          onClick: () => addFromCsv(paste.value)
        },
        'Add these'
      ),
      h(
        'label',
        { class: 'btn small' },
        'Choose a CSV file',
        h('input', {
          class: 'file',
          type: 'file',
          accept: '.csv,text/csv,text/plain',
          onChange: async (e) => {
            const f = e.target.files[0]
            e.target.value = ''
            if (f && f.size < 1_000_000) addFromCsv(await f.text())
          }
        })
      )
    )
  )
  function addFromCsv(textValue) {
    const { items, skipped } = itemsFromCsv(textValue)
    const room = MAX_ITEMS - cfg.items.length
    for (const it of items.slice(0, room)) cfg.items.push({ ...newItem(), ...it })
    changed()
    say(
      `${Math.min(items.length, room)} added` +
        (skipped ? `, ${skipped} line${skipped === 1 ? '' : 's'} skipped because they had no name or price` : '') +
        (items.length > room ? `, ${items.length - room} left out (the limit is ${MAX_ITEMS})` : '') +
        '.',
      items.length === 0
    )
    redraw()
  }

  cfg.items.forEach((it, i) => {
    const thumb = it.image && state.images.has(it.image)
    const details = h(
      'details',
      { class: 'item', open: state.openItems.has(it.id) },
      h(
        'summary',
        {},
        h('span', { class: 'thumb', 'aria-hidden': 'true' }, thumb ? '' : it.emoji || '🖼️'),
        h('span', { class: 'name' }, it.name),
        h('span', { class: 'muted' }, cfg.business.currency + it.price)
      ),
      h(
        'div',
        { class: 'body' },
        field('Name', text(it, 'name', { maxlength: 80 })),
        h(
          'div',
          { class: 'row' },
          field('Price', h('input', { type: 'number', min: 0, step: 'any', value: it.price, onInput: (e) => { it.price = Number(e.target.value) || 0; changed() } })),
          field('Per', text(it, 'unit', { maxlength: 24, placeholder: '1 kg, plate, from' }))
        ),
        h(
          'div',
          { class: 'row' },
          field('Original price (MRP)', h('input', { type: 'number', min: 0, step: 'any', value: it.mrp || '', placeholder: 'Shown crossed out', onInput: (e) => { it.mrp = Number(e.target.value) || 0; changed() } }), 'Higher than the price to show a discount.'),
          field('Rating (0 to 5)', h('input', { type: 'number', min: 0, max: 5, step: 0.1, value: it.rating || '', placeholder: 'Leave empty for none', onInput: (e) => { it.rating = Number(e.target.value) || 0; changed() } }))
        ),
        h(
          'div',
          { class: 'row' },
          field('Category', text(it, 'category', { maxlength: 40, list: 'categories' })),
          field('Badge', text(it, 'badge', { maxlength: 40, placeholder: 'Veg, New, Fits Pulsar' }))
        ),
        field('Description', area(it, 'description', 2)),
        field('Picture', pictureControl({ current: () => it.image, max: 640, stem: () => slug(it.name, 'item'), set: (p) => (it.image = p), emoji: () => it.emoji, label: 'Picture of ' + it.name }), 'No picture? An emoji is shown instead.'),
        field('Emoji', text(it, 'emoji', { maxlength: 16 })),
        check(it, 'available', 'Available', 'Untick to show “Sold out”.'),
        h(
          'div',
          { class: 'tools' },
          h('button', { type: 'button', class: 'btn small ghost', disabled: i === 0, onClick: () => move(i, -1) }, 'Move up'),
          h('button', { type: 'button', class: 'btn small ghost', disabled: i === cfg.items.length - 1, onClick: () => move(i, 1) }, 'Move down'),
          h(
            'button',
            {
              type: 'button',
              class: 'btn small danger ghost',
              onClick: () => {
                if (it.image) state.images.delete(it.image)
                cfg.items.splice(i, 1)
                changed()
                redraw()
              }
            },
            'Delete'
          )
        )
      )
    )
    details.addEventListener('toggle', () => (details.open ? state.openItems.add(it.id) : state.openItems.delete(it.id)))
    // Keep the summary's name and price current while typing.
    details.addEventListener('input', () => {
      details.querySelector('.name').textContent = it.name
      details.querySelector('summary .muted').textContent = cfg.business.currency + it.price
    })
    list.append(details)
  })

  function move(i, by) {
    const j = i + by
    ;[cfg.items[i], cfg.items[j]] = [cfg.items[j], cfg.items[i]]
    changed()
    redraw()
  }

  return [
    h('datalist', { id: 'categories' }, categories.map((c) => h('option', { value: c }))),
    h(
      'div',
      { class: 'toolbar' },
      h(
        'button',
        {
          type: 'button',
          class: 'btn primary small',
          disabled: cfg.items.length >= MAX_ITEMS,
          onClick: () => {
            const it = newItem()
            cfg.items.push(it)
            state.openItems.add(it.id)
            changed()
            redraw()
          }
        },
        'Add an item'
      ),
      h('button', { type: 'button', class: 'btn small', onClick: () => (importBox.hidden = !importBox.hidden) }, 'Add many at once')
    ),
    importBox,
    cfg.items.length ? list : h('p', { class: 'muted' }, `No ${heading} yet. Add the first one.`)
  ]
}

function orderingPanel() {
  const o = state.config.ordering
  const b = state.config.business
  const rest = h('div', {})
  const fill = () => {
    rest.textContent = ''
    if (o.cart) {
      rest.append(
        h('p', { class: 'muted' }, 'When a customer checks out, their order is written out and sent to you by the options you tick. No payment is taken on the site.'),
        check(o, 'whatsapp', 'WhatsApp', b.whatsapp ? `Orders go to +${b.whatsapp}.` : 'Add your WhatsApp number on the Shop tab first.'),
        check(o, 'email', 'Email', b.email ? `Orders go to ${b.email}.` : 'Add your email on the Shop tab first.'),
        field('UPI ID (optional)', text(o, 'upi', { placeholder: 'name@bank' }), 'Adds a “Pay with UPI” button that opens the customer’s UPI app with the total. Works in Indian rupees only.')
      )
    } else {
      rest.append(
        h('p', { class: 'muted' }, 'Visitors see buttons to contact you.'),
        check(o, 'whatsapp', 'WhatsApp', b.whatsapp ? `Messages go to +${b.whatsapp}.` : 'Add your WhatsApp number on the Shop tab first.'),
        check(o, 'email', 'Email', b.email ? `Mail goes to ${b.email}.` : 'Add your email on the Shop tab first.')
      )
    }
  }
  fill()
  return [
    check(o, 'cart', 'Let customers add items to a cart', 'Turn off for a page that only lists what you offer.', () => {
      fill()
      renderTabs()
    }),
    rest
  ]
}


// ---------- account: sign in, and projects saved online ----------
const account = $('account')
let menuOpen = false

function renderAccount() {
  const providers = auth.providers()
  account.textContent = ''
  account.hidden = providers.length === 0
  if (!providers.length) return
  const s = auth.session()
  if (s) {
    account.append(
      h('span', { class: 'who' }, s.user.name || s.user.email),
      h('button', { type: 'button', class: 'btn small ghost', onClick: () => { auth.signOut(); refreshAccount() } }, 'Sign out')
    )
    return
  }
  account.append(h('button', { type: 'button', class: 'btn small', 'aria-expanded': String(menuOpen), onClick: () => { menuOpen = !menuOpen; renderAccount() } }, 'Sign in'))
  if (menuOpen) {
    account.append(
      h(
        'div',
        { class: 'menu', role: 'menu' },
        providers.map((p) =>
          h('button', { type: 'button', class: 'btn', role: 'menuitem', onClick: () => signIn(p) }, 'Continue with ' + auth.PROVIDER_NAMES[p])
        ),
        h('small', { class: 'muted' }, 'Signing in lets you save projects online. Downloading never needs it.')
      )
    )
  }
}

function signIn(provider) {
  menuOpen = false
  const how = auth.startSignIn(provider)
  if (how === 'popup') say('Finish signing in in the window that opened.')
  renderAccount()
}

function refreshAccount() {
  menuOpen = false
  renderAccount()
  $('save-online').hidden = !auth.session() || $('edit').hidden
  renderSaved()
}
auth.onSessionChange(() => {
  say(auth.session() ? 'Signed in.' : '')
  refreshAccount()
})

async function renderSaved() {
  const box = $('mine')
  const s = auth.session()
  box.hidden = !s || !auth.providers().length
  if (box.hidden) return
  const list = $('saved')
  try {
    const projects = await auth.listProjects()
    list.textContent = ''
    $('saved-empty').hidden = projects.length > 0
    for (const p of projects) {
      list.append(
        h(
          'li',
          {},
          h('span', { class: 'name' }, p.name),
          h('span', { class: 'muted' }, new Date(p.updatedAt * 1000).toLocaleDateString()),
          h('button', { type: 'button', class: 'btn small', onClick: () => openSaved(p.id) }, 'Open'),
          h(
            'button',
            {
              type: 'button',
              class: 'btn small ghost danger',
              onClick: async () => {
                if (!confirm(`Delete “${p.name}” from your account? The zips you downloaded are not affected.`)) return
                try {
                  await auth.deleteProjectOnline(p.id)
                  renderSaved()
                } catch (err) {
                  say(err.message, true)
                }
              }
            },
            'Delete'
          )
        )
      )
    }
  } catch (err) {
    if (!auth.session()) return refreshAccount()
    say(err.message, true)
  }
}

async function openSaved(id) {
  if (state.dirty && !confirm('Open another project? Changes you have not saved will be lost.')) return
  try {
    say('Opening…')
    const { config, images, warnings } = await openProject(await auth.loadProject(id))
    startProject(config, images, id)
    say(warnings.length ? warnings.join(' ') : 'Opened from your account.', warnings.length > 0)
  } catch (err) {
    say(err.message || 'That project could not be opened.', true)
  }
}

$('save-online').addEventListener('click', async () => {
  if (!auth.session()) return say('Sign in to save online.', true)
  try {
    say('Saving…')
    const bytes = saveProject(state.config, state.images)
    state.cloudId ??= auth.newProjectId()
    await auth.saveProjectOnline(state.cloudId, state.config.business.name, state.config.template, bytes)
    state.dirty = false
    say('Saved to your account. Open it from the templates page whenever you like.')
  } catch (err) {
    say(err.message || 'It could not be saved. Download the zip instead.', true)
  }
})

// Back from Google or GitHub: finish the sign-in. In the small sign-in window, that is all it is for.
auth
  .finishSignIn()
  .then((done) => {
    if (done?.popup) {
      document.body.textContent = 'You are signed in. You can close this window.'
      window.close()
    } else if (done) say('Signed in.')
  })
  .catch((err) => {
    if (err.popup) document.body.textContent = err.message + ' You can close this window.'
    else say(err.message, true)
  })
  .finally(() => {
    if (window.name !== 'doit-signin') refreshAccount()
  })
