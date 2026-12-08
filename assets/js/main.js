/* SAIAST — site interactions */
(function () {
  "use strict";
  var nav = document.querySelector(".nav");
  var mbar = document.querySelector(".mbar");

  function onScroll() {
    var y = window.scrollY;
    if (nav) nav.classList.toggle("scrolled", y > 20);
    if (mbar) mbar.classList.toggle("show", y > 500);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Desktop dropdowns: open on hover, toggle on click / keyboard */
  document.querySelectorAll(".links > li.has-drop").forEach(function (li) {
    var btn = li.querySelector("button");
    var t;
    li.addEventListener("mouseenter", function () { clearTimeout(t); li.classList.add("open"); btn.setAttribute("aria-expanded", "true"); });
    li.addEventListener("mouseleave", function () { t = setTimeout(function () { li.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }, 120); });
    btn.addEventListener("click", function () {
      var open = !li.classList.contains("open");
      document.querySelectorAll(".links > li.open").forEach(function (o) { o.classList.remove("open"); });
      li.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
    });
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".has-drop")) document.querySelectorAll(".links > li.open").forEach(function (o) { o.classList.remove("open"); });
  });

  /* Mobile sheet */
  var burger = document.querySelector(".burger");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
      burger.innerHTML = open ? burger.dataset.close : burger.dataset.open;
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (nav && nav.classList.contains("open")) burger.click();
    document.querySelectorAll(".links > li.open").forEach(function (o) { o.classList.remove("open"); });
  });

  /* Lazy images: show at once if cached, otherwise fade in when loaded */
  document.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
    var done = function () { img.classList.add("is-loaded"); };
    if (img.complete && img.naturalWidth) done();
    else { img.addEventListener("load", done, { once: true }); img.addEventListener("error", done, { once: true }); }
  });

  /* Browsers without speculation rules: fetch a page as soon as its link is hovered or touched */
  if (!(HTMLScriptElement.supports && HTMLScriptElement.supports("speculationrules"))) {
    var seen = {};
    var warm = function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || a.target === "_blank" || a.origin !== location.origin || a.href === location.href || seen[a.href]) return;
      seen[a.href] = 1;
      var l = document.createElement("link"); l.rel = "prefetch"; l.href = a.href; document.head.appendChild(l);
    };
    document.addEventListener("mouseover", warm, { passive: true });
    document.addEventListener("touchstart", warm, { passive: true });
  }

  /* Fees search + filter */
  var table = document.querySelector("table.fees");
  if (table) {
    var q = document.getElementById("fee-search"), chips = document.querySelectorAll(".chip-btn"), empty = document.querySelector(".empty"), group = "all";
    var run = function () {
      var term = (q.value || "").toLowerCase().trim(), shown = 0;
      table.querySelectorAll("tbody tr").forEach(function (tr) {
        var ok = (!term || tr.textContent.toLowerCase().indexOf(term) > -1) && (group === "all" || tr.dataset.group === group);
        tr.style.display = ok ? "" : "none"; if (ok) shown++;
      });
      empty.style.display = shown ? "none" : "block";
    };
    q.addEventListener("input", run);
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        chips.forEach(function (x) { x.classList.remove("active"); x.setAttribute("aria-pressed", "false"); });
        c.classList.add("active"); c.setAttribute("aria-pressed", "true"); group = c.dataset.filter; run();
      });
    });
  }

  /* Tabs */
  document.querySelectorAll("[role=tablist]").forEach(function (list) {
    var tabs = list.querySelectorAll("[role=tab]");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute("aria-selected", String(on));
          document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
        });
      });
    });
  });

  /* Video */
  document.querySelectorAll(".film").forEach(function (f) {
    var v = f.querySelector("video"), b = f.querySelector(".play");
    b.addEventListener("click", function () { v.setAttribute("controls", ""); v.play(); f.classList.add("playing"); });
    v.addEventListener("ended", function () { f.classList.remove("playing"); });
  });

  /* Forms open the visitor's email app (no server needed).
     To receive messages directly, connect the form to a form service and remove data-mailto. */
  document.querySelectorAll("form[data-mailto]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var d = new FormData(form), lines = [];
      d.forEach(function (v, k) { if (k !== "subject") lines.push(k.charAt(0).toUpperCase() + k.slice(1) + ": " + v); });
      location.href = "mailto:" + form.dataset.mailto + "?subject=" + encodeURIComponent(d.get("subject") || "Website enquiry") + "&body=" + encodeURIComponent(lines.join("\n\n"));
      var ok = form.querySelector(".sent"); if (ok) ok.style.display = "grid";
    });
  });

  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
