const CONFIG = {
  email: "abdirahmanmohumed@gmail.com", 
  roles: ["web developer", "front-end specialist", "UI enthusiast", "problem solver"]
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const toast = $("#toast");
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

const root = document.documentElement;
const themeBtn = $("#themeToggle");
function setTheme(theme) {
  root.setAttribute("data-theme", theme);
  themeBtn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  try { localStorage.setItem("theme", theme); } catch (e) { /* storage unavailable */ }
}
setTheme(root.getAttribute("data-theme") || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
themeBtn.addEventListener("click", () => setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark"));

const burger = $("#burger");
const navLinks = $("#navLinks");
function toggleMenu(open) {
  navLinks.classList.toggle("open", open);
  burger.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
burger.addEventListener("click", () => toggleMenu(!navLinks.classList.contains("open")));
$$("a", navLinks).forEach(a => a.addEventListener("click", () => toggleMenu(false)));
document.addEventListener("keydown", e => { if (e.key === "Escape") toggleMenu(false); });
window.addEventListener("resize", () => { if (window.innerWidth > 820) toggleMenu(false); });

const header = $("#header");
const toTop = $("#toTop");
const sections = $$("main section[id]");
function onScroll() {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > 20);
  toTop.classList.toggle("show", y > 600);
  let current = sections[0].id;
  sections.forEach(s => { if (y >= s.offsetTop - 140) current = s.id; });
  $$("a", navLinks).forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

const typed = $("#typed");
if (reduceMotion) {
  typed.textContent = CONFIG.roles[0];
} else {
  let r = 0, c = 0, deleting = false;
  (function type() {
    const word = CONFIG.roles[r];
    typed.textContent = word.slice(0, c);
    let delay = deleting ? 45 : 90;
    if (!deleting && c === word.length) { deleting = true; delay = 1400; }
    else if (deleting && c === 0) { deleting = false; r = (r + 1) % CONFIG.roles.length; delay = 350; }
    c += deleting ? -1 : 1;
    setTimeout(type, delay);
  })();
}

function animateCount(el) {
  const target = +el.dataset.count;
  const start = performance.now();
  (function step(now) {
    const p = Math.min((now - start) / 1200, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  })(start);
}
const io = new IntersectionObserver((entries, obs) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    el.classList.add("in");
    const fill = $("i[data-level]", el);
    if (fill) fill.style.width = fill.dataset.level + "%";
    $$("[data-count]", el).forEach(animateCount);
    obs.unobserve(el);
  });
}, { threshold: 0.15 });
$$(".reveal").forEach(el => io.observe(el));

const chips = $$(".chip");
const projects = $$(".project");
chips.forEach(chip => chip.addEventListener("click", () => {
  chips.forEach(c => c.classList.remove("active"));
  chip.classList.add("active");
  const f = chip.dataset.filter;
  projects.forEach(p => {
    const match = f === "all" || p.dataset.cat === f;
    p.classList.toggle("hide", !match);
    p.classList.remove("show");
    if (match) { void p.offsetWidth; p.classList.add("show"); }
  });
}));
$$("[data-demo]").forEach(a => a.addEventListener("click", e => {
  e.preventDefault();
  showToast("Add your real project link in index.html");
}));

const form = $("#contactForm");
const status = $("#formStatus");
const rules = {
  name: v => v.trim().length >= 2 ? "" : "Enter your name (at least 2 characters).",
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a valid email address, like name@example.com.",
  subject: v => v.trim().length >= 3 ? "" : "Enter a subject (at least 3 characters).",
  message: v => v.trim().length >= 10 ? "" : "Write a message of at least 10 characters."
};
function validateField(input) {
  const msg = rules[input.name](input.value);
  const field = input.closest(".field");
  field.classList.toggle("invalid", !!msg);
  $(".err", field).textContent = msg;
  input.setAttribute("aria-invalid", msg ? "true" : "false");
  return !msg;
}
$$("input, textarea", form).forEach(input => {
  input.addEventListener("blur", () => validateField(input));
  input.addEventListener("input", () => { if (input.closest(".field").classList.contains("invalid")) validateField(input); });
});
form.addEventListener("submit", e => {
  e.preventDefault();
  status.textContent = "";
  const results = $$("input, textarea", form).map(validateField);
  if (results.includes(false)) {
    $(".invalid input, .invalid textarea", form).focus();
    return;
  }
  const data = new FormData(form);
  const body = encodeURIComponent(data.get("message") + "\n\nFrom: " + data.get("name") + " (" + data.get("email") + ")");
  window.location.href = "mailto:" + CONFIG.email + "?subject=" + encodeURIComponent(data.get("subject")) + "&body=" + body;
  status.textContent = "Thanks " + data.get("name").trim().split(" ")[0] + "! Your email app should open to send the message.";
  showToast("Message ready to send");
  form.reset();
});


$("#year").textContent = new Date().getFullYear();