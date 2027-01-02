addEventListener("DOMContentLoaded", () => {
  const box = document.getElementById("three"), fr = document.getElementById("car"), U = document.getElementById("under").getContext("2d"), O = document.getElementById("over").getContext("2d");
  const HOME = [[3.15, 3.9, -5.85], [0, -0.1, -6.95]], Z = -7.52;
  let api, key = "", busy = false, still = 0, last = "", turn = 0, done = true;
  function spin() {
    const me = ++turn, t = HOME[1], d = HOME[0].map((v, i) => v - t[i]), R = Math.hypot(d[0], d[1]), a0 = Math.atan2(d[1], d[0]), T = 5600, t0 = performance.now();
    done = false;
    (function step(n) {
      if (me !== turn) return;
      const u = Math.min(1, Math.max(0, (n - t0) / T)), e = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u), a = a0 - 2 * Math.PI * (1 - e), r = R * (1 + 0.16 * (1 - e)), z = d[2] * (0.3 + 0.7 * e);
      api.setCameraLookAt([t[0] + Math.cos(a) * r, t[1] + Math.sin(a) * r, t[2] + z], t, 0, () => {
      });
      if (u < 1) requestAnimationFrame(step);
      else done = true;
    })(t0);
  }
  window.viewEvery = 45e3;
  let calm = performance.now();
  const VIEWS = [52, 90, 130, 180, 230, 270, 310, 360].map((v) => v * Math.PI / 180);
  function nextView(from) {
    const t = HOME[1], d = from.map((v, i) => v - t[i]), a0 = (Math.atan2(d[1], d[0]) + 2 * Math.PI) % (2 * Math.PI), r0 = Math.hypot(d[0], d[1]);
    const to = [...VIEWS, ...VIEWS.map((v) => v + 2 * Math.PI)].find((v) => v > a0 + 0.3), home = Math.abs(to % (2 * Math.PI) - VIEWS[0]) < 0.01, a1 = home ? to - VIEWS[0] + Math.atan2(4, 3.15) : to, r1 = home ? Math.hypot(4, 3.15) : 5.3, z1 = home ? 1.1 : 0.95;
    const me = ++turn, t0 = performance.now();
    done = false;
    box.classList.add("moving");
    (function step(n) {
      if (me !== turn) {
        box.classList.remove("moving");
        return;
      }
      const u = Math.min(1, Math.max(0, (n - t0) / 3600)), e = u * u * u * (u * (6 * u - 15) + 10), a = a0 + (a1 - a0) * e, r = r0 + (r1 - r0) * e;
      api.setCameraLookAt([t[0] + Math.cos(a) * r, t[1] + Math.sin(a) * r, t[2] + d[2] + (z1 - d[2]) * e], t, 0, () => {
      });
      if (u < 1) requestAnimationFrame(step);
      else {
        done = true;
        calm = performance.now();
        box.classList.remove("moving");
        setTimeout(() => key = "", 150);
      }
    })(t0);
  }
  function light(n) {
    if (!api) return;
    window.__lit = 1;
    const L = n ? [0.1, 0.42, 0.1] : [0.34, 0.62, 0.12];
    L.forEach((v, i) => api.setLight(i, { intensity: v }, () => {
    }));
    api.setEnvironment({ exposure: n ? 0.16 : 0.62 }, () => {
    });
  }
  window.sync3d = () => {
    const sg = app.state.stage, on = !!window.live3d && (sg === "home" || sg === "greet");
    box.classList.toggle("on", on);
    if (sg === "greet") window.__seen3d = 1;
    box.classList.toggle("away", !on && !!window.__seen3d);
    box.classList.toggle("intro", sg === "greet");
    if (api && window.live3d && sg !== last) {
      if (sg === "greet") spin();
      else if (last === "greet") {
        turn++;
        if (!done) api.setCameraLookAt(HOME[0], HOME[1], 0.7, () => {
        });
      }
      last = sg;
      calm = performance.now();
    }
    const n = app.renderVals().isNight;
    if (window.__n !== n || !window.__lit) {
      window.__n = n;
      key = "";
      light(n);
    }
  };
  if (!window.Sketchfab) return;
  new Sketchfab(fr).init("a74958d963c34845908a2ce893f68937", { transparent: 1, autostart: 1, camera: 0, dnt: 1, scrollwheel: 0, ui_infos: 0, ui_controls: 0, ui_stop: 0, ui_hint: 0, ui_help: 0, ui_settings: 0, ui_vr: 0, ui_ar: 0, ui_fullscreen: 0, ui_annotations: 0, ui_inspector: 0, success(a) {
    a.start();
    a.addEventListener("viewerready", () => ready(a));
  }, error() {
  } });
  function ready(a) {
    api = window.api3d = a;
    const paint = { body: [0.74, 0.75, 0.77, 0.13], orange: [0.62, 0.62, 0.62, 0.2], blue: [0.5, 0.52, 0.55, 0.2], blue2: [0.45, 0.46, 0.48, 0.2] };
    a.getMaterialList((e, ms) => {
      for (const m of ms) {
        const p = paint[m.name];
        if (m.name === "glass") {
          m.channels.AlbedoPBR.color = [0.02, 0.025, 0.03];
          m.channels.Opacity.factor = 0.62;
          a.setMaterial(m);
        }
        if (!p) continue;
        const c = m.channels;
        c.AlbedoPBR.color = p.slice(0, 3);
        if (c.DiffuseColor) c.DiffuseColor.color = p.slice(0, 3);
        c.MetalnessPBR.factor = 0;
        if (c.RoughnessPBR && c.RoughnessPBR.enable) c.RoughnessPBR.factor = p[3];
        a.setMaterial(m);
      }
    });
    a.getNodeMap((e, n) => {
      a.hide(1584);
      a.hide(1598);
    });
    a.setFov(28.5, () => {
    });
    light(window.__n);
    a.setCameraConstraints({ useCameraConstraints: true, usePanConstraints: false, useZoomConstraints: true, zoomIn: 4.9, zoomOut: 6.2, usePitchConstraints: true, up: 0.3, down: 0.03, useYawConstraints: false }, () => {
      setTimeout(() => a.setCameraLookAt(HOME[0], HOME[1], 0, () => setTimeout(function go() {
        if (app.state.stage === "greet") return setTimeout(go, 300);
        window.live3d = true;
        __draw();
        window.carReady && carReady();
      }, 900)), 300);
    });
    wheels();
    loop();
  }
  const AX = [[-1, 1.24, 2041, 2193], [-1, -1.41, 2207, 2359], [1, 1.24, 2373, 2525], [1, -1.41, 2539, 2691]], AZ = -7.228;
  let wp = [], ang = 0, w = 0, wt = 0, camX = 3;
  function wheels() {
    api.getNodeMap((e, m) => {
      const P = m[2].worldMatrix, k = P[0];
      for (const n of Object.values(m)) {
        if (n.type !== "MatrixTransform") continue;
        const a = AX.find((a2) => n.instanceID >= a2[2] && n.instanceID <= a2[3]);
        if (a) wp.push({ id: n.instanceID, side: a[0], L: Array.from(n.localMatrix), cy: (a[1] - P[13]) / k, cz: (AZ - P[14]) / k });
      }
      requestAnimationFrame(roll);
    });
  }
  function roll(n) {
    requestAnimationFrame(roll);
    const dt = (n - wt) / 1e3;
    if (dt < 0.03) return;
    wt = n;
    if (!box.classList.contains("on")) return;
    const v = Math.min(1.25, (app.state.speed || 0) / 7.1);
    w += (v - w) * (1 - Math.exp(-Math.min(dt, 0.1) * 1.6));
    if (!v && w < 0.015) {
      w = 0;
      return;
    }
    ang -= w * Math.min(dt, 0.1) * 2 * Math.PI;
    const c = Math.cos(ang), s = Math.sin(ang);
    for (const q of wp) {
      if (camX * q.side < -1.2) continue;
      const M = q.L.slice();
      for (let i = 0; i < 16; i += 4) {
        const h = i === 12 ? 1 : 0, y = q.L[i + 1] - h * q.cy, z = q.L[i + 2] - h * q.cz;
        M[i + 1] = c * y - s * z + h * q.cy;
        M[i + 2] = s * y + c * z + h * q.cz;
      }
      api.setMatrix(q.id, M);
    }
  }
  const w2s = (p) => new Promise((r) => api.getWorldToScreenCoordinates(p, (x) => r(x.canvasCoord)));
  async function loop() {
    requestAnimationFrame(loop);
    if (busy || !box.classList.contains("on")) return;
    busy = true;
    api.getCameraLookAt(async (e, c) => {
      try {
        const k = c.position.map((v) => v.toFixed(3)).join() + window.__n;
        if (done && app.state.stage === "home" && !document.hidden && performance.now() - calm > viewEvery) nextView(c.position);
        if (k !== key) {
          if (key) calm = Math.max(calm, done ? performance.now() : 0);
          key = k;
          await draw(c.position);
          still = 0;
        } else if (++still === 3 || still === 20) await draw(c.position);
        else if (done && still === 8) {
          const d = c.target.map((v, i) => HOME[1][i] - v);
          if (Math.hypot(...d) > 0.06) api.setCameraLookAt(c.position.map((v, i) => v + d[i]), HOME[1], 0.5, () => {
          });
        }
      } finally {
        busy = false;
      }
    });
  }
  async function draw(cam) {
    camX = cam[0];
    const q = await Promise.all([[-0.8, 1.95, Z], [0.8, 1.95, Z], [0.8, -2.1, Z], [-0.8, -2.1, Z], [-0.62, 1.84, -6.86], [0.62, 1.84, -6.86], [-0.78, 1.9, -7.2], [0.72, 1.9, -7.2], [-0.62, -2.12, -6.67], [0.62, -2.12, -6.67]].map(w2s));
    const k = 840 / (window.__cw || (window.__cw = fr.clientWidth));
    const P = q.map((v) => [v[0] * k, v[1] * k]);
    U.clearRect(0, 0, 840, 426);
    for (const [b, a] of [[22, 0.55], [7, 0.8]]) {
      U.filter = "blur(" + b + "px)";
      U.fillStyle = "rgba(0,0,0," + a + ")";
      U.beginPath();
      P.slice(0, 4).forEach((p, i) => U[i ? "lineTo" : "moveTo"](p[0], p[1]));
      U.closePath();
      U.fill();
    }
    U.filter = "none";
    O.clearRect(0, 0, 840, 426);
    if (!window.__n) return;
    O.globalCompositeOperation = "lighter";
    [[4, -0.62, 1.84, 1], [5, 0.62, 1.84, 1], [6, -0.78, 1.9, 0.55], [7, 0.72, 1.9, 0.55]].forEach(([i, x, y, s]) => {
      const dx = cam[0] - x, dy = cam[1] - y, l = Math.hypot(dx, dy), f = (dy * 0.86 + dx * Math.sign(x) * 0.5) / l;
      if (f <= 0.05) return;
      const a = Math.min(1, f * 1.5);
      for (const [r, o] of [[13 * s, 1], [64 * s, 0.5]]) {
        const g = O.createRadialGradient(P[i][0], P[i][1], 0, P[i][0], P[i][1], r);
        g.addColorStop(0, "rgba(240,246,255," + a * o + ")");
        g.addColorStop(0.35, "rgba(215,230,255," + a * o * 0.45 + ")");
        g.addColorStop(1, "rgba(200,220,255,0)");
        O.fillStyle = g;
        O.fillRect(P[i][0] - r, P[i][1] - r, 2 * r, 2 * r);
      }
    });
    [[8, -0.62], [9, 0.62]].forEach(([i, x]) => {
      const dx = cam[0] - x, dy = cam[1] + 2.12, l = Math.hypot(dx, dy), f = (-dy * 0.86 + dx * Math.sign(x) * 0.5) / l;
      if (f <= 0.05) return;
      const a = Math.min(1, f * 1.5);
      for (const [r, o] of done ? [[20, 0.95], [70, 0.5]] : [[60, 0.7]]) {
        const g = O.createRadialGradient(P[i][0], P[i][1], 0, P[i][0], P[i][1], r);
        g.addColorStop(0, "rgba(255,50,40," + a * o + ")");
        g.addColorStop(0.4, "rgba(255,20,20," + a * o * 0.4 + ")");
        g.addColorStop(1, "rgba(255,0,0,0)");
        O.fillStyle = g;
        O.fillRect(P[i][0] - r, P[i][1] - r, 2 * r, 2 * r);
      }
    });
  }
});
