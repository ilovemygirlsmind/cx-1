# censoro

A small, private, in-browser tool for manually censoring parts of images: blur, pixelate, black bars, or static.

Everything runs locally in your browser. Images are never uploaded anywhere.

## Use it

Open `index.html` in any modern browser. There's no build step and no dependencies.

To host it, turn on **GitHub Pages** for this repo (Settings → Pages → deploy from the `main` branch, root folder).

## Features

- **Open** an image by picking a file, dragging it in, or pasting it (Ctrl/Cmd+V).
- **Shapes:** rectangle, ellipse, freehand brush.
- **Effects:**
  - **Blur**: gaussian blur with adjustable radius. The area is block-averaged first, which makes it much harder to "un-blur."
  - **Pixelate**: mosaic with adjustable block size, aligned to the image grid.
  - **Bar**: solid fill (black, white, grey, orange, yellow, or any custom colour).
  - **Static**: random TV-noise that completely replaces the area.
- **Edit after drawing:** select any region to move it, resize it from its handles, change its effect or strength, duplicate it, or delete it. Regions stack in order, so an effect drawn on top of a bar never reveals what's under the bar.
- **Undo / redo** for everything.
- **Zoom & pan:** Fit, +/−, Ctrl+wheel to zoom at the cursor, hold Space and drag to pan.
- **Export** as PNG, JPEG, or WebP at full resolution, or copy the result to the clipboard. Exports are re-encoded from the canvas, so EXIF and GPS metadata are removed.

## Shortcuts

| Key | Action |
| --- | --- |
| `V` `R` `E` `B` | Select, rectangle, ellipse, brush |
| `1` `2` `3` `4` | Blur, pixelate, bar, static |
| `Shift` while drawing | Square / circle |
| `Alt` while drawing | Draw from centre |
| `Shift` while resizing a corner | Keep proportions |
| `[` `]` | Brush size |
| `Space` + drag | Pan |
| `Ctrl/Cmd` + wheel | Zoom |
| `Ctrl/Cmd` `0` / `1` | Fit / 100% |
| Arrows (`Shift` = ×10) | Nudge selection |
| `Ctrl/Cmd` `D` | Duplicate selection |
| `Del` / `Backspace` | Delete selection |
| `Esc` | Deselect |
| `Ctrl/Cmd` `Z` / `Shift Z` | Undo / redo |
| `Ctrl/Cmd` `S` | Export |
| `Ctrl/Cmd` `O` | Open |

## A note on safety

For anything truly sensitive (passwords, ID numbers, faces you need to protect), use a **Bar** or **Static**. They destroy the pixels completely. Light blur or small pixel blocks on text can sometimes be reversed or guessed, so use strong settings when you rely on them.
