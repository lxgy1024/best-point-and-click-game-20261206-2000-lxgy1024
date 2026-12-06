// The screenshot scenes behind ?shot=start|play|end. Each one sets the real game state
// to a moment a player could reach, so the frame is what the game really looks like
// and the same seed always gives the same frame.
import { DIALOGUE } from './story.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './state.js';

/**
 * Set `state` to the named scene (start, play or end; any other name is start) and
 * return the screen to draw.
 */
export function stageShot(name, state) {
  if (name === 'play') {
    // Mid-game: Mira has the key and the lens, the sardines and the oil, and is
    // standing in the garden eyeing the gull — six objects in her pack.
    state.screen = SCREEN_PLAY;
    state.scene = 'garden';
    state.playerX = 780;
    state.inventory = ['lantern', 'letter', 'key', 'lens', 'sardines', 'oil'];
    state.flags = { keyFound: true, drawerOpen: true, sardinesTaken: true, oilTaken: true };
    state.dialogue = { speaker: 'Captain the gull', text: DIALOGUE.gullFirst };
    state.hovered = 'gull';
    state.focused = 'gull';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    // The lamp is lit and the Waverley is safe: the ending screen.
    state.screen = SCREEN_END;
    state.scene = 'lamp';
    state.playerX = 670;
    state.inventory = ['lantern', 'letter'];
    state.flags = { keyFound: true, drawerOpen: true, sardinesTaken: true, oilTaken: true, gullFed: true, lensIn: true, oilIn: true, crankWound: true, lit: true };
    state.seconds = 274;
    state.clicks = 31;
    state.dialogue = { speaker: 'Mira', text: DIALOGUE.lampLit };
    return { screen: SCREEN_END };
  }
  // Start: the cottage at dusk, Mira's pack holding her lantern and Tomas's letter,
  // the rug's marker glowing — the first puzzle is right in front of her.
  state.screen = SCREEN_PLAY;
  state.scene = 'cottage';
  state.playerX = 450;
  state.inventory = ['lantern', 'letter'];
  state.flags = {};
  state.dialogue = {
    speaker: 'Mira',
    text: 'Dusk on Gull Rock. Old Tomas is gone, the lamp is dark, and the Waverley will pass the rocks before dawn. First: find what Tomas left behind.',
  };
  state.hovered = 'rug';
  state.focused = 'rug';
  return { screen: SCREEN_PLAY };
}

export { SCREEN_TITLE };
