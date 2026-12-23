/* Avviso «Nuova versione» in tutte le pagine (13/12, richiesta di Samu): anche durante una partita.
   - Ogni 45 s (e quando si torna sull'app) chiedo al sito se index.html è cambiato: prima solo le
     intestazioni (pochi byte), e solo se sono cambiate scarico la pagina e leggo APP_VERSION.
   - Se la versione online è diversa da quella aperta, SOLO sul telefono dell'host (e di chi gioca da
     solo) compare una pillola piccola in alto al centro: «Nuova versione · tocca». Un tocco e si aggiorna.
   - Gli ospiti non vedono niente (richiesta di Samu 13/12): quando l'host si aggiorna il loro collegamento
     cade per un attimo; in quel momento controllano la versione e, se è nuova, si aggiornano da soli.
   - Dopo il ricaricamento la partita riparte da sola: l'host preme da solo «Riprendi» (stessa stanza,
     stesso codice), chi era entrato dal QR rientra da solo con il suo nome. Gli altri telefoni vedono
     «mi ricollego» per qualche secondo e poi si continua.
   Uso: basta includere lib/aggiorna.js. La home chiama AGGIORNA.init({auto}) per aggiornarsi da sola
   quando non c'è una partita in corso. AGGIORNA.reload() aggiorna subito (anche il «trascina giù»). */
