# Code source d'AETHERIA : Genèse Quantique

Le jeu est assemblé en un seul fichier HTML (`../index.html`) à partir de ces fichiers :

- `p0_i18n.js` traduction à l'exécution, `p1_data.js` données (artefacts, talents, expéditions…), `p2_core.js` état et calculs, `p3_systems.js` systèmes de jeu, `p4_ui.js` interface, `p5_canvas_main.js` boucle principale, canvas et mode admin.
- `body.html`, `base.css`, `extra.css` : page et styles.
- `assets/` : vidéo de fin intégrée au jeu.
- `VERSION` : numéro de version (le jeu et `../version.json` doivent le suivre).
- `i18n/` : traductions (le texte source est en français, l'anglais est généré). `t/extra.tsv` contient les nouvelles phrases `fr ¦ en ¦ es ¦ de` (placeholders `{0}`, `{1}` numérotés dans l'ordre).

## Construire le jeu
    python3 build.py        # écrit ../index.html

## Traductions (depuis le dossier i18n)
    node extract.js && python3 merge.py && python3 post.py && python3 exp_tr.py
puis relancer `python3 build.py`.

## Lanceur Windows
Voir `../lanceur/` (Go) : `GOOS=windows GOARCH=amd64 go build -ldflags "-H=windowsgui -s -w"` après avoir copié `index.html` à côté de `main.go`.
La mise à jour automatique lit `../version.json` et `../index.html` sur la branche `main`.
