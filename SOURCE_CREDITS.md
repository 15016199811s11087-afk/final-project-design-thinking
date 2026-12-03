# BANDAI — Worlds of Play: source credits

Prepared for the CIS161 Design Thinking final-project prototype, updated 4 December 2026. This is an independent student concept, not an official BANDAI website, store, partnership or promotion. Character and product rights remain with their respective owners.

## BANDAI identity and history

The original red-and-white BANDAI logo is reproduced in its original colours and proportions. Source: [BANDAI official logo](https://www.bandai.co.jp/images/renew/common/logo_bandai.png). The red-and-white site direction follows the user's design brief; no numerical colour-survey findings are asserted.

The homepage timeline draws on [BANDAI corporate history](https://www.bandai.co.jp/company/history/) and [BANDAI SPIRITS history](https://www.bandaispirits.co.jp/e/about/history/). These identify the July 1950 founding, Rhythm Ball as the first original product in September 1950, B26 as the first original metallic toy in April 1951, the start of plastic-model manufacture in 1969, Gunpla in 1980 and the current logo in 1983.

The historical Rhythm Ball image is an official BANDAI SPIRITS asset, stored at `assets/history/rhythm-ball.png`: [original historical image](https://www.bandaispirits.co.jp/about/history/img/img_history_01.png). It is historical product evidence, unlike the AI concept posters below.

## Battle Spirits: supplied card and official packaging

The featured BS76-CX03 image was supplied by the user as `codex-clipboard-4c5c60e1-87aa-4ea4-94a7-c89ca5996ae5.png`. The original PNG is retained unchanged at `assets/bs76-cx03-user.png`; the static audit verifies its recorded SHA-256. CSS clips the outer side gutters for display while retaining the printed card face. The complete original remains available in the card-reader dialog. The card's artwork, printed text and symbols have not been regenerated with AI. Rights: BANDAI / BNP, as credited on the card.

The identity **BS76-CX03 — 光虫の旗手ファラ** is checked against the [official BS76 card list](https://www.battlespirits.com/cardlist/index.php?prodid=62298&search=true). The supplied variant carries the printed SECRET label. The site's reverse design is an explicitly labelled experience concept, not an official Battle Spirits card back.

The booster packaging is an official product photograph from the [BS76 product page](https://www.battlespirits.com/product/booster/booster-76.php), stored at `assets/holo/bs76-booster.png`: [original packaging asset](https://www.battlespirits.com/renewal/images/product/booster/bs76/img_item01.png). Detailed card provenance is recorded in `assets/holo/SOURCES.json`.

## Holographic code and textures

The scoped foil CSS and the `glitter.png`, `geometric.png` and `grain.webp` textures adapt [Simon Goellner / @simeydotme's pokemon-cards-css](https://github.com/simeydotme/pokemon-cards-css). The upstream is GPL-3.0; its licence is retained at `licenses/pokemon-cards-css-LICENSE.txt` and available in the [upstream licence](https://github.com/simeydotme/pokemon-cards-css/blob/main/LICENSE). No Pokémon card artwork, official back or Pokémon logo is included.

The user's [Douyin reference](https://v.douyin.com/JopEEc4ryCQ/) resolved to [video 7697880325866687779](https://www.douyin.com/video/7697880325866687779). A sign-in gate prevented viewing the video. The site follows the user's description of a glowing, rotating card; it is not claimed to reproduce unseen video frames or use the video's code or media.

## Gundam: supplied photograph and image-based comparison

The default Destroy Mode image at `assets/gundam/unicorn-destroy-original.png` is the exact user-supplied file `codex-clipboard-e56910c2-383a-4dfe-98c4-1c56056a84cb.png`. It is preserved byte-for-byte, with its visible **©SOTSU・SUNRISE** footer. Its SHA-256 is `8947b567afb0e637f7786e8e479311255530b49b4b8c1b2980a730abd525b6cf`. The supplied file's photographer or original publication has not been independently verified, so it is credited as a user-supplied photograph rather than an official product asset.

The closed Unicorn Mode image at `assets/gundam/unicorn-normal-photo-concept.png` is an **AI-edited concept derived from that photograph with built-in ImageGen on 4 December 2026**. The edit closes the white armour over the ruby psycho-frame, changes the gold V-fin to a white single horn and closes the face cover while keeping the source pose, framing, black background and copyright footer. Its SHA-256 is `75caa9d1e6ed00ea548dbb6afed2bb50919217612e6ba8eca889fe9c3bbb24bf`. Minor panel details, decals or exact kit engineering may differ. The normal form is labelled as AI-edited artwork.

The interaction uses an image wipe and crossfade between these two pictures. A modest drag tilt changes the photo plane's angle. It does not provide a full 360-degree view, hidden-side reconstruction, articulated 3D geometry or physical armour movement. The lower supplied photograph has five markers for visible areas: head, psycho-frame, forearm armour, leg armour and beam-saber hilt. One user-initiated form change plus three distinct marker selections earns the Gundam Passport discovery once.

The public provenance record, asset dimensions, hashes and complete edit prompt are in `assets/gundam/photo-sources.json`. Character and mechanical-design rights remain with **BANDAI / SOTSU / SUNRISE**. The [official Gundam RX-0 entry](https://gget.ggame.jp/en/titles/detail.php?t=i3gcv8kx) supplies machine context. The image comparison is a student presentation concept, not official BANDAI CAD or a kit assembly guide.

The user's [COREPLAYER / Douyin reference](https://v.douyin.com/JAxG3DsUatc/) explained the desired one-click change and restoration. The link previously resolved to Douyin video 7390664008740769033 but returned a server error during review. Its video, model and code are not included.

## Gundam: actual merchandise photography

These three product photographs come from BANDAI SPIRITS and are distinct from the AI poster series. Rights: BANDAI SPIRITS / SOTSU・SUNRISE. The site links to official product information and does not assert local prices, stock or sales availability.

| Local file | Official product page | Original photograph |
|---|---|---|
| `assets/gundam/rg-unicorn.jpg` | [RG Unicorn](https://www.bandaispirits.co.jp/products/search/detail.php?grp_id=5325&prd_id=4549660167419000) | [Asset](https://bandai-a.akamaihd.net/bc/img/model/b/1000117156_1.jpg) |
| `assets/gundam/mgex-unicorn.jpg` | [MGEX Unicorn](https://www.bandaispirits.co.jp/products/search/detail.php?grp_id=5325&prd_id=4573102602770000) | [Asset](https://bandai-a.akamaihd.net/bc/img/model/b/1000150001_1.jpg) |
| `assets/gundam/rg-rx78.jpg` | [RG RX-78-2](https://www.bandaispirits.co.jp/products/search/detail.php?grp_id=5325&prd_id=4573102671554000) | [Asset](https://bandai-a.akamaihd.net/bc/img/model/b/1000215609_1.jpg) |

The source records are retained in `assets/gundam/sources.json` and `CREDITS.txt`.

## AI hero and collector posters

`gundam-hero.webp`, `poster-unicorn.webp`, `poster-rx78.webp` and `poster-sazabi.webp` are original **AI concept images generated with the built-in ImageGen tool**. They are AI concept imagery, separate from the supplied photograph and its labelled closed-armour edit. The user's Gunpla screenshot supplied style and composition references only; its social profile, phone interface and existing poster text were not reproduced.

The exact prompts, reference roles and generation mode are preserved at `design-assets/AI_POSTER_PROMPTS.json`. Poster captions and the hero identify the imagery as AI concept art. The earlier personalised Longki guide and scenes inside the wafer chapter are also AI concept illustrations; further provenance is in `presentation-assets/SOURCE_CREDITS.txt`.

## Sticker wafer chapter

The integrated chapter concerns [BANDAI Candy's Demon Slayer sticker wafers Series 16](https://www.bandai.co.jp/candy/products/2026/4570117934162000.html), with [the official product catalogue](https://www.bandai.co.jp/catalog/item.php?jan_cd=4570117934162000) as additional product context. Character rights: ©吾峠呼世晴／集英社・アニプレックス・ufotable.

Its catalogue has 39 identifiers and 35 verified official sample images. The unavailable images for 16-19, 16-32, 16-33 and 16-34 remain labelled pending; missing official art is not fabricated with AI. Identifier mappings were cross-checked with [ToySanta](https://shop.toysanta.jp/?pid=194360314) and [Fullahead](https://fullahead-shokugan.com/shopbrand/kimetu-dsw16). These retailer sources are not presented as an official BANDAI numbered checklist.

The ten-pack stamp reward is a student-proposed campaign demonstration. No current BANDAI offer, purchase authentication, real voucher value or fulfilment is claimed. Pack stamps, symbolic task points and the portal's explorer badge are separate systems. All swap partners and transactions are simulated; browser records are local.

## Local typography

Barlow and Barlow Condensed are bundled as local WOFF2 assets in `assets/fonts/`; no runtime Google Fonts request is required. The exact discovered stylesheet and all 30 source asset URLs are recorded in `assets/fonts/SOURCES.json`.

Both families use the **SIL Open Font License 1.1**. Licences are preserved as `barlow-OFL.txt` and `barlowcondensed-OFL.txt`, sourced from [Barlow OFL](https://raw.githubusercontent.com/google/fonts/main/ofl/barlow/OFL.txt) and [Barlow Condensed OFL](https://raw.githubusercontent.com/google/fonts/main/ofl/barlowcondensed/OFL.txt). Chinese text uses the visitor's available Chinese system font.

## Website references and research boundary

The user's [Lando Norris website reference](https://landonorris.com/) informed the full-screen composition, oversized typography and scrolling narrative. No Lando portrait, video, logo or page code is reused. The final page is a curated directory of verified official destinations, including the user's requested [BANDAI CARDS portal](https://sec.carddass.com/en/); it is not described as an exhaustive list of every BANDAI site.

Earlier public Facebook observations informed the wafer idea and are documented separately. Neither those observations nor implementation checks are participant usability tests. Direct prototype feedback and resulting design iteration remain to be collected; no participant counts or survey results are invented here.
