/* Shows one published page (?b=slug), or a preview sent by the studio on the same address (?preview). */
(function () {
  var q = new URLSearchParams(location.search), box = document.getElementById('page');
  /* the upgraded version is a website: ?p=about shows its About page, and moving between pages does not reload */
  var data, sent, name = '', preview = q.has('preview'), at = q.get('p') || 'home';
  function href(k) { var u = new URLSearchParams(location.search); u.delete('p'); if (k !== 'home') u.set('p', k); return '?' + u.toString().replace(/=(?=&|$)/g, ''); }
  function draw() { var t = RTPage.render(box, data, { page: at, href: href, go: go }); if (name) document.title = t ? t + ', ' + name : name; }
  function show(k) { at = k; draw(); window.scrollTo(0, 0); document.getElementById('main').focus({ preventScroll: true }); }
  function go(k) { if (!preview) history.pushState(null, '', href(k)); show(k); }
  if (!preview) window.addEventListener('popstate', function () { if (data) show(new URLSearchParams(location.search).get('p') || 'home'); });
  if (preview) {
    window.addEventListener('message', function (e) {
      if (e.origin !== location.origin || e.source !== window.parent || !e.data || e.data.type !== 'studio-page') return;
      var y = window.scrollY; data = e.data.page;
      if (e.data.at && e.data.at !== sent) { at = sent = e.data.at; y = 0; }
      draw(); window.scrollTo(0, y);
    });
    /* links in a preview should not leave the studio */
    document.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href').charAt(0) !== '#') e.preventDefault(); });
    window.parent.postMessage({ type: 'studio-ready' }, location.origin);
    return;
  }
  /* sample pages with made-up businesses, clearly labeled, so people can compare designs */
  if (q.has('sample')) {
    var j = document.createElement('script'); j.src = 'samples/samples.js';
    j.onload = function () {
      var p = RTSamples[q.get('sample')]; if (!p) return gone('This page is not available.');
      data = Object.assign({}, p, { plus: q.has('plus') }); name = 'Sample page: ' + p.name; draw();
      var n = document.createElement('aside'); n.className = 'sample'; n.textContent = 'This is a sample. The business is made up.'; box.before(n);
    };
    document.body.append(j); return;
  }
  var DB = 'https://ehwhoefzgmepuxkyvgho.supabase.co/rest/v1/', KEY = 'sb_publishable_TpllMMSc_hKTbFsxwLmbVg_BMCNnoL6';
  function gone(t) {
    box.textContent = '';
    var m = document.createElement('main'), h = document.createElement('h1'), p = document.createElement('p'), a = document.createElement('a');
    m.id = 'main'; m.className = 'gone'; h.textContent = t; a.href = 'https://www.theradicaltable.com/find'; a.target = '_top'; a.textContent = 'Find a business'; p.append(a); m.append(h, p); box.append(m);
  }
  fetch(DB + 'businesses?select=*,business_services(*),business_contacts(*),listings(*),business_pages(content,template_id,status,page_templates(settings))&slug=eq.' + encodeURIComponent(q.get('b') || ''), { headers: { apikey: KEY } })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (l) {
      var b = l[0], p = b && b.business_pages;
      if (Array.isArray(p)) p = p[0];
      if (!p || p.status !== 'published') return gone('This page is not available.');
      data = RTPage.merge(b, p.content, p.template_id, p.page_templates && p.page_templates.settings); name = b.name; draw();
      var m = document.createElement('meta'); m.name = 'description'; m.content = b.summary; document.head.append(m);
    })
    .catch(function () { gone('We could not load this page. Please try again in a minute.'); });
})();
