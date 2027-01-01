const fs=require('fs');let urls={};try{urls=JSON.parse(fs.readFileSync('urls2.json'))}catch{}
const G={phone:['f','M6.6 3.2L9.4 3a1 1 0 0 1 1 .7l1 3.400a1 1 0 0 1-.3 1L9.200 9.800a11 11 0 0 0 5 5l1.700-1.900a1 1 0 0 1 1-.3l3.400 1a1 1 0 0 1 .7 1l-.2 2.800c-.1 1.700-1.300 2.800-3 2.700C10.600 19.700 4.300 13.400 3.900 6.200C3.800 4.500 4.900 3.300 6.600 3.200Z'],msg:['f','M12 3.500C6.700 3.500 2.500 7 2.500 11.300c0 2.500 1.400 4.700 3.600 6.100c0 1.300-.6 2.400-1.600 3.300c1.900 0 3.600-.7 4.900-1.800c.8.200 1.700.3 2.600.3c5.300 0 9.500-3.500 9.500-7.900S17.300 3.500 12 3.500Z'],wa:['s','M3.500 20.500l1.200-4.300A8.600 8.600 0 1 1 8 19.400ZM9 8.200c-.9.900-.8 2.300 1 4.200s3.400 2.300 4.500 1.300l.5-1-2-1.100-.9.900c-.9-.4-1.700-1.200-2.100-2.100l.8-.9-.9-2Z'],nav:['f','M20.500 3.500L3.500 10.800l7.400 2.300 2.300 7.400Z'],music:['f','M9 5.500L20 3v12.700a3 3 0 1 1-2-2.800V7.600L11 9.200v9a3 3 0 1 1-2-2.800Z'],moon:['f','M20.500 14.500A8.700 8.700 0 0 1 9.500 3.500a8.700 8.700 0 1 0 11 11Z'],power:['s','M12 3v8.500M6.700 6.300a7.800 7.800 0 1 0 10.600 0'],iphone:['s','M8 2.500h8a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2ZM10.500 5h3'],bt:['s','M7 7.500l10 9-5 4.500V3l5 4.500-10 9'],plug:['s','M4 8h16l-1.500 8h-13ZM8 12h.01M12 12h.01M16 12h.01'],back:['s','M15 4l-8 8 8 8'],apps:['f','M4 4h6.500v6.500H4ZM13.500 4H20v6.500h-6.500ZM4 13.500h6.500V20H4ZM13.500 13.500H20V20h-6.500Z'],home:['f','M12 3L2.500 11.500H5V21h5v-6h4v6h5v-9.500h2.500Z'],prev:['f','M20 5v14l-8-7ZM11 5v14l-8-7Z'],next:['f','M4 5v14l8-7ZM13 5v14l8-7Z'],pause:['f','M6.500 4.500h4v15h-4ZM13.500 4.500h4v15h-4Z'],play:['f','M7 4l13 8-13 8Z'],search:['s','M10.500 17a6.500 6.500 0 1 0 0-13a6.500 6.500 0 0 0 0 13ZM15.500 15.500L21 21'],cam:['f','M8.500 5.500L10 3.500h4l1.500 2H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7.500a2 2 0 0 1 2-2ZM12 17a4 4 0 1 0 0-8a4 4 0 0 0 0 8Z'],del:['s','M9 5h11v14H9l-6-7ZM12 9.500l5 5M17 9.500l-5 5'],work:['f','M9 6V4h6v2h5a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1ZM10.500 6h3v-.5h-3Z']};
const g=(n,s=28)=>{const[k,d]=G[n];return`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" ${k=='f'?'fill="currentColor" fill-rule="evenodd"':'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'} style="flex: none; display: block"><path d="${d}"></path></svg>`};
const B='border: 0; padding: 0; margin: 0; font: inherit; color: inherit; cursor: pointer; ',C='display: flex; align-items: center; justify-content: center; ',col='display: flex; flex-direction: column; ';
const ab=(l,t,w,h)=>`position: absolute; left: ${l}px; top: ${t}px; width: ${w}px; height: ${h}px; box-sizing: border-box; `;
const tile=(n,bg,s,fg='#ffffff')=>`<span style="${C}width: ${s}px; height: ${s}px; border-radius: ${Math.round(s*.235)}px; background: ${bg}; color: ${fg}">${g(n,Math.round(s*.6))}</span>`;
const AP={iphone:'#0a84ff',phone:'#30c552',msg:'#30c552',wa:'#1fae55',nav:'#1a73e8',music:'#fa2d48',cam:'#8e8e93'};
const dock=[['iphone','iPhone','openPhone'],['phone','Phone','openCall'],['msg','Messages','openMsg'],['wa','WhatsApp','openWa'],['nav','Maps','openMaps'],['music','Music','openMusic'],['apps','Apps','openPhone']];
const IF=(v,b)=>`<sc-if value="{{ ${v} }}" hint-placeholder-val="{{ ${v=='isHome'||v=='isDay'} }}">${b}</sc-if>`;
const img=(f,st,alt='')=>`<img src="@@${f}" alt="${alt}" style="${st}">`;
const full='position: absolute; left: 0; top: 0; width: 1024px; height: 600px';
const back=`<button type="button" aria-label="Back to home" onClick="{{ goHome }}" class="card" style="${B}${C}${ab(20,20,68,68)}border-radius: 22px">${g('back',32)}</button>`;
const body=`
${IF('isDay',img('scene-day',full))}${IF('isNight',img('scene-night',full))}
${IF('isHome',`
${IF('isNight',`<svg aria-hidden="true" width="64" height="64" viewBox="0 0 64 64" style="position: absolute; left: 394px; top: 22px"><path d="M40 6A26 26 0 1 0 58 44A24 24 0 0 1 40 6Z" fill="#f2efdf"></path></svg>`)}
<div style="${ab(28,20,330,110)}"><div style="font-size: 76px; font-weight: 600; line-height: 1; letter-spacing: -2px">{{ time }}</div><div style="font-size: 21px; font-weight: 500; margin-top: 4px">{{ date }}</div></div>
<button type="button" aria-label="Day or night mode" onClick="{{ cycleMode }}" class="card" style="${B}${C}${ab(496,24,144,52)}gap: 8px; border-radius: 26px; font-size: 17px; font-weight: 600">${g('moon',22)}<span>{{ modeLabel }}</span></button>
<button type="button" aria-label="Your Civic. Tap to replay the welcome" onClick="{{ replay }}" style="${B}${ab(64,124,540,283)}">${IF('isDay',img('rebirth-day','width: 540px; height: 283px; display: block','White Honda Civic Rebirth'))}${IF('isNight',img('rebirth-night','width: 540px; height: 283px; display: block','White Honda Civic Rebirth, headlights on'))}</button>
<div class="card" style="${ab(28,408,612,76)}border-radius: 24px; display: flex; align-items: center; padding: 0 24px; gap: 26px">
<div style="${col}flex: 1"><div style="font-size: 28px; font-weight: 700; line-height: 1.1">{{ tripTime }}</div><div class="dim" style="font-size: 16px">Time this start</div></div>
<div class="line" style="width: 1px; height: 44px"></div>
<div style="${col}flex: 1"><div style="font-size: 28px; font-weight: 700; line-height: 1.1">{{ tripKm }} km</div><div class="dim" style="font-size: 16px">Distance this start</div></div>
<div class="line" style="width: 1px; height: 44px"></div>
<div style="${col}gap: 5px; font-size: 16px; font-weight: 600"><div style="display: flex; align-items: center; gap: 8px">${g('bt',18)}iPhone</div><div style="display: flex; align-items: center; gap: 8px">${g('plug',18)}OBD</div></div></div>
<button type="button" aria-label="Open maps" onClick="{{ openMaps }}" style="${B}${ab(660,20,344,206)}border-radius: 28px; overflow: hidden; text-align: left">
${IF('isSat',img('m3-sat','position: absolute; left: -130px; top: -110px; width: 700px; height: 410px'))}${IF('mapDay',img('m3-day','position: absolute; left: -130px; top: -110px; width: 700px; height: 410px'))}${IF('mapNight',img('m3-night','position: absolute; left: -130px; top: -110px; width: 700px; height: 410px'))}
<span style="position: absolute; left: 157px; top: 62px; width: 30px; height: 30px; box-sizing: border-box; border-radius: 50%; background: #0a84ff; border: 5px solid #ffffff"></span>
<span class="card" style="${ab(0,142,344,64)}display: flex; align-items: center; gap: 12px; padding: 0 16px; font-size: 20px; font-weight: 700">${tile('nav','#1a73e8',40)}Maps</span></button>
<button type="button" aria-label="Switch map between 3D and satellite" onClick="{{ toggleSat }}" class="chip" style="${B}${C}${ab(878,172,114,44)}border-radius: 22px; font-size: 16px; font-weight: 700">{{ satLabel }}</button>
<div class="card" style="${ab(660,240,344,136)}border-radius: 28px; padding: 14px 18px 10px; ${col}justify-content: space-between">
<button type="button" onClick="{{ openMusic }}" style="${B}display: flex; align-items: center; gap: 14px; text-align: left">${tile('music','#fa2d48',48)}<span style="${col}"><span style="font-size: 20px; font-weight: 700; line-height: 1.2">{{ song }}</span><span class="dim" style="font-size: 16px">{{ artist }}</span></span></button>
<div style="display: flex; justify-content: space-around; align-items: center"><button type="button" aria-label="Previous song" onClick="{{ prev }}" style="${B}${C}width: 84px; height: 56px">${g('prev',36)}</button><button type="button" aria-label="Play or pause" onClick="{{ toggle }}" style="${B}${C}width: 84px; height: 56px">${IF('playing',g('pause',42))}${IF('paused',g('play',42))}</button><button type="button" aria-label="Next song" onClick="{{ next }}" style="${B}${C}width: 84px; height: 56px">${g('next',36)}</button></div></div>
<button type="button" onClick="{{ openCall }}" style="${B}${C}${ab(660,390,165,94)}gap: 12px; border-radius: 28px; background: #248a3d; color: #ffffff; font-size: 24px; font-weight: 700">${g('phone',36)}Call</button>
<button type="button" onClick="{{ sleep }}" style="${B}${C}${ab(839,390,165,94)}gap: 10px; border-radius: 28px; background: #1c1c1e; color: #ffffff; font-size: 19px; font-weight: 700; text-align: left; line-height: 1.15">${g('power',34)}<span>Screen<br>off</span></button>
<div class="card" style="${ab(28,498,976,90)}border-radius: 30px; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr))">
${dock.map(d=>`<button type="button" onClick="{{ ${d[2]} }}" style="${B}${C}flex-direction: column; gap: 3px; font-size: 14px; font-weight: 600">${tile(d[0],AP[d[0]]||'#636366',54)}<span>${d[1]}</span></button>`).join('\n')}</div>`)}
${IF('isMaps',`<div style="${full}; overflow: hidden">${IF('isSat',img('m3-sat',full))}${IF('mapDay',img('m3-day',full))}${IF('mapNight',img('m3-night',full))}
<svg aria-hidden="true" width="120" height="120" viewBox="0 0 120 120" style="position: absolute; left: 454px; top: 272px"><ellipse cx="60" cy="66" rx="54" ry="38" fill="#0a84ff" opacity=".25"></ellipse><path d="M60 24L88 86L60 73L32 86Z" fill="#0a84ff" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"></path></svg></div>
${back}
<button type="button" class="card" style="${B}${ab(104,20,420,68)}border-radius: 22px; display: flex; align-items: center; gap: 14px; padding: 0 22px; font-size: 21px; font-weight: 500">${g('search',26)}<span class="dim">Where to?</span></button>
<div class="card" style="${ab(744,20,260,68)}border-radius: 22px; padding: 6px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px">
<button type="button" onClick="{{ set3d }}" class="{{ cls3d }}" style="${B}${C}border-radius: 17px; font-size: 20px; font-weight: 700">3D</button><button type="button" onClick="{{ setSat }}" class="{{ clsSat }}" style="${B}${C}border-radius: 17px; font-size: 20px; font-weight: 700">Satellite</button></div>
<div style="${ab(20,508,560,72)}display: flex; gap: 12px">${[['home','Home'],['work','Work']].map(x=>`<button type="button" class="card" style="${B}${C}gap: 12px; width: 168px; height: 72px; border-radius: 24px; font-size: 22px; font-weight: 700">${g(x[0],30)}${x[1]}</button>`).join('')}</div>
<div class="card" style="${ab(752,548,252,32)}${C}border-radius: 16px; font-size: 13px">Map data © OpenStreetMap</div>`)}
${IF('isMusic',`${back}<div style="${ab(112,110,360,360)}${C}border-radius: 36px; background: #fa2d48; color: #ffffff">${g('music',190)}</div>
<div class="card" style="${ab(512,110,440,360)}border-radius: 36px; padding: 40px 36px; ${col}justify-content: space-between"><div><div style="font-size: 44px; font-weight: 700; line-height: 1.1">{{ song }}</div><div class="dim" style="font-size: 24px; margin-top: 6px">{{ artist }}</div></div><div class="line" style="height: 8px; border-radius: 4px"><div style="width: 38%; height: 8px; border-radius: 4px; background: #fa2d48"></div></div>
<div style="display: flex; justify-content: space-between"><button type="button" aria-label="Previous song" onClick="{{ prev }}" style="${B}${C}width: 100px; height: 100px">${g('prev',56)}</button><button type="button" aria-label="Play or pause" onClick="{{ toggle }}" style="${B}${C}width: 100px; height: 100px">${IF('playing',g('pause',72))}${IF('paused',g('play',72))}</button><button type="button" aria-label="Next song" onClick="{{ next }}" style="${B}${C}width: 100px; height: 100px">${g('next',56)}</button></div></div>`)}
${IF('isCall',`${back}<div style="${ab(104,20,420,68)}display: flex; align-items: center; font-size: 34px; font-weight: 700">Call from iPhone</div>
<div style="${ab(28,110,470,464)}${col}gap: 14px"><sc-for list="{{ favs }}" as="p" hint-placeholder-count="4"><button type="button" onClick="{{ p.call }}" class="card" style="${B}flex: 1; display: flex; align-items: center; gap: 18px; padding: 0 22px; border-radius: 26px; font-size: 25px; font-weight: 700"><span style="${C}width: 62px; height: 62px; border-radius: 50%; background: #636a75; color: #ffffff; font-size: 26px">{{ p.ini }}</span><span style="flex: 1; text-align: left">{{ p.name }}</span><span style="color: #30a14e; display: flex">${g('phone',36)}</span></button></sc-for></div>
<div class="card" style="${ab(520,24,484,550)}border-radius: 32px; padding: 20px 28px; ${col}gap: 10px"><div style="display: flex; align-items: center; height: 54px"><div style="flex: 1; font-size: 34px; font-weight: 600; text-align: center">{{ number }}</div><button type="button" aria-label="Delete last digit" onClick="{{ del }}" style="${B}${C}width: 60px; height: 54px">${g('del',32)}</button></div>
<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; flex: 1"><sc-for list="{{ keys }}" as="k" hint-placeholder-count="12"><button type="button" onClick="{{ k.press }}" class="key" style="${B}border-radius: 22px; font-size: 32px; font-weight: 600">{{ k.n }}</button></sc-for></div>
<button type="button" onClick="{{ dial }}" style="${B}${C}gap: 12px; height: 72px; border-radius: 24px; background: #248a3d; color: #ffffff; font-size: 24px; font-weight: 700">${g('phone',32)}Call</button></div>`)}
${IF('isCalling',`<div style="${full}; background: #101a2c; color: #ffffff; ${col}align-items: center; justify-content: center; gap: 14px"><div style="${C}width: 150px; height: 150px; border-radius: 50%; background: #636a75; font-size: 64px; font-weight: 600">{{ calleeIni }}</div><div style="font-size: 46px; font-weight: 700">{{ callee }}</div><div style="font-size: 23px; color: #c8d2e2">Calling on your iPhone…</div><button type="button" aria-label="End call" onClick="{{ openCall }}" style="${B}${C}gap: 14px; margin-top: 30px; width: 260px; height: 88px; border-radius: 44px; background: #d70015; font-size: 26px; font-weight: 700">${g('phone',36)}End call</button></div>`)}
${IF('isPhone',`${back}<div style="${ab(104,20,420,68)}display: flex; align-items: center; font-size: 34px; font-weight: 700">Ansab’s iPhone</div>
<div style="${ab(28,110,540,464)}display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px"><sc-for list="{{ quick }}" as="q" hint-placeholder-count="4"><button type="button" onClick="{{ q.open }}" class="card" style="${B}border-radius: 30px; padding: 24px; ${col}align-items: flex-start; justify-content: space-between; font-size: 26px; font-weight: 700"><span style="${C}width: 82px; height: 82px; border-radius: 20px; background: {{ q.bg }}; color: #ffffff"><svg aria-hidden="true" width="50" height="50" viewBox="0 0 24 24" fill="{{ q.fill }}" stroke="{{ q.stroke }}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill-rule="evenodd"><path d="{{ q.d }}"></path></svg></span><span>{{ q.name }}</span></button></sc-for></div>
<div style="${ab(652,10,290,580)}border-radius: 46px; background: #0b0b0d; padding: 9px"><div class="ph" style="position: relative; width: 272px; height: 562px; border-radius: 38px; overflow: hidden; box-sizing: border-box; padding: 14px 18px">
<div style="display: flex; justify-content: space-between; align-items: center; height: 26px; font-size: 15px; font-weight: 700; padding: 0 8px"><span>{{ time }}</span><span style="width: 76px; height: 22px; border-radius: 11px; background: #0b0b0d"></span><span>82%</span></div>
${IF('phHome',`<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px 8px; margin-top: 30px"><sc-for list="{{ apps }}" as="a" hint-placeholder-count="9"><button type="button" onClick="{{ a.open }}" style="${B}${col}align-items: center; gap: 5px; font-size: 13px; font-weight: 600"><span style="${C}width: 62px; height: 62px; border-radius: 15px; background: {{ a.bg }}; color: #ffffff"><svg aria-hidden="true" width="37" height="37" viewBox="0 0 24 24" fill="{{ a.fill }}" stroke="{{ a.stroke }}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill-rule="evenodd"><path d="{{ a.d }}"></path></svg></span><span>{{ a.name }}</span></button></sc-for></div>`)}
${IF('phChat',`<div style="font-size: 27px; font-weight: 700; margin: 18px 4px 10px">{{ chatApp }}</div><div style="${col}gap: 8px"><sc-for list="{{ chats }}" as="c" hint-placeholder-count="4"><div class="card" style="border-radius: 18px; padding: 12px 14px; ${col}gap: 2px"><div style="display: flex; justify-content: space-between; font-size: 17px; font-weight: 700"><span>{{ c.name }}</span><span class="dim" style="font-size: 13px; font-weight: 500">{{ c.at }}</span></div><div class="dim" style="font-size: 15px">{{ c.text }}</div></div></sc-for></div>`)}
<button type="button" aria-label="iPhone home" onClick="{{ phoneHome }}" style="${B}${C}position: absolute; left: 56px; bottom: 0; width: 160px; height: 44px"><span style="width: 120px; height: 5px; border-radius: 3px; background: currentColor"></span></button></div></div>`)}
${IF('isGreet',`<button type="button" aria-label="Welcome. Tap to continue" onClick="{{ goHome }}" style="${B}${full}; text-align: center; overflow: hidden">${IF('isDay',img('scene-day',full))}${IF('isNight',img('scene-night',full))}
<span style="position: absolute; left: 92px; top: 34px; width: 840px; display: block; font-size: 42px; font-weight: 700; line-height: 1.18; text-wrap: balance">Hey Ansab, we're ready to take off. Please fasten your seatbelt</span>
<span class="rise" style="position: absolute; left: 162px; top: 176px; width: 700px; height: 367px; display: block">${IF('isDay',img('rebirth-night','width: 700px; height: 367px','White Honda Civic Rebirth with headlights on'))}${IF('isNight',img('rebirth-night','width: 700px; height: 367px','White Honda Civic Rebirth with headlights on'))}</span></button>`)}
${IF('isSleep',`<button type="button" aria-label="Screen is off. Tap to turn on" onClick="{{ goHome }}" style="${B}${full}; background: #000000"></button>`)}
`;
const ic=n=>({d:G[n][1],fill:G[n][0]=='f'?'currentColor':'none',stroke:G[n][0]=='f'?'none':'currentColor'});
const logic=(stage,mode,sat,play)=>`
const IC = ${JSON.stringify(Object.fromEntries(['phone','msg','wa','nav','music','cam'].map(n=>[n,{...ic(n),bg:AP[n]}])))};
const SONGS = [['Canal Road', 'Sample artist'], ['Monsoon Drive', 'Sample artist'], ['Late Checkout', 'Sample artist']];
const FAVS = ['Favorite 1', 'Favorite 2', 'Favorite 3', 'Favorite 4'];
class Component extends DCLogic {
  state = { stage: '${stage}', mode: '${mode}', sat: ${sat}, play: true, song: 0, num: '', callee: '', chat: '', t0: Date.now()${stage=='greet'?'':' - 1452000'}, now: Date.now() };
  componentDidMount() {
    this.tick = setInterval(() => this.setState({ now: Date.now() }), 1000);
    if (${play}) this.wait = setTimeout(() => this.setState((s) => s.stage === 'greet' ? { stage: 'home' } : {}), 7000);
  }
  componentWillUnmount() { clearInterval(this.tick); clearTimeout(this.wait); }
  go(stage, more) { clearTimeout(this.wait); this.setState({ stage, ...more }); }
  welcome() {
    clearTimeout(this.wait);
    this.setState({ stage: 'greet', t0: Date.now(), now: Date.now() });
    try { const u = new SpeechSynthesisUtterance("Hey Ansab, we're ready to take off. Please fasten your seatbelt"); u.rate = 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
    this.wait = setTimeout(() => this.setState((s) => s.stage === 'greet' ? { stage: 'home' } : {}), 7000);
  }
  renderVals() {
    const s = this.state, d = new Date(s.now), h = d.getHours();
    const night = s.mode === 'night' || (s.mode === 'auto' && (h >= 18 || h < 6));
    const sec = Math.max(0, Math.floor((s.now - s.t0) / 1000)), m = Math.floor(sec / 60);
    const is = (x) => s.stage === x;
    const song = (k) => () => this.setState((v) => ({ song: (v.song + k + 3) % 3, play: true }));
    const call = (n) => () => this.go('calling', { callee: n });
    const chat = (n) => () => this.go('phone', { chat: n });
    const open = { Phone: () => this.go('call'), Messages: chat('Messages'), WhatsApp: chat('WhatsApp'), Maps: () => this.go('maps'), Music: () => this.go('music'), Camera: () => {} };
    const app = (n, k) => ({ ...IC[k], name: n, open: open[n] });
    return {
      theme: night ? 'night' : 'day', isDay: !night, isNight: night,
      isHome: is('home'), isMaps: is('maps'), isMusic: is('music'), isCall: is('call'), isCalling: is('calling'), isPhone: is('phone'), isGreet: is('greet'), isSleep: is('sleep'),
      time: ((h + 11) % 12 + 1) + ':' + String(d.getMinutes()).padStart(2, '0'),
      date: d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }),
      modeLabel: { auto: 'Auto', day: 'Day', night: 'Night' }[s.mode],
      cycleMode: () => this.setState((v) => ({ mode: { auto: 'day', day: 'night', night: 'auto' }[v.mode] })),
      tripTime: m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m > 0 ? m + ' min' : sec + ' sec',
      tripKm: (sec * 0.0127).toFixed(1),
      isSat: s.sat, mapDay: !s.sat && !night, mapNight: !s.sat && night, satLabel: s.sat ? '3D' : 'Satellite',
      cls3d: s.sat ? '' : 'on', clsSat: s.sat ? 'on' : '',
      toggleSat: () => this.setState((v) => ({ sat: !v.sat })), set3d: () => this.setState({ sat: false }), setSat: () => this.setState({ sat: true }),
      song: SONGS[s.song][0], artist: SONGS[s.song][1], playing: s.play, paused: !s.play, prev: song(-1), next: song(1), toggle: () => this.setState((v) => ({ play: !v.play })),
      goHome: () => this.go('home'), openMaps: open.Maps, openMusic: open.Music, openCall: open.Phone, openPhone: () => this.go('phone', { chat: '' }), openMsg: open.Messages, openWa: open.WhatsApp, sleep: () => this.go('sleep'), replay: () => this.welcome(), phoneHome: () => this.setState({ chat: '' }),
      favs: FAVS.map((n, i) => ({ name: n, ini: String(i + 1), call: call(n) })),
      keys: '123456789*0#'.split('').map((n) => ({ n, press: () => this.setState((v) => ({ num: (v.num + n).slice(0, 14) })) })),
      number: s.num || 'Enter number', del: () => this.setState((v) => ({ num: v.num.slice(0, -1) })), dial: () => { if (s.num) this.go('calling', { callee: s.num }); },
      callee: s.callee, calleeIni: (s.callee.match(/^Favorite (.)/) || [0, '#'])[1],
      quick: [app('WhatsApp', 'wa'), app('Messages', 'msg'), app('Phone', 'phone'), app('Maps', 'nav')],
      apps: [app('Phone', 'phone'), app('Messages', 'msg'), app('WhatsApp', 'wa'), app('Maps', 'nav'), app('Music', 'music'), app('Camera', 'cam')],
      phHome: !s.chat, phChat: !!s.chat, chatApp: s.chat,
      chats: [['Sample chat 1', 'Are you on the way?', '7:31'], ['Sample chat 2', 'See you at eight', '6:58'], ['Sample chat 3', 'Thanks!', '5:20'], ['Sample chat 4', 'Call me when free', '4:05']].map(([name, text, at]) => ({ name, text, at })),
    };
  }
}
`;
const mk=(title,args,u,local)=>`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./${local?'../shim.js':'support.js'}"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&display=swap">
<style>
body{margin:0}
a{color:inherit}a:hover{color:inherit}
button{background:none}
.day{color:#0c1a2b}.night{color:#f4f7fc}
.day .card{background:#ffffff}.night .card{background:#1d2738}
.day .dim{color:#4b5a6b}.night .dim{color:#b4c0d2}
.day .line{background:#d5dce4}.night .line{background:#3a475c}
.day .chip,.day .key{background:#e6ebf1}.night .chip,.night .key{background:#33415a}
.day .on{background:#0066d6;color:#fff!important}.night .on{background:#0a6fe0;color:#fff!important}
.day .ph{background:#bcdcf3}.night .ph{background:#131c33}
button:focus-visible{outline:4px solid #0a84ff;outline-offset:2px}
@keyframes rise{from{transform:translateY(40px) scale(.94);opacity:.2}}
.rise{animation:rise 1.4s ease-out}
@media (prefers-reduced-motion:reduce){.rise{animation:none}}
</style>
</helmet>
<div class="{{ theme }}" style="width: 1024px; height: 600px; box-sizing: border-box; position: relative; overflow: hidden; font-family: -apple-system, 'SF Pro Display', Inter, sans-serif; font-weight: 500; font-variant-numeric: tabular-nums; user-select: none">${body.replace(/@@([\w-]+)/g,(m,f)=>u(f))}</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1024,"height":600}}'>${logic(...args)}</script>
</body>
</html>
`;
const V=[['Civic','Try it: full demo',['greet','auto',false,true]],['HomeDay','Home, day',['home','day',false,false]],['HomeNight','Home, night',['home','night',false,false]],['Maps3D','Maps, 3D',['maps','day',false,false]],['MapsSatellite','Maps, satellite',['maps','day',true,false]],['IPhone','iPhone on screen',['phone','night',false,false]]];
for(const[f,t,a]of V){fs.writeFileSync(`project/${f}.dc.html`,mk(t,a,x=>urls[x]||'MISSING'));fs.writeFileSync(`local/${f}.html`,mk(t,a,x=>`../assets/${x}.svg`,1))}
const ix=JSON.parse(fs.readFileSync('project/canvas.json'));ix.pages=[{id:'v2',name:'Civic home screen'},{id:'old',name:'First ideas'}];
for(const k of ['Main','Cluster','MapFirst','Blocks','NightRoad'])ix.boards[k+'.dc.html'].page='old';
V.forEach(([f,t],i)=>ix.boards[f+'.dc.html']={x:(i%2)*1104,y:Math.floor(i/2)*720,w:1024,h:600,title:t,page:'v2',is_interactive:true});
ix.order=[...V.map(v=>v[0]+'.dc.html'),...['Main','Cluster','MapFirst','Blocks','NightRoad'].map(k=>k+'.dc.html')];ix.launch={view:'canvas',page:'v2'};
fs.writeFileSync('project/canvas.json',JSON.stringify(ix,null,1));
