# Final project design thinking — BANDAI Worlds of Play

A bilingual, interactive BANDAI product-experience concept for CIS161. This repository contains only the public demonstration website and its source credits.

**[Open the public website](https://15016199811s11087-afk.github.io/final-project-design-thinking/)** — no sign-in required.

## Website experiences

- Red-and-white brand storytelling and BANDAI history.
- Battle Spirits BS76-CX03 foil card: tilt, flip and rotate.
- Gundam: a detailed animated Unicorn showcase plus a separate interactive assembly study.
- Demon Slayer sticker catalogue, collection album, simulated swaps and a ten-pack reward demonstration.
- Official brand destinations and a three-mission Explorer Passport.
- English / Traditional Chinese switching.

See [Chinese demonstration guide](DEMO_GUIDE_ZH.txt) and [source credits and licences](SOURCE_CREDITS.md).

## Gundam experiences

**Transformation showcase** embeds kurojishi's [Gundam Unicorn Transform](https://sketchfab.com/3d-models/gundam-unicorn-transform-42163d32995d4aa0bdf983f035b4d3dc). Press **ACTIVATE NT-D** for its approximately nine-second transformation, or **RETURN TO UNICORN** to reverse it. The detailed model and original 8.708-second animation remain hosted by the author on Sketchfab; the author's visible branding and linked credit are retained. The model is not downloadable, and this repository does not redistribute its mesh, textures or animation. The official Sketchfab Viewer SDK 1.12.1 is used with `dnt: 1`.

**Assembly exploration** is a separate, original local geometry study in `modules/unicorn-model.js` (479 meshes; 43,828 triangles). Select its part markers or equipment tabs, separate the assembly, rotate it, and try its approximately 4.8-second staged transformation. This study is not official CAD or the same mesh as the author's showcase. Inspecting three components and completing a transformation contributes to the Explorer Passport.

The detailed showcase needs internet access to Sketchfab. If it cannot load, use the local assembly experience and readable component descriptions.

## Run locally

Serve this folder with any static HTTP server, for example `python3 -m http.server 4180`, then open `http://127.0.0.1:4180/`. No package installation or backend is required. GitHub Pages publishes the `main` branch root, with `.nojekyll` preserving the static assets.

## Concept boundaries

Independent student design, not an official BANDAI service or store. AI posters, the author-hosted showcase and the separate original assembly study are labelled. Product and character rights remain with their respective owners. The card foil effect adapts Simon Goellner's GPL-3.0 pokemon-cards-css; Three.js is MIT-licensed, and the Barlow fonts use SIL OFL.

Collection data and passport progress stay in the visitor's browser. Partners, purchase codes and reward fulfilment are demonstrations. No payment, live stock or real trading service is provided. Actual participant prototype feedback remains pending. The final English report and PowerPoint will follow the revised website design.
