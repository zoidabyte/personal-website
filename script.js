const root = document.documentElement;
const reduce = root.classList.contains("reduced");
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

// Footer year
$("#year").textContent = new Date().getFullYear();

// Photo placeholder: shown until images/eisen.png exists and loads
const img = $("#portrait-img"), box = $("#portrait");
const showPhoto = () => box.classList.add("has-photo");
const hidePhoto = () => img.remove();
if (img.complete) { img.naturalWidth > 0 ? showPhoto() : hidePhoto(); }
else { img.addEventListener("load", showPhoto); img.addEventListener("error", hidePhoto); }

// Resume button appears only once resume.pdf exists next to index.html
const resume = $("#resume");
if (resume && location.protocol !== "file:") {
  fetch(resume.getAttribute("href"), { method: "HEAD" }).then(r => { if (r.ok) resume.hidden = false; }).catch(() => {});
}

// Copy email
const copyBtn = $("#copy-email");
if (copyBtn) {
  const label = $("span", copyBtn);
  copyBtn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(copyBtn.dataset.email); label.textContent = "Copied"; }
    catch { label.textContent = "Copy failed"; }
    setTimeout(() => { label.textContent = "Copy email"; }, 1800);
  });
}

// Mobile menu
const menuBtn = $(".menu-btn"), nav = $("#site-nav");
const setMenu = open => { nav.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", String(open)); };
menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

// Highlight the nav link for the section you are reading
const links = $$('#site-nav a[href^="#"]');
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(l => l.removeAttribute("aria-current"));
    const hit = links.find(l => l.getAttribute("href") === "#" + e.target.id);
    if (hit) hit.setAttribute("aria-current", "true");
  });
}, { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach(s => spy.observe(s));

// Reveal on scroll: fade and rise, items that enter together are staggered 80ms (max 5 steps)
const targets = $$(".section h2, .prose, .looking, .group, .bring > li, .timeline > li, .contact-copy, .rows > li, .wins > li, .stack > div, .creds > details, .socials > li");
targets.forEach(el => el.classList.add("reveal"));
if (!("IntersectionObserver" in window)) {
  targets.forEach(el => el.classList.add("in"));
} else {
  const io = new IntersectionObserver(entries => {
    let i = 0;
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.style.transitionDelay = Math.min(i++, 5) * 80 + "ms";
      el.classList.add("in");
      io.unobserve(el);
      setTimeout(() => { el.style.transitionDelay = ""; }, 1300);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  targets.forEach(el => io.observe(el));
}

// Scroll-linked motion, eased so it glides instead of jumping:
// progress bar, slow drift of the big word, and the journey line that fills as you read
const bar = $(".progress"), giant = $(".giant"), tl = $(".timeline"), fill = $(".tl-fill"), steps = $$(".timeline > li");
const cur = { p: 0, py: 0, tl: 0 };
const eps = { p: 0.0005, py: 0.05, tl: 0.0005 };
let raf = 0;

function targetsNow() {
  const y = scrollY, max = root.scrollHeight - innerHeight;
  let t = 0;
  if (tl) { const r = tl.getBoundingClientRect(); t = Math.min(1, Math.max(0, (innerHeight * 0.62 - r.top) / r.height)); }
  return { p: max > 0 ? y / max : 0, py: reduce ? 0 : Math.min(y, innerHeight) * 0.18, tl: t };
}
function tick() {
  raf = 0;
  const t = targetsNow(), k = reduce ? 1 : 0.14;
  let moving = false;
  for (const key in cur) {
    const d = t[key] - cur[key];
    if (Math.abs(d) > eps[key]) { cur[key] += d * k; moving = true; } else cur[key] = t[key];
  }
  bar.style.transform = `scaleX(${cur.p})`;
  if (giant && !reduce) giant.style.transform = `translate3d(0, ${cur.py}px, 0)`;
  if (fill && !reduce) fill.style.transform = `scaleY(${cur.tl})`;
  if (tl) steps.forEach(li => li.classList.toggle("active", reduce || (li.offsetTop + 10) / tl.offsetHeight <= cur.tl));
  if (moving) raf = requestAnimationFrame(tick);
}
const schedule = () => { if (!raf) raf = requestAnimationFrame(tick); };
addEventListener("scroll", schedule, { passive: true });
addEventListener("resize", schedule);
schedule();