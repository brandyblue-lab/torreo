# Sources de Torréo

- `app.html` : l'appli telle qu'elle tourne dans Claude (artifact « Torréo »). C'est la source unique.
- `build_site.py` : transforme `app.html` en site autonome (dossier racine du dépôt) : données en JSON, carte MapLibre, recherche d'adresse BAN, PWA. Les chemins `/home/claude/...` sont ceux de l'espace de travail de Claude : adapter avant de l'exécuter ailleurs.
- `map/build_style.py` : génère `map/torreo-light.json` et `map/torreo-dark.json` (style de carte OpenFreeMap aux couleurs Torréo).
- `map/duo.py` : recoloration des tuiles raster de secours (`tiles/`).
- `cropimg.py` : recadrage des photos de cafés (pipeline photos).
