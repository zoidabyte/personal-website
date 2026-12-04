const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Show the photo placeholder until images/eisen.png exists and loads
const img = document.getElementById("portrait-img");
const box = document.getElementById("portrait");
const showPhoto = () => box.classList.add("has-photo");
const hidePhoto = () => img.remove();
if (img.complete) {
  img.naturalWidth > 0 ? showPhoto() : hidePhoto();
} else {
  img.addEventListener("load", showPhoto);
  img.addEventListener("error", hidePhoto);
}

// Reveal on scroll: fade + 12px rise, staggered 80ms (max 5 steps) for items that enter together
const targets = document.querySelectorAll(
  ".section h2, .prose, .group, .contact-copy, .rows > li, .wins > li, .stack > div, .creds > details, .socials > li"
);
targets.forEach(el => el.classList.add("reveal"));

if (reduce || !("IntersectionObserver" in window)) {
  targets.forEach(el => el.classList.add("in"));
} else {
  const io = new IntersectionObserver((entries) => {
    let i = 0;
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.style.transitionDelay = Math.min(i++, 5) * 80 + "ms";
      el.classList.add("in");
      io.unobserve(el);
      setTimeout(() => { el.style.transitionDelay = ""; }, 1100);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  targets.forEach(el => io.observe(el));
}