{
  const views = { home: document.getElementById("v-home"), portfolio: document.getElementById("v-portfolio"), prints: document.getElementById("v-prints") };
  const go = () => {
    const h = location.hash.slice(1), spot = h && document.getElementById(h), v = h === "portfolio" || CHAPTERS.some(c => c.id === h) ? "portfolio" : h === "prints" ? h : "home";
    for (const k in views) views[k].hidden = k !== v;
    document.body.classList.toggle("home", v === "home");
    for (const a of document.querySelectorAll("header nav a")) a.getAttribute("href") === "#" + v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    if (spot) spot.scrollIntoView(); else scrollTo(0, 0);
  };
  addEventListener("hashchange", go);
  document.querySelector(".skip").onclick = e => { e.preventDefault(); document.querySelector("main:not([hidden])").focus(); };
  go();
}
