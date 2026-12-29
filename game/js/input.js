"use strict";
/* Mouse + keyboard input: aim, charge weight, sweep detection. */
window.Frostline = window.Frostline || {};

Frostline.Input = (function () {
  function attach(canvas, handlers) {
    var last = null, sweepEnergy = 0, keys = {};

    function toIce(evt) {
      var r = canvas.getBoundingClientRect();
      return { x: (evt.clientX - r.left) * canvas.width / r.width,
               y: (evt.clientY - r.top) * canvas.height / r.height };
    }
    canvas.addEventListener("mousemove", function (evt) {
      var p = toIce(evt), now = performance.now();
      if (last) {
        var dt = Math.max(now - last.t, 1);
        var speed = Math.hypot(p.x - last.x, p.y - last.y) / dt * 1000;
        if (speed > 900) sweepEnergy = Math.min(sweepEnergy + speed / 900, 3);
      }
      last = { x: p.x, y: p.y, t: now };
      handlers.onAim(p);
    });
    canvas.addEventListener("mousedown", function () { handlers.onChargeStart(); });
    window.addEventListener("mouseup", function () { handlers.onChargeRelease(); });
    window.addEventListener("keydown", function (evt) {
      if (evt.repeat) return;
      keys[evt.code] = true;
      if (evt.code === "Space") { evt.preventDefault(); handlers.onChargeStart(); }
      if (evt.code === "ArrowLeft") handlers.onNudge(-1);
      if (evt.code === "ArrowRight") handlers.onNudge(1);
      if (evt.code === "KeyA") handlers.onCurl(-0.1);
      if (evt.code === "KeyD") handlers.onCurl(0.1);
      if (evt.code === "KeyR") handlers.onRestart();
    });
    window.addEventListener("keyup", function (evt) {
      keys[evt.code] = false;
      if (evt.code === "Space") { evt.preventDefault(); handlers.onChargeRelease(); }
    });
    return {
      /* True while the player is sweeping: fast mouse wiggle or holding S. */
      isSweeping: function () {
        sweepEnergy = Math.max(0, sweepEnergy - 0.06);
        return sweepEnergy > 0.55 || !!keys.KeyS;
      }
    };
  }
  return { attach: attach };
})();
