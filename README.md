# Emberfall Tactics — Hold the Ashen Bridge

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Python 3](https://img.shields.io/badge/Python-3-blue.svg)
![API key: not required](https://img.shields.io/badge/API%20key-not%20required-green.svg)

A complete turn-based tactics game in static files. Open `game/index.html`
in a desktop browser (or serve `game/` with any static server) and play —
no network requests, no build step.

Five heroes (Bladewarden, Longbow, Stormcaller, Field Medic, Skyrider)
face the Emberlord's warband across three seeded maps. Initiative turn
order, blue movement range, red strike brackets, exact damage forecasts
with cover/flank/counterattack, class abilities on cooldown, terrain that
matters (emberwood cover, high ground +range, cinder river, lava crust),
and an enemy AI that values finishing blows and hunting your medic.

Controls: click a blue tile to move, a red-bracketed foe to attack,
`Q` ability, `Space` wait, arrows/WASD + `Enter` for full keyboard play.

`main.ts` (Node 22) hands the game in: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with
the kit's `buildDossier` from `vendor/makefun-game.ts`.
