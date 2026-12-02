# CX-1

A small, private, in-browser tool for manually censoring parts of images: blur, pixelate, black bars, or static.

Everything runs locally in your browser. Images are never uploaded anywhere.

## Use it

Open `index.html` in any modern browser. There's no build step and no dependencies.

To host it, turn on **GitHub Pages** for this repo (Settings → Pages → deploy from the `main` branch, root folder).

## Features

- **Open** one or many images by picking files, dragging them in, or pasting (Ctrl/Cmd+V). They go into a file queue.
- **Shapes:** rectangle, ellipse, freehand brush, and a **lasso** (`L`): click to place points for a polygon, or press and drag to trace freehand. Double-click, `Enter` or the first point closes it.
- **Rotation:** drag the round handle above a selected region, or use the Rotate field (`Shift` snaps to 15 degrees). Works on every shape, so bars can follow tilted text.
- **Cover whole image** (`W`): a toggle. While on, the entire image gets the current effect underneath everything else, your existing regions become **Keep** holes that show the original image, and new regions are Keep by default. Turning it off turns them back into what they were. The cover has no box to drag; click its row in the Regions table to change its effect or strength.
- **Sticker** (`K`): click to place a star, heart, X, any emoji, or your own image. The Emoji option has a grid of quick picks; for anything else, click the Emoji field and open your system picker (`Win` + `.` on Windows, `Ctrl` + `Cmd` + `Space` on a Mac). The wheel sets the size before placing; afterwards drag a corner to resize (proportions are kept; `Shift` frees them) or the round handle to rotate. A sticker covers only its own silhouette, so put a bar underneath when the area must be fully hidden.
- **Stamp** (`S`): the cursor carries a live preview of the region, effect included, at a set size. Click to place it; hold and drag to adjust. The wheel resizes it (`Shift` = width only, `Alt` = height only), `X` swaps width and height, right-click deletes a region.
- **Effects:**
  - **Blur**: gaussian blur with adjustable radius. The area is block-averaged first, which makes it much harder to "un-blur."
  - **Pixelate**: mosaic with adjustable block size, aligned to the image grid.
  - **Bar**: solid fill in any colour (swatches, hex field, or picker), with an optional text label such as CENSORED, sized to fit and rotated with the bar.
  - **Static**: random noise that completely replaces the area.
  - **Keep** (only while Cover whole image is on): shows the original image inside the region, cutting a hole in the cover.
- **Feather:** softens a region's edge by 0-200 px. The softness extends *outward*; the area you drew stays covered at full strength, so feathering never thins the censoring.
- **Edit after drawing:** select a region to move it, resize it from its handles, type exact X/Y/W/H, change its effect, strength or feather, reorder, duplicate, or delete it. Regions stack in order, so an effect drawn on top of a bar never reveals what's under the bar.
- **Multiple selection** (Select tool): drag on empty space to box-select, `Shift`-click (or `Ctrl`-click) to add or remove a region, `Ctrl/Cmd+A` for all. Shift-click also works on rows in the regions table. A group moves, nudges, scales (wheel), duplicates and deletes together, and effect, strength, feather and colour changes apply to every selected region.
- **Clean view:** press `H`, use the Outlines button, or click the grey area around the image to hide every outline and handle and see the result as it will export. Clicking the image brings them back.
- **Right-click menu:** on a region it offers effect, delete, duplicate, bring to front / send to back and reset rotation; on empty space it deselects, or with nothing selected shows canvas actions (select all, whole-image cover, outlines, zoom, undo, clear). Quick mode skips the menu and deletes the region under the cursor.
- **Soft brush:** the Brush tool has its own feather, on by default. The cursor shows it: the solid ring is the stroke, the dashed ring is how far the soft edge reaches. Change it with the Feather field or `{` `}` while the Brush is active; set it to 0 for a hard edge.
- **Eraser:** with the Brush tool, drag with the right button to paint the original image back over anything censored beneath the stroke.
- **Undo / redo**, kept separately for each file.
- **Zoom & pan:** Fit, 1:1, +/-, Ctrl+wheel to zoom at the cursor, hold Space and drag to pan.
- **Export** as PNG, JPEG, or WebP, or copy to the clipboard. The Export section sets a file-name pattern (`{name}`, `{n}`, `{date}`) and an optional maximum size for the longest side. Exports are re-encoded from the canvas, so EXIF and GPS metadata are removed.
- **Light and dark themes**, each with its own palette: Settings → Theme (Auto follows your system). Remembered in your browser.
- **Status bar** shows cursor position, image size, selection geometry, and history depth; every action reports what it did.

