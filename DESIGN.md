# DESIGN.md — Fahad Rehmani profile site

A field-station look for a forward deployed engineer: ink-navy base, one signal amber, warm bone text, and a live wireframe terrain map as the single loud element. Everything else stays quiet.

Design rules draw from these reference repos:

- `anthropics/skills` (frontend-design): commit to one aesthetic direction, avoid template tells (ALL-CAPS eyebrows, numbered badges everywhere, identical rounded cards, gradient headline words), and spend boldness in one place.
- `VoltAgent/awesome-design-md`: keep every token named and documented so the next editor does not guess.
- `emilkowalski/skills`: motion answers user actions (hover, tab, copy) and stays fast; one orchestrated load moment, then silence.
- `nextlevelbuilder/ui-ux-pro-max-skill` and `pbakaus/impeccable`: contrast, spacing scale and hierarchy get checked before shipping.
- `pmndrs/react-three-fiber`, `pmndrs/drei`, `theatre-js/theatre`, `cesartevisual/threejs-skills`: 3D scene reacts to pointer and scroll, with a static fallback.
- `darkroomengineering/lenis`, `magicuidesign/magicui`, `DavidHDev/canvas-ui`, `8bsite/design-studio-website-template`: inertia scroll, marquee strip, spotlight hovers and an AGENTS.md for AI edits.

## Color tokens

| Token | Value | Use |
| :-- | :-- | :-- |
| `--ink` | `#070d14` | Page base |
| `--ink-2` | `#050a10` | Ticker and deep wells |
| `--panel` / `--panel-2` | `#0c1620` / `#101f2c` | Kit frame, raised surfaces |
| `--bone` | `#ece5d5` | Primary text (warm, not pure white) |
| `--muted` | `#9eacb8` | Body copy |
| `--dim` | `#6b7885` | Meta, captions, mono labels |
| `--amber` | `#f6a723` | Signal color: CTAs, live dots, one headline phrase, numbers |
| `--amber-ink` | `#1a1204` | Text on amber |
| `--teal` | `#63c7c0` | Faint back terrain layer only |
| `--ok` / `--bad` | `#54d38a` / `#f2776b` | Status and negative results |

Rules: amber is the only hot color and covers less than 10% of any screen. Never put amber text on amber-tinted panels at low contrast. Hairlines are `rgba(236, 229, 213, 0.13)`.

## Type

| Role | Family | Notes |
| :-- | :-- | :-- |
| Display | Bricolage Grotesque (700) | Tight tracking (`-0.03em` to `-0.04em`), line-height near 1.0. Headlines carry the personality. |
| Body | Instrument Sans (400/500/600) | 17px base, 1.6 line-height, 44–54ch measure. |
| Data | IBM Plex Mono (400/500) | Real data only: tool outputs, tags, status line, captions. Not decorative labels. |

## Layout and hierarchy

- Max width `1200px`, 24px gutters, section rhythm `clamp(76px, 10vw, 130px)`.
- Hero: asymmetric split, copy left, 3D terrain right. One load sequence staggers status → headline → lead → CTAs → terrain → proof strip.
- Deployments are editorial rows with hover reveal, not a grid of cards. Only the field kit is a framed panel, because it is a real workbench.
- Numbers (`01`–`04`) appear only where the content is a sequence: the four-step process.
- Radius hierarchy: pills for chips, 7–9px for buttons and controls, 14–16px for panels. No single radius on everything.

## Motion rules

- Hover and press feedback: 150–300ms, `cubic-bezier(0.2, 0.7, 0.2, 1)`.
- Reveal blocks: one fade-up of 16px per block, 600ms, once.
- 3D terrain: pointer parallax with smoothing, scroll raises the camera, capped at DPR 2, paused offscreen or hidden.
- Smooth scroll: Lenis when the CDN loads it, native scroll otherwise.
- `prefers-reduced-motion: reduce` removes all animation, shows static terrain, and skips smooth scroll.

## Files

| File | Job |
| :-- | :-- |
| `docs/index.html` | Structure and copy |
| `docs/styles.css` | Tokens, layout, motion |
| `docs/app.js` | Nav, smooth scroll, reveals, four field kit tools |
| `docs/scene.js` | Three.js terrain map plus WebGL fallback |

## Accessibility floor

- Visible `:focus-visible` ring in amber on every control.
- Tabs use `role="tablist"`, `aria-selected`, `tabindex` roving and arrow-key support.
- Tool results use `aria-live="polite"`; JSON errors use `role="alert"`.
- Every input has a visible label. Color is never the only signal for a negative margin (the profit number and class change too).
