# Fonts on this sample page

Both typefaces are self-hosted here. The page makes no request to fonts.googleapis.com or
fonts.gstatic.com; the stylesheet that declares them is `../assets/fonts.css`.

| Family | Weights | Files | Licence |
|---|---|---|---|
| Amiri | 700 | amiri-700-arabic.woff2, amiri-700-latin.woff2 | SIL Open Font License 1.1, see OFL-Amiri.txt |
| IBM Plex Sans Arabic | 400, 500, 600 | plex-arabic-{400,500,600}-{arabic,latin}.woff2 | SIL Open Font License 1.1, see OFL-IBM-Plex.txt |

Each family ships one Arabic subset and one Latin subset per weight, declared with the same
unicode-range Google Fonts uses, so a browser only downloads the subset it needs.

The .woff2 files were downloaded from the Google Fonts CSS API on 25 December 2026 and are
served from this repository. The full licence text for each family sits next to them.
