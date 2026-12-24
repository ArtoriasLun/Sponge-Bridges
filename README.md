# Sponge Bridges

Official homepage for **Sponge Bridges**.

Live at: [https://spongebridges.com/](https://spongebridges.com/)

## Player feedback

Hit a problem in the game, or have something to suggest? File it here:

| | |
|---|---|
| [🐛 Report a bug](https://github.com/ArtoriasLun/Sponge-Bridges/issues/new?template=bug_report.yml) | Something broke, froze, or crashed |
| [💡 Suggest something](https://github.com/ArtoriasLun/Sponge-Bridges/issues/new?template=suggestion.yml) | A feature, a feel change, or content you'd like |
| [🌐 Text and translation](https://github.com/ArtoriasLun/Sponge-Bridges/issues/new?template=translation.yml) | Typos, awkward wording, text that overflows |
| [📋 Everything filed](https://github.com/ArtoriasLun/Sponge-Bridges/issues) | Search before you write — add to an existing thread if there is one |

Before you post: this tracker is public and anyone can read what you write.
**Keep your email, real name, and anything personal out of it.** If it's private,
use the [support form](https://spongebridges.com/support.html) instead.

## How the site is put together

Plain static HTML — no build step. Open a file, edit it, push it; GitHub Pages
deploys on its own.

| | |
|---|---|
| `index.html` · `support.html` · `404.html` | The pages |
| `js/site-config.js` | Social links and the launch switch — the one file to edit on launch day |
| `js/*-lang-*.js` | Per-page translation dictionaries, keyed by `data-i18n` |
| `js/brand-icons.js` | Social brand marks (Simple Icons, CC0) |
| `js/sparks.js` | The ember particle layer, shared by every page |
| `media.json` | The list of files in `images/gallery/`, rebuilt by GitHub Actions |

[`images/`](images/) has its own README. It lists every picture slot on the
homepage and the path each file goes to.
