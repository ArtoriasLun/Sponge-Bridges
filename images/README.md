# Where images and video go

The homepage is almost all pictures. Every picture has a fixed place, and a
section whose file is missing simply does not appear — so the page is never
broken, only shorter.

**The whole workflow: put the file at the path below, push, and it shows up.**

| Path | What it is | Shape |
|---|---|---|
| `images/header.jpg` | Hero key art, behind the title | wide, at least 2400 px across |
| `images/hero/loop.mp4` | Optional: a silent loop played over the hero art | 1080p or 720p, 8–15 s, no audio, under 8 MB |
| `images/trailer/trailer.mp4` | The trailer | H.264 + AAC, 1080p, 4–6 Mbps, **under 50 MB** |
| `images/trailer/poster.jpg` | The trailer's still frame. **The trailer section only appears when this file exists.** | 1920×1080 |
| `images/features/deliver.jpg` | First tiles of the gallery, captioned "Deliver" | 1920×1080 JPG, under 600 KB |
| `images/features/fight.jpg` | … "Fight" | same |
| `images/features/drive.jpg` | … "Drive" | same |
| `images/features/hunt.jpg` | … "Hunt" | same |
| `images/gallery/*` | The screenshot wall — everything in this folder, sorted by filename | 16:9 |
| `images/play/*` | One 640×400 picture per free sample, plus `door.jpg` for the homepage link | — |
| `images/finale.jpg` · `images/finale-tall.jpg` | Closing key art (wide for desktop, tall for phones) | — |
| `images/og-card.jpg` | The card shown when the link is shared | 1200×630 |

## `images/gallery/` — the screenshot wall

Anything in here joins the wall, **sorted by filename**, so prefix files to
control the order:

```
images/gallery/01-night-fight.jpg
images/gallery/02-boss.jpg
images/gallery/03-clip.mp4
```

Images: `.jpg .jpeg .png .webp .avif .gif`.
Video: `.mp4 .webm` — plays muted and looping in its tile, marked with a ▶.

Every sixth picture is shown large, starting with the first, so put the best
ones at positions 1, 7, 13. Clicking a tile opens it full-size.

The wall is driven by `media.json`, which GitHub Actions rebuilds after each
push that touches `images/`. **You never write that file by hand.** Give it a
minute or two after pushing.

## Social links and launch state

Not images, but the other thing that changes: `js/site-config.js` holds the
social account links (an account with an empty `url` is not shown) and the
switch that turns "Early Access · Dec 25 / Wishlist" into "Out now / Get it on
Steam".

## Two things to watch

**Keep files small.** GitHub rejects any single file over 100 MB, and a visitor
on a phone pays for every megabyte. Save screenshots as JPG (quality 80–85)
rather than PNG — a 1080p PNG is 2 MB, the same picture as JPG is 300 KB.

**It only takes effect once pushed to GitHub.**
