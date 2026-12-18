# Concept: Pirate Island (taka-tuka.net)

What is not done or not decided yet. What the website does today is described in the [README](../README.md).

## Content

- `<main>` is empty; the projects are reached through the treasure chest.
- The organisation freetimesthree (https://codeberg.org/freetimesthree) and why it was founded no longer have a place on the page.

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

- Next step: while it rains, a click on a cloud lets a lightning strike the island (a zigzag line, a flash, perhaps coconuts fall).
- The rain and thunder have no sound yet. Two CC0 sounds are needed.
- Is the sea to get a little darker in the storm too? Only the sky and the clouds are.

## Usability

- The things from the chest are small (about 30 px), which makes them hard to tap on a phone.
- The palm tree and the skull cannot be operated with the keyboard.

## Questions

- Should the settings (animation, sound) be remembered between visits? That needs `localStorage` and a line in the privacy policy.
