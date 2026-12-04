# Génère js/quiz-data.js à partir des fiches (définitions, questions, cas concrets).
# À relancer après chaque modification du contenu : python outils/generer-quiz.py
import re, json, sys, html as H
import os
ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = [
  ("CEJM", "t1", "Thème 1 — L'entreprise dans son environnement", "CEJM/cejm-theme-1.html"),
  ("CEJM", "t3", "Thème 3 — L'organisation de l'activité", "CEJM/cejm-theme-3.html"),
  ("CEJM", "t4", "Thème 4 — L'impact du numérique", "CEJM/cejm-theme-4.html"),
  ("CEJM", "t5", "Thème 5 — Les mutations du travail", "CEJM/cejm-theme-5.html"),
  ("CEJMA", "patri", "Patrimoine informatique", "CEJMA/patrimoine.html"),
  ("CEJMA", "site", "Réglementation d'un site web", "CEJMA/site-internet.html"),
  ("CEJMA", "lic", "Licences et normes", "CEJMA/licences.html"),
  ("CEJMA", "data", "Données personnelles", "CEJMA/donnees.html"),
  ("CEJMA", "contr", "Contrats informatiques", "CEJMA/contrats.html"),
  ("CEJMA", "id", "Identité numérique", "CEJMA/identite-numerique.html"),
  ("Méthodes", "epreuve", "L'épreuve E4 et le paragraphe PEI", "Methodes/epreuve.html"),
  ("Méthodes", "raisonnement", "Le raisonnement juridique", "Methodes/raisonnement-juridique.html"),
  ("Méthodes", "responsabilites", "L'analyse des responsabilités", "Methodes/analyse-responsabilites.html"),
  ("Méthodes", "droit", "Fiche notionnelle en droit", "Methodes/notions-droit.html"),
]

def clean(s):
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"<(?!/?(strong|em|br)\b)[^>]+>", "", s)
    return s

def text(s):
    return H.unescape(re.sub(r"<[^>]+>", "", s)).strip()

out = {"themes": [], "chapters": {}, "defs": [], "qs": [], "cas": []}
for subj, tid, label, path in PAGES:
    src = open(f"{ROOT}/{path}", encoding="utf-8").read()
    out["themes"].append({"id": tid, "subject": subj, "label": label})
    for m in re.finditer(r'<article class="chapter" id="([^"]+)">(.*?)</article>', src, re.S):
        cid, body = m.group(1), m.group(2)
        key = f"{path}#{cid}"
        h2 = re.search(r'<h2><span class="num">([^<]*)</span>(.*?)</h2>', body, re.S)
        if not h2: continue
        out["chapters"][key] = {"theme": tid, "num": h2.group(1), "title": text(h2.group(2))}
        for dt, dd in re.findall(r"<dt>(.*?)</dt><dd>(.*?)</dd>", body, re.S):
            out["defs"].append({"c": key, "t": text(dt), "d": clean(dd)})
        for q, a in re.findall(r"<details><summary>(.*?)</summary>(.*?)</details>", body, re.S):
            out["qs"].append({"c": key, "q": clean(q), "a": clean(a)})
        for cm in re.finditer(r'<div class="cas">(.*?)<div class="cas-solution">(.*?)</div>', body, re.S):
            cb, sol = cm.group(1), cm.group(2)
            title = text(re.search(r'<span class="cas-title">(.*?)</span>', cb, re.S).group(1))
            sit = re.search(r'Situation</p>\s*<p>(.*?)</p>', cb, re.S)
            qs = re.search(r'Questions</p>\s*<ol>(.*?)</ol>', cb, re.S)
            ana = re.search(r'Analyse</p>\s*<ul>(.*?)</ul>', cb, re.S)
            out["cas"].append({
                "c": key, "title": title,
                "sit": clean(sit.group(1)) if sit else "",
                "qs": [clean(x) for x in re.findall(r"<li>(.*?)</li>", qs.group(1), re.S)] if qs else [],
                "ana": [clean(x) for x in re.findall(r"<li>(.*?)</li>", ana.group(1), re.S)] if ana else [],
                "sol": clean(re.sub(r"<strong>Solution :</strong>", "", sol)),
            })

# dédoublonnage des questions identiques au sein d'une même page
seen, qs = set(), []
for q in out["qs"]:
    k = (out["chapters"][q["c"]]["theme"], text(q["q"]).lower())
    if k in seen: continue
    seen.add(k); qs.append(q)
out["qs"] = qs

js = "/* Banque de questions générée à partir des fiches du site. */\nwindow.QUIZ_BANK = " + json.dumps(out, ensure_ascii=False, indent=0) + ";\n"
open(f"{ROOT}/js/quiz-data.js", "w", encoding="utf-8", newline="\n").write(js)
print("defs", len(out["defs"]), "qs", len(out["qs"]), "cas", len(out["cas"]), "chapters", len(out["chapters"]))
