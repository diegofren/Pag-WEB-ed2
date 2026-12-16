(function () {
  var bar = document.getElementById("route-bar");

  function onScroll() {
    var root = document.documentElement;
    var max = root.scrollHeight - window.innerHeight;
    var progress = max > 0 ? window.scrollY / max : 0;
    if (bar) bar.style.transform = "scaleX(" + progress + ")";
  }

  onScroll();
  document.addEventListener("scroll", onScroll, { passive: true });

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("menu");
  var word = toggle ? toggle.querySelector(".nav-word") : null;

  function setNav(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    if (word) word.textContent = open ? "Cerrar" : "Menú";
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setNav(false); });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setNav(false);
    });
    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      setNav(false);
    });
  }

  var nodes = document.querySelectorAll(".reveal");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && nodes.length && "IntersectionObserver" in window && document.documentElement.classList.contains("motion")) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
    nodes.forEach(function (node) { io.observe(node); });
  } else {
    nodes.forEach(function (node) { node.classList.add("in"); });
  }

  document.querySelectorAll(".faq-item").forEach(function (item) {
    var button = item.querySelector("button");
    var panel = item.querySelector(".faq-panel");
    if (!button || !panel) return;
    if (!button.querySelector(".chev")) {
      var chev = document.createElement("span");
      chev.className = "chev";
      chev.setAttribute("aria-hidden", "true");
      button.appendChild(chev);
    }
    button.addEventListener("click", function () {
      var open = button.getAttribute("aria-expanded") === "true";
      document.querySelectorAll(".faq-item button").forEach(function (other) {
        if (other === button) return;
        other.setAttribute("aria-expanded", "false");
        var otherPanel = other.parentElement.querySelector(".faq-panel");
        if (otherPanel) otherPanel.hidden = true;
      });
      button.setAttribute("aria-expanded", open ? "false" : "true");
      panel.hidden = open;
    });
  });

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  var form = document.getElementById("boleto-form");
  if (!form) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var data = new FormData(form);

    function put(id, value) {
      var el = document.getElementById(id);
      if (el) el.textContent = value || "—";
    }

    function formatDate(value) {
      if (!value) return "—";
      var parts = String(value).split("-");
      if (parts.length !== 3) return value;
      var date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      return new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "long", year: "numeric" }).format(date);
    }

    var asientos = Number(data.get("pasajeros"));
    put("b-nombre", data.get("nombre"));
    put("b-corredor", data.get("corredor"));
    put("b-destino", data.get("destino"));
    put("b-fecha", formatDate(data.get("fecha")));
    put("b-hora", data.get("hora"));
    put("b-pax", asientos + (asientos === 1 ? " asiento" : " asientos"));
    put("b-nota", data.get("nota") || "Sin nota");

    var code = "NA-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    put("b-code", code);

    var slip = document.getElementById("boleto");
    slip.hidden = false;
    slip.classList.add("is-live");
    slip.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    var printBtn = document.getElementById("print-boleto");
    if (printBtn) printBtn.focus();
  });

  var printBtn = document.getElementById("print-boleto");
  if (printBtn) {
    printBtn.addEventListener("click", function () { window.print(); });
  }
})();
