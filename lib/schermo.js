/* Tasto «schermo intero» per chi gioca dal browser, senza l'app installata (23/12, richiesta di Samu). Uguale in tutte le pagine del telefono.
   - Compare solo se serve davvero: mai nell'app installata, mai a schermo già intero, mai dove il browser non lo permette.
     Su iPhone oggi non lo permette nessun browser (WebKit 206854): lì non compare, e comparirà da solo se Apple lo aggiunge.
   - Mai sopra altro: cerca un posto libero nella fila in alto, accanto ai tasti che ci sono già; se non c'è posto resta nascosto fino alla schermata dopo.
   - Se si esce dallo schermo intero ricompare da solo. Il gesto indietro a schermo intero lo gestisce il browser, che per prima cosa esce dallo schermo intero.
   Uso: <script src="lib/schermo.js"> dopo lib/pannelli.js. Le schermate girate del volante (.oriz) mettono il tasto da sole: SCHERMO.serve(), SCHERMO.entra(). */
(function(){
  if(window.SCHERMO) return;
  const D = document, R = D.documentElement, chiedi = R.requestFullscreen || R.webkitRequestFullscreen;
  const app = navigator.standalone === true || matchMedia("(display-mode:standalone)").matches || matchMedia("(display-mode:fullscreen)").matches;
  let puo = !!chiedi && !!(D.fullscreenEnabled || D.webkitFullscreenEnabled) && !app && matchMedia("(pointer:coarse)").matches;
  const pieno = () => !!(D.fullscreenElement || D.webkitFullscreenElement), serve = () => puo && !pieno();
  const ICONA = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>`;
  /* ritorna una promessa: vero se lo schermo è diventato intero. Se il browser rifiuta, il tasto non si ripresenta */
  function entra(){
    if(pieno()) return Promise.resolve(true);
    if(!puo) return Promise.resolve(false);
    let r; try{ r = chiedi.call(R, {navigationUI:"hide"}); }catch(_){ r = Promise.reject(); }
    return Promise.resolve(r).then(() => true, () => { puo = false; metti(); return false; });
  }
  window.SCHERMO = {serve, entra, ICONA};
  if(!puo){ window.SCHERMO.entra = () => Promise.resolve(false); return; }

  const st = D.createElement("style");
  st.textContent = `#adfull{position:fixed;z-index:19;scroll-margin-top:env(safe-area-inset-top,0px);width:38px;height:38px;border-radius:50%;border:0;padding:0;margin:0;display:grid;place-items:center;color:#fff;background:rgba(20,23,63,.72);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.3);cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#adfull[hidden]{display:none}#adfull svg{width:19px;height:19px}#adfull:active{transform:scale(.94)}`;
  D.head.appendChild(st);
  const b = D.createElement("button"); b.id = "adfull"; b.type = "button"; b.hidden = true; b.innerHTML = ICONA; b.setAttribute("aria-label", "Schermo intero");
  b.addEventListener("click", e => { e.stopPropagation(); entra(); });
  const L = 38, ARIA = 6, BORDO = 12;
  let dove = null, timer = 0;

  /* quello che sta nella fascia in alto: tasti, scritte, icone. I fondali e le aree grandi quanto lo schermo non contano */
  function ostacoli(fino){
    const o = [], grande = innerWidth * innerHeight * .6;
    D.body.querySelectorAll("*").forEach(e => {
      if(e === b || b.contains(e)) return;
      const scritta = [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim());
      if(!scritta && !/^(BUTTON|A|INPUT|TEXTAREA|SELECT|IMG|CANVAS|svg)$/.test(e.tagName) && !e.dataset.a) return;
      const r = e.getBoundingClientRect(); if(!r.width || !r.height || r.top > fino || r.bottom < 0 || r.width * r.height > grande) return;
      if(getComputedStyle(e).visibility !== "hidden") o.push(r);
    });
    return o;
  }
  function metti(){
    clearTimeout(timer); timer = 0;
    if(!b.isConnected && D.body) D.body.appendChild(b);
    const via = () => { b.hidden = true; dove = null; };
    if(!serve() || D.hidden || D.querySelector(".oriz")) return via();
    const su = parseFloat(getComputedStyle(b).scrollMarginTop) || 0; // barra di stato o tacca
    const t = [...D.querySelectorAll(".top,.ing-logo")].map(e => e.getBoundingClientRect()).find(r => r.height && r.bottom > 0 && r.top >= 0 && r.top < 90);
    const y = Math.round(t ? Math.max(su + 4, t.top + (t.height - L) / 2) : su + 10), o = ostacoli(y + L + ARIA);
    const libero = x => !o.some(r => r.left < x + L + ARIA && r.right > x - ARIA && r.top < y + L + 2 && r.bottom > y - 2);
    let x = null;
    if(dove !== null && libero(dove)) x = dove; // finché il posto è libero non si sposta
    else for(let k = innerWidth - BORDO - L; k >= BORDO; k -= 2) if(libero(k)){ x = k; break; }
    if(x === null) return via();
    dove = x; b.style.left = x + "px"; b.style.top = y + "px"; b.hidden = false;
  }
  const presto = () => { if(!timer && serve()) timer = setTimeout(metti, 350); };
  function parti(){
    D.body.appendChild(b); 
    new MutationObserver(m => { if(m.some(x => !b.contains(x.target))) presto(); }).observe(D.body, {childList:true, subtree:true});
    ["fullscreenchange", "webkitfullscreenchange"].forEach(n => D.addEventListener(n, () => { metti(); presto(); }));
    addEventListener("resize", () => { dove = null; presto(); }); addEventListener("scroll", presto, {passive:true, capture:true});
    D.addEventListener("visibilitychange", presto); presto();
  }
  D.readyState === "loading" ? D.addEventListener("DOMContentLoaded", parti) : parti();
})();
