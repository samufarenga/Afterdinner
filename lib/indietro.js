/* Gesto indietro del telefono (swipe dal bordo sinistro o tasto indietro) nelle pagine dei giochi.
   Mai un'uscita di colpo: con la partita in corso chiede «Uscire dalla partita?», altrimenti
   torna pulito alla home, chiudendo prima stanza e audio.
   Uso: ADBack.init({busy: () => bool, ask: () => {...}, close: () => bool, leave: () => {...}})
     busy  → la partita è in corso (serve la conferma)
     ask   → mostra la conferma di uscita
     close → se c'è un pannello aperto lo chiude e ritorna true (indietro chiude solo quello)
     leave → chiude stanza e audio; poi ADBack.home() riporta alla home
   La home si raggiunge tornando indietro nella cronologia quando il gioco è stato aperto dalla
   home: così la cronologia resta pulita e un altro indietro dalla home non riapre il gioco. */
window.ADBack = (() => {
  const me = location.pathname.split("/").pop() || "index.html";
  let cfg = null, armed = false, leaving = false, fallback = null;
  const fromHome = (() => { try{ return sessionStorage.getItem("ad.fromHome") === me; }catch(_){ return false; } })();
  function arm(){
    if(!cfg || armed || leaving) return;
    try{ history.pushState({adBack: 1}, ""); armed = true; }catch(_){}
  }
  function home(){
    if(leaving) return; leaving = true;
    try{ sessionStorage.removeItem("ad.fromHome"); sessionStorage.setItem("ad.left", me); }catch(_){}
    const via = () => {
      if(fromHome && history.length > 1){
        const n = armed ? -2 : -1; armed = false;
        history.go(n);
        fallback = setTimeout(() => location.replace("./"), 900); // se per qualche motivo non si è mosso
      } else location.replace("./");
    };
    if(window.ADMusica && ADMusica.on){ ADMusica.chiudi(.2); setTimeout(via, 220); } else via(); // la base sfuma, poi si cambia pagina
  }
  addEventListener("popstate", () => {
    if(!cfg || leaving || !armed) return;
    armed = false;
    try{
      if(cfg.close && cfg.close()){ arm(); return; }
      if(cfg.busy && cfg.busy()){ arm(); cfg.ask(); return; }
      cfg.leave();
    }catch(_){ try{ cfg.leave(); }catch(__){} }
    home();
  });
  addEventListener("pagehide", () => clearTimeout(fallback));
  /* pagina del gioco ripresa dalla cache del browser (swipe in avanti dopo l'uscita): si torna alla home */
  addEventListener("pageshow", e => { if(e.persisted && leaving){ leaving = false; armed = false; home(); } });
  /* stessa cosa se il browser la ricarica dalla cronologia invece di riprenderla dalla cache */
  try{
    const nav = performance.getEntriesByType("navigation")[0];
    if(nav && nav.type === "back_forward" && sessionStorage.getItem("ad.left") === me){ leaving = true; history.length > 1 ? history.back() : location.replace("./"); }
  }catch(_){}
  /* il browser salta le voci aggiunte senza un tocco: le preparo anche al primo tocco */
  ["pointerdown", "keydown"].forEach(ev => addEventListener(ev, arm, {capture: true, passive: true}));
  return { init(c){ cfg = c; arm(); }, home, get leaving(){ return leaving; } };
})();
