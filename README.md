# taka-tuka website

An animated pirate island as a full-screen background, with a day-night cycle, animals showing up now and then, and a hidden pirate skull. A treasure chest on the island is the menu for my projects.

Watch it at [taka-tuka.net](https://taka-tuka.net/)

Open points and plans are in [docs/CONCEPT.md](docs/CONCEPT.md).

## Getting started

Needs Node.js (version in `.nvmrc`) and pnpm.

```sh
nvm install      # Node version from .nvmrc
pnpm install
pnpm dev         # dev server
pnpm test        # tests
pnpm lint        # style check (braces after if, for, ...); `pnpm lint --fix` repairs it
pnpm build       # production build in dist/
pnpm ship        # lint, test, build, then upload to the web server (see Deploying)
```

To see another time or date, append it to the address of the dev server: `#date=2026-12-24&time=23:00`.

## Deploying

`pnpm ship` runs `pnpm check` (lint and tests), `pnpm build` and `pnpm upload` one after the other and stops at the first one that fails. (It is not called `deploy`, because `pnpm deploy` is a command of pnpm itself.) Each step can be run on its own.

The upload (`scripts/upload.js`, SFTP with a password, using `ssh2-sftp-client`) sends `dist/` to the server. The settings are in `.env`, which is not in git: copy `.env.example` and fill it in. A missing password is asked for on the terminal. Password login is only safe with the right server, so the script prints the fingerprint of the server on the first run and asks whether it is the right one; put it into `.env` as `SFTP_FINGERPRINT` and from then on the upload stops if the server is another one.

- It uploads what is new or has another size, the HTML pages always and last, so nobody gets a page whose files are not there yet.
- `pnpm upload -- --dry` only lists what would happen (`+` uploads, `-` deletes) and changes nothing on the server.
- Files on the server that are not in `dist/` any more are deleted: the file names of the build change with their content, so old ones would pile up. This is always on (`--prune` in the `upload` script in `package.json`) and only touches the remote folder from `.env`, so nothing else may live there; the folder holds only the site. Look at a dry run first when the folder or the build changes.

## Technology

- One HTML page with inline SVG and CSS; the JavaScript lives in ES modules.
- The code is organized by feature: one folder per feature in `src/` holds its modules, tests, SVG and CSS. A small Vite plugin of our own (`vite-include.js`) puts the SVG and CSS fragments into `index.html`, so the delivered page is still one HTML file with everything inline. `index.html` keeps the order of the layers.
- No runtime dependencies. Vite is the dev server and build tool, Vitest runs the tests.
- The scene (`#pirate-island`) is fixed behind `<main>`. Empty areas of `<main>` let clicks through to the scene.
- Inside the scene only the palm tree and the rolled out skull react to input. The treasure chest, its things and the sign are operated through buttons lying on top of them.
- The scene is decorative (`aria-hidden`).
- The tab icon (`src/favicon/`) is a hand-drawn island as an SVG, plus a 180 px PNG for the iPhone home screen (`apple-touch-icon`). Both are linked in all four pages. There is no `.ico`: every current browser takes the SVG.
- IDs and classes inside the scene have the prefix `pi-`. Everything is written in English.

## The island

### Scene

From back to front:

1. Sky with a gradient: white at the horizon, bluer towards the top.
2. Sun or moon, both behind the water.
3. Sea made of 14 wave rows.
4. Island with palm tree and coconuts, between row 8 and row 9.

#### Waves

- A single wave shape, tiled as a pattern (width 318, which makes the loop seamless).
- The rows move alternately left and right.
- Depth effect: towards the front the rows get taller, and from row 8 on they also move faster across the screen.
- Rows 1 to 8 move at about the same speed, faster than perspective would suggest, because Firefox shows very slow movements as visible steps.
- A slight bobbing on top. The exception is row 9, directly in front of the island.

### Day and night

- Based on the local time in the browser, updated every minute. When the page becomes visible again after a sleeping computer or a hidden tab, the sky moves to the real time at once.
- Sun from 6 to 18 h, moon otherwise. Both travel in an arc from left to right.
- From 5:55 to 6:05 and from 17:55 to 18:05 both are in the sky: one sets on the right while the other rises on the left.
- They rise and set at the base line of the top wave row, behind the waves. Within these ten minutes one moves from fully hidden to resting on the horizon and the other the opposite way, so at 6:00 and 18:00 both are half visible.
- Soft twilight from 5 to 7 h and from 17 to 19 h.
- At night, sea and animals are darkened by 65 % towards `#031030`. The island with palm tree, sign and chest (`#pi-island`) is darkened by only 40 % (`ISLAND_STRENGTH` in `src/sky/darkness.js`): it stays much brighter than the rest. Sky and horizon have their own night colors (`data-night`). Sun and moon stay bright.
- With `#time=` or `#date=` the sky moves from the real time to the requested one when the page loads: sun, moon, darkness and moon phase. It takes the shorter way round the day and the lunar cycle, at most 3 seconds, a quarter of an hour takes half a second. Without animation it jumps straight there.
- Time and date are in the URL fragment, so changing them does not reload the page: the sky moves on from what it currently shows. Removing them leads back to the real time. The date and time dialog writes them too (see below).

### Moon

- Pale crater structure: soft dark patches (lunar maria) and small craters with a bright rim.
- Slightly smaller than the sun.
- It shows the current phase, calculated in the browser from date and time, without a library or server request. The time zone is not needed, because the phase is the same worldwide.
- An approximation with a uniform lunar cycle (29.53 days) is good enough.
- **At new moon (about a day before and after) a very faded full moon is shown**, so that the night sky is not empty. Up to two days away it cross-fades with the crescent.
- Orientation is always as seen from the northern hemisphere.
- The terminator is soft, most of all at half moon. The outer edge stays sharp.

### Animals

They appear at random intervals (the times to play with, for the seagulls and the glow too, are in `src/timing-configuration.js`):

| Element | Movement | Duration | Pause | Position |
|---|---|---|---|---|
| Fish 1 | jump in an arc | 1.6 s | 4–14 s | random |
| Fish 2 | jump in an arc | 1.9 s | 7–22 s | random |
| Shark fin 1 | surface, swim, dive | 5 s | 6–20 s | fixed |
| Shark fin 2 | surface, swim, dive | 6 s | 12–30 s | fixed |
| Shark | flat arc, only just above the waves | 3.2 s | 20–45 s | fixed |
| Seagulls (2 or 3) | fly across the sky together, flapping their wings, all in the same direction (to the right or to the left), one after the other, with a gentle up and down | 6–14 s (by window width) | 25–70 s, the first after 8–20 s | random height in the upper sky |

The shark and the front fin (shark fin 2) never appear at the same time: there are at least 10 seconds between the end of one and the start of the other.

The seagulls (`src/animals/gull.js`, drawing in `gull.svg`, which is copied for the others) fly only by day, in the sky behind the waves and the island. A flock has two or three gulls with the same speed and direction, one to two seconds later than the one before, at a slightly different height, slightly smaller and with the wings flapping out of step. They are small (about 4 % of the window width) and get dark in the evening like everything else. The next flock comes when the last gull has gone. No new appearances start in a background tab.

The shark is drawn in side view, with an open mouth and its body curved along the arc.

### Clouds

One to three clouds (`src/sky/clouds.js`, drawings in `clouds.svg`) drift across the sky from right to left, slowly: 40 to 200 seconds for the way, at different heights, sizes and speeds, some mirrored. The lower a cloud is, the closer to the horizon and the farther away: it is smaller (about half the size at the lowest) and slower. They pass in front of sun and moon and behind the seagulls. At the start one is always in the sky, the others with a good chance, each already on its way. When a cloud has gone, a new one comes after 3 to 33 seconds. At night they are dark grey, like everything else. With the animation switched off they stand still where they are. A click on a cloud darkens it for a second and it gets light again (easter egg; `CLOUDS` in `src/timing-configuration.js`): the darkness is a CSS number, `--pi-cloud-dim`, that the script animates and `brightness()` applies on top of the night colors (`src/sky/sky.css`). Clicks on the clouds also count towards a storm (`src/weather/`, easter egg): 7 to 12 clicks (a number from that range is drawn each time) within 25 seconds make the sky dark and the clouds grey, and it rains for 25 to 40 seconds before it clears up again; both take 4 seconds to fade. The rain is two layers of a pattern of drops that fall one tile and start again (`weather.svg`, `weather.css`), so no drop is drawn on its own. While it rains, a click on a cloud lets a lightning strike the top of the palm tree: the screen flashes white for a moment and a zigzag bolt with one branch runs from the sky to the palm and fades (`boltPoints` in `src/weather/weather.js`; the bolt starts under the clicked cloud and ends at the palm; if a cloud is far to the side or low at the horizon the bolt would lie flat, so then it comes from the top edge of the window instead, never from the middle of the sky). At least one second lies between two bolts. With the animation switched off there is no storm, and switching it off ends a storm. All times and strengths are in `STORM` in `src/timing-configuration.js`. The rain and the dark sky are not part of the night darkening. In the scene only what is listed there takes clicks, so the sun, the moon and the clouds are made clickable there.

## Things to click

To show that the scene is clickable, the palm tree, the sign and the chest light up three times each, 5, 20 and 40 seconds after loading (`GLOW` in `src/timing-configuration.js`), and then never again. The first click on something clickable (palm, coconuts, skull, sign, chest, things) switches the glow off at once (`src/shared/glow.js`). The glow is gold by day and orange at night (`glowColor` in `src/sky/darkness.js`, set as a CSS variable by `main.js`, styles in `src/shared/glow.css`). The things from the chest do not glow; whoever opens the chest will find out.

### Treasure chest

The treasure chest on the island is the menu of the website.

- A closed chest stands on the sand left of the palm tree.
- A click opens it: one thing per project tips over the edge, drops onto the sand and rolls to its place. Another click takes them back in.
- The things have no labels. A click on a thing opens a dialog with a short text and the links to the website and the repository.
- The things are part of the scene: the front waves run in front of them and at night they are as bright as the rest of the island.
- A dagger sticks in the open chest as decoration.

| Thing | Project |
|---|---|
| Treasure map | fest-plan |
| Orb | carb-me |
| Hourglass | Conway's Game of Life |
| Goblet | Recipes |
| Die | mindwhile |
| Scroll | Presentations (several in one dialog) |

The entries are in `src/treasure/projects.js`, the drawings in `src/treasure/things.svg`.

### Sign "Taka-Tuka" and the settings

A wooden sign nailed to the palm trunk opens the settings (`src/settings/`), a click on the sign closes them again. The settings are a slightly transparent panel at the bottom right, above the legal links, without a backdrop: the scene stays visible and usable, Escape or the × closes it. The sign is a real button, so it works with keyboard and screen reader.

| Setting | Effect |
|---|---|
| About this website | Opens a dialog about the island and the idea behind the site. Text: `about` in `src/settings/settings.js`; a blank line starts a paragraph, a single line break is kept. |
| Animation (button at the top right) | Switches waves, animals, the rolling skull, the footer links and the movement of the sky and the things from the chest off or on. It starts off if the system asks for reduced motion. |
| Sound (button at the top right) | Switches the sounds on, off by default (see Sound below). |

Animation and sound are two see-through round buttons at the top right of the page (`src/settings/toggles.html`, icons drawn by hand, so no icon license is needed). Animation shows a pause icon while things move and a play icon while they stand still; sound shows a speaker, struck through when off. They are faint when off and stronger when on.

The version of the site is kept in one place, `version` in `package.json`, and shown at the bottom of the panel. Raise it there for a release. Which part follows from the commit messages since the last release: a breaking change (`!` or `BREAKING CHANGE`) raises the major number, a `feat` the minor, a `fix` the patch; below 1.0.0 a breaking change also only raises the minor. Then tag the commit, for example `git tag v1.11.0`.

### Date and time (easter egg)

A click on the sun or the moon opens a small panel for date and time (`src/time/`), at the same place as the settings; the sign and the sun or moon close the other one. It is meant to be found, so there is no button. The steppers move the sky live, so the change can be watched:

| Control | Effect |
|---|---|
| Date `←` `→` | One day back or forward. |
| Time `←` `→` and `←` `→` | One hour, and to the previous or next quarter of an hour (:00, :15, :30, :45; after :45 the hour moves on). Hours wrap around midnight without changing the day. |
| Reset to now | Only shown while date or time are fixed. |

Date and time are written into the URL fragment, exactly like `#date=...&time=...` in the section above, so a fixed moment can be shared as a link. Nothing is stored: after a reload everything is back to its start values.

The sign is lettered in Short Stack (SIL Open Font License). The font file is part of the site, nothing is loaded from Google.

### Sound

Off by default. Nothing is loaded before the Sound switch in the settings is turned on, and the choice is not stored. The sounds are in `src/sounds/`, played with the Web Audio API (`src/sounds/sound.js`); `src/sounds/attribution.js` lists who made them and fills the licenses page.

| Sound | When |
|---|---|
| Waves (`sea`) | Always, quieter at night so that the crickets can be heard |
| Crickets (`cricket`) | Fade in as it gets dark, only loaded then |
| Seagull (`seagull`) | The first gull of a flock calls when it flies into view; only loaded by day |
| Splash (`splash`) | A fish leaves the water and comes back |
| Water whoosh (`fin`) | A shark fin appears |
| Big splash (`shark_splash`) | The shark jumps |
| Rustling (`leaf_rustle`) | A click on the palm tree, the skull rolls out or back |
| Creaking (`wood_creak`, `wood_close`) | The chest opens or closes |
| Coins (`treasure_out`, `treasure_in`) | The things fall out of the chest or back in |
| Knock (`wood_knock`) | A click on the sign, a coconut landing on the sand |
| Whistle (`grow`) | The coconuts grow back (only with the animation on) |
| Buzzing (`bee`) | The bee flies out of the third coconut (day) |
| Firework (`firework`) | The third coconut bursts at night |
| Rain (`rain`) | Fades in and out with the rain of the storm; a loop of fourteen and a half seconds, only loaded when it rains for the first time |
| Thunder (`thunder`) | A moment after each lightning |
| Tick | The arrows for date and time; made in the browser, not a file |

How loud each sound is (`LEVEL` in `sound.js`) is set by ear, because the recordings differ a lot. Short sounds change their pitch a little on every play, so they do not repeat exactly. When the tab is hidden the sound stops. A new sound needs a file in `src/sounds/`, an entry in `attribution.js` and a `LEVEL`; a test checks that all three fit together.

### Coconuts

The three coconuts on the palm are an easter egg (`src/coconuts/`). They do not glow and have no button. One click area lies over all of them, and each click takes one, from right to left:

1. The first falls onto the sand, rolls to the right and sinks in the water.
2. The second does the same.
3. The third bursts on the sand. By day a bee flies out of it and away to the right, out of the window; at night a salvo of five rockets (`src/fireworks/`) rises from the sand and bursts in the sky, as a ball, a tilted ring or a golden willow (the kinds are inspired by the "Fireworks Simulator" by Caleb Miller, https://codepen.io/MillerTime/pen/XgpNwb, which is credited on the licenses page). Every spark is an SVG path along its flight, with a bright head and a fainter tail running along it; times in `FIREWORKS` in `src/timing-configuration.js`.

The coconuts grow back together some time after the last click, slowly (4 seconds) (180 seconds, in `COCONUTS` in `src/timing-configuration.js`, where the other times are too). Until then a click on the spot does nothing, and it does not roll out the skull. With the animation switched off the coconut just disappears. Each coconut lands with a knock, the first two splash like a fish when they reach the water; the bee buzzes and the firework crackles (see Sound).

### Hidden pirate

- A skull with a hat is hidden behind the palm trunk.
- Every click or tap on the palm tree rolls it out to the right or back again.
- Once it has rolled out, a click on the skull opens https://dschopper.de/ in a new tab.

## Legal pages

- Imprint and privacy policy (German and English) and a licenses page are in `src/legal/`, linked at the bottom right of the page. The bold orange words (with a dark edge, so they stand out from the waves) float on the water one by one, without a background, and hold still under the pointer or keyboard focus. A thin line below them sways a little back and forth, like on the water; the same line grows into a pill-shaped bubble around the link under the pointer or focus and slides on from link to link (CSS anchor positioning, after the "liquid glass" menu by Kevin Powell, https://codepen.io/kevinpowell/pen/vENZzBd); where the browser cannot do that, the link just lights up.
- The licenses page is generated at build time: this website's license, everything delivered with it, and the tools used to build it. New runtime dependencies appear automatically; other third-party files are listed in `src/legal/licenses.js`.
- When the hosting changes or the page starts to collect or load anything, update the privacy policy.

## Accessibility

With `prefers-reduced-motion: reduce` the animation switch in the settings starts off, and then the waves, footer links and clouds stand still, the animals do not appear, the pirate changes position without a transition and the things from the chest appear without moving. The glow is a slow fade and stays, also with the animation switched off.

The scene is hidden from screen readers. Chest, things and sign (settings) therefore have real buttons, usable with the keyboard, with a name for screen readers.

## License

[GNU GPL, version 3 or later](LICENSE). The font Short Stack has its own license ([OFL](src/sign/OFL.txt)).