## Auto-detect

**Detect** (`D`) finds exposed body parts and adds a region over each one. Detected regions are blurred by default; the Detect section has its own effect choice, and strength, colour and feather come from the Effect section. It runs entirely in the browser; images are not uploaded.

- Categories: genitalia, anus, breasts, buttocks (on by default); chest, clothed areas, faces, feet (off by default).
- **Settings → Explicit category names** swaps those labels for pussy / dick, asshole, boobs and ass. The choice is remembered in your browser.
- **Certainty** sets how sure the detector must be (in percent) before it marks an area, **Padding** adds a margin around each one (percent of its size), and you can choose rectangle or ellipse regions and a 320 or 640 analysis size.
- Detected regions are ordinary regions (marked `a` in the table): move, resize, restyle or delete them. Running Detect again replaces the earlier detected regions and leaves hand-drawn ones alone.
- **Detect in all files** (in the Batch section) runs it across the queue.
- The Detect effect can also be **Sticker**, which puts the sticker chosen in the Effect section over each detection.
- **Blur all except faces** covers the whole image with the Detect effect and adds a Keep oval over each detected face. The ovals are ordinary regions you can move, resize or delete, and they sit beneath hand-drawn regions so they never uncover those.
- It is a first pass, not a guarantee. It misses things and makes false hits, so review every image.

Detect needs the page served over http(s) (GitHub Pages, or `python3 -m http.server` in this folder). Everything else also works by opening `index.html` directly.

