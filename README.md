# Pan & Scan for HTML5 Videos

A lightweight Microsoft Edge extension that brings Media Player Classic–style **Pan & Scan** controls (zoom, stretch, and pan) to HTML5 web videos—including YouTube in fullscreen.

## Features
- **Independent Width & Height Scaling:** Stretch or crop pillarboxed/letterboxed videos to fit ultrawide and standard displays.
- **Uniform Zoom & Pan:** Zoom in/out and shift the video frame in 10px increments.
- **Full-Size & Compact Keyboard Support:** Works with both Numpad keys and laptop/TKL Arrow key combinations.
- **Fullscreen Compositing Fix:** Uses standalone CSS `translate`/`scale` with a minimal filter layer to prevent fullscreen video shrinking or offset glitches.
- **100% Local & Private:** Runs purely via local CSS injection. No tracking, no analytics, and no external network requests.

## Keyboard Shortcuts

### Full-Size Keyboard (Numpad)
| Action | Shortcut |
| :--- | :--- |
| Increase / Decrease Width | `Numpad 6` / `Numpad 4` |
| Increase / Decrease Height | `Numpad 8` / `Numpad 2` |
| Zoom In / Zoom Out | `Numpad 9` / `Numpad 1` |
| Pan / Move Video | `Ctrl` + `Numpad 2 / 4 / 6 / 8` |
| Reset Position Only | `Ctrl` + `Numpad 5` |
| Reset All to 100% | `Numpad 5` |

### Compact / Laptop Keyboard (No Numpad)
| Action | Shortcut |
| :--- | :--- |
| Adjust Width & Height | `Alt` + `Shift` + `Arrow Keys` |
