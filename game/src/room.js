// Rendering the one room, and the clickable places in it.
// A single frame holds the whole puzzle: shelf and ledger, the poster
// clue in plain sight, the stopped clock, desk drawer with its padlock,
// wall safe with its dial, and the exit door with card reader, keypad
// and the year carved over it.

export const W = 1120;
export const H = 630;

export const HOTSPOTS = [
  { id: "shelf", label: "Bookshelf — the ledger", x: 36, y: 118, w: 152, h: 336 },
  { id: "poster", label: "Poster — archive hours", x: 228, y: 60, w: 196, h: 248 },
  { id: "clock", label: "Stopped clock", x: 452, y: 62, w: 104, h: 104 },
  { id: "window", label: "Window — moonlit, barred", x: 588, y: 56, w: 176, h: 238 },
  { id: "safe", label: "Wall safe — three dials", x: 792, y: 238, w: 128, h: 132 },
  { id: "desk", label: "Desk drawer — padlocked", x: 322, y: 392, w: 352, h: 132 },
  { id: "rug", label: "Rug", x: 268, y: 528, w: 430, h: 78 },
  { id: "door", label: "Exit door — keypad lock", x: 944, y: 104, w: 150, h: 428 },
];

export function hotspotAt(px, py) {
  for (const spot of HOTSPOTS) {
    if (px >= spot.x && px <= spot.x + spot.w && py >= spot.y && py <= spot.y + spot.h)
      return spot;
  }
  return null;
}

function rect(g, x, y, w, h, fill) {
  g.fillStyle = fill;
  g.fillRect(x, y, w, h);
}

function text(g, str, x, y, size, color, align = "center", font = "Georgia, serif") {
  g.fillStyle = color;
  g.font = `${size}px ${font}`;
  g.textAlign = align;
  g.textBaseline = "middle";
  g.fillText(str, x, y);
}

function drawWalls(g) {
  const wall = g.createLinearGradient(0, 0, 0, 470);
  wall.addColorStop(0, "#2b3350");
  wall.addColorStop(1, "#1d2338");
  rect(g, 0, 0, W, 470, wall);
  // wainscot line and floor boards running toward the viewer
  rect(g, 0, 462, W, 8, "#141a2c");
  const floor = g.createLinearGradient(0, 470, 0, H);
  floor.addColorStop(0, "#4a3520");
  floor.addColorStop(1, "#2c1e12");
  rect(g, 0, 470, W, H - 470, floor);
  g.strokeStyle = "rgba(0,0,0,0.35)";
  g.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    g.beginPath();
    g.moveTo(i * 112, 470);
    g.lineTo(i * 140 - 140, H);
    g.stroke();
  }
  for (const y of [500, 540, 590]) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y);
    g.stroke();
  }
}

const BOOK_COLORS = ["#7a3b2e", "#2e5a6b", "#6b5a2e", "#3f6b3a", "#5a2e5e", "#8a5a33"];

function drawShelf(g, state) {
  rect(g, 36, 118, 152, 336, "#3a2817");
  rect(g, 44, 126, 136, 320, "#241809");
  for (let shelf = 0; shelf < 4; shelf++) {
    const top = 134 + shelf * 80;
    let x = 50;
    for (let b = 0; b < 7; b++) {
      const bw = 13 + ((shelf * 7 + b * 5) % 7);
      const isLedger = shelf === 1 && b === 3;
      rect(g, x, top + 8, bw, 58, isLedger ? "#b03a2e" : BOOK_COLORS[(shelf + b) % 6]);
      rect(g, x, top + 16, bw, 3, "rgba(242,212,146,0.7)");
      if (isLedger && !state.readLedger) {
        g.strokeStyle = "#f2d492";
        g.lineWidth = 2;
        g.strokeRect(x - 2, top + 5, bw + 4, 64);
      }
      x += bw + 3;
    }
    rect(g, 44, top + 68, 136, 7, "#3a2817");
  }
  text(g, "LEDGER", 112, 466, 11, "#c9a86a");
}

function drawPoster(g) {
  rect(g, 228, 60, 196, 248, "#e6d9b8");
  rect(g, 238, 70, 176, 228, "#f2e8cc");
  text(g, "ARCHIVE", 326, 104, 30, "#33302a");
  text(g, "HOURS", 326, 138, 30, "#33302a");
  rect(g, 268, 162, 116, 3, "#b03a2e");
  text(g, "9 · 4 · 7", 326, 206, 44, "#b03a2e");
  text(g, "open · shelve · seal", 326, 248, 15, "#5a5546");
  text(g, "the safe keeps", 326, 274, 14, "#5a5546");
  text(g, "the same hours", 326, 292, 14, "#5a5546");
}

