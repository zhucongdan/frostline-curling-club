"use strict";
/* End scoring: only the team with the closest stone scores, one point
   for each of its stones closer than the rival's best. */
window.Frostline = window.Frostline || {};

Frostline.Score = (function () {
  var S = Frostline.SHEET;

  function distanceToButton(stone) {
    return Math.hypot(stone.x - S.houseX, stone.y - S.houseY);
  }
  function inHouse(stone) {
    return !stone.removed && distanceToButton(stone) <= S.houseRadii[0] + S.stoneRadius;
  }
  function sortedInHouse(stones) {
    return stones.filter(inHouse).sort(function (a, b) {
      return distanceToButton(a) - distanceToButton(b);
    });
  }
  /* Returns {team: 'player'|'ai'|null, points, shotStone} for the end. */
  function scoreEnd(stones) {
    var ranked = sortedInHouse(stones);
    if (!ranked.length) return { team: null, points: 0, shotStone: null };
    var winner = ranked[0].team, points = 0;
    for (var i = 0; i < ranked.length && ranked[i].team === winner; i++) points++;
    return { team: winner, points: points, shotStone: ranked[0] };
  }
  /* Who is currently lying shot (for the live "shot rock" ring). */
  function shotStone(stones) {
    var ranked = sortedInHouse(stones);
    return ranked.length ? ranked[0] : null;
  }
  return { distanceToButton: distanceToButton, inHouse: inHouse,
           scoreEnd: scoreEnd, shotStone: shotStone };
})();
