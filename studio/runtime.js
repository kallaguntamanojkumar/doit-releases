// The files every generated website shares: its page, its styles and its script. They are plain
// text, so a customer who downloads the project can read and change them. The script draws
// everything from site-data.js with textContent, never innerHTML, so nothing typed into the
// studio can run as code.

export const APP_JS = String.raw`(function () {
  'use strict';
  var S = window.SITE;
  var cartOn = !!S.ordering.cart;
  var KEY = 'doit-cart-' + S.key;
  var cart = {};
  var category = '';
  var query = '';
  var sort = '';
  var layout = S.layout || 'store';

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function money(n) {
    var v = Math.round(n * 100) / 100;
    var s = v.toLocaleString(S.currency === '₹' ? 'en-IN' : 'en', {
      minimumFractionDigits: v % 1 ? 2 : 0,
      maximumFractionDigits: 2
    });
    return S.currency + s;
  }
  function byId(id) {
    for (var i = 0; i < S.items.length; i++) if (S.items[i].id === id) return S.items[i];
    return null;
  }
  function off(it) { return it.mrp > it.price ? Math.round((1 - it.price / it.mrp) * 100) : 0; }
  function per(it) { return it.unit && it.unit !== 'from' ? it.unit : ''; }

  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    Object.keys(saved).forEach(function (id) {
      var it = byId(id);
      var q = Math.floor(Number(saved[id]));
      if (it && it.available && q > 0 && q < 100) cart[id] = q;
    });
  } catch (e) { cart = {}; }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* private mode */ }
  }
  function count() {
    var n = 0;
    Object.keys(cart).forEach(function (id) { n += cart[id]; });
    return n;
  }
  function total() {
    var t = 0;
    Object.keys(cart).forEach(function (id) { var it = byId(id); if (it) t += it.price * cart[id]; });
    return Math.round(t * 100) / 100;
  }
  function savings() {
    var t = 0;
    Object.keys(cart).forEach(function (id) { var it = byId(id); if (it && it.mrp > it.price) t += (it.mrp - it.price) * cart[id]; });
    return Math.round(t * 100) / 100;
  }
  function setQty(id, q) {
    q = Math.max(0, Math.min(99, q));
    if (q) cart[id] = q; else delete cart[id];
    save();
    renderGrid();
    renderCart();
  }

  // ---- page frame ----
  document.title = S.name;
  document.body.className = 'st-' + (S.style || 'modern') + ' ly-' + layout + (cartOn ? '' : ' no-cart');
  $('brand-name').textContent = S.name;
  $('foot-name').textContent = S.name;
  if (S.logo) { var logo = $('brand-logo'); logo.src = S.logo; logo.alt = ''; logo.hidden = false; }
  else { $('brand-mark').textContent = S.name.charAt(0).toUpperCase(); $('brand-mark').hidden = false; }
  $('offer').textContent = S.offer || '';
  $('announce').hidden = !S.offer;
  $('tagline').textContent = S.tagline;
  $('tagline').hidden = !S.tagline;
  $('banner').textContent = S.banner || S.name;
  var sub = (S.about || '').split(/(?<=[.!?])\s/)[0];
  $('hero-sub').textContent = sub;
  $('hero-sub').hidden = !sub;
  $('heading').textContent = S.heading;
  $('about-text').textContent = S.about;
  $('about').hidden = !S.about && !S.address && !S.hours && !S.phone && !S.email;
  [['address', S.address], ['hours', S.hours]].forEach(function (p) {
    $(p[0]).textContent = p[1];
    $(p[0] + '-row').hidden = !p[1];
  });
  function link(id, href, text) {
    var a = $(id);
    $(id + '-row').hidden = !text;
    if (text) { a.href = href; a.textContent = text; }
  }
  link('phone', 'tel:' + S.phone.replace(/[^0-9+]/g, ''), S.phone);
  link('email', 'mailto:' + S.email, S.email);
  $('year').textContent = new Date().getFullYear();
  $('open-cart').hidden = !cartOn;

  // ---- perks and hero art ----
  var perkList = $('perk-list');
  (S.perks || []).forEach(function (p) {
    var li = el('li');
    li.appendChild(el('span', 'tick', '✓'));
    li.appendChild(el('span', '', p));
    perkList.appendChild(li);
  });
  $('perks').hidden = !(S.perks && S.perks.length);
  var art = $('hero-art');
  if (S.hero) {
    var hb = $('hero-bg'); hb.src = S.hero; hb.alt = ''; hb.hidden = false;
    $('hero').classList.add('has-photo');
  }
  var shown = S.items.filter(function (it) { return it.image || it.emoji; }).slice(0, 3);
  shown.forEach(function (it, i) {
    var b = el('div', 'art art' + (i + 1));
    if (it.image) { var im = el('img'); im.src = it.image; im.alt = ''; b.appendChild(im); }
    else b.appendChild(el('span', '', it.emoji));
    art.appendChild(b);
  });
  art.hidden = !shown.length || !!S.hero;
  $('hero-cta').hidden = layout === 'services';
  $('hero-cta').textContent = layout === 'menu' ? 'See the menu' : 'Explore now';

  // ---- categories ----
  var cats = [];
  S.items.forEach(function (it) { if (it.category && cats.indexOf(it.category) < 0) cats.push(it.category); });
  var chips = $('chips');
  function pick(value) {
    category = value;
    renderChips();
    renderGrid();
  }
  function chip(label, value) {
    var b = el('button', 'chip', label);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(category === value));
    b.addEventListener('click', function () { pick(value); });
    return b;
  }
  function renderChips() {
    chips.textContent = '';
    if (cats.length < 2) return;
    chips.appendChild(chip('All', ''));
    cats.forEach(function (c) { chips.appendChild(chip(c, c)); });
  }
  $('cats-nav').hidden = cats.length < 2;

  var tiles = $('tiles');
  var withTiles = layout === 'store' && cats.length >= 3;
  $('tiles-sec').hidden = !withTiles;
  if (withTiles) {
    cats.forEach(function (c) {
      var first = null, n = 0;
      S.items.forEach(function (it) { if (it.category === c) { n++; if (!first) first = it; } });
      var t = el('button', 'tile');
      t.type = 'button';
      var pic = el('span', 'tile-pic');
      var cp = (S.catImages || {})[c];
      if (cp) { var ci = el('img'); ci.src = cp; ci.alt = ''; ci.loading = 'lazy'; pic.appendChild(ci); }
      else if (first.image) { var ti = el('img'); ti.src = first.image; ti.alt = ''; ti.loading = 'lazy'; pic.appendChild(ti); }
      else pic.appendChild(el('span', '', first.emoji || c.charAt(0)));
      t.appendChild(pic);
      t.appendChild(el('strong', '', c));
      t.appendChild(el('small', '', n + (n === 1 ? ' item' : ' items')));
      t.addEventListener('click', function () {
        pick(c);
        $('products').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      tiles.appendChild(t);
    });
  }

  // ---- search and sort ----
  $('search').addEventListener('input', function (e) { query = e.target.value.trim().toLowerCase(); renderGrid(); });
  $('search-wrap').hidden = S.items.length < 6;
  var sortBox = $('sort');
  sortBox.addEventListener('change', function () { sort = sortBox.value; renderGrid(); });
  $('sort-wrap').hidden = layout !== 'store' || S.items.length < 4;

  // ---- cards ----
  function picture(it) {
    var pic = el('div', 'pic');
    if (it.image) {
      var img = el('img');
      img.src = it.image; img.alt = ''; img.loading = 'lazy';
      pic.appendChild(img);
    } else {
      pic.appendChild(el('span', 'emoji', it.emoji || it.name.charAt(0).toUpperCase()));
    }
    return pic;
  }
  function badgeEl(it) {
    var veg = /^veg$/i.test(it.badge), non = /^non-?veg$/i.test(it.badge);
    return el('span', 'badge' + (non ? ' nonveg' : veg ? ' veg' : ''), it.badge);
  }
  function addButton(it, cls) {
    var add = el('button', cls, 'Add');
    add.type = 'button';
    add.addEventListener('click', function () { setQty(it.id, 1); });
    return add;
  }
  function priceBlock(it) {
    var p = el('div', 'price');
    p.appendChild(el('span', 'now', money(it.price)));
    if (it.mrp > it.price) {
      p.appendChild(el('s', 'was', money(it.mrp)));
      p.appendChild(el('span', 'off', off(it) + '% off'));
    }
    var u = per(it);
    if (u) p.appendChild(el('small', 'unit', '/ ' + u));
    else if (it.unit === 'from') p.insertBefore(el('small', 'unit from', 'from '), p.firstChild);
    return p;
  }
  function enquire(it) {
    var text = 'Hello, I would like to book: ' + it.name + ' (' + money(it.price) + ')';
    if (S.ordering.whatsapp && S.whatsapp) {
      var a = el('a', 'btn small', 'Book now');
      a.href = 'https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent(text);
      a.target = '_blank'; a.rel = 'noopener';
      return a;
    }
    if (S.phone) { var c = el('a', 'btn small', 'Call'); c.href = 'tel:' + S.phone.replace(/[^0-9+]/g, ''); return c; }
    if (S.ordering.email && S.email) {
      var m = el('a', 'btn small', 'Enquire');
      m.href = 'mailto:' + S.email + '?subject=' + encodeURIComponent(it.name);
      return m;
    }
    return null;
  }
  function card(it) {
    var c = el('article', 'card' + (it.available ? '' : ' soldout'));
    var pic = picture(it);
    var disc = off(it);
    if (disc && layout === 'store') pic.appendChild(el('span', 'ribbon', disc + '% off'));
    if (!it.available) pic.appendChild(el('span', 'sold-tag', cartOn ? 'Sold out' : 'Unavailable'));
    if (layout !== 'menu') c.appendChild(pic);
    var body = el('div', 'body');
    if (layout === 'menu') {
      var nv = /^non-?veg$/i.test(it.badge), vg = /^veg$/i.test(it.badge);
      if (nv || vg) body.appendChild(el('span', 'vmark ' + (nv ? 'nonveg' : 'veg')));
    }
    if (it.category && layout === 'store') body.appendChild(el('span', 'kicker', it.category));
    var top = el('div', 'head');
    top.appendChild(el('h3', '', it.name));
    if (it.badge && !(layout === 'menu' && /^(non-?)?veg$/i.test(it.badge))) top.appendChild(badgeEl(it));
    body.appendChild(top);
    if (it.rating > 0) body.appendChild(el('span', 'rating', it.rating.toFixed(1) + ' ★'));
    if (it.description) body.appendChild(el('p', 'desc', it.description));
    var foot = el('div', 'foot');
    foot.appendChild(priceBlock(it));
    var act = el('div', 'act');
    if (cartOn) {
      if (!it.available) act.appendChild(el('span', 'sold', 'Sold out'));
      else if (cart[it.id]) act.appendChild(stepper(it.id));
      else act.appendChild(addButton(it, layout === 'menu' ? 'btn add-menu' : 'btn add'));
    } else if (layout === 'services' && it.available) {
      var e = enquire(it);
      if (e) act.appendChild(e);
    }
    foot.appendChild(act);
    body.appendChild(foot);
    c.appendChild(body);
    if (layout === 'menu') c.appendChild(pic);
    return c;
  }
  function stepper(id) {
    var s = el('div', 'stepper');
    var minus = el('button', '', '−'); minus.type = 'button'; minus.setAttribute('aria-label', 'One less');
    var plus = el('button', '', '+'); plus.type = 'button'; plus.setAttribute('aria-label', 'One more');
    minus.addEventListener('click', function () { setQty(id, (cart[id] || 0) - 1); });
    plus.addEventListener('click', function () { setQty(id, (cart[id] || 0) + 1); });
    s.appendChild(minus); s.appendChild(el('span', '', String(cart[id]))); s.appendChild(plus);
    return s;
  }
  function visible() {
    var list = S.items.filter(function (it) {
      if (category && it.category !== category) return false;
      if (query && (it.name + ' ' + it.description + ' ' + it.category + ' ' + it.badge).toLowerCase().indexOf(query) < 0) return false;
      return true;
    });
    if (sort === 'low') list.sort(function (a, b) { return a.price - b.price; });
    else if (sort === 'high') list.sort(function (a, b) { return b.price - a.price; });
    else if (sort === 'off') list.sort(function (a, b) { return off(b) - off(a); });
    return list;
  }
  function renderGrid() {
    var grid = $('grid');
    grid.textContent = '';
    var list = visible();
    var grouped = layout === 'menu' && !category && !query && cats.length > 1;
    if (grouped) {
      cats.forEach(function (c) {
        var mine = list.filter(function (it) { return it.category === c; });
        if (!mine.length) return;
        grid.appendChild(el('h3', 'group', c));
        mine.forEach(function (it) { grid.appendChild(card(it)); });
      });
      list.filter(function (it) { return !it.category; }).forEach(function (it) { grid.appendChild(card(it)); });
    } else {
      list.forEach(function (it) { grid.appendChild(card(it)); });
    }
    $('empty').hidden = list.length > 0;
    $('result-count').textContent = list.length + (list.length === 1 ? ' item' : ' items');
  }

  // ---- cart and ordering ----
  function orderText() {
    var lines = ['New order for ' + S.name, ''];
    Object.keys(cart).forEach(function (id) {
      var it = byId(id);
      if (it) lines.push(cart[id] + ' x ' + it.name + (per(it) ? ' (' + per(it) + ')' : '') + ' - ' + money(it.price * cart[id]));
    });
    lines.push('', 'Total: ' + money(total()), '');
    [['Name', 'c-name'], ['Phone', 'c-phone'], ['Address', 'c-address'], ['Note', 'c-note']].forEach(function (f) {
      var v = $(f[1]).value.trim();
      if (v) lines.push(f[0] + ': ' + v);
    });
    return lines.join('\n');
  }
  function renderCart() {
    if (!cartOn) return;
    var n = count();
    $('cart-count').textContent = String(n);
    $('cart-count').hidden = n === 0;
    $('bar-count').textContent = n + (n === 1 ? ' item' : ' items');
    $('bar-total').textContent = money(total());
    $('cart-bar').hidden = n === 0;
    var list = $('cart-lines');
    list.textContent = '';
    Object.keys(cart).forEach(function (id) {
      var it = byId(id);
      if (!it) return;
      var li = el('li', 'line');
      var thumb = el('div', 'thumb');
      if (it.image) { var im = el('img'); im.src = it.image; im.alt = ''; thumb.appendChild(im); }
      else thumb.appendChild(el('span', '', it.emoji || it.name.charAt(0)));
      li.appendChild(thumb);
      var info = el('div', 'info');
      info.appendChild(el('strong', '', it.name));
      info.appendChild(el('span', 'muted', money(it.price) + (per(it) ? ' / ' + per(it) : '')));
      info.appendChild(stepper(id));
      li.appendChild(info);
      li.appendChild(el('span', 'sum', money(it.price * cart[id])));
      list.appendChild(li);
    });
    $('cart-empty').hidden = n > 0;
    $('checkout').hidden = n === 0;
    $('cart-total').textContent = money(total());
    var sv = savings();
    $('cart-save').hidden = sv <= 0;
    $('cart-save').textContent = 'You are saving ' + money(sv) + ' on this order';
  }
  function openCart(open) {
    var panel = $('cart');
    panel.classList.toggle('open', open);
    panel.setAttribute('aria-hidden', String(!open));
    $('scrim').hidden = !open;
    if (open) $('close-cart').focus(); else $('open-cart').focus();
  }
  if (cartOn) {
    $('open-cart').addEventListener('click', function () { openCart(true); });
    $('cart-bar').addEventListener('click', function () { openCart(true); });
    $('close-cart').addEventListener('click', function () { openCart(false); });
    $('scrim').addEventListener('click', function () { openCart(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('cart').classList.contains('open')) openCart(false); });
    $('clear-cart').addEventListener('click', function () { cart = {}; save(); renderGrid(); renderCart(); });
    var wa = $('order-whatsapp'), em = $('order-email'), up = $('order-upi');
    wa.hidden = !(S.ordering.whatsapp && S.whatsapp);
    em.hidden = !(S.ordering.email && S.email);
    up.hidden = !S.ordering.upi;
    wa.addEventListener('click', function () {
      window.open('https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent(orderText()), '_blank', 'noopener');
    });
    em.addEventListener('click', function () {
      window.location.href = 'mailto:' + S.email + '?subject=' + encodeURIComponent('Order for ' + S.name) + '&body=' + encodeURIComponent(orderText());
    });
    up.addEventListener('click', function () {
      window.location.href = 'upi://pay?pa=' + encodeURIComponent(S.ordering.upi) + '&pn=' + encodeURIComponent(S.name) +
        '&am=' + total().toFixed(2) + '&cu=INR&tn=' + encodeURIComponent('Order for ' + S.name);
    });
    $('no-method').hidden = !(wa.hidden && em.hidden && up.hidden);
  } else {
    $('cart-bar').hidden = true;
    var contact = $('contact-buttons');
    function cbtn(label, href, newTab) {
      var a = el('a', 'btn', label);
      a.href = href;
      if (newTab) { a.target = '_blank'; a.rel = 'noopener'; }
      contact.appendChild(a);
    }
    if (S.ordering.whatsapp && S.whatsapp) cbtn('Message on WhatsApp', 'https://wa.me/' + S.whatsapp, true);
    if (S.phone) cbtn('Call ' + S.phone, 'tel:' + S.phone.replace(/[^0-9+]/g, ''));
    if (S.ordering.email && S.email) cbtn('Send an email', 'mailto:' + S.email);
  }

  renderChips();
  renderGrid();
  renderCart();
})();
`

