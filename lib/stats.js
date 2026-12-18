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
                     stima:"stima", senzadire:"senzadire", edil:"edil"};
  let gameFn = () => PAGE_GAME[page] || null;
  /* 18/12 (Samu): il telefono dell'host (sbloccato col PIN host, non il tester) non conta: niente visite, minuti,
     telefoni, ingressi. Contano solo le partite che avvia, perché sono le partite degli amici. */
  const HOST_HASH = "318aee3fed8c9d040d35a7fc1fa776fb31303833aa2de885354ddf3d44d8fb69"; // come PIN_HASH in index.html
  const isHost = () => { try{ return localStorage.getItem("ad.host") === HOST_HASH; }catch(_){ return false; } };

  function send(path, title, event){
    if(off) return;
    if(isHost() && !/^partita\//.test(path)) return;
    const q = "p=" + encodeURIComponent(path) + "&t=" + encodeURIComponent(title || path) + (event ? "&e=true&ns=true" : "") +
              "&s=" + encodeURIComponent(screen.width + "," + screen.height + "," + (devicePixelRatio || 1)) +
              "&rnd=" + Math.random().toString(36).slice(2);
    try{ const i = new Image(); i.src = "https://" + CODE + ".goatcounter.com/count?" + q; }catch(_){}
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

  /* minuti: conto solo il tempo con lo schermo acceso e l'app davanti */
  let visSec = 0, gameSec = {}, last = Date.now();
  setInterval(() => {
    const now = Date.now(), dt = Math.min(30, (now - last) / 1000); last = now; // se il telefono si addormenta non conto il buco
    if(document.visibilityState !== "visible") return;
    visSec += dt;
    if(visSec >= 60){ visSec -= 60; ev("minuti-app/" + seq("app"), "Minuti nell'app"); }
    let g = null; try{ g = gameFn(); }catch(_){}
    if(g){
      if(!(g in gameSec)) ev("telefono-gioco/" + g + "/" + dev, "Telefono in gioco: " + g);
      gameSec[g] = (gameSec[g] || 0) + dt;
      if(gameSec[g] >= 60){ gameSec[g] -= 60; ev("minuti-gioco/" + g + "/" + seq("g:" + g), "Minuti di gioco: " + g); }
    }
  }, 5000);
  document.addEventListener("visibilitychange", () => { last = Date.now(); });

  window.STATS = {
    gioco(fn){ if(typeof fn === "function") gameFn = fn; },
    partita(g){ g = g || gameFn() || page; ev("partita/" + g + "/" + seq("p:" + g), "Partita: " + g); }
  };
})();
