# Recomp Log design system

One place to change how the app looks, and the rules that keep it consistent.

- **Tokens:** `src/css/tokens.css` — colours (light and dark), type sizes, space, corners, shadows, motion, layers. Change a value there and it changes everywhere.
- **Colour themes:** `scripts/palettes.mjs` → `src/css/palettes.css`. Each theme is one base colour; the script works out light and dark versions and checks contrast (4.5:1). Add a theme by adding one line to the list and running `node scripts/palettes.mjs`.
- **Components:** `src/css/app.css`, using only tokens for size, space and colour (a few geometry-only values, like half-height pill corners, stay as numbers).
- **Reference page:** `docs/design.html` (built by `node scripts/build.mjs`, published at https://ugxdesigns.github.io/recomp-log/design.html). Every token and component, with a light/dark switch and all 25 colours.

## Tokens

| Group | Names | Use |
|---|---|---|
| Surfaces | `--bg` `--surface` `--line` `--grid` | Page, cards, dividers, chart grid |
| Text | `--ink` `--muted` | Main text; secondary lines and icons |
| Accent | `--accent` `--accent-wash` `--on-accent` `--hero1` `--hero2` | Buttons, highlights, the Today card. Set by the colour theme, never hard-coded |
| Status | `--good` `--warn` `--bad` (+ `-wash`) | Up / hold / down, recovery. Always with a word or icon, never colour alone |
| Charts | `--s1` `--s2` | Data series |
| Type | `--display` `--body`; `--fs-2xs` 11 … `--fs-7xl` 40 | Display font for titles and big numbers; body font for the rest |
| Space | `--sp-1` 2 · `--sp-2` 4 · `--sp-3` 6 · `--sp-4` 8 · `--sp-5` 10 · `--sp-6` 12 · `--sp-7` 14 · `--sp-8` 16 · `--sp-10` 20 · `--sp-12` 24 | Gaps |
| Corners | `--r-xs` 3 · `--r-sm` 6 · `--r-md` 8 · `--r-lg` 10 · `--r-xl` 12 · `--r-2xl` 14 (cards) · `--r-3xl` 18 · `--r-pill` | |
| Elevation | `--shadow` (cards), `--shadow-lg` (floating tips) | None in dark mode |
| Motion | `--dur-fast` `--dur` `--dur-slow` `--ease-out` | Respect reduced motion |
| Layers | `--z-nav` `--z-sheet` `--z-overlay` `--z-paywall` `--z-tour` | |

## Rules

**Layout**
- Each tab answers one question. Today: what do I do now? Progress: how am I doing? Plan: what's my routine? Profile: who am I, and how is the app set up?
- A screen goes glance → trend → detail. Long lists (every exercise, every weigh-in) start folded, with a count.
- Sections inside a tab use a small uppercase heading (`.pgroup`).
- Open cards close again when you come back to the app after a while.

**Controls**
- On/off → a switch (`input.switch`).
- Two short values (kg/lb) → a small inline toggle (`.seg.sm`).
- Three or more choices → the current value and › (`.srow` + picker sheet), each choice with a line on what it does.
- Settings sit in grouped lists (`.slist`), not one card per setting.
- One primary button per card.

**Pro**
- Pro is never hidden: a locked section shows blurred with one line and See Pro (`.pro-lock`); a locked setting is a row with a PRO tag.
- Show a Pro feature next to its free version. Let people try things on (colours) before buying.
- No banners. One Pro card at the top of Profile, worded around the person's goal.

**Writing**
- Sentence case, plain words, short lines. Say what something does, not what it is called.
- Numbers with units (80 kg, 7h 30m). No "successfully", no exclamation marks except after buying.

## Changing things

- A colour, size or spacing everywhere → `tokens.css`.
- A new colour theme → `scripts/palettes.mjs`.
- A new component → build it from tokens, add it to `src/design.html`, and note its rule here.
