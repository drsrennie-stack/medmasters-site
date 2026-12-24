/* Gets the photos Dot has published, then starts the gallery. If the list can't be reached,
   the nature and farm photos in photos.js show instead. */
{
  const HOME = "https://ehwhoefzgmepuxkyvgho.supabase.co", KEY = "sb_publishable_TpllMMSc_hKTbFsxwLmbVg_BMCNnoL6";
  const add = src => new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = fail;
    document.body.append(s);
  });
  const start = async () => {
    let up = PHOTOS.map(p => p.file);
    try {
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 6000);
      const r = await fetch(HOME + "/rest/v1/rpc/dot_photos", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: "{}", signal: stop.signal });
      const list = r.ok && await r.json();
      clearTimeout(timer);
      if (Array.isArray(list)) {
        up = list.map(p => p.id);
        // Nature and farm photos take turns, 12 each week. The ones waiting come as a name only.
        PHOTOS = list.filter(p => p.v).map(p => ({ file: p.id, url: `${HOME}/storage/v1/object/public/dot-photos/${p.id}/${p.v}`, w: p.w, h: p.h, in: p.in, at: p.at, alt: p.alt, focus: FOCUS[p.id], cover: COVER.includes(p.id) }));
      }
    } catch {}
    // A photo that is no longer published also leaves the moving photos at the top
    for (const s of document.querySelectorAll("#hero .slide[data-photo]")) if (!up.includes(s.dataset.photo)) s.remove();
    for (const src of ["gallery.js", "pages.js", "hero.js"]) await add(src);
  };
  start();
}
