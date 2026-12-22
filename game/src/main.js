// Input, panels and HUD for The Night Archivist.
// Click the room to examine; select an inventory item, then click where
// it belongs. The safe and the door keypad open as panels over the room,
// so the clue on the wall stays visible while you work the lock.

import {
  freshState, applyShot, has, give, progress, stall,
  nextHint, hintUnlocked, elapsedSeconds, formatClock,
  SAFE_CODE, DOOR_CODE, ITEMS,
} from "./state.js";
import { drawRoom, hotspotAt, W, H } from "./room.js";
import { sfx, toggleSound, soundEnabled } from "./audio.js";

const canvas = document.getElementById("room");
const g = canvas.getContext("2d");
const tooltip = document.getElementById("tooltip");
const panel = document.getElementById("panel");
const messageEl = document.getElementById("message");
const inventoryEl = document.getElementById("inventory");
const clockEl = document.getElementById("clock");
const hintBtn = document.getElementById("hintBtn");

let state = freshState();
const shot = new URLSearchParams(location.search).get("shot");
if (shot) applyShot(state, shot);
let hover = null;

function render() {
  drawRoom(g, state, hover);
  messageEl.innerHTML = state.message;
  document.getElementById("lock-drawer").classList.toggle("open", state.drawerOpen);
  document.getElementById("lock-safe").classList.toggle("open", state.safeOpen);
  document.getElementById("lock-door").classList.toggle("open", state.doorOpen);
  renderInventory();
  renderPanel();
}

function renderInventory() {
  inventoryEl.querySelectorAll(".invItem,.invEmpty").forEach((el) => el.remove());
  if (!state.inventory.length) {
    const empty = document.createElement("span");
    empty.className = "invEmpty";
    empty.textContent = "empty pockets";
    inventoryEl.appendChild(empty);
    return;
  }
  for (const item of state.inventory) {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "invItem" + (state.selected === item ? " selected" : "");
    el.innerHTML = `<span class="glyph">${ITEMS[item].glyph}</span>${ITEMS[item].name}`;
    el.title = item === "tornNote" || item === "sealedNote"
      ? "Read it again"
      : "Select, then click where it belongs";
    el.addEventListener("click", () => useInventoryItem(item));
    inventoryEl.appendChild(el);
  }
}

function useInventoryItem(item) {
  if (item === "tornNote") {
    sfx.click();
    state.message =
      "The torn note, in pencil: <b>“The safe keeps archive hours. The poster never lies.”</b>";
  } else if (item === "sealedNote") {
    sfx.click();
    state.message =
      "The sealed note: <b>“The door asks the year this room was sealed. We carved it where we'd see it leaving.”</b>";
  } else {
    state.selected = state.selected === item ? null : item;
    sfx.click();
    state.message = state.selected
      ? `<b>${ITEMS[item].name}</b> in hand. Click where it belongs.`
      : "You put it back in your pocket.";
  }
  render();
}

function renderPanel() {
  if (!state.panel) {
    panel.hidden = true;
    panel.innerHTML = "";
    return;
  }
  panel.hidden = false;
  if (state.panel === "safe") renderSafePanel();
  else if (state.panel === "keypad") renderKeypadPanel();
  else if (state.panel === "escaped") renderEscapedPanel();
}

function renderSafePanel() {
  panel.innerHTML = `
    <h2>THE WALL SAFE</h2>
    <p>Three dials. Click a dial to turn it; the poster keeps the hours.</p>
    <div class="row">
      ${state.dials.map((d, i) => `
        <div class="dial" data-dial="${i}" role="button" tabindex="0"
             aria-label="Dial ${i + 1}, now ${d}">${d}<small>TURN</small></div>`).join("")}
    </div>
    <div class="row">
      <button class="action primary" id="trySafe" type="button">Pull the handle</button>
      <button class="action" id="closePanel" type="button">Step back</button>
    </div>`;
  panel.querySelectorAll(".dial").forEach((el) => {
    el.addEventListener("click", () => {
      const i = Number(el.dataset.dial);
      state.dials[i] = (state.dials[i] + 1) % 10;
      sfx.dial();
      render();
    });
  });
  panel.querySelector("#trySafe").addEventListener("click", trySafe);
  panel.querySelector("#closePanel").addEventListener("click", closePanel);
}

