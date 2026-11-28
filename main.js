/* ============================================================
   CONFIG: edit these values
   ============================================================ */
const CONFIG = {
  bookingProvider: "cal",                        // "cal" | "calendly"
  bookingUrl: "https://cal.com/neritya/30min",   // your Cal.com or Calendly event link
  slotsLeft: 2,                                  // urgency line
  urgencyMonth: null,                            // e.g. "December"; null = current month
  analytics: false,                              // true once Plausible/GA4 is installed
  exitIntent: true,
};

(() => {
  document.documentElement.classList.add("js");
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Tracking ---------- */
  function track(event, props = {}) {
    if (!CONFIG.analytics) return;
    if (window.plausible) window.plausible(event, { props });
    if (window.gtag) window.gtag("event", event, props);
  }
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-cta]");
    if (el) track("cta_click", { location: el.dataset.cta });
  });

  /* ---------- Year + urgency ---------- */
  $("#year").textContent = new Date().getFullYear();
  const month = CONFIG.urgencyMonth || new Date().toLocaleString("en-US", { month: "long" });
  const n = CONFIG.slotsLeft;
  $("#urgency-text").textContent =
    `Taking ${n} new client${n === 1 ? "" : "s"} in ${month}.`;

  /* ---------- Scroll progress ---------- */
  const bar = $("#progress-bar");
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Scroll reveal ---------- */
  const reveals = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- Sticky mobile CTA: after hero, hidden at #book ---------- */
  const mobileCta = $("#mobile-cta");
  const mobileLink = $("a", mobileCta);
  let pastHero = false, atBook = false;
  function updateMobileCta() {
    const show = pastHero && !atBook;
    mobileCta.classList.toggle("is-visible", show);
    mobileCta.setAttribute("aria-hidden", String(!show));
    mobileLink.tabIndex = show ? 0 : -1;
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => { pastHero = !en.isIntersecting; updateMobileCta(); })
      .observe($(".hero__ctas"));
    new IntersectionObserver(([en]) => { atBook = en.isIntersecting; updateMobileCta(); }, { threshold: 0.05 })
      .observe($("#book"));
  }

  /* ---------- Booking URL with UTM passthrough ---------- */
  function bookingUrl({ embed }) {
    const url = new URL(CONFIG.bookingUrl);
    const params = new URLSearchParams(location.search);
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach((k) => {
      if (params.has(k)) url.searchParams.set(k, params.get(k));
    });
    if (embed) {
      if (CONFIG.bookingProvider === "calendly") {
        url.searchParams.set("embed_type", "Inline");
        url.searchParams.set("embed_domain", location.hostname || "localhost");
        url.searchParams.set("hide_gdpr_banner", "1");
      } else {
        url.searchParams.set("embed", "true");
        url.searchParams.set("theme", "light");
      }
    }
    return url.toString();
  }

  const isPlaceholder = /\[.+\]/.test(CONFIG.bookingUrl);
  const fallback = $("#booking-fallback");
  try { fallback.href = bookingUrl({ embed: false }); } catch { fallback.href = "#"; }

  /* ---------- Lazy-load booking embed ---------- */
  const booking = $("#booking");
  let loaded = false;
  function loadBooking() {
    if (loaded || isPlaceholder) {
      if (isPlaceholder) $(".booking__placeholder p", booking).textContent =
        "Set CONFIG.bookingUrl in main.js to show your calendar here.";
      return;
    }
    loaded = true;
    const iframe = document.createElement("iframe");
    iframe.src = bookingUrl({ embed: true });
    iframe.title = "Book a call";
    iframe.loading = "lazy";
    iframe.addEventListener("load", () => track("booking_embed_loaded"));
    booking.replaceChildren(iframe);
  }
  if ("IntersectionObserver" in window) {
    const bio = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { loadBooking(); bio.disconnect(); }
    }, { rootMargin: "800px 0px" });
    bio.observe(booking);
  } else {
    loadBooking();
  }
  // Cal.com / Calendly postMessage → conversion event
  addEventListener("message", (e) => {
    const d = e.data;
    if (d && typeof d === "object" &&
        (d.event === "calendly.event_scheduled" || d.type === "bookingSuccessful" || d.type === "bookingSuccessfulV2")) {
      track("booking_completed");
    }
  });

  /* ---------- FAQ: one open at a time ---------- */
  const faqs = $$(".faq details");
  faqs.forEach((d) => d.addEventListener("toggle", () => {
    if (d.open) {
      faqs.forEach((o) => { if (o !== d) o.open = false; });
      track("faq_open", { q: $("summary", d).textContent });
    }
  }));

  /* ---------- Exit-intent nudge (desktop, once per session) ---------- */
  const nudge = $("#nudge");
  const KEY = "gtm_nudge_seen";
  const seen = () => { try { return sessionStorage.getItem(KEY) === "1"; } catch { return false; } };
  const markSeen = () => { try { sessionStorage.setItem(KEY, "1"); } catch {} };
  const isDesktop = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const startedAt = Date.now();

  function showNudge() {
    if (seen() || atBook || Date.now() - startedAt < 8000) return;
    nudge.hidden = false;
    markSeen();
    track("exit_intent_shown");
    document.removeEventListener("mouseout", onMouseOut);
  }
  function hideNudge() { nudge.hidden = true; }
  function onMouseOut(e) { if (!e.relatedTarget && e.clientY <= 0) showNudge(); }

  if (CONFIG.exitIntent && isDesktop && !seen()) document.addEventListener("mouseout", onMouseOut);
  $("#nudge-close").addEventListener("click", hideNudge);
  $("a", nudge).addEventListener("click", hideNudge);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hideNudge(); });
})();