function drawClock(g) {
  g.beginPath();
  g.arc(504, 114, 50, 0, Math.PI * 2);
  g.fillStyle = "#e6d9b8";
  g.fill();
  g.lineWidth = 7;
  g.strokeStyle = "#3a2817";
  g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath();
    g.moveTo(504 + Math.sin(a) * 40, 114 - Math.cos(a) * 40);
    g.lineTo(504 + Math.sin(a) * 45, 114 - Math.cos(a) * 45);
    g.strokeStyle = "#33302a";
    g.lineWidth = 3;
    g.stroke();
  }
  // stopped at 9:47 — the night the room was sealed
  const hand = (frac, len, width) => {
    const a = frac * Math.PI * 2;
    g.beginPath();
    g.moveTo(504, 114);
    g.lineTo(504 + Math.sin(a) * len, 114 - Math.cos(a) * len);
    g.strokeStyle = "#22201c";
    g.lineWidth = width;
    g.stroke();
  };
  hand(9.78 / 12, 26, 6);
  hand(47 / 60, 38, 4);
  text(g, "9:47", 504, 182, 14, "#aebadd");
}

function drawWindow(g) {
  rect(g, 588, 56, 176, 238, "#10182e");
  const sky = g.createLinearGradient(0, 56, 0, 294);
  sky.addColorStop(0, "#16264d");
  sky.addColorStop(1, "#2c4478");
  rect(g, 596, 64, 160, 222, sky);
  g.beginPath();
  g.arc(716, 108, 24, 0, Math.PI * 2);
  g.fillStyle = "#f2e8cc";
  g.fill();
  g.beginPath();
  g.arc(704, 100, 20, 0, Math.PI * 2);
  g.fillStyle = "#1b2c54";
  g.fill();
  for (let i = 0; i < 26; i++) {
    const sx = 604 + ((i * 53) % 144);
    const sy = 72 + ((i * 37) % 200);
    rect(g, sx, sy, 2, 2, "rgba(255,243,214,0.85)");
  }
  g.strokeStyle = "#0c101e";
  g.lineWidth = 9;
  for (const bx of [636, 676, 716]) {
    g.beginPath();
    g.moveTo(bx, 56);
    g.lineTo(bx, 294);
    g.stroke();
  }
  rect(g, 588, 56, 176, 10, "#3a2817");
  rect(g, 588, 284, 176, 10, "#3a2817");
  // moonlight pooling on the floor
  g.fillStyle = "rgba(174,186,221,0.10)";
  g.beginPath();
  g.moveTo(610, 470);
  g.lineTo(760, 470);
  g.lineTo(880, H);
  g.lineTo(660, H);
  g.closePath();
  g.fill();
}

function drawSafe(g, state) {
  rect(g, 788, 238, 100, 132, "#232936");
  rect(g, 795, 246, 86, 116, state.safeOpen ? "#0d0f14" : "#313a4a");
  if (state.safeOpen) {
    rect(g, 795, 246, 20, 116, "#46527a"); // swung door
    text(g, "OPEN", 848, 290, 14, "#7fd08c");
    text(g, "empty", 848, 314, 11, "#8a97c4");
  } else {
    g.beginPath();
    g.arc(838, 296, 32, 0, Math.PI * 2);
    g.fillStyle = "#141a2c";
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = "#c9a86a";
    g.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      text(g, String(i), 838 + Math.sin(a) * 23, 296 - Math.cos(a) * 23, 12, "#f2d492");
    }
    g.beginPath();
    g.moveTo(838, 296);
    g.lineTo(838, 272);
    g.strokeStyle = "#ff9a8a";
    g.lineWidth = 4;
    g.stroke();
    text(g, `${state.dials.join(" · ")}`, 838, 348, 17, "#fff3d6");
  }
  text(g, "SAFE", 838, 386, 12, "#c9a86a");
}

