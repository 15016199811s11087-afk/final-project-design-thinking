# Final project design thinking — BANDAI Worlds of Play

A bilingual, interactive BANDAI product-experience concept for CIS161. This repository contains only the public demonstration website and its source credits.

**[Open the public website](https://15016199811s11087-afk.github.io/final-project-design-thinking/)** — no sign-in required.

## Website experiences

- Red-and-white brand storytelling and BANDAI history.
- Battle Spirits BS76-CX03 foil card: tilt, flip and rotate.
- Gundam: an original Unicorn model with drag rotation and one-click transformation, followed by a simple labelled parts model.
- Demon Slayer sticker catalogue, collection album, simulated swaps and a ten-pack reward demonstration.
- Official brand destinations and a three-mission Explorer Passport.
- English / Traditional Chinese switching.

See [Chinese demonstration guide](DEMO_GUIDE_ZH.txt) and [source credits and licences](SOURCE_CREDITS.md).

## Gundam interaction

The original RX-0-inspired model appears directly in the page. Drag to rotate it; click the model or its transformation button to change from Unicorn Mode to Destroy Mode. Click again to restore Unicorn Mode. The approximately 3.2-second transition moves the armour, face cover and split V-fin while revealing the red psycho-frame.

The main display is unarmed so the white chest armour, ruby psycho-frame, diagonal armour openings and splayed stance remain visible. A second, equipped view below labels five parts: the head, psycho-frame, Beam Magnum, shield and backpack. Select a marker to read a short description. Inspecting three parts and completing a transformation contributes to the Explorer Passport.

`createUnicornModel({equipment=true})` in `modules/unicorn-model.js` builds the geometry and generated surface materials locally. `modules/unicorn-stage.js` renders the model with the bundled Three.js library. This is an original student interaction model based on the Unicorn character design; it is not official BANDAI CAD or a kit assembly guide.

## Run locally

Serve this folder with any static HTTP server, for example `python3 -m http.server 4180`, then open `http://127.0.0.1:4180/`. No package installation or backend is required. GitHub Pages publishes the `main` branch root, with `.nojekyll` preserving the static assets.

## Concept boundaries

Independent student design, not an official BANDAI service or store. AI posters and the original student 3D model are labelled. Product and character rights remain with their respective owners. The card foil effect adapts Simon Goellner's GPL-3.0 pokemon-cards-css; Three.js is MIT-licensed, and the Barlow fonts use SIL OFL.

Collection data and passport progress stay in the visitor's browser. Partners, purchase codes and reward fulfilment are demonstrations. No payment, live stock or real trading service is provided. Actual participant prototype feedback remains pending. The final English report and PowerPoint will follow the revised website design.
