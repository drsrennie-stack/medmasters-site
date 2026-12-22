/* Shows one published page (?b=slug), or a preview sent by the studio on the same address (?preview). */
(function () {
  var q = new URLSearchParams(location.search), box = document.getElementById('page');
  if (q.has('preview')) {
    window.addEventListener('message', function (e) {
      if (e.origin !== location.origin || e.source !== window.parent || !e.data || e.data.type !== 'studio-page') return;
      var y = window.scrollY;
      RTPage.render(box, e.data.page, true);
      window.scrollTo(0, y);
    });
    /* links in a preview should not leave the studio */
    document.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href').charAt(0) !== '#') e.preventDefault(); });
    window.parent.postMessage({ type: 'studio-ready' }, location.origin);
    return;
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
      RTPage.render(box, RTPage.merge(b, p.content, p.template_id, p.page_templates && p.page_templates.settings));
      document.title = b.name; var m = document.createElement('meta'); m.name = 'description'; m.content = b.summary; document.head.append(m);
    })
    .catch(function () { gone('We could not load this page. Please try again in a minute.'); });
})();
