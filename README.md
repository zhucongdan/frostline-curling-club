# Frostline Curling Club

An original, fully offline browser curling game built for the make.fun
bounty "Make the best curling game". No build step, no network requests —
open `game/index.html` in a desktop browser (or serve `game/` with any
static file server) and play.

## How to play

You (red) vs the AI Rivals (blue), 3 ends, 4 stones each per end.
The team with the hammer throws last; scoring the end hands the hammer over.

- **Aim** — move the mouse on the ice; ←/→ fine-tunes the angle.
  The dotted line previews the curling path.
- **Rotation** — slider or A/D sets curl (left/right). More rotation
  bends the stone late in its slide.
- **Weight** — hold SPACE (or the gold button / mouse) to charge the
  power bar, release to deliver. Guard ≈ low, draw to the house ≈ mid,
  takeout ≈ high.
- **Sweep** — while your stone slides, wiggle the mouse fast or hold S.
  Sweeping cuts friction (stone travels farther) and straightens the line.
- **Scoring** — only the team whose stone is closest to the button scores,
  one point per stone closer than the rival's best. The gold dashed ring
  marks the current shot rock.
- **R** or "New match" restarts.

The AI skip calls draws, guards and takeouts depending on who is lying shot.

## Structure

```
game/
  index.html        page shell + scoreboard + controls
  css/style.css     rink-side UI styling
  js/physics.js     friction, curl, collisions, out-of-play
  js/score.js       house scoring + shot rock
  js/ai.js          AI shot selection (draw / guard / takeout)
  js/render.js      canvas rendering: ice, house, stones, brush trail
  js/input.js       mouse/keyboard aim, charge, sweep detection
  js/main.js        match flow: ends, turns, hammer, settlement
screenshots/        real browser renders of the game
LICENSE             MIT
```

`game/index.html?demo=1` loads a preset end-2 house battle with a sweeping
stone and brush trail (used for the screenshots; still rendered by the
game's own code).

## Status

Local work only — not yet submitted. Still needed for a make.fun entry:
public GitHub repository, Solana wallet binding + signature, the AI session
transcript, and the kit's `main.ts` / `vendor/makefun-game.ts` dossier files.

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/zhucongdan/frostline-curling-club/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/zhucongdan/frostline-curling-club/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