export function stylesCss(color, onColor) {
  return `/* Your website's look. Change the colours here, or re-open the project in doit4u.in/studio/. */
:root {
  --brand: ${color};
  --on-brand: ${onColor};
  --brand-deep: color-mix(in srgb, var(--brand) 62%, #000);
  --brand-ink: color-mix(in srgb, var(--brand) 78%, #000);
  --brand-soft: color-mix(in srgb, var(--brand) 9%, #fff);
  --brand-mist: color-mix(in srgb, var(--brand) 16%, #fff);
  --bg: #f5f6f8;
  --card: #fff;
  --text: #17181c;
  --muted: #6b7078;
  --line: #e6e8ec;
  --green: #118a43;
  --red: #d9302c;
  --radius: 16px;
  --shadow: 0 1px 2px rgba(16,24,40,.06), 0 1px 3px rgba(16,24,40,.08);
  --shadow-lg: 0 14px 34px rgba(16,24,40,.14);
  --head-font: inherit;
}
* { box-sizing: border-box; }
html { background: var(--bg); scroll-behavior: smooth; }
body { margin: 0; color: var(--text); font: 15px/1.5 -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; }
[hidden] { display: none !important; }
a { color: var(--brand-ink); }
button { font: inherit; }
:focus-visible { outline: 3px solid color-mix(in srgb, var(--brand) 55%, #fff); outline-offset: 2px; }
.wrap { max-width: 1200px; margin: 0 auto; padding: 0 18px; }
h1, h2, h3 { font-family: var(--head-font); }

.announce { background: var(--brand-deep); color: #fff; text-align: center; font-size: .86rem; padding: 7px 14px; letter-spacing: .01em; }

header.top { background: #fff; position: sticky; top: 0; z-index: 8; box-shadow: 0 1px 0 var(--line), 0 6px 16px rgba(16,24,40,.04); }
.bar { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 18px; min-height: 68px; }
.brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 1.28rem; letter-spacing: -.01em; min-width: 0; color: var(--text); }
.brand img, .brand .mark { width: 40px; height: 40px; border-radius: 12px; object-fit: cover; flex: none; }
.brand .mark { background: linear-gradient(135deg, var(--brand), var(--brand-deep)); color: var(--on-brand); display: grid; place-items: center; font-size: 1.15rem; }
.brand #brand-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.search { position: relative; max-width: 560px; width: 100%; justify-self: center; }
.search svg { position: absolute; left: 14px; top: 50%; translate: 0 -50%; width: 18px; height: 18px; color: var(--muted); pointer-events: none; }
#search { width: 100%; border: 1px solid var(--line); background: var(--bg); border-radius: 999px; padding: 11px 16px 11px 42px; font: inherit; color: inherit; transition: border-color .15s, background .15s, box-shadow .15s; }
#search:focus { outline: none; background: #fff; border-color: var(--brand); box-shadow: 0 0 0 4px color-mix(in srgb, var(--brand) 18%, transparent); }
.cart-btn { position: relative; display: inline-flex; align-items: center; gap: 8px; border: 0; background: var(--brand); color: var(--on-brand); border-radius: 999px; padding: 10px 18px; font-weight: 700; cursor: pointer; transition: transform .12s, background .15s; grid-column: 3; }
.cart-btn:hover { background: var(--brand-deep); color: #fff; }
.cart-btn:active { transform: scale(.97); }
.cart-btn svg { width: 20px; height: 20px; }
.cart-btn .count { background: #fff; color: var(--brand-ink); border-radius: 999px; min-width: 22px; padding: 0 7px; font-size: .8rem; text-align: center; line-height: 22px; }
.cats { border-top: 1px solid var(--line); }
.chips { display: flex; gap: 8px; overflow-x: auto; padding: 10px 0; scrollbar-width: none; }
.chips::-webkit-scrollbar { display: none; }
.chip { flex: none; border: 1px solid var(--line); background: #fff; border-radius: 999px; padding: 6px 15px; cursor: pointer; color: var(--text); font-weight: 500; transition: all .15s; white-space: nowrap; }
.chip:hover { border-color: var(--brand); color: var(--brand-ink); }
.chip[aria-pressed='true'] { background: var(--brand); border-color: var(--brand); color: var(--on-brand); }

.hero { background: linear-gradient(120deg, var(--brand) 0%, var(--brand-deep) 100%); color: var(--on-brand); position: relative; overflow: hidden; }
.hero::before { content: ''; position: absolute; width: 520px; height: 520px; border-radius: 50%; right: -120px; top: -200px; background: radial-gradient(circle, rgba(255,255,255,.22), transparent 65%); }
.hero::after { content: ''; position: absolute; width: 360px; height: 360px; border-radius: 50%; left: 30%; bottom: -230px; background: radial-gradient(circle, rgba(255,255,255,.14), transparent 65%); }
.hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.hero.has-photo::before { inset: 0; width: auto; height: auto; border-radius: 0; right: 0; top: 0; background: linear-gradient(95deg, color-mix(in srgb, var(--brand-deep) 92%, #000) 0%, color-mix(in srgb, var(--brand-deep) 70%, transparent) 48%, rgba(0,0,0,.08) 100%); z-index: 1; }
.hero.has-photo::after { display: none; }
.hero.has-photo .hero-in { grid-template-columns: minmax(0, 640px); padding-top: 84px; padding-bottom: 84px; }
.hero.has-photo .sub { opacity: .95; }
.hero-in { display: grid; grid-template-columns: 1.15fr 1fr; align-items: center; gap: 24px; padding-top: 52px; padding-bottom: 52px; position: relative; z-index: 1; }
.eyebrow { margin: 0 0 10px; font-size: .78rem; text-transform: uppercase; letter-spacing: .14em; opacity: .85; font-weight: 700; }
.hero h1 { margin: 0 0 12px; font-size: clamp(2rem, 4.6vw, 3.3rem); line-height: 1.08; letter-spacing: -.025em; font-weight: 800; }
.hero .sub { margin: 0 0 24px; opacity: .88; font-size: 1.05rem; max-width: 34em; }
.btn.light { background: #fff; color: var(--brand-ink); padding: 13px 28px; border-radius: 999px; font-size: 1rem; box-shadow: 0 8px 22px rgba(0,0,0,.18); }
.btn.light:hover { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(0,0,0,.24); background: #fff; color: var(--brand-ink); }
.hero-art { position: relative; height: 270px; }
.art { position: absolute; border-radius: 26px; background: rgba(255,255,255,.2); border: 1px solid rgba(255,255,255,.35); backdrop-filter: blur(6px); display: grid; place-items: center; overflow: hidden; box-shadow: 0 18px 40px rgba(0,0,0,.2); font-size: 4.6rem; }
.art img { width: 100%; height: 100%; object-fit: cover; }
.art1 { width: 190px; height: 190px; left: 14%; top: 36px; rotate: -6deg; z-index: 2; }
.art2 { width: 150px; height: 150px; right: 6%; top: 0; rotate: 7deg; font-size: 3.6rem; }
.art3 { width: 140px; height: 140px; right: 20%; bottom: 0; rotate: -3deg; font-size: 3.4rem; z-index: 3; }

.perks ul { list-style: none; margin: -26px auto 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 0; background: #fff; border-radius: var(--radius); box-shadow: var(--shadow-lg); position: relative; z-index: 2; overflow: hidden; }
.perks li { display: flex; align-items: center; gap: 12px; padding: 16px 18px; font-weight: 600; font-size: .92rem; border-right: 1px solid var(--line); }
.perks li:last-child { border-right: 0; }
.tick { flex: none; width: 26px; height: 26px; border-radius: 50%; background: var(--brand-mist); color: var(--brand-ink); display: grid; place-items: center; font-size: .85rem; }

section h2 { font-size: 1.55rem; letter-spacing: -.02em; margin: 0; }
.tiles-sec { padding-top: 34px; }
.tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 14px; margin-top: 16px; }
.tile { background: #fff; border: 1px solid var(--line); border-radius: var(--radius); padding: 16px 12px 14px; display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer; text-align: center; color: var(--text); transition: transform .18s, box-shadow .18s, border-color .18s; }
.tile:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); border-color: var(--brand); }
.tile-pic { width: 78px; height: 78px; border-radius: 50%; background: var(--brand-soft); display: grid; place-items: center; font-size: 2.3rem; overflow: hidden; margin-bottom: 6px; transition: background .18s; }
.tile:hover .tile-pic { background: var(--brand-mist); }
.tile-pic img { width: 100%; height: 100%; object-fit: cover; }
.tile strong { font-size: .95rem; }
.tile small { color: var(--muted); }

#products { padding-top: 34px; scroll-margin-top: 120px; }
.sec-head { display: flex; justify-content: space-between; align-items: end; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; }
.sort { display: flex; align-items: center; gap: 12px; color: var(--muted); font-size: .9rem; }
.sort select { border: 1px solid var(--line); border-radius: 10px; padding: 7px 10px; background: #fff; font: inherit; color: var(--text); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(236px, 1fr)); gap: 18px; padding-bottom: 12px; }
.card { background: var(--card); border: 1px solid var(--line); border-radius: var(--radius); overflow: hidden; display: flex; flex-direction: column; box-shadow: var(--shadow); transition: transform .2s, box-shadow .2s, border-color .2s; }
.card:hover { transform: translateY(-5px); box-shadow: var(--shadow-lg); border-color: transparent; }
.pic { aspect-ratio: 1 / 1; background: radial-gradient(circle at 50% 38%, #fff 0%, var(--brand-soft) 78%); display: grid; place-items: center; position: relative; overflow: hidden; }
.pic img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .35s; }
.card:hover .pic img { transform: scale(1.05); }
.pic .emoji { font-size: 4.6rem; filter: drop-shadow(0 8px 10px rgba(0,0,0,.14)); transition: transform .3s; }
.card:hover .pic .emoji { transform: scale(1.1) rotate(-3deg); }
.ribbon { position: absolute; left: 0; top: 14px; background: var(--green); color: #fff; font-size: .74rem; font-weight: 800; padding: 4px 10px 4px 9px; border-radius: 0 999px 999px 0; letter-spacing: .02em; }
.sold-tag { position: absolute; inset: 0; background: rgba(255,255,255,.72); display: grid; place-items: center; font-weight: 800; color: var(--muted); }
.body { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 5px; flex: 1; }
.kicker { font-size: .7rem; text-transform: uppercase; letter-spacing: .1em; color: var(--muted); font-weight: 700; }
.head { display: flex; justify-content: space-between; gap: 8px; align-items: flex-start; }
.body h3 { margin: 0; font-size: 1.02rem; line-height: 1.3; }
.badge { font-size: .68rem; font-weight: 700; border-radius: 6px; padding: 3px 8px; background: var(--brand-mist); color: var(--brand-ink); white-space: nowrap; }
.badge.veg { background: #dcfce7; color: #166534; }
.badge.nonveg { background: #fee2e2; color: #991b1b; }
.rating { align-self: flex-start; background: var(--green); color: #fff; font-size: .76rem; font-weight: 700; border-radius: 6px; padding: 1px 7px; }
.desc { margin: 0; color: var(--muted); font-size: .88rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.foot { margin-top: auto; padding-top: 10px; display: grid; gap: 10px; }
.price { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 8px; }
.price .now { font-size: 1.22rem; font-weight: 800; letter-spacing: -.01em; }
.price .was { color: var(--muted); font-size: .9rem; }
.price .off { color: var(--green); font-weight: 700; font-size: .86rem; }
.price .unit { color: var(--muted); font-size: .8rem; flex-basis: 100%; }
.price .unit.from { flex-basis: auto; }
.sold { color: var(--muted); font-size: .9rem; }
.act { display: flex; }
.btn { display: inline-flex; justify-content: center; align-items: center; border: 0; background: var(--brand); color: var(--on-brand); border-radius: 12px; padding: 11px 20px; font-weight: 700; cursor: pointer; text-decoration: none; transition: transform .12s, background .15s, box-shadow .15s; }
.btn:hover { background: var(--brand-deep); color: #fff; }
.btn:active { transform: scale(.97); }
.btn.add, .btn.small { width: 100%; padding: 10px 14px; }
.btn.alt { background: #fff; color: var(--brand-ink); border: 2px solid var(--brand); }
.btn.alt:hover { background: var(--brand-soft); color: var(--brand-ink); }
.btn.quiet { background: transparent; color: var(--muted); font-weight: 500; padding: 8px 0; }
.btn.quiet:hover { background: transparent; color: var(--text); }
.stepper { display: flex; align-items: center; justify-content: space-between; border: 2px solid var(--brand); border-radius: 12px; overflow: hidden; width: 100%; background: #fff; }
.stepper button { border: 0; background: var(--brand-soft); color: var(--brand-ink); width: 40px; height: 36px; font-size: 1.25rem; font-weight: 700; cursor: pointer; transition: background .12s; }
.stepper button:hover { background: var(--brand-mist); }
.stepper span { font-weight: 800; }
.empty { color: var(--muted); padding: 36px 0; text-align: center; }
.contact-buttons { display: flex; flex-wrap: wrap; gap: 12px; margin: 22px 0 6px; }
.contact-buttons .btn { padding: 13px 24px; border-radius: 999px; }

.about { background: #fff; margin-top: 44px; padding: 40px 0 44px; border-top: 1px solid var(--line); }
.about .cols { display: grid; grid-template-columns: 1.3fr 1fr; gap: 40px; }
.about p { color: var(--muted); max-width: 36em; margin: 10px 0 0; }
.about dl { margin: 0; display: grid; gap: 14px; }
.about dl > div { display: block; }
.about dt { color: var(--muted); font-size: .72rem; text-transform: uppercase; letter-spacing: .1em; font-weight: 700; }
.about dd { margin: 2px 0 0; font-weight: 600; }
footer { background: #14151a; color: #a4a9b3; font-size: .86rem; padding: 22px 0 24px; }
footer .wrap { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
footer strong { color: #fff; }

.scrim { position: fixed; inset: 0; background: rgba(10,12,18,.5); backdrop-filter: blur(2px); z-index: 20; }
.cart { position: fixed; top: 0; right: 0; bottom: 0; width: min(440px, 100%); background: #fff; z-index: 21; transform: translateX(100%); transition: transform .25s cubic-bezier(.2,.8,.2,1); display: flex; flex-direction: column; box-shadow: -12px 0 40px rgba(0,0,0,.2); visibility: hidden; }
.cart.open { transform: none; visibility: visible; }
.cart header { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid var(--line); }
.cart header h2 { margin: 0; font-size: 1.2rem; }
.cart .scroll { overflow: auto; padding: 6px 20px 24px; flex: 1; }
.lines { list-style: none; margin: 0; padding: 0; }
.line { display: grid; grid-template-columns: 58px 1fr auto; gap: 12px; align-items: center; padding: 14px 0; border-bottom: 1px solid var(--line); }
.thumb { width: 58px; height: 58px; border-radius: 12px; background: var(--brand-soft); display: grid; place-items: center; font-size: 1.8rem; overflow: hidden; }
.thumb img { width: 100%; height: 100%; object-fit: cover; }
.line .info { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.line .stepper { width: 112px; margin-top: 4px; }
.line .stepper button { width: 32px; height: 28px; }
.muted { color: var(--muted); font-size: .86rem; }
.sum { font-weight: 800; }
.save { background: #e8f7ee; color: var(--green); border-radius: 10px; padding: 9px 12px; font-weight: 700; font-size: .88rem; margin-top: 14px; }
.total { display: flex; justify-content: space-between; font-size: 1.2rem; font-weight: 800; padding: 14px 0 4px; }
.checkout label { display: block; font-size: .8rem; font-weight: 600; color: var(--muted); margin-top: 12px; }
.checkout input, .checkout textarea { width: 100%; border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px; font: inherit; margin-top: 4px; background: var(--bg); }
.checkout input:focus, .checkout textarea:focus { outline: none; border-color: var(--brand); background: #fff; }
.actions { display: grid; gap: 10px; margin-top: 18px; }
.actions .btn { padding: 13px 18px; }
.cart-bar { display: none; }

/* Menu layout: a list, like a food-ordering app. */
.ly-menu .grid { grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); gap: 0 28px; }
.ly-menu .grid .group { grid-column: 1 / -1; font-size: 1.25rem; margin: 26px 0 6px; padding-bottom: 8px; border-bottom: 2px solid var(--brand-mist); }
.ly-menu .card { flex-direction: row; justify-content: space-between; align-items: flex-start; gap: 14px; border: 0; border-bottom: 1px solid var(--line); border-radius: 0; box-shadow: none; background: transparent; padding: 18px 0; }
.ly-menu .card:hover { transform: none; box-shadow: none; }
.ly-menu .body { padding: 0; flex: 1; }
.ly-menu .pic { width: 118px; height: 118px; aspect-ratio: auto; border-radius: 16px; flex: none; position: relative; }
.ly-menu .pic .emoji { font-size: 3rem; }
.ly-menu .foot { display: flex; align-items: center; justify-content: space-between; padding-top: 8px; }
.ly-menu .price .now { font-size: 1.05rem; }
.ly-menu .act { position: static; width: 112px; }
.btn.add-menu { background: #fff; color: var(--brand-ink); border: 2px solid var(--brand); padding: 6px 18px; width: 100%; text-transform: uppercase; letter-spacing: .06em; font-size: .85rem; }
.btn.add-menu:hover { background: var(--brand); color: var(--on-brand); }
.vmark { width: 16px; height: 16px; border: 2px solid var(--green); display: inline-grid; place-items: center; border-radius: 3px; flex: none; }
.vmark::after { content: ''; width: 7px; height: 7px; border-radius: 50%; background: var(--green); }
.vmark.nonveg { border-color: var(--red); }
.vmark.nonveg::after { background: var(--red); }

/* Services layout: a clean price list with a booking button. */
.ly-services .grid { grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); }
.ly-services .pic, .st-elegant.ly-services .pic { aspect-ratio: 16 / 7; }
.ly-services .pic .emoji { font-size: 3.4rem; }

/* Elegant: serif headlines, sharper corners, quiet buttons. */
.st-elegant { --head-font: Georgia, 'Times New Roman', Times, serif; --radius: 6px; }
.st-elegant .hero h1, .st-elegant section h2, .st-elegant .brand { font-weight: 600; }
.st-elegant .hero h1 { letter-spacing: -.01em; }
.st-elegant .brand { font-family: var(--head-font); letter-spacing: 0; }
.st-elegant .btn, .st-elegant .stepper, .st-elegant .btn.add-menu { border-radius: 2px; text-transform: uppercase; letter-spacing: .08em; font-size: .78rem; }
.st-elegant .btn.light, .st-elegant .cart-btn { border-radius: 2px; }
.st-elegant .art { border-radius: 4px; }
.st-elegant .brand .mark, .st-elegant .brand img { border-radius: 4px; }
.st-elegant .pic { aspect-ratio: 4 / 5; background: radial-gradient(circle at 50% 40%, #fff, var(--brand-soft)); }
.st-elegant .tile-pic { border-radius: 4px; }
.st-elegant .chip, .st-elegant .ribbon { border-radius: 2px; }
.st-elegant .ly-menu .pic, .st-elegant.ly-menu .pic { aspect-ratio: auto; }

/* Bold: a dark header and a darker hero. */
.st-bold header.top { background: #111827; box-shadow: none; }
.st-bold .brand { color: #fff; }
.st-bold #search { background: #1f2937; border-color: #374151; color: #fff; }
.st-bold #search:focus { background: #111827; }
.st-bold .search svg { color: #9ca3af; }
.st-bold .cats { border-color: #1f2937; background: #111827; }
.st-bold .chip { background: #1f2937; border-color: #374151; color: #e5e7eb; }
.st-bold .chip[aria-pressed='true'] { background: var(--brand); border-color: var(--brand); color: var(--on-brand); }
.st-bold .hero { background: linear-gradient(120deg, #111827 0%, color-mix(in srgb, var(--brand) 55%, #111827) 100%); color: #fff; }
.st-bold .btn.light { background: var(--brand); color: var(--on-brand); }
.st-bold .btn.light:hover { background: #fff; color: #111827; }
.st-bold .hero h1 { font-weight: 900; text-transform: uppercase; letter-spacing: -.02em; }
.st-bold .ribbon { background: var(--red); }
.st-bold .announce { background: var(--brand); color: var(--on-brand); font-weight: 600; }
.st-bold .price .off { color: var(--red); }

@media (max-width: 860px) {
  .hero-in { grid-template-columns: 1fr; padding-top: 34px; padding-bottom: 46px; }
  .hero-art { display: none; }
  .about .cols { grid-template-columns: 1fr; gap: 22px; }
  .perks li { border-right: 0; border-bottom: 1px solid var(--line); }
  .ly-menu .grid { grid-template-columns: 1fr; }
}
@media (max-width: 640px) {
  body { padding-bottom: 72px; }
  .bar { grid-template-columns: 1fr auto; gap: 10px 12px; padding-top: 10px; padding-bottom: 10px; min-height: 0; }
  .search { grid-column: 1 / -1; grid-row: 2; max-width: none; }
  .cart-btn { grid-column: 2; grid-row: 1; padding: 9px 14px; }
  .cart-btn .label { display: none; }
  .grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .body { padding: 10px 11px 12px; }
  .body h3 { font-size: .94rem; }
  .pic .emoji { font-size: 3.4rem; }
  .price .now { font-size: 1.08rem; }
  .tiles { grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 10px; }
  .tile-pic { width: 62px; height: 62px; font-size: 1.8rem; }
  .perks ul { margin-top: -18px; grid-template-columns: 1fr 1fr; }
  .perks li { padding: 12px; font-size: .82rem; }
  .hero-in { padding-top: 26px; }
  .ly-menu .grid { grid-template-columns: 1fr; }
  .ly-menu .pic { width: 96px; height: 96px; }
  .ly-services .grid { grid-template-columns: 1fr; }
  .cart-bar { position: fixed; left: 12px; right: 12px; bottom: 12px; z-index: 7; display: flex; justify-content: space-between; align-items: center; gap: 10px; background: var(--brand); color: var(--on-brand); border: 0; border-radius: 14px; padding: 14px 18px; font-weight: 700; box-shadow: 0 10px 28px rgba(0,0,0,.28); cursor: pointer; }
  .cart-bar[hidden] { display: none !important; }
}
@media (prefers-reduced-motion: reduce) { * { transition: none !important; scroll-behavior: auto !important; } }
`
}

