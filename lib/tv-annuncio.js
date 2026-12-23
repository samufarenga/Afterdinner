/* La TV si annuncia al telefono di Samu (22/12, sua richiesta): così nella home dell'app gli compare «Racing è aperto sulla TV · Entra».
   Ogni TV ha un numero segreto casuale (24 caratteri, «ad.tv.id»), uguale per tutti i giochi TV. Lo riceve solo un telefono entrato
   nella stanza col PIN di Samu (messaggio {t:"tv", id}); da lì il telefono lo ricorda (lib/tv-avviso.js). La TV risponde su un canale
   con quel numero nel nome: chi non ce l'ha non può trovarla, e il codice della stanza resta diverso ogni volta.
   Solo sintassi vecchia (ES5): gira nei browser delle TV. Va caricato dopo PeerJS.
   Uso in un gioco TV, a stanza aperta:
     TVQUI.avvia(fn) una volta sola, in tv.html: fn dice cosa c'è sulla TV adesso, {page, nome, code, n, corso, sens}, oppure null se nessun gioco è aperto.
     Un gioco nel riquadro di tv.html espone annuncio() con lo stesso contenuto (vedi tv-disegno.html) e usa parent.TVQUI.id.
     quando un telefono si presenta con l'impronta del PIN di Samu: manda(id, {t:"tv", id:TVQUI.id}); il telefono chiama TVAVVISO.abbina(m.id).
   sens = la pagina del telefono usa i sensori di movimento. */
(function(){
  if(window.TVQUI) return;
  var K = "ad.tv.id", id = "", adesso = null, peer = null, cs = [], n = 0; // n: tentativi falliti di fila
  function attesa(){ return Math.min(300000, 8000 * Math.pow(2, n++)); } // sempre più di rado: chi bussa troppo spesso viene bloccato dal servizio
  try{ id = localStorage.getItem(K) || ""; }catch(e){}
  if(!/^[a-z0-9]{24}$/.test(id)){
    var a = new Uint8Array(24), s = "abcdefghijklmnopqrstuvwxyz012345"; crypto.getRandomValues(a); id = "";
    for(var i = 0; i < 24; i++) id += s.charAt(a[i] % 32);
    try{ localStorage.setItem(K, id); }catch(e){}
  }
  function dillo(c){ var s = null; try{ s = adesso(); }catch(e){} if(c.open) try{ c.send(s && s.code ? {t:"qui", page:s.page, nome:s.nome, sens:!!s.sens, code:s.code, n:s.n || 0, corso:!!s.corso} : {t:"qui"}); }catch(e){} }
  function apri(){
    var p = peer = new window.Peer("afterdinner-tv-v1-" + id, {sfondo:true});
    p.on("open", function(){ n = 0; });
    p.on("connection", function(c){ if(cs.length >= 6) cs.shift().close(); cs.push(c); c.on("open", function(){ dillo(c); }); });
    p.on("disconnected", function(){ setTimeout(function(){ try{ if(p === peer && !p.destroyed && p.disconnected) p.reconnect(); }catch(e){} }, attesa()); });
    // numero ancora occupato (pagina appena ricaricata) o rete giù: si riprova con calma, il gioco non se ne accorge
    p.on("error", function(e){ if(p !== peer || p.open && e.type !== "network") return; peer = null; try{ p.destroy(); }catch(x){} setTimeout(apri, attesa()); });
  }
  window.TVQUI = {id:id, avvia:function(fn){ if(adesso) return; adesso = fn; apri();
    setInterval(function(){ cs = cs.filter(function(c){ return c.open || !c.peerConnection || c.peerConnection.connectionState !== "closed" && c.peerConnection.connectionState !== "failed"; }); cs.forEach(dillo); }, 3000); }};
})();
