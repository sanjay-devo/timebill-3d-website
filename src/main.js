import { createScene } from "./scene.js";

const { gsap, ScrollTrigger, Lenis } = window;
gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- analytics stub ---------- */
function track(name, data = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: name, ...data });
}

/* ---------- 3D (with WebGL fallback) ---------- */
let three = { state: { explode: 0, assemble: 0, cards: 0, invoice: 0, paid: 0, side: 1, bg: 0, intro: 1 } };
try {
  three = createScene($("#webgl"));
} catch (err) {
  console.warn("WebGL unavailable, running without 3D", err);
  $("#webgl").style.display = "none";
}
const S = three.state;

/* ---------- smooth scroll ---------- */
let lenis = null;
if (!reduceMotion) {
  lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- nav ---------- */
const nav = $("#nav");
const burger = $("#burger");
burger.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  burger.setAttribute("aria-expanded", String(open));
});
$$("[data-scroll]").forEach((a) =>
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (!id || !id.startsWith("#")) return;
    e.preventDefault();
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    const target = id === "#top" ? 0 : $(id);
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6 });
    else if (target === 0) window.scrollTo({ top: 0 });
    else target.scrollIntoView();
  })
);
$$("[data-track]").forEach((el) =>
  el.addEventListener("click", () => track(el.dataset.track, { location: el.dataset.loc, plan: el.dataset.plan }))
);

/* ---------- cursor glow + magnetic buttons ---------- */
const glow = $(".cursor-glow");
const glowX = gsap.quickTo(glow, "x", { duration: 0.6, ease: "power3" });
const glowY = gsap.quickTo(glow, "y", { duration: 0.6, ease: "power3" });
window.addEventListener("pointermove", (e) => { glowX(e.clientX); glowY(e.clientY); });

if (window.matchMedia("(hover: hover)").matches) {
  $$(".magnetic").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      gsap.to(btn, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: "power3" });
    });
    btn.addEventListener("pointerleave", () => gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" }));
  });
}

/* ---------- loader + intro ---------- */
function intro() {
  $("#loader").classList.add("is-done");
  const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
  tl.to(S, { intro: 1, duration: 2, ease: "power3.out" }, 0)
    .from(".hero__title .line > span", { yPercent: 110, duration: 1.2, stagger: 0.12 }, 0.15)
    .from(".hero .reveal", { y: 24, opacity: 0, duration: 1, stagger: 0.1 }, 0.5)
    .from(".nav", { y: -30, opacity: 0, duration: 1 }, 0.3);
}
let pct = 0;
const pctEl = $("#loaderPct");
const pctTimer = setInterval(() => { pct = Math.min(pct + 7, 95); pctEl.textContent = pct + "%"; }, 60);
Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]).then(() => {
  clearInterval(pctTimer);
  pctEl.textContent = "100%";
  setTimeout(() => { intro(); ScrollTrigger.refresh(); }, 200);
});

/* ---------- scroll story ---------- */
const mm = gsap.matchMedia();

// Problem: clock shatters
const lostCounter = { v: 0 };
const problemTl = gsap.timeline({
  scrollTrigger: { trigger: "#problem", start: "top top", end: "+=130%", pin: true, scrub: 1 },
});
problemTl
  .to(S, { explode: 1, duration: 1, ease: "none" }, 0)
  .from(".problem .big", { opacity: 0, y: 40, duration: 0.3 }, 0)
  .from(".problem__lines li", { opacity: 0, x: -30, duration: 0.25, stagger: 0.15 }, 0.15)
  .from(".problem__counter", { opacity: 0, y: 30, duration: 0.25 }, 0.55)
  .to(lostCounter, { v: 23, duration: 0.35, ease: "none", onUpdate: () => ($("#lostCounter").textContent = Math.round(lostCounter.v)) }, 0.6);

// Solution: fragments -> timer -> cards -> invoice
const steps = $$(".step");
const setStep = (p) => {
  const idx = p < 0.38 ? 0 : p < 0.7 ? 1 : 2;
  steps.forEach((s, i) => s.classList.toggle("is-active", i === idx));
};
const solutionTl = gsap.timeline({
  scrollTrigger: { trigger: "#solution", start: "top top", end: "+=220%", pin: true, scrub: 1, onUpdate: (self) => setStep(self.progress) },
});
solutionTl
  .to(S, { side: -1, duration: 0.15, ease: "power2.inOut" }, 0)
  .from(".solution .big", { opacity: 0, y: 40, duration: 0.15 }, 0)
  .to(S, { assemble: 1, duration: 0.3, ease: "none" }, 0.05)
  .to(S, { cards: 1, duration: 0.3, ease: "none" }, 0.38)
  .to(S, { invoice: 1, duration: 0.28, ease: "none" }, 0.7);
setStep(0);

// Features: scene recedes into background
gsap.to(S, { bg: 1, ease: "none", scrollTrigger: { trigger: "#features", start: "top bottom", end: "top 30%", scrub: 1 } });
gsap.from(".card", { y: 60, opacity: 0, duration: 0.9, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".grid", start: "top 80%" } });

