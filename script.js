/* Campeonato de Beach Tennis — interações da página
   - links de inscrição sempre em nova aba
   - menu mobile e rolagem suave entre seções
   - contagem regressiva, revelação ao rolar e barra fixa no celular
   - logos: mostra o nome se o arquivo da imagem ainda não estiver em assets/ */
(function () {
  "use strict";

  var FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSflQEV3h59g1y7P6sRtp0ox2OfcG4oFK4557drqNfS1isgl5A/viewform?usp=publish-editor";
  var EVENT_DATE = new Date("2026-12-18T18:00:00-03:00"); // horário de Fortaleza
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.add("js");

  /* ---------- Botões de inscrição ---------- */
  document.querySelectorAll(".js-inscricao").forEach(function (a) {
    a.href = FORM_URL;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  });

  /* ---------- Logos ---------- */
  document.querySelectorAll(".logo img").forEach(function (img) {
    var box = img.closest(".logo");
    function fail() { box.classList.add("missing"); }
    if (img.complete && img.naturalWidth === 0) fail();
    img.addEventListener("error", fail);
  });

  /* ---------- Menu mobile ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var menu = document.getElementById("menu");

  function setMenu(open) {
    if (!menuBtn || !menu) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    menu.classList.toggle("open", open);
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (menu.classList.contains("open") && !e.target.closest(".top")) setMenu(false);
    });
  }

  /* ---------- Rolagem suave para âncoras internas ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      try { history.replaceState(null, "", id); } catch (err) { /* sem history */ }
    });
  });

  /* ---------- Barra fixa: aparece depois do hero, some na seção de inscrição ---------- */
  var sticky = document.getElementById("sticky-cta");
  var heroBtn = document.querySelector(".hero .js-inscricao");
  var insc = document.getElementById("inscricoes");
  var ticking = false;

  function visible(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0;
  }

  function onScroll() {
    ticking = false;
    if (!sticky || !heroBtn) return;
    var passed = heroBtn.getBoundingClientRect().bottom < 0;
    sticky.classList.toggle("show", passed && !visible(insc));
  }

  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- Revelação ao rolar ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Contagem regressiva ---------- */
  var cd = document.getElementById("countdown");
  var timer = null;

  function pad(n) { return n < 10 ? "0" + n : String(n); }

  function tick() {
    var diff = EVENT_DATE.getTime() - Date.now();
    var s = Math.max(0, Math.floor(diff / 1000));
    var values = {
      d: Math.floor(s / 86400),
      h: Math.floor((s % 86400) / 3600),
      m: Math.floor((s % 3600) / 60),
      s: s % 60
    };
    Object.keys(values).forEach(function (k) {
      var el = cd.querySelector('[data-cd="' + k + '"]');
      if (el) el.textContent = pad(values[k]);
    });
    if (diff <= 0) {
      cd.querySelector(".placar-label").textContent = "É hoje!";
      if (timer) clearInterval(timer);
    }
  }

  if (cd) {
    tick();
    timer = setInterval(tick, 1000);
  }
})();