export function indexHtml(cfg, refs, { csp = true } = {}) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const b = cfg.business
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${csp ? `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'">\n` : ''}<title>${esc(b.name)}</title>
<meta name="description" content="${esc(b.tagline || b.name)}">
<meta name="theme-color" content="${esc(b.color)}">
<link rel="stylesheet" href="${esc(refs.css)}">
<script src="${esc(refs.data)}" defer></script>
<script src="${esc(refs.js)}" defer></script>
</head>
<body>
<div class="announce" id="announce" hidden><span id="offer"></span></div>
<header class="top">
  <div class="wrap bar">
    <div class="brand"><img id="brand-logo" hidden width="40" height="40" alt=""><span class="mark" id="brand-mark" hidden></span><span id="brand-name"></span></div>
    <div class="search" id="search-wrap">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="search" type="search" placeholder="Search products" aria-label="Search">
    </div>
    <button class="cart-btn" id="open-cart" type="button" hidden aria-label="Open your cart">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6h15l-1.6 9H8z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>
      <span class="label">Cart</span><span class="count" id="cart-count" hidden>0</span>
    </button>
  </div>
  <nav class="cats" id="cats-nav" aria-label="Categories"><div class="wrap"><div class="chips" id="chips"></div></div></nav>
</header>
<main id="shop">
  <section class="hero" id="hero">
    <img class="hero-bg" id="hero-bg" hidden alt="" width="1200" height="600">
    <div class="wrap hero-in">
      <div class="hero-copy">
        <p class="eyebrow" id="tagline"></p>
        <h1 id="banner"></h1>
        <p class="sub" id="hero-sub"></p>
        <a class="btn light" id="hero-cta" href="#products">Explore now</a>
      </div>
      <div class="hero-art" id="hero-art" aria-hidden="true"></div>
    </div>
  </section>
  <section class="perks wrap" id="perks" aria-label="Why choose us"><ul id="perk-list"></ul></section>
  <section class="wrap tiles-sec" id="tiles-sec"><h2>Browse by category</h2><div class="tiles" id="tiles"></div></section>
  <section class="wrap" id="products">
    <div class="sec-head">
      <h2 id="heading"></h2>
      <div class="sort"><span id="result-count"></span><label id="sort-wrap">Sort by
        <select id="sort" aria-label="Sort by"><option value="">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="off">Biggest discount</option></select></label></div>
    </div>
    <div class="grid" id="grid"></div>
    <p class="empty" id="empty" hidden>Nothing matches your search.</p>
    <div class="contact-buttons" id="contact-buttons"></div>
  </section>