It uses the [NudeNet](https://github.com/notAI-tech/NudeNet) `320n.onnx` model, bundled at `models/320n.onnx` (about 12 MB, loaded only when Detect is first used). If that file is missing, the app offers a **Load model file** button so you can pick it from disk. The engine is [onnxruntime-web](https://github.com/microsoft/onnxruntime) (MIT), vendored in `vendor/ort/`.

## Text tool

**Text** (`T`) finds the text in the image. The cursor becomes a text caret: drag across text as you would highlight it in a word processor, down to single letters and across lines, and what you highlighted is redacted with the current effect. Double-click takes a whole word. Right-click away from any text returns to the Select tool.

- **Find**: type a word or phrase to highlight every match, then **Redact matches** in this file or **In all files** across the queue.
- **Redact all text in this file** covers every word found.
- It runs in the browser (Tesseract, English), so nothing is uploaded. It can miss or misread text, especially low-contrast, stylised or tilted text, so check the result and draw over anything it missed.
- Like Detect, it needs the page served over http(s).

## Batch work

- **File queue** (left pane): `#`, name, region count, and state (`*` unsaved changes, `S` saved, `-` untouched). Click a row, or use `N` / `P`.
- **Quick mode** (`Q`): every drag draws a region and nothing is ever selected or moved by accident. Right-click a region to delete it. `Enter` goes to the next file.
- **Apply these regions to all files**: replaces the regions in every other file with a copy of the current ones, scaled proportionally when image sizes differ. Undoable per file.
- **Apply to next file and open it**, and **Carry regions into untouched files on Next**, for runs of same-layout screenshots.
- **Save all .zip**: renders every file in the queue and saves one zip (`Ctrl/Cmd+Shift+S`).

## Shortcuts

| Key | Action |
| --- | --- |
| `V` `R` `E` `B` `L` `S` `K` `T` | Select, rectangle, ellipse, brush, lasso, stamp, sticker, text |
| Wheel | Stamp size, brush size, or resize the selected region when over it (`Shift` = width, `Alt` = height); adjust any slider or number field under the cursor (`Shift` = 5x); zoom over the zoom buttons; step files over Prev/Next |
| `X` (stamp) | Swap stamp width / height |
| `1` `2` `3` `4` `5` | Blur, pixelate, bar, static, keep |
| `W` | Whole-image cover on/off |
| `Q` | Quick mode on/off |
| `D` | Auto-detect in the current file |
| `N` / `P` (or `PageDown` / `PageUp`) | Next / previous file |
| `Enter` | Close the lasso; next file (quick mode) |
| Right-click | Region menu; on empty space deselect or canvas menu; delete in quick mode; erase with the Brush tool (drag) |
| `[` `]` | Brush size |
| `{` `}` | Feather |
| `Shift` while drawing | Square / circle |
| `Alt` while drawing | Draw from centre |
| `Shift` while resizing a corner | Keep proportions |
| `Space` + drag | Pan |
| `Ctrl/Cmd` + wheel | Zoom |
| `Ctrl/Cmd` `0` / `1` | Fit / 100% |
| Arrows (`Shift` = x10) | Nudge selection |
| `Ctrl/Cmd` `D` | Duplicate selection |
| `Alt` + drag a region | Duplicate it (or the whole selection) and drag the copy |
| `Del` / `Backspace` | Delete selection |
| Drag on empty space (Select) | Box-select regions (`Shift` adds) |
| `Shift`/`Ctrl` + click | Add or remove a region from the selection |
| `Ctrl/Cmd` `A` | Select all regions |
| `Esc` | Deselect |
| `H` (or click outside the image) | Hide / show outlines |
| `Ctrl/Cmd` `Z` / `Shift Z` | Undo / redo |
| `Ctrl/Cmd` `S` / `Shift S` | Save current / save all |
| `Ctrl/Cmd` `O` | Open |
| `Ctrl/Cmd` `U` | Check for updates (desktop app) |

## A note on safety

For anything truly sensitive (passwords, ID numbers, faces you need to protect), use a **Bar** or **Static**. They destroy the pixels completely. Light blur or small pixel blocks on text can sometimes be reversed or guessed, so use strong settings when you rely on them.

## Demo image

**Settings, Open demo image** loads a built-in test photo to try the tools and Detect on: an adult anatomy reference (front view, nude) by Mikael Häggström, from Wikimedia Commons, released under CC0. It is embedded in `index.html`, so it works offline and in every version of the app.

## Desktop app

CX-1 also runs as a desktop app (Windows, macOS, Linux): the same single page in its own window, with Detect and the Text tool built in.

- **Download:** installers are on the [Releases](https://github.com/ilovemygirlsmind/cx-1/releases/latest) page. On Windows take `CX-1-Setup.exe` (installs, adds a Start menu entry) or `CX-1-Portable.exe` (single file, nothing installed).
- **Unsigned:** the builds are not code-signed, so Windows SmartScreen says "Windows protected your PC" the first time (More info, then Run anyway), and macOS needs right-click, Open.
- **Updates itself:** the app checks this repository when it starts, every half hour, and when you come back to it. A newer version downloads in the background (only the files that changed, each checked against a SHA-256). When it finds one by itself with nothing open, it switches straight away; with files open it shows a small prompt (**Update now** / **Later**). **Settings, Check for updates** looks immediately and asks first: press `Space` or `Enter` to update, `Esc` for later. The current version is shown there too.
- **What the check sends:** one request to GitHub for `version.json`. Your images never leave the machine.
- **Run from source:** `npm install`, then `npm start`.

### Releasing a change

1. Raise `APP_VERSION` in `index.html`.
2. Run `python3 tools/make_version.py` (rewrites `version.json`).
3. Commit and push to `main`. Installed apps pick it up from there; GitHub also rebuilds the installers so fresh installs start current.

A change to `desktop/` that the page depends on needs a new installer: raise `SHELL` in `desktop/main.js` and `version` in `package.json` as well. Older installs then show **Get the new installer** instead of updating in place.

## Licence

CX-1 is released under the [GNU Affero General Public License v3.0](LICENSE).

It bundles two third-party components:

- `models/320n.onnx` from [NudeNet](https://github.com/notAI-tech/NudeNet), AGPL-3.0 (see `models/NOTICE.md`).
- `vendor/ort/` from [onnxruntime-web](https://github.com/microsoft/onnxruntime), MIT (see `vendor/ort/NOTICE.md`).
- IBM Plex Mono, the interface font, embedded in `index.html`: copyright IBM Corp., SIL Open Font License 1.1 (see `vendor/fonts/IBM-Plex-Mono-OFL.txt`).
- `vendor/tesseract/` from [tesseract.js](https://github.com/naptha/tesseract.js) and its English language data, Apache-2.0 (see `vendor/tesseract/NOTICE.md`).
