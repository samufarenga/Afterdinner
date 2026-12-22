/* Statistiche di utilizzo (18/12, richiesta di Samu): contatore SENZA cookie (GoatCounter), nessun avviso da mostrare.
   Attenzione: GoatCounter conta ogni percorso UNA volta per telefono ogni 8 ore (visitatori, non visite).
   Per contare minuti e partite ogni evento ha quindi un numero progressivo per telefono (es. «minuti-app/37»):
   il contatore sta nel telefono e riparte da 1 dopo 9 ore senza attività. La dashboard (statistiche.html) somma.
   Eventi:
   - «telefono/<id>»: un telefono che ha aperto l'app (id casuale salvato sul telefono, niente dati personali);
   - «ingresso-qr/<id>»: quel telefono è entrato almeno una volta da QR/link di una stanza;
   - «partita/<gioco>/<n>»: una partita iniziata (solo sul telefono dell'host);
   - «minuti-app/<n>»: un minuto con l'app aperta e visibile;
   - «minuti-gioco/<gioco>/<n>»: un minuto dentro un gioco (stanza d'attesa compresa);
   - «telefono-gioco/<gioco>/<id>»: quel telefono è entrato in quel gioco.
   Gli eventi partono con «ns=true» (niente sessione): GoatCounter li conta TUTTI. Senza, telefoni con lo stesso
   browser sulla stessa wifi (es. iPhone a casa) finivano nella stessa sessione e «minuti-app/1» contava una volta
   sola per tutti, anche per 8 ore dopo (prova del 18/12: minuti a zero).
   Più la visita della pagina (per la dashboard di GoatCounter). Non parte in prova (?local) né fuori da github.io.
   Uso: includere lib/stats.js. Nella home: STATS.gioco(() => nome o null). All'avvio partita: STATS.partita("nome"). */
