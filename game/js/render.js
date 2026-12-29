"use strict";
/* Canvas rendering: pebbled ice, house rings, granite stones, brush trail. */
window.Frostline = window.Frostline || {};

Frostline.Render = (function () {
  var S = Frostline.SHEET;
  var TEAM = {
    player: { main: "#d7263d", dark: "#8f1224", light: "#ff8fa0", name: "YOU" },
    ai:     { main: "#1d6fb8", dark: "#0f4472", light: "#8fd0ff", name: "AI" }
  };
  var pebbles = [];
  (function seedPebbles() {
    var seed = 1234567;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    for (var i = 0; i < 900; i++) pebbles.push({
      x: S.iceLeft + rnd() * (S.iceRight - S.iceLeft),
      y: S.iceTop + rnd() * (S.iceBottom - S.iceTop), r: 0.8 + rnd() * 1.8, a: 0.05 + rnd() * 0.12
    });
  })();

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function drawIce(ctx) {
    var g = ctx.createLinearGradient(0, S.iceTop, 0, S.iceBottom);
    g.addColorStop(0, "#eef7fc"); g.addColorStop(0.5, "#d9ecf6"); g.addColorStop(1, "#c9e2f0");
    ctx.fillStyle = "#8a5a33"; ctx.fillRect(0, 0, S.width, S.height);
    ctx.fillStyle = g;
    roundRect(ctx, S.iceLeft, S.iceTop, S.iceRight - S.iceLeft, S.iceBottom - S.iceTop, 14);
    ctx.fill();
    // skate scratches
    ctx.save(); ctx.clip();
    pebbles.forEach(function (p) {
      ctx.fillStyle = "rgba(255,255,255," + p.a + ")";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    });
    ctx.strokeStyle = "rgba(140,180,205,0.25)"; ctx.lineWidth = 1;
    for (var i = 0; i < 26; i++) {
      var y = S.iceTop + 14 + i * 19;
      ctx.beginPath(); ctx.moveTo(S.iceLeft + 8, y);
      ctx.bezierCurveTo(420, y + 6, 820, y - 6, S.iceRight - 8, y + 3); ctx.stroke();
    }
    ctx.restore();
  }

  function drawLines(ctx) {
    ctx.save();
    // free guard zone between hog line and house
    ctx.fillStyle = "rgba(255,183,3,0.07)";
    ctx.fillRect(S.hogLineX, S.iceTop + 6, S.houseX - S.houseRadii[0] - S.hogLineX, S.iceBottom - S.iceTop - 12);
    ctx.fillStyle = "rgba(138,90,0,0.55)";
    ctx.font = "700 12px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
    ctx.fillText("FREE GUARD ZONE", (S.hogLineX + S.houseX - S.houseRadii[0]) / 2, S.iceBottom - 16);
    ctx.strokeStyle = "rgba(29,111,184,0.55)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(S.iceLeft + 6, S.centreY); ctx.lineTo(S.iceRight - 6, S.centreY); ctx.stroke();
    // hog line (red) + back line + tee line
    ctx.fillStyle = "rgba(215,38,61,0.75)";
    ctx.fillRect(S.hogLineX - 3, S.iceTop + 6, 6, S.iceBottom - S.iceTop - 12);
    ctx.fillStyle = "rgba(29,111,184,0.5)";
    ctx.fillRect(S.backLineX - 2, S.iceTop + 6, 4, S.iceBottom - S.iceTop - 12);
    ctx.fillRect(S.teeLineX - 2, S.iceTop + 6, 4, S.iceBottom - S.iceTop - 12);
    // hack
    ctx.fillStyle = "#33475c";
    roundRect(ctx, S.hackX - 26, S.centreY - 5, 34, 10, 4); ctx.fill();
    ctx.fillStyle = "rgba(51,71,92,0.85)";
    ctx.font = "700 13px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
    ctx.fillText("HOG LINE", S.hogLineX, S.iceTop + 22);
    ctx.fillText("BACK LINE", S.backLineX, S.iceTop + 22);
    ctx.fillText("HACK", S.hackX - 8, S.centreY + 34);
    ctx.restore();
  }

  function drawHouse(ctx) {
    var rings = ["#1d6fb8", "#ffffff", "#d7263d", "#ffffff"];
    for (var i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(S.houseX, S.houseY, S.houseRadii[i], 0, 7);
      ctx.fillStyle = rings[i]; ctx.fill();
      ctx.strokeStyle = "rgba(40,70,100,0.35)"; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(S.houseX, S.houseY, 4, 0, 7);
    ctx.fillStyle = "#d7263d"; ctx.fill();
    // icy gloss over the rings + ring size labels
    var gloss = ctx.createRadialGradient(S.houseX - 38, S.houseY - 44, 8, S.houseX, S.houseY, S.houseRadii[0]);
    gloss.addColorStop(0, "rgba(255,255,255,0.34)"); gloss.addColorStop(0.55, "rgba(255,255,255,0.05)");
    gloss.addColorStop(1, "rgba(20,50,80,0.10)");
    ctx.beginPath(); ctx.arc(S.houseX, S.houseY, S.houseRadii[0], 0, 7);
    ctx.fillStyle = gloss; ctx.fill();
    ctx.fillStyle = "rgba(51,71,92,0.75)";
    ctx.font = "700 11px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
    ctx.fillText("12 ft", S.houseX, S.houseY + S.houseRadii[0] - 8);
    ctx.fillText("8 ft", S.houseX, S.houseY + S.houseRadii[1] - 7);
    ctx.fillText("4 ft", S.houseX, S.houseY + S.houseRadii[2] - 6);
    ctx.fillStyle = "rgba(51,71,92,0.8)";
    ctx.font = "700 13px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
    ctx.fillText("THE HOUSE", S.houseX, S.houseY - S.houseRadii[0] - 12);
  }

  function drawBrushTrail(ctx, trail) {
    if (!trail || trail.length < 2) return;
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (var i = 1; i < trail.length; i++) {
      var a = trail[i - 1], b = trail[i];
      ctx.strokeStyle = "rgba(255,183,3," + (0.08 + 0.5 * b.life) + ")";
      ctx.lineWidth = 20 * b.life + 4;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      // ice shavings kicked up by the brush
      ctx.fillStyle = "rgba(255,255,255," + (0.55 * b.life) + ")";
      for (var k = 0; k < 3; k++) {
        var ang = (i * 37 + k * 131) % 360 * Math.PI / 180, rr = 9 + (i * 13 + k * 7) % 12;
        ctx.beginPath(); ctx.arc(b.x + Math.cos(ang) * rr, b.y + Math.sin(ang) * rr * 0.7, 1.6, 0, 7); ctx.fill();
      }
      ctx.strokeStyle = "rgba(255,255,255," + (0.35 * b.life) + ")";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(a.x - 6, a.y + 4); ctx.lineTo(b.x - 6, b.y + 4);
      ctx.moveTo(a.x + 6, a.y - 4); ctx.lineTo(b.x + 6, b.y - 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStone(ctx, stone, isShot) {
    var c = TEAM[stone.team], r = S.stoneRadius;
    ctx.save(); ctx.translate(stone.x, stone.y);
    ctx.fillStyle = "rgba(30,60,90,0.28)";
    ctx.beginPath(); ctx.ellipse(3, 6, r, r * 0.82, 0, 0, 7); ctx.fill();
    var body = ctx.createRadialGradient(-6, -7, 3, 0, 0, r);
    body.addColorStop(0, "#f4f7fa"); body.addColorStop(0.55, "#c3cedb"); body.addColorStop(1, "#7e8fa3");
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = body; ctx.fill();
    ctx.strokeStyle = "rgba(50,70,90,0.55)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, 7);
    ctx.fillStyle = "#aebccf"; ctx.fill();
    var cap = ctx.createRadialGradient(-4, -5, 2, 0, 0, r * 0.58);
    cap.addColorStop(0, c.light); cap.addColorStop(0.6, c.main); cap.addColorStop(1, c.dark);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.58, 0, 7); ctx.fillStyle = cap; ctx.fill();
    // handle, rotated by stone angle
    ctx.rotate(stone.angle);
    ctx.strokeStyle = c.dark; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-r * 0.42, 0); ctx.lineTo(r * 0.42, 0); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, 7); ctx.fill();
    ctx.restore();
    if (isShot) {
      ctx.save();
      ctx.strokeStyle = "#ffb703"; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.arc(stone.x, stone.y, r + 7, 0, 7); ctx.stroke();
      ctx.setLineDash([]); ctx.fillStyle = "#8a5a00";
      ctx.font = "800 12px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
      ctx.fillText("SHOT ROCK", stone.x, stone.y - r - 14);
      ctx.restore();
    }
  }

  function drawAim(ctx, aim) {
    if (!aim) return;
    var x = S.hackX, y = S.centreY;
    ctx.save();
    // predicted curling path (dotted)
    var vx = Math.cos(aim.angle) * aim.previewSpeed, vy = Math.sin(aim.angle) * aim.previewSpeed;
    var px = x, py = y, dt = 0.09;
    ctx.fillStyle = "rgba(215,38,61,0.75)";
    for (var i = 0; i < 90; i++) {
      var v = Math.hypot(vx, vy); if (v < 14) break;
      var cf = aim.curl * 13 * (1.6 - Math.min(v, 320) / 320);
      vx += (-vy / v) * cf * dt; vy += (vx / v) * cf * dt;
      var nv = Math.max(0, v - 62 * dt), sc = nv / v; vx *= sc; vy *= sc;
      px += vx * dt; py += vy * dt;
      if (i % 3 === 0) { ctx.beginPath(); ctx.arc(px, py, 3.2, 0, 7); ctx.fill(); }
      if (px > S.iceRight) break;
    }
    ctx.strokeStyle = "rgba(215,38,61,0.9)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(aim.angle) * 74, y + Math.sin(aim.angle) * 74); ctx.stroke();
    ctx.restore();
  }

  function drawSweeper(ctx, stone) {
    if (!stone) return;
    var v = Math.hypot(stone.vx, stone.vy); if (v < 8) return;
    var nx = stone.vx / v, ny = stone.vy / v;
    var bx = stone.x + nx * 34, by = stone.y + ny * 34;
    var wiggle = Math.sin(performance.now() / 45) * 9;
    ctx.save(); ctx.translate(bx - ny * wiggle, by + nx * wiggle); ctx.rotate(Math.atan2(ny, nx));
    ctx.strokeStyle = "#7a4a21"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(30, -20); ctx.stroke();
    ctx.fillStyle = "#ffb703";
    roundRect(ctx, -6, -14, 13, 28, 5); ctx.fill();
    ctx.strokeStyle = "rgba(122,74,33,0.8)"; ctx.lineWidth = 2;
    for (var i = -10; i <= 10; i += 5) {
      ctx.beginPath(); ctx.moveTo(6, i); ctx.lineTo(13, i); ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,183,3,0.9)";
    ctx.font = "800 13px 'Segoe UI',sans-serif"; ctx.textAlign = "center";
    ctx.fillText("SWEEP!", 4, -24);
    ctx.restore();
  }

  function draw(ctx, state) {
    ctx.clearRect(0, 0, S.width, S.height);
    ctx.save();
    if (state.shake > 0) {
      var mag = Math.min(state.shake, 6);
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }
    drawIce(ctx); drawHouse(ctx); drawLines(ctx);
    drawBrushTrail(ctx, state.brushTrail);
    if (state.aim) drawAim(ctx, state.aim);
    var shot = Frostline.Score.shotStone(state.stones);
    state.stones.filter(function (s) { return !s.removed; })
      .sort(function (a, b) { return a.y - b.y; })
      .forEach(function (s) { drawStone(ctx, s, s === shot && state.showShot); });
    if (state.sweepingStone) drawSweeper(ctx, state.sweepingStone);
    // in-rink score strip (visible in screenshots)
    ctx.save();
    ctx.fillStyle = "rgba(10,28,46,0.82)";
    roundRect(ctx, S.iceLeft + 12, S.iceBottom - 46, 430, 34, 10); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "700 16px 'Segoe UI',sans-serif"; ctx.textAlign = "left";
    ctx.fillText("END " + state.end + " of " + state.totalEnds +
      "   •   YOU " + state.score.player + " — " + state.score.ai + " AI" +
      "   •   Hammer: " + (state.hammer === "player" ? "YOU 🔨" : "AI 🔨"),
      S.iceLeft + 26, S.iceBottom - 24);
    ctx.restore();
    ctx.restore();
  }

  return { draw: draw, TEAM: TEAM };
})();
