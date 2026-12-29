"use strict";
/* AI skip: picks a shot (draw / guard / takeout) and calls the weight. */
window.Frostline = window.Frostline || {};

Frostline.AI = (function () {
  var S = Frostline.SHEET, Score = Frostline.Score;
  var FRICTION = 62;

  function speedForDistance(dist, extra) {
    return Math.sqrt(2 * FRICTION * Math.max(dist + (extra || 0), 10));
  }
  function gauss(scale) { return (Math.random() + Math.random() - 1) * scale; }

  /* state: {stones, stonesLeft:{player,ai}, hammer}
     Returns {angle, speed, curl, call} for the AI delivery. */
  function chooseShot(state) {
    var stones = state.stones.filter(function (s) { return !s.removed; });
    var shot = Score.shotStone(stones);
    var lastStone = state.stonesLeft.ai === 1;
    var tx, ty, extra, call;

    if (shot && shot.team === "player" && (lastStone || Math.random() < 0.72)) {
      // Takeout: hit the shot rock nose-on with extra weight.
      tx = shot.x; ty = shot.y; extra = 150; call = "Takeout!";
    } else if (shot && shot.team === "ai" && !lastStone && Math.random() < (state.hammer === "ai" ? 0.45 : 0.65)) {
      // Guard our shot rock.
      tx = S.houseX - S.houseRadii[0] - 70; ty = shot.y + gauss(14);
      extra = 0; call = "Guard up.";
    } else {
      // Draw toward the button, offset to avoid existing stones.
      tx = S.houseX + gauss(26); ty = S.houseY + gauss(30);
      extra = 6; call = lastStone ? "Draw for the point…" : "Drawing in.";
    }
    var dx = tx - S.hackX, dy = ty - S.centreY;
    var dist = Math.hypot(dx, dy);
    var curl = (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.4);
    // Aim wide of the target to allow for the curl bringing it back.
    var angle = Math.atan2(dy, dx) + curl * 0.028 + gauss(0.006);
    var speed = speedForDistance(dist, extra) * (1 + gauss(0.035));
    return { angle: angle, speed: speed, curl: curl, call: call };
  }
  return { chooseShot: chooseShot, speedForDistance: speedForDistance };
})();
