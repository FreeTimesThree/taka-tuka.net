# taka-tuka website

Animated pirate island as full-screen background: day and night, moon phase, animals, weather, hidden pirate. The treasure chest on the island is the menu for my projects.

Live: [taka-tuka.net](https://taka-tuka.net/) · Open points: [docs/CONCEPT.md](docs/CONCEPT.md)

## Getting started

Needs Node.js (version in `.nvmrc`) and pnpm.

```sh
nvm install      # Node version from .nvmrc
pnpm install
pnpm dev         # dev server
pnpm test        # tests
pnpm lint        # style check; `pnpm lint --fix` repairs most of it
pnpm build       # production build in dist/
pnpm ship        # lint, test, build, upload (see Deploying)
```

Other time or date: append `#date=2026-12-24&time=23:00` to the dev server URL.

## Deploying

- `pnpm ship` = `pnpm check` (lint, tests) + `pnpm build` + `pnpm upload`; stops at the first failure.
- `scripts/upload.js`: SFTP with password (`ssh2-sftp-client`). Settings in `.env` (not in git; copy `.env.example`). Missing password: asked on the terminal.
- Server fingerprint: printed and asked on the first run; put it into `.env` as `SFTP_FINGERPRINT`, then a different server stops the upload.
- Uploads new or resized files; HTML pages always, and last.
- Deletes files on the server that are not in `dist/` (`--prune` in the `upload` script; build file names change with content). The remote folder must hold only the site.
- `pnpm upload -- --dry`: lists `+` uploads and `-` deletes, changes nothing.

## Technology

- One HTML page, inline SVG and CSS, ES modules. No runtime dependencies. Vite builds, Vitest tests.
- Organized by feature: `src/<feature>/` holds modules, tests, SVG, CSS.
- `vite-include.js`: puts SVG/CSS fragments (`<!-- include: sky/sun.svg -->`) into `index.html`, which keeps the order of the layers.
- `src/main.js` wires the features. `src/timing-configuration.js`: all times and strengths.
- Scene `#pirate-island`: fixed behind `<main>`, `aria-hidden`, takes no clicks except where listed in the CSS (`pointer-events`).
- IDs and classes in the scene start with `pi-`. SVG colors have six digits (night darkening). Everything in English except imprint/privacy.
- Version only in `package.json`. Release: raise it by the commits since the last one (`feat` minor, `fix` patch, breaking major; below 1.0 breaking is minor), then `git tag v<version>`. Shown in the about dialog.
- Favicon: `src/favicon/` SVG plus 180 px PNG (`apple-touch-icon`), no `.ico`.

## Scene

Back to front: sky gradient, sun or moon (behind the water), clouds, 14 wave rows, island (between rows 8 and 9).

### Waves

- One wave shape as pattern
- Front rows are taller; from row 8 they are faster.
- Slight bobbing, except row 9.

### Day and night

- Browser time, updated every minute
- Sun 6–18 h, moon 18 - 6 h
- 5:55–6:05 and 17:55–18:05: both in the sky
- Twilight 5–7 h and 17–19 h.
- Night: sea and animals 65 % towards `#031030`; island 40 % (`ISLAND_STRENGTH` in `src/sky/darkness.js`); sky/horizon own night colors (`data-night`); sun and moon stay bright.
- `#time=`/`#date=`: the sky moves there on load via the shorter way round day and lunar cycle (max. 3 s; 15 min take 0.5 s); no animation: jumps. Changing them does not reload; removing them returns to real time.

### Moon

- Shows the real phase, calculated in the browser (uniform 29.53-day cycle, time zone irrelevant), northern hemisphere view.
- Pale craters and maria; a little smaller than the sun; soft terminator, sharp edge.
- Around new moon (±1 day) a very faded full moon is shown

### Animals

Random intervals; times in `src/timing-configuration.js`.

| Element | Movement | Duration | Pause | Position |
|---|---|---|---|---|
| Fish 1 | jump in an arc | 1.6 s | 4–14 s | random |
| Fish 2 | jump in an arc | 1.9 s | 7–22 s | random |
| Shark fin 1 | surface, swim, dive | 5 s | 6–20 s | fixed |
| Shark fin 2 | surface, swim, dive | 6 s | 12–30 s | fixed |
| Shark | flat arc just above the waves | 3.2 s | 20–45 s | fixed |
| Seagulls (2–3) | fly across the sky together, same direction, staggered | 6–14 s | 25–70 s (first 8–20 s) | random height |

- Shark and front fin (fin 2) never overlap: at least 10 s between them.
- Gulls (`src/animals/gull.js`): by day only, behind waves and island; 1–2 s apart, slightly smaller, wings out of step; next flock after the last gull; none start in a hidden tab.

### Clouds

- `src/sky/clouds.js`: 1–3 clouds drift right to left (40–200 s), different height/size/speed, some mirrored; lower = smaller and slower.
- In front of sun and moon, behind gulls. One cloud at the start, a new one 3–33 s after one has gone. Dark grey at night. Still with animation off.

## Clickable

Clickable things are highlighted via a glow to show the user some parts to click. The first click on something clickable switches the glow off for good (`src/shared/glow.js`).

### Visible

| What | Click | Details |
|---|---|---|
| Treasure chest | opens/closes | One thing per project falls out and rolls to its place (see Projects). Click on a thing: dialog with text and links. |
| Animation button (top right) | switches animation | Waves, animals, weather, clouds, skull, footer links, things. Starts off with `prefers-reduced-motion`. |
| Sound button (top right) | switches sound | Off by default (see Sound). |
| Footer links | navigate | Imprint, Privacy, Licenses. |

- Palm, sign and chest glow three times (5, 20, 40 s after load; `GLOW`), gold by day, orange at night (`glowColor`, `src/shared/glow.css`). The things do not glow.
- Footer links (`src/legal/links.css`): bold orange words float on the water; a line below sways and becomes a bubble around the hovered/focused link (CSS anchor positioning, after the "liquid glass" menu by Kevin Powell, https://codepen.io/kevinpowell/pen/vENZzBd); without it the link lights up.
- Source code and FreeTimesThree links: only for screen readers, seen as a pill at the bottom left when tabbed to (`.sr-links`, `src/legal/links.html`); the about dialog shows them.
- Toggle buttons: `src/settings/toggles.html`, hand-drawn icons, faint when off.

### Projects

Entries: `src/treasure/projects.js`; drawings: `src/treasure/things.svg`.

| Thing | Project | Website | Repository |
|---|---|---|---|
| Treasure map | fest-plan | [fest-plan.eu](https://fest-plan.eu) | [github](https://github.com/FreeTimesThree/festival-planner) |
| Orb | carb-me | [carb-me.de](https://carb-me.de) | [github](https://github.com/dominikschopper/carb-me) |
| Hourglass | Game of Life | [site](https://dominikschopper.github.io/conways-gol/) | [github](https://github.com/dominikschopper/conways-gol) |
| Goblet | Recipes | [site](https://dominikschopper.github.io/recipes/) | [github](https://github.com/dominikschopper/recipes) |
| Die | mindwhile | [site](https://dominikschopper.github.io/mindwhile/) | [github](https://github.com/dominikschopper/mindwhile) |
| Scroll | Presentations: Networking | [slides](https://dominikschopper.github.io/pres-networking/#/) | [github](https://github.com/dominikschopper/pres-networking) |
| Scroll | Presentations: Secure Development Basics | [slides](https://dominikschopper.github.io/pres_websecurity-basics/) | [github](https://github.com/dominikschopper/pres_websecurity-basics) |

### Easter eggs

No buttons, no keyboard access (the content is on the page for screen readers).

| What | Click | Details |
|---|---|---|
| Palm | skull rolls out/back | Skull with hat behind the trunk. Rolled out, a click opens https://dschopper.de/. |
| Sign | about dialog | Text about the island, source code and FreeTimesThree links, version. |
| Sun / moon | date and time dialog | See below. |
| Coconuts | take one, right to left | See below. |
| Clouds | darken for 1 s; 7–12 clicks: storm | See below. |

#### Sign (about)

- Click area `#pi-sign-hit` over the sign (`src/sign/`); the dialog is modal, centered, closes with ×, Escape or a click beside it.
- Text is written once, as HTML in `src/about/about.html` (read out in `<main>` for screen readers); the dialog shows a copy plus the footer's source links and the version.
- Sign lettering: Short Stack (OFL, served by us).

#### Date and time

- Small panel bottom right, no backdrop (`src/time/`); the sky follows live. Sign and sun/moon close each other.
- Date ←/→: one day. Hour ←/→: one hour (wraps without changing the day). Minutes ←/→: quarter hours, after :45 the hour moves on.
- Reset icon: only while date/time are fixed.
- Written to the URL fragment (`#date=…&time=…`), shareable; nothing stored.

#### Coconuts

- `src/coconuts/`: one click area over all three; each click takes one, right to left.
- 1 and 2: fall on the sand, roll right, sink in the water. 3: bursts on the sand.
- Burst by day: a bee flies out of the window to the right. At night: a firework.
- Regrow after the last click (`COCONUTS.regrow`), 4 s growth; clicks do nothing meanwhile. Animation off: the nut just disappears.
- Firework (`src/fireworks/`): 5 rockets from the sand, burst as ball, tilted ring or golden willow. Each spark is an SVG path along its flight; a bright head and a fainter tail run along it. Kinds inspired by the "Fireworks Simulator" by Caleb Miller (https://codepen.io/MillerTime/pen/XgpNwb; credited on the licenses page). Times in `FIREWORKS`.

#### Clouds and storm

- A click darkens the cloud for 1 s (`CLOUDS`): CSS number `--pi-cloud-dim` plus `brightness()` on top of the night colors (`src/sky/sky.css`).
- 7–12 clicks (drawn each time) within 25 s start a storm (`src/weather/`): sky and clouds darken, rain for 25–40 s, 4 s fade in and out. Values in `STORM`.
- Rain: two layers of a drop pattern falling one tile and repeating (`weather.svg`, `weather.css`). Not part of the night darkening.
- Click on a cloud while it rains: lightning to the palm top. White flash, zigzag bolt with a branch (`boltPoints`), at least 1 s apart. The bolt starts under the clicked cloud if that is steep enough, else at the top edge of the window.
- Animation off: no storm; switching off ends one.
- Sound: rain loop and thunder.

## Sound

- Off by default; nothing is loaded before the switch is on; choice not stored.
- `src/sounds/` (Web Audio, `sound.js`). Sources and licenses: `attribution.js`, which fills the licenses page.
- Levels (`LEVEL`) set by ear. Short sounds vary in pitch. Hidden tab: stops.
- New sound: file + `attribution.js` entry + `LEVEL`; a test checks all three.

| Sound | When |
|---|---|
| Waves (`sea`) | always, quieter at night |
| Crickets (`cricket`) | fade in at dusk, loaded then |
| Seagull (`seagull`) | first gull of a flock; loaded by day |
| Splash (`splash`) | fish jumps |
| Whoosh (`fin`) | shark fin appears |
| Big splash (`shark_splash`) | shark jumps |
| Rustling (`leaf_rustle`) | palm click, skull rolls |
| Creaking (`wood_creak`, `wood_close`) | chest opens/closes |
| Coins (`treasure_out`, `treasure_in`) | things fall out/in |
| Knock (`wood_knock`) | sign click, coconut lands |
| Whistle (`grow`) | coconuts regrow |
| Buzzing (`bee`) | bee flies out (day) |
| Firework (`firework`) | third coconut at night |
| Rain (`rain`) | storm; 14.5 s loop, loaded at the first storm |
| Thunder (`thunder`) | after each lightning |
| Tick | date/time arrows; generated, no file |

## Legal pages

- `src/legal/`: imprint and privacy (German and English, keep in step), licenses page.
- Licenses page is generated at build: site license, delivered files, build tools. Other third-party files: `src/legal/licenses.js`.
- Hosting change or new data collection: update the privacy policy.

## Accessibility

- Landmarks: `header` (h1, intro sentence, button group "Display and sound"), `main` (about text, nav "Projects"), `footer` (nav "Legal", plus two links to the source code and FreeTimesThree). Skip link to the chest. Test in `src/index.test.js`.
- The scene is `aria-hidden`; chest and things have real buttons. Easter eggs (sign, sun/moon, palm, coconuts, clouds) are mouse/touch only; their content is on the page as text.
- `prefers-reduced-motion`: animation switch starts off. Waves, footer links, clouds, weather stand still; no animals; pirate jumps; things appear without moving. The glow stays (slow fade).

## License

[GNU GPL 3 or later](LICENSE). Font Short Stack: [OFL](src/sign/OFL.txt).
