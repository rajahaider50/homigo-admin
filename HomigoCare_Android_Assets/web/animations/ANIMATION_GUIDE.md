# Homigo Care - Animation asset kit

## Folders (all inside `web/`)
| Folder | What it is | Use |
|---|---|---|
| `layers/` | The logo cut into 6 stackable layers (1024x1024 + @512): roof_left, roof_right, hands_left, hands_right, heart, flame. Also `wordmark_homigo`, `wordmark_care`, `tagline_main`, `tagline_home`. | Assemble / heartbeat / parallax / loader / exit |
| `letters/` | Every letter of HOMIGO and CARE as its own PNG (full width canvas, so they stay in place when stacked). | Letter-by-letter reveal |
| `sprites/` | heart-128/48, flame-64, sparkle, plus, ring, soft dot. | Particles, confetti, success bursts, cursor trails |
| `textures/` | Soft glows (orange, aqua, teal, gold, white, 1024), noise tile, grid, dots. | Halos behind the logo, film grain, backgrounds |
| `hero/` | Dark brand backgrounds 1280/1920/2560/3840 wide, login panel, light section. | Hero / login / full-screen sections |
| `social/` | OG image 1200x630, Twitter 1200x600, square 1080. | Link previews |
| `favicons/` | 16-64 px, apple-touch 180, 192/256/384/512, maskable, .ico, site.webmanifest. | Browser tab, installable app |
| `logos/` | Horizontal, stacked, wordmark, tagline, mark at @1x @2x @3x, plus `-onDark` white-text versions. | Headers, footers, dark backgrounds |
| `animations/` | `logo-animations.ts` (GSAP logic), `logo-animations.css` (no-JS), `animation-manifest.json`, `demo.html`. | Copy into any project |

## Using the logic
```ts
import {assemble, heartbeat, flicker, parallax} from './logo-animations';
const root = document.querySelector('.hc-logo') as HTMLElement;
assemble(root); // every function returns a GSAP timeline
heartbeat(root); flicker(root); const off = parallax(root, container);
```
All layers share one 1024x1024 canvas, so stacking them with `position:absolute; inset:0` reproduces the original logo exactly.
Scroll-driven: `gsap.timeline({scrollTrigger:{trigger:el,scrub:true}})` then add `assemble(root)` steps or tween the layers yourself.
Cut-out quality note: layers were separated by colour analysis of the single flat logo, so inner shading edges are approximate; if you need pixel-perfect layers, export them from the original design file.