function drawDesk(g, state) {
  rect(g, 312, 392, 372, 16, "#5a3d22");
  rect(g, 330, 408, 20, 116, "#3a2817");
  rect(g, 646, 408, 20, 116, "#3a2817");
  // drawer front, slid out when open
  const slide = state.drawerOpen ? 34 : 0;
  rect(g, 366, 420 + slide / 3, 264, 76, "#4a3018");
  rect(g, 376, 430 + slide / 3, 244, 56, state.drawerOpen ? "#1d1206" : "#5f4020");
  if (state.drawerOpen) {
    rect(g, 452, 442 + slide / 3, 92, 30, "#e6d9b8");
    text(g, "torn note", 498, 457 + slide / 3, 13, "#5a5546");
  } else {
    g.beginPath();
    g.arc(498, 448, 13, Math.PI, 0);
    g.lineWidth = 6;
    g.strokeStyle = "#c9a86a";
    g.stroke();
    rect(g, 482, 448, 32, 30, "#8a6a2a");
    g.beginPath();
    g.arc(498, 460, 5, 0, Math.PI * 2);
    g.fillStyle = "#141a2c";
    g.fill();
  }
  // lamp glow and a stack of returns
  const glow = g.createRadialGradient(622, 348, 8, 622, 348, 190);
  glow.addColorStop(0, "rgba(242,212,146,0.4)");
  glow.addColorStop(1, "rgba(242,212,146,0)");
  rect(g, 430, 160, 390, 380, glow);
  rect(g, 614, 356, 7, 36, "#22201c");
  g.beginPath();
  g.moveTo(592, 356);
  g.lineTo(644, 356);
  g.lineTo(632, 322);
  g.lineTo(604, 322);
  g.closePath();
  g.fillStyle = "#b03a2e";
  g.fill();
  rect(g, 356, 366, 86, 10, "#e6d9b8");
  rect(g, 362, 354, 74, 10, "#d8c9a4");
  rect(g, 368, 342, 62, 10, "#e6d9b8");
  text(g, "returns", 399, 330, 12, "#aebadd");
}

function drawRug(g, state) {
  g.beginPath();
  g.ellipse(483, 567, 215, 39, 0, 0, Math.PI * 2);
  g.fillStyle = "#5e2a33";
  g.fill();
  g.beginPath();
  g.ellipse(483, 567, 178, 29, 0, 0, Math.PI * 2);
  g.fillStyle = "#74363f";
  g.fill();
  g.beginPath();
  g.ellipse(483, 567, 120, 18, 0, 0, Math.PI * 2);
  g.strokeStyle = "#c9a86a";
  g.lineWidth = 2;
  g.stroke();
  if (state.rugLifted) {
    g.beginPath();
    g.moveTo(640, 544);
    g.lineTo(696, 562);
    g.lineTo(648, 588);
    g.closePath();
    g.fillStyle = "#8a4650";
    g.fill();
    text(g, "key was here", 618, 524, 12, "#f2d492");
  }
}

function drawDoor(g, state) {
  // the year, carved over the door in plain sight
  rect(g, 936, 66, 166, 34, "#141a2c");
  text(g, "SEALED 1974", 1019, 84, 19, "#f2d492");
  rect(g, 944, 104, 150, 428, "#2c1e12");
  if (state.doorOpen) {
    const night = g.createLinearGradient(0, 104, 0, 532);
    night.addColorStop(0, "#16264d");
    night.addColorStop(1, "#7fd08c");
    rect(g, 956, 116, 126, 404, night);
    g.beginPath();
    g.arc(1046, 168, 20, 0, Math.PI * 2);
    g.fillStyle = "#f2e8cc";
    g.fill();
    text(g, "OUT", 1019, 330, 30, "#0e2417");
    rect(g, 944, 104, 34, 428, "#4a3018"); // door swung inward
  } else {
    rect(g, 958, 118, 122, 400, "#4a3018");
    rect(g, 972, 136, 94, 150, "#3a2817");
    rect(g, 972, 312, 94, 150, "#3a2817");
    g.beginPath();
    g.arc(1058, 322, 9, 0, Math.PI * 2);
    g.fillStyle = "#c9a86a";
    g.fill();
  }
  // card reader + keypad beside the door
  rect(g, 892, 268, 42, 64, "#141a2c");
  rect(g, 898, 276, 30, 8, state.cardSwiped ? "#7fd08c" : "#5a6aa3");
  text(g, "CARD", 913, 300, 10, "#aebadd");
  text(g, state.cardSwiped ? "OK" : "—", 913, 318, 12, state.cardSwiped ? "#7fd08c" : "#5f6b94");
  rect(g, 892, 344, 42, 58, "#141a2c");
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 3; c++)
      rect(g, 897 + c * 12, 350 + r * 13, 8, 9, state.cardSwiped ? "#f2d492" : "#39436b");
  text(g, "KEYPAD", 913, 416, 10, "#c9a86a");
}

export function drawRoom(g, state, hover) {
  drawWalls(g);
  drawWindow(g);
  drawShelf(g, state);
  drawPoster(g);
  drawClock(g);
  drawSafe(g, state);
  drawRug(g, state);
  drawDesk(g, state);
  drawDoor(g, state);
  if (hover && !state.panel) {
    g.strokeStyle = "rgba(242,212,146,0.9)";
    g.lineWidth = 3;
    g.setLineDash([8, 6]);
    g.strokeRect(hover.x + 2, hover.y + 2, hover.w - 4, hover.h - 4);
    g.setLineDash([]);
  }
  // vignette: the room narrows to what matters
  const v = g.createRadialGradient(560, 315, 340, 560, 315, 760);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.42)");
  rect(g, 0, 0, W, H, v);
}
