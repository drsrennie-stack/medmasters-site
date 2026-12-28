/* The landing page: moving photos at the top and a moving row of portfolio books. One Pause button stops both. They stop for anyone who asks their device for less motion. */
{
  const hero = document.getElementById("hero"), find = () => [...hero.querySelectorAll(".slide")];
  let slides = find();
  const stop = document.getElementById("h-stop"), still = matchMedia("(prefers-reduced-motion: reduce)");
  let at = 0, playing = !still.matches && !window.EDITING, timer;
  // Drafts only: mark photos that still need permission
  for (const s of slides) if (window.WAITING?.includes(s.dataset.photo)) {
    const p = document.createElement("p");
    p.className = "tag";
    p.textContent = "Awaiting permission";
    s.append(p);
  }
  // The portfolio books: one cover for each chapter that has photos. Each opens its book.
  const books = document.getElementById("books"), page = books.dataset.page;
  for (const c of CHAPTERS) {
    const mine = inFolder(PHOTOS, c.id), p = mine.find(q => q.cover) || mine[0];
    if (!p) continue;
    const wait = window.WAITING?.includes(p.file);
    const li = document.createElement("li");
    li.innerHTML = `<a class="cover"><span class="art"><img class="glass" src="${photoSrc(p, "-lens")}" alt=""><img class="lens-cover" src="images/lens-banner.webp" alt="">${wait ? '<span class="veil"><span>Awaiting permission</span></span>' : ""}</span><span class="name">${c.name}<small>${mine.length === 1 ? "1 photo" : mine.length + " photos"}</small></span></a>`;
    if (p.focus) li.querySelector(".glass").style.objectPosition = p.focus;
    const a = li.firstChild;
    a.href = (page[0] === "#" ? "" : page) + "#" + c.id;
    if (page[0] !== "#") a.target = "_top";
    books.append(li);
  }
  const slide = d => {
    const w = books.children[1].offsetLeft - books.children[0].offsetLeft, end = books.scrollWidth - books.clientWidth;
    const to = d > 0 && books.scrollLeft > end - 8 ? 0 : d < 0 && books.scrollLeft < 8 ? end : books.scrollLeft + d * w;
    books.scrollTo({ left: to, behavior: still.matches ? "auto" : "smooth" });
  };
  const show = i => {
    if (!slides.length) return;
    at = (i + slides.length) % slides.length;
    slides.forEach((s, k) => { s.classList.toggle("on", k === at); s.inert = k !== at; });
    document.body.classList.toggle("photo", Boolean(slides[at].dataset.photo));
  };
  const wait = () => {
    clearTimeout(timer);
    if (playing) timer = setTimeout(() => { if (!document.hidden && hero.offsetParent) { show(at + 1); if (!books.matches(":hover, :focus-within")) slide(1); } wait(); }, at ? 6500 : 4500);
  };
  const label = () => {
    stop.textContent = playing ? "Pause" : "Play";
    hero.classList.toggle("paused", !playing);
    wait();
  };
  stop.onclick = () => { playing = !playing; label(); };
  const step = d => { playing = false; show(at + d); label(); document.getElementById("h-say").textContent = `Photo ${at + 1} of ${slides.length}. ${slides[at].textContent.trim().replace(/\s+/g, " ")}`; };
  document.getElementById("h-back").onclick = () => step(-1);
  document.getElementById("h-next").onclick = () => step(1);
  document.getElementById("b-back").onclick = () => { playing = false; label(); slide(-2); };
  document.getElementById("b-next").onclick = () => { playing = false; label(); slide(2); };
  still.addEventListener("change", () => { if (still.matches) { playing = false; label(); } });
  // With no banner photos at all, only the moving words stay
  if (!slides.length && !window.EDITING) { hero.querySelector(".stage").hidden = true; hero.querySelector(".foot .steer").hidden = true; }
  show(0);
  label();
  // Edit mode adds, moves and removes banner photos
  window.HERO = { get at() { return at; }, redo(i) { slides = find(); show(i); } };
}

/* Meet Dot: the rest of the story opens with a button. Without JavaScript it is all showing. */
{
  const more = document.getElementById("more"), b = document.getElementById("moreB");
  const set = open => { more.hidden = !open; b.setAttribute("aria-expanded", String(open)); b.textContent = open ? "Read less" : "Read more"; };
  b.hidden = false;
  set(Boolean(window.EDITING));
  b.onclick = () => {
    const open = more.hidden;
    set(open);
    if (open) more.focus({ preventScroll: true });
    else b.scrollIntoView({ block: "nearest" });
  };
}
