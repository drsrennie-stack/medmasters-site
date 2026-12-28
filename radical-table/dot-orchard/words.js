/* Puts Dot's own words, prices and banner photos on the page. The page's HTML holds the wording from the day it was made,
   and shows as it is until Dot publishes something. Everything goes in as plain text, never as HTML. */
const WORDS = {
  make(tag, props = {}, ...kids) { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; },
  one: s => document.querySelector(s),
  // "5 edited photos" stays on one line
  tie: t => t.replace(/(\d+) (edited) (photos?)/g, "$1\u00a0$2\u00a0$3"),
  paragraphs: t => t.split("\n\n").filter(Boolean).map(x => WORDS.make("p", { textContent: x })),
  lens: document.querySelector(".slide:not([data-photo])"),

  // b: { id, bold, text, x, y, side, alt, w, h }; src: { full, small? }
  slide(b, src) {
    const { make } = WORDS, img = make("img", { alt: b.alt || "", width: b.w || 1200, height: b.h || 800 });
    if (src.small) { img.sizes = "(max-width:600px) 215vw, 100vw"; img.srcset = `${src.small} 900w, ${src.full} ${b.w}w`; }
    img.src = src.full;
    img.style.setProperty("--wide", `${b.x}% ${b.y}%`); img.style.setProperty("--phone", `${b.x}% ${b.y}%`);
    const s = make("div", { className: "slide" }, img);
    s.dataset.photo = b.id;
    if (b.bold || b.text || window.EDITING) s.append(make("p", { className: "say" + (b.side === "right" ? " r" : "") }, make("b", { textContent: b.bold }), " ", make("span", { textContent: b.text })));
    return s;
  },
  banner(v, src) {
    const stage = WORDS.one(".stage");
    stage.replaceChildren(...(v.lens ? [WORDS.lens] : []), ...v.photos.map(b => WORDS.slide(b, src(b))));
  },
  top(v) {
    WORDS.one("#promise").textContent = v.headline;
    for (const u of document.querySelectorAll(".ticker ul")) u.replaceChildren(...v.moving.map(x => WORDS.make("li", { textContent: x })));
  },
  prices(v) {
    const { make } = WORDS, box = WORDS.one("#prices"), n = v.groups.length, cols = n === 4 ? 2 : Math.min(3, Math.max(1, n));
    box.hidden = !v.show && !window.EDITING;
    WORDS.one("#price-h").textContent = v.heading;
    const kinds = WORDS.one(".kinds");
    kinds.style.setProperty("--cols", cols);
    kinds.replaceChildren(...v.groups.map((g, i) => make("div", { className: i % cols ? "" : "lead" }, make("h3", { textContent: g.name }),
      ...g.items.map(x => make("p", {}, make("b", { textContent: x.price }), make("span", {}, make("span", { textContent: x.name }), make("span", { textContent: WORDS.tie(x.detail) })))))));
    // "ask me for a price" jumps to the phone number
    const m = /\bask me\b[^.,!?]*/i.exec(v.ask), ask = WORDS.one(".ask");
    ask.replaceChildren(...(m && !window.EDITING ? [v.ask.slice(0, m.index), make("a", { href: "#contact", textContent: m[0] }), v.ask.slice(m.index + m[0].length)] : [v.ask]));
    ask.hidden = !v.ask && !window.EDITING;
    WORDS.one("#prices .fine").replaceChildren(...WORDS.paragraphs(v.fine));
    WORDS.one("#prices .fine").hidden = !v.fine && !window.EDITING;
  },
  about(v, src) {
    WORDS.one(".meet .eyebrow").textContent = v.eyebrow;
    WORDS.one("#meet").textContent = v.heading;
    WORDS.one("#first").replaceChildren(...WORDS.paragraphs(v.first));
    WORDS.one("#more").replaceChildren(...WORDS.paragraphs(v.more));
    WORDS.one("#moreB").classList.toggle("none", !v.more);
    if (v.picture) Object.assign(WORDS.one(".meet img"), { src: src(v.picture), width: v.picture.w, height: v.picture.h, alt: "Dot Orchard" });
  },
  contact(v) {
    const { make } = WORDS, [a, b, c] = v.phone.split("-"), call = WORDS.one(".call"), mail = WORDS.one(".mail"), at = v.email.lastIndexOf("@");
    WORDS.one("#hello").textContent = v.heading;
    call.href = "tel:+1" + a + b + c;
    call.replaceChildren(make("span", { className: "sr", textContent: "Call " + v.phone }), make("span", { ariaHidden: "true" }, a, make("i"), b, make("i"), c));
    mail.href = "mailto:" + v.email;
    mail.replaceChildren(v.email.slice(0, at), make("wbr"), v.email.slice(at));
    window.DOT_EMAIL = v.email;
  },
  folders(v) { for (const c of CHAPTERS) if (v[c.id]) c.name = v[c.id]; },
  prints(v) {
    WORDS.one("#v-prints h1").textContent = v.heading;
    WORDS.one("#soon").replaceChildren(...WORDS.paragraphs(v.text));
  }
};
