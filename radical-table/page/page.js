/* Draws a business page from its information and a template.
   The template (order, lettering, words, starting color) lives in the database apart from the business's own words and photos,
   so changing a template never changes what someone wrote. Everything is added as text, never as HTML. */
window.RTPage = (function () {
  var FONTS = {
    quiet: ['Newsreader', 'Figtree', 'Soft serif'], strong: ['Archivo', 'Archivo', 'Strong and plain'], classic: ['Source Serif', 'Libre Franklin', 'Classic serif'],
    lively: ['Bricolage', 'Figtree', 'Lively'], warm: ['Fraunces', 'Figtree', 'Warm serif'], plain: ['Libre Franklin', 'Libre Franklin', 'Clean and simple']
  };
  var WORDS = { services: 'Services', story: 'Our story', gallery: 'Photos', quotes: 'Kind words', offers: 'Offers', contact: 'Get in touch', steps: 'How it works', faq: 'Questions people ask' };
  /* the upgraded version is a small website: each page, its name in the menu, and what it holds */
  var SITE = [['home', 'Home', ['services', 'story', 'gallery', 'quotes']], ['services', 'Services', ['services', 'steps', 'offers', 'faq']], ['about', 'About', ['story', 'quotes']], ['photos', 'Photos', ['gallery']], ['contact', 'Contact', ['contact']]];
  var MORE = { services: ['services', 'See all services'], story: ['about', 'Read our story'], gallery: ['photos', 'See all photos'] };
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.append(arguments[i]); return p; }

  /* color help: keeps lettering readable whatever color is chosen */
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function hex(a) { return '#' + a.map(function (v) { return Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0'); }).join(''); }
  function lum(h) { var a = rgb(h).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  function mix(a, b, k) { var x = rgb(a), y = rgb(b); return hex(x.map(function (v, i) { return v * (1 - k) + y[i] * k; })); }
  function dark(h, on, want) { var k = 0, c = h; while (ratio(c, on) < want && k < 1) { k += .05; c = mix(h, '#000000', k); } return c; }
  function good(h) { return /^#[0-9a-f]{6}$/i.test(h || ''); }

  function safe(u, pic) {
    u = String(u || '');
    if (pic) return /^(https:\/\/|blob:|data:image\/(jpeg|png|webp);)/i.test(u) || /^\.\.\/(images|page\/samples)\/[\w-]+\.webp$/.test(u) ? u : '';
    return /^(https:\/\/|tel:|mailto:)/i.test(u) ? u : '';
  }
  function link(u, t, c) {
    u = safe(u); if (!u) return el('span', null, t);
    var a = el('a', c, t); a.href = u;
    if (/^https/i.test(u)) { a.target = '_blank'; a.rel = 'noopener'; a.append(el('span', 'sr', ' (opens in a new tab)')); }
    return a;
  }
  function photo(p, c) { if (!p || !safe(p.url, true)) return null; var i = el('img', c); i.src = safe(p.url, true); i.alt = p.alt || ''; if (/^\d{1,3}% \d{1,3}%$/.test(p.pos || '')) i.style.objectPosition = p.pos; return i; }
  function paras(t) { var f = document.createDocumentFragment(); String(t || '').split(/\n+/).filter(function (x) { return x.trim(); }).forEach(function (x) { f.append(el('p', null, x)); }); return f; }
  function list(a) { return Array.isArray(a) ? a : []; }
  function up(a) { return list(a).slice().sort(function (x, y) { return (x.position || 0) - (y.position || 0); }); }

  /* the directory's information first, then what the owner wrote just for this page */
  function merge(b, c, id, set) {
    c = c || {};
    return {
      template: id, settings: set || {}, brand: c.brand, soft: c.soft, ink: c.ink, gentle: c.gentle === true, face: c.face === true, font: c.font, logo: c.logo, name: b.name, person: b.person, area: b.area, headline: c.headline || b.summary, intro: c.intro || '',
      story: c.story || b.about, hero: c.hero || (b.photo_url ? { url: b.photo_url, alt: b.photo_alt, pos: b.photo_position } : null), gallery: c.gallery, hours: c.hours, links: c.links, quotes: c.quotes,
      services: up(b.business_services).map(function (s) { var p = list(c.service_photos).filter(function (x) { return x.title === s.title; })[0]; return { title: s.title, description: s.description, photo: p }; }),
      plus: c.plus === true, facts: c.facts, steps: c.steps, faqs: c.faqs, portrait: c.portrait, closing: c.closing, contacts: up(b.business_contacts).filter(function (x) { return x.is_public !== false; }), offers: up(b.listings), action: b.action_url ? { label: b.action_label, url: b.action_url } : null
    };
  }

  /* web = { page: 'about', href: function (page), go: function (page) } tells the upgraded version which page to show and how to reach the others */
  function render(root, d, web) {
    web = web || {};
    var s = d.settings || {}, id = /^[a-z]{3,20}$/.test(d.template || '') ? d.template : 'clear', words = Object.assign({}, WORDS, s.words), f = FONTS[d.font] || FONTS[s.font] || FONTS.plain;
    var brand = good(d.brand) ? d.brand : good(s.brand) ? s.brand : '#3A2A1E';
    root.textContent = ''; var plus = d.plus === true; root.className = 'biz t-' + id + (plus ? ' plus' : '') + (d.gentle ? ' gentle' : '');
    var solid = dark(brand, '#FFFFFF', 4.6), v = { '--brand': solid, '--ink': dark(mix(brand, '#000000', .72), '#FFFFFF', 12), '--deep': dark(mix(brand, '#000000', .45), '#FFFFFF', 9), '--tint': mix(brand, '#FFFFFF', .91), '--line': mix(brand, '#FFFFFF', .72), '--text': dark(brand, mix(brand, '#FFFFFF', .91), 4.6), '--head': '"' + f[0] + '",Georgia,serif', '--body': '"' + f[1] + '",system-ui,sans-serif' };
    /* a business can bring a soft second color for backgrounds and its own dark lettering color */
    if (good(d.soft)) { v['--tint'] = mix(d.soft, '#FFFFFF', 0); v['--text'] = dark(brand, v['--tint'], 4.6); }
    if (good(d.ink)) { v['--ink'] = dark(d.ink, v['--tint'], 7); v['--deep'] = v['--ink']; }
    for (var k in v) root.style.setProperty(k, v[k]);

    function act(c) { return d.action && safe(d.action.url) ? link(d.action.url, d.action.label || 'Get in touch', c || 'go') : null; }
    var logo = d.logo && photo({ url: d.logo.url, alt: d.name }, 'logo');
    function to(k, t, c) { var a = add(el('a', c), t); a.href = web.href ? web.href(k) : '#'; a.addEventListener('click', function (e) { if (!web.go || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); web.go(k); }); return a; }
    var top = add(el('header', 'top'), add(el('p', 'who'), plus ? to('home', logo || d.name) : logo || d.name), act('go small'));
    var hero = el('div', 'hero'), say = add(el('div', 'say'), el('h1', null, d.headline || d.name), d.intro ? el('p', 'intro', d.intro) : null, act(), d.area ? el('p', 'area', d.area) : null), pic = photo(d.hero, 'pic');
    if (!pic) hero.classList.add('nopic');
    add(hero, say, pic);
    var call = list(d.contacts).filter(function (c) { return c.kind === 'Phone' && c.value && safe(c.url); })[0];
    if (plus) {
      if (call && !/^tel:/i.test(d.action && d.action.url || '')) say.insertBefore(add(el('p', 'call'), 'or call ', link(call.url, call.value)), say.querySelector('.area'));
      if (id === 'shelf') { var two = list(d.gallery).slice(0, 2).map(function (p) { return photo(p); }).filter(Boolean); if (pic && two.length === 2) { hero.classList.add('three'); add(hero, add(el('div', 'side'), two[0], two[1])); } }
    }
    function facts() { var a = list(d.facts).filter(function (i) { return i.text; }); if (!a.length) return null; var u = el('ul', 'facts'); a.forEach(function (i) { u.append(el('li', null, i.text)); }); return u; }
    function closing() { var b = act(); if (!b) return null; var w = add(el('div'), el('h2', null, d.closing || 'Ready when you are.'), b, call && !/^tel:/i.test(d.action.url) ? add(el('p', 'call'), 'or call ', link(call.url, call.value)) : null); return add(el('section', 'close'), w); }
    /* photos open larger in a real dialog, so Escape and the close button both work */
    function big(p) {
      var o = el('dialog', 'big'), x = el('button', null, 'Close'); x.type = 'button'; x.addEventListener('click', function () { o.close(); }); o.setAttribute('aria-label', p.alt || 'Photo');
      o.addEventListener('close', function () { o.remove(); }); o.addEventListener('click', function (e) { if (e.target === o) o.close(); }); var i = photo(p); i.style.objectPosition = ''; add(o, x, i); root.append(o); o.showModal();
    }

    var make = {
      services: function (x) { var a = list(d.services).filter(function (i) { return i.title; }); if (!a.length) return; var u = el('ul', 'rows'); if (plus && a.some(function (i) { return photo(i.photo); })) { u.className = 'cards c' + Math.min(a.length, 4); } a.forEach(function (i) { u.append(add(el('li', plus && u.className !== 'rows' && !photo(i.photo) ? 'plain' : null), plus ? photo(i.photo) : null, el('h3', null, i.title), i.description ? el('p', null, i.description) : null)); }); return add(x, u); },
      steps: function (x) { var a = plus ? list(d.steps).filter(function (i) { return i.title; }) : []; if (!a.length) return; var u = el('ol', 'steps'); a.forEach(function (i) { u.append(add(el('li'), el('h3', null, i.title), i.text ? el('p', null, i.text) : null)); }); return add(x, u); },
      faq: function (x) { var a = plus ? list(d.faqs).filter(function (i) { return i.q && i.a; }) : []; if (!a.length) return; var w = el('div', 'asks'); a.forEach(function (i) { w.append(add(el('details'), el('summary', null, i.q), add(el('div'), paras(i.a)))); }); return add(x, w); },
      story: function (x) { if (!String(d.story || '').trim()) return; var f = (plus || d.face) && photo(d.portrait, 'face'); if (f) x.classList.add('withface'); return add(x, add(el('div', 'prose'), paras(d.story), d.person ? el('p', 'sign', d.person) : null), f || null); },
      gallery: function (x) { var a = list(d.gallery).map(function (p) { return photo(p); }).filter(Boolean); if (!a.length) return; var u = el('ul', 'pics n' + Math.min(a.length, 6)); a.forEach(function (i, n) { var b = i; if (plus) { b = el('button', 'zoom'); b.type = 'button'; b.setAttribute('aria-label', 'See larger: ' + (i.alt || 'photo ' + (n + 1))); b.append(i); b.addEventListener('click', function () { big({ url: i.getAttribute('src'), alt: i.alt }); }); } u.append(add(el('li'), b)); }); return add(x, u); },
      quotes: function (x) { var a = list(d.quotes).filter(function (q) { return q.text && q.name && q.ok; }); if (!a.length) return; var u = el('div', 'quotes'); a.forEach(function (q) { u.append(add(el('blockquote'), el('p', null, q.text), el('footer', null, q.name))); }); return add(x, u); },
      offers: function (x) { var a = list(d.offers).filter(function (o) { return o.title; }); if (!a.length) return; var u = el('ul', 'rows deals'); a.forEach(function (o) { u.append(add(el('li'), el('h3', null, o.title), o.description ? el('p', null, o.description) : null, o.link_url ? add(el('p'), link(o.link_url, o.link_label || 'Learn more')) : null)); }); return add(x, u); },
      contact: function (x) {
        var c = list(d.contacts).filter(function (i) { return i.value; }), h = list(d.hours).filter(function (i) { return i.day && i.time; }), l = list(d.links).filter(function (i) { return safe(i.url); }), w = el('div', 'reach');
        if (!c.length && !h.length && !l.length) return;
        if (c.length) { var dl = el('dl'); c.forEach(function (i) { dl.append(add(el('div'), el('dt', null, i.kind), add(el('dd'), link(i.url, i.value)))); }); w.append(dl); }
        if (h.length) { var t = el('dl', 'hours'); h.forEach(function (i) { t.append(add(el('div'), el('dt', null, i.day), el('dd', null, i.time))); }); w.append(add(el('div'), el('h3', null, 'Hours'), t)); }
        if (l.length) { var u = el('ul', 'links'); l.forEach(function (i) { u.append(add(el('li'), link(i.url, i.label || i.url))); }); w.append(add(el('div'), el('h3', null, 'Find us online'), u)); }
        return add(x, w);
      }
    };
    var main = el('main'), rest = el('div', 'rest'), title = ''; main.id = 'main'; main.tabIndex = -1;
    function section(k, bare) { var x = el('section', 's-' + k), h = el('h2', bare ? 'sr' : null, words[k]); h.id = 'h-' + k; x.setAttribute('aria-labelledby', h.id); x.append(h); return make[k](x) ? x : null; }
    if (plus) {
      var pages = SITE.filter(function (g) { return g[0] === 'home' || g[2].some(function (k) { return section(k); }); }), now = pages.filter(function (g) { return g[0] === web.page; })[0] || pages[0], front = now[0] === 'home';
      root.classList.add('on-' + now[0]); title = front ? '' : now[1];
      if (front) add(main, hero, facts()); else main.append(add(el('div', 'pagehead'), el('h1', null, now[1])));
      now[2].forEach(function (k) {
        var all = d.gallery; if (front && k === 'gallery') d.gallery = list(all).slice(0, 3);
        var x = section(k, !front && k === now[2][0]); d.gallery = all; if (!x) return;
        if (front && MORE[k]) (k === 'story' ? x.querySelector('.prose') : x).append(add(el('p', 'more'), to(MORE[k][0], MORE[k][1])));
        rest.append(x);
      });
      if (now[0] === 'contact' && d.action) rest.append(add(el('p', 'ask'), act()));
      add(main, rest, now[0] === 'contact' ? null : closing());
      var menu = el('ul'), nav = el('nav'), b = el('button', 'menu', 'Menu'); pages.forEach(function (g) { var a = to(g[0], g[1]); if (g === now) a.setAttribute('aria-current', 'page'); menu.append(add(el('li'), a)); });
      menu.id = 'menu'; b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'menu'); nav.setAttribute('aria-label', 'Main');
      b.addEventListener('click', function () { b.setAttribute('aria-expanded', String(nav.classList.toggle('open'))); });
      nav.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); b.focus(); } });
      top.insertBefore(add(nav, b, menu), top.children[1] || null);
    } else {
      var order = list(s.order).filter(function (k) { return make[k]; }); Object.keys(make).forEach(function (k) { if (order.indexOf(k) < 0) order.push(k); });
      order.forEach(function (k) { add(rest, section(k)); }); add(main, hero, rest);
    }
    var home = el('a', null, 'The Radical Table'); home.href = 'https://www.theradicaltable.com/'; home.target = '_top';
    root.append(top, main, add(el('footer', 'end'), add(el('p'), d.name + ' is a member of ', home, '.')));
    return title;
  }
  return { render: render, merge: merge, FONTS: FONTS, safe: safe, good: good };
})();
