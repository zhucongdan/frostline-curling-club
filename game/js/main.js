"use strict";
/* Frostline Curling Club — match flow: ends, turns, hammer, settlement. */
(function () {
  var S = Frostline.SHEET, Physics = Frostline.Physics,
      Score = Frostline.Score, AI = Frostline.AI, Render = Frostline.Render;
  var STONES_PER_END = 4, TOTAL_ENDS = 3;
  var canvas = document.getElementById("rink"), ctx = canvas.getContext("2d");
  var els = {};
  ["playerScore", "aiScore", "endLabel", "turnLabel", "playerHammer", "aiHammer",
   "banner", "powerFill", "curlSlider", "curlValue", "throwButton",
   "playerStones", "aiStones", "restartButton", "hint"].forEach(function (id) {
    els[id] = document.getElementById(id);
  });

  var state;
  function freshMatch() {
    return { stones: [], brushTrail: [], end: 1, totalEnds: TOTAL_ENDS,
      score: { player: 0, ai: 0 }, hammer: "ai",
      stonesLeft: { player: STONES_PER_END, ai: STONES_PER_END },
      turn: "player", phase: "aiming", aimAngle: 0, curl: 0,
      power: 0, charging: false, activeStone: null, sweepingStone: null,
      showShot: true, demo: false, messageTimer: 0, shake: 0 };
  }
  function other(team) { return team === "player" ? "ai" : "player"; }
  function banner(text, sticky) {
    els.banner.textContent = text;
    els.banner.classList.remove("hidden");
    state.messageTimer = sticky ? 0 : 2600;
  }
  function hideBanner() { els.banner.classList.add("hidden"); }

  function startEnd() {
    state.stones = []; state.brushTrail = []; state.activeStone = null;
    state.stonesLeft = { player: STONES_PER_END, ai: STONES_PER_END };
    state.turn = other(state.hammer);          // hammer team throws last
    state.phase = "aiming"; state.power = 0;
    banner("End " + state.end + " — " + (state.hammer === "player" ? "you have" : "AI has") + " the hammer 🔨");
    syncHud(); maybeAiTurn();
  }

  function deliver(team, angle, speed, curl) {
    var stone = Physics.makeStone(team, S.hackX, S.centreY);
    stone.vx = Math.cos(angle) * speed; stone.vy = Math.sin(angle) * speed;
    stone.curl = curl; stone.spin = curl * 2.4; stone.moving = true;
    state.stones.push(stone); state.activeStone = stone;
    state.stonesLeft[team]--; state.phase = "sliding"; state.power = 0;
    hideBanner(); syncHud();
  }

  function finishThrow() {
    state.activeStone = null; state.sweepingStone = null;
    var left = state.stonesLeft;
    if (left.player === 0 && left.ai === 0) return settleEnd();
    state.turn = other(state.turn);
    if (left[state.turn] === 0) state.turn = other(state.turn);
    state.phase = "aiming"; syncHud(); maybeAiTurn();
  }

  function settleEnd() {
    var result = Score.scoreEnd(state.stones);
    state.phase = "endBreak";
    if (result.team) {
      state.score[result.team] += result.points;
      state.hammer = other(result.team);       // scored team gives up hammer
      banner((result.team === "player" ? "You score " : "AI scores ") + result.points +
             (result.points > 1 ? " points!" : " point!") + "  End " + state.end + " done.", true);
    } else {
      banner("Blank end — no score, hammer stays.", true);
    }
    syncHud();
    setTimeout(function () {
      if (state.end >= TOTAL_ENDS) return settleMatch();
      state.end++; startEnd();
    }, 3400);
  }

  function settleMatch() {
    state.phase = "matchOver";
    var p = state.score.player, a = state.score.ai;
    banner(p > a ? "🏆 You win the Frostline Cup " + p + "–" + a + "!" :
           a > p ? "AI Rivals take it " + a + "–" + p + ". Rematch?" :
                   "All square " + p + "–" + a + " — an honourable draw!", true);
    els.turnLabel.textContent = "Match over";
    els.throwButton.disabled = true;
  }

  function maybeAiTurn() {
    if (state.phase !== "aiming" || state.turn !== "ai" || state.demo) return;
    state.phase = "aiThinking"; syncHud();
    setTimeout(function () {
      if (state.phase !== "aiThinking") return;
      var shot = AI.chooseShot(state);
      banner("AI skip calls: " + shot.call);
      setTimeout(function () {
        if (state.phase === "aiThinking") deliver("ai", shot.angle, shot.speed, shot.curl);
      }, 650);
    }, 900);
  }

  function powerToSpeed(power) { return 150 + power * 3.4; }

  var input = Frostline.Input.attach(canvas, {
    onAim: function (p) {
      if (state.phase !== "aiming" || state.turn !== "player") return;
      var dx = Math.max(p.x - S.hackX, 60), dy = p.y - S.centreY;
      state.aimAngle = Math.max(-0.32, Math.min(0.32, Math.atan2(dy, dx)));
    },
    onNudge: function (dir) {
      if (state.phase === "aiming" && state.turn === "player")
        state.aimAngle = Math.max(-0.32, Math.min(0.32, state.aimAngle + dir * 0.004));
    },
    onCurl: function (delta) {
      state.curl = Math.max(-1, Math.min(1, state.curl + delta));
      els.curlSlider.value = Math.round(state.curl * 100); syncCurl();
    },
    onChargeStart: function () {
      if (state.phase === "aiming" && state.turn === "player" && !state.demo) {
        state.charging = true; state.power = 0;
      }
    },
    onChargeRelease: function () {
      if (!state.charging) return;
      state.charging = false;
      if (state.phase === "aiming" && state.turn === "player") {
        deliver("player", state.aimAngle, powerToSpeed(Math.max(state.power, 6)), state.curl);
      }
    },
    onRestart: function () { restart(); }
  });
  els.throwButton.addEventListener("mousedown", function () {
    if (state.phase === "aiming" && state.turn === "player") { state.charging = true; state.power = 0; }
  });
  els.curlSlider.addEventListener("input", function () {
    state.curl = Number(els.curlSlider.value) / 100; syncCurl();
  });
  els.restartButton.addEventListener("click", restart);
  function syncCurl() { els.curlValue.textContent = Math.round(state.curl * 100); }
  function restart() {
    var demo = state && state.demo;
    state = freshMatch(); state.demo = demo;
    els.throwButton.disabled = false;
    if (demo) loadDemo(); else startEnd();
  }

  function pips(el, team) {
    var html = "";
    for (var i = 0; i < STONES_PER_END; i++)
      html += '<span class="pip ' + (team === "player" ? "red" : "blue") +
              (i < state.stonesLeft[team] ? "" : " spent") + '"></span>';
    el.innerHTML = html;
  }
  function syncHud() {
    els.playerScore.textContent = state.score.player;
    els.aiScore.textContent = state.score.ai;
    els.endLabel.textContent = state.end + " / " + TOTAL_ENDS;
    els.playerHammer.classList.toggle("hidden", state.hammer !== "player");
    els.aiHammer.classList.toggle("hidden", state.hammer !== "ai");
    els.turnLabel.textContent =
      state.phase === "matchOver" ? "Match over" :
      state.turn === "player" ? "Your throw" : "AI throwing…";
    els.throwButton.disabled = !(state.phase === "aiming" && state.turn === "player");
    pips(els.playerStones, "player"); pips(els.aiStones, "ai");
  }

  /* Demo layout for screenshots: a live end-2 house battle with brush trail. */
  function loadDemo() {
    state.end = 2; state.score = { player: 2, ai: 1 }; state.hammer = "player";
    state.stonesLeft = { player: 1, ai: 1 }; state.turn = "ai"; state.phase = "aiming";
    var layout = [
      ["ai", S.houseX - 8, S.houseY - 20], ["player", S.houseX + 34, S.houseY + 26],
      ["ai", S.houseX - 66, S.houseY + 44], ["player", S.houseX - 128, S.houseY - 58],
      ["player", S.houseX + 78, S.houseY - 66], ["ai", S.houseX - 190, S.houseY + 6]
    ];
    state.stones = layout.map(function (d, i) {
      var s = Physics.makeStone(d[0], d[1], d[2]); s.angle = i * 1.1; return s;
    });
    var slider = Physics.makeStone("player", S.houseX - 300, S.houseY - 96);
    slider.vx = 190; slider.vy = 34; slider.curl = 0.55; slider.moving = true;
    state.stones.push(slider); state.activeStone = slider; state.phase = "sliding";
    state.sweepingStone = slider;
    for (var i = 0; i <= 26; i++) {
      var t = i / 26;
      state.brushTrail.push({ x: S.hackX + 90 + t * 470,
        y: S.centreY - 8 - Math.sin(t * 2.4) * 74 - t * 70, life: 0.25 + t * 0.75 });
    }
    banner("End 2 — you have the hammer 🔨  Sweep! Sweep!", true);
    syncHud();
  }

  var lastTime = performance.now();
  function frame(now) {
    var dt = Math.min((now - lastTime) / 1000, 0.05); lastTime = now;
    if (state.charging) state.power = Math.min(100, state.power + dt * 62);
    els.powerFill.style.width = state.power + "%";
    if (state.messageTimer > 0) {
      state.messageTimer -= dt * 1000;
      if (state.messageTimer <= 0) hideBanner();
    }
    if (state.phase === "sliding") {
      var sweeping = state.activeStone && state.activeStone.team === "player" &&
                     (input.isSweeping() || state.demo);
      state.sweepingStone = sweeping ? state.activeStone : null;
      if (sweeping && state.activeStone) {
        var st = state.activeStone, v = Physics.speed(st);
        if (v > 8) state.brushTrail.push({
          x: st.x + st.vx / v * 30, y: st.y + st.vy / v * 30, life: 1 });
      }
      Physics.stepAll(state.stones, dt, sweeping ? "player" : null);
      var impact = Physics.takeImpact();
      if (impact > 90) state.shake = Math.min(6, impact / 45);  // takeout thud
      state.brushTrail.forEach(function (p) { p.life -= dt * 0.16; });
      state.brushTrail = state.brushTrail.filter(function (p) { return p.life > 0.03; });
      if (!Physics.anyMoving(state.stones) && !state.demo) finishThrow();
      if (state.demo && state.activeStone && Physics.speed(state.activeStone) < 60) {
        // keep the demo stone gliding for screenshots
        state.activeStone.vx = 190; state.activeStone.vy = 34;
        state.activeStone.x = S.houseX - 300; state.activeStone.y = S.houseY - 96;
      }
    }
    var aim = (state.phase === "aiming" && state.turn === "player" && !state.demo) ? {
      angle: state.aimAngle, curl: state.curl,
      previewSpeed: state.charging ? powerToSpeed(Math.max(state.power, 6)) : 330
    } : null;
    state.shake = Math.max(0, state.shake - dt * 26);
    Render.draw(ctx, { stones: state.stones, brushTrail: state.brushTrail, aim: aim, shake: state.shake,
      sweepingStone: state.sweepingStone, showShot: true,
      end: state.end, totalEnds: TOTAL_ENDS, score: state.score, hammer: state.hammer });
    requestAnimationFrame(frame);
  }

  state = freshMatch();
  if (/[?&]demo=1/.test(location.search)) { state.demo = true; loadDemo(); }
  else startEnd();
  syncCurl();
  requestAnimationFrame(frame);
})();
