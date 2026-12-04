/* ==========================================================
   Quiz : séries aléatoires de 10, 15 ou 20 questions
   Données : window.QUIZ_BANK (js/quiz-data.js)
   ========================================================== */
(function () {
  "use strict";
  var B = window.QUIZ_BANK;
  var setup = document.getElementById("qz-setup");
  var run = document.getElementById("qz-run");
  if (!B || !setup || !run) return;

  var STORE = "cejma-quiz-settings";
  var LETTERS = ["A", "B", "C", "D"];
  var themeById = {};
  B.themes.forEach(function (t) { themeById[t.id] = t; });

  /* ---------- Outils ---------- */
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function plain(html) { var d = document.createElement("div"); d.innerHTML = html; return d.textContent; }
  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function themeOf(item) { return B.chapters[item.c].theme; }
  function chapterLink(key) {
    var ch = B.chapters[key];
    var a = el("a", "qz-chap");
    a.href = key;
    a.textContent = "Revoir le chapitre " + ch.num + " — " + ch.title + " →";
    return a;
  }
  function load() { try { return JSON.parse(localStorage.getItem(STORE)) || null; } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(STORE, JSON.stringify(v)); } catch (e) {} }

  /* ---------- Choix des thèmes ---------- */
  var themesBox = document.getElementById("qz-themes");
  var SUBJECT_CLASS = { "CEJM": "cejm", "CEJMA": "cejma", "Méthodes": "methodes" };
  Object.keys(SUBJECT_CLASS).forEach(function (subj) {
    var group = el("div", "qz-subject qz-" + SUBJECT_CLASS[subj]);
    var head = el("div", "qz-subject-head");
    head.appendChild(el("span", "gloss-tag tag-" + SUBJECT_CLASS[subj], subj));
    var all = el("button", "qz-link", "Tout cocher");
    all.type = "button";
    head.appendChild(all);
    group.appendChild(head);
    var boxes = [];
    B.themes.filter(function (t) { return t.subject === subj; }).forEach(function (t) {
      var lab = el("label", "qz-check");
      var cb = document.createElement("input");
      cb.type = "checkbox"; cb.name = "theme"; cb.value = t.id;
      lab.appendChild(cb);
      lab.appendChild(document.createTextNode(" " + t.label));
      group.appendChild(lab);
      boxes.push(cb);
    });
    all.addEventListener("click", function () {
      var on = !boxes.every(function (b) { return b.checked; });
      boxes.forEach(function (b) { b.checked = on; });
      refresh();
    });
    themesBox.appendChild(group);
  });

  function settings() {
    var f = new FormData(setup);
    return {
      themes: f.getAll("theme"),
      kinds: f.getAll("kind"),
      format: f.get("format") || "mix",
      count: parseInt(f.get("count") || "10", 10)
    };
  }

  function applySettings(s) {
    if (!s) return;
    setup.querySelectorAll("input").forEach(function (i) {
      if (i.name === "theme") i.checked = (s.themes || []).indexOf(i.value) !== -1;
      else if (i.name === "kind" && s.kinds) i.checked = s.kinds.indexOf(i.value) !== -1;
      else if (i.name === "format") i.checked = i.value === s.format;
      else if (i.name === "count") i.checked = i.value === String(s.count);
    });
  }

  /* ---------- Réserve de questions ---------- */
  function pools(s) {
    var inTheme = function (it) { return s.themes.indexOf(themeOf(it)) !== -1; };
    var p = {};
    if (s.kinds.indexOf("def") !== -1) p.def = B.defs.filter(inTheme);
    if (s.kinds.indexOf("notion") !== -1 && s.format !== "qcm") p.notion = B.qs.filter(inTheme);
    if (s.kinds.indexOf("cas") !== -1) p.cas = B.cas.filter(inTheme);
    return p;
  }

  var available = document.getElementById("qz-available");
  var goBtn = document.getElementById("qz-go");
  function refresh() {
    var s = settings();
    var p = pools(s), n = 0;
    Object.keys(p).forEach(function (k) { n += p[k].length; });
    if (!s.themes.length) {
      available.textContent = "Coche au moins un thème.";
    } else if (!s.kinds.length) {
      available.textContent = "Coche au moins un type de questions.";
    } else if (!n) {
      available.textContent = "Aucune question disponible avec ces réglages.";
    } else {
      available.textContent = n + " questions possibles avec ces réglages" +
        (n < s.count ? " : la série en comptera " + n + "." : ".");
    }
    goBtn.disabled = !n;
  }
  setup.addEventListener("change", refresh);

  /* ---------- Fabrication des questions ---------- */
  function distractors(item, field, n) {
    // d'abord le même thème, puis la même matière, puis tout
    var subj = themeById[themeOf(item)].subject;
    var seen = {}; seen[norm(plain(item[field]))] = 1;
    var out = [];
    var tiers = [
      shuffle(B.defs.filter(function (d) { return themeOf(d) === themeOf(item); })),
      shuffle(B.defs.filter(function (d) { return themeById[themeOf(d)].subject === subj; })),
      shuffle(B.defs)
    ];
    for (var t = 0; t < tiers.length && out.length < n; t++) {
      for (var i = 0; i < tiers[t].length && out.length < n; i++) {
        var k = norm(plain(tiers[t][i][field]));
        if (seen[k]) continue;
        seen[k] = 1; out.push(tiers[t][i][field]);
      }
    }
    return out;
  }

  function makeQcm(prompt, good, bad, isHtml, explain, key, kind) {
    var opts = shuffle([{ v: good, ok: true }].concat(bad.map(function (b) { return { v: b, ok: false }; })));
    return { type: "qcm", kind: kind, prompt: prompt, options: opts, html: isHtml, explain: explain, c: key };
  }

  function label(q, text) { q.label = text; return q; }
  function short(t) { return t.length > 140 ? t.slice(0, 137).replace(/\s+\S*$/, "") + "…" : t; }

  function fromDef(d, format) {
    var term = d.t, explain = "<strong>" + term + "</strong> : " + d.d;
    // la définition ne doit pas trahir la notion dans le QCM inversé
    var hides = norm(plain(d.d)).indexOf(norm(term.split(/[ /(]/)[0])) === -1;
    var variants = format === "open" ? ["open"] : format === "qcm" ? ["def", "def"] : ["def", "def", "open"];
    if (format !== "open" && hides) variants.push("term", "term");
    var v = pick(variants);
    if (v === "open") {
      return { type: "open", kind: "def", prompt: "Donne la définition de « " + term + " ».", label: "Définition de « " + term + " »", answer: d.d, c: d.c };
    }
    if (v === "term") {
      return label(makeQcm("À quelle notion correspond cette définition ?<blockquote>" + d.d + "</blockquote>",
        term, distractors(d, "t", 3), false, explain, d.c, "def"), "Quelle notion correspond à : « " + short(plain(d.d)) + " »");
    }
    return label(makeQcm("Que désigne « " + term + " » ?", d.d, distractors(d, "d", 3), true, explain, d.c, "def"), "Que désigne « " + term + " » ?");
  }

  function fromNotion(q) {
    return { type: "open", kind: "notion", prompt: q.q, label: plain(q.q), answer: q.a, c: q.c };
  }

  function fromCas(cs, format) {
    var head = "<p class=\"qz-case-title\">Cas : " + cs.title + "</p><p class=\"qz-case\">" + cs.sit + "</p>";
    var solution = "<ul>" + cs.ana.map(function (a) { return "<li>" + a + "</li>"; }).join("") + "</ul><p>" + cs.sol + "</p>";
    var asQcm = format === "qcm" || (format === "mix" && Math.random() < .5);
    if (asQcm) {
      var ch = B.chapters[cs.c];
      var good = ch.num + " — " + ch.title;
      var subj = themeById[ch.theme].subject;
      var others = shuffle(Object.keys(B.chapters).filter(function (k) {
        return k !== cs.c && themeById[B.chapters[k].theme].subject === subj;
      })).slice(0, 3).map(function (k) { return B.chapters[k].num + " — " + B.chapters[k].title; });
      return label(makeQcm(head + "<p>Quel chapitre cette situation illustre-t-elle ?</p>", good, others, false,
        "<p>Ce cas illustre le chapitre <strong>" + good + "</strong>.</p>" + solution, cs.c, "cas"),
        "Cas « " + cs.title + " » : quel chapitre illustre-t-il ?");
    }
    var ask = pick(cs.qs);
    return { type: "open", kind: "cas", prompt: head + "<p><strong>" + ask + "</strong></p>", label: "Cas « " + cs.title + " » : " + plain(ask), answer: solution, c: cs.c };
  }

  function buildSeries(s) {
    var p = pools(s), order = shuffle(Object.keys(p)), lists = {}, out = [];
    order.forEach(function (k) { lists[k] = shuffle(p[k]); });
    // tour à tour dans chaque catégorie pour équilibrer définitions, cours et cas
    while (out.length < s.count) {
      var added = false;
      for (var i = 0; i < order.length && out.length < s.count; i++) {
        var it = lists[order[i]].pop();
        if (!it) continue;
        added = true;
        out.push(order[i] === "def" ? fromDef(it, s.format) : order[i] === "cas" ? fromCas(it, s.format) : fromNotion(it));
      }
      if (!added) break;
    }
    return shuffle(out);
  }

  /* ---------- Déroulement ---------- */
  var state;
  var KIND = { def: "Définition", notion: "Question de cours", cas: "Cas concret" };

  function start() {
    var s = settings();
    save(s);
    state = { s: s, qs: buildSeries(s), i: 0, results: [] };
    if (!state.qs.length) return;
    setup.hidden = true;
    run.hidden = false;
    show();
  }

  function header() {
    var h = el("div", "qz-progress");
    var q = state.qs[state.i];
    var good = state.results.filter(Boolean).length;
    h.appendChild(el("p", "qz-progress-text",
      "Question " + (state.i + 1) + " / " + state.qs.length +
      "<span class=\"qz-score\">Score : " + good + "</span>" +
      "<span class=\"qz-meta\">" + KIND[q.kind] + " · " + themeById[B.chapters[q.c].theme].label + "</span>"));
    var bar = el("div", "progress-bar");
    var fill = el("span");
    fill.style.width = (state.i / state.qs.length * 100) + "%";
    bar.appendChild(fill);
    h.appendChild(bar);
    return h;
  }

  function nextButton() {
    var b = el("button", "qz-btn qz-primary", state.i + 1 < state.qs.length ? "Question suivante →" : "Voir mon résultat");
    b.type = "button";
    b.addEventListener("click", function () {
      state.i++;
      if (state.i < state.qs.length) show(); else results();
    });
    return b;
  }

  function show() {
    var q = state.qs[state.i];
    run.innerHTML = "";
    run.appendChild(header());
    var card = el("div", "qz-card");
    var title = el("h2", "qz-question");
    title.tabIndex = -1;
    title.innerHTML = q.prompt;
    card.appendChild(title);
    var feedback = el("div", "qz-feedback");
    feedback.setAttribute("aria-live", "polite");

    if (q.type === "qcm") {
      var list = el("div", "qz-answers");
      q.options.forEach(function (o, idx) {
        var b = el("button", "qz-answer");
        b.type = "button";
        var letter = el("span", "qz-letter", LETTERS[idx]);
        var txt = el("span", "qz-answer-text");
        if (q.html) txt.innerHTML = o.v; else txt.textContent = o.v;
        b.appendChild(letter); b.appendChild(txt);
        b.addEventListener("click", function () {
          list.querySelectorAll("button").forEach(function (x, j) {
            x.disabled = true;
            if (q.options[j].ok) x.classList.add("is-good");
          });
          if (!o.ok) b.classList.add("is-bad");
          state.results[state.i] = o.ok;
          feedback.appendChild(el("p", "qz-verdict " + (o.ok ? "ok" : "ko"), o.ok ? "Bonne réponse !" : "Raté : la bonne réponse est en vert."));
          feedback.appendChild(el("div", "qz-explain", q.explain));
          feedback.appendChild(chapterLink(q.c));
          feedback.appendChild(nextButton());
          run.replaceChild(header(), run.firstChild);
          feedback.querySelector(".qz-primary").focus();
        });
        list.appendChild(b);
      });
      card.appendChild(list);
    } else {
      var lab = el("label", "qz-open-label", "Ta réponse (pour toi, elle n'est pas corrigée automatiquement)");
      var ta = document.createElement("textarea");
      ta.className = "qz-open"; ta.rows = 4;
      lab.appendChild(ta);
      card.appendChild(lab);
      var reveal = el("button", "qz-btn qz-primary", "Voir la réponse");
      reveal.type = "button";
      reveal.addEventListener("click", function () {
        reveal.remove();
        ta.readOnly = true;
        feedback.appendChild(el("p", "qz-verdict", "Réponse attendue"));
        feedback.appendChild(el("div", "qz-explain", q.answer));
        feedback.appendChild(chapterLink(q.c));
        var ask = el("div", "qz-self");
        ask.appendChild(el("p", null, "Compare avec ta réponse. Tu avais bon ?"));
        [["J'avais bon ✓", true, "ok"], ["À revoir ✗", false, "ko"]].forEach(function (r) {
          var b = el("button", "qz-btn qz-self-" + r[2], r[0]);
          b.type = "button";
          b.addEventListener("click", function () {
            state.results[state.i] = r[1];
            ask.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
            b.classList.add("is-picked");
            run.replaceChild(header(), run.firstChild);
            var n = nextButton();
            feedback.appendChild(n);
            n.focus();
          });
          ask.appendChild(b);
        });
        feedback.appendChild(ask);
        ask.querySelector("button").focus();
      });
      card.appendChild(reveal);
    }
    card.appendChild(feedback);
    run.appendChild(card);
    title.focus({ preventScroll: true });
    run.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function results() {
    var total = state.qs.length, good = state.results.filter(Boolean).length;
    var pct = Math.round(good / total * 100);
    var msg = pct >= 90 ? "Excellent, tu maîtrises ces thèmes !" :
              pct >= 70 ? "Très bien, encore quelques points à consolider." :
              pct >= 50 ? "C'est la moyenne : revois les chapitres ci-dessous." :
                          "Il faut retravailler ces thèmes : commence par les chapitres ci-dessous.";
    run.innerHTML = "";
    var card = el("div", "qz-card qz-result");
    var h = el("h2", "qz-question", "Résultat : " + good + " / " + total + " <span>(" + pct + " %)</span>");
    h.tabIndex = -1;
    card.appendChild(h);
    var bar = el("div", "progress-bar"), fill = el("span");
    fill.style.width = pct + "%";
    bar.appendChild(fill);
    card.appendChild(bar);
    card.appendChild(el("p", "qz-msg", msg));

    var wrong = state.qs.filter(function (q, i) { return !state.results[i]; });
    if (wrong.length) {
      card.appendChild(el("h3", null, "À revoir (" + wrong.length + ")"));
      var ul = el("ul", "qz-review");
      wrong.forEach(function (q) {
        var li = el("li");
        var t = el("div", "qz-review-q");
        t.textContent = q.label;
        li.appendChild(t);
        var d = el("details");
        d.appendChild(el("summary", null, "Voir la réponse"));
        d.appendChild(el("div", "qz-explain", q.type === "qcm" ? q.explain : q.answer));
        li.appendChild(d);
        li.appendChild(chapterLink(q.c));
        ul.appendChild(li);
      });
      card.appendChild(ul);
    }

    var actions = el("div", "qz-actions");
    var again = el("button", "qz-btn qz-primary", "Nouvelle série, mêmes réglages");
    again.type = "button";
    again.addEventListener("click", start);
    var change = el("button", "qz-btn", "Changer les réglages");
    change.type = "button";
    change.addEventListener("click", function () {
      run.hidden = true; run.innerHTML = "";
      setup.hidden = false;
      setup.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    actions.appendChild(again); actions.appendChild(change);
    card.appendChild(actions);
    run.appendChild(card);
    h.focus({ preventScroll: true });
    run.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  setup.addEventListener("submit", function (e) { e.preventDefault(); start(); });

  // reprend les derniers réglages, sinon tous les thèmes sont cochés
  var saved = load();
  if (saved) applySettings(saved);
  else setup.querySelectorAll('input[name="theme"]').forEach(function (i) { i.checked = true; });
  refresh();
})();
