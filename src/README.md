# Sources de Torréo

- `app.html` : l'appli telle qu'elle tourne dans Claude (artifact « Torréo »). C'est la source unique.
- `build_site.py` : transforme `app.html` en site autonome (dossier racine du dépôt) : données en JSON, carte MapLibre, recherche d'adresse BAN, PWA. À lancer depuis n'importe où avec `python3 src/build_site.py`, après avoir incrémenté `VER`.
- `map/build_style.py` : génère `map/torreo-light.json` et `map/torreo-dark.json` (style de carte OpenFreeMap aux couleurs Torréo).
- `map/duo.py` : recoloration des tuiles raster de secours (`tiles/`).
- `cropimg.py` : recadrage des photos de cafés (pipeline photos).
- `compte.js` : compte visiteur (connexion par e-mail, synchronisation du carnet et des goûts). `COMPTES_OUVERTS` l'affiche à tous ; sinon, `torreo.fr/?comptes=1` l'active sur un appareil.
