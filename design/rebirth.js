const fs=require('fs');
function car(night,file){
const n=night;const c=n?{hood:['#f2f5f9','#c3cad4'],front:['#e6ebf1','#8c95a2'],side:['#cfd6df','#6a7380'],roof:'#dfe5ec',ln:'#5c6570',lamp:'#ffffff'}:{hood:['#ffffff','#eef1f4'],front:['#fbfcfd','#c8cfd6'],side:['#f1f4f6','#b4bdc6'],roof:'#ffffff',ln:'#8d97a1',lamp:'#f4f8fb'};
const g=(id,a,x1=0,y1=0,x2=0,y2=1)=>`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a[0]}"/><stop offset="1" stop-color="${a[1]}"/></linearGradient>`;
const spokes=(cx,cy,rx,ry)=>`<g transform="translate(${cx} ${cy}) scale(${rx/50} ${ry/50})"><circle r="50" fill="#1b1e22"/>${[0,72,144,216,288].map(a=>`<g transform="rotate(${a+8})"><path d="M-5 -6L-17 -46L-8 -49L0 -12L8 -49L17 -46L5 -6Z" fill="url(#rim)"/><path d="M0 -12L-8 -49L-5 -49.500L0 -20Z" fill="#7d858e"/></g>`).join('')}<circle r="48" fill="none" stroke="#d9dee3" stroke-width="3.500"/><circle r="9" fill="#dfe4e8"/><circle r="4.500" fill="#6b737c"/></g>`;
fs.writeFileSync(file,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="150 138 690 362" width="1380" height="724"><defs>
${g('hood',c.hood)}${g('front',c.front)}${g('side',c.side,0,0,.15,1)}${g('glass',n?['#5a6675','#10151c']:['#8b97a2','#2a3138'],.9,0,.2,1)}${g('sg',n?['#3b4552','#0c1015']:['#7d8994','#2c333a'])}${g('rim',['#f5f7f9','#a6adb5'],0,0,1,1)}${g('chr',['#ffffff','#8b939c'])}
<radialGradient id="sh"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset=".65" stop-color="#000" stop-opacity=".34"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<radialGradient id="gl"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".25" stop-color="#dcebff" stop-opacity=".5"/><stop offset="1" stop-color="#bcd8ff" stop-opacity="0"/></radialGradient>
<clipPath id="fw"><path d="M556 300H700V500H500V441L536 441C550 436 554 410 556 380Z"/></clipPath></defs>
<ellipse cx="500" cy="428" rx="345" ry="56" fill="url(#sh)"/>
<path d="M214 426L330 432L318 452C280 460 236 452 214 432Z" fill="#0c0d0f"/>
<path d="M505 440L560 436V484C536 480 516 462 505 440Z" fill="#0c0d0f"/>
<path d="M748 372C750 395 764 420 786 420L800 380L770 330Z" fill="#0c0d0f"/>
<path d="M176 408C172 380 172 345 181 322C184 306 194 296 206 289C222 272 258 252 300 239C336 206 380 176 428 162C480 152 560 149 640 151C668 151 694 156 716 167C746 182 772 206 790 222C802 228 808 236 810 250C816 270 819 300 817 325C815 345 810 362 804 372L745 386L640 416L540 441C470 447 330 442 220 424C196 420 180 416 176 408Z" fill="url(#front)"/>
<path d="M562 291C580 272 598 262 612 256C670 244 740 234 800 228C808 236 810 250 812 262C817 285 819 305 817 325C815 345 810 362 804 372L745 386L640 416L540 441C552 424 556 404 558 378C560 350 566 320 562 291Z" fill="url(#side)"/>
<path d="M300 239C258 252 222 272 206 289L228 304C300 302 380 308 440 307C470 302 486 301 490 299C520 284 552 262 578 240C490 234 380 236 300 239Z" fill="url(#hood)"/>
<path d="M578 240C552 262 520 284 490 299C520 294 544 290 562 291C580 272 598 262 612 256L650 190L660 160L644 158L620 192Z" fill="${c.hood[0]}"/>
<path d="M578 240C552 262 520 284 488 300" fill="none" stroke="${c.ln}" stroke-width="1.600"/>
<path d="M340 243C310 262 290 282 284 302M500 241C470 262 440 286 428 306" fill="none" stroke="${c.ln}" stroke-width="2" opacity=".25"/>
<path d="M428 162C480 152 560 149 640 151C668 151 694 156 716 167L700 166C686 160 668 162 654 170L644 158C570 158 490 158 428 166Z" fill="${c.roof}"/>
<path d="M486 155C530 151 600 151 634 153L620 156H500Z" fill="#3c444c"/>
<path d="M300 240C336 206 380 176 428 162L424 167C384 184 346 212 318 241Z" fill="#14171b"/>
<path d="M318 241C346 212 384 184 424 166C490 158 570 158 644 158L620 192L578 240C490 234 400 234 318 241Z" fill="url(#glass)"/>
<path d="M430 168C500 162 580 161 640 161L618 192C600 200 560 196 520 190C480 184 440 180 412 178Z" fill="#fff" opacity="${n?.1:.22}"/>
<path d="M322 240C400 232 500 232 578 239L574 243C490 237 400 237 318 243Z" fill="#14171b"/><path d="M402 236L470 231L520 237" fill="none" stroke="#0c0e10" stroke-width="2.500"/>
<path d="M608 259C622 232 638 200 656 178C668 166 690 161 704 166C728 174 752 198 770 231C740 236 670 246 608 259Z" fill="#14171b"/>
<path d="M618 252C626 236 634 222 641 210L649 244Z" fill="url(#sg)"/>
<path d="M645 204C654 188 666 174 690 168L705 234L655 243Z" fill="url(#sg)"/><path d="M702 169C722 176 738 192 748 212L752 229L717 233Z" fill="url(#sg)"/><path d="M744 200C752 208 758 218 763 228L755 229Z" fill="url(#sg)"/>
<path d="M608 259C670 246 740 236 770 231L772 234C740 240 670 250 606 263Z" fill="url(#chr)"/>
<path d="M655 250C652 300 648 360 646 412M716 240C726 290 722 340 712 394M762 238C772 262 774 290 764 318" fill="none" stroke="${c.ln}" stroke-width="1.500" opacity=".8"/>
<path d="M566 300C640 292 740 276 812 262L813 268C740 284 640 300 566 308Z" fill="#fff" opacity=".4"/>
<path d="M640 404L746 376" stroke="${c.ln}" stroke-width="1.600" opacity=".7"/>
<path d="M708 268C716 264 726 264 730 268C726 274 714 276 708 272ZM768 254C774 250 782 250 785 254C782 259 772 261 768 258Z" fill="${c.hood[0]}" stroke="${c.ln}" stroke-width="1.200"/>
<path d="M658 240C656 222 668 213 684 213C700 213 708 222 708 233C706 241 690 246 668 248Z" fill="${c.hood[0]}" stroke="${c.ln}" stroke-width="1"/><path d="M674 231L706 228L706 234L676 238Z" fill="#aab3bb"/><path d="M658 242L670 249L660 254L654 250Z" fill="#14171b"/>
<path d="M801 236C808 240 811 250 812 264L806 262C804 252 802 244 801 236Z" fill="#c4161c"/>
<path d="M226 306C290 303 370 310 446 309L412 345C360 350 290 348 246 342C234 336 228 322 226 306Z" fill="#121417"/>
<path d="M226 306C290 303 370 310 446 309L434 320C380 322 340 322 316 320L288 319C262 318 244 316 230 314Z" fill="url(#chr)"/>
<path d="M236 328L286 332M320 334L420 332" stroke="#59616a" stroke-width="2"/>
<path d="M289 314H317L314 343H291Z" fill="#f4f6f8" stroke="#5d666f" stroke-width="1.500"/><path d="M295 318L298 339M311 318L308 339M297 329H309" stroke="#20252a" stroke-width="3.600" fill="none"/>
<path d="M413 343C424 326 434 314 446 308C486 300 526 293 562 291C562 300 554 312 544 319C520 332 460 342 413 343Z" fill="#2b3138"/><path d="M424 339C432 326 440 318 450 313C484 305 520 299 554 296C550 306 544 313 538 316C512 328 464 337 424 339Z" fill="${c.lamp}" opacity="${n?1:.72}"/>
<circle cx="492" cy="316" r="13" fill="#39424b"/><circle cx="492" cy="316" r="9" fill="${n?'#fff':'#c7d2dc'}"/><circle cx="458" cy="323" r="9" fill="#525c66"/><circle cx="458" cy="323" r="6" fill="${n?'#fff':'#dbe3ea'}"/><path d="M518 303L552 297C548 307 542 313 530 317Z" fill="#f2b26a" opacity=".75"/>
<path d="M189 300C192 295 198 291 205 290C214 296 221 302 224 308C228 318 230 328 231 337C214 336 200 330 192 318Z" fill="#2b3138"/><path d="M194 301C198 297 202 295 206 295C214 301 219 306 221 312C224 320 225 326 225 331C212 329 202 324 197 315Z" fill="${c.lamp}" opacity="${n?1:.72}"/>
<path d="M182 352C260 366 480 372 556 346" fill="none" stroke="${c.ln}" stroke-width="1.500" opacity=".35"/>
<path d="M216 392C240 386 350 396 388 394C392 402 394 410 394 419C340 422 262 418 224 410C220 404 217 398 216 392Z" fill="#14171a"/>
<path d="M414 396C446 391 480 391 500 394C508 402 514 410 517 417C490 421 456 422 436 420C428 414 420 404 414 396Z" fill="#14171a"/><ellipse cx="471" cy="407" rx="23" ry="10" fill="#cfd7de" stroke="#7b848d"/><ellipse cx="471" cy="407" rx="14" ry="6.500" fill="${n?'#fff':'#9aa5af'}"/>
<path d="M181 380C188 377 196 380 200 388C203 396 204 402 203 404L186 402C182 396 181 388 181 380Z" fill="#14171a"/><ellipse cx="191" cy="392" rx="6" ry="8" fill="${n?'#fff':'#b7c1ca'}"/>
<path d="M178 410C250 432 460 448 548 430L540 441C470 447 330 442 220 424C196 420 180 416 178 410Z" fill="#000" opacity=".2"/>
<path d="M242 354L344 359V398L242 391Z" fill="#f7f8f6" stroke="#22272c" stroke-width="2"/><path d="M243 355L257 356V391L243 390Z" fill="#0b6b3a"/><text transform="translate(300 384) skewY(3)" font-family="Arial,sans-serif" font-size="22" font-weight="700" text-anchor="middle" fill="#14171a">CIVIC</text>
<path d="M556 400C554 360 570 325 596 322C626 320 644 362 645 416L620 424Z" fill="#0a0b0d"/>
<g clip-path="url(#fw)"><ellipse cx="578" cy="410" rx="56" ry="74" fill="#0c0d0f"/><ellipse cx="594" cy="407" rx="48" ry="75" fill="#17191c"/>${spokes(597,407,39,61)}</g>
<path d="M764 384C764 340 776 312 790 308C800 308 804 330 805 372Z" fill="#0a0b0d"/><ellipse cx="780" cy="365" rx="22" ry="55" fill="#0c0d0f"/><ellipse cx="788" cy="363" rx="19" ry="55" fill="#17191c"/>${spokes(790,362,14,44)}
${n?'<circle cx="492" cy="316" r="100" fill="url(#gl)"/><circle cx="208" cy="314" r="56" fill="url(#gl)"/><circle cx="471" cy="407" r="36" fill="url(#gl)" opacity=".7"/>':''}</svg>`)}
car(false,'assets/rebirth-day.svg');car(true,'assets/rebirth-night.svg');
