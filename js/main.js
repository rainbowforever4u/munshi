/* Munshi Trading & Contracting WLL — site scripts */
(function () {
  "use strict";

  // Current year in footer
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Sticky header shadow
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile nav toggle
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Mobile dropdown toggle
  document.querySelectorAll(".has-drop > a").forEach(function (link) {
    link.addEventListener("click", function (e) {
      if (window.matchMedia("(max-width: 960px)").matches) {
        e.preventDefault();
        var parent = link.parentElement;
        parent.classList.toggle("open");
      }
    });
  });

  // Close mobile nav when clicking outside
  document.addEventListener("click", function (e) {
    if (!nav || !toggle) return;
    if (!nav.contains(e.target) && !toggle.contains(e.target)) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });

  // Reveal on scroll
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (el) { io.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add("in-view"); });
  }

  // Contact form (front-end only demo)
  var form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var success = document.getElementById("formSuccess");
      if (success) {
        success.style.display = "block";
        success.textContent = "Thank you. Your enquiry has been received — our team will contact you shortly.";
      }
      form.reset();
      if (success) success.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  // Close any open dropdown when Escape is pressed
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      document.querySelectorAll(".has-drop.open").forEach(function (li) {
        li.classList.remove("open");
      });
      if (nav) nav.classList.remove("open");
    }
  });

})();

/* ============================================================
   Hero video playlist (added by make_hero_video.py)
   Two <video> elements alternate so there is no visible pause
   between clips. The hidden one preloads the NEXT clip while the
   visible one is playing.
   ============================================================ */
(function(){
  var A = document.getElementById("heroVideoA");
  var B = document.getElementById("heroVideoB");
  if (!A || !B) return;

  var playlist = [
    "assets/Hero-Video/1.mp4",
    "assets/Hero-Video/2.mp4",
    "assets/Hero-Video/3.mp4",
    "assets/Hero-Video/4.mp4",
    "assets/Hero-Video/5.mp4",
    "assets/Hero-Video/6.mp4",
    "assets/Hero-Video/7.mp4",
    "assets/Hero-Video/8.mp4"
  ];

  var idx = 0;
  var active = A;
  var inactive = B;
  var advancing = false;

  function safePlay(v){
    var p = v.play();
    if (p && p.catch) p.catch(function(){ /* autoplay may be blocked */ });
  }

  function playFirst(){
    active.src = playlist[0];
    active.load();
    active.classList.add("is-active");
    safePlay(active);
  }

  function advance(){
    if (advancing) return;
    advancing = true;

    var nextIdx = (idx + 1) % playlist.length;
    var cur = active;
    var nxt = inactive;

    nxt.src = playlist[nextIdx];
    nxt.load();

    var onPlaying = function(){
      nxt.removeEventListener("playing", onPlaying);
      nxt.classList.add("is-active");
      cur.classList.remove("is-active");
      active = nxt;
      inactive = cur;
      idx = nextIdx;
      advancing = false;
    };
    nxt.addEventListener("playing", onPlaying);

    var p = nxt.play();
    if (p && p.catch) {
      p.catch(function(){
        nxt.removeEventListener("playing", onPlaying);
        advancing = false;
      });
    }
  }

  A.addEventListener("ended", advance);
  B.addEventListener("ended", advance);

  playFirst();

  // If the browser blocked autoplay (rare when muted), resume on first input.
  var first = active.play();
  if (first && first.catch) {
    first.catch(function(){
      var resume = function(){
        if (active && active.paused) safePlay(active);
        document.removeEventListener("click", resume);
        document.removeEventListener("touchstart", resume);
        document.removeEventListener("keydown", resume);
      };
      document.addEventListener("click", resume);
      document.addEventListener("touchstart", resume);
      document.addEventListener("keydown", resume);
    });
  }
})();
