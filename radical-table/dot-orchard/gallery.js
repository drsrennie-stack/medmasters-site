// Where a photo is: in this folder, or in the store that Dot publishes to
const photoSrc = (p, size = "") => `${p.url || "images/" + p.file}${size}.jpg`;
// The photos in one folder, in Dot's order. A photo can be in more than one: at = { folder: place }
const inFolder = (list, id) => list.filter(p => p.at ? id in p.at : p.in === id).sort((a, b) => a.at && b.at ? a.at[id] - b.at[id] : 0);
{
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };
  const $ = id => document.getElementById(id);
  const box = $("viewer"), big = $("big"), count = $("count"), wall = $("wall"), title = $("ptitle");
  let photos = [], showEmpty = true, tag = () => "";
  let open = null, spread = 0;           // the open chapter and which pair of pages is showing
  let shown = [], at = 0, name = "";     // the large photo view

  const inChapter = c => inFolder(photos, c.id);
  const chapters = () => CHAPTERS.filter(c => showEmpty || inChapter(c).length);
  // Drafts only: photos of people stay under a see-through cover until permission is recorded
  const AWAIT = "Awaiting permission";
  const veil = p => tag(p) === AWAIT ? [el("span", { className: "veil" }, el("span", { textContent: AWAIT }))] : [];
  const chip = el("p", { className: "chip", textContent: AWAIT, hidden: true });
  big.after(chip);
  const plural = n => n === 1 ? "1 photo" : `${n} photos`;

  /* Large photo view */
  function show(i) {
    at = (i + shown.length) % shown.length;
    big.src = photoSrc(shown[at]);
    big.alt = shown[at].alt;
    const wait = tag(shown[at]) === AWAIT;
    chip.hidden = !wait;
    big.classList.toggle("held", wait);
    count.textContent = `${name}, photo ${at + 1} of ${shown.length}${wait ? ", awaiting permission" : ""}`;
  }
  $("prev").onclick = () => show(at - 1);
  $("next").onclick = () => show(at + 1);
  $("close").onclick = () => box.close();
  box.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });

  /* The cards: one book cover for each chapter */
  function cards() {
    const list = el("ul", { className: "covers" }, ...chapters().map(c => {
      const mine = inChapter(c), p = mine.find(q => q.cover) || mine[0];
      const pic = el("img", { className: "glass", src: p ? photoSrc(p, "-lens") : "images/aperture-small.png", alt: "" });
      if (p && p.focus) pic.style.objectPosition = p.focus;
      return el("li", {}, el("a", { href: "#" + c.id, className: "cover" + (p ? "" : " blank") },
        el("span", { className: "art" }, pic, el("img", { className: "lens-cover", src: "images/lens-banner.webp", alt: "" }), ...(p ? veil(p) : [])),
        el("span", { className: "name" }, c.name, el("small", { textContent: p ? plural(mine.length) : "Coming soon" }))));
    }));
    if (!window.DRAFT) list.append(el("li", {}, el("a", { className: "cover ask", href: wall.dataset.contact, target: wall.dataset.target || "" },
      el("img", { src: "images/aperture-small.png", alt: "" }),
      el("span", { className: "name" }, "Something else?", el("small", { textContent: "Just ask" })))));
    wall.replaceChildren(list);
  }

  /* An open book: a title page, then one photo on each page */
  function book(turn) {
    const c = open, mine = inChapter(c);
    const pages = ["title", ...mine];
    if (pages.length % 2) pages.push("end");
    const last = pages.length / 2 - 1;
    spread = Math.max(0, Math.min(spread, last));
    const page = p => {
      if (p === "end") return el("div", { className: "page" });
      if (p === "title") return el("div", { className: "page first" },
        el("img", { src: "images/aperture-small.png", alt: "" }),
        el("p", { className: "big", textContent: c.name, ariaHidden: "true" }),
        el("p", { textContent: mine.length ? plural(mine.length) : "Photos coming soon" }));
      const im = el("img", { alt: p.alt, width: p.w, height: p.h, sizes: "(max-width:760px) 92vw, 45vw" });
      im.srcset = `${photoSrc(p, "-small")} ${Math.round(p.w * Math.min(1, 900 / Math.max(p.w, p.h)))}w, ${photoSrc(p)} ${p.w}w`;
      im.src = photoSrc(p, "-small");
      const b = el("button", { type: "button" }, el("span", { className: "pic" }, im, ...veil(p)), el("span", { className: "sr", textContent: ", view larger" }));
      b.onclick = () => { shown = mine; name = c.name; show(mine.indexOf(p)); box.showModal(); };
      const note = tag(p);
      if (note && note !== AWAIT) b.append(el("span", { className: "note", textContent: note }));
      return el("div", { className: "page" }, b);
    };
    const leaves = pages.slice(spread * 2, spread * 2 + 2).map(page);
    const order = chapters(), after = order[(order.indexOf(c) + 1) % order.length];
    let bar = $("turn");
    if (!bar || wall.dataset.open !== c.id) {
      const prev = el("button", { type: "button", id: "back", textContent: "Previous" });
      const next = el("button", { type: "button", id: "forward", textContent: "Next" });
      const where = el("p", { id: "where" });
      where.setAttribute("role", "status");
      bar = el("div", { id: "turn", className: "turn" }, prev, where, next);
      const b = el("div", { className: "book", id: "book" });
      const whole = el("div", { className: "reader" }, el("a", { className: "all", href: "#portfolio", textContent: "All chapters" }), b, bar,
        el("p", { className: "after" }, "Next chapter: ", el("a", { id: "after" })));
      const go = d => { const s = spread; spread += d; book(d); if (s === spread) return; };
      prev.onclick = () => go(-1);
      next.onclick = () => go(1);
      whole.onkeydown = e => {
        if (e.key === "ArrowLeft" && !$("back").disabled) go(-1);
        if (e.key === "ArrowRight" && !$("forward").disabled) go(1);
      };
      wall.replaceChildren(whole);
      wall.dataset.open = c.id;
    }
    const inBook = $("book").contains(document.activeElement);
    $("book").className = "book" + (turn > 0 ? " ahead" : turn < 0 ? " behind" : "");
    $("book").replaceChildren(...leaves);
    const held = document.activeElement;
    $("back").disabled = spread === 0;
    $("forward").disabled = spread === last;
    // Keep keyboard focus on a control that still works
    if ((held === $("back") && spread === 0) || (inBook && last)) $(spread === last ? "back" : "forward").focus();
    else if (held === $("forward") && spread === last) $("back").focus();
    bar.hidden = !last;
    $("where").textContent = `Pages ${spread * 2 + 1} and ${spread * 2 + 2} of ${pages.length}`;
    $("after").textContent = after.name;
    $("after").href = "#" + after.id;
  }

  function render() {
    title.textContent = open ? open.name : "Portfolio";
    title.classList.toggle("sr", Boolean(open));
    if (open) book(0);
    else { delete wall.dataset.open; cards(); }
  }

  /* The address says which book is open, such as #seniors */
  function route(first) {
    const c = chapters().find(k => k.id === location.hash.slice(1)) || null;
    const same = c === open;
    open = c;
    if (!same) spread = 0;
    if (c && window.startAt) {
      const i = inChapter(c).findIndex(p => p.file === window.startAt);
      if (i >= 0) spread = Math.floor((i + 1) / 2);
      window.startAt = null;
    }
    render();
    if (!first && !same) { title.focus({ preventScroll: true }); scrollTo(0, 0); }
  }
  addEventListener("hashchange", () => route(false));

  // note(photo) can return a short label to show on a photo
  window.drawPortfolio = (list, empty, note = () => "") => {
    photos = list; showEmpty = empty; tag = note;
    route(true);
  };
  if (!window.DRAFT) drawPortfolio(PHOTOS, SHOW_EMPTY, p => window.WAITING?.includes(p.file) ? "Awaiting permission" : "");
}
