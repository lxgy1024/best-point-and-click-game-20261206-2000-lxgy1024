// The story of "The Last Light of Gull Rock": every scene, hotspot, item and line of
// dialogue. This file holds data only; state.js decides what each click does.
export const TITLE = 'The Last Light of Gull Rock';
export const SUBTITLE = 'a point-and-click tale in three rooms';

export const INTRO =
  'Dusk on Gull Rock. Old Tomas is gone, the lamp is dark, and the ship Waverley will pass the rocks before dawn. Mira, the new keeper, must light the lamp.';

export const ITEMS = {
  lantern: { name: "Mira's lantern", blurb: 'Her own lantern. Its flame is steady, and it smells faintly of rain.' },
  letter: { name: "Tomas's letter", blurb: '"Mira — the lamp is yours now. The lens is in my desk. Oil in the shed. Mind the gull." — Tomas' },
  key: { name: 'Brass key', blurb: 'Small, brass, warm from the fire. It fits the desk drawer.' },
  lens: { name: 'Fresnel lens', blurb: 'A heavy ring of glass prisms. It turns a candle into a star.' },
  sardines: { name: 'Tin of sardines', blurb: 'Tomas always kept a tin for the gull. The gull knows it.' },
  oil: { name: 'Oil can', blurb: 'Lamp oil, sloshing gently. Enough for one long night.' },
  crank: { name: 'Crank handle', blurb: 'The handle that winds the lamp round. The gull had it in its nest.' },
};

/** Hotspot geometry lives in scene coordinates (1280 x 512). `mark` is where the pulsing dot sits. */
export const SCENES = {
  cottage: {
    name: "Keeper's Cottage",
    subtitle: 'Firelight, dust, and the smell of the sea.',
    startX: 640,
    hotspots: [
      { id: 'fireplace', label: 'Fireplace', x: 90, y: 180, w: 170, h: 250, ax: 175, ay: 300 },
      { id: 'cat', label: 'Brine the cat', x: 270, y: 375, w: 110, h: 80, ax: 325, ay: 405 },
      { id: 'rug', label: 'Worn rug', x: 480, y: 415, w: 240, h: 70, ax: 600, ay: 445 },
      { id: 'sardines', label: 'Tin of sardines', x: 740, y: 330, w: 120, h: 100, ax: 800, ay: 375 },
      { id: 'drawer', label: "Tomas's desk", x: 900, y: 200, w: 280, h: 230, ax: 1040, ay: 300 },
      { id: 'door', label: 'Door to the garden', x: 1190, y: 150, w: 80, h: 280, ax: 1230, ay: 300 },
    ],
  },
  garden: {
    name: 'Cliff Garden',
    subtitle: 'Wind, gulls, and the long path up to the light.',
    startX: 200,
    hotspots: [
      { id: 'cottageDoor', label: 'Back to the cottage', x: 10, y: 200, w: 80, h: 270, ax: 50, ay: 330 },
      { id: 'shed', label: 'Tool shed', x: 180, y: 220, w: 240, h: 250, ax: 300, ay: 330 },
      { id: 'well', label: 'Old well', x: 520, y: 280, w: 180, h: 190, ax: 610, ay: 360 },
      { id: 'gull', label: 'The gull', x: 800, y: 230, w: 130, h: 110, ax: 865, ay: 275 },
      { id: 'path', label: 'Path to the lighthouse', x: 1120, y: 200, w: 150, h: 270, ax: 1195, ay: 330 },
    ],
  },
  lamp: {
    name: 'Lamp Room',
    subtitle: 'Glass, brass, and the dark sea below.',
    startX: 640,
    hotspots: [
      { id: 'window', label: 'Window to the sea', x: 80, y: 90, w: 220, h: 210, ax: 190, ay: 190 },
      { id: 'logbook', label: "Tomas's logbook", x: 360, y: 300, w: 160, h: 170, ax: 440, ay: 380 },
      { id: 'lamp', label: 'The great lamp', x: 560, y: 80, w: 220, h: 350, ax: 670, ay: 250 },
      { id: 'crank', label: 'Brass crank', x: 880, y: 300, w: 140, h: 170, ax: 950, ay: 380 },
      { id: 'stairs', label: 'Stairs down', x: 1100, y: 300, w: 160, h: 170, ax: 1180, ay: 380 },
    ],
  },
};

