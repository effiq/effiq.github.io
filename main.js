/* EFFIQ — site behaviour. Progressive enhancement only:
   the site is fully readable with JS disabled. */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile nav */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") && nav.classList.contains("open")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
        toggle.focus();
      }
    });
  }

  /* Header scroll state */
  var head = document.querySelector(".site-head");
  if (head) {
    var onScrollHead = function () {
      head.classList.toggle("scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScrollHead, { passive: true });
    onScrollHead();
  }

  /* Hero parallax — light, transform-only, disabled for reduced motion / touch */
  var heroMedia = document.querySelector(".hero-media");
  if (heroMedia && !reduce && window.matchMedia("(hover: hover)").matches) {
    var ticking = false;
    var hero = heroMedia.closest(".hero");
    var parallax = function () {
      ticking = false;
      if (!hero) return;
      var r = hero.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var p = Math.min(1, Math.max(0, -r.top / r.height));
      heroMedia.style.transform = "translate3d(0," + (p * 7).toFixed(2) + "%,0)";
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(parallax); }
    }, { passive: true });
    parallax();
  }

  /* Dial ticks — decorative instrument marks, generated once.
     Static rings/text remain in markup as the no-JS fallback. */
  var NS = "http://www.w3.org/2000/svg";
  document.querySelectorAll("svg[data-dial]").forEach(function (svg) {
    var ticks = document.createElementNS(NS, "g");
    ticks.setAttribute("class", "ring-ticks");
    ticks.setAttribute("fill", "none");
    ticks.setAttribute("stroke", "currentColor");
    for (var i = 0; i < 60; i++) {
      var a = (i * 6 * Math.PI) / 180;
      var major = i % 15 === 0;
      var r1 = major ? 44 : 45.4;
      var r2 = 48;
      var line = document.createElementNS(NS, "line");
      line.setAttribute("x1", (50 + r1 * Math.sin(a)).toFixed(2));
      line.setAttribute("y1", (50 - r1 * Math.cos(a)).toFixed(2));
      line.setAttribute("x2", (50 + r2 * Math.sin(a)).toFixed(2));
      line.setAttribute("y2", (50 - r2 * Math.cos(a)).toFixed(2));
      line.setAttribute("stroke-width", major ? "0.55" : "0.22");
      ticks.appendChild(line);
    }
    svg.insertBefore(ticks, svg.firstChild);
  });

  /* Scroll reveal — respects prefers-reduced-motion via CSS */
  var items = document.querySelectorAll(".rv");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }
})();
