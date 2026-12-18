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
  function setQty(id, q) {
    q = Math.max(0, Math.min(99, q));
    if (q) cart[id] = q; else delete cart[id];
    save();
    renderGrid();
    renderCart();
  }

  // ---- header and footer ----
  document.title = S.name;
  $('brand-name').textContent = S.name;
  if (S.logo) { var logo = $('brand-logo'); logo.src = S.logo; logo.alt = ''; logo.hidden = false; }
  $('tagline').textContent = S.tagline;
  $('tagline').hidden = !S.tagline;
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
  $('shop').classList.toggle('no-cart', !cartOn);
  $('open-cart').hidden = !cartOn;

  // ---- items ----
  var cats = [];
  S.items.forEach(function (it) { if (it.category && cats.indexOf(it.category) < 0) cats.push(it.category); });
  var chips = $('chips');
  function chip(label, value) {
    var b = el('button', 'chip', label);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(category === value));
    b.addEventListener('click', function () { category = value; renderChips(); renderGrid(); });
    return b;
  }
  function renderChips() {
    chips.textContent = '';
    if (cats.length < 2) return;
    chips.appendChild(chip('All', ''));
    cats.forEach(function (c) { chips.appendChild(chip(c, c)); });
  }
  $('search').addEventListener('input', function (e) { query = e.target.value.trim().toLowerCase(); renderGrid(); });
  $('search-wrap').hidden = S.items.length < 8;

  function card(it) {
    var c = el('article', 'card' + (it.available ? '' : ' soldout'));
    var pic = el('div', 'pic');
    if (it.image) {
      var img = el('img');
      img.src = it.image; img.alt = ''; img.loading = 'lazy';
      pic.appendChild(img);
    } else {
      pic.appendChild(el('span', 'emoji', it.emoji || it.name.charAt(0).toUpperCase()));
    }
    c.appendChild(pic);
    var body = el('div', 'body');
    var top = el('div', 'head');
    top.appendChild(el('h3', '', it.name));
    if (it.badge) top.appendChild(el('span', 'badge' + (/^non-?veg$/i.test(it.badge) ? ' nonveg' : /^veg$/i.test(it.badge) ? ' veg' : ''), it.badge));
    body.appendChild(top);
    if (it.description) body.appendChild(el('p', 'desc', it.description));
    var foot = el('div', 'foot');
    var price = el('div', 'price', money(it.price));
    if (it.unit) price.appendChild(el('small', '', (it.unit === 'from' ? '' : ' / ') + it.unit));
    foot.appendChild(price);
    if (cartOn) {
      if (!it.available) foot.appendChild(el('span', 'sold', 'Sold out'));
      else if (cart[it.id]) foot.appendChild(stepper(it.id));
      else {
        var add = el('button', 'btn small', 'Add');
        add.type = 'button';
        add.addEventListener('click', function () { setQty(it.id, 1); });
        foot.appendChild(add);
      }
    } else if (!it.available) foot.appendChild(el('span', 'sold', 'Unavailable'));
    body.appendChild(foot);
    c.appendChild(body);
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
  function renderGrid() {
    var grid = $('grid');
    grid.textContent = '';
    var shown = 0;
    S.items.forEach(function (it) {
      if (category && it.category !== category) return;
      if (query && (it.name + ' ' + it.description + ' ' + it.category + ' ' + it.badge).toLowerCase().indexOf(query) < 0) return;
      grid.appendChild(card(it));
      shown++;
    });
    $('empty').hidden = shown > 0;
  }

  // ---- cart and ordering ----
  function orderText() {
    var lines = ['New order for ' + S.name, ''];
    Object.keys(cart).forEach(function (id) {
      var it = byId(id);
      if (it) lines.push(cart[id] + ' x ' + it.name + (it.unit && it.unit !== 'from' ? ' (' + it.unit + ')' : '') + ' - ' + money(it.price * cart[id]));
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
    var list = $('cart-lines');
    list.textContent = '';
    Object.keys(cart).forEach(function (id) {
      var it = byId(id);
      if (!it) return;
      var li = el('li', 'line');
      var info = el('div', 'info');
      info.appendChild(el('strong', '', it.name));
      info.appendChild(el('span', 'muted', money(it.price) + (it.unit && it.unit !== 'from' ? ' / ' + it.unit : '')));
      li.appendChild(info);
      li.appendChild(stepper(id));
      li.appendChild(el('span', 'sum', money(it.price * cart[id])));
      list.appendChild(li);
    });
    $('cart-empty').hidden = n > 0;
    $('checkout').hidden = n === 0;
    $('cart-total').textContent = money(total());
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
  --bg: #fafaf9;
  --card: #fff;
  --text: #1c1917;
  --muted: #78716c;
  --line: #e7e5e4;
  --radius: 14px;
}
* { box-sizing: border-box; }
html { background: var(--bg); }
body { margin: 0; color: var(--text); font: 16px/1.5 -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
[hidden] { display: none !important; }
a { color: var(--brand); }
.wrap { max-width: 1040px; margin: 0 auto; padding: 0 18px; }
header.top { background: var(--brand); color: var(--on-brand); position: sticky; top: 0; z-index: 5; }
header.top .wrap { display: flex; align-items: center; gap: 12px; min-height: 60px; }
.brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 1.15rem; flex: 1; min-width: 0; }
.brand img { width: 36px; height: 36px; border-radius: 8px; object-fit: cover; background: #fff; }
.brand span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cart-btn { position: relative; border: 2px solid currentColor; background: transparent; color: inherit; border-radius: 999px; padding: 6px 16px; font: inherit; font-weight: 600; cursor: pointer; }
.cart-btn .count { margin-left: 8px; background: var(--on-brand); color: var(--brand); border-radius: 999px; padding: 0 8px; font-size: .85rem; }
.hero { padding: 28px 0 8px; }
.hero p { margin: 0; color: var(--muted); font-size: 1.1rem; }
h2 { font-size: 1.5rem; margin: 22px 0 12px; }
.tools { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: 16px; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; flex: 1; }
.chip { border: 1px solid var(--line); background: var(--card); border-radius: 999px; padding: 6px 14px; font: inherit; cursor: pointer; color: var(--text); }
.chip[aria-pressed='true'] { background: var(--brand); border-color: var(--brand); color: var(--on-brand); }
#search { border: 1px solid var(--line); border-radius: 999px; padding: 8px 14px; font: inherit; min-width: 200px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 16px; padding-bottom: 8px; }
.card { background: var(--card); border: 1px solid var(--line); border-radius: var(--radius); overflow: hidden; display: flex; flex-direction: column; }
.card.soldout { opacity: .6; }
.pic { aspect-ratio: 4 / 3; background: #f5f5f4; display: grid; place-items: center; }
.pic img { width: 100%; height: 100%; object-fit: cover; display: block; }
.pic .emoji { font-size: 3.2rem; }
.body { padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
.head { display: flex; justify-content: space-between; gap: 8px; align-items: flex-start; }
.body h3 { margin: 0; font-size: 1.02rem; }
.badge { font-size: .72rem; border-radius: 999px; padding: 2px 8px; background: #f5f5f4; color: var(--muted); white-space: nowrap; }
.badge.veg { background: #dcfce7; color: #166534; }
.badge.nonveg { background: #fee2e2; color: #991b1b; }
.desc { margin: 0; color: var(--muted); font-size: .92rem; }
.foot { margin-top: auto; padding-top: 8px; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.price { font-weight: 700; }
.price small { font-weight: 400; color: var(--muted); }
.sold { color: var(--muted); font-size: .9rem; }
.btn { display: inline-block; border: 0; background: var(--brand); color: var(--on-brand); border-radius: 10px; padding: 10px 18px; font: inherit; font-weight: 600; cursor: pointer; text-decoration: none; }
.btn.small { padding: 6px 16px; }
.btn.alt { background: transparent; color: var(--brand); border: 2px solid var(--brand); }
.btn.quiet { background: transparent; color: var(--muted); font-weight: 400; padding: 6px 0; }
.stepper { display: inline-flex; align-items: center; border: 1px solid var(--line); border-radius: 10px; overflow: hidden; }
.stepper button { border: 0; background: #f5f5f4; width: 32px; height: 32px; font-size: 1.1rem; cursor: pointer; }
.stepper span { min-width: 30px; text-align: center; font-weight: 600; }
.empty { color: var(--muted); padding: 24px 0; }
.about { background: var(--card); border-top: 1px solid var(--line); margin-top: 28px; padding: 8px 0 28px; }
.about dl { margin: 0; display: grid; grid-template-columns: max-content 1fr; gap: 6px 16px; }
.about dl > div { display: contents; }
.about dt { color: var(--muted); }
.about dd { margin: 0; }
.contact-buttons { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
footer { color: var(--muted); font-size: .85rem; padding: 14px 0 28px; }
.scrim { position: fixed; inset: 0; background: rgba(0,0,0,.4); z-index: 9; }
.cart { position: fixed; top: 0; right: 0; bottom: 0; width: min(420px, 100%); background: var(--card); z-index: 10; transform: translateX(100%); transition: transform .2s; display: flex; flex-direction: column; box-shadow: -8px 0 30px rgba(0,0,0,.15); visibility: hidden; }
.cart.open { transform: none; visibility: visible; }
.cart header { display: flex; justify-content: space-between; align-items: center; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.cart header h2 { margin: 0; font-size: 1.2rem; }
.cart .scroll { overflow: auto; padding: 8px 18px 18px; flex: 1; }
.lines { list-style: none; margin: 0; padding: 0; }
.line { display: grid; grid-template-columns: 1fr auto auto; gap: 10px; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--line); }
.line .info { display: flex; flex-direction: column; min-width: 0; }
.muted { color: var(--muted); font-size: .88rem; }
.sum { font-weight: 600; min-width: 64px; text-align: right; }
.total { display: flex; justify-content: space-between; font-size: 1.15rem; font-weight: 700; padding: 14px 0; }
.checkout label { display: block; font-size: .88rem; color: var(--muted); margin-top: 10px; }
.checkout input, .checkout textarea { width: 100%; border: 1px solid var(--line); border-radius: 10px; padding: 9px 12px; font: inherit; }
.actions { display: grid; gap: 10px; margin-top: 16px; }
@media (max-width: 520px) { .grid { grid-template-columns: repeat(2, 1fr); gap: 10px; } .body { padding: 10px; } .pic .emoji { font-size: 2.4rem; } }
@media (prefers-reduced-motion: reduce) { .cart { transition: none; } }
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
<header class="top">
  <div class="wrap">
    <div class="brand"><img id="brand-logo" hidden width="36" height="36" alt=""><span id="brand-name"></span></div>
    <button class="cart-btn" id="open-cart" type="button" hidden>Cart<span class="count" id="cart-count" hidden>0</span></button>
  </div>
</header>
<main id="shop" class="wrap">
  <section class="hero"><p id="tagline"></p></section>
  <h2 id="heading"></h2>
  <div class="tools">
    <div class="chips" id="chips"></div>
    <div id="search-wrap"><input id="search" type="search" placeholder="Search" aria-label="Search"></div>
  </div>
  <div class="grid" id="grid"></div>
  <p class="empty" id="empty" hidden>Nothing matches your search.</p>
  <div class="contact-buttons" id="contact-buttons"></div>
</main>
<section class="about" id="about">
  <div class="wrap">
    <h2>About us</h2>
    <p id="about-text"></p>
    <dl>
      <div id="address-row"><dt>Address</dt><dd id="address"></dd></div>
      <div id="hours-row"><dt>Hours</dt><dd id="hours"></dd></div>
      <div id="phone-row"><dt>Phone</dt><dd><a id="phone"></a></dd></div>
      <div id="email-row"><dt>Email</dt><dd><a id="email"></a></dd></div>
    </dl>
  </div>
</section>
<footer><div class="wrap">&copy; <span id="year"></span> ${esc(b.name)}</div></footer>

<div class="scrim" id="scrim" hidden></div>
<aside class="cart" id="cart" aria-hidden="true" aria-label="Your cart">
  <header><h2>Your cart</h2><button class="btn quiet" id="close-cart" type="button">Close</button></header>
  <div class="scroll">
    <p class="muted" id="cart-empty">Your cart is empty.</p>
    <ul class="lines" id="cart-lines"></ul>
    <div class="checkout" id="checkout" hidden>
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
