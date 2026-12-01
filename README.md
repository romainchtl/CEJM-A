# CEJM & CEJMA — fiches de révision BTS SIO

Site statique (HTML + CSS + un petit fichier JS) pour réviser la **CEJM** (culture économique, juridique et managériale) et la **CEJMA** (sa version appliquée au BTS SIO).

## Fonctionnalités

- **Glossaire** en cartes, avec recherche (sans tenir compte des accents) et filtre CEJM / CEJMA.
- **Chapitre révisé** : une case par chapitre, enregistrée dans le navigateur (`localStorage`, clé `cejma-revises`) ; progression affichée sur les sommaires CEJM et CEJMA.
- **Tout déplier / Tout replier** pour chaque bloc de questions, et pour toute la page dans le menu flottant.
- **Menu flottant** en bas à droite : remonter en haut de la page.
- **Chapitre précédent / suivant** en bas de chaque chapitre (ordre défini dans `js/main.js`, tableau `SEQUENCES`).
- **Aucune ressource externe** : polices système, pas d'appel à Google Fonts ni à un CDN.