</main>
<section class="about" id="about">
  <div class="wrap cols">
    <div><h2>About us</h2><p id="about-text"></p></div>
    <dl>
      <div id="address-row"><dt>Address</dt><dd id="address"></dd></div>
      <div id="hours-row"><dt>Hours</dt><dd id="hours"></dd></div>
      <div id="phone-row"><dt>Phone</dt><dd><a id="phone"></a></dd></div>
      <div id="email-row"><dt>Email</dt><dd><a id="email"></a></dd></div>
    </dl>
  </div>
</section>
<footer><div class="wrap"><span>&copy; <span id="year"></span> <strong id="foot-name"></strong></span></div></footer>

<button class="cart-bar" id="cart-bar" type="button" hidden><span id="bar-count"></span><span>View cart &middot; <span id="bar-total"></span></span></button>
<div class="scrim" id="scrim" hidden></div>
<aside class="cart" id="cart" aria-hidden="true" aria-label="Your cart">
  <header><h2>Your cart</h2><button class="btn quiet" id="close-cart" type="button">Close</button></header>
  <div class="scroll">
    <p class="muted" id="cart-empty">Your cart is empty.</p>
    <ul class="lines" id="cart-lines"></ul>
    <div class="checkout" id="checkout" hidden>
      <div class="save" id="cart-save" hidden></div>
      <div class="total"><span>Total</span><span id="cart-total"></span></div>
      <label for="c-name">Your name</label><input id="c-name" autocomplete="name">
      <label for="c-phone">Phone</label><input id="c-phone" type="tel" autocomplete="tel">
      <label for="c-address">Delivery address or table</label><textarea id="c-address" rows="2" autocomplete="street-address"></textarea>
      <label for="c-note">Note</label><input id="c-note">
      <div class="actions">
        <button class="btn" id="order-whatsapp" type="button">Order on WhatsApp</button>
        <button class="btn alt" id="order-email" type="button">Order by email</button>
        <button class="btn alt" id="order-upi" type="button">Pay with UPI</button>
        <p class="muted" id="no-method" hidden>Ordering is not set up yet. Add a WhatsApp number or email in the studio.</p>
        <button class="btn quiet" id="clear-cart" type="button">Empty the cart</button>
      </div>
    </div>
  </div>
</aside>
</body>
</html>
`
}
