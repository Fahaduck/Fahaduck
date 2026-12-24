# AGENTS.md — how to edit this profile repo

This repo holds the GitHub profile README (`README.md`) and the static site in `docs/` that GitHub Pages serves at `https://fahaduck.github.io/Fahaduck/`.

## Before editing

1. Read `DESIGN.md`. It lists color, type and motion tokens.
2. Run the site locally:
   ```bash
   python3 -m http.server 3000 --directory docs
   # open http://localhost:3000
   ```
3. Keep everything static. No build step, no npm install, no server code. Tools must work offline in the browser.

## Hard rules

- **No generic AI tells.** No gradient headline words, no ALL-CAPS eyebrow above every heading, no numbered markers unless the content is a sequence, no grid of identical cards for everything, no emoji in headings. See `anthropics/skills` frontend-design.
- **One accent.** Signal amber (`--amber`) is for actions, live state and key numbers. Do not add a second bright accent.
- **Motion is a response.** Hover, press and tab changes answer the user in 150–300ms. Section reveals are a single quiet fade-up. Never animate something that does not change state. Follow `emilkowalski/skills`.
- **3D degrades cleanly.** `scene.js` must keep the CSS fallback (`body.no-webgl`). Do not block first paint on Three.js. Pause the render loop when the canvas is offscreen or the tab is hidden.
- **Respect `prefers-reduced-motion`.** No loop, no smooth scroll, no reveal.
- **Tools stay private.** Every tool in the field kit runs client-side only. Never add analytics, trackers, or form posts to third parties.
- **Copy is plain.** Short sentences, active voice, numbers only when real. Call "forward deployed" work what it is: embedding with a team and shipping.
- **Estimator numbers are examples until replaced.** `ESTIMATOR_CONFIG.isExample` stays `true` (which shows the "Example rates" tag and the "not a quote" note) until Fahad supplies real rates. Change rates only inside `ESTIMATOR_CONFIG`, never in the HTML. Do not add payment terms he has not confirmed.

## Where things live

| File | Change it when |
| :-- | :-- |
| `docs/index.html` | Copy, project rows, tool markup, meta tags |
| `docs/styles.css` | Tokens, layout, new components |
| `docs/app.js` | Nav, scroll, reveals, tool logic (`ESTIMATOR_CONFIG` at the top holds every estimator price, timeline, multiplier and note; `generateTs` holds the JSON to TypeScript rules) |
| `docs/scene.js` | Terrain map, pointer and scroll response |
| `README.md` | GitHub profile content (badges, tables, links) |
| `DESIGN.md` | Token and motion rules |

## Checks before a commit

- `node --check docs/app.js` and `node --input-type=module --check < docs/scene.js`
- Open the site at 375px and 1280px widths. No horizontal scroll.
- Keyboard: Tab through nav, hero buttons, kit tabs (arrow keys switch tabs) and every tool input.
- Field kit tools with sample data: estimator totals and "Example rates" tag, JSON error and valid output, UTM invalid URL message, margin negative and positive cases.
- Deploy: commit to `main`. Pages rebuilds from `docs/`. Hard-refresh to bypass cache.

## Notes

- GitHub Actions is unavailable while the account billing lock is active. The snake workflow in `.github/workflows/snake.yml` will start working once billing is fixed; the README does not depend on it.
- The site uses three.js from jsDelivr through an import map and Lenis from jsDelivr. If either fails, the page still works.