function trySafe() {
  state.moves += 1;
  if (state.dials.join() === SAFE_CODE.join()) {
    state.safeOpen = true;
    state.panel = null;
    give(state, "keycard");
    give(state, "sealedNote");
    sfx.unlock();
    progress(state,
      "The handle turns like it was oiled yesterday. Inside: an <b>exit keycard</b> and a <b>sealed note</b>. Two locks down.");
  } else {
    sfx.denied();
    stall(state, "The handle refuses. The dials sit wrong — the poster said the hours plainly enough.");
  }
  render();
}

function renderKeypadPanel() {
  const shown = state.codeEntry.padEnd(4, "·");
  panel.innerHTML = `
    <h2>DOOR KEYPAD</h2>
    <p>The card reader glows green. Four digits: a year, carved in stone.</p>
    <div id="codeDisplay">${shown}</div>
    <div class="keypad">
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9, "C", 0, "⌫"].map((k) =>
        `<button type="button" data-key="${k}">${k}</button>`).join("")}
    </div>
    <div class="row">
      <button class="action primary" id="tryDoor" type="button">Enter</button>
      <button class="action" id="closePanel" type="button">Step back</button>
    </div>`;
  panel.querySelectorAll("[data-key]").forEach((el) => {
    el.addEventListener("click", () => pressKey(el.dataset.key));
  });
  panel.querySelector("#tryDoor").addEventListener("click", tryDoor);
  panel.querySelector("#closePanel").addEventListener("click", closePanel);
}

function pressKey(key) {
  sfx.click();
  if (key === "C") state.codeEntry = "";
  else if (key === "⌫") state.codeEntry = state.codeEntry.slice(0, -1);
  else if (state.codeEntry.length < 4) state.codeEntry += key;
  render();
  if (state.codeEntry.length === 4) tryDoor();
}

function tryDoor() {
  if (state.codeEntry.length < 4) {
    stall(state, "Four digits, the pad insists. It will not judge a half-year.");
    render();
    return;
  }
  state.moves += 1;
  if (state.codeEntry === DOOR_CODE) {
    state.doorOpen = true;
    state.escaped = true;
    state.elapsedBeforePause = elapsedSeconds(state, Date.now());
    state.panel = "escaped";
    sfx.escape();
    progress(state, "Cold night air. The archive lets its archivist go.");
  } else {
    sfx.denied();
    state.codeEntry = "";
    stall(state, "A flat buzz. Wrong year — the stone over the door disagrees with you.");
    render();
    const display = panel.querySelector("#codeDisplay");
    if (display) display.classList.add("bad");
    return;
  }
  render();
}

function renderEscapedPanel() {
  const time = formatClock(state.elapsedBeforePause);
  panel.innerHTML = `
    <h2>YOU ARE OUT</h2>
    <p>Drawer, safe and door — three locks, each clue in plain sight,
       read in the order the room taught you.</p>
    <p><b>${time}</b> in the room · ${state.moves} lock attempts ·
       ${state.hintsUsed} hint${state.hintsUsed === 1 ? "" : "s"}</p>
    <div class="row">
      <button class="action primary" id="againBtn" type="button">Lock yourself in again</button>
    </div>`;
  panel.querySelector("#againBtn").addEventListener("click", restart);
}

function closePanel() {
  state.panel = null;
  sfx.click();
  render();
}

