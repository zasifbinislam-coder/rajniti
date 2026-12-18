# Rajniti — রাজনীতি · The Political Brawl

A browser game where two political archetypes face off in a stylised
3D arena. Pure satire — exaggerated personas, exaggerated rhetoric,
exaggerated brawls. No real-world names, no real-world parties; the
characters are caricatures of a *type*, not a person.

Built in vanilla JS + WebGL (no engine). Runs entirely client-side
after the tiny Node server hands over the static bundle.

## Run

```sh
npm install        # only needed if you want to run the puppeteer tests
node server.js
# → http://localhost:8765
```

`server.js` is a single-file static server (~70 lines) — no Express,
no framework. It also caches TTS audio responses locally in
`.tts-cache/` so character lines don't re-synth on every page load.

## Layout

```
index.html               Game shell
style.css                UI styling
server.js                Static file server + TTS cache proxy

src/
  main.js                Entry — wires scenes / controls / audio / 3D
  constants.js           Tuning numbers (speeds, damage, durations)
  scenes/                Menu / arena / results state machines
  entities/              Characters, projectiles, hit effects
  3d/                    WebGL setup, models, shaders
  controls/              Keyboard + touch input
  audio/                 SFX / TTS / music
  utils/                 Generic helpers
  data/                  Character roster, dialogue lines

assets/                  Static art / audio bundled with the game
shots/                   Screenshots used in the loading screen
test-*.js                Puppeteer smoke tests (not run by default)
```

## Disclaimer

Rajniti is a *satire*. Characters are intentionally generic
archetypes — the loud populist, the bureaucratic technocrat, the
firebrand idealist. Any resemblance to a real person, party, or
movement is the audience reading their own context onto the
caricature. The game makes no claims about real-world politics, and
the developer holds no real-world political position through it.

If you're a real political party who feels caricatured, the answer is
that *every* loud populist on Earth looks like the populist character.
That's how satire works.

## Server notes

`server.js` binds to `127.0.0.1` by default (set `HOST=0.0.0.0` to expose it on
your LAN), serves only `index.html`, `style.css`, `src/` and `assets/`, rate-limits
`/tts` and caps the on-disk TTS cache. Tests: `npm test`.
