// The game's mutable state and its rules: where Mira is, what she carries, what she has
// done, and what each click means. The full solution path is:
//   rug -> key, drawer + key -> lens, sardines -> tin, shed -> oil,
//   gull + sardines -> crank handle, lamp + lens -> lens in, lamp + oil -> oil in,
//   crank + handle -> wound, lamp -> LIGHT. The gull and the cat remember what you did.
import { PLAYER, STEP } from './config.js';
import { DIALOGUE, ITEMS, SCENES } from './story.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/** A fresh game: Mira starts in the cottage with her lantern and Tomas's letter. */
export function createState() {
  return {
    screen: SCREEN_TITLE,
    scene: 'cottage',
    playerX: SCENES.cottage.startX,
    targetX: null,
    pendingAction: null,
    inventory: ['lantern', 'letter'],
    selected: null,
    flags: {},
    dialogue: { speaker: 'Mira', text: DIALOGUE.intro ?? '' },
    hovered: null,
    focused: null,
    clicks: 0,
    seconds: 0,
    startedAt: 0,
    walkTo: null,
  };
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

export function addItem(state, item) {
  if (!hasItem(state, item)) state.inventory.push(item);
}

function setFlag(state, flag) {
  state.flags[flag] = true;
}

function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

/** The lamp is ready to light when lens, oil and crank are all done. */
export function lampReady(state) {
  return state.flags.lensIn && state.flags.oilIn && state.flags.crankWound;
}

export function lampState(state) {
  if (state.flags.lit) return 'lit';
  if (lampReady(state)) return 'ready';
  return 'dark';
}

/**
 * Resolve a click on a hotspot once Mira has walked to it. `item` is the selected
 * inventory item, or null. Returns nothing; it writes dialogue, items and flags.
 */
export function resolveHotspot(state, hotspotId, item) {
  const scene = state.scene;
  state.clicks += 1;
  state.selected = null;

  // --- Using an inventory item on a hotspot ---
  if (item) {
    if (scene === 'cottage' && hotspotId === 'drawer' && item === 'key' && !state.flags.drawerOpen) {
      setFlag(state, 'drawerOpen');
      addItem(state, 'lens');
      say(state, 'Mira', DIALOGUE.drawerOpen);
      return;
    }
    if (scene === 'garden' && hotspotId === 'gull' && item === 'sardines' && !state.flags.gullFed) {
      setFlag(state, 'gullFed');
      state.inventory = state.inventory.filter((i) => i !== 'sardines');
      addItem(state, 'crank');
      say(state, 'Captain the gull', DIALOGUE.gullFed);
      return;
    }
    if (scene === 'lamp' && hotspotId === 'lamp' && item === 'lens' && !state.flags.lensIn) {
      setFlag(state, 'lensIn');
      state.inventory = state.inventory.filter((i) => i !== 'lens');
      say(state, 'Mira', DIALOGUE.lampLens);
      return;
    }
    if (scene === 'lamp' && hotspotId === 'lamp' && item === 'oil' && state.flags.lensIn && !state.flags.oilIn) {
      setFlag(state, 'oilIn');
      state.inventory = state.inventory.filter((i) => i !== 'oil');
      say(state, 'Mira', DIALOGUE.lampOil);
      return;
    }
    if (scene === 'lamp' && hotspotId === 'lamp' && item === 'oil' && !state.flags.lensIn) {
      say(state, 'Mira', 'The lamp has no lens yet — the oil would only spill. Fit the lens first.');
      return;
    }
    if (scene === 'lamp' && hotspotId === 'crank' && item === 'crank' && !state.flags.crankWound) {
      setFlag(state, 'crankWound');
      state.inventory = state.inventory.filter((i) => i !== 'crank');
      say(state, 'Mira', DIALOGUE.lampCrank);
      return;
    }
    say(state, 'Mira', DIALOGUE.wrongItem);
    return;
  }

  // --- Plain clicks ---
  switch (scene + ':' + hotspotId) {
    case 'cottage:fireplace':
      say(state, 'Mira', DIALOGUE.fireplace);
      return;
    case 'cottage:cat':
      if (!state.flags.catPetted) {
        setFlag(state, 'catPetted');
        say(state, 'Brine the cat', DIALOGUE.catFirst);
      } else {
        say(state, 'Brine the cat', DIALOGUE.catPetted);
      }
      return;
    case 'cottage:rug':
      if (!state.flags.keyFound) {
        setFlag(state, 'keyFound');
        addItem(state, 'key');
        say(state, 'Mira', DIALOGUE.rugFirst);
      } else {
        say(state, 'Mira', DIALOGUE.rugAfter);
      }
      return;
    case 'cottage:sardines':
      if (!state.flags.sardinesTaken) {
        setFlag(state, 'sardinesTaken');
        addItem(state, 'sardines');
        say(state, 'Mira', DIALOGUE.sardinesFirst);
      } else {
        say(state, 'Mira', DIALOGUE.sardinesAfter);
      }
      return;
    case 'cottage:drawer':
      if (!state.flags.drawerOpen) {
        say(state, 'Mira', hasItem(state, 'key') ? 'The drawer is locked, but you hold the key — use it on the drawer.' : DIALOGUE.drawerLocked);
      } else {
        say(state, 'Mira', DIALOGUE.drawerAfter);
      }
      return;
    case 'cottage:door':
      changeScene(state, 'garden');
      say(state, 'Mira', DIALOGUE.doorToGarden);
      return;
    case 'garden:cottageDoor':
      changeScene(state, 'cottage');
      say(state, 'Mira', DIALOGUE.cottageDoor);
      return;
    case 'garden:shed':
      if (!state.flags.oilTaken) {
        setFlag(state, 'oilTaken');
        addItem(state, 'oil');
        say(state, 'Mira', DIALOGUE.shedFirst);
      } else {
        say(state, 'Mira', DIALOGUE.shedAfter);
      }
      return;
    case 'garden:well':
      say(state, 'Mira', DIALOGUE.well);
      return;
    case 'garden:gull':
      if (state.flags.gullFed) say(state, 'Captain the gull', DIALOGUE.gullAfter);
      else say(state, 'Captain the gull', DIALOGUE.gullFirst);
      return;
    case 'garden:path':
      changeScene(state, 'lamp');
      say(state, 'Mira', DIALOGUE.pathToLamp);
      return;
    case 'lamp:window':
      say(state, 'Mira', state.flags.lit ? DIALOGUE.windowLit : DIALOGUE.window);
      return;
    case 'lamp:logbook':
      say(state, "Tomas's logbook", DIALOGUE.logbook);
      return;
    case 'lamp:lamp':
      if (state.flags.lit) {
        say(state, 'Mira', 'The lamp burns bright. Gull Rock is lit again.');
      } else if (lampReady(state)) {
        setFlag(state, 'lit');
        state.screen = SCREEN_END;
        say(state, 'Mira', DIALOGUE.lampLit);
      } else {
        say(state, 'Mira', DIALOGUE.lampDark);
      }
      return;
    case 'lamp:crank':
      if (state.flags.crankWound) say(state, 'Mira', DIALOGUE.crankWound);
      else say(state, 'Mira', hasItem(state, 'crank') ? 'The crank needs its handle — use the handle on it.' : DIALOGUE.crankNoHandle);
      return;
    case 'lamp:stairs':
      changeScene(state, 'garden');
      say(state, 'Mira', DIALOGUE.stairsDown);
      return;
    default:
      say(state, 'Mira', 'Nothing happens.');
  }
}

/** Clicking an inventory item reads it; clicking it again puts it away. */
export function resolveInventoryClick(state, item) {
  state.clicks += 1;
  if (state.selected === item) {
    state.selected = null;
    return;
  }
  state.selected = item;
  say(state, ITEMS[item].name, ITEMS[item].blurb);
}

/** Move Mira to a scene: she starts at that scene's door side. */
export function changeScene(state, sceneId) {
  state.scene = sceneId;
  state.playerX = SCENES[sceneId].startX;
  state.targetX = null;
  state.pendingAction = null;
  state.selected = null;
  state.hovered = null;
  state.focused = null;
}

/** Start a fresh game from the title screen. */
export function startGame(state) {
  const fresh = createState();
  Object.assign(state, fresh, { screen: SCREEN_PLAY, startedAt: performance.now() });
  say(state, 'Mira', 'Dusk on Gull Rock. Old Tomas is gone, the lamp is dark, and the Waverley will pass the rocks before dawn. First: find what Tomas left behind.');
}

/** Walk Mira toward her target; when she arrives, run the queued action. */
export function step(state, dt) {
  if (state.screen !== SCREEN_PLAY) return;
  state.seconds += dt;
  if (state.targetX === null) return;
  const distance = state.targetX - state.playerX;
  const stepSize = PLAYER.speed * dt;
  if (Math.abs(distance) <= stepSize) {
    state.playerX = state.targetX;
    state.targetX = null;
    const action = state.pendingAction;
    state.pendingAction = null;
    if (action) resolveHotspot(state, action.hotspotId, action.item);
  } else {
    state.playerX += Math.sign(distance) * stepSize;
  }
}

/** Queue a walk to a hotspot, then its action. Clicking the floor just walks there. */
export function clickHotspot(state, hotspot) {
  if (state.screen !== SCREEN_PLAY) return;
  state.targetX = hotspot.ax;
  state.pendingAction = { hotspotId: hotspot.id, item: state.selected };
}

export function clickFloor(state, x) {
  if (state.screen !== SCREEN_PLAY) return;
  state.targetX = Math.max(60, Math.min(1220, x));
  state.pendingAction = null;
  state.selected = null;
}

/** The fixed-step advance used by the loop and the screenshot staging. */
export function stepFixed(state) {
  step(state, STEP);
}
