/* Gets what Dot has published (photos, words, prices and banner), then starts the page. If it can't be reached,
   the nature and farm photos in photos.js show instead, with the page's own wording and no prices.
   Edit mode: Dot's private page opens this site inside itself with ?edit and sends what to show. Nothing can be saved
   from here. Saving and publishing happen on Dot's page, which holds the key. Opened any other way, ?edit does nothing. */
{
  const HOME = "https://ehwhoefzgmepuxkyvgho.supabase.co", KEY = "sb_publishable_TpllMMSc_hKTbFsxwLmbVg_BMCNnoL6";
  const add = src => new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = fail;
    document.body.append(s);
  });
  const file = (folder, v, size = "") => `${HOME}/storage/v1/object/public/dot-photos/${folder}/${v}${size}.jpg`;
  // Waits for Dot's page to answer. Only a Google script page can.
  const editor = () => new Promise(ok => {
    if (!/[?&]edit\b/.test(location.search) || parent === window) return ok(null);
    const timer = setTimeout(() => ok(null), 15000);
    addEventListener("message", function hear(e) {
      if (e.source !== parent || !/^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(e.origin) || !e.data || e.data.dot !== "start") return;
      removeEventListener("message", hear); clearTimeout(timer);
      ok({ origin: e.origin, ...e.data });
    });
    parent.postMessage({ dot: "ready" }, "*");
  });
  const start = async () => {
    const asked = editor();
    let up = PHOTOS.map(p => p.file), words = null, reached = false;
    try {
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 6000);
      const r = await fetch(HOME + "/rest/v1/rpc/dot_site", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: "{}", signal: stop.signal });
      const got = r.ok && await r.json();
      clearTimeout(timer);
      if (got && Array.isArray(got.photos)) {
        reached = true; words = got.words;
        up = got.photos.map(p => p.id);
        // Nature and farm photos take turns, 12 each week. The ones waiting come as a name only.
        PHOTOS = got.photos.filter(p => p.v).map(p => ({ file: p.id, url: `${HOME}/storage/v1/object/public/dot-photos/${p.id}/${p.v}`, w: p.w, h: p.h, in: p.in, at: p.at, alt: p.alt, focus: FOCUS[p.id], cover: COVER.includes(p.id) }));
      }
    } catch {}
    const edit = await asked;
    if (edit) window.EDITING = { ...edit, published: words, file };
    else if (words) {
      try {
        WORDS.banner({ lens: words.banner.lens, photos: words.banner.photos.filter(b => up.includes(b.id)) }, b => ({ full: file("_b-" + b.id, b.v), small: file("_b-" + b.id, b.v, "-small") }));
        for (const k of ["top", "prices", "contact", "folders", "prints"]) WORDS[k](words[k]);
        WORDS.about(words.about, p => file("_me", p.v));
      } catch (e) { console.error(e); }
    }
    // A photo that is no longer published also leaves the moving photos at the top
    if (!edit) for (const s of document.querySelectorAll("#hero .slide[data-photo]")) if (!up.includes(s.dataset.photo)) s.remove();
    // Old prices are worse than none
    if (!reached && !edit) document.getElementById("prices").hidden = true;
    document.documentElement.classList.remove("wait", "hold");
    for (const src of ["gallery.js", "pages.js", "hero.js", ...(edit ? ["edit.js"] : [])]) await add(src);
  };
  start();
}
