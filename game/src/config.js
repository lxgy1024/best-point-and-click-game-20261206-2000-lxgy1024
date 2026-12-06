// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
// Layout: scene 0-512, dialogue bar 512-616, inventory strip 616-720.
export const FIELD = { width: 1280, height: 720, sceneBottom: 512, dialogueTop: 512, dialogueBottom: 616, inventoryTop: 616 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Mira, the keeper's apprentice: how fast she walks across a scene. */
export const PLAYER = { width: 46, height: 96, speed: 260 };

export const PALETTE = {
  backdrop: '#10131c',
  duskTop: '#2b3a67',
  duskMid: '#7a5a7e',
  duskLow: '#e08a5a',
  sea: '#274b63',
  seaDark: '#1a3247',
  cottageWall: '#6b4a35',
  cottageWallDark: '#54382a',
  floor: '#7a5a3c',
  floorDark: '#64482f',
  panel: '#1c2230',
  panelEdge: '#3a4358',
  text: '#f2ead8',
  muted: '#b8ac93',
  gold: '#f2c94c',
  accent: '#ff9d5c',
  hotspot: '#ffd97a',
  dialogueBg: '#232a3a',
  inventoryBg: '#171d2a',
  slotBg: '#232b3d',
  slotEdge: '#46536e',
  selected: '#f2c94c',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fastest) finish is kept between visits (this browser only). */
export const BEST_KEY = 'gull-rock.best-seconds';
