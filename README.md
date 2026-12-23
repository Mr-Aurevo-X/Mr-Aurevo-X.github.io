# Mr-Aurevo-X.github.io

Public catalogue of the workshop, shown as a small 3D museum: [https://mr-aurevo-x.github.io](https://mr-aurevo-x.github.io)

Static page (GitHub Pages), no build step, no library. It holds the download links and the profile, not the code of the apps.

Profile: [github.com/Mr-Aurevo-X](https://github.com/Mr-Aurevo-X)

## Files

| File | Role |
|---|---|
| `index.html` | The plain list of tools, custom builds and donation addresses. **Single source**: the museum is built from it. |
| `museum.js`, `museum.css` | The museum: hall, rooms, floor plan, search. |
| `plain.css` | Look of the plain list, shown when the museum cannot run (no JavaScript, old browser). |
| `img/icons/`, `img/shots/` | Icons (192 px) and screenshots (1400 px at most), in WebP. |

## Add a tool

Add an `<article>` under the right category in `index.html`. That is enough: the tool gets its place in the room, the floor plan, the counts and the search, with its initial as a sculpture.

To hang a picture or an icon, add the file and the matching attribute on the `<article>`:

| Attribute | Meaning |
|---|---|
| `data-shot="1"` | There is a screenshot, `img/shots/<key>.webp`. With `2`, a second one, `img/shots/<key>-2.webp`, appears in the close view. |
| `data-icon` | There is an icon, `img/icons/<key>.webp`. |
| `data-k="<key>"` | Only if the key is not the name in lower case with dashes instead of spaces (a final "Android" is ignored). |

A tool without any link is shown under a sheet, as "not public yet". A new category (`<p class="cat"><b>›</b> name/</p>`) gets a grey room; its name in both languages and its colour go in `ROOM_STYLE`, in `museum.js`.

To try it, open `index.html` in a browser.