function examine(id) {
  state.moves += 1;
  const using = state.selected;
  if (id === "shelf") {
    if (!state.readLedger) {
      state.readLedger = true;
      sfx.creak();
      progress(state,
        "The ledger's last entry, tonight's date: <b>“Drawer key sleeps under the rug, as always. — M.”</b>");
    } else stall(state, "Rows of other people's years. The ledger already told you its secret.");
  } else if (id === "poster") {
    sfx.click();
    stall(state,
      "ARCHIVE HOURS — <b>9 · 4 · 7</b>. Open, shelve, seal. Someone underlined it twice, long ago.");
  } else if (id === "clock") {
    sfx.click();
    stall(state, "Stopped at <b>9:47</b>. Whatever happened in this room, it happened then.");
  } else if (id === "window") {
    sfx.click();
    stall(state, "Moonlight, bars, and a four-storey drop. The door is the polite way out.");
  } else if (id === "rug") {
    if (!has(state, "brassKey")) {
      state.rugLifted = true;
      give(state, "brassKey");
      sfx.key();
      progress(state,
        state.readLedger
          ? "Under the rug's corner, exactly where M. left it: a <b>brass key</b>, still warm from the floorboards."
          : "Your shoe catches the rug's corner — and something metallic slides. A <b>brass key</b>.");
    } else stall(state, "Dust, floorboards, and the ghost of a key. Nothing else sleeps here.");
  } else if (id === "desk") {
    if (state.drawerOpen) {
      stall(state, "The drawer gapes, empty but for pencil shavings. The torn note is in your pocket.");
    } else if (using === "brassKey" || has(state, "brassKey")) {
      state.drawerOpen = true;
      state.selected = null;
      give(state, "tornNote");
      sfx.unlock();
      progress(state,
        "The brass key turns with a thunk. In the drawer, one thing only: a <b>torn note</b> — “The safe keeps archive hours. The poster never lies.”");
    } else {
      sfx.thunk();
      stall(state, "Padlocked. The drawer wants a small brass key, and the room is keeping it somewhere soft.");
    }
  } else if (id === "safe") {
    if (state.safeOpen) stall(state, "The safe hangs open, its work done.");
    else {
      state.panel = "safe";
      sfx.click();
      state.message = "Three dials, worn bright at the numbers somebody loved.";
    }
  } else if (id === "door") {
    if (state.doorOpen) stall(state, "Night air and freedom. Step through whenever you're ready.");
    else if (!state.cardSwiped && (using === "keycard" || has(state, "keycard"))) {
      state.cardSwiped = true;
      state.selected = null;
      sfx.unlock();
      progress(state,
        "The reader chirps green and the keypad wakes, asking for <b>four digits — a year</b>.");
      state.panel = "keypad";
    } else if (!state.cardSwiped) {
      sfx.denied();
      stall(state,
        "Locked fast. A card reader and a dark keypad guard it; the pad sleeps until a card wakes it.");
    } else {
      state.panel = "keypad";
      sfx.click();
      state.message = "The keypad glows, patient as stone. Four digits.";
    }
  }
  render();
}

function canvasPoint(event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * W,
    y: ((event.clientY - box.top) / box.height) * H,
    cssX: event.clientX - box.left,
    cssY: event.clientY - box.top,
  };
}

canvas.addEventListener("mousemove", (event) => {
  const p = canvasPoint(event);
  hover = state.panel ? null : hotspotAt(p.x, p.y);
  canvas.style.cursor = hover ? "pointer" : "default";
  if (hover) {
    tooltip.hidden = false;
    tooltip.textContent = hover.label;
    tooltip.style.left = `${p.cssX}px`;
    tooltip.style.top = `${p.cssY}px`;
  } else tooltip.hidden = true;
  drawRoom(g, state, hover);
});

canvas.addEventListener("mouseleave", () => {
  hover = null;
  tooltip.hidden = true;
  drawRoom(g, state, null);
});

canvas.addEventListener("click", (event) => {
  if (state.panel) return;
  const p = canvasPoint(event);
  const spot = hotspotAt(p.x, p.y);
  if (spot) examine(spot.id);
});

function restart() {
  state = freshState();
  hover = null;
  sfx.thunk();
  render();
}

hintBtn.addEventListener("click", () => {
  const hint = nextHint(state);
  if (!hint) return;
  state.hintsUsed += 1;
  state.fruitless = 0;
  state.lastProgressAt = Date.now();
  state.message = `<b>Hint:</b> ${hint}`;
  sfx.click();
  render();
});

document.getElementById("restartBtn").addEventListener("click", restart);
const soundBtn = document.getElementById("soundBtn");
soundBtn.addEventListener("click", () => {
  soundBtn.textContent = toggleSound() ? "Sound on" : "Sound off";
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.panel && state.panel !== "escaped") closePanel();
  else if (event.key === "r" || event.key === "R") restart();
  else if (event.key === "m" || event.key === "M") soundBtn.click();
  else if ((event.key === "h" || event.key === "H") && !hintBtn.hidden) hintBtn.click();
  else if (state.panel === "keypad" && /^[0-9]$/.test(event.key)) pressKey(event.key);
  else if (state.panel === "keypad" && event.key === "Backspace") pressKey("⌫");
  else if (state.panel === "keypad" && event.key === "Enter") tryDoor();
});

setInterval(() => {
  clockEl.textContent = formatClock(elapsedSeconds(state, Date.now()));
  hintBtn.hidden = !(hintUnlocked(state, Date.now()) && nextHint(state));
}, 500);

render();