(function(){
  if(window.AGGIORNA) return;
  const INDEX = new URL("./index.html", location.href).href;
  const RESUME_KEY = "ad.updResume", AUTO_KEY = "ad.autoUpd";
  const ss = { get: k => { try{ return sessionStorage.getItem(k); }catch(_){ return null; } },
               set: (k, v) => { try{ sessionStorage.setItem(k, v); }catch(_){} },
               del: k => { try{ sessionStorage.removeItem(k); }catch(_){} } };
  const readVer = t => (String(t).match(/APP_VERSION = "([^"]+)"/) || [])[1] || null;
  let mine = null;      // versione di questa pagina (nella home è scritta dentro, altrove la leggo all'avvio)
  let sig = null;       // intestazioni dell'ultima index.html vista: se non cambiano non riscarico niente
  let busy = false, opts = {}, hiddenAt = 0, shown = null, pending = null, wasOn = false, everOn = false;
  const net = () => { try{ return typeof NET !== "undefined" ? NET : null; }catch(_){ return null; } };
  const isGuest = () => opts.guest ? !!opts.guest() : (net() ? net().role === "guest" : false) || new URLSearchParams(location.search).has("room");
  const connected = () => opts.connected ? !!opts.connected() : !!(net() && net().status === "open");
  /* ospite: si aggiorna da solo, una volta per versione (niente giri a vuoto se il sito tarda) */
  function guestUpdate(v){
    if(ss.get("ad.guestUpd") === v) return;
    ss.set("ad.guestUpd", v); reload({quiet: true, resume: everOn}); // se era già entrato, rientra da solo
  }

  const css = `
/* vetro trasparente, scelto da Samu il 23/12: prende il posto del logo (nascosto finché c'è l'avviso, vedi posto()). Dove sotto
   non c'è il logo o la pagina è chiara, .pieno mette un fondo scuro, così la scritta si legge sempre */
#adupd{position:fixed;left:50%;top:calc(3px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:95;
  display:flex;align-items:center;gap:8px;height:40px;padding:0 18px 0 14px;border:0;border-radius:20px;
  background:radial-gradient(120% 90% at 50% 0,rgba(255,255,255,.26),rgba(255,255,255,.07) 60%,rgba(255,255,255,.13));
  color:#fff;font:500 .95rem/1.2 Fredoka,system-ui,-apple-system,"Segoe UI",sans-serif;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 0 0 1px rgba(255,255,255,.2),0 8px 20px rgba(2,6,30,.35);
  width:max-content;max-width:calc(100% - 124px);white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;animation:adupd-in .4s ease-out}
#adupd.pieno{height:34px;border-radius:17px;font-size:.86rem;background:radial-gradient(120% 90% at 50% 0,rgba(255,255,255,.24),rgba(255,255,255,.06) 60%,rgba(255,255,255,.1)),rgba(18,22,62,.9)}
#adupd:active{transform:translateX(-50%) scale(.96)}
#adupd svg{width:17px;height:17px;flex:none;color:#fff}
#adupd.go svg{animation:adupd-spin .8s linear infinite}
#adupd span{overflow:hidden;text-overflow:ellipsis}
html.adupd-on .logo:not(.dlogo),html.adupd-on .adlogo,html.adupd-on .mlogo{visibility:hidden}
@media (max-width:340px){#adupd{font-size:.82rem;gap:6px;padding:0 13px 0 10px;height:30px;border-radius:15px}#adupd svg{width:15px;height:15px}}
@media (prefers-reduced-motion:reduce){#adupd{animation:none}}
@keyframes adupd-in{from{opacity:0;transform:translate(-50%,-14px)}to{opacity:1;transform:translate(-50%,0)}}
@keyframes adupd-spin{to{transform:rotate(360deg)}}`;
  const ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg>`;
  /* l'avviso va al centro del logo visibile nella parte alta dello schermo; le pagine si ridisegnano, quindi ricontrollo ogni tanto */
  function posto(){
    const b = document.getElementById("adupd"); if(!b) return;
    const logo = Array.from(document.querySelectorAll(".logo:not(.dlogo),.adlogo,.mlogo")).find(e => { const r = e.getBoundingClientRect();
      return r.width > 0 && r.top >= 0 && r.bottom < 170 && Math.abs(r.left + r.width / 2 - innerWidth / 2) < 12; });
    const c = logo && getComputedStyle(logo).color.match(/[\d.]+/g), chiara = c && +c[0] + +c[1] + +c[2] < 380; // logo scuro = pagina chiara
    document.documentElement.classList.toggle("adupd-on", !!logo);
    b.classList.toggle("pieno", !logo || chiara);
    let top = "";
    if(logo){ const r = logo.getBoundingClientRect(); top = Math.max(3, Math.round(r.top + r.height / 2 - b.offsetHeight / 2)) + "px"; }
    if(b.style.top !== top) b.style.top = top;
  }
  function pill(text, go){
    if(!document.getElementById("adupd-css")){ const s = document.createElement("style"); s.id = "adupd-css"; s.textContent = css; document.head.appendChild(s); }
    let b = document.getElementById("adupd");
    if(!b){ b = document.createElement("button"); b.id = "adupd"; b.type = "button"; document.body.appendChild(b); setInterval(posto, 400);
      b.addEventListener("click", e => { e.stopPropagation(); if(!b.classList.contains("go")) reload(); }); }
    b.innerHTML = ICON + `<span>${text}</span>`; b.classList.toggle("go", !!go);
    b.setAttribute("aria-label", go ? "Aggiornamento in corso" : "Nuova versione disponibile: tocca per aggiornare");
    posto();
    return b;
  }

  /* aggiornamento vero: chiudo la stanza (così il codice si libera subito), svuoto le cache e ricarico */
  function reload(o){
    if(!(o && o.quiet)) pill("Aggiorno…", true);
    if(!(o && o.resume === false)) ss.set(RESUME_KEY, String(Date.now()));
    try{ if(typeof NET !== "undefined" && NET && NET.peer) NET.peer.destroy(); }catch(_){}
    let gone = false;
    const done = () => { if(gone) return; gone = true; const q = new URLSearchParams(location.search); q.set("v", Date.now()); location.replace(location.pathname + "?" + q); };
    const steps = [fetch(location.pathname, {cache: "reload"}).catch(() => {}), fetch(INDEX, {cache: "reload"}).catch(() => {})];
    if(navigator.serviceWorker) steps.push(navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {}));
    if(window.caches) steps.push(caches.keys().then(k => Promise.all(k.map(x => caches.delete(x)))).catch(() => {}));
    Promise.all(steps).then(done, done); setTimeout(done, 3000);
  }

  async function check(){
    if(busy || !navigator.onLine || (shown && shown !== mine)) return;
    busy = true;
    try{
      // 1) solo intestazioni: se index.html non è cambiata dall'ultima volta, finito
      let s = null;
      try{ const h = await fetch(INDEX + "?h=" + Date.now(), {method: "HEAD", cache: "no-store"});
        s = [h.headers.get("etag"), h.headers.get("last-modified"), h.headers.get("content-length")].join("|"); }catch(_){}
      if(s && s !== "||" && s === sig) return;
      // 2) è cambiata (o non so dirlo): leggo la versione
      const t = await (await fetch(INDEX + "?check=" + Date.now(), {cache: "no-store"})).text();
      const v = readVer(t); if(!v) return;
      sig = s;
      if(!mine){ mine = v; return; }
      if(v === mine) return;
      if(opts.auto && opts.auto() && ss.get(AUTO_KEY) !== v){ // home senza partita: aggiorno da sola, una volta per versione
        ss.set(AUTO_KEY, v); pill("Aggiorno…", true); reload(); return;
      }
      shown = v;
      if(isGuest()){ pending = v; if(!connected()) guestUpdate(v); return; } // l'ospite non vede la pillola
      pill("Nuova versione");
    }catch(_){}
    finally{ busy = false; }
  }

  /* dopo un aggiornamento: la partita riprende da sola */
  function resumeAfterUpdate(){
    const at = +ss.get(RESUME_KEY) || 0; ss.del(RESUME_KEY);
    if(!at || Date.now() - at > 60000) return;
    const t0 = Date.now();
    const tick = () => {
      // host: «C'è una partita in corso» → Riprendi (Scarabocchi nella home: «Riprendere la partita?» → Riprendi)
      const quit = document.getElementById("quit-yes");
      const res = document.querySelector('[data-a="reload"],[data-a="resume"]');
      if(quit){ quit.click(); return; }
      if(res && /partita in corso/i.test(document.body.innerText)){ res.click(); return; }
      // ospite: schermata d'ingresso con il nome già scritto → Entra
      const join = document.querySelector('[data-a="join"]'), name = document.querySelector('[data-ing="name"],#jname');
      if(join && name && name.value.trim()){ join.click(); return; }
      if(Date.now() - t0 < 15000) setTimeout(tick, 300);
    };
    setTimeout(tick, 400);
  }

  function start(){
    // tolgo il ?v=... lasciato dal ricaricamento
    try{ const q = new URLSearchParams(location.search); if(q.has("v")){ q.delete("v"); history.replaceState(history.state, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash); } }catch(_){}
    if(!mine){ try{ mine = readVer(Array.from(document.scripts).map(s => s.text).join("\n")); }catch(_){} }
    resumeAfterUpdate();
    setTimeout(check, 1500);
    setInterval(() => { if(document.visibilityState === "visible") check(); }, 45000);
    document.addEventListener("visibilitychange", () => {
      if(document.visibilityState === "hidden"){ hiddenAt = Date.now(); return; }
      if(hiddenAt && Date.now() - hiddenAt > 15000) check();
    });
    addEventListener("online", () => setTimeout(check, 2000));
    // ospite: quando il collegamento con l'host cade (es. l'host si sta aggiornando) controllo subito
    setInterval(() => {
      if(!isGuest()) return;
      const on = connected(); if(on) everOn = true;
      if(wasOn && !on){ if(pending) guestUpdate(pending); else { sig = null; check(); } }
      wasOn = on;
    }, 1000);
  }
  /* mai schermo bianco (13/12): se la pagina del gioco resta vuota (errore all'avvio), mostro
     «Qualcosa non è andato» con Riprova e Torna alla home, invece del bianco */
  function guard(){
    const app = document.getElementById("app");
    if(!app || app.children.length || app.textContent.trim() || document.getElementById("adfail")) return;
    const d = document.createElement("div"); d.id = "adfail";
    d.style.cssText = "position:fixed;inset:0;z-index:300;background:#14173f;color:#fff6e6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;font:600 1.05rem/1.4 system-ui,-apple-system,sans-serif";
    const b = "border:0;border-radius:16px;padding:14px 22px;font:700 1rem system-ui,-apple-system,sans-serif;min-width:220px;";
    d.innerHTML = `<div style="display:flex;gap:10px"><i style="width:18px;height:18px;border-radius:50%;background:#ffa41b"></i><i style="width:18px;height:18px;border-radius:50%;background:#ff3d72"></i><i style="width:18px;height:18px;border-radius:50%;background:#14d494"></i></div>
      <div style="font-size:1.5rem;font-weight:800">AfterDinner</div><div>Qualcosa non è andato.</div>
      <button type="button" data-f="retry" style="${b}background:#ffa41b;color:#14173f">Riprova</button>
      <button type="button" data-f="home" style="${b}background:rgba(255,255,255,.12);color:#fff6e6">Torna alla home</button>`;
    d.addEventListener("click", e => { const t = e.target.closest("[data-f]"); if(!t) return;
      ss.del(RESUME_KEY);
      if(t.dataset.f === "retry") reload({resume: false}); else location.replace(new URL("./index.html", location.href).href + "?v=" + Date.now()); });
    (document.body || document.documentElement).appendChild(d);
  }
  addEventListener("error", () => setTimeout(guard, 600));
  addEventListener("load", () => setTimeout(guard, 2500));

  window.AGGIORNA = { init(o){ opts = o || {}; }, reload, check };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
