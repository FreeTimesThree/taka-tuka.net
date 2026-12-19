# Concept: Pirate Island (taka-tuka.net)

What is not done or not decided yet. What the website does today is described in the [README](../README.md).

## Content

- `<main>` has only the about text (for screen readers) and the treasure chest; the projects are reached through the chest.
- The repository of fest-plan is still on Codeberg (`src/treasure/projects.js`); the organisation is on GitHub (https://github.com/FreeTimesThree).

## Sound

- The sound levels in `src/sounds/sound.js` are first guesses and have to be tuned by ear.
- On an iPhone the silent switch may mute Web Audio. To be tested on a real device.
- The waves loop has a seam where the file ends. Listen to it; if it is audible, cross-fade the end into the start (ffmpeg).
- `cricket.mp3` has 192 kbps, the other files 96 kbps; re-encoding it would save about 250 KB.
- Whether the sound choice is remembered between visits is open (see Questions).
- The changes of `fin.mp3` and `splash.mp3` in `attribution.js` ("Shortened and converted to MP3.") are assumed. CC BY asks for the true ones.

## Looks

- The treasure chest is to get more detail.

## Storm

- Should the lightning do something to the island, for example shake the palm or let a coconut fall?
- Is the sea to get a little darker in the storm too? Only the sky and the clouds are.

## Usability

- The things from the chest are small (about 30 px), which makes them hard to tap on a phone.
- The easter eggs (palm and skull, sign, sun and moon, coconuts, clouds) cannot be operated with the keyboard, on purpose. Sighted keyboard users cannot open the about dialog or the date and time panel.

## Questions

- Should the settings (animation, sound) be remembered between visits? That needs `localStorage` and a line in the privacy policy.