(function(){
  if(window.STATS) return;
  const CODE = "afterdinner";
  const off = new URLSearchParams(location.search).has("local") || !/\.github\.io$/.test(location.hostname);
  const page = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  const PAGE_GAME = {miccia:"miccia", bomba:"miccia", termometro:"termometro", porcellino:"porcellino", quiz:"quizzami",
                     stima:"stima", intruso:"intruso", catena:"catena", senzadire:"senzadire", edil:"edil", fronte:"fronte", volante:"racing", disegna:"colpodocchio"};
  let gameFn = () => PAGE_GAME[page] || null;
  /* 22/12 (Samu): i SUOI telefoni non contano mai. Sono suoi: quelli sbloccati col PIN host (non il tester) e quelli
     segnati da statistiche.html?mio (localStorage «ad.mio»). Una partita che avvia lui conta solo se c'è almeno il
     telefono di un'altra persona; per tutti, una partita con soli bot non conta. */
  const HOST_HASH = "318aee3fed8c9d040d35a7fc1fa776fb31303833aa2de885354ddf3d44d8fb69"; // come PIN_HASH in index.html
  const isHost = () => { try{ return localStorage.getItem("ad.host") === HOST_HASH; }catch(_){ return false; } };

  const mine = () => { try{ return isHost() || localStorage.getItem("ad.mio") === "1"; }catch(_){ return isHost(); } };

  /* chi c'è nella stanza: ogni ospite si annuncia all'host sul canale «stat» con «tel/<id>/<1 se è di Samu>».
     L'annuncio resta tra i telefoni, a GoatCounter non arriva. */
  let netFn = null, matchFn = null; // la home tiene NET e la partita dentro una funzione: li passa con STATS.rete
  const netNow = () => { try{ return netFn ? netFn() : (typeof NET !== "undefined") ? NET : null; }catch(_){ return null; } };
  let room = null, tels = {};
  function heard(q){
    const m = /^tel\/([\w-]{1,60})\/([01])$/.exec(q); if(!m) return false;
    const net = netNow(), code = net && net.code; if(code !== room){ room = code; tels = {}; }
    tels[m[1]] = {mio:m[2] === "1", t:Date.now()};
    return true;
  }
  function amici(){
    const net = netNow(); if(!net || net.role !== "host" || net.code !== room) return 0;
    return Object.values(tels).filter(x => !x.mio && Date.now() - x.t < 600e3).length;
  }
  function conBot(){
    let g = null; try{ g = matchFn ? matchFn() : (typeof G !== "undefined" && G) || null; }catch(_){}
    const net = netNow(), l = g && net && net.role === "host" && (g.players || g.pl);
    return Array.isArray(l) && l.some(p => p && /^bot-/.test(String(p.dev || p.id)));
  }
  let arbitro = null; // Racing: la partita sta sulla TV, è lei a dire al telefono se conta (STATS.arbitro)
  const vera = () => arbitro ? !!arbitro() : amici() > 0 || (!mine() && !conBot()); // partita da contare?
  function annuncia(){
    const net = netNow(), id = net && (net.me || net.myId);
    if(!id || net.role !== "guest" || typeof net.toHost !== "function" || !((net.conn && net.conn.open) || net.bc)) return;
    try{ net.toHost({t:"stat", q:"tel/" + id + "/" + (mine() ? 1 : 0)}); }catch(_){}
  }

  /* ?provastat (18/12): prova su un telefono vero. Manda anche dal telefono host, con i percorsi sotto «prova/»
     (la dashboard li ignora), e mostra in basso l'esito di ogni invio: ok = arrivato, ERRORE = bloccato. */
  const DEBUG = new URLSearchParams(location.search).has("provastat");
  let dbgBox = null;
  function dbg(msg){
    if(!DEBUG) return;
    if(!dbgBox){
      dbgBox = document.createElement("div");
      dbgBox.style.cssText = "position:fixed;left:6px;right:6px;bottom:6px;z-index:99999;max-height:34vh;overflow:auto;background:rgba(0,0,0,.85);color:#9f9;font:11px/1.35 ui-monospace,monospace;padding:6px 8px;border-radius:8px;pointer-events:none;white-space:pre-wrap";
      (document.body || document.documentElement).appendChild(dbgBox);
    }
    const t = new Date().toTimeString().slice(0, 8);
    dbgBox.textContent = t + " " + msg + "\n" + dbgBox.textContent;
  }
  if(DEBUG) setTimeout(() => dbg("prova statistiche · " + (off ? "SPENTO (?local o fuori da github.io)" : "acceso") + " · telefono di Samu:" + mine()), 0);
  function send(path, title, event){
    if(DEBUG) path = "prova/" + path.replace(/^\//, "");
    if(off){ dbg("spento: " + path); return; }
    if(!DEBUG && mine() && !/^(partita|tester|tester-ora)\//.test(path)) return;
    const q = "p=" + encodeURIComponent(path) + "&t=" + encodeURIComponent(title || path) + (event ? "&e=true&ns=true" : "") +
              "&s=" + encodeURIComponent(screen.width + "," + screen.height + "," + (devicePixelRatio || 1)) +
              "&rnd=" + Math.random().toString(36).slice(2);
    hit(q, path, true);
  }
  /* 19/12: se il telefono non raggiunge GoatCounter (es. blocco sul telefono o sulla rete: è successo con un Android
     entrato dal QR), l'ospite passa il segnale al telefono dell'host tramite la stanza, e l'host lo manda lui. */
  const URL_COUNT = "https://" + CODE + ".goatcounter.com/count?";
  const failed = [];
  function hit(q, path, own){
    try{
      const i = new Image();
      if(DEBUG) dbg("invio " + path);
      i.onload = () => { if(DEBUG) dbg("ok " + path); };
      i.onerror = () => { if(DEBUG) dbg("ERRORE " + path + (own ? " → passo all'host" : "")); if(own && failed.length < 300) failed.push(q); flush(); };
      i.src = URL_COUNT + q;
    }catch(e){ dbg("ECCEZIONE " + path + " " + e); }
  }
  function flush(){
    if(!failed.length) return;
    const net = netNow();
    if(!net || net.role !== "guest" || typeof net.toHost !== "function" || !((net.conn && net.conn.open) || net.bc)) return;
    while(failed.length){ const q = failed.shift(); try{ net.toHost({t:"stat", q}); }catch(_){ failed.unshift(q); return; } if(DEBUG) dbg("passato all'host"); }
  }
  /* host: rimanda a GoatCounter i segnali ricevuti dagli ospiti (solo i nostri percorsi) */
  function inoltra(q){
    if(typeof q === "string" && heard(q)) return;
    if(off || typeof q !== "string" || q.length > 1500) return;
    let p = ""; try{ p = new URLSearchParams(q).get("p") || ""; }catch(_){ return; }
    if(!/^(\/[a-z]*|(prova\/)?(telefono|ingresso-qr|minuti-app|minuti-gioco|telefono-gioco|partita|tester|tester-ora)\/[a-z0-9\/]+|prova\/[a-z]*)$/i.test(p)) return;
    hit(q, p, false);
  }
  const ev = (name, title) => send(name, title, true);
  /* numero progressivo per telefono: riparte dopo 9 ore ferme (GoatCounter dimentica il telefono dopo 8) */
  function seq(key){
    let d = null; try{ d = JSON.parse(localStorage.getItem("ad.stats")); }catch(_){}
    const now = Date.now();
    if(!d || !d.n || now - (d.t || 0) > 9 * 3600e3) d = {n:{}};
    d.t = now; d.n[key] = (d.n[key] || 0) + 1;
    try{ localStorage.setItem("ad.stats", JSON.stringify(d)); }catch(_){}
    return d.n[key];
  }

  /* visita della pagina e, se arriva dal QR, l'ingresso */
  send("/" + (page === "index" ? "" : page), document.title);
  let dev = null; try{ dev = localStorage.getItem("ad.dev"); if(!dev){ dev = Math.random().toString(36).slice(2, 9); localStorage.setItem("ad.dev", dev); } }catch(_){ dev = "x"; }
  ev("telefono/" + dev, "Telefono");
  if(new URLSearchParams(location.search).has("room")) ev("ingresso-qr/" + dev, "Ingresso da QR/link");

  /* presenza dei tester (22/12): chi è entrato con un PIN tester segnala ogni 3 minuti, con l'app davanti,
     «tester/<numero>/m<0-19>» (terzo di minuti dentro l'ora) e «tester-ora/<ora UTC>» (serve alla schermata Tester per
     capire il fuso dell'account GoatCounter). Non entra nei conteggi delle statistiche. */
  let slot = "", ora = -1;
  function presenza(){
    if(typeof adTesterN !== "function" || document.visibilityState !== "visible") return;
    const n = adTesterN(); if(!n) return;
    const d = new Date(), k = Math.floor(d.getUTCMinutes() / 3), s = d.getUTCHours() + ":" + k; if(s === slot) return; slot = s;
    ev("tester/" + n + "/m" + k, "Tester " + n);
    if(ora !== d.getUTCHours()){ ora = d.getUTCHours(); ev("tester-ora/" + ora, "Ora UTC"); }
  }
  presenza();

  /* minuti: conto solo il tempo con lo schermo acceso e l'app davanti */
  let visSec = 0, gameSec = {}, last = Date.now();
  setInterval(() => {
    const now = Date.now(), dt = Math.min(30, (now - last) / 1000); last = now; // se il telefono si addormenta non conto il buco
    flush(); annuncia(); presenza();
    if(document.visibilityState !== "visible") return;
    visSec += dt;
    if(visSec >= 60){ visSec -= 60; ev("minuti-app/" + seq("app"), "Minuti nell'app"); }
    let g = null; try{ g = gameFn(); }catch(_){}
    if(g){
      if(!(g in gameSec)) ev("telefono-gioco/" + g + "/" + dev, "Telefono in gioco: " + g);
      gameSec[g] = (gameSec[g] || 0) + dt;
      if(gameSec[g] >= 60){ gameSec[g] -= 60; if(arbitro ? arbitro() : !conBot() || amici()) ev("minuti-gioco/" + g + "/" + seq("g:" + g), "Minuti di gioco: " + g); }
    }
  }, 5000);
  document.addEventListener("visibilitychange", () => { last = Date.now(); presenza(); });

  window.STATS = {
    gioco(fn){ if(typeof fn === "function") gameFn = fn; },
    rete(net, partita){ netFn = net; matchFn = partita; },
    arbitro(fn){ arbitro = fn; },
    mio: mine,
    inoltra,
    vera,
    partita(g){ if(!vera()){ dbg("partita di prova: non conta"); return; } g = g || gameFn() || page; ev("partita/" + g + "/" + seq("p:" + g), "Partita: " + g); }
  };
})();
