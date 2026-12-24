/* «Racing è aperto sulla TV · Entra» nella home, solo sul telefono sbloccato col PIN di Samu (22/12, sua richiesta).
   L'altra metà è lib/tv-annuncio.js (sulla TV). La TV si abbina da sola la prima volta che lui entra in una stanza TV dall'app.
   Home: TVAVVISO.init({quando:() => si può mostrare adesso, vai:url => ...}). Telefono di un gioco TV: TVAVVISO.abbina(m.id) sul messaggio {t:"tv"}.
   La pagina del gioco riceve ?room=CODICE&subito e deve far entrare senza richiedere il nome, se lo conosce. */
(function(){
  if(window.TVAVVISO) return;
  const K = "ad.tv.mie", VIA = "ad.tv.via", PRE = "afterdinner-tv-v1-", OK = /^[a-z0-9]{24}$/;
  const mie = () => { try{ return JSON.parse(localStorage.getItem(K) || "[]").filter(x => OK.test(x)); }catch(_){ return []; } };
  const via = v => { try{ return v === undefined ? sessionStorage.getItem(VIA) : sessionStorage.setItem(VIA, v); }catch(_){ return null; } };
  function abbina(id){ if(!OK.test(id)) return; const l = mie(); if(l[0] === id) return; try{ localStorage.setItem(K, JSON.stringify([id, ...l.filter(x => x !== id)].slice(0, 4))); }catch(_){} }

  const css = `
#tvqui{position:fixed;left:50%;bottom:calc(14px + var(--fondo,env(safe-area-inset-bottom,0px)));transform:translateX(-50%);z-index:70;box-sizing:border-box;width:min(calc(100% - 28px),420px);
  display:flex;align-items:center;gap:12px;padding:10px 6px 10px 14px;border-radius:20px;background:var(--night-2);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14),0 12px 30px rgba(0,0,0,.45);color:var(--paper);animation:tvqui .3s ease-out}
#tvqui>svg{width:26px;height:26px;flex:none;color:var(--mango)}
#tvqui p{flex:1;min-width:0;margin:0;font:600 .98rem/1.2 var(--body)}
#tvqui small{display:block;margin-top:3px;font:500 .8rem/1.2 var(--body);color:var(--muted)}
#tvqui .va{flex:none;min-height:44px;padding:0 16px;border:0;border-radius:14px;background:var(--mango);color:var(--ink);font:700 1rem var(--display)}
#tvqui .no{flex:none;width:36px;height:44px;margin-left:-8px;padding:0;border:0;background:none;color:var(--muted);display:grid;place-items:center}
#tvqui .no svg{width:16px;height:16px}
@keyframes tvqui{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}
@media (max-width:359px){#tvqui>svg{display:none}}
@media (prefers-reduced-motion:reduce){#tvqui{animation:none}}`;
  const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const TV = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/></svg>`;
  const X = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>`;

  let o = null, peer = null, carico = false, dopo = 0, ko = 0; // ko: tentativi falliti di fila, si riprova sempre più di rado
  const T = {}; // per ogni TV: {c: collegamento, da: quando l'ho aperto, visto, m: ultimo annuncio}
  const togli = () => { const e = document.getElementById("tvqui"); e && e.remove(); };
  function chiudi(){ togli(); if(peer){ try{ peer.destroy(); }catch(_){} peer = null; } Object.keys(T).forEach(k => delete T[k]); }

  function entra(m){
    const vai = () => { chiudi(); o.vai(m.page + "?room=" + m.code + "&subito"); };
    /* iPhone: il permesso dei sensori si chiede solo da un tocco. Chiesto qui vale anche per la pagina del gioco, che così entra da sola */
    const D = window.DeviceOrientationEvent;
    if(m.sens && D && typeof D.requestPermission === "function") D.requestPermission().then(vai, vai); else vai();
  }
  function mostra(){
    const t = Object.values(T).find(t => t.m && Date.now() - t.visto < 10000 && via() !== t.m.code); if(!t) return togli();
    const m = t.m, sub = (m.corso ? "Partita in corso" : "In attesa") + (m.n ? ` · ${m.n} ${m.n === 1 ? "giocatore" : "giocatori"}` : ""), k = m.page + m.code + m.nome + sub;
    let e = document.getElementById("tvqui"); if(e && e._k === k) return;
    if(!document.getElementById("tvqui-css")){ const s = document.createElement("style"); s.id = "tvqui-css"; s.textContent = css; document.head.appendChild(s); }
    if(!e){ e = document.createElement("div"); e.id = "tvqui"; e.setAttribute("role", "status"); document.body.appendChild(e);
      e.addEventListener("click", x => { if(x.target.closest(".va")) entra(e._m); else if(x.target.closest(".no")){ via(e._m.code); togli(); } }); }
    e._k = k; e._m = m;
    e.innerHTML = `${TV}<p>${esc(m.nome)} è sulla TV<small>${sub}</small></p><button class="va">Entra</button><button class="no" aria-label="Chiudi l'avviso">${X}</button>`;
  }
  function bussa(id){
    const c = peer.connect(PRE + id, {reliable:true}); if(!c) return;
    const t = T[id] = {c, da:Date.now(), visto:0, m:null};
    c.on("data", m => { if(T[id] !== t || !m || m.t !== "qui") return;
      t.visto = Date.now(); t.m = !/^[a-z-]+\.html$/.test(m.page) || !/^[A-Z]{4}$/.test(m.code) ? null : { // null: la TV è accesa ma nessun gioco è aperto
        page:m.page, code:m.code, nome:String(m.nome).slice(0, 24), n:m.n | 0, corso:!!m.corso, sens:!!m.sens}; mostra(); });
    c.on("close", () => { if(T[id] === t){ t.m = null; mostra(); } });
  }
  async function giro(){
    const l = mie();
    if(!l.length || document.hidden || !navigator.onLine || !o.quando()){ if(peer || document.getElementById("tvqui")) chiudi(); return; }
    if(!peer){
      if(carico || Date.now() < dopo) return;
      if(!window.Peer){ carico = true; const s = document.createElement("script"); s.src = "lib/peerjs.min.js"; s.onload = () => { carico = false; giro(); }; s.onerror = () => { carico = false; dopo = Date.now() + 15000; s.remove(); }; document.head.appendChild(s); return; }
      const p = peer = new window.Peer({sfondo:true});
      p.on("open", () => { ko = 0; if(p === peer) giro(); });
      p.on("error", e => { if(p !== peer || e.type === "peer-unavailable") return; dopo = Date.now() + Math.min(300000, 15000 * 2 ** ko++); chiudi(); }); // TV spenta: normale
      p.on("disconnected", () => { if(p === peer && !Object.values(T).some(t => t.m)){ dopo = Math.max(dopo, Date.now() + 5000); chiudi(); } });
      return;
    }
    if(peer.open) l.forEach(id => { const t = T[id], ora = Date.now(); if(t && ora - Math.max(t.da, t.visto) < 10000) return; if(t){ delete T[id]; try{ t.c.close(); }catch(_){} } bussa(id); });
    mostra();
  }
  window.TVAVVISO = {abbina, init(x){ o = x; setInterval(giro, 1500); document.addEventListener("visibilitychange", giro); giro(); }};
})();
