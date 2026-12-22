/* Schermo acceso e ritorno veloce dopo un blocco (22/12). Va incluso in ogni gioco, prima dello script della pagina.
   1) Tiene lo schermo acceso mentre la pagina del gioco è aperta: se il telefono si blocca da solo, il collegamento cade.
      Rispetta «Schermo sempre acceso» nelle impostazioni della home.
   2) Ospite che torna da un blocco, da un'altra app o dalla rete assente: si ricollega subito, senza aspettare il giro dei tentativi.
   3) Host che torna da un blocco: per qualche secondo tutti sembrano usciti. ADSVEGLIO.aspetta(id) dice chi c'era prima del
      blocco e sta rientrando: chi conta i «pronto» deve contare anche lui, altrimenti la partita salta avanti da sola.
      Finita l'attesa chiama ricontrolla() della pagina, se c'è. */
(function(){
  if(window.ADSVEGLIO) return;
  const PAUSA = 5000, ATTESA = 10000;
  const net = () => { try{ return NET; }catch(e){ return null; } };
  const partita = () => { try{ return G; }catch(e){ return null; } };

  /* ---------- schermo acceso ---------- */
  let lock = null, chiedo = false;
  const vuole = () => { try{ const v = JSON.parse(localStorage.getItem("dopocena.v1") || "null"); return !(v && v.settings && v.settings.awake === false); }catch(e){ return true; } };
  async function acceso(){
    if(chiedo || (lock && !lock.released) || document.visibilityState !== "visible" || !navigator.wakeLock || !vuole()) return;
    chiedo = true;
    try{ lock = await navigator.wakeLock.request("screen"); }catch(e){ lock = null; }
    chiedo = false;
  }
  document.addEventListener("pointerdown", acceso, {passive:true, capture:true}); // alcuni telefoni lo concedono solo dopo un tocco
  acceso();

  /* ---------- host: chi c'era prima del blocco ---------- */
  let ultimo = Date.now(), fino = 0, prima = new Set(), attesi = new Set();
  function controlla(){
    const ora = Date.now(), n = net(), g = partita();
    if(ora - ultimo > PAUSA){
      if(n && n.role === "host"){ attesi = prima; fino = ora + ATTESA; for(const id in n.seen || {}) if(attesi.has(id)) n.seen[id] = ora; }
      ultimo = ora; torna();
    }
    ultimo = ora;
    if(fino && ora > fino){ fino = 0; attesi = new Set(); if(n && n.role === "host" && typeof ricontrolla === "function") ricontrolla(); }
    if(!fino && n && n.role === "host" && g) prima = new Set((g.players || g.pl || []).filter(p => p.on !== false).map(p => p.dev || p.id));
  }
  setInterval(controlla, 1000);
  function aspetta(id){ controlla(); return fino > 0 && attesi.has(id); }

  /* ---------- ospite: si ricollega subito ---------- */
  let riprovato = 0;
  function riaggancia(){
    const n = net(), ora = Date.now(); if(ora - riprovato < 2000) return; riprovato = ora;
    clearTimeout(n.retryT); clearTimeout(n.dialT);
    const c = n.conn, p = n.peer; n.conn = null; n.peer = null; // staccati prima: la loro chiusura non deve far ripartire il giro
    try{ c && c.close(); }catch(e){} try{ p && p.destroy(); }catch(e){}
    n.status = "reconnecting"; n.lostAt = ora; render(); guestConnect();
  }
  function torna(){
    const n = net(); if(!n || n.role !== "guest" || USE_LOCAL || !UI.joined || document.visibilityState !== "visible") return;
    if(n.status === "reconnecting" || n.status === "lost"){ riaggancia(); return; }
    if(n.status !== "open" || !n.lastHost || Date.now() - n.lastHost < PAUSA) return;
    const segno = n.lastHost = Date.now() - 7000; // se il collegamento è vivo, i messaggi in attesa arrivano subito
    setTimeout(() => { if(n.status === "reconnecting" || (n.status === "open" && n.lastHost === segno)) riaggancia(); }, 900);
  }
  document.addEventListener("visibilitychange", () => { if(document.visibilityState === "visible"){ acceso(); controlla(); torna(); } });
  window.addEventListener("online", torna);

  window.ADSVEGLIO = {aspetta};
})();
