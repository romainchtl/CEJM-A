// CEJM·A — menu mobile, thème, glossaire, chapitres révisés, questions, navigation
(function () {
  var root = document.documentElement;

  // ---- Stockage local (peut être indisponible : navigation privée, etc.)
  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  try {
    var saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);
  } catch (e) {}

  // ---- Racine du site, déduite de l'emplacement de ce script (js/main.js)
  var script = document.currentScript;
  var siteRoot = script ? new URL("..", script.src).href : new URL("./", location.href).href;

  // Clé stable d'une page/chapitre : "CEJMA/licences.html#sam"
  function keyOf(url) {
    var u = new URL(url, location.href);
    var path = u.href.split("#")[0].split("?")[0];
    if (path.indexOf(siteRoot) === 0) path = path.slice(siteRoot.length);
    return path + (u.hash || "");
  }

  // ---- Ordre des chapitres (pour « chapitre précédent / suivant »)
  var SEQUENCES = [
    { name: "CEJM", items: [
      ["CEJM/cejm-theme-1.html#agents", "1.1.1 Les agents économiques"],
      ["CEJM/cejm-theme-1.html#marches", "1.1.2 Le fonctionnement des marchés"],
      ["CEJM/cejm-theme-1.html#contrat", "1.2 Le contrat"],
      ["CEJM/cejm-theme-1.html#environnement", "1.3 L'entreprise et son environnement"],
      ["CEJM/cejm-theme-3.html#production", "3.1 Facteurs et choix de production"],
      ["CEJM/cejm-theme-3.html#structures", "3.2.1 Les structures juridiques"],
      ["CEJM/cejm-theme-3.html#responsabilite", "3.2.2 Risques et responsabilité"],
      ["CEJM/cejm-theme-4.html#environnement-numerique", "4.1 Le numérique et l'environnement"],
      ["CEJM/cejm-theme-4.html#actifs-immateriels", "4.2.1 Les actifs immatériels"],
      ["CEJM/cejm-theme-4.html#protection-personnes", "4.2.2 La protection des personnes"],
      ["CEJM/cejm-theme-4.html#contrats-preuve", "4.2.3 Contrats informatiques et preuve"],
      ["CEJM/cejm-theme-4.html#management-numerique", "4.3 Numérique et management"],
      ["CEJM/cejm-theme-5.html#marche-travail", "5.1 Le marché du travail"],
      ["CEJM/cejm-theme-5.html#sources-contrat", "5.2.1 Sources du droit et contrat de travail"],
      ["CEJM/cejm-theme-5.html#execution", "5.2.2 L'exécution du contrat"],
      ["CEJM/cejm-theme-5.html#rupture", "5.2.3 Modification et rupture"],
      ["CEJM/cejm-theme-5.html#mutations", "5.3 Mutations, emploi et motivation"]
    ]},
    { name: "Méthodes", items: [
      ["Methodes/epreuve.html#epreuve", "L'épreuve E4 et la démarche"],
      ["Methodes/epreuve.html#pei", "Le paragraphe PEI et les consignes"],
      ["Methodes/raisonnement-juridique.html#presentation", "Raisonnement : présenter le litige"],
      ["Methodes/raisonnement-juridique.html#argumentation", "Raisonnement : majeure, mineure, conclusion"],
      ["Methodes/analyse-responsabilites.html#conditions", "Responsabilités : les conditions"],
      ["Methodes/analyse-responsabilites.html#regimes", "Responsabilités : le régime applicable"],
      ["Methodes/analyse-responsabilites.html#exoneration", "Responsabilités : l'exonération"],
      ["Methodes/notions-droit.html#normes", "Droit : les règles et leurs auteurs"],
      ["Methodes/notions-droit.html#vocabulaire", "Droit : le vocabulaire juridique"],
      ["Methodes/notions-droit.html#europe", "Droit : UE et Conseil de l'Europe"],
      ["Methodes/notions-droit.html#juridictions", "Droit : l'organisation juridictionnelle"]
    ]},
    { name: "CEJMA", items: [
      ["CEJMA/patrimoine.html#introduction", "Ch. 1 Introduction"],
      ["CEJMA/patrimoine.html#acteurs", "Ch. 2 Acteurs de l'industrie"],
      ["CEJMA/patrimoine.html#patrimoine", "Ch. 3 Patrimoine informatique"],
      ["CEJMA/patrimoine.html#itam", "Ch. 4 Gestion des actifs (ITAM)"],
      ["CEJMA/site-internet.html#domaine", "Ch. 5a Nom de domaine"],
      ["CEJMA/site-internet.html#mentions", "Ch. 5b Mentions légales"],
      ["CEJMA/site-internet.html#cgu", "Ch. 5c CGU et cookies"],
      ["CEJMA/licences.html#licences", "Ch. 6 Licences logicielles"],
      ["CEJMA/licences.html#libres", "Ch. 7 Licences libres"],
      ["CEJMA/licences.html#sam", "Ch. 8 Gestion des actifs logiciels"],
      ["CEJMA/licences.html#contrats-licence", "Ch. 9 Contrats de licence"],
      ["CEJMA/licences.html#gpl", "Ch. 10 Jurisprudence GPL"],
      ["CEJMA/licences.html#normes", "Ch. 11 Normes et standards"],
      ["CEJMA/donnees.html#dcp", "Ch. 12 DCP et RGPD"],
      ["CEJMA/donnees.html#cnil", "Ch. 13 MOOC CNIL"],
      ["CEJMA/contrats.html#prestation", "Ch. 14 Contrat de prestation"],
      ["CEJMA/contrats.html#sla", "Ch. 15 Niveau de service (SLA)"],
      ["CEJMA/identite-numerique.html#cybersecurite", "Ch. 16 Identité et cybersécurité"],
      ["CEJMA/identite-numerique.html#organisations", "Ch. 17 Identité des organisations"],
      ["CEJMA/identite-numerique.html#e-reputation", "Ch. 18 E-réputation"]
    ]}
  ];

  var REVISED_KEY = "cejma-revises";

  // Les méthodes étaient dans CEJM/cejm-methodes.html : on reprend les cases déjà cochées
  var MOVED = {
    "CEJM/cejm-methodes.html#epreuve": ["Methodes/epreuve.html#epreuve"],
    "CEJM/cejm-methodes.html#pei": ["Methodes/epreuve.html#pei"],
    "CEJM/cejm-methodes.html#raisonnement": ["Methodes/raisonnement-juridique.html#presentation", "Methodes/raisonnement-juridique.html#argumentation"],
    "CEJM/cejm-methodes.html#notions-droit": ["Methodes/notions-droit.html#normes", "Methodes/notions-droit.html#juridictions"]
  };

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text) n.textContent = text;
    return n;
  }

  document.addEventListener("DOMContentLoaded", function () {
    // ---- Menu mobile
    var toggle = document.querySelector(".menu-toggle");
    var links = document.querySelector(".nav-links");
    if (toggle && links) {
      toggle.addEventListener("click", function () {
        var open = links.classList.toggle("open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    // ---- Thème clair / sombre
    var themeBtn = document.querySelector(".theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        var current = root.getAttribute("data-theme");
        if (!current) current = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        var next = current === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        try { localStorage.setItem("theme", next); } catch (e) {}
      });
    }

    var revised = load(REVISED_KEY, {});
    var migrated = false;
    Object.keys(MOVED).forEach(function (k) {
      if (!revised[k]) return;
      MOVED[k].forEach(function (n) { revised[n] = true; });
      delete revised[k];
      migrated = true;
    });
    if (migrated) save(REVISED_KEY, revised);
    var pageKey = keyOf(location.href).split("#")[0];

    // ---- Chapitres : case « révisé » + navigation précédent / suivant
    document.querySelectorAll("article.chapter[id]").forEach(function (art) {
      var key = pageKey + "#" + art.id;
      var title = art.querySelector("h2");

      // Case « Chapitre révisé » (pas sur le bloc « À retenir »)
      if (art.id !== "conclusion" && title) {
        var label = el("label", { "class": "revise-toggle" });
        var box = el("input", { type: "checkbox", "aria-label": "Chapitre révisé : " + title.textContent.trim() });
        box.checked = !!revised[key];
        art.classList.toggle("is-revised", box.checked);
        label.appendChild(box);
        label.appendChild(el("span", {}, "Chapitre révisé"));
        box.addEventListener("change", function () {
          revised = load(REVISED_KEY, {});
          if (box.checked) revised[key] = true; else delete revised[key];
          save(REVISED_KEY, revised);
          art.classList.toggle("is-revised", box.checked);
          markToc();
        });
        title.insertAdjacentElement("afterend", label);
      }

      // Navigation entre chapitres
      SEQUENCES.forEach(function (seq) {
        var idx = -1;
        seq.items.forEach(function (it, i) { if (it[0] === key) idx = i; });
        if (idx === -1) return;
        var nav = el("nav", { "class": "chapter-nav", "aria-label": "Navigation entre chapitres" });
        var prev = seq.items[idx - 1], next = seq.items[idx + 1];
        if (prev) {
          var a = el("a", { href: siteRoot + prev[0], "class": "prev" });
          a.appendChild(el("span", {}, "← Chapitre précédent"));
          a.appendChild(document.createTextNode(prev[1]));
          nav.appendChild(a);
        } else nav.appendChild(el("span", { "class": "spacer" }));
        if (next) {
          var b = el("a", { href: siteRoot + next[0], "class": "next" });
          b.appendChild(el("span", {}, "Chapitre suivant →"));
          b.appendChild(document.createTextNode(next[1]));
          nav.appendChild(b);
        }
        art.appendChild(nav);
      });
    });

    // Coche ✓ dans les sommaires et sur les cartes qui pointent vers un chapitre révisé
    function markToc() {
      revised = load(REVISED_KEY, {});
      document.querySelectorAll('a[href*="#"]').forEach(function (a) {
        if (a.closest(".chapter-nav")) return;
        var k = keyOf(a.href);
        if (k.indexOf("#") === -1) return;
        a.classList.toggle("is-revised", !!revised[k]);
      });
      document.querySelectorAll("[data-progress]").forEach(function (box) {
        var name = box.getAttribute("data-progress");
        SEQUENCES.forEach(function (seq) {
          if (seq.name !== name) return;
          var done = seq.items.filter(function (it) { return revised[it[0]]; }).length;
          box.querySelector(".progress-text").textContent = done + " / " + seq.items.length + " chapitres révisés";
          box.querySelector(".progress-bar span").style.width = Math.round(100 * done / seq.items.length) + "%";
        });
      });
    }

    // Barre de progression sur les sommaires CEJM et CEJMA
    var hub = { "CEJM/cejm.html": "CEJM", "CEJMA/cejma.html": "CEJMA", "Methodes/methodes.html": "Méthodes" }[pageKey];
    var heroBox = document.querySelector(".hero .container");
    if (hub && heroBox) {
      var prog = el("div", { "class": "progress", "data-progress": hub });
      prog.appendChild(el("p", { "class": "progress-text" }));
      var bar = el("div", { "class": "progress-bar", role: "presentation" });
      bar.appendChild(el("span"));
      prog.appendChild(bar);
      var reset = el("button", { type: "button", "class": "progress-reset" }, "Réinitialiser");
      reset.addEventListener("click", function () {
        if (!confirm("Décocher tous les chapitres révisés de cette matière ?")) return;
        var r = load(REVISED_KEY, {});
        SEQUENCES.forEach(function (seq) {
          if (seq.name === hub) seq.items.forEach(function (it) { delete r[it[0]]; });
        });
        save(REVISED_KEY, r);
        markToc();
      });
      prog.appendChild(reset);
      heroBox.appendChild(prog);
    }
    markToc();

    // ---- Questions : « Tout déplier / Tout replier »
    var allDetails = document.querySelectorAll(".quiz details");
    function setAll(scope, open) {
      scope.querySelectorAll("details").forEach(function (d) { d.open = open; });
      refreshButtons();
    }
    function label(scope) {
      var d = scope.querySelectorAll("details");
      var allOpen = d.length && Array.prototype.every.call(d, function (x) { return x.open; });
      return allOpen ? "Tout replier" : "Tout déplier";
    }
    var quizButtons = [];
    document.querySelectorAll(".quiz").forEach(function (quiz) {
      var h = quiz.querySelector("h3");
      if (!h) return;
      var head = el("div", { "class": "quiz-head" });
      h.parentNode.insertBefore(head, h);
      head.appendChild(h);
      var btn = el("button", { type: "button", "class": "quiz-toggle" }, "Tout déplier");
      btn.addEventListener("click", function () {
        setAll(quiz, label(quiz) === "Tout déplier");
      });
      head.appendChild(btn);
      quizButtons.push([btn, quiz]);
    });

    // ---- Menu flottant : haut de page + déplier toutes les questions de la page
    var fab = el("div", { "class": "fab", "aria-label": "Actions rapides" });
    var globalBtn = null;
    if (allDetails.length) {
      globalBtn = el("button", { type: "button", "class": "fab-btn fab-wide" }, "Tout déplier");
      globalBtn.setAttribute("aria-label", "Déplier ou replier toutes les réponses de la page");
      globalBtn.addEventListener("click", function () {
        setAll(document, label(document) === "Tout déplier");
      });
      fab.appendChild(globalBtn);
    }
    var up = el("button", { type: "button", "class": "fab-btn", "aria-label": "Remonter en haut de la page" }, "↑");
    up.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    fab.appendChild(up);
    document.body.appendChild(fab);

    function refreshButtons() {
      quizButtons.forEach(function (p) { p[0].textContent = label(p[1]); });
      if (globalBtn) globalBtn.textContent = label(document);
    }
    allDetails.forEach(function (d) { d.addEventListener("toggle", refreshButtons); });

    function onScroll() { fab.classList.toggle("is-visible", window.scrollY > 400); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // ---- Glossaire : recherche + filtres
    var q = document.getElementById("gloss-q");
    var grid = document.getElementById("gloss-grid");
    if (q && grid) {
      var cards = grid.querySelectorAll(".gloss-card");
      var chips = document.querySelectorAll(".gloss-filters .chip");
      var count = document.getElementById("gloss-count");
      var empty = document.getElementById("gloss-empty");
      var filter = "all";
      var norm = function (s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); };
      var apply = function () {
        var words = norm(q.value.trim()).split(/\s+/).filter(Boolean);
        var shown = 0;
        cards.forEach(function (c) {
          var text = c.getAttribute("data-search");
          var ok = (filter === "all" || c.getAttribute("data-subject") === filter) &&
                   words.every(function (w) { return text.indexOf(w) !== -1; });
          c.hidden = !ok;
          if (ok) shown++;
        });
        count.textContent = shown + (shown > 1 ? " notions" : " notion");
        empty.hidden = shown !== 0;
      };
      q.addEventListener("input", apply);
      chips.forEach(function (chip) {
        chip.addEventListener("click", function () {
          filter = chip.getAttribute("data-filter");
          chips.forEach(function (c) {
            c.classList.toggle("is-active", c === chip);
            c.setAttribute("aria-pressed", c === chip ? "true" : "false");
          });
          apply();
        });
      });
      apply();
    }
  });
})();
