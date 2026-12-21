# the-drowning-archive

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/nightride0211-png/the-drowning-archive/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/nightride0211-png/the-drowning-archive/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**THE DROWNING ARCHIVE — every wrong drawer raises the water one shelf.**
A real-time 3D escape room (three.js, vendored, fully offline). You are Mira,
keeper of a flooding underground archive, and the iron door has three locks:
a brass key, a code, and a wheel. The clue is hidden in plain sight on the
tide chart — **7 · 3 · 9**, drawer then door, in that order — but every wrong
drawer (or wrong code) raises the water one shelf-mark, books float past,
and the great clock creeps toward midnight. You have eight minutes to get
out with the archive book dry.

One room in a single frame: tall shelves, a keeper's desk with nine numbered
drawers, the tide chart, a water gauge with five shelf-marks, a ladder to the
high shelf where the red valve handle waits, and the riveted iron door with
its three labelled locks. Inventory across the bottom: lantern, tide note,
brass key, valve handle, archive book.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

- Click the tide chart, the desk drawers, the ladder and each lock on the door
- Keys **1–9** try drawers at the desk; the keypad takes typed digits too
- View buttons (or clicking the furniture) move between room / desk / aisle / door

Screenshots are real renders of the game via `?shot=1..4` (the room, the desk,
the aisle, the escape — the water higher in every frame). All art is built in
code; three.js is vendored under `game/vendor/` (MIT). No network requests.

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and writes
`dossier.json` with the vendored make.fun library. Locally:
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
