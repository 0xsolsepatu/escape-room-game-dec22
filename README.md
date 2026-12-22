# escape-room-game-dec21

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/0xsolsepatu/escape-room-game-dec21/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/0xsolsepatu/escape-room-game-dec21/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Night Archivist** — a one-room escape game in plain HTML, CSS and
JavaScript. No build step, no network, no libraries.

The archive door clicked shut behind you. Three locks guard the way out —
a padlocked desk drawer, a wall safe with three dials, and the exit door's
card reader and keypad — and every clue is already on the wall in plain
sight: a ledger, a poster of archive hours, a clock stopped at 9:47, and
a year carved in stone over the door. The locks only teach you the order
to read them in.

## Play

```sh
node serve.ts
# then open http://localhost:8080/
```

Click the room to examine it. Select an inventory item, then click where
it belongs. Keys: `H` hint (once the room has stalled), `M` sound,
`R` restart, `Esc` step back from a lock, digits on the keypad.

## Layout

- `game/index.html` — the page: HUD, room canvas, inventory bar
- `game/src/state.js` — puzzle state, the clue chain, hints, shot scenes
- `game/src/room.js` — drawing the room and its clickable places
- `game/src/main.js` — input, lock panels, inventory, HUD
- `game/src/audio.js` — synthesized clicks, thunks and chimes
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`
- `screenshots/` — three renders of the game itself (`?shot=start|play|end`)