/** Every line the game can say, keyed by event. state.js picks which one fits the moment. */
export const DIALOGUE = {
  // Cottage
  fireplace: 'The fire is low but alive. Tomas banked it before he left — he meant to come back.',
  fireplaceCold: 'Embers only. The cottage feels colder already.',
  catFirst: 'Brine the cat opens one green eye. "Mrrp." She has decided you may stay.',
  catPetted: 'Brine purrs like a small engine and butts your hand. A keeper is never truly alone here.',
  rugFirst: 'Under the rug: a brass key, warm from the hearth. Tomas hid things in plain sight.',
  rugAfter: 'Only dust and floorboards under the rug now.',
  sardinesFirst: 'A tin of sardines, Tomas’s standing bribe for the gull. You take it.',
  sardinesAfter: 'The tin is gone — it is in your pocket, smelling faintly of fish.',
  drawerLocked: 'The desk drawer is locked. Something heavy shifts inside when you shake it.',
  drawerOpen: 'The key turns! Inside: a Fresnel lens wrapped in cloth, and a note in Tomas’s hand.',
  drawerAfter: 'The drawer stands open. The lens is gone; only the note remains: "Oil in the shed."',
  doorToGarden: 'You step out into the salt wind. The lighthouse stands black against the dusk.',
  // Garden
  cottageDoor: 'Back inside, where the fire is.',
  shedFirst: 'The shed smells of rope and rain. On a hook hangs the oil can. You take it.',
  shedAfter: 'Coils of rope, a spare wick, and the hook where the oil can hung.',
  well: 'The old well is deep and dark. Your voice comes back changed: "...light... light..."',
  gullFirst: 'The gull — Tomas called him Captain — eyes your pocket. He has something brass in his nest.',
  gullFed: 'You open the sardines. Captain swoops, snatches the tin, and drops the crank handle at your feet. Fair trade.',
  gullAfter: 'Captain is busy with his sardines and ignores you entirely. Fair enough.',
  pathToLamp: 'You climb the winding path to the lighthouse, the sea loud below.',
  // Lamp room
  window: 'Far out, a light moves on the water — the Waverley, making for the rocks. There is still time. Barely.',
  windowLit: 'The Waverley steers wide around the rocks, safe in your beam. You did it.',
  logbook: '"Nov 12 — Lens cracked in the gale. New one in the desk. Nov 30 — The crank sticks; oil it. Dec 6 — Mira comes. Teach her everything."',
  lampDark: 'The great lamp sits dark and cold. It needs its lens, its oil, and a winding before it will burn.',
  lampLens: 'The lens slides home with a soft click. The glass catches the last of the dusk.',
  lampOil: 'You fill the lamp with oil. It glints, ready.',
  lampCrank: 'You fit the crank handle and wind. Gears wake up, one by one, and the lamp begins to turn.',
  lampReady: 'Lens in, oil full, crank wound. One thing left: light it.',
  lampLit: 'The lamp catches — and Gull Rock blazes back to life, throwing its beam across the sea!',
  crankNoHandle: 'The crank turns stiffly, then stops. Its handle is missing — the gull took it, of course.',
  crankWound: 'The crank is wound tight. The lamp turns slowly, waiting for its flame.',
  stairsDown: 'Down the spiral stairs, back to the garden.',
  // Item use failures
  wrongItem: 'That does not belong there.',
  useKeyOnDrawer: 'The key turns smoothly. The drawer is open.',
  needKey: 'Locked fast. The key must be somewhere in this cottage.',
  alreadyHave: 'You already carry that.',
  // Ending
  endingTitle: 'The Light Is Lit',
  endingLine1: 'The beam sweeps out over the black water, and the Waverley answers with three long blasts of her horn.',
  endingLine2: 'Somewhere below, Brine purrs, Captain sleeps, and Gull Rock has a keeper again.',
  endingPrompt: 'Press Space or click to play again',
};
