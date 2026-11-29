# CEJM & CEJMA — fiches de révision BTS SIO

Site statique (HTML + CSS + un petit fichier JS) pour réviser la **CEJM** (culture économique, juridique et managériale) et la **CEJMA** (sa version appliquée au BTS SIO).

## Structure

```
Site-CEJM-CEJMA/
├── index.html                 Accueil : CEJM vs CEJMA, accès rapide
├── glossaire.html             Sigles et notions clés
├── CEJM/
│   ├── cejm.html              Les 6 thèmes de la CEJM + méthode
│   ├── cejm-theme-1.html      Thème 1 : l'entreprise dans son environnement
│   ├── cejm-theme-3.html      Thème 3 : l'organisation de l'activité
│   ├── cejm-theme-4.html      Thème 4 : l'impact du numérique
│   ├── cejm-theme-5.html      Thème 5 : les mutations du travail
│   └── cejm-methodes.html     Méthodes de l'épreuve E4
├── CEJMA/
│   ├── cejma.html             Sommaire des 18 chapitres
│   ├── patrimoine.html        Ch. 1 à 4  : acteurs, patrimoine, ITAM
│   ├── site-internet.html     Ch. 5      : nom de domaine, mentions légales, CGU, cookies
│   ├── licences.html          Ch. 6 à 11 : licences, libre, SAM, contrats, GPL, normes
│   ├── donnees.html           Ch. 12-13  : DCP, RGPD, CNIL
│   ├── contrats.html          Ch. 14-15  : contrat de prestation, SLA
│   └── identite-numerique.html Ch. 16-18 : cybersécurité, identité, e-réputation
├── css/style.css              Styles (thème clair / sombre automatique)
└── js/main.js                 Menu mobile + bouton de thème
```

`index.html` doit rester à la racine : c'est la page que GitHub Pages affiche en premier. Les pages des sous-dossiers chargent le style avec `../css/style.css`.

## Déployer sur GitHub Pages

1. Crée un dépôt sur GitHub (par exemple `cejma`).
2. Envoie le **contenu** du dossier `Site-CEJM-CEJMA` à la racine du dépôt :
   ```bash
   cd Site-CEJM-CEJMA
   git init
   git add .
   git commit -m "Site de révision CEJM / CEJMA"
   git branch -M main
   git remote add origin https://github.com/<ton-pseudo>/cejma.git
   git push -u origin main
   ```
3. Sur GitHub : **Settings → Pages → Build and deployment**, source **Deploy from a branch**, branche `main`, dossier `/ (root)`.
4. Après une minute, le site est en ligne à `https://<ton-pseudo>.github.io/cejma/`.

## Modifier le contenu

Chaque chapitre est un bloc `<article class="chapter" id="...">`. Les encadrés disponibles :

- `<div class="callout">` : à retenir (orange)
- `<div class="callout def">` : définition (vert)
- `<div class="callout law">` : règle de droit (bleu)
- `<div class="notions">` : bloc « Définitions et notions importantes » (liste `<dl>`)
- `<div class="cas">` : cas concret (situation, exemple, questions, analyse, solution)
- `<details><summary>Question</summary><p>Réponse</p></details>` : question de révision
