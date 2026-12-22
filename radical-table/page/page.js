/* Draws a business page from its information and a template.
   The template (order, lettering, words, starting color) lives in the database apart from the business's own words and photos,
   so changing a template never changes what someone wrote. Everything is added as text, never as HTML. */
window.RTPage = (function () {
  var FONTS = {
    quiet: ['Newsreader', 'Figtree', 'Soft serif'], strong: ['Archivo', 'Archivo', 'Strong and plain'], classic: ['Source Serif', 'Libre Franklin', 'Classic serif'],
    lively: ['Bricolage', 'Figtree', 'Lively'], warm: ['Fraunces', 'Figtree', 'Warm serif'], plain: ['Libre Franklin', 'Libre Franklin', 'Clean and simple']
  };
  var WORDS = { services: 'Services', story: 'Our story', gallery: 'Photos', quotes: 'Kind words', offers: 'Offers', contact: 'Get in touch' };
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
    if (pic) return /^(https:\/\/|blob:|data:image\/(jpeg|png|webp);)/i.test(u) || /^\.\.\/images\/[\w-]+\.webp$/.test(u) ? u : '';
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
      template: id, settings: set || {}, brand: c.brand, font: c.font, logo: c.logo, name: b.name, person: b.person, area: b.area, headline: c.headline || b.summary, intro: c.intro || '',
      story: c.story || b.about, hero: c.hero || (b.photo_url ? { url: b.photo_url, alt: b.photo_alt, pos: b.photo_position } : null), gallery: c.gallery, hours: c.hours, links: c.links, quotes: c.quotes,
      services: up(b.business_services), contacts: up(b.business_contacts).filter(function (x) { return x.is_public !== false; }), offers: up(b.listings), action: b.action_url ? { label: b.action_label, url: b.action_url } : null
    };
  }

  function render(root, d, preview) {
    var s = d.settings || {}, id = /^[a-z]{3,20}$/.test(d.template || '') ? d.template : 'clear', words = Object.assign({}, WORDS, s.words), f = FONTS[d.font] || FONTS[s.font] || FONTS.plain;
    var brand = good(d.brand) ? d.brand : good(s.brand) ? s.brand : '#3A2A1E';
    root.textContent = ''; root.className = 'biz t-' + id;
    var solid = dark(brand, '#FFFFFF', 4.6), v = { '--brand': solid, '--ink': dark(mix(brand, '#000000', .72), '#FFFFFF', 12), '--deep': dark(mix(brand, '#000000', .45), '#FFFFFF', 9), '--tint': mix(brand, '#FFFFFF', .91), '--line': mix(brand, '#FFFFFF', .72), '--text': dark(brand, mix(brand, '#FFFFFF', .91), 4.6), '--head': '"' + f[0] + '",Georgia,serif', '--body': '"' + f[1] + '",system-ui,sans-serif' };
    for (var k in v) root.style.setProperty(k, v[k]);

    function act(c) { return d.action && safe(d.action.url) ? link(d.action.url, d.action.label || 'Get in touch', c || 'go') : null; }
    var logo = d.logo && photo({ url: d.logo.url, alt: d.name }, 'logo');
    var top = add(el('header', 'top'), add(el('p', 'who'), logo || d.name), act('go small'));
    var hero = el('div', 'hero'), say = add(el('div', 'say'), el('h1', null, d.headline || d.name), d.intro ? el('p', 'intro', d.intro) : null, act(), d.area ? el('p', 'area', d.area) : null), pic = photo(d.hero, 'pic');
    if (!pic) hero.classList.add('nopic');
    add(hero, say, pic);

    var make = {
      services: function (x) { var a = list(d.services).filter(function (i) { return i.title; }); if (!a.length) return; var u = el('ul', 'rows'); a.forEach(function (i) { u.append(add(el('li'), el('h3', null, i.title), i.description ? el('p', null, i.description) : null)); }); return add(x, u); },
      story: function (x) { if (!String(d.story || '').trim()) return; return add(x, add(el('div', 'prose'), paras(d.story), d.person ? el('p', 'sign', d.person) : null)); },
      gallery: function (x) { var a = list(d.gallery).map(function (p) { return photo(p); }).filter(Boolean); if (!a.length) return; var u = el('ul', 'pics n' + Math.min(a.length, 6)); a.forEach(function (i) { u.append(add(el('li'), i)); }); return add(x, u); },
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
    var main = el('main'); main.id = 'main'; main.tabIndex = -1; main.append(hero);
    var order = list(s.order).filter(function (k) { return make[k]; }); Object.keys(make).forEach(function (k) { if (order.indexOf(k) < 0) order.push(k); });
    var rest = el('div', 'rest');
    order.forEach(function (k, n) { var x = el('section', 's-' + k), h = el('h2', null, words[k]); h.id = 'h-' + k; x.setAttribute('aria-labelledby', h.id); x.append(h); if (make[k](x)) rest.append(x); });
    main.append(rest);
    var home = el('a', null, 'The Radical Table'); home.href = 'https://www.theradicaltable.com/'; home.target = '_top';
    root.append(top, main, add(el('footer', 'end'), add(el('p'), d.name + ' is a member of ', home, '.')));
  }
  return { render: render, merge: merge, FONTS: FONTS, safe: safe, good: good };
})();
