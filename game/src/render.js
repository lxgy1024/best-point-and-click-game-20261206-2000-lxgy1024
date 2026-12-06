// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred. Hotspots always show a small pulsing
// marker so they look usable; the hovered or keyboard-focused one gets a bright outline
// and a name tag. The dialogue bar and the inventory strip are always visible in play.
import { FIELD, FONT, PALETTE, UI_FONT } from './config.js';
import { SCENES, TITLE, SUBTITLE, INTRO, ITEMS, DIALOGUE } from './story.js';
import { drawCottage, drawGarden, drawLampRoom, drawPlayer } from './scenes.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_END, lampState } from './state.js';
import { isMuted } from './audio.js';

export { SCREEN_TITLE, SCREEN_PLAY, SCREEN_END };

const INVENTORY_SLOT = 84;
const INVENTORY_GAP = 10;

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : line + ' ' + word;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  let width = 0;
  let height = 0;

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    width = Math.round(window.innerWidth * ratio);
    height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, font) {
    ctx.font = `${size}px ${font || UI_FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.fillText(value, x, y);
  }

  /** Convert a client (mouse) position into playfield coordinates. */
  function toField(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * FIELD.width,
      y: ((clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  function drawHotspots(state, t) {
    const scene = SCENES[state.scene];
    for (const hotspot of scene.hotspots) {
      const active = state.hovered === hotspot.id || state.focused === hotspot.id;
      const pulse = 0.55 + Math.sin(t * 3 + hotspot.ax) * 0.25;
      // The marker: a soft glowing dot that says "click me".
      ctx.fillStyle = `rgba(255, 217, 122, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(hotspot.ax, hotspot.ay, active ? 12 : 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 217, 122, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hotspot.ax, hotspot.ay, active ? 20 : 14, 0, Math.PI * 2);
      ctx.stroke();
      if (active) {
        ctx.strokeStyle = PALETTE.hotspot;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(hotspot.x, hotspot.y, hotspot.w, hotspot.h);
        ctx.setLineDash([]);
        // Name tag above the hotspot.
        ctx.font = `600 20px ${UI_FONT}`;
        const labelWidth = ctx.measureText(hotspot.label).width + 24;
        const tagX = Math.max(8, Math.min(FIELD.width - labelWidth - 8, hotspot.ax - labelWidth / 2));
        const tagY = Math.max(8, hotspot.y - 34);
        ctx.fillStyle = 'rgba(16, 19, 28, 0.92)';
        ctx.fillRect(tagX, tagY, labelWidth, 28);
        ctx.strokeStyle = PALETTE.hotspot;
        ctx.lineWidth = 1;
        ctx.strokeRect(tagX, tagY, labelWidth, 28);
        ctx.fillStyle = PALETTE.hotspot;
        ctx.textAlign = 'center';
        ctx.fillText(hotspot.label, tagX + labelWidth / 2, tagY + 20);
      }
    }
  }

  function drawItemIcon(item, cx, cy, size) {
    ctx.save();
    ctx.translate(cx, cy);
    const s = size / 40;
    ctx.scale(s, s);
    ctx.lineWidth = 2;
    if (item === 'lantern') {
      ctx.fillStyle = '#8a6d3b';
      ctx.fillRect(-7, -12, 14, 22);
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath();
      ctx.arc(0, -1, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8a6d3b';
      ctx.beginPath();
      ctx.arc(0, -12, 6, Math.PI, 0);
      ctx.stroke();
    } else if (item === 'letter') {
      ctx.fillStyle = '#f2ead8';
      ctx.fillRect(-12, -14, 24, 28);
      ctx.strokeStyle = '#8b93a3';
      ctx.beginPath();
      ctx.moveTo(-7, -5);
      ctx.lineTo(7, -5);
      ctx.moveTo(-7, 2);
      ctx.lineTo(7, 2);
      ctx.moveTo(-7, 9);
      ctx.lineTo(3, 9);
      ctx.stroke();
      ctx.fillStyle = '#a34a3a';
      ctx.beginPath();
      ctx.arc(7, 9, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (item === 'key') {
      ctx.strokeStyle = '#c8a24a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-6, 0, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(1, 0);
      ctx.lineTo(16, 0);
      ctx.moveTo(11, 0);
      ctx.lineTo(11, 7);
      ctx.moveTo(16, 0);
      ctx.lineTo(16, 7);
      ctx.stroke();
    } else if (item === 'lens') {
      ctx.strokeStyle = '#9fb4c8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(242, 201, 76, 0.7)';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (item === 'sardines') {
      ctx.fillStyle = '#c8ccd4';
      ctx.fillRect(-14, -8, 28, 16);
      ctx.fillStyle = '#8a6d3b';
      ctx.fillRect(-10, -4, 20, 4);
      ctx.fillStyle = '#3b5a7a';
      ctx.beginPath();
      ctx.ellipse(0, 2, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (item === 'oil') {
      ctx.fillStyle = '#7a6a4a';
      ctx.fillRect(-10, -10, 20, 24);
      ctx.fillRect(-4, -18, 8, 8);
      ctx.strokeStyle = '#7a6a4a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(10, -6);
      ctx.quadraticCurveTo(18, -12, 14, -2);
      ctx.stroke();
    } else if (item === 'crank') {
      ctx.strokeStyle = '#c8a24a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(14, -12);
      ctx.moveTo(14, -12);
      ctx.lineTo(14, -2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawInventory(state) {
    ctx.fillStyle = PALETTE.inventoryBg;
    ctx.fillRect(0, FIELD.inventoryTop, FIELD.width, FIELD.height - FIELD.inventoryTop);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, FIELD.inventoryTop, FIELD.width, 2);
    text('Pack', 24, FIELD.inventoryTop + 58, 20, PALETTE.muted, 'left', UI_FONT);
    const firstX = 110;
    for (let i = 0; i < 7; i += 1) {
      const x = firstX + i * (INVENTORY_SLOT + INVENTORY_GAP);
      const y = FIELD.inventoryTop + 10;
      const item = state.inventory[i];
      ctx.fillStyle = PALETTE.slotBg;
      ctx.fillRect(x, y, INVENTORY_SLOT, INVENTORY_SLOT);
      ctx.strokeStyle = item === state.selected ? PALETTE.selected : PALETTE.slotEdge;
      ctx.lineWidth = item === state.selected ? 3 : 1;
      ctx.strokeRect(x, y, INVENTORY_SLOT, INVENTORY_SLOT);
      if (item) {
        drawItemIcon(item, x + INVENTORY_SLOT / 2, y + INVENTORY_SLOT / 2 - 8, 44);
        ctx.font = `12px ${UI_FONT}`;
        ctx.fillStyle = PALETTE.text;
        ctx.textAlign = 'center';
        ctx.fillText(ITEMS[item].name, x + INVENTORY_SLOT / 2, y + INVENTORY_SLOT - 8);
      }
    }
    // Hint line on the right.
    ctx.font = `15px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.textAlign = 'right';
    const hint = state.selected
      ? `Using ${ITEMS[state.selected].name} — click a hotspot, or click it again to put it away.`
      : 'Click things to look closer. Tab moves between them, Enter uses them.';
    ctx.fillText(hint, FIELD.width - 24, FIELD.inventoryTop + 58);
  }

  function drawDialogue(state) {
    ctx.fillStyle = PALETTE.dialogueBg;
    ctx.fillRect(0, FIELD.dialogueTop, FIELD.width, FIELD.dialogueBottom - FIELD.dialogueTop);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, FIELD.dialogueTop, FIELD.width, 2);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `600 20px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(state.dialogue.speaker, 24, FIELD.dialogueTop + 30);
    ctx.font = `21px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    const lines = wrapText(ctx, state.dialogue.text, FIELD.width - 48);
    for (let i = 0; i < Math.min(lines.length, 2); i += 1) {
      ctx.fillText(lines[i], 24, FIELD.dialogueTop + 62 + i * 26);
    }
  }

  function drawScene(state, t, random) {
    if (state.scene === 'cottage') drawCottage(ctx, random, state, t);
    else if (state.scene === 'garden') drawGarden(ctx, random, state, t);
    else drawLampRoom(ctx, random, state, t);
    drawPlayer(ctx, state.playerX, t, state.targetX !== null);
    drawHotspots(state, t);
    // Scene title, top left.
    ctx.fillStyle = 'rgba(16, 19, 28, 0.55)';
    ctx.fillRect(0, 0, 460, 58);
    text(SCENES[state.scene].name, 24, 28, 26, PALETTE.text, 'left', FONT);
    text(SCENES[state.scene].subtitle, 24, 50, 15, PALETTE.muted, 'left', UI_FONT);
    // Objective, top right.
    const lamp = lampState(state);
    const objective = lamp === 'lit'
      ? 'The lamp burns!'
      : lamp === 'ready'
        ? 'Light the lamp!'
        : state.flags.lensIn && state.flags.oilIn
          ? 'Wind the crank, then light the lamp.'
          : state.flags.lensIn
            ? 'The lens is in. Fill the lamp with oil.'
            : state.flags.drawerOpen
              ? 'Find oil, and the crank handle the gull stole.'
              : 'Find what Tomas left behind.';
    ctx.font = `16px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.gold;
    ctx.textAlign = 'right';
    ctx.fillText('Goal: ' + objective, FIELD.width - 24, 34);
    ctx.font = `15px ${UI_FONT}`;
    ctx.fillStyle = 'rgba(242, 234, 216, 0.7)';
    ctx.fillText(isMuted() ? 'Sound off (M)' : 'Sound on (M)', FIELD.width - 24, 500);
  }

  function drawPanel(title, lines, prompt, accent) {
    const width = 760;
    const wrapped = [];
    ctx.font = `21px ${FONT}`;
    for (const line of lines) {
      if (line === '') wrapped.push('');
      else wrapped.push(...wrapText(ctx, line, width - 80));
    }
    const height = 200 + wrapped.length * 34;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    ctx.fillStyle = 'rgba(16, 19, 28, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = accent || PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, width, height);
    ctx.textAlign = 'center';
    ctx.font = `52px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(title, FIELD.width / 2, y + 84);
    ctx.font = `21px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    for (let i = 0; i < wrapped.length; i += 1) {
      ctx.fillText(wrapped[i], FIELD.width / 2, y + 140 + i * 34);
    }
    ctx.font = `600 22px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(prompt, FIELD.width / 2, y + height - 36);
  }

  /** Paint one frame: the scene, the dialogue bar and the inventory, or a panel screen. */
  function draw(state, screen, t, random) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, width, height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (screen === SCREEN_TITLE) {
      drawGarden(ctx, random, state, t);
      drawPanel(TITLE, [SUBTITLE, '', INTRO, ''], 'Click or press Space to begin', PALETTE.gold);
      return;
    }
    if (screen === SCREEN_END) {
      drawLampRoom(ctx, random, state, t);
      const minutes = Math.floor(state.seconds / 60);
      const secs = Math.floor(state.seconds % 60);
      const timeText = `Mira lit the lamp in ${minutes}m ${String(secs).padStart(2, '0')}s, in ${state.clicks} clicks.`;
      drawPanel(DIALOGUE.endingTitle, [DIALOGUE.endingLine1, DIALOGUE.endingLine2, '', timeText], DIALOGUE.endingPrompt, PALETTE.gold);
      return;
    }
    drawScene(state, t, random);
    drawDialogue(state);
    drawInventory(state);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toField };
}
