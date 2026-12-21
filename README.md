# WHITEOUT POST: last mail plane through the aurora storm — 12 sorties, 36 stages, 5 storm fronts, 24 refits, 28 feats, 10 stations remember you

[![make.fun competition](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/baron347/whiteout-post-v4/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/baron347/whiteout-post-v4/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200)

Bounty: https://make.fun/c/best-flight-game-20261220-1200

You are the last mail pilot of an aurora fjord. In a big orange amphibian with
pontoons, a lit cabin and a golden post horn, you fly **12 sorties × 3 stages
= 36 stages** between **10 stations that remember you** — trust earned on one
sortie buys fuel caches and pass windows on the next. **5 storm fronts** drift
across the route chart and chew your wing, engine, rudder and pontoons
separately. Every departure starts with a six-item pre-flight checklist; every
arrival ends in a flight-recorder debrief with a grade. Between sorties the
hangar offers **24 refits** for your credits, and **28 feats** wait for pilots
who graze rings, hoist fishermen off the ice, paint flares, sling cargo and
make the bingo-fuel call without flinching.

## Play

Open `game/index.html` in a desktop browser — one static file, no network, no
libraries. Or serve it: `python3 -m http.server -d game 8080`.

| Key | Action |
|---|---|
| ↑ ↓ / ← → | pitch / roll |
| W / S | throttle |
| SPACE | tick checklist · rescue hoist |
| 1 / 2 / 3 | radio decision (press on / ask station / divert) |
| F / G | flare rescue / cargo sling |
| D | de-ice boots |
| B | bingo-fuel divert decision |
| C | cockpit ⇄ chase view |
| H | hangar turnaround (24 refits) |
| Mouse | click buttons, checklist, refit cards |

Demo screens for screenshots: `game/index.html?demo=1` (chase climax),
`?demo=2` (cockpit), `?demo=3` (hangar), `?demo=4` (debrief).

## Systems, all real in code and HUD

- 12 sorties, 36 structured stages (name, weather, wind, distance, cargo, kg)
- 5 named storm fronts moving on the route chart, turbulence + component damage
- Fuel burn vs bingo fuel, with a divert / press-on decision that costs or pays
- Damage per component — wing, engine, rudder, pontoon — each with a consequence
- Radio decisions at 10 stations; trust persists across sorties and buys help
- Rescue ops: hoist, flare, cargo sling, de-ice; near-miss graze scoring
- Hangar with 24 priced refits and turnaround repair; 28 feats; score + grade
- Flight recorder trace and a readable debrief logbook

## Hand-in

`main.ts` (Node 22) copies `game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR`
(or `/output`) and writes `dossier.json` via `vendor/makefun-game.ts`
(unchanged from the official kit). Deterministic: fixed timestamp, seeded
randomness only, two runs byte-identical.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
node tests/playtest.mjs
```

## Screenshots

1. Chase view — aurora storm climax, full HUD, mail ring and water runway
2. Cockpit — five big lit gauges, warning lamps, yoke
3. Hangar turnaround — route chart with 5 fronts, all 24 refits
4. Debrief — flight recorder trace, logbook, grade stamp, feats and trust

MIT licensed. Original art, names and code, drawn entirely on canvas.

---
Built for make.fun · referral: na41kg1z
