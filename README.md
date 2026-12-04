# CEJM & CEJMA — fiches de révision BTS SIO

Site statique (HTML + CSS + un petit fichier JS) pour réviser la **CEJM** (culture économique, juridique et managériale) et la **CEJMA** (sa version appliquée au BTS SIO).

## Fonctionnalités

- **Méthodes** : rubrique à part (dossier `Methodes/`) avec l'épreuve E4 et le paragraphe PEI, le raisonnement juridique, l'analyse des responsabilités et la fiche notionnelle en droit. L'ancienne adresse `CEJM/cejm-methodes.html` redirige vers la rubrique.
- **Quiz** : séries de 10, 15 ou 20 questions tirées au hasard dans les thèmes choisis (définitions, questions de cours, cas concrets), en QCM ou en réponse ouverte. Les questions viennent des fiches : après une modification, lancer `python outils/generer-quiz.py` pour régénérer `js/quiz-data.js`.
- **Glossaire** en cartes, avec recherche (sans tenir compte des accents) et filtre CEJM / CEJMA / Méthodes.
- **Chapitre révisé** : une case par chapitre, enregistrée dans le navigateur (`localStorage`, clé `cejma-revises`) ; progression affichée sur les sommaires CEJM et CEJMA.
- **Tout déplier / Tout replier** pour chaque bloc de questions, et pour toute la page dans le menu flottant.
- **Menu flottant** en bas à droite : remonter en haut de la page.
- **Chapitre précédent / suivant** en bas de chaque chapitre (ordre défini dans `js/main.js`, tableau `SEQUENCES`).
- **Aucune ressource externe** : polices système, pas d'appel à Google Fonts ni à un CDN.
