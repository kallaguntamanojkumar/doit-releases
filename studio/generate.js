// A studio config -> the files of a website project: the site, a Dockerfile that serves it,
// a README, and `doit-studio.json`, the project file the studio reads back when the zip is
// uploaded again. This module touches no DOM, so it runs in the browser and in tests.

import { APP_JS, stylesCss, indexHtml } from './runtime.js'
import { normalize, slug, validImagePath, PROJECT_FILE, SCHEMA_VERSION } from './templates.js'

const MIME = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' }
export const mimeFor = (path) => MIME[path.split('.').pop()] ?? 'application/octet-stream'

function onColor(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const lum = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  return lum > 0.4 ? '#1c1917' : '#ffffff'
}

// JSON that is safe inside a script file whatever the shop's text says.
const safeJson = (v) =>
  JSON.stringify(v, null, 1)
    .replace(/</g, '\\u003c')
    .replace(new RegExp('[\\u2028\\u2029]', 'g'), (c) => '\\u' + c.charCodeAt(0).toString(16))

const DOCKERFILE = `# Serves this website with nginx. The doIT app builds this folder into an image.
FROM docker.io/library/nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html styles.css app.js site-data.js /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
EXPOSE 80
`

const NGINX = `server {
  listen 80;
  server_name _;
  root /usr/share/nginx/html;
  index index.html;
  add_header X-Content-Type-Options nosniff always;
  add_header Referrer-Policy strict-origin-when-cross-origin always;
  location / {
    try_files $uri $uri/ /index.html;
  }
  location /assets/ {
    expires 7d;
  }
}
`

function readme(cfg) {
  return `# ${cfg.business.name}

This website was made with doIT Studio (https://doit4u.in/studio/).

## Change it later

Open https://doit4u.in/studio/, choose **Open a project**, and pick this zip.
Make your changes there and download the project again.
(The studio rebuilds the site's files from \`${PROJECT_FILE}\`, so edit the website there rather
than by hand. A file you change by hand will be replaced when you download again.)

## Put it online with doIT

1. Unzip this folder.
2. In the doIT app, open **Images**, choose this folder and build the image. It already has a
   Dockerfile, so nothing else is needed.
3. Use **Deploy this image** to put it on your AWS account. It listens on port 80.

## Try it on your computer

Open \`index.html\` in a browser, or with Docker:

    docker build -t my-website .
    docker run -p 8080:80 my-website

then visit http://localhost:8080.

## What is in this folder

| File | What it is |
|------|------------|
| index.html, styles.css, app.js | The website |
| site-data.js | Your business details and items |
| assets/ | Your logo, banner and item pictures |
| Dockerfile, nginx.conf, .dockerignore | How to run it in a container |
| ${PROJECT_FILE} | Your project's settings, which the studio reads when you open the project again |
`
}

/**
 * config + images (Map path -> Uint8Array) -> [{ path, data }].
 * Preview mode (opts.urlFor) hands each file to urlFor(path, data, mime) -> URL, and writes those
 * URLs into the page instead of file names, so the studio can show the site in a frame.
 */
export function buildProject(input, images = new Map(), opts = {}) {
  const cfg = normalize(input)
  const preview = typeof opts.urlFor === 'function'
  const used = new Set()
  const keep = (p) => (p && validImagePath(p) && images.has(p) ? (used.add(p), p) : '')
  cfg.business.logo = keep(cfg.business.logo)
  cfg.business.hero = keep(cfg.business.hero)
  for (const [k, p] of Object.entries(cfg.business.catImages)) {
    const kept = keep(p)
    if (kept) cfg.business.catImages[k] = kept
    else delete cfg.business.catImages[k]
  }
  for (const it of cfg.items) it.image = keep(it.image)

  const urlOf = (path) => (preview ? opts.urlFor(path, images.get(path), mimeFor(path)) : path)
  const data = {
    key: slug(cfg.business.name),
    name: cfg.business.name,
    tagline: cfg.business.tagline,
    heading: cfg.business.heading || (cfg.ordering.cart ? 'Products' : 'Services'),
    about: cfg.business.about,
    banner: cfg.business.banner,
    offer: cfg.business.offer,
    perks: cfg.business.perks,
    layout: cfg.business.layout,
    style: cfg.business.style,
    logo: cfg.business.logo ? urlOf(cfg.business.logo) : '',
    hero: cfg.business.hero ? urlOf(cfg.business.hero) : '',
    catImages: Object.fromEntries(Object.entries(cfg.business.catImages).map(([k, p]) => [k, urlOf(p)])),
    currency: cfg.business.currency,
    phone: cfg.business.phone,
    whatsapp: cfg.business.whatsapp,
    email: cfg.business.email,
    address: cfg.business.address,
    hours: cfg.business.hours,
    ordering: cfg.ordering,
    items: cfg.items.map((it) => ({ ...it, image: it.image ? urlOf(it.image) : '' }))
  }
  const dataJs = 'window.SITE = ' + safeJson(data) + ';\n'
  const css = stylesCss(cfg.business.color, onColor(cfg.business.color))
  const project = JSON.stringify({ ...cfg, version: SCHEMA_VERSION, madeWith: 'doIT Studio' }, null, 2) + '\n'

  if (preview) {
    const refs = {
      css: opts.urlFor('styles.css', css, 'text/css'),
      data: opts.urlFor('site-data.js', dataJs, 'text/javascript'),
      js: opts.urlFor('app.js', APP_JS, 'text/javascript')
    }
    return [{ path: 'index.html', data: indexHtml(cfg, refs, { csp: false }) }]
  }

  const files = [
    { path: 'index.html', data: indexHtml(cfg, { css: 'styles.css', data: 'site-data.js', js: 'app.js' }) },
    { path: 'styles.css', data: css },
    { path: 'app.js', data: APP_JS },
    { path: 'site-data.js', data: dataJs },
    { path: 'Dockerfile', data: DOCKERFILE },
    { path: 'nginx.conf', data: NGINX },
    { path: '.dockerignore', data: 'README.md\n' + PROJECT_FILE + '\n' },
    { path: 'README.md', data: readme(cfg) },
    { path: PROJECT_FILE, data: project }
  ]
  for (const p of [...used].sort()) files.push({ path: p, data: images.get(p) })
  // The Dockerfile copies assets/, so the folder must exist even with no pictures.
  if (!used.size) files.push({ path: 'assets/.gitkeep', data: '' })
  return files
}
