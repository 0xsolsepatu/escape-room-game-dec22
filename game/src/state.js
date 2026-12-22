// Puzzle state for The Night Archivist.
//
// The chain, in the order the room teaches it:
//   1. The ledger on the shelf says where the drawer key sleeps (the rug).
//   2. The brass key opens the desk drawer; its torn note points at the
//      archive hours on the poster (9 - 4 - 7), the safe's three dials.
//   3. The safe holds the exit keycard and a note naming the year carved
//      over the door (SEALED 1974) — the door keypad's code, but the pad
//      only wakes once the keycard is swiped.
// Every clue is on the wall from the first frame; the locks only teach
// the order to read them in.

export const SAFE_CODE = [9, 4, 7];
export const DOOR_CODE = "1974";

export const ITEMS = {
  brassKey: { glyph: "🗝", name: "Brass key" },
  tornNote: { glyph: "🧾", name: "Torn note" },
  keycard: { glyph: "💳", name: "Exit keycard" },
  sealedNote: { glyph: "✉", name: "Sealed note" },
};

export function freshState() {
  return {
    startedAt: Date.now(),
    elapsedBeforePause: 0,
    moves: 0,
    fruitless: 0,
    lastProgressAt: Date.now(),
    hintsUsed: 0,
    inventory: [],
    selected: null,
    readLedger: false,
    rugLifted: false,
    drawerOpen: false,
    safeOpen: false,
    cardSwiped: false,
    doorOpen: false,
    escaped: false,
    dials: [0, 0, 0],
    codeEntry: "",
    panel: null, // "safe" | "keypad" | "escaped" | null
    message:
      "The archive door clicked shut behind you. Three locks, one room, no key in sight — yet.",
  };
}

export function has(state, item) {
  return state.inventory.includes(item);
}

export function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
}

export function progress(state, message) {
  state.message = message;
  state.fruitless = 0;
  state.lastProgressAt = Date.now();
}

export function stall(state, message) {
  state.message = message;
  state.fruitless += 1;
}

// The next hint the room owes a stuck player, or null when the way out
// is already obvious. Hints unlock after a stall, never before.
export function nextHint(state) {
  if (state.escaped) return null;
  if (!state.readLedger)
    return "Start with what an archivist would: the ledger on the shelf, its spine worn brighter than the rest.";
  if (!has(state, "brassKey"))
    return "The ledger said the drawer key sleeps somewhere soft. Check under the rug.";
  if (!state.drawerOpen)
    return "Select the brass key in your inventory, then click the desk drawer.";
  if (!state.safeOpen)
    return "The torn note sends you to the poster: ARCHIVE HOURS, three numbers, left to right — the safe dials want them in that order.";
  if (!state.cardSwiped)
    return "Swipe the exit keycard on the reader beside the door; the keypad sleeps until you do.";
  if (!state.doorOpen)
    return "The sealed note: the door wants a year. It is carved in stone over the door itself.";
  return null;
}

export function hintUnlocked(state, now) {
  if (state.escaped) return false;
  return state.fruitless >= 6 || now - state.lastProgressAt > 45000;
}

// Deterministic scenes for the entry screenshots (?shot=start|play|end).
// Each is a state a real player reaches, set up without faking pixels.
export function applyShot(state, shot) {
  if (shot === "play") {
    state.readLedger = true;
    state.rugLifted = true;
    give(state, "brassKey");
    state.drawerOpen = true;
    give(state, "tornNote");
    state.dials = [9, 4, 0];
    state.panel = "safe";
    state.message =
      "The torn note: <b>“The safe keeps archive hours.”</b> The poster has been saying them all along — <b>9 · 4 · 7</b>.";
  } else if (shot === "end") {
    state.readLedger = true;
    state.rugLifted = true;
    give(state, "brassKey");
    state.drawerOpen = true;
    give(state, "tornNote");
    state.dials = [...SAFE_CODE];
    state.safeOpen = true;
    give(state, "keycard");
    give(state, "sealedNote");
    state.cardSwiped = true;
    state.codeEntry = DOOR_CODE;
    state.doorOpen = true;
    state.escaped = true;
    state.elapsedBeforePause = 214;
    state.moves = 9;
    state.panel = "escaped";
    state.message = "Cold night air. The archive lets its archivist go.";
  }
  return state;
}

export function elapsedSeconds(state, now) {
  if (state.escaped) return state.elapsedBeforePause;
  return state.elapsedBeforePause + Math.floor((now - state.startedAt) / 1000);
}

export function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
