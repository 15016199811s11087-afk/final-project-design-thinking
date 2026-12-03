# Final project design thinking — BANDAI Worlds of Play

A bilingual, interactive BANDAI product-experience concept for CIS161. This repository contains only the public demonstration website and its source credits.

**[Open the public website](https://15016199811s11087-afk.github.io/final-project-design-thinking/)** — no sign-in required.

## Website experiences

- Red-and-white brand storytelling and BANDAI history.
- Battle Spirits BS76-CX03 foil card: tilt, flip and rotate.
- Gundam: the supplied Unicorn photograph, image-based form switching, modest drag tilt and five visible part markers.
- Demon Slayer sticker catalogue, collection album, simulated swaps and a ten-pack reward demonstration.
- Official brand destinations and a three-mission Explorer Passport.
- English / Traditional Chinese switching.

See [Chinese demonstration guide](DEMO_GUIDE_ZH.txt) and [source credits and licences](SOURCE_CREDITS.md).

## Gundam interaction

The Gundam view opens with the exact user-supplied Destroy Mode photograph. Its original pixels and visible ©SOTSU・SUNRISE footer are preserved. A click changes to a closed-armour Unicorn Mode concept edited from that photograph with built-in ImageGen; the next click returns to the original image. A wipe and crossfade animate the image comparison.

Dragging gives the image a modest perspective tilt. This is a photo-based presentation, not a full 360-degree model, reconstructed geometry or a physical kit transformation. The AI-edited normal form is labelled and may differ in minor panel details or kit engineering.

The lower photograph has five visible part markers: head, psycho-frame, forearm armour, leg armour and beam-saber hilt. Select a marker to read its short description. Changing form once and inspecting three distinct markers contributes one discovery to the Explorer Passport.

Image provenance, hashes and the edit prompt are recorded in `assets/gundam/photo-sources.json`. Character and product rights remain with their respective owners.

## Run locally

Serve this folder with any static HTTP server, for example `python3 -m http.server 4180`, then open `http://127.0.0.1:4180/`. No package installation or backend is required. GitHub Pages publishes the `main` branch root, with `.nojekyll` preserving the static assets.

## Concept boundaries

Independent student design, not an official BANDAI service or store. AI posters and the AI-edited closed-armour photograph are labelled. Product and character rights remain with their respective owners. The card foil effect adapts Simon Goellner's GPL-3.0 pokemon-cards-css, and the Barlow fonts use SIL OFL.

Collection data and passport progress stay in the visitor's browser. Partners, purchase codes and reward fulfilment are demonstrations. No payment, live stock or real trading service is provided. Actual participant prototype feedback remains pending. The final English report and PowerPoint will follow the revised website design.
