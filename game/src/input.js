// Input only: mouse clicks and keyboard, translated into game intents. Clicking a
// hotspot walks Mira to it and then uses it; clicking the floor just walks there;
// clicking an inventory slot selects that item. Tab cycles hotspots, Enter uses the
// focused one, arrow keys walk, number keys pick inventory items, Space starts.
import { FIELD } from './config.js';
import { SCENES } from './story.js';
import { clickFloor, clickHotspot, resolveInventoryClick } from './state.js';

const INVENTORY_SLOT = 84;
const INVENTORY_GAP = 10;
const INVENTORY_FIRST_X = 110;

export function hotspotAt(state, x, y) {
  if (y > FIELD.sceneBottom) return null;
  const scene = SCENES[state.scene];
  for (const hotspot of scene.hotspots) {
    if (x >= hotspot.x && x <= hotspot.x + hotspot.w && y >= hotspot.y && y <= hotspot.y + hotspot.h) return hotspot;
  }
  return null;
}

export function inventoryIndexAt(x, y) {
  if (y < FIELD.inventoryTop + 10 || y > FIELD.inventoryTop + 10 + INVENTORY_SLOT) return -1;
  const offset = x - INVENTORY_FIRST_X;
  if (offset < 0) return -1;
  const slot = Math.floor(offset / (INVENTORY_SLOT + INVENTORY_GAP));
  if (slot > 6) return -1;
  if (offset - slot * (INVENTORY_SLOT + INVENTORY_GAP) > INVENTORY_SLOT) return -1;
  return slot;
}

export function createInput(canvas, renderer, state, onStart) {
  function updateHover(event) {
    const point = renderer.toField(event.clientX, event.clientY);
    const hotspot = state.screen === 'play' ? hotspotAt(state, point.x, point.y) : null;
    state.hovered = hotspot ? hotspot.id : null;
    const slot = state.screen === 'play' ? inventoryIndexAt(point.x, point.y) : -1;
    const overItem = slot >= 0 && slot < state.inventory.length;
    canvas.style.cursor = hotspot || overItem ? 'pointer' : 'default';
  }

  function handleClick(event) {
    if (state.screen !== 'play') {
      onStart();
      return;
    }
    const point = renderer.toField(event.clientX, event.clientY);
    const slot = inventoryIndexAt(point.x, point.y);
    if (slot >= 0 && slot < state.inventory.length) {
      resolveInventoryClick(state, state.inventory[slot]);
      return;
    }
    const hotspot = hotspotAt(state, point.x, point.y);
    if (hotspot) {
      clickHotspot(state, hotspot);
      return;
    }
    if (point.y < FIELD.sceneBottom) clickFloor(state, point.x);
  }

  function focusNext(direction) {
    const scene = SCENES[state.scene];
    const ids = scene.hotspots.map((h) => h.id);
    let index = ids.indexOf(state.focused);
    index = index === -1 ? (direction > 0 ? 0 : ids.length - 1) : (index + direction + ids.length) % ids.length;
    state.focused = ids[index];
    state.hovered = null;
  }

  function handleKey(event) {
    if (state.screen !== 'play') {
      if (event.code === 'Space' || event.code === 'Enter') {
        event.preventDefault();
        onStart();
      }
      return;
    }
    if (event.code === 'Tab') {
      event.preventDefault();
      focusNext(event.shiftKey ? -1 : 1);
      return;
    }
    if (event.code === 'Enter' || event.code === 'Space') {
      event.preventDefault();
      const scene = SCENES[state.scene];
      const hotspot = scene.hotspots.find((h) => h.id === state.focused) || scene.hotspots[0];
      if (hotspot) clickHotspot(state, hotspot);
      return;
    }
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
      event.preventDefault();
      clickFloor(state, state.playerX - 120);
      return;
    }
    if (event.code === 'ArrowRight' || event.code === 'KeyD') {
      event.preventDefault();
      clickFloor(state, state.playerX + 120);
      return;
    }
    if (event.code === 'Escape') {
      state.selected = null;
      state.focused = null;
      return;
    }
    const digit = /^Digit([1-7])$/.exec(event.code);
    if (digit) {
      const index = Number(digit[1]) - 1;
      if (index < state.inventory.length) resolveInventoryClick(state, state.inventory[index]);
    }
  }

  canvas.addEventListener('mousemove', updateHover);
  canvas.addEventListener('click', handleClick);
  window.addEventListener('keydown', handleKey);
  return { updateHover };
}
