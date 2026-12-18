// The starting points, and the one place a project's settings are made safe. `normalize` runs on
// everything the generator reads, including a config imported from a zip someone else made, so
// the rest of the studio can trust its shape.

export const SCHEMA_VERSION = 1
export const PROJECT_FILE = 'doit-studio.json'
export const MAX_ITEMS = 300

export const TEMPLATES = {
  grocery: {
    id: 'grocery',
    name: 'Grocery store',
    blurb: 'Vegetables, fruit, dairy and staples, with a cart and ordering on WhatsApp.',
    icon: '🛒',
    config: {
      business: {
        name: 'Fresh Basket',
        tagline: 'Fresh groceries, delivered to your door',
        heading: 'Fresh from our shelves',
        about: 'A neighbourhood grocery store. We pick vegetables and fruit every morning and deliver within 5 km.',
        color: '#16a34a',
        currency: '₹',
        address: '12 Market Road',
        hours: 'Every day, 7 am to 9 pm'
      },
      ordering: { cart: true, whatsapp: true, email: true, upi: '' },
      items: [
        ['Tomato', 40, 'Vegetables', '1 kg', 'Firm, red and ripe.', '', '🍅'],
        ['Onion', 35, 'Vegetables', '1 kg', '', '', '🧅'],
        ['Potato', 30, 'Vegetables', '1 kg', '', '', '🥔'],
        ['Banana', 60, 'Fruit', 'dozen', 'Sweet Robusta bananas.', '', '🍌'],
        ['Apple', 180, 'Fruit', '1 kg', 'Crisp and juicy.', 'Fresh', '🍎'],
        ['Milk', 32, 'Dairy and eggs', '500 ml', 'Full-cream, pasteurised.', '', '🥛'],
        ['Eggs', 84, 'Dairy and eggs', 'dozen', '', '', '🥚'],
        ['Basmati rice', 120, 'Staples', '1 kg', 'Long grain, aged.', '', '🍚'],
        ['Toor dal', 150, 'Staples', '1 kg', '', '', '🫘'],
        ['Atta', 260, 'Staples', '5 kg', 'Stone-ground whole wheat.', '', '🌾']
      ]
    }
  },
  parts: {
    id: 'parts',
    name: 'Spare parts shop',
    blurb: 'Bike or car parts by category, with the models each fits. Customers order by WhatsApp.',
    icon: '🔧',
    config: {
      business: {
        name: 'Ravi Bike Works',
        tagline: 'Genuine bike spares and quick service',
        heading: 'Spare parts',
        about: 'A bike workshop with spares for the common 100 to 160 cc models. Tell us your bike and we will confirm the fit before you pay.',
        color: '#ea580c',
        currency: '₹',
        address: '4 Service Lane',
        hours: 'Monday to Saturday, 9 am to 7 pm'
      },
      ordering: { cart: true, whatsapp: true, email: false, upi: '' },
      items: [
        ['Chain and sprocket kit', 1850, 'Drive', 'set', 'Heavy-duty, pre-lubricated.', 'Splendor, Passion', '⛓️'],
        ['Front brake pads', 320, 'Brakes', 'pair', '', 'Pulsar 150', '🛑'],
        ['Rear brake shoes', 280, 'Brakes', 'pair', '', 'Splendor', '🛑'],
        ['Engine oil 10W-30', 540, 'Engine', '1 L', 'Semi-synthetic.', '', '🛢️'],
        ['Air filter', 260, 'Engine', 'each', '', 'Pulsar 150', '🌀'],
        ['Spark plug', 180, 'Engine', 'each', 'Iridium tip.', '', '⚡'],
        ['Clutch cable', 150, 'Drive', 'each', '', 'Splendor, Passion', '〰️'],
        ['Headlight bulb H4', 220, 'Electrical', 'each', '60/55 W.', '', '💡'],
        ['Battery 12V 5Ah', 1450, 'Electrical', 'each', 'Sealed, maintenance-free.', '1 year warranty', '🔋']
      ]
    }
  },
  restaurant: {
    id: 'restaurant',
    name: 'Restaurant or hotel menu',
    blurb: 'A menu by section with veg and non-veg marks, a cart and orders on WhatsApp.',
    icon: '🍽️',
    config: {
      business: {
        name: 'Spice Route',
        tagline: 'Home-style food, cooked fresh',
        heading: 'Our menu',
        about: 'Family restaurant serving South Indian meals and North Indian curries. Order for dine-in, pick-up or delivery.',
        color: '#dc2626',
        currency: '₹',
        address: '8 Temple Street',
        hours: 'Every day, 11 am to 11 pm'
      },
      ordering: { cart: true, whatsapp: true, email: false, upi: '' },
      items: [
        ['Paneer tikka', 260, 'Starters', 'plate', 'Charred in the tandoor.', 'Veg', '🧀'],
        ['Chicken 65', 280, 'Starters', 'plate', 'Spicy and crisp.', 'Non-veg', '🍗'],
        ['Veg biryani', 220, 'Mains', 'plate', 'With raita.', 'Veg', '🍛'],
        ['Chicken biryani', 300, 'Mains', 'plate', 'Dum-cooked, with raita.', 'Non-veg', '🍛'],
        ['Dal tadka', 180, 'Mains', 'bowl', '', 'Veg', '🥣'],
        ['Butter naan', 50, 'Breads', 'each', '', 'Veg', '🫓'],
        ['Gulab jamun', 90, 'Desserts', '2 pieces', '', 'Veg', '🍮'],
        ['Masala chai', 30, 'Drinks', 'cup', '', 'Veg', '☕'],
        ['Fresh lime soda', 60, 'Drinks', 'glass', 'Sweet or salted.', 'Veg', '🍋']
      ]
    }
  },
  business: {
    id: 'business',
    name: 'Services and contact',
    blurb: 'A simple page for a salon, repair shop or tutor: what you offer, prices and how to reach you.',
    icon: '🏪',
    config: {
      business: {
        name: 'Glow Studio',
        tagline: 'Hair, skin and beauty, by appointment',
        heading: 'What we offer',
        about: 'A friendly salon with trained stylists. Call or message to book a slot.',
        color: '#7c3aed',
        currency: '₹',
        address: '21 Lake View Road',
        hours: 'Tuesday to Sunday, 10 am to 8 pm'
      },
      ordering: { cart: false, whatsapp: true, email: true, upi: '' },
      items: [
        ['Haircut', 300, 'Hair', 'from', 'Wash, cut and style.', '', '✂️'],
        ['Hair colour', 1500, 'Hair', 'from', '', '', '🎨'],
        ['Facial', 900, 'Skin', 'from', 'Cleanse, scrub and massage.', '', '✨'],
        ['Bridal makeup', 8000, 'Makeup', 'from', 'Trial included.', 'Popular', '💄']
      ]
    }
  }
}

export const DEFAULT_COLOR = '#2563eb'

function str(v, max) {
  return String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, max).trim()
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
    return {
      id,
      name: str(raw.name, 80) || 'Item ' + (i + 1),
      price: money(raw.price),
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
      name: str(b.name, 60) || 'My shop',
      tagline: str(b.tagline, 120),
      heading: str(b.heading, 60),
      about: str(b.about, 600),
      logo: validImagePath(b.logo) ? b.logo : '',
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
    business: { ...cfg.business, phone: '', whatsapp: '', email: '' },
    ordering: cfg.ordering,
    items: cfg.items.map(([name, price, category, unit, description, badge, emoji], i) => ({
      id: slug(name, 'item-' + (i + 1)),
      name,
      price,
      category,
      unit,
      description,
      badge,
      emoji
    }))
  })
}
