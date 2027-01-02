window.femaleVoice = () => {
  const v = speechSynthesis.getVoices().filter((x) => /^en/i.test(x.lang));
  for (const n of [/(aria|jenny|ava|emma|michelle).*natural/i, /samantha/i, /google us english/i, /google uk english female/i, /zira/i, /female|aria|jenny|ava|emma|hazel|susan|sonia|libby|karen|moira|tessa|victoria|allison|serena/i]) {
    const f = v.find((x) => n.test(x.name) && !/\bmale/i.test(x.name));
    if (f) return f;
  }
};
if (window.speechSynthesis) {
  speechSynthesis.getVoices();
  speechSynthesis.onvoiceschanged = () => {
  };
}
class DCLogic {
  constructor() {
    this.props = {};
  }
  setState(u) {
    Object.assign(this.state, typeof u === "function" ? u(this.state) : u);
    window.__draw();
  }
}
addEventListener("DOMContentLoaded", () => {
  const root = document.querySelector("x-dc"), tpl = root.querySelector(":scope > div"), src = document.querySelector("[data-dc-script]").textContent;
  const c = new (new Function("DCLogic", src + ";return Component")(DCLogic))();
  window.app = c;
  if (window.Car && Car.openPhone) {
    const go0 = c.go.bind(c);
    c.go = (stage, more) => {
      if (stage === "call" || stage === "calling") {
        try {
          Car.openPhone();
          return;
        } catch (e) {
        }
      }
      if (stage === "phone" || stage === "away" && more && more.want === "phone") {
        try {
          Car.openCarPlay();
          return;
        } catch (e) {
        }
      }
      return go0(stage, more);
    };
    c.mirror = () => {
      try {
        Car.openCarPlay();
      } catch (e) {
      }
    };
  }
  if (window.Car && Car.hasMedia) {
    window.__media = null;
    window.__mediaUpdate = (m) => {
      window.__media = m;
      c.setState({});
    };
    const rv0 = c.renderVals.bind(c);
    c.renderVals = () => {
      const v = rv0(), m = window.__media;
      if (m && m.title) {
        v.song = m.title;
        v.artist = m.artist || "";
        v.prog = m.dur > 0 ? Math.max(0, Math.min(100, m.pos / m.dur * 100)).toFixed(1) + "%" : "0%";
        v.playing = !!m.playing;
        v.paused = !m.playing;
        v.phOp = 1;
      } else {
        v.song = "Nothing playing";
        v.artist = m && m.access === false ? "Tap play to allow music access" : "Play music on your phone";
        v.prog = "0%";
        v.playing = false;
        v.paused = true;
        v.phOp = 1;
      }
      v.prev = () => Car.media("prev");
      v.next = () => Car.media("next");
      v.toggle = () => Car.media("toggle");
      return v;
    };
  }
  const get = (p, s) => {
    p = p.trim();
    return p === "true" ? true : p === "false" ? false : p.split(".").reduce((o, k) => o == null ? o : o[k], s);
  };
  const one = /^\{\{([^}]+)\}\}$/, fill = (t, s) => t.replace(/\{\{([^}]+)\}\}/g, (m, p) => get(p, s));
  const r = (n, s) => {
    if (n.nodeType === 3) return [document.createTextNode(fill(n.data, s))];
    if (n.nodeType !== 1) return [];
    const t = n.localName;
    if (t === "sc-if") return get(n.getAttribute("value").match(one)[1], s) ? [...n.childNodes].flatMap((x) => r(x, s)) : [];
    if (t === "sc-for") return get(n.getAttribute("list").match(one)[1], s).flatMap((v, i) => [...n.childNodes].flatMap((x) => r(x, { ...s, [n.getAttribute("as")]: v, $index: i })));
    const e = n.cloneNode(false);
    for (const a of [...e.attributes]) {
      if (a.name === "onclick") {
        e.__go = get(a.value.match(one)[1], s);
        e.removeAttribute("onclick");
      } else if (a.value.includes("{{")) e.setAttribute(a.name, fill(a.value, s));
    }
    for (const k of n.childNodes) e.append(...r(k, s));
    return [e];
  };
  const sig = (e) => e.nodeType === 1 ? e.localName + "|" + (e.getAttribute("aria-label") || "") + "|" + (e.dataset.k || "") : "#";
  const morph = (p, nw) => {
    const old = [...p.childNodes];
    nw.forEach((n, i) => {
      const o = old[i];
      if (!o) {
        p.append(n);
        return;
      }
      if (sig(o) !== sig(n)) {
        o.replaceWith(n);
        return;
      }
      if (o.nodeType !== 1) {
        if (o.data !== n.data) o.data = n.data;
        return;
      }
      o.__go = n.__go;
      for (const a of [...o.attributes]) if (!n.hasAttribute(a.name)) o.removeAttribute(a.name);
      for (const a of n.attributes) if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value);
      morph(o, [...n.childNodes]);
    });
    old.slice(nw.length).forEach((o) => o.remove());
  };
  const host = document.createElement("div");
  tpl.remove();
  root.append(host);
  host.addEventListener("click", (e) => {
    for (let n = e.target; n && n !== host; n = n.parentNode) if (n.__go) {
      n.__go(e);
      return;
    }
  });
  const FROM = { maps: [76, 516], phone: [164, 516], apps: [252, 516], car: [120, 148], music: [342, 516], call: [772, 516], settings: [860, 516], calling: [512, 277] }, still = { matches: false };
  let was = "";
  const ease = "cubic-bezier(.22,1.15,.36,1)", small = { transform: "scale(.07)", borderRadius: "220px" }, big = { transform: "scale(1)", borderRadius: "0px" };
  window.__draw = () => {
    const now = c.state.stage, ch = now !== was, old = ch && !still.matches && now === "home" && (FROM[was] || FROM[c.state.want]) && host.querySelector(".scr"), from = was;
    was = now;
    let fly;
    if (old) {
      fly = document.createElement("div");
      fly.className = "flying " + c.renderVals().theme;
      const k = old.cloneNode(true);
      fly.append(k);
      document.getElementById("panel").append(fly);
      const [x, y] = FROM[from] || FROM[c.state.want];
      k.style.transformOrigin = x + "px " + y + "px";
      k.animate([big, { ...small, opacity: 1, offset: 0.85 }, { ...small, opacity: 0 }], { duration: 360, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }).onfinish = () => fly.remove();
    }
    morph(host, r(tpl, c.renderVals()));
    window.lens && lens();
    window.sync3d && sync3d();
    if (ch && !still.matches && from === "greet" && now === "home") host.querySelectorAll(".glass").forEach((e, i) => e.animate([{ transform: i ? "translateY(140px)" : "translateX(-190px)" }, { transform: "none" }], { duration: 700, delay: 120 + i * 90, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }));
    const el = ch && !still.matches && (now === "away" ? FROM[c.state.want] : FROM[now]) && from && host.querySelector(".scr");
    if (el) {
      const [x, y] = FROM[now] || FROM[c.state.want];
      el.style.transformOrigin = x + "px " + y + "px";
      el.animate([small, big], { duration: 430, easing: ease });
    }
  };
  __draw();
  c.componentDidMount();
  host.addEventListener("scroll", (e) => {
    const p = e.target;
    if (p.classList && p.classList.contains("pages")) {
      const n = Math.round(p.scrollLeft / 1024);
      if (n !== c.state.page) c.setState({ page: n });
    }
  }, true);
  {
    let p, x0, s0, far;
    host.addEventListener("pointerdown", (e) => {
      far = false;
      if (e.pointerType === "mouse" && (p = e.target.closest(".pages"))) {
        x0 = e.clientX;
        s0 = p.scrollLeft;
        e.preventDefault();
      }
    });
    addEventListener("pointermove", (e) => {
      if (!p) return;
      const d = (e.clientX - x0) / (bez.getBoundingClientRect().width / 1024);
      if (Math.abs(d) > 8) {
        far = true;
        p.style.scrollSnapType = "none";
        p.scrollLeft = s0 - d;
      }
    });
    addEventListener("pointerup", () => {
      if (!p) return;
      const q = p;
      p = null;
      if (!far) return;
      const d = q.scrollLeft - s0, to = Math.max(0, Math.min(1, Math.round(s0 / 1024) + (Math.abs(d) > 90 ? Math.sign(d) : 0)));
      q.scrollTo({ left: to * 1024, behavior: "smooth" });
      setTimeout(() => q.style.scrollSnapType = "x mandatory", 450);
    });
    host.addEventListener("click", (e) => {
      if (far) {
        far = false;
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    }, true);
  }
  addEventListener("mousemove", (e) => {
    const t = document.getElementById("tools");
    if (e.clientY > innerHeight - 10) t.classList.add("show");
    else if (e.clientY < innerHeight - 70) t.classList.remove("show");
  });
  window.carData = (d) => {
    const { speed, ...car } = d;
    c.setState((z) => ({ ...speed == null ? {} : { speed }, car: { ...z.car, live: true, ...car } }));
  };
  addEventListener("keydown", (e) => {
    if (!c.state.kb || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape") c.setState({ kb: "", q: "" });
    else if (e.key === "Enter") c.renderVals().qDone();
    else if (e.key === "Backspace" || /^[a-z -]$/i.test(e.key)) c.type(e.key);
    else return;
    e.preventDefault();
  });
  const bez = document.getElementById("bezel"), room = document.getElementById("room"), fit = () => {
    const w = window.innerWidth || document.documentElement.clientWidth || screen.width, h = window.innerHeight || document.documentElement.clientHeight || screen.height;
    let k = Math.min(w / 1024, h / 600);
    if (!(k > 0.05) || !isFinite(k)) k = 1;
    if (Math.abs(k - 1) < 0.01) k = 1;
    room.style.cssText = "position:fixed;left:0;top:0;width:" + w + "px;height:" + h + "px;overflow:hidden";
    bez.style.margin = "0";
    bez.style.transformOrigin = "0 0";
    bez.style.left = Math.round((w - 1024 * k) / 2) + "px";
    bez.style.top = Math.round((h - 600 * k) / 2) + "px";
    bez.style.transform = k === 1 ? "none" : "scale(" + k + ")";
  };
  addEventListener("resize", fit);
  addEventListener("load", fit);
  document.addEventListener("fullscreenchange", () => setTimeout(fit, 50));
  fit();
  [200, 600, 1500, 3e3].forEach((t) => setTimeout(fit, t));
  const st = document.getElementById("start");
  st.textContent = "Getting your car ready";
  st.disabled = true;
  window.carReady = () => {
    st.textContent = "Start the car";
    st.disabled = false;
  };
  setTimeout(() => window.carReady(), window.Sketchfab === void 0 && !navigator.onLine ? 0 : 15e3);
  st.onclick = () => {
    st.hidden = true;
    st.style.display = "none";
    c.welcome();
  };
  document.getElementById("tools").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.mode) {
      c.setState({ mode: b.dataset.mode });
      document.querySelectorAll(".seg button").forEach((x) => x.classList.toggle("sel", x === b));
    }
    if (b.dataset.do === "drive") {
      const go = !c.state.speed;
      c.setState({ speed: go ? 42 : 0 });
      b.textContent = go ? "Stop" : "Drive";
    }
    if (b.dataset.do === "iphone") {
      c.phone(!c.state.ph);
      b.textContent = c.state.ph ? "Disconnect iPhone" : "Connect iPhone";
    }
    if (b.dataset.do === "restart") {
      c.setState({ speed: 0 });
      document.querySelector("[data-do=drive]").textContent = "Drive";
      st.style.display = "none";
      c.welcome();
    }
    if (b.dataset.do === "full") document.documentElement.requestFullscreen();
  };
});
