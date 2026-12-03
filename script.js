// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// LED toggle: lights up the circuit traces in the hero
const led = document.getElementById("led");
const hero = document.querySelector(".hero");
const label = led.querySelector(".led-text");

led.addEventListener("click", () => {
  const on = led.getAttribute("aria-pressed") !== "true";
  led.setAttribute("aria-pressed", String(on));
  hero.classList.toggle("powered", on);
  label.textContent = on ? "Powered on" : "Power up";
});