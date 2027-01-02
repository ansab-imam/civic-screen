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
