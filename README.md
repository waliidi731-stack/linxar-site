# LINIXAR
Static bilingual (Arabic/English) guide to Linux distributions. One page per distro, plus category filters.

## Publish on GitHub Pages
1. Edit `BASE` at the top of `build.py` to your site URL, then run `python3 build.py`.
2. Push all files to a GitHub repo.
3. Settings > Pages > Deploy from branch > main / root.

## Images
- Logos are in `images/logos/` (Simple Icons, CC0). Azure Linux has no logo, so it shows a letter tile.
- Screenshots load automatically in the visitor's browser from Wikimedia Commons (free licenses, with credit under each image). Nothing to download.
- Optional offline copies: run `python3 fetch_images.py` on a computer with internet, then `python3 build.py`. Local files in `images/<slug>/screenshot-N.*` take priority. You can also add your own files with that name.

## Add a distro
Add one line to `NEW_RAW` in `build.py` (fields are separated by `|`, English~Arabic text by `~`) and run it again.
