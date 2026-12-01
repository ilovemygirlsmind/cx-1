# censoro

A small, private, in-browser tool for manually censoring parts of images: blur, pixelate, black bars, or static.

Everything runs locally in your browser. Images are never uploaded anywhere.

## Use it

Open `index.html` in any modern browser. There's no build step and no dependencies.

To host it, turn on **GitHub Pages** for this repo (Settings → Pages → deploy from the `main` branch, root folder).

## Features

- **Open** one or many images by picking files, dragging them in, or pasting (Ctrl/Cmd+V). They go into a file queue.
- **Shapes:** rectangle, ellipse, freehand brush.
- **Stamp** (`S`): the cursor carries a live preview of the region, effect included, at a set size. Click to place it; hold and drag to adjust. The wheel resizes it (`Shift` = width only, `Alt` = height only), `X` swaps width and height, right-click deletes a region.
- **Effects:**
  - **Blur**: gaussian blur with adjustable radius. The area is block-averaged first, which makes it much harder to "un-blur."
  - **Pixelate**: mosaic with adjustable block size, aligned to the image grid.
  - **Bar**: solid fill in any colour (swatches, hex field, or picker).
  - **Static**: random noise that completely replaces the area.
- **Feather:** softens a region's edge by 0-200 px. The softness extends *outward*; the area you drew stays covered at full strength, so feathering never thins the censoring.
- **Edit after drawing:** select a region to move it, resize it from its handles, type exact X/Y/W/H, change its effect, strength or feather, reorder, duplicate, or delete it. Regions stack in order, so an effect drawn on top of a bar never reveals what's under the bar.
- **Undo / redo**, kept separately for each file.
- **Zoom & pan:** Fit, 1:1, +/-, Ctrl+wheel to zoom at the cursor, hold Space and drag to pan.
- **Export** as PNG, JPEG, or WebP at full resolution, or copy to the clipboard. Exports are re-encoded from the canvas, so EXIF and GPS metadata are removed.
- **Status bar** shows cursor position, image size, selection geometry, and history depth; every action reports what it did.

## Batch work

- **File queue** (left pane): `#`, name, region count, and state (`*` unsaved changes, `S` saved, `-` untouched). Click a row, or use `N` / `P`.
- **Quick mode** (`Q`): every drag draws a region and nothing is ever selected or moved by accident. Right-click a region to delete it. `Enter` goes to the next file.
- **Apply these regions to all files**: replaces the regions in every other file with a copy of the current ones, scaled proportionally when image sizes differ. Undoable per file.
- **Apply to next file and open it**, and **Carry regions into untouched files on Next**, for runs of same-layout screenshots.
- **Save all .zip**: renders every file in the queue and saves one zip (`Ctrl/Cmd+Shift+S`).

## Shortcuts

| Key | Action |
| --- | --- |
| `V` `R` `E` `B` `S` | Select, rectangle, ellipse, brush, stamp |
| Wheel | Stamp size, brush size, or resize the selected region when over it (`Shift` = width, `Alt` = height); adjust any slider or number field under the cursor (`Shift` = 5x); zoom over the zoom buttons; step files over Prev/Next |
| `X` (stamp) | Swap stamp width / height |
| `1` `2` `3` `4` | Blur, pixelate, bar, static |
| `Q` | Quick mode on/off |
| `N` / `P` (or `PageDown` / `PageUp`) | Next / previous file |
| `Enter` | Next file (quick mode) |
| Right-click | Delete region (quick mode or stamp) |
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
| `Del` / `Backspace` | Delete selection |
| `Esc` | Deselect |
| `Ctrl/Cmd` `Z` / `Shift Z` | Undo / redo |
| `Ctrl/Cmd` `S` / `Shift S` | Save current / save all |
| `Ctrl/Cmd` `O` | Open |

## A note on safety

For anything truly sensitive (passwords, ID numbers, faces you need to protect), use a **Bar** or **Static**. They destroy the pixels completely. Light blur or small pixel blocks on text can sometimes be reversed or guessed, so use strong settings when you rely on them.
