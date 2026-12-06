// The painted scenes: every background is drawn with canvas shapes and gradients —
// dusk skies, the cottage fire, the cliff garden, the lamp room — plus Mira herself,
// a small keeper in a dark cloak with a red scarf, drawn to read by silhouette.
import { FIELD, PALETTE } from './config.js';

function gradient(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

/** A dusk sky with a low sun and the first stars, seeded so it never changes. */
function duskSky(ctx, random, w, horizonY) {
  ctx.fillStyle = gradient(ctx, 0, 0, 0, horizonY, [
    [0, PALETTE.duskTop],
    [0.55, PALETTE.duskMid],
    [1, PALETTE.duskLow],
  ]);
  ctx.fillRect(0, 0, w, horizonY);
  circle(ctx, 980, 150, 46, '#f7c873');
  circle(ctx, 980, 150, 70, 'rgba(247, 200, 115, 0.25)');
  for (let i = 0; i < 40; i += 1) {
    const x = random.range(0, w);
    const y = random.range(0, horizonY * 0.55);
    ctx.fillStyle = `rgba(255, 244, 214, ${random.range(0.3, 0.9).toFixed(2)})`;
    ctx.fillRect(x, y, 2, 2);
  }
}

function sea(ctx, y, w, h) {
  ctx.fillStyle = gradient(ctx, 0, y, 0, y + h, [[0, PALETTE.sea], [1, PALETTE.seaDark]]);
  ctx.fillRect(0, y, w, h);
  ctx.strokeStyle = 'rgba(242, 201, 76, 0.35)';
  ctx.lineWidth = 2;
  for (const lineY of [y + 22, y + 52, y + 84]) {
    ctx.beginPath();
    ctx.moveTo(60, lineY);
    ctx.lineTo(1220, lineY);
    ctx.stroke();
  }
}

/** The cottage: warm walls, a stone fireplace with a live fire, a desk, a rug, a cat. */
export function drawCottage(ctx, random, state, t) {
  ctx.fillStyle = gradient(ctx, 0, 0, 0, FIELD.sceneBottom, [[0, PALETTE.cottageWall], [1, PALETTE.cottageWallDark]]);
  ctx.fillRect(0, 0, FIELD.width, FIELD.sceneBottom);
  // Window with the dusk outside.
  rect(ctx, 330, 90, 180, 150, '#2b3a67');
  ctx.fillStyle = gradient(ctx, 330, 90, 330, 240, [[0, '#7a5a7e'], [1, '#e08a5a']]);
  ctx.fillRect(338, 98, 164, 134);
  circle(ctx, 460, 140, 20, '#f7c873');
  rect(ctx, 330, 90, 180, 150, 'rgba(0,0,0,0)');
  ctx.strokeStyle = '#54382a';
  ctx.lineWidth = 10;
  ctx.strokeRect(330, 90, 180, 150);
  ctx.beginPath();
  ctx.moveTo(420, 90);
  ctx.lineTo(420, 240);
  ctx.moveTo(330, 165);
  ctx.lineTo(510, 165);
  ctx.stroke();
  // Floor.
  rect(ctx, 0, 430, FIELD.width, 82, PALETTE.floor);
  ctx.fillStyle = PALETTE.floorDark;
  for (let y = 448; y < 512; y += 18) ctx.fillRect(0, y, FIELD.width, 2);
  // Fireplace: stone, dark mouth, living flame.
  rect(ctx, 80, 160, 190, 270, '#8d8578');
  rect(ctx, 100, 190, 150, 110, '#3a2a20');
  const flicker = 1 + Math.sin(t * 7) * 0.08 + Math.sin(t * 13) * 0.05;
  ctx.fillStyle = 'rgba(255, 157, 92, 0.12)';
  ctx.beginPath();
  ctx.arc(175, 260, 78 * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9d5c';
  ctx.beginPath();
  ctx.moveTo(150, 300);
  ctx.quadraticCurveTo(175, 215 * flicker, 200, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath();
  ctx.moveTo(162, 300);
  ctx.quadraticCurveTo(175, 245 * flicker, 188, 300);
  ctx.closePath();
  ctx.fill();
  rect(ctx, 70, 140, 210, 24, '#6f675c');
  // Rug.
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.ellipse(600, 452, 130, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2c94c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(600, 452, 100, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Small table with the sardine tin.
  rect(ctx, 745, 380, 110, 12, '#5d4128');
  rect(ctx, 755, 392, 10, 38, '#4a3220');
  rect(ctx, 835, 392, 10, 38, '#4a3220');
  if (!state.flags.sardinesTaken) {
    rect(ctx, 782, 356, 36, 22, '#c8ccd4');
    rect(ctx, 786, 360, 28, 6, '#8a6d3b');
  }
  // Desk with the locked drawer.
  rect(ctx, 900, 300, 280, 130, '#5d4128');
  rect(ctx, 910, 320, 260, 60, '#6b4a35');
  circle(ctx, 1040, 350, 9, state.flags.drawerOpen ? '#f2c94c' : '#c8a24a');
  rect(ctx, 920, 390, 240, 40, '#54382a');
  rect(ctx, 900, 280, 280, 20, '#4a3220');
  // Books and a candle on the desk.
  rect(ctx, 920, 252, 40, 28, '#7a3b3b');
  rect(ctx, 965, 258, 36, 22, '#3b5a7a');
  circle(ctx, 1140, 268, 6, '#f2c94c');
  // The cat, curled by the fire.
  ctx.fillStyle = '#3a3f4a';
  ctx.beginPath();
  ctx.ellipse(325, 428, 42, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, 360, 412, 14, '#3a3f4a');
  ctx.fillStyle = '#f2c94c';
  circle(ctx, 364, 410, 2.5, '#f2c94c');
  // Door to the garden.
  rect(ctx, 1190, 150, 80, 280, '#4a3220');
  rect(ctx, 1200, 165, 60, 265, '#5d4128');
  circle(ctx, 1212, 300, 6, '#c8a24a');
}

/** The cliff garden: sea, shed, well, the gull on the fence, the path up. */
export function drawGarden(ctx, random, state, t) {
  duskSky(ctx, random, FIELD.width, 330);
  sea(ctx, 330, FIELD.width, 90);
  // Distant ship, a speck of light on the water.
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(1040, 352, 26, 8);
  circle(ctx, 1053, 344, 3, '#f2c94c');
  // Cliff grass.
  ctx.fillStyle = gradient(ctx, 0, 420, 0, FIELD.sceneBottom, [[0, '#4a5a3a'], [1, '#33402a']]);
  ctx.fillRect(0, 420, FIELD.width, 92);
  // The cottage's back wall, left.
  rect(ctx, 0, 180, 100, 250, PALETTE.cottageWall);
  rect(ctx, 10, 200, 80, 230, '#5d4128');
  circle(ctx, 32, 320, 6, '#c8a24a');
  // Tool shed.
  rect(ctx, 180, 230, 240, 200, '#6b4a35');
  ctx.fillStyle = '#54382a';
  ctx.beginPath();
  ctx.moveTo(170, 230);
  ctx.lineTo(300, 170);
  ctx.lineTo(430, 230);
  ctx.closePath();
  ctx.fill();
  rect(ctx, 250, 290, 100, 140, '#4a3220');
  circle(ctx, 336, 360, 6, '#c8a24a');
  // Old well.
  rect(ctx, 520, 330, 180, 100, '#8d8578');
  ctx.fillStyle = '#1a1a22';
  ctx.beginPath();
  ctx.ellipse(610, 330, 90, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  rect(ctx, 540, 250, 12, 90, '#4a3220');
  rect(ctx, 668, 250, 12, 90, '#4a3220');
  ctx.fillStyle = '#54382a';
  ctx.beginPath();
  ctx.moveTo(530, 252);
  ctx.lineTo(610, 210);
  ctx.lineTo(690, 252);
  ctx.closePath();
  ctx.fill();
  // Fence with the gull.
  ctx.strokeStyle = '#5d4128';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(780, 430);
  ctx.lineTo(1080, 430);
  ctx.stroke();
  for (const x of [800, 900, 1000, 1070]) {
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(x - 4, 380, 8, 60);
  }
  // Captain the gull.
  const bob = Math.sin(t * 2) * 2;
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.ellipse(865, 368 + bob, 26, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, 886, 352 + bob, 11, '#e8e8e8');
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath();
  ctx.moveTo(896, 352 + bob);
  ctx.lineTo(908, 356 + bob);
  ctx.lineTo(896, 358 + bob);
  ctx.closePath();
  ctx.fill();
  if (!state.flags.gullFed) {
    // The stolen crank handle glints in the nest below the fence.
    ctx.fillStyle = '#c8a24a';
    ctx.beginPath();
    ctx.arc(830, 424, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // The winding path to the lighthouse, right.
  ctx.fillStyle = '#8d8578';
  ctx.beginPath();
  ctx.moveTo(1120, 512);
  ctx.lineTo(1180, 300);
  ctx.lineTo(1230, 300);
  ctx.lineTo(1280, 512);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6f675c';
  for (const [x, y] of [[1160, 470], [1180, 420], [1200, 370]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The lamp room: round walls, the great lamp, the crank, the logbook, the sea window. */
export function drawLampRoom(ctx, random, state, t) {
  const lit = state.flags.lit;
  ctx.fillStyle = gradient(ctx, 0, 0, 0, FIELD.sceneBottom, lit ? [[0, '#f7c873'], [1, '#8a6d3b']] : [[0, '#2b2f42'], [1, '#1a1d2c']]);
  ctx.fillRect(0, 0, FIELD.width, FIELD.sceneBottom);
  // Round window to the sea.
  ctx.fillStyle = '#10131c';
  ctx.beginPath();
  ctx.arc(190, 195, 105, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = gradient(ctx, 80, 90, 80, 300, [[0, '#2b3a67'], [1, '#e08a5a']]);
  ctx.beginPath();
  ctx.arc(190, 195, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(100, 240, 180, 50);
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(150, 252, 20, 6);
  circle(ctx, 160, 245, 2.5, '#f2c94c');
  ctx.strokeStyle = '#10131c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(190, 195, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(190, 103);
  ctx.lineTo(190, 287);
  ctx.moveTo(98, 195);
  ctx.lineTo(282, 195);
  ctx.stroke();
  // Floor.
  rect(ctx, 0, 430, FIELD.width, 82, '#3a3f4a');
  ctx.fillStyle = '#2e3240';
  for (let x = 0; x < FIELD.width; x += 90) ctx.fillRect(x, 430, 3, 82);
  // Logbook on its stand.
  rect(ctx, 420, 380, 12, 50, '#4a3220');
  rect(ctx, 400, 400, 52, 6, '#4a3220');
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.moveTo(370, 380);
  ctx.lineTo(440, 368);
  ctx.lineTo(510, 380);
  ctx.lineTo(440, 392);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8b93a3';
  ctx.lineWidth = 1;
  for (const y of [374, 379, 384]) {
    ctx.beginPath();
    ctx.moveTo(392, y);
    ctx.lineTo(486, y);
    ctx.stroke();
  }
  // The great lamp: brass base, glass prisms, and — when lit — a beam.
  if (lit) {
    const sweep = Math.sin(t * 0.5) * 0.4;
    ctx.fillStyle = 'rgba(242, 201, 76, 0.16)';
    ctx.beginPath();
    ctx.moveTo(670, 220);
    ctx.lineTo(1280, 120 + sweep * 200);
    ctx.lineTo(1280, 320 + sweep * 200);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(242, 201, 76, 0.10)';
    ctx.beginPath();
    ctx.moveTo(670, 220);
    ctx.lineTo(0, 60 - sweep * 200);
    ctx.lineTo(0, 300 - sweep * 200);
    ctx.closePath();
    ctx.fill();
  }
  rect(ctx, 620, 400, 100, 30, '#8a6d3b');
  rect(ctx, 640, 350, 60, 50, '#a8842f');
  ctx.fillStyle = lit ? '#ffe9a8' : '#9fb4c8';
  ctx.beginPath();
  ctx.arc(670, 250, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 6;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(670 + Math.cos(a) * 58, 250 + Math.sin(a) * 58);
    ctx.lineTo(670 + Math.cos(a) * 78, 250 + Math.sin(a) * 78);
    ctx.stroke();
  }
  circle(ctx, 670, 250, 34, lit ? '#fff3c4' : '#c8d4de');
  if (state.flags.lensIn) {
    ctx.strokeStyle = '#f2c94c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(670, 250, 84, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, 640, 150, 60, 16, '#8a6d3b');
  // The brass crank.
  rect(ctx, 910, 360, 80, 70, '#8a6d3b');
  circle(ctx, 950, 340, 22, '#a8842f');
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(950, 340);
  ctx.lineTo(950 + Math.cos(t * (state.flags.crankWound ? 2 : 0.4)) * 40, 340 + Math.sin(t * (state.flags.crankWound ? 2 : 0.4)) * 40);
  ctx.stroke();
  if (!state.flags.crankWound) {
    ctx.fillStyle = '#e5534b';
    circle(ctx, 950, 300, 8, '#e5534b');
  }
  // Stairs down.
  ctx.fillStyle = '#2e3240';
  for (let i = 0; i < 5; i += 1) {
    rect(ctx, 1110 + i * 6, 470 - i * 14, 150 - i * 6, 12, i % 2 ? '#3a3f4a' : '#2e3240');
  }
}

/** Mira: dark cloak, red scarf, hair bun, and her lantern's warm glow. */
export function drawPlayer(ctx, x, t, walking) {
  const bob = walking ? Math.sin(t * 12) * 3 : Math.sin(t * 2) * 1;
  const groundY = 468;
  // Lantern glow.
  ctx.fillStyle = 'rgba(242, 201, 76, 0.20)';
  ctx.beginPath();
  ctx.arc(x + 26, groundY - 52 + bob, 34, 0, Math.PI * 2);
  ctx.fill();
  // Cloak.
  ctx.fillStyle = '#2e3444';
  ctx.beginPath();
  ctx.moveTo(x - 18, groundY);
  ctx.quadraticCurveTo(x - 24, groundY - 62 + bob, x, groundY - 70 + bob);
  ctx.quadraticCurveTo(x + 24, groundY - 62 + bob, x + 18, groundY);
  ctx.closePath();
  ctx.fill();
  // Red scarf.
  ctx.fillStyle = '#a34a3a';
  ctx.fillRect(x - 10, groundY - 66 + bob, 20, 8);
  ctx.fillRect(x + 6, groundY - 60 + bob, 6, 16);
  // Head and hair bun.
  circle(ctx, x, groundY - 78 + bob, 12, '#e8c39a');
  ctx.fillStyle = '#3a2a20';
  ctx.beginPath();
  ctx.arc(x, groundY - 80 + bob, 12, Math.PI, 0);
  ctx.fill();
  circle(ctx, x, groundY - 90 + bob, 6, '#3a2a20');
  // The lantern in her hand.
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(x + 20, groundY - 58 + bob, 12, 16);
  circle(ctx, x + 26, groundY - 50 + bob, 7, '#f2c94c');
}
