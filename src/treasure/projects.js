// The entries of the treasure chest menu. `thing` names the drawing in things.svg.
// `place` is where the thing comes to rest on the sand: [x, y, tilt] in island units.

const github = (name) => `https://github.com/dominikschopper/${name}`;
const pages = (name) => `https://dominikschopper.github.io/${name}/`;

export const projects = [
  { 
    name: 'fest-plan', 
    thing: 'map', place: [82, 424, -14],
    text: 'Software to plan and manage helpers on events like festivals or conferences. Still work in progress',
    links: [
      ['Website', 'https://fest-plan.eu'], 
      ['Repository', 'https://codeberg.org/freetimesthree/festival-planner']
    ] 
  },
  { 
    name: 'carb-me', 
    thing: 'orb', 
    place: [262, 424, 10],
    text: 'A free web app (PWA) for looking up carbs (und calories) of foods. Works offline, no registration, everything stays on your device. Uses a food database of the german agricultural ministry. Currently only in German.',
    links: [
      ['Website/App', 'https://carb-me.de'], 
      ['Repository', github('carb-me')]
    ] 
  },
  { 
    name: 'Game of Life',
    thing: 'hourglass', 
    place: [320, 414, -8],
    text: "Conway's Game of Life with TypeScript and Vue 3: configurable board, different rule sets and a pattern library.",
    links: [
      ['Website', pages('conways-gol')], 
      ['Repository', github('conways-gol')],
      ['What is Conways Game of Life', "https://en.wikipedia.org/wiki/Conway's_Game_of_Life"]
    ] 
  },
  { 
    name: 'Recipes', 
    thing: 'goblet', 
    place: [378, 426, 14],
    text: 'My personal collection of recipes to cook and bake, with search and filters. Mostly German.',
    links: [
      ['Website', pages('recipes')], 
      ['Repository', github('recipes')]
    ] 
  },
  { 
    name: 'mindwhile', 
    thing: 'die', 
    place: [436, 413, -11],
    text: 'Small logic games for the phone, for passing time intelligently. No tracking, no ads. Still in planning.',
    links: [
      ['Repository', github('mindwhile')],
      ['Website', pages('mindwhile')]
    ] 
  },
  { 
    name: 'Presentations', 
    thing: 'scroll', 
    place: [494, 428, 18], 
    entries: [
      { 
        name: 'Networking', text: 'How networking works.',
        links: [
          ['Slides', `${pages('pres-networking')}#/`], 
          ['Repository', github('pres-networking')]
        ] 
      },
      { 
        name: 'Secure Development Basics', 
        text: 'Four decks: OWASP Top 10, injections, classifying vulnerabilities, AI and security.',
        links: [
          ['Slides', pages('pres_websecurity-basics')], 
          ['Repository', github('pres_websecurity-basics')]
        ] 
      },
  ] },
];
