/* The Radical Website Studio. Without the desk sign-in, everything stays in this browser.
   With it, the page is saved to the database, which checks for itself who may save and who may publish. */
(function () {
  var REST = 'https://ehwhoefzgmepuxkyvgho.supabase.co', KEY = 'sb_publishable_TpllMMSc_hKTbFsxwLmbVg_BMCNnoL6', SPOT = 'radical-studio-page';
  var db = supabase.createClient(REST, KEY, { auth: { storage: sessionStorage, storageKey: 'radical-table-desk', detectSessionInUrl: false } });
  var $ = function (id) { return document.getElementById(id); }, d = null, rec = null, staff = false, looks = [], step = 0, n = 0, dirty = false, ready = false, wide = 1280, timer;
  var COLORS = [['#4F6457', 'Sage green'], ['#23405C', 'Deep blue'], ['#7A2E22', 'Brick red'], ['#6A3D5C', 'Plum'], ['#1F5F66', 'Teal'], ['#8A5A2B', 'Copper']];
  /* the three designs offered; the others stay in the database */
  var OFFER = ['calm', 'steady', 'shelf'], EXAMPLE = { calm: 'page/samples/calm-1', steady: 'page/samples/steady-1', shelf: 'page/samples/shelf-1' };

  function el(t, a) { var x = document.createElement(t); for (var k in a || {}) { if (k === 'text') x.textContent = a[k]; else if (k === 'on') x.addEventListener('click', a[k]); else if (a[k] != null) x.setAttribute(k, a[k]); } for (var i = 2; i < arguments.length; i++) if (arguments[i] != null) x.append(arguments[i]); return x; }
  function btn(text, on, c) { return el('button', { type: 'button', 'class': 'btn ' + (c || 'alt'), text: text, on: on }); }
  function blank() { return { template: 'calm', brand: '', font: '', logo: null, name: '', person: '', area: '', headline: '', intro: '', story: '', hero: null, gallery: [], hours: [], links: [], quotes: [], services: [], contacts: [], action: { label: '', url: '' }, plus: false, facts: [], steps: [], faqs: [], portrait: null, closing: '' }; }
  /* turns what was typed into a safe link, or returns null when it cannot */
  function toLink(kind, v) {
    v = String(v || '').trim(); if (!v) return '';
    if (kind === 'Address') return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(v);
    if (kind === 'Email' || /^[^\s@\/]+@[^\s@\/]+\.[^\s@\/]+$/.test(v)) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'mailto:' + v : null;
    if (/^(tel|mailto):/i.test(v)) return v;
    var g = v.replace(/\D/g, '');
    if (kind === 'Phone' || /^[\d\s().+-]+$/.test(v)) { if (g.length === 10) return 'tel:+1' + g; if (g.length === 11 && g[0] === '1') return 'tel:+' + g; return null; }
    try { var u = new URL(/^https?:\/\//i.test(v) ? v.replace(/^http:/i, 'https:') : 'https://' + v); return u.hostname.indexOf('.') > 0 && u.protocol === 'https:' ? u.href : null; } catch (e) { return null; }
  }
  function look() { return looks.filter(function (t) { return t.id === d.template; })[0] || looks[0]; }

  /* ---- preview ---- */
  function page(examples) {
    var t = look(), x = examples, f = function (v, e) { return v || (x ? e : ''); }, ex = function (p) { return { url: '../' + p + '.webp', alt: 'Example photo' }; }, L = OFFER.indexOf(d.template) < 0 ? 'calm' : d.template, sam = function (k) { return ex('page/samples/' + L + '-' + k); };
    var named = function (a, k) { return a.filter(function (i) { return i[k]; }); };
    var s = named(d.services, 'title'), c = named(d.contacts, 'value').filter(function (i) { return i.is_public !== false; }).map(function (i) { return { kind: i.kind, value: i.value, url: toLink(i.kind, i.value) || '' }; });
    var u = toLink('', d.action.url);
    return {
      template: d.template, settings: t.settings, brand: d.brand, font: d.font, logo: d.logo, name: f(d.name, 'Your business name'), person: f(d.person, d.story ? '' : 'Your first name'), area: f(d.area, 'Your town'),
      headline: f(d.headline, 'Say what you do in one clear line.'), intro: f(d.intro, 'Then say who you do it for, and what makes working with you different.'),
      story: f(d.story, 'This is where you tell people why you started. Write it the way you would say it.'), hero: d.hero || (x ? ex(EXAMPLE[L]) : null),
      gallery: d.gallery.length || !x ? d.gallery : [sam(2), sam(3), sam(4)], hours: d.hours, links: d.links.map(function (l) { return { label: l.label, url: toLink('', l.url) || '' }; }), quotes: d.quotes,
      services: s.length || !x ? s : ['Your first service', 'Your second service', 'Your third service', 'Your fourth service'].slice(0, d.plus ? 3 : 4).map(function (t, i) { return { title: t, description: 'One or two sentences about what people get.', photo: sam(i + 2) }; }),
      contacts: c.length || !x ? c : [{ kind: 'Phone', value: 'Your phone number', url: '' }, { kind: 'Email', value: 'Your email', url: '' }],
      plus: d.plus, portrait: d.portrait || (x ? sam(3) : null), closing: f(d.closing, 'Ready when you are.'),
      facts: named(d.facts, 'text').length || !x ? d.facts : [{ text: 'A quick fact' }, { text: 'Another one' }, { text: 'And one more' }],
      steps: named(d.steps, 'title').length || !x ? d.steps : [{ title: 'First', text: 'What someone does to get started.' }, { title: 'Next', text: 'What you do together.' }, { title: 'Then', text: 'What they walk away with.' }],
      faqs: named(d.faqs, 'q').length || !x ? d.faqs : [{ q: 'A question people always ask you', a: 'Your answer, in a sentence or two.' }, { q: 'Another one', a: 'Your answer.' }],
      offers: rec ? rec.listings : [], action: u ? { label: d.action.label || 'Get in touch', url: u } : x ? { label: d.action.label || 'Your main button', url: 'https://example.com/' } : null
    };
  }
  function show() { if (ready && d) $('frame').contentWindow.postMessage({ type: 'studio-page', page: page(true), at: { Story: 'about', Services: 'services', Photos: 'photos', Contact: 'contact', 'Kind words': 'about', Extras: 'services' }[STEPS[step][0]] || 'home' }, location.origin); }
  function size() { var b = $('stage'), k = Math.min(1, b.clientWidth / wide), f = $('frame'); f.style.width = wide + 'px'; f.style.height = b.clientHeight / k + 'px'; f.style.transform = 'scale(' + k + ')'; f.style.marginLeft = Math.max(0, (b.clientWidth - wide * k) / 2) + 'px'; }
  window.addEventListener('message', function (e) { if (e.origin === location.origin && e.source === $('frame').contentWindow && e.data && e.data.type === 'studio-ready') { ready = true; show(); } });
  if ('ResizeObserver' in window) new ResizeObserver(size).observe($('stage'));
  document.querySelectorAll('[data-w]').forEach(function (b) { b.addEventListener('click', function () { wide = +b.dataset.w; document.querySelectorAll('[data-w]').forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); size(); }); });

  function touched() {
    dirty = true; clearTimeout(timer);
    timer = setTimeout(function () {
      show();
      if (staff && rec) return note('saved', 'Not saved yet. Save on the last step.');
      try { localStorage.setItem(SPOT, JSON.stringify(d)); dirty = false; note('saved', 'Saved in this browser.'); } catch (e) { note('saved', 'This browser has no room left for more photos. Remove one, or use smaller photos.', true); }
    }, 180);
  }
  function note(id, t, bad) { var x = $(id); x.textContent = t; x.classList.toggle('bad', !!bad); }

  /* ---- fields ---- */
  function field(box, o, key, label, a) {
    a = a || {}; var id = 'x' + (++n), i = el(a.options ? 'select' : a.long ? 'textarea' : 'input', { id: id, maxlength: a.max, rows: a.long, autocomplete: 'off' }), w = el('div', { 'class': 'f' }, el('label', { 'for': id, text: label }));
    if (a.hint) { w.append(el('p', { 'class': 'hint', id: id + 'h', text: a.hint })); i.setAttribute('aria-describedby', id + 'h'); }
    if (a.options) a.options.forEach(function (t) { i.add(new Option(t, t)); });
    if (a.options && !o[key]) o[key] = a.options[0];
    i.value = o[key] || ''; i.addEventListener('input', function () { o[key] = i.value; touched(); });
    w.append(i);
    if (a.check) {
      var er = el('p', { 'class': 'err', id: id + 'e' });
      var test = function () { var t = a.check(i.value); er.textContent = t || ''; if (t) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', id + 'e'); } else { i.removeAttribute('aria-invalid'); if (a.hint) i.setAttribute('aria-describedby', id + 'h'); else i.removeAttribute('aria-describedby'); } };
      i.addEventListener('change', test); w.append(er); if (i.value) test();
    }
    box.append(w); return i;
  }
  function many(box, list, one, max, make) {
    var hold = el('div'), more = btn('Add ' + one[0], function () { var o = {}; list.push(o); draw(); hold.lastChild.querySelector('input,select').focus(); touched(); });
    function draw() {
      hold.textContent = '';
      list.forEach(function (o, k) {
        var b = el('div', { 'class': 'item', role: 'group', 'aria-label': one[1] + ' ' + (k + 1) }); make(b, o);
        var row = el('div', { 'class': 'row', style: 'margin-bottom:10px' });
        if (k) { var up = btn('Move up', function () { list.splice(k - 1, 0, list.splice(k, 1)[0]); draw(); touched(); (hold.children[k - 1].querySelector('.up') || hold.children[k - 1].querySelector('button')).focus(); }, 'alt small up'); up.setAttribute('aria-label', 'Move up ' + one[1] + ' ' + (k + 1)); row.append(up); }
        var x = btn('Remove', function () { list.splice(k, 1); draw(); touched(); more.focus(); }, 'alt small'); x.setAttribute('aria-label', 'Remove ' + one[1] + ' ' + (k + 1)); row.append(x);
        b.append(row); hold.append(b);
      });
      more.hidden = list.length >= max;
    }
    draw(); box.append(hold, more);
  }
  async function shrink(file, max, type) {
    var img = await createImageBitmap(file), k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); var g = c.getContext('2d');
    if (type === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
    g.drawImage(img, 0, 0, c.width, c.height); return c.toDataURL(type, .8);
  }
  /* one photo: get() returns it, set() stores it */
  function photo(box, label, get, set, o) {
    o = o || {}; var id = 'x' + (++n), w = el('div', { 'class': 'f' }), er = el('p', { 'class': 'err', role: 'alert' });
    function draw() {
      w.textContent = ''; var p = get();
      var i = el('input', { id: id, type: 'file', accept: 'image/jpeg,image/png,image/webp', 'aria-describedby': id + 'h' });
      w.append(el('label', { 'for': id, text: p ? 'Change ' + label.toLowerCase() : label }), el('p', { 'class': 'hint', id: id + 'h', text: o.hint || 'JPG, PNG or WebP. Large photos are made smaller for you.' }));
      if (p) w.append(el('img', { 'class': 'thumb', src: RTPage.safe(p.url, true), alt: '' }));
      w.append(i, er);
      i.addEventListener('change', async function () {
        var f = i.files[0]; if (!f) return; er.textContent = '';
        try { var u = await shrink(f, o.max || 1200, o.logo ? 'image/png' : 'image/jpeg'); set({ url: u, alt: p ? p.alt : '', pos: '50% 50%' }); draw(); touched(); $(id).focus(); } catch (e) { er.textContent = 'We could not open that file. Please try a JPG, PNG or WebP photo.'; }
      });
      if (!p) return;
      if (!o.logo) {
        field(w, p, 'alt', 'Describe the photo for people who cannot see it', { max: 240 });
        if (o.move) { var r = el('input', { type: 'range', min: 0, max: 100, step: 5, id: id + 'r' }); r.value = parseInt((p.pos || '50% 50%').split(' ')[1], 10); r.addEventListener('input', function () { p.pos = '50% ' + r.value + '%'; touched(); }); w.append(el('div', { 'class': 'f' }, el('label', { 'for': id + 'r', text: 'Move the photo up or down in its frame' }), r)); }
      }
      if (!o.gallery) w.append(btn('Remove this photo', function () { set(null); draw(); touched(); $(id).focus(); }, 'alt small'));
    }
    draw(); box.append(w);
  }
  function bad(kind) { return function (v) { return toLink(typeof kind === 'function' ? kind() : kind, v) === null ? 'Please check this. It needs a web address, an email or a 10-digit phone number.' : ''; }; }
  function choose(c, legend, key, list, draw) { var fs = el('fieldset', { 'class': c }, el('legend', { text: legend })); list.forEach(function (o) { var i = el('input', { type: 'radio', name: key, value: o[0] }); i.checked = (d[key] || look().settings[key]) === o[0]; i.addEventListener('change', function () { d[key] = o[0]; touched(); }); fs.append(el('label', {}, i, draw(o))); }); return fs; }

  /* ---- steps ---- */
  var STEPS = [
    ['Design', 'Pick a design', 'You can change this at any time. Your words and photos stay the same.', function (f) {
      f.append(choose('looks', 'Designs', 'template', looks.map(function (t) { return [t.id, t.name, t.fits]; }), function (o) { return el('span', { style: 'padding:0' }, el('img', { src: 'looks/' + o[0] + '.webp', alt: '', width: 420, height: 295 }), el('span', {}, el('b', { text: o[1] }), el('small', { text: o[2] }))); }));
      var fs = el('fieldset', { 'class': 'kinds' }, el('legend', { text: 'Which version?' }));
      [[false, 'Included: a landing page', 'One page that comes with your membership. Everything people need to find you and call.'], [true, 'Upgraded: a website', 'Separate pages for home, services, about, photos and contact, with a menu. Click the menu in the preview to look around.']].forEach(function (o) {
        var i = el('input', { type: 'radio', name: 'plus' }); i.checked = d.plus === o[0]; i.addEventListener('change', function () { d.plus = o[0]; touched(); }); fs.append(el('label', {}, i, el('span', {}, el('b', { text: o[1] }), el('small', { text: o[2] }))));
      });
      f.append(fs, el('p', { 'class': 'soft', text: 'You can try both. Switching never changes your words or photos.' }));
    }],
    ['Brand', 'Your name and colors', '', function (f) {
      field(f, d, 'name', 'Business name', { max: 120 });
      photo(f, 'Your logo (optional)', function () { return d.logo; }, function (p) { d.logo = p; }, { logo: 1, max: 600, hint: 'If you add one, it takes the place of your name at the top.' });
      var id = 'x' + (++n), i = el('input', { type: 'color', id: id, 'aria-describedby': id + 'h' }), s = el('select', { 'aria-label': 'Ready-made colors' }), set = function (v) { d.brand = v; touched(); };
      i.value = d.brand || look().settings.brand; s.add(new Option('Your own color', 'own')); s.add(new Option('The design\u2019s own color', '')); COLORS.forEach(function (c) { s.add(new Option(c[1], c[0])); });
      s.value = !d.brand ? '' : COLORS.some(function (c) { return c[0] === d.brand; }) ? d.brand : 'own';
      i.addEventListener('input', function () { set(i.value); s.value = 'own'; }); s.addEventListener('change', function () { if (s.value === 'own') return i.focus(); set(s.value); i.value = s.value || look().settings.brand; });
      f.append(el('div', { 'class': 'f' }, el('label', { 'for': id, text: 'Main color' }), el('p', { 'class': 'hint', id: id + 'h', text: 'Very light colors are darkened a little so the words stay easy to read.' }), el('div', { style: 'display:flex;gap:12px' }, i, s)));
      f.append(choose('fonts', 'Lettering', 'font', Object.keys(RTPage.FONTS).map(function (k) { return [k].concat(RTPage.FONTS[k]); }), function (o) { var x = el('span', { text: d.name || 'Your business' }, el('small', { text: o[3] })); x.style.fontFamily = '"' + o[1] + '",serif'; return x; }));
    }],
    ['Welcome', 'The first thing people see', '', function (f) {
      var h = field(f, d, 'headline', 'What you do, in one line', { max: 140 });
      var a = { what: '', who: '', where: d.area }, out = el('p', { 'class': 'made', 'aria-live': 'polite', text: 'Fill in the first two and your line appears here.' }), use = btn('Use this line', function () { if (line()) { d.headline = h.value = line(); touched(); h.focus(); } }, 'alt small');
      function line() { var t = function (v) { return v.trim().replace(/[.\s]+$/, ''); }; if (!t(a.what) || !t(a.who)) return ''; var s = t(a.what) + ' for ' + t(a.who) + (t(a.where) ? ' in ' + t(a.where) : '') + '.'; return s.charAt(0).toUpperCase() + s.slice(1); }
      var box = el('details', {}, el('summary', { text: 'Help me write this line' })), keep = touched;
      [['what', 'What do you do or make?', 'For example: custom cabinets'], ['who', 'Who is it for?', 'For example: older homes'], ['where', 'Where? (optional)', '']].forEach(function (q) {
        var id = 'x' + (++n), i = el('input', { id: id, maxlength: 80, autocomplete: 'off' }); i.value = a[q[0]]; i.addEventListener('input', function () { a[q[0]] = i.value; out.textContent = line() || 'Fill in the first two and your line appears here.'; });
        box.append(el('div', { 'class': 'f' }, el('label', { 'for': id, text: q[1] }), q[2] ? el('p', { 'class': 'hint', text: q[2] }) : null, i));
      });
      box.append(out, el('p', {}, use)); f.append(box);
      field(f, d, 'intro', 'A little more about it (optional)', { long: 3, max: 400 });
      photo(f, 'Main photo', function () { return d.hero; }, function (p) { d.hero = p; }, { move: 1, max: 1400 });
      field(f, d.action, 'label', 'Words on the main button', { max: 40, hint: 'For example: Book a visit' });
      field(f, d.action, 'url', 'Where the button goes', { hint: 'Your booking page, website, email or phone number.', check: bad('') });
    }],
    ['Story', 'Your story', 'People like to know who they are hiring.', function (f) {
      field(f, d, 'person', 'Your name, as you want it shown', { max: 80 });
      field(f, d, 'story', 'Your story', { long: 10, max: 4000, hint: 'Press Enter to start a new paragraph.' });
      f.append(el('details', {}, el('summary', { text: 'Not sure what to say?' }), el('p', { text: 'Answer any of these, the way you would tell a friend:' }), el('ul', {}, el('li', { text: 'What made you start?' }), el('li', { text: 'What do you care about getting right?' }), el('li', { text: 'What do people thank you for?' }), el('li', { text: 'What do you do differently, and why?' }))));
    }],
    ['Services', 'What you offer', 'Services, products, classes or dishes.', function (f) { many(f, d.services, ['a service', 'service'], 24, function (b, o) { field(b, o, 'title', 'Name', { max: 120 }); field(b, o, 'description', 'A short description, with the price if you like', { long: 2, max: 600 }); if (d.plus) photo(b, 'Photo for this service (upgraded version)', function () { return o.photo; }, function (p) { o.photo = p; }, {}); }); }],
    ['Photos', 'Photos of your work', 'Up to 9. Use photos you took or have permission to use.', function (f) { many(f, d.gallery, ['a photo', 'photo'], 9, function (b, o) { photo(b, 'Photo', function () { return o.url ? o : null; }, function (p) { Object.assign(o, p); }, { gallery: 1 }); }); }],
    ['Contact', 'How people reach you', '', function (f) {
      field(f, d, 'area', 'Where you are, or the towns you serve', { max: 120 });
      f.append(el('h2', { text: 'Contact details' }));
      many(f, d.contacts, ['a contact detail', 'contact detail'], 8, function (b, o) {
        var t = el('div', { 'class': 'two' }); b.append(t); if (o.is_public == null) o.is_public = true;
        var k = field(t, o, 'kind', 'Kind', { options: ['Phone', 'Email', 'Address', 'Website'] }), v = field(t, o, 'value', 'Detail', { max: 200, check: bad(function () { return o.kind; }) }); k.addEventListener('change', function () { v.dispatchEvent(new Event('change')); });
        var c = el('input', { type: 'checkbox' }); c.checked = o.is_public; c.addEventListener('change', function () { o.is_public = c.checked; touched(); }); b.append(el('label', { 'class': 'check' }, c, 'Show to visitors'));
      });
      f.append(el('h2', { text: 'Hours' })); many(f, d.hours, ['hours', 'hours'], 8, function (b, o) { var t = el('div', { 'class': 'two' }); b.append(t); field(t, o, 'day', 'Day or days', { max: 60 }); field(t, o, 'time', 'Time', { max: 60 }); });
      f.append(el('h2', { text: 'Links' }), el('p', { 'class': 'soft', text: 'Your website, booking page or social pages.' })); many(f, d.links, ['a link', 'link'], 8, function (b, o) { field(b, o, 'label', 'Name', { max: 60 }); field(b, o, 'url', 'Web address', { check: bad('') }); });
    }],
    ['Kind words', 'What customers say', 'Only real words from real customers, used with their permission.', function (f) {
      many(f, d.quotes, ['a quote', 'quote'], 8, function (b, o) { field(b, o, 'text', 'What they said, word for word', { long: 3, max: 600 }); field(b, o, 'name', 'Name to show', { max: 80 }); var c = el('input', { type: 'checkbox' }); c.checked = !!o.ok; c.addEventListener('change', function () { o.ok = c.checked; touched(); }); b.append(el('label', { 'class': 'check' }, c, 'They said I can use their words and name. (The quote shows once this is ticked.)')); });
    }],
    ['Extras', 'Extras for the upgraded version', '', function (f) {
      if (!d.plus) return f.append(el('p', { text: 'You are using the included version, so you can skip this step.' }), el('p', {}, btn('Try the upgraded version', function () { d.plus = true; touched(); go(step); }, 'alt')));
      f.append(el('p', { 'class': 'soft', text: 'All of these are optional. Anything you leave out is not shown.' }));
      f.append(el('h2', { text: 'Quick facts' }), el('p', { 'class': 'soft', text: 'Short, true things people want to know, like "Open evenings" or "Free quotes".' })); many(f, d.facts, ['a fact', 'fact'], 4, function (b, o) { field(b, o, 'text', 'Fact', { max: 40 }); });
      f.append(el('h2', { text: 'How it works' })); many(f, d.steps, ['a step', 'step'], 4, function (b, o) { field(b, o, 'title', 'Step', { max: 60, hint: 'For example: Pick a time' }); field(b, o, 'text', 'What happens', { long: 2, max: 200 }); });
      f.append(el('h2', { text: 'Questions people ask' })); many(f, d.faqs, ['a question', 'question'], 10, function (b, o) { field(b, o, 'q', 'Question', { max: 140 }); field(b, o, 'a', 'Your answer', { long: 3, max: 800 }); });
      f.append(el('h2', { text: 'A photo beside your story' })); photo(f, 'Photo of you, or of where you work', function () { return d.portrait; }, function (p) { d.portrait = p; }, { move: 1 });
      f.append(el('h2', { text: 'The last line' })); field(f, d, 'closing', 'A few words above the last button', { max: 80, hint: 'For example: Tell us about your project.' });
    }],
    ['Finish', 'Look it over', '', finish]
  ];
  function missing() {
    var m = [], a = function (c, t, s) { if (c) m.push([t, s]); };
    a(!d.name.trim(), 'Add your business name', 1); a(!d.headline.trim(), 'Say what you do in one line', 2); a(d.hero && !d.hero.alt, 'Describe your main photo', 2); a(!d.services.some(function (s) { return s.title; }), 'Add at least one service', 4);
    a(d.gallery.some(function (p) { return p.url && !p.alt; }), 'Describe each photo of your work', 5); a(d.plus && d.services.some(function (s) { return s.photo && !s.photo.alt; }), 'Describe the photo for each service', 4); a(d.plus && d.portrait && !d.portrait.alt, 'Describe the photo beside your story', 8);
    a(toLink('', d.action.url) === null, 'Check where the main button goes', 2);
    a(!d.contacts.some(function (c) { return c.value && c.is_public !== false; }) && !d.action.url, 'Add a way to reach you', 6); a(d.contacts.some(function (c) { return toLink(c.kind, c.value) === null; }) || d.links.some(function (l) { return toLink('', l.url) === null; }), 'Check your contact details and links', 6);
    return m;
  }
  function finish(f) {
    var m = missing(), out = el('p', { 'class': 'note', role: 'status', id: 'done' });
    if (m.length) { var u = el('ul', { 'class': 'todo' }); m.forEach(function (x) { var b = btn('Fix', function () { go(x[1]); }, 'alt small'); b.setAttribute('aria-label', 'Fix: ' + x[0]); u.append(el('li', {}, el('span', { text: x[0] }), b)); }); f.append(el('p', { text: 'Before this page can be published:' }), u); }
    else f.append(el('p', { text: 'Everything is here. Read it once more in the preview, on both computer and phone.' }));
    if (staff && rec) {
      var live = rec.page && rec.page.status === 'published', row = el('div', { 'class': 'row' }), p = btn(live ? 'Save and update the page' : 'Publish the page', function () { save('published', out); }, ''), s = btn(live ? 'Take the page down' : 'Save as a draft', function () { save('draft', out); });
      p.disabled = !!m.length || rec.status !== 'published'; row.append(p, s);
      f.append(el('p', { 'class': 'soft', text: 'The business name, town, services, contact details and main button are shared with the directory, so saving changes them there too.' })); if (rec.status !== 'published') f.append(el('p', { text: 'This business is not on the website yet. Publish it at your desk first.' }));
      f.append(row); if (live) f.append(el('p', {}, el('a', { href: '../page/?b=' + encodeURIComponent(rec.slug), target: '_top', text: 'See the finished page' })));
    } else f.append(el('p', { 'class': 'soft', text: 'You are trying the studio out. This page is saved in this browser only, and nobody else can see it. Publishing opens with membership.' }));
    f.append(out, el('h2', { text: 'Keep a copy' }), el('p', { 'class': 'soft', text: 'Your words are yours. Download them as a plain text file at any time.' }), btn('Download my words', copy));
  }
  function copy() {
    var L = [d.name, d.headline, d.intro, d.area, '', d.person, d.story, '']; d.services.forEach(function (s) { L.push(s.title, s.description || '', ''); }); d.contacts.forEach(function (c) { L.push(c.kind + ': ' + c.value); }); d.hours.forEach(function (h) { L.push(h.day + ': ' + h.time); }); d.facts.forEach(function (x) { L.push(x.text); }); d.steps.forEach(function (x) { L.push('', x.title, x.text || ''); }); d.faqs.forEach(function (x) { L.push('', x.q, x.a || ''); }); d.links.forEach(function (l) { L.push(l.label + ': ' + l.url); }); d.quotes.forEach(function (q) { L.push('', '"' + q.text + '"', q.name); });
    var a = el('a', { download: 'my-page.txt', href: URL.createObjectURL(new Blob([L.filter(function (x) { return x != null; }).join('\n')], { type: 'text/plain' })) }); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function go(k, still) {
    step = Math.max(0, Math.min(STEPS.length - 1, k)); var s = STEPS[step], f = $('form'); f.textContent = '';
    var h = el('h1', { tabindex: '-1', text: s[1] }); f.append(h); if (s[2]) f.append(el('p', { 'class': 'soft', text: s[2] })); s[3](f);
    var ol = $('steps'); ol.textContent = ''; STEPS.forEach(function (x, i) { var b = el('button', { type: 'button', text: x[0], on: function () { go(i); } }); if (i === step) b.setAttribute('aria-current', 'step'); ol.append(el('li', {}, b)); });
    $('prev').hidden = !step; $('next').hidden = step === STEPS.length - 1; $('next').textContent = step < STEPS.length - 1 ? 'Next: ' + STEPS[step + 1][0] : '';
    if (!still) { h.focus({ preventScroll: true }); window.scrollTo(0, 0); }
    show();
  }
  $('prev').addEventListener('click', function () { go(step - 1); }); $('next').addEventListener('click', function () { go(step + 1); }); $('form').addEventListener('submit', function (e) { e.preventDefault(); });

  /* ---- saving to the database ---- */
  async function store(p) {
    if (!p || !/^data:/.test(p.url)) return p;
    var png = /^data:image\/png/.test(p.url), path = rec.slug + '/' + crypto.randomUUID() + (png ? '.png' : '.jpg'), bin = atob(p.url.split(',')[1]), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    var r = await db.storage.from('business-photos').upload(path, new Blob([a]), { contentType: png ? 'image/png' : 'image/jpeg' }); if (r.error) throw r.error;
    p.url = db.storage.from('business-photos').getPublicUrl(path).data.publicUrl; return p;
  }
  async function save(status, out) {
    var all = $('form').querySelectorAll('button'), say = function (t, b) { out.textContent = t; out.classList.toggle('bad', !!b); }; if (!d.name.trim()) return say('Please add the business name first.', true);
    if (missing().some(function (m) { return /^Check/.test(m[0]); })) return say('Please fix the details marked "Check" above first.', true);
    var was = [].map.call(all, function (b) { return b.disabled; }); all.forEach(function (b) { b.disabled = true; }); say('Saving.');
    try {
      await store(d.logo); await store(d.hero); await store(d.portrait); for (var j = 0; j < d.services.length; j++) await store(d.services[j].photo); for (var i = 0; i < d.gallery.length; i++) await store(d.gallery[i]);
      var c = { brand: d.brand, font: d.font, logo: d.logo, headline: d.headline, intro: d.intro, story: d.story === rec.about ? '' : d.story, hero: d.hero, gallery: d.gallery.filter(function (p) { return p.url; }), hours: d.hours, links: d.links.map(function (l) { return { label: l.label, url: toLink('', l.url) }; }), quotes: d.quotes,
        plus: d.plus, facts: d.facts, steps: d.steps, faqs: d.faqs, portrait: d.portrait, closing: d.closing, service_photos: d.services.filter(function (s) { return s.title && s.photo; }).map(function (s) { return Object.assign({ title: s.title }, s.photo); }) };
      var b = {}; ['id', 'slug', 'type', 'summary', 'about', 'places', 'search_words', 'works_online', 'photo_url', 'photo_alt', 'photo_position', 'status', 'listings'].forEach(function (k) { b[k] = rec[k]; });
      Object.assign(b, { name: d.name.trim(), person: d.person, area: d.area, action_label: d.action.url ? d.action.label || 'Get in touch' : '', action_url: toLink('', d.action.url), services: d.services.filter(function (s) { return s.title; }).map(function (s) { return { title: s.title, description: s.description }; }), contacts: d.contacts.filter(function (x) { return x.value; }).map(function (x) { return { kind: x.kind, value: x.value, url: toLink(x.kind, x.value), is_public: x.is_public !== false }; }) });
      var r = await db.rpc('save_business', { p: b }); if (r.error) throw r.error;
      r = await db.from('business_pages').upsert({ business_id: rec.id, template_id: d.template, content: c, status: status }); if (r.error) throw r.error;
      rec.page = { status: status }; dirty = false; note('saved', ''); go(step, true); $('done').textContent = status === 'published' ? 'Saved. The page is up.' : 'Saved as a draft. Visitors cannot see it.';
    } catch (e) { all.forEach(function (b, i) { b.disabled = was[i]; }); say(/not allowed|row-level|jwt|permission/i.test(e.message) ? 'You are signed out. Please sign in at your desk again.' : /unlocked/.test(e.message) ? 'This page is not unlocked for publishing yet. Your draft can still be saved.' : 'That did not save. ' + (e.message || 'Please try again.'), true); }
  }

  /* ---- opening ---- */
  function take(b) {
    var p = Array.isArray(b.business_pages) ? b.business_pages[0] : b.business_pages, c = p && p.content || {}, by = function (a) { return (a || []).slice().sort(function (x, y) { return x.position - y.position; }); };
    var GUESS = { 'Health and beauty': 'calm', 'Home and garden': 'steady', 'Food and hospitality': 'shelf', 'Printing and making': 'shelf', 'Photography and film': 'shelf', 'Coaching and consulting': 'calm' };
    rec = Object.assign({}, b, { page: p, listings: by(b.listings) });
    d = Object.assign(blank(), { template: p && OFFER.indexOf(p.template_id) > -1 ? p.template_id : GUESS[b.type] || 'calm', plus: c.plus === true, facts: c.facts || [], steps: c.steps || [], faqs: c.faqs || [], portrait: c.portrait || null, closing: c.closing || '', brand: c.brand || '', font: c.font || '', logo: c.logo || null, name: b.name, person: b.person || '', area: b.area || '', headline: c.headline || b.summary || '', intro: c.intro || '', story: c.story || b.about || '',
      hero: c.hero || (b.photo_url ? { url: b.photo_url, alt: b.photo_alt || '', pos: b.photo_position } : null), gallery: c.gallery || [], hours: c.hours || [], links: c.links || [], quotes: c.quotes || [], services: by(b.business_services).map(function (s) { return { title: s.title, description: s.description, photo: (c.service_photos || []).filter(function (x) { return x.title === s.title; })[0] || null }; }),
      contacts: by(b.business_contacts).map(function (x) { return { kind: x.kind, value: x.value, is_public: x.is_public !== false }; }), action: { label: b.action_label || '', url: (b.action_url || '').replace(/^(tel|mailto):/, '') } });
  }
  function open() { $('start').hidden = true; $('work').hidden = false; size(); go(0); show(); }
  var list = [];
  async function begin() {
    var s = (await db.auth.getSession()).data.session; if (s) { var r = await db.rpc('is_desk_user'); staff = !r.error && r.data === true; }
    $('mode').textContent = staff ? 'You are signed in. Pages for businesses in the directory are saved to your database.' : 'This is an early version to try. What you make is saved in this browser only, and nobody else can see it.';
    var q = await Promise.all([db.from('page_templates').select('*').eq('active', true).order('position'), db.from('businesses').select('*,business_services(*),business_contacts(*),listings(*),business_pages(*)').order('name')]);
    if (q[0].error || !q[0].data.length) return note('startnote', 'We could not load the designs. Please check your connection and reload the page.', true);
    looks = q[0].data.filter(function (t) { return OFFER.indexOf(t.id) > -1; }); list = q[1].data || []; list.forEach(function (b) { $('from').add(new Option(b.name, b.id)); });
    try { $('resume').hidden = !localStorage.getItem(SPOT); } catch (e) {}
    var id = new URLSearchParams(location.search).get('id'), b = list.filter(function (x) { return x.id === id; })[0]; if (b && staff) { take(b); open(); }
  }
  $('startform').addEventListener('submit', function (e) { e.preventDefault(); if (!looks.length) return; var b = list.filter(function (x) { return x.id === $('from').value; })[0]; if (b) take(b); else { rec = null; d = blank(); } open(); });
  $('resume').addEventListener('click', function () { if (!looks.length) return; rec = null; try { d = Object.assign(blank(), JSON.parse(localStorage.getItem(SPOT))); if (OFFER.indexOf(d.template) < 0) d.template = 'calm'; } catch (e) { d = blank(); } open(); });
  window.addEventListener('beforeunload', function (e) { if (dirty && staff && rec) e.preventDefault(); });
  begin();
})();
