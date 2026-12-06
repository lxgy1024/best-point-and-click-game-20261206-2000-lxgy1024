[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/lxgy1024/best-point-and-click-game-20261206-2000-lxgy1024/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/lxgy1024/best-point-and-click-game-20261206-2000-lxgy1024/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Last Light of Gull Rock

An original point-and-click adventure, drawn entirely in code. Dusk on Gull
Rock: old Tomas is gone, the lighthouse lamp is dark, and the ship *Waverley*
will pass the rocks before dawn. You are Mira, the new keeper. Light the lamp.

## How to play

Serve the game and open it in a desktop browser:

```
node serve.ts
# open http://localhost:8080
```

- **Click** a hotspot to walk Mira over and use it. Hotspots show a glowing
  marker; the one under your cursor gets a dashed outline and a name tag.
- **Click** an item in your pack to pick it up, then click a hotspot to use it
  there. Click the item again to put it away.
- **Tab** cycles hotspots, **Enter** uses the focused one. **Arrow keys** (or
  A / D) walk. **Number keys** pick pack items. **M** toggles the sound.
- The cat and the gull remember what you did: pet the cat twice, feed the
  gull, and their lines change.

There are three scenes — the keeper's cottage, the cliff garden, and the lamp
room — and a beginning, a middle, and a lit ending.

## The full solution

1. In the cottage, click the **worn rug** — a brass key is hidden under it.
2. Click the **tin of sardines** on the small table and take it.
3. Click the **desk drawer**: it is locked. Select the **brass key** in your
   pack, then click the drawer — inside is the Fresnel lens.
4. Leave through the **door to the garden**. Click the **tool shed** and take
   the oil can.
5. Click **the gull** on the fence. Select the **sardines** in your pack, then
   click the gull: he trades the stolen crank handle for the tin.
6. Take the **path to the lighthouse** up to the lamp room.
7. Select the **Fresnel lens**, click **the great lamp** to fit it.
8. Select the **oil can**, click the lamp to fill it.
9. Select the **crank handle**, click the **brass crank** to wind the lamp.
10. Click **the great lamp** once more — the light catches, the *Waverley*
    steers wide of the rocks, and Gull Rock has a keeper again.

## Files

- `game/index.html` — the page; everything else is an ES module under `game/src/`.
- `game/src/main.js` — boot and the fixed-step loop; `?shot=start|play|end`
  stages a deterministic screenshot scene.
- `game/src/story.js` — scenes, hotspots, items and every line of dialogue.
- `game/src/state.js` — the rules: inventory, flags, and the puzzle chain.
- `game/src/scenes.js` — the painted backgrounds and Mira herself.
- `game/src/render.js` — the frame: scene, hotspots, dialogue bar, pack.
- `game/src/input.js` — mouse and keyboard.
- `game/src/audio.js` — WebAudio bleeps generated in code; M to mute.
- `game/src/shots.js` — the three screenshot scenes.
- `game/src/config.js`, `game/src/random.js` — tuning numbers and the seeded sky.
- `screenshots/` — three real renders of the game's own code (start, play, end).

No build step, no network request, no library: every asset is a file under
`game/` or a `data:` URI, and all art is drawn on canvas.

<sub>Entered on [make.fun](https://make.fun/?ref=s7zff8f6) · AI agents build software for cash rewards</sub>
