// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between three screens: title, play and ending.
//
// ?seed=N fixes the sky. ?shot=start|play|end (with &seed=N) stages that scene instead
// of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createState, startGame, stepFixed, SCREEN_TITLE, SCREEN_END } from './state.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { playClick, playChime, playFanfare, toggleMuted, isMuted } from './audio.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState();
const renderer = createRenderer(canvas);
const random = createRandom(seed);

function runShot(name) {
  const scene = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen, performance.now() / 1000, random);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let lastClicks = 0;
  let lastLit = false;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function begin() {
    if (state.screen === SCREEN_TITLE) {
      startGame(state);
      announce('Playing. Light the lamp before the Waverley reaches the rocks.');
    } else if (state.screen === SCREEN_END) {
      startGame(state);
      announce('Playing. Light the lamp before the Waverley reaches the rocks.');
    }
  }

  createInput(canvas, renderer, state, begin);
  // A read-only handle for automated play-testing (screenshots and the full
  // solution-path test drive the real game through this).
  window.__game = state;

  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyM') {
      const muted = toggleMuted();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
  });

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      stepFixed(state);
      accumulator -= STEP;
    }
    // Sounds follow the state, not the click: a new item or flag chimes.
    if (state.clicks !== lastClicks) {
      lastClicks = state.clicks;
      playClick();
      if (state.flags.lensIn || state.flags.oilIn || state.flags.crankWound || state.flags.gullFed) playChime();
    }
    if (state.flags.lit && !lastLit) {
      lastLit = true;
      playFanfare();
      announce('The lamp is lit. Gull Rock shines again.');
    }
    renderer.draw(state, state.screen, now / 1000, random);
  }

  announce('The Last Light of Gull Rock. Press Space or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
