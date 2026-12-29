"use strict";
/* Frostline physics: sliding friction, curl, stone collisions. */
window.Frostline = window.Frostline || {};

Frostline.SHEET = {
  width: 1220, height: 560,
  iceLeft: 36, iceRight: 1184, iceTop: 34, iceBottom: 526,
  hackX: 150, centreY: 280,
  houseX: 1008, houseY: 280,
  houseRadii: [122, 82, 44, 15],       // 12ft, 8ft, 4ft, button
  hogLineX: 430, teeLineX: 1008, backLineX: 1146,
  stoneRadius: 17
};

Frostline.Physics = (function () {
  var S = Frostline.SHEET;
  var BASE_FRICTION = 62;        // px/s^2 deceleration on clean ice
  var SWEPT_FRICTION = 44;       // sweeping roughly halves friction
  var CURL_STRENGTH = 13;        // lateral accel at full rotation, grows as stone slows
  var RESTITUTION = 0.92;        // granite-on-granite is lively

  function makeStone(team, x, y) {
    return { team: team, x: x, y: y, vx: 0, vy: 0, curl: 0,
             angle: Math.random() * Math.PI * 2, spin: 0,
             moving: false, removed: false, swept: false };
  }

  function speed(stone) { return Math.hypot(stone.vx, stone.vy); }

  function stepStone(stone, dt, sweeping) {
    var v = speed(stone);
    if (v <= 0) { stone.moving = false; return; }
    var friction = sweeping ? SWEPT_FRICTION : BASE_FRICTION;
    // Curl: lateral acceleration perpendicular to travel, stronger late.
    var curlFactor = stone.curl * CURL_STRENGTH * (1.6 - Math.min(v, 320) / 320);
    if (sweeping) curlFactor *= 0.45;               // sweeping straightens the line
    var px = -stone.vy / v, py = stone.vx / v;      // left-hand perpendicular
    stone.vx += px * curlFactor * dt;
    stone.vy += py * curlFactor * dt;
    // Friction opposes motion.
    var nv = Math.max(0, speed(stone) - friction * dt);
    if (nv < 4) nv = 0;
    if (nv === 0) { stone.vx = 0; stone.vy = 0; stone.moving = false; stone.curl = 0; return; }
    var scale = nv / speed(stone);
    stone.vx *= scale; stone.vy *= scale;
    stone.x += stone.vx * dt;
    stone.y += stone.vy * dt;
    stone.angle += stone.spin * dt;
    stone.spin *= (1 - 0.25 * dt);
    stone.swept = !!sweeping;
  }

  function collide(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var dist = Math.hypot(dx, dy), min = S.stoneRadius * 2;
    if (dist === 0 || dist >= min) return false;
    var nx = dx / dist, ny = dy / dist;
    // Separate overlap, split by who is moving.
    var overlap = min - dist;
    var aMove = speed(a) > 0, bMove = speed(b) > 0;
    if (aMove && !bMove) { a.x -= nx * overlap; a.y -= ny * overlap; }
    else if (bMove && !aMove) { b.x += nx * overlap; b.y += ny * overlap; }
    else { a.x -= nx * overlap / 2; a.y -= ny * overlap / 2;
           b.x += nx * overlap / 2; b.y += ny * overlap / 2; }
    // Equal-mass elastic exchange along the normal.
    var avn = a.vx * nx + a.vy * ny, bvn = b.vx * nx + b.vy * ny;
    if (avn - bvn <= 0) return true;
    var impulse = (avn - bvn) * RESTITUTION;
    a.vx -= impulse * nx; a.vy -= impulse * ny;
    b.vx += impulse * nx; b.vy += impulse * ny;
    b.curl = a.curl * 0.35; a.curl *= 0.55;
    a.spin += (Math.random() - 0.5) * 2; b.spin += (Math.random() - 0.5) * 3;
    a.moving = speed(a) > 1; b.moving = speed(b) > 1;
    return true;
  }

  function outOfPlay(stone) {
    return stone.x > S.backLineX + S.stoneRadius ||
           stone.y < S.iceTop - 6 || stone.y > S.iceBottom + 6 ||
           stone.x < S.iceLeft - 40;
  }

  function stepAll(stones, dt, sweepingTeam) {
    var sub = 4, sdt = dt / sub, i, j;
    for (var k = 0; k < sub; k++) {
      for (i = 0; i < stones.length; i++) {
        var st = stones[i];
        if (!st.removed && speed(st) > 0) stepStone(st, sdt, sweepingTeam === st.team && st.moving);
      }
      for (i = 0; i < stones.length; i++) for (j = i + 1; j < stones.length; j++) {
        if (!stones[i].removed && !stones[j].removed) collide(stones[i], stones[j]);
      }
    }
    stones.forEach(function (st) {
      if (!st.removed && speed(st) === 0 && outOfPlay(st)) st.removed = true;
      if (!st.removed && speed(st) > 0 && (st.y < S.iceTop - 30 || st.y > S.iceBottom + 30)) {
        st.removed = true; st.vx = st.vy = 0; st.moving = false;
      }
    });
  }

  function anyMoving(stones) {
    return stones.some(function (st) { return !st.removed && speed(st) > 0.5; });
  }

  return { makeStone: makeStone, stepAll: stepAll, anyMoving: anyMoving, speed: speed };
})();