// How it works: horizontal scroll on desktop
mm.add("(min-width: 768px)", () => {
  const track = $("#howTrack");
  const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
  gsap.to(track, {
    x: () => -distance(),
    ease: "none",
    scrollTrigger: { trigger: ".how__pin", start: "top top", end: () => "+=" + distance(), pin: true, scrub: 1, invalidateOnRefresh: true },
  });
});
mm.add("(max-width: 767px)", () => {
  gsap.from(".how__panel", { y: 50, opacity: 0, stagger: 0.12, duration: 0.8, scrollTrigger: { trigger: "#howTrack", start: "top 80%" } });
});

// Product preview: swap screens while scrolling
const screens = $$(".screen");
ScrollTrigger.create({
  trigger: "#preview",
  start: "top 70%",
  end: "bottom 30%",
  onUpdate: (self) => {
    const idx = Math.min(2, Math.floor(self.progress * 3));
    screens.forEach((s, i) => s.classList.toggle("screen--active", i === idx));
  },
});
gsap.from(".device", { y: 80, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: "#preview", start: "top 75%" } });

// Stats count-up
$$(".count").forEach((el) => {
  const to = Number(el.dataset.to), pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
  const o = { v: 0 };
  ScrollTrigger.create({
    trigger: el, start: "top 85%", once: true,
    onEnter: () => gsap.to(o, { v: to, duration: 1.8, ease: "power2.out", onUpdate: () => (el.textContent = pre + Math.round(o.v).toLocaleString() + suf) }),
  });
});
gsap.from(".quote, .stat", { y: 40, opacity: 0, duration: 0.9, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".stats", start: "top 80%" } });

// Local pricing: detect the visitor's currency from IP geolocation, then
// convert the INR base prices using the latest available reference FX rate.
async function applyLocalPricing() {
  const note = $("#pricingCurrencyNote");
  const priceNodes = $("[data-inr][data-price-kind]");
  try {
    const geoResponse = await fetch("https://ipapi.co/json/", { headers: { Accept: "application/json" }, cache: "no-store" });
    if (!geoResponse.ok) throw new Error("Location lookup unavailable");
    const geo = await geoResponse.json();
    const currency = String(geo.currency || "").toUpperCase();
    const country = String(geo.country_name || "").trim();
    if (!/^[A-Z]{3}$/.test(currency)) throw new Error("Local currency unavailable");

    if (currency === "INR") {
      priceNodes.forEach((node) => {
        node.textContent = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(node.dataset.inr));
      });
      if (note) note.textContent = "Prices shown in Indian Rupees (INR).";
      return;
    }

    const rateResponse = await fetch("https://api.frankfurter.dev/v2/rate/INR/" + encodeURIComponent(currency), { headers: { Accept: "application/json" }, cache: "no-store" });
    if (!rateResponse.ok) throw new Error("Exchange rate unavailable for " + currency);
    const rateData = await rateResponse.json();
    const rate = Number(rateData.rate);
    if (!Number.isFinite(rate) || rate <= 0) throw new Error("Invalid exchange rate");

    const locale = navigator.language || "en";
    priceNodes.forEach((node) => {
      const converted = Number(node.dataset.inr) * rate;
      node.textContent = new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        currencyDisplay: "symbol",
        maximumFractionDigits: 2
      }).format(converted);
    });
    if (note) note.textContent = country
      ? "Prices shown in " + currency + " for " + country + " using the latest available reference exchange rate."
      : "Prices shown in your local currency using the latest available reference exchange rate.";
  } catch (error) {
    console.warn("Local pricing unavailable; keeping INR prices.", error);
    priceNodes.forEach((node) => {
      node.textContent = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(node.dataset.inr));
    });
    if (note) note.textContent = "Prices shown in INR. Local currency conversion is temporarily unavailable.";
  }
}
applyLocalPricing();

// Pricing cards use fixed monthly and lifetime prices; no billing-period toggle.
gsap.from(".plan", { y: 60, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".plans", start: "top 80%" } });

// FAQ
$$(".faq details").forEach((d) => d.addEventListener("toggle", () => { if (d.open) track("faq_open", { q: d.querySelector("summary").textContent }); ScrollTrigger.refresh(); }));

// Final CTA: invoice stamped PAID
gsap.timeline({ scrollTrigger: { trigger: "#cta", start: "top 80%", end: "top 10%", scrub: 1 } })
  .to(S, { bg: 0, side: 1, duration: 0.5, ease: "none" }, 0)
  .to(S, { paid: 1, duration: 0.5, ease: "none" }, 0.5);
gsap.from(".cta .big, .cta__form, .cta__note", { y: 50, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: "#cta", start: "top 60%" } });

$("#ctaForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = $("#email").value;
  track("cta_start_free", { location: "final_form" });
  $("#ctaNote").textContent = `Thanks! We'll send your invite to ${email}.`;
  $("#email").value = "";
});

// Scroll depth analytics
[25, 50, 75, 100].forEach((d) =>
  ScrollTrigger.create({ start: () => (ScrollTrigger.maxScroll(window) * d) / 100 - 2, once: true, onEnter: () => track("scroll_" + d) })
);

$("#year").textContent = new Date().getFullYear();
window.addEventListener("load", () => ScrollTrigger.refresh());
