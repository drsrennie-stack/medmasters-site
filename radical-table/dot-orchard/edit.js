/* Edit mode, only inside Dot's private page (see live.js). Dot types right on the site; every change is sent to that page,
   which saves it and later publishes it. */
{
  const E = window.EDITING, W = E.words, make = WORDS.make, one = WORDS.one;
  const send = m => parent.postMessage(m, E.origin);
  const copy = v => JSON.parse(JSON.stringify(v));

  /* ---- Sending changes ---- */
  const waiting = {};
  const push = part => { clearTimeout(waiting[part]); delete waiting[part]; send({ dot: "change", part, value: copy(W[part]) }); };
  const changed = part => { clearTimeout(waiting[part]); waiting[part] = setTimeout(() => push(part), 500); };
  let asks = 0;
  const pending = {};
  const ask = (what, more) => new Promise((ok, fail) => { const n = ++asks; pending[n] = { ok, fail }; send({ dot: "ask", n, what, ...more }); });
  addEventListener("message", e => {
    if (e.source !== parent || e.origin !== E.origin || !e.data) return;
    const m = e.data;
    if (m.dot === "flush") { Object.keys(waiting).forEach(push); send({ dot: "flushed" }); }
    if (m.dot === "answer" && pending[m.n]) { m.error ? pending[m.n].fail(new Error(m.error)) : pending[m.n].ok(m.value); delete pending[m.n]; }
  });

  /* ---- Small parts ---- */
  const btn = (text, tap, props = {}) => { const b = make("button", { type: "button", className: "ed-b", textContent: text, ...props }); b.onclick = tap; return b; };
  const toast = make("div", { className: "ed-toast", hidden: true }), toastT = make("p");
  toastT.setAttribute("role", "status");
  let toastTimer;
  const undoB = btn("Undo", () => {});
  toast.append(toastT, undoB);
  document.body.append(toast);
  const tell = (text, undo) => {
    toastT.textContent = text; undoB.hidden = !undo; toast.hidden = false;
    undoB.onclick = () => { undo(); toast.hidden = true; };
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { toast.hidden = true; }, 12000);
  };
  // Removes or moves something, with Undo
  const act = (part, draw, job, said) => {
    const was = copy(W[part]);
    job(); draw(); changed(part);
    if (said) tell(said, () => { W[part] = was; draw(); changed(part); });
  };

  /* Makes a piece of the page something Dot can type in */
  function typing(n, label, text, set, { lines = false, hint = "" } = {}) {
    n.textContent = text;
    n.contentEditable = "plaintext-only";
    if (n.contentEditable !== "plaintext-only") {
      n.contentEditable = "true";
      n.addEventListener("paste", e => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); });
    }
    n.classList.add("ed");
    if (lines) n.classList.add("ed-long");
    n.spellcheck = true;
    n.setAttribute("role", "textbox"); n.setAttribute("aria-label", label); n.setAttribute("aria-multiline", String(lines));
    n.dataset.hint = hint || label;
    n.oninput = () => { if (!n.textContent.trim()) n.textContent = ""; set(lines ? n.innerText : n.textContent); };
    n.onkeydown = e => { e.stopPropagation(); if (e.key === "Enter" && !lines) { e.preventDefault(); n.blur(); } };
    n.onclick = e => { e.preventDefault(); e.stopPropagation(); };
    return n;
  }
  // A heading keeps being a heading: the typing happens in a span inside it
  const inside = n => { const s = make("span"); n.replaceChildren(s); return s; };

  /* ---- Banner ---- */
  const src = {};
  for (const s of document.querySelectorAll(".slide[data-photo] img")) src[s.parentNode.dataset.photo] = { full: s.getAttribute("src") };
  for (const b of E.published?.banner.photos || []) src[b.id] = { full: E.file("_b-" + b.id, b.v) };
  const known = {};
  for (const p of E.photos) known[p.id] = p;
  const panel = make("div", { className: "ed-panel" });
  panel.setAttribute("role", "group"); panel.setAttribute("aria-label", "Banner tools");
  one(".hero .foot").after(panel);
  const picture = b => {
    if (!src[b.id]) {
      src[b.id] = { full: known[b.id]?.thumb || "data:image/gif;base64,R0lGODlhAQABAAAAACw=" };
      ask("banner", { id: b.id }).then(p => { src[b.id] = { full: p.data }; const i = one(`.slide[data-photo="${b.id}"] img`); if (i) i.src = p.data; }, () => tell("That photo didn’t load. Check your connection."));
    }
    return { ...src[b.id] };
  };
  const index = () => HERO.at - (W.banner.lens ? 1 : 0);       // which photo, or -1 for the lens picture
  function drawBanner(at) {
    WORDS.banner(W.banner, picture);
    W.banner.photos.forEach(b => {
      const s = one(`.slide[data-photo="${b.id}"]`);
      typing(s.querySelector(".say b"), "First words on this photo", b.bold, t => { b.bold = t; changed("banner"); one("#ed-story").value = ""; }, { hint: "Type here" });
      typing(s.querySelector(".say span"), "More words on this photo", b.text, t => { b.text = t; changed("banner"); one("#ed-story").value = ""; }, { hint: "Add more words" });
    });
    HERO.redo(Math.max(0, Math.min(at, W.banner.photos.length + (W.banner.lens ? 1 : 0) - 1)));
    drawPanel();
  }
  function drawPanel() {
    const v = W.banner, i = index(), b = v.photos[i], total = v.photos.length + (v.lens ? 1 : 0), first = v.lens ? 1 : 0;
    const again = at => () => drawBanner(at);
    const move = d => btn(d < 0 ? "Show earlier" : "Show later", () => act("banner", again(HERO.at + d), () => { v.photos.splice(i + d, 0, v.photos.splice(i, 1)[0]); }), { disabled: i + d < 0 || i + d >= v.photos.length });
    const nudge = (name, k, d) => btn(name, () => { b[k] = Math.max(0, Math.min(100, b[k] + d)); const img = one(`.slide[data-photo="${b.id}"] img`); for (const x of ["--wide", "--phone"]) img.style.setProperty(x, `${b.x}% ${b.y}%`); changed("banner"); });
    const n = make("p", { className: "ed-name", textContent: `Banner picture ${HERO.at + 1} of ${total}` + (b ? "" : ". The lens picture") });
    const row = (label, ...kids) => make("div", { className: "ed-row" }, make("span", { textContent: label }), ...kids);
    const look = (text, id) => btn(text, () => document.getElementById(id).click());
    const out = [make("div", { className: "ed-row" }, n, look("See the one before", "h-back"), look("See the next one", "h-next"))];
    if (b) {
      const s = make("select", { id: "ed-story" }, make("option", { value: "", textContent: "My own words" }));
      for (const [id, name] of E.folders) for (const x of E.stories[id] || []) s.append(make("option", { value: x.join("|"), textContent: `${W.folders[id] || name}: ${x[0]}` }));
      s.value = b.bold + "|" + b.text; if (s.selectedIndex < 0) s.value = "";
      s.onchange = () => { if (s.value) act("banner", again(HERO.at), () => { [b.bold, b.text] = s.value.split("|"); }, "Words changed."); };
      out.push(make("div", { className: "ed-row" }, make("label", { htmlFor: "ed-story", textContent: "The story" }), s, make("span", { textContent: "Pick a suggestion, or type right on the photo." })));
    }
    if (b && known[b.id] && !known[b.id].ok) out.push(make("p", { className: "ed-warn", textContent: "Visitors won’t see this photo. " + known[b.id].why }));
    if (b) out.push(
      row("This photo", btn("Change photo", () => choose(b)), move(-1), move(1),
        btn(b.side === "right" ? "Words on the left" : "Words on the right", () => act("banner", again(HERO.at), () => { b.side = b.side === "right" ? "left" : "right"; })),
        btn("Take off the banner", () => act("banner", again(HERO.at - 1), () => { v.photos.splice(i, 1); }, "Photo taken off the banner."), { disabled: total < 2 })),
      row("Move the picture", nudge("Left", "x", -10), nudge("Right", "x", 10), nudge("Up", "y", -10), nudge("Down", "y", 10)));
    else if (v.lens) out.push(row("This picture", btn("Take off the banner", () => act("banner", again(0), () => { v.lens = false; }, "Lens picture taken off the banner."), { disabled: total < 2 })));
    out.push(row("Banner", btn("Choose the photos", tick), ...(v.lens ? [] : [btn("Put the lens picture back", () => act("banner", again(0), () => { v.lens = true; }))])));
    // Keep the keyboard where it was
    const had = panel.contains(document.activeElement) && document.activeElement.textContent;
    panel.replaceChildren(...out);
    if (had) ([...panel.querySelectorAll("button:enabled")].find(x => x.textContent === had) || panel.querySelector("button:enabled")).focus({ preventScroll: true });
  }
  for (const id of ["h-back", "h-next"]) document.getElementById(id).addEventListener("click", drawPanel);
  document.getElementById("h-stop").hidden = true;

  /* Choosing a photo for the banner */
  const pick = make("dialog", { className: "ed-pick" });
  pick.setAttribute("aria-labelledby", "ed-pick-h");
  document.body.append(pick);
  // Every approved photo with a checkbox, one group for each part of the story
  function tick() {
    const count = make("p"), was = copy(W.banner), first = HERO.at, boxes = [];
    count.setAttribute("role", "status");
    const say = () => { const n = W.banner.photos.length; count.textContent = `${n} of ${E.max} chosen.` + (n >= E.max ? " Uncheck one to choose another." : ""); for (const c of boxes) c.disabled = !c.checked && n >= E.max; };
    const groups = E.folders.map(([id, name]) => {
      const here = E.photos.filter(p => p.folder === id && (p.ok || W.banner.photos.some(x => x.id === p.id)));
      if (!here.length) return "";
      const like = W.banner.photos.find(x => known[x.id]?.folder === id);
      return make("section", {}, make("h3", { textContent: W.folders[id] || name }), make("p", { textContent: "Words: " + (like ? [like.bold, like.text] : here[0].say).filter(Boolean).join(" ") }),
        make("ul", {}, ...here.sort((a, b) => b.w / b.h - a.w / a.h).map(p => {
          const c = make("input", { type: "checkbox", checked: W.banner.photos.some(x => x.id === p.id) });
          boxes.push(c);
          c.onchange = () => {
            const list = W.banner.photos;
            if (!c.checked) list.splice(list.findIndex(x => x.id === p.id), 1);
            else {
              const at = list.findLastIndex(x => known[x.id]?.folder === id), near = list[at];
              list.splice(near ? at + 1 : list.length, 0, { id: p.id, bold: near ? near.bold : p.say[0], text: near ? near.text : p.say[1], x: 50, y: 50, side: near ? near.side : "left" });
            }
            say(); changed("banner");
          };
          return make("li", {}, make("label", {}, make("img", { src: p.thumb || "", alt: "", loading: "lazy" }), make("span", {}, c, p.title + (p.ok ? "" : ". Not showing yet"))));
        })));
    });
    pick.replaceChildren(
      make("div", { className: "ed-top" }, make("h2", { id: "ed-pick-h", textContent: "Choose your banner photos" }), btn("Done", () => pick.close())),
      make("p", { textContent: "Check the photos you want for each part of your story. Photos of people and pets show here once you have their yes. You can change the words afterward." }), count, ...groups);
    say();
    pick.onclose = () => {
      pick.onclose = null;
      drawBanner(first);
      if (JSON.stringify(was) !== JSON.stringify(W.banner)) tell("Banner photos changed.", () => { W.banner = was; drawBanner(first); changed("banner"); });
    };
    pick.showModal();
  }
  function choose(b) {
    const used = W.banner.photos.map(x => x.id), can = E.photos.filter(p => p.ok && !used.includes(p.id));
    const wide = can.filter(p => p.w >= p.h).concat(can.filter(p => p.w < p.h));
    pick.replaceChildren(
      make("div", { className: "ed-top" }, make("h2", { id: "ed-pick-h", textContent: "Change this photo" }), btn("Close", () => pick.close())),
      make("p", { textContent: "These are the photos you’ve turned on for your site. Photos of people and pets need a yes first. Wide photos work best." }),
      make("ul", {}, ...wide.map(p => {
        const c = make("button", { type: "button" }, make("img", { src: p.thumb || "", alt: "", loading: "lazy" }), make("span", { textContent: p.title }));
        c.onclick = () => {
          pick.close();
          act("banner", () => drawBanner(HERO.at), () => {
            Object.assign(b, { id: p.id, x: 50, y: 50 });
          }, "Photo changed.");
        };
        return make("li", {}, c);
      })));
    if (!can.length) pick.append(make("p", { textContent: "There are no more photos to choose from. Turn some on for your site on the Photos page." }));
    pick.showModal();
  }

  /* ---- Headline and moving words ---- */
  function drawTop() {
    typing(inside(one("#promise")), "Headline", W.top.headline, t => { W.top.headline = t; changed("top"); });
    const [u, extra] = document.querySelectorAll(".ticker ul");
    extra?.remove();
    const box = make("input", { type: "text", id: "ed-moving", value: W.top.moving.join(", "), autocomplete: "off" });
    box.oninput = () => { W.top.moving = box.value.split(",").map(x => x.trim()).filter(Boolean); changed("top"); };
    one(".ticker").classList.add("ed-still");
    u.replaceWith(make("label", { htmlFor: "ed-moving", className: "ed-moving" }, make("span", { textContent: "Moving words, with a comma between them" }), box));
  }

  /* ---- Prices ---- */
  const cards = one(".tariff"), showB = make("input", { type: "checkbox", id: "ed-show" });
  cards.prepend(make("label", { className: "ed-check", htmlFor: "ed-show" }, showB, "Show my prices on the site"));
  showB.onchange = () => { W.prices.show = showB.checked; drawPrices(); changed("prices"); };
  const addG = btn("Add a kind of session", () => { act("prices", drawPrices, () => W.prices.groups.push({ name: "New session", items: [{ price: "$", name: "Name of the session", detail: "How long, and how many photos" }] })); [...document.querySelectorAll(".kinds h3 .ed")].at(-1).focus(); });
  one(".kinds").after(addG);
  function drawPrices() {
    const v = W.prices;
    WORDS.prices(v);
    one("#prices").classList.toggle("ed-off", !v.show);
    showB.checked = v.show; addG.disabled = v.groups.length >= 6;
    const keep = () => changed("prices");
    typing(inside(one("#price-h")), "Heading for your prices", v.heading, t => { v.heading = t; keep(); });
    [...one(".kinds").children].forEach((box, i) => {
      const g = v.groups[i];
      typing(inside(box.querySelector("h3")), "Kind of session", g.name, t => { g.name = t; keep(); });
      [...box.querySelectorAll("p")].forEach((p, k) => {
        const x = g.items[k], [n, d] = p.querySelectorAll("span span");
        typing(p.querySelector("b"), "Price", x.price, t => { x.price = t; keep(); }).onblur = e => { if (/^\d[\d,.]*$/.test(e.target.textContent.trim())) { x.price = e.target.textContent = "$" + e.target.textContent.trim(); keep(); } };
        typing(n, "Name of this price", x.name, t => { x.name = t; keep(); }, { hint: "Name" });
        typing(d, "What it includes", x.detail, t => { x.detail = t; keep(); });
        p.append(btn("Remove", () => act("prices", drawPrices, () => g.items.splice(k, 1), "Price removed."), { ariaLabel: `Remove ${x.price} ${x.name}` }));
      });
      box.append(make("div", { className: "ed-row" },
        btn("Add a price", () => { act("prices", drawPrices, () => g.items.push({ price: "$", name: "Name of the session", detail: "How long, and how many photos" })); one(".kinds").children[i].querySelector("p:last-of-type b").focus(); }, { disabled: g.items.length >= 6 }),
        btn("Remove this column", () => act("prices", drawPrices, () => v.groups.splice(i, 1), g.name + " removed."), { ariaLabel: "Remove this column: " + g.name })));
    });
    typing(one(".ask"), "Line under your prices", v.ask, t => { v.ask = t; keep(); });
    typing(one("#prices .fine"), "Small print", v.fine, t => { v.fine = t; keep(); }, { lines: true });
  }

  /* ---- Meet Dot ---- */
  const me = one(".meet img"), file = make("input", { type: "file", accept: "image/jpeg,image/png", hidden: true });
  const faceB = btn("Change my picture", () => file.click());
  const frame = make("div", { className: "ed-me" });
  me.before(frame); frame.append(me, faceB, file);
  file.onchange = () => {
    const f = file.files[0]; file.value = "";
    if (!f) return;
    const url = URL.createObjectURL(f), img = new Image();
    img.onerror = () => tell("That picture couldn’t be opened. Try a JPEG.");
    img.onload = async () => {
      const k = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight)), c = make("canvas", { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) }), g = c.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, c.width, c.height);
      const data = c.toDataURL("image/jpeg", .88);
      faceB.disabled = true; tell("Saving your picture…");
      try {
        const p = await ask("portrait", { pic: { full: data, w: c.width, h: c.height } }), was = { src: me.src, p: W.about.picture };
        me.src = data; W.about.picture = p; changed("about");
        tell("Picture changed.", () => { me.src = was.src; W.about.picture = was.p; changed("about"); });
      } catch { tell("Your picture didn’t save. Check your connection and try again."); }
      faceB.disabled = false; URL.revokeObjectURL(url);
    };
    img.src = url;
  };
  function drawAbout() {
    const v = W.about, set = k => t => { v[k] = t; changed("about"); };
    WORDS.about(v, p => E.file("_me", p.v));
    typing(one(".meet .eyebrow"), "Words above the heading", v.eyebrow, set("eyebrow"));
    typing(inside(one("#meet")), "Heading for your bio", v.heading, set("heading"));
    typing(one("#first"), "Your bio", v.first, set("first"), { lines: true });
    typing(one("#more"), "The part that opens with Read more", v.more, set("more"), { lines: true });
    one("#more").hidden = false; one("#moreB").hidden = true;
    if (!one("#ed-more")) one("#more").before(make("p", { id: "ed-more", className: "ed-note", textContent: "This part opens when someone clicks “Read more.” Leave an empty line to start a new paragraph." }));
  }

  /* ---- Contact, folders and prints ---- */
  function drawContact() {
    const v = W.contact, set = k => t => { v[k] = t; changed("contact"); };
    typing(inside(one("#hello")), "Heading above your phone number", v.heading, set("heading"));
    for (const [s, k, name] of [[".call", "phone", "Phone number"], [".mail", "email", "Email address"]]) { const a = one(s), n = make("span", { className: a.className }); a.replaceWith(n); typing(n, name, v[k], set(k)); }
  }
  function drawFolders() {
    one("#books").tabIndex = 0;
    // The cards at the top open their folder on the real site. Here their names can be changed.
    [...document.querySelectorAll("#books .cover")].forEach(a => {
      const id = a.getAttribute("href").slice(1), name = a.querySelector(".name"), small = name.querySelector("small"), s = make("span");
      a.removeAttribute("href");
      name.replaceChildren(s, small);
      typing(s, "Folder name", W.folders[id], t => { W.folders[id] = t; changed("folders"); });
    });
  }
  function drawPrints() {
    typing(inside(one("#v-prints h1")), "Heading for the prints page", W.prints.heading, t => { W.prints.heading = t; changed("prints"); });
    typing(one("#soon"), "Words on the prints page", W.prints.text, t => { W.prints.text = t; changed("prints"); }, { lines: true });
  }

  /* Nothing here should take Dot away from the page, or send the sign-up form */
  addEventListener("click", e => { const a = e.target.closest?.("a[href]"); if (a && a.getAttribute("href")[0] !== "#") e.preventDefault(); }, true);
  addEventListener("submit", e => { e.preventDefault(); e.stopImmediatePropagation(); }, true);

  document.head.append(make("style", { textContent: `
.ed{outline:1.5px dashed #85602a;outline-offset:4px;border-radius:3px;cursor:text;min-width:2em;min-height:1.2em;user-select:text;-webkit-user-select:text}
h1 .ed,h2 .ed,h3 .ed{display:inline-block}
.ed:hover{background:#85602a14}
.ed:focus{outline:2.5px solid #85602a;background:#fff;color:#202023}
.ed:empty::before{content:attr(data-hint);opacity:.75}
.ed-long{white-space:pre-wrap;max-width:44em;padding:4px}
#first.ed,#more.ed{margin-top:14px;font-size:clamp(16px,1.2vw,18px);line-height:1.6;color:#55555b}
.say .ed{display:block;width:fit-content;max-width:100%}
@media(max-width:899px){.say .ed{outline-color:#fff}.say .ed:hover{background:#0006}.say .ed:focus{background:#fff;color:#202023}}
.ed-b{min-height:44px;padding:6px 16px;border:1px solid #202023;border-radius:8px;background:#fff;color:#202023;font:500 15px/1.25 Montserrat,sans-serif;letter-spacing:0;text-transform:none;cursor:pointer}
.ed-b:hover:enabled{border-color:#85602a;color:#85602a}.ed-b:disabled{border-color:#c9c9cd;color:#5f5f65;background:#f3f3f4;cursor:default}
.ed-panel{margin:12px var(--gut) 0;padding:14px 16px;border:1.5px dashed #85602a;border-radius:10px;display:grid;gap:10px}
.ed-panel .ed-row>.ed-name{flex:1 1 230px;margin:0;font-weight:500}.ed-warn{color:#9b2c1f;font-weight:500}
.ed-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.ed-panel .ed-row>span{min-width:8.5em;font-size:15px}
.ed-still{mask-image:none!important;padding:8px 4px}.ed-moving{display:block;width:100%;font-size:15px}
.ed-moving input{display:block;width:100%;min-height:44px;margin-top:4px;padding:6px 14px;border:1.5px dashed #85602a;border-radius:8px;background:#fff;color:#202023;font:400 16px Montserrat,sans-serif}
.kinds .ed-row{margin-top:18px}.kinds p{position:relative}.kinds p .ed-b{margin-top:8px}.kinds p>.ed-b{grid-column:2;justify-self:start}
.kinds b.ed{width:fit-content}.kinds .ed+.ed{margin-top:9px}.kinds h3 .ed{min-width:4em}
.tariff>.ed-b{margin:0 0 22px}.tariff .fine.ed{border-top:0;max-width:none}
.ed-check{display:flex;align-items:center;gap:10px;min-height:44px;margin-bottom:10px;cursor:pointer}.ed-check input{width:22px;height:22px;accent-color:#202023}
.ed-off .tariff>:not(.ed-check){opacity:.55}
.ed-me{display:grid;gap:12px;justify-items:start}.ed-note{margin-top:16px;font-size:15px;color:#55555b}
.contact .ed.call,.contact .ed.mail{display:block;width:fit-content;max-width:100%}
.ed-toast{position:fixed;left:50%;bottom:16px;z-index:9;transform:translateX(-50%);display:flex;align-items:center;gap:14px;width:max-content;max-width:calc(100% - 24px);padding:10px 14px 10px 18px;border-radius:10px;background:#202023;color:#fff;box-shadow:0 8px 24px #0005}
.ed-toast[hidden],.ed-b[hidden]{display:none}
.ed-pick{width:min(960px,94vw);height:min(86vh,820px);max-width:none;max-height:none;margin:auto;padding:20px;overflow:auto;border:0;border-radius:12px}
.ed-pick[open]{display:block}.ed-pick::backdrop{background:#0008}.ed-top{display:flex;align-items:center;justify-content:space-between;gap:12px}.ed-pick h2{font-size:24px}.ed-pick>p{margin:10px 0}
.ed-pick ul{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(46%,150px),1fr));gap:12px;margin:14px 0 0;padding:0;list-style:none}
.ed-pick li button{display:block;width:100%;height:auto;min-height:44px;padding:0 0 8px;overflow:hidden;border:1px solid #c9c9cd;border-radius:8px;background:#fff;color:#202023;font:500 14px/1.3 Montserrat,sans-serif;overflow-wrap:anywhere;cursor:pointer}
.ed-pick h3{margin:22px 0 0;font-size:18px;font-weight:600}.ed-pick section p{margin:2px 0 0;font-size:15px;color:#55555b}
.ed-pick label{display:block;overflow:hidden;border:1px solid #c9c9cd;border-radius:8px;font:500 14px/1.3 Montserrat,sans-serif;overflow-wrap:anywhere;cursor:pointer}
.ed-pick label:has(:checked){border-color:#202023;box-shadow:0 0 0 1px #202023}.ed-pick label span{display:flex;gap:8px;align-items:center;min-height:44px;padding:0 10px 8px}
.ed-pick input{flex:none;width:22px;height:22px;margin:0;accent-color:#202023}
.ed-row select{min-height:44px;max-width:100%;padding:6px 10px;border:1px solid #202023;border-radius:8px;background:#fff;color:#202023;font:500 15px Montserrat,sans-serif}.ed-panel .ed-row>label{min-width:8.5em;font-size:15px}
.ed-pick li button:hover{border-color:#85602a}.ed-pick li img{display:block;width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;margin-bottom:8px;padding:0;background:#ededf0}
` }));
  drawTop(); drawPrices(); drawAbout(); drawContact(); drawFolders(); drawPrints(); drawBanner(0);
  send({ dot: "open" });
}
