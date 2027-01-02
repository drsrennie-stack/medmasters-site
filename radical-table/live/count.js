/* Counts visits to The Radical Table for the owner's own numbers: daily totals only, and nothing about the person. No cookies, names or device details are sent.
   Loaded by live.js on every page. Each thing counts once per visit. To leave a device out, open any page once with ?count=off at the end (?count=on turns it back on). */
(function () {
  var url = 'https://ehwhoefzgmepuxkyvgho.supabase.co/rest/v1/rpc/count_press', key = 'sb_publishable_TpllMMSc_hKTbFsxwLmbVg_BMCNnoL6', seen = {};
  try {
    var want = new URLSearchParams(location.search).get('count');
    if (want === 'off') localStorage.setItem('count', 'off'); if (want === 'on') localStorage.removeItem('count');
    if (localStorage.getItem('count') === 'off') return;
  } catch (e) { /* storage is off */ }
  if (!/^(www\.)?theradicaltable\.com$/.test(location.hostname) || window.top !== window || navigator.webdriver) return;   // the real site only, and not automated checks
  function add(what) {
    if (seen[what]) return; seen[what] = 1;
    try { if (sessionStorage.getItem('count-' + what)) return; sessionStorage.setItem('count-' + what, '1'); } catch (e) { /* storage is off */ }
    try { fetch(url, { method: 'POST', keepalive: true, headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ site: 'radicaltable', what: what }) }).catch(function () {}); } catch (e) { /* the page still works */ }
  }
  add('visit');
  var page = location.pathname.replace(/^\/|\/$/g, ''), kind = { 'get-listed': 'signup', 'list-your-business': 'signup', nominate: 'nominate', 'trust-check': 'trust', join: 'join' }[page];
  if (!kind) return;
  add(kind);
  if (kind === 'signup') document.addEventListener('input', function () { add('start'); });
})();
