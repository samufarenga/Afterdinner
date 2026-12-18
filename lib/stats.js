/* Statistiche di utilizzo (18/12, richiesta di Samu): contatore SENZA cookie (GoatCounter), nessun avviso da mostrare.
   Cosa conta (tutti i telefoni, anche chi entra dal QR):
   - visita della pagina (home o gioco): GoatCounter ne ricava le persone (visitatori unici, senza cookie);
   - «ingresso-qr»: un telefono è entrato da QR/link di una stanza;
   - «partita/<gioco>»: una partita iniziata (solo sul telefono dell'host, così ogni partita conta una volta);
   - «minuti-app»: un evento per ogni minuto con l'app aperta e visibile;
   - «minuti-gioco/<gioco>»: un evento per ogni minuto passato dentro un gioco (stanza d'attesa compresa).
   I conteggi sono quindi direttamente minuti e partite. Non parte in prova (?local) né fuori da github.io.
   Uso: includere lib/stats.js. Nella home: STATS.gioco(() => nome o null). All'avvio partita: STATS.partita("nome"). */
(function(){
  if(window.STATS) return;
  const CODE = "afterdinner";
  const off = new URLSearchParams(location.search).has("local") || !/\.github\.io$/.test(location.hostname);
  const page = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  const PAGE_GAME = {miccia:"miccia", bomba:"miccia", termometro:"termometro", porcellino:"porcellino", quiz:"quizzami",
                     stima:"stima", senzadire:"senzadire", edil:"edil"};
  let gameFn = () => PAGE_GAME[page] || null;

  function send(path, title, event){
    if(off) return;
    const q = "p=" + encodeURIComponent(path) + "&t=" + encodeURIComponent(title || path) + (event ? "&e=true" : "") +
              "&s=" + encodeURIComponent(screen.width + "," + screen.height + "," + (devicePixelRatio || 1)) +
              "&rnd=" + Math.random().toString(36).slice(2);
    try{ const i = new Image(); i.src = "https://" + CODE + ".goatcounter.com/count?" + q; }catch(_){}
  }
  const ev = (name, title) => send(name, title, true);

  /* visita della pagina e, se arriva dal QR, l'ingresso */
  send("/" + (page === "index" ? "" : page), document.title);
  if(new URLSearchParams(location.search).has("room")) ev("ingresso-qr", "Ingresso da QR/link");

  /* minuti: conto solo il tempo con lo schermo acceso e l'app davanti */
  let visSec = 0, gameSec = {}, last = Date.now();
  setInterval(() => {
    const now = Date.now(), dt = Math.min(30, (now - last) / 1000); last = now; // se il telefono si addormenta non conto il buco
    if(document.visibilityState !== "visible") return;
    visSec += dt;
    if(visSec >= 60){ visSec -= 60; ev("minuti-app", "Minuti nell'app"); }
    let g = null; try{ g = gameFn(); }catch(_){}
    if(g){
      gameSec[g] = (gameSec[g] || 0) + dt;
      if(gameSec[g] >= 60){ gameSec[g] -= 60; ev("minuti-gioco/" + g, "Minuti di gioco: " + g); }
    }
  }, 5000);
  document.addEventListener("visibilitychange", () => { last = Date.now(); });

  window.STATS = {
    gioco(fn){ if(typeof fn === "function") gameFn = fn; },
    partita(g){ ev("partita/" + (g || gameFn() || page), "Partita: " + (g || gameFn() || page)); }
  };
})();
