# American Croatian Lodge website

`node build.mjs` writes the finished site to `dist/`. Facts are in `src/site.mjs`, page text in `src/pages.mjs`.

`./publish.sh` updates the preview at https://lukapranjeta101.github.io/American-Croatian-Lodge/. The preview is hidden from search engines; a plain `node build.mjs` is not.

## Photos

- `photos/original`: files from the lodge's previous website, untouched, plus the building (`exterior`), hanging flowers (`wisteria`) and gold chairs (`goldChairs`) photos
- `photos/enhanced`: 4x versions made on a Mac with Apple's super-resolution model (`photos/enhance.swift`)
- `src/img`: color-corrected files the site uses, made by `python3 photos/grade.py photos/enhanced src/img`

Each photo's brightness and color settings are at the top of `photos/grade.py`.
To replace a photo, put a large JPG with the same name in `photos/enhanced`, then run the grade and build commands.
