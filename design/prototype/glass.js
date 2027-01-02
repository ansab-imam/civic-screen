(function() {
  var test = /[?&]nogap=1/.test(location.search);
  function supported() {
    var d = document.createElement("div");
    d.style.cssText = "display:flex;flex-direction:column;row-gap:1px;position:absolute";
    d.appendChild(document.createElement("div"));
    d.appendChild(document.createElement("div"));
    document.body.appendChild(d);
    var ok = d.scrollHeight === 1;
    d.remove();
    return ok;
  }
  function px(v) {
    var n = parseFloat(v);
    return isFinite(n) ? n : 0;
  }
  function gapOf(el) {
    var s = el.getAttribute("style") || "";
    var m = /(?:^|;)\s*gap\s*:\s*([^;]+)/i.exec(s);
    if (!m) return null;
    var p = m[1].trim().split(/\s+/);
    return { row: px(p[0]), col: px(p.length > 1 ? p[1] : p[0]), raw: m[1].trim() };
  }
  function setM(c, side, v) {
    v = v + "px";
    if (c.__gs && c.__gs !== side) c.style[c.__gs] = "";
    if (c.style[side] !== v) c.style[side] = v;
    c.__gs = side;
  }
  function setM2(c, side, v) {
    v = v + "px";
    if (c.style[side] !== v) c.style[side] = v;
  }
  function fix(el) {
    var g = el.__g || gapOf(el);
    if (!g) return;
    el.__g = g;
    var cs = getComputedStyle(el);
    if (cs.display.indexOf("grid") >= 0) {
      el.style.gridGap = g.raw;
      return;
    }
    if (cs.display.indexOf("flex") < 0) return;
    if (test && el.style.getPropertyValue("gap") !== "0px") el.style.setProperty("gap", "0");
    var col = cs.flexDirection.indexOf("column") === 0, rev = cs.flexDirection.indexOf("reverse") > 0, wrap = cs.flexWrap !== "nowrap";
    var main = col ? g.row : g.col, cross = col ? g.col : g.row;
    var trail = col ? rev ? "marginTop" : "marginBottom" : rev ? "marginLeft" : "marginRight";
    var lead = col ? rev ? "marginBottom" : "marginTop" : rev ? "marginRight" : "marginLeft";
    var items = [];
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) {
        if (n.nodeValue.trim()) items.push(n);
        continue;
      }
      if (n.nodeType !== 1) continue;
      var ccs = getComputedStyle(n);
      if (ccs.display === "none" || ccs.position === "absolute" || ccs.position === "fixed") continue;
      items.push(n);
    }
    for (var k = 0; k < items.length; k++) {
      var c = items[k];
      if (c.nodeType === 1 && wrap) setM2(c, col ? "marginRight" : "marginBottom", cross);
      if (k === items.length - 1) continue;
      if (c.nodeType === 1 && (c.__gs || px(getComputedStyle(c)[trail]) === 0)) setM(c, trail, main);
      else if (items[k + 1].nodeType === 1) setM(items[k + 1], lead, main);
    }
  }
  var busy = 0;
  function run() {
    busy = 0;
    var all = document.querySelectorAll('[style*="gap"]');
    for (var i = 0; i < all.length; i++) fix(all[i]);
  }
  function start() {
    if (!test && supported()) return;
    window.__gapFix = 1;
    run();
    new MutationObserver(function() {
      if (!busy) {
        busy = 1;
        requestAnimationFrame(run);
      }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class"] });
  }
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
(function() {
  var A = Array.prototype;
  if (!A.flat) Object.defineProperty(A, "flat", { configurable: true, writable: true, value: function(d) {
    d = d === void 0 ? 1 : Math.floor(d);
    var o = [];
    (function f(a, l) {
      for (var i = 0; i < a.length; i++) {
        var v = a[i];
        if (Array.isArray(v) && l > 0) f(v, l - 1);
        else if (i in a) o.push(v);
      }
    })(this, d);
    return o;
  } });
  if (!A.flatMap) Object.defineProperty(A, "flatMap", { configurable: true, writable: true, value: function(fn, t) {
    return A.map.call(this, fn, t).flat(1);
  } });
  if (!A.at) Object.defineProperty(A, "at", { configurable: true, writable: true, value: function(n) {
    n = Math.trunc(n) || 0;
    if (n < 0) n += this.length;
    return this[n];
  } });
  if (!Object.fromEntries) Object.fromEntries = function(it) {
    var o = {};
    Array.from(it).forEach(function(e) {
      o[e[0]] = e[1];
    });
    return o;
  };
  if (!String.prototype.replaceAll) String.prototype.replaceAll = function(a, b) {
    return typeof a === "string" ? this.split(a).join(b) : this.replace(a, b);
  };
  if (window.NodeList && !NodeList.prototype.forEach) NodeList.prototype.forEach = A.forEach;
})();
window.lens = /* @__PURE__ */ (() => {
  const done = {};
  let svg, css;
  const map = (w, h, r) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d"), d = x.createImageData(w, h), B = Math.min(22, h / 2.6);
    r = Math.min(r, h / 2, w / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const px = i + 0.5 - w / 2, py = j + 0.5 - h / 2, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      let nx, ny, e;
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy) || 1;
        e = r - l;
        nx = qx / l;
        ny = qy / l;
      } else if (qx > qy) {
        e = r - qx;
        nx = 1;
        ny = 0;
      } else {
        e = r - qy;
        nx = 0;
        ny = 1;
      }
      const t = Math.max(0, 1 - Math.max(0, e) / B), m = t * t * t, k = (j * w + i) * 4;
      d.data[k] = 128 - Math.sign(px) * nx * m * 127;
      d.data[k + 1] = 128 - Math.sign(py) * ny * m * 127;
      d.data[k + 2] = 128;
      d.data[k + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    return c.toDataURL();
  };
  return () => {
    if (!window.chrome || !CSS.supports("backdrop-filter", "url(#a) blur(1px)")) return;
    if (!svg) {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("style", "position:absolute;width:0;height:0");
      document.body.append(svg);
      css = document.createElement("style");
      document.head.append(css);
    }
    document.querySelectorAll("[data-lens]").forEach((e) => {
      const k = e.dataset.lens;
      if (done[k]) return;
      done[k] = 1;
      const [w, h, r] = k.split("x").map(Number);
      svg.insertAdjacentHTML("beforeend", '<filter id="L' + k + '" x="0" y="0" width="' + w + '" height="' + h + '" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="' + map(w, h, r) + '" x="0" y="0" width="' + w + '" height="' + h + '" preserveAspectRatio="none" result="m"></feImage><feDisplacementMap in="SourceGraphic" in2="m" scale="58" xChannelSelector="R" yChannelSelector="G"></feDisplacementMap></filter>');
      css.append('[data-lens="' + k + '"]{backdrop-filter:blur(' + (w >= 300 && h >= 150 ? 14 : 3.5) + "px) url(#L" + k + ") saturate(1.7) brightness(var(--lit,1))!important}");
    });
  };
})();
(function() {
  var mine = (document.querySelector('script[src*="glass.js?v="]') || {}).src || "";
  mine = (mine.split("v=")[1] || "").split("&")[0];
  if (!mine) return;
  var last = Date.now();
  ["pointerdown", "touchstart", "mousedown", "keydown"].forEach(function(e) {
    addEventListener(e, function() {
      last = Date.now();
    }, true);
  });
  setInterval(function() {
    fetch("build.json?t=" + Date.now(), { cache: "no-store" }).then(function(r) {
      return r.json();
    }).then(function(b) {
      if (!b || !b.v || b.v === mine) return;
      var a = window.app && window.app.state, idle = Date.now() - last > 2e4, home = !a || (a.view === "home" || !a.view) && !a.callee && !a.drive;
      if (idle && home) location.reload();
    }).catch(function() {
    });
  }, 6e4);
})();
