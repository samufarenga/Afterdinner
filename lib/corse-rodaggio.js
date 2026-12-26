/* GP DI·VANO: il giro di riscaldamento, solo sulla TV, sotto la barra che compare quando si apre il gioco (Samu, 26/12: «lagga soprattutto nelle prime partite; anche 30 secondi, ma non in gara»).
   Il browser della TV traduce ogni funzione la prima volta che serve e la riscrive più veloce dopo averla vista lavorare per un po', e la grafica prepara ogni effetto alla prima comparsa: tutto questo cadeva nelle prime sessioni.
   Qui si corre davvero, coperti e senza suono: una qualifica corta e una gara di due giri con otto auto finte, quattro volte più svelte, con tutto quello che in pista può capitare
   (semaforo, urti, muro, contromano, sorpassi, scia, giro veloce, record, ultimo giro, pausa, arrivo). Una volta sola da quando la pagina si è aperta.
   DUE MONDI: le variabili della gara (NOMI) si scambiano solo mentre lavora un fotogramma finto (entra/esci). Tutto il resto, telefoni compresi, vede sempre la sala vera: chi entra intanto non se ne accorge.
   finto = true mentre si è nel mondo finto: chi parla, suona musica, salva o chiude la gara lo guarda. Una variabile nuova che la gara cambia e parti() non rimette a posto va aggiunta a NOMI. Solo sintassi vecchia (browser delle TV). */
var finto = false;
window.RODAGGIO = (function(){
  var NOMI = ["P", "fase", "tempo", "via", "fine", "pista", "R", "N", "giorno", "sess", "prossima", "formato", "GIRI", "ordine", "sceglie", "campOn", "gara", "fantasma", "scontri", "scia", "vel", "VMAX", "diff", "bravi", "dopo",
    "REC", "recV", "recDa", "velT", "pausa", "luceA", "REG", "EVE", "USC", "ECO", "mov"];
  var SVELTO = 4, CORTA = 24, TOTALE = 105, TETTO = 24000; // passi per fotogramma; secondi di gara finta; millesimi veri al massimo
  var M = null, corre = false, fatto = false, t0 = 0, u = 0, corsi = 0, manche = 0, motT = 0, conto = {n:0, max:0, s:0, err:""}, fatte = {}, muta = null, prestato = false; // prestato: il mondo finto è in mano alla prova di sforzo
  function scambia(){ for(var i = 0; i < NOMI.length; i++){ var n = NOMI[i], v = window[n]; window[n] = M[n]; M[n] = v; } finto = !finto; }
  function prepara(altri){ // altri: quante auto, senza far partire niente (prova di sforzo)
    M = {}; NOMI.forEach(function(n){ M[n] = window[n]; }); M.P = []; M.fase = "luci"; M.pausa = M.dopo = M.ordine = M.gara = M.REG = M.ECO = null; M.EVE = {}; M.luceA = {}; M.REC = {}; M.campOn = M.sceglie = false; M.scontri = M.scia = true; M.formato = 1; M.GIRI = 2; M.bravi = 12; M.prossima = "quali"; M.mov = 3; if(altri) M.formato = 0;
    if(AC && AC.state === "running"){ muta = AC.createGain(); muta.gain.value = 0; muta.connect(AC.destination); M.USC = muta; }
    scambia(); try{
      usaPista(pista); if(altri) schiera(altri); else { for(var i = 0; i < 8; i++){ var p = nuovo("rodaggio" + i, i ? BOTN[i] : "Prova", i > 0); p.m = i % 3; }
      REC[recNome(pista, vel, diff)] = [recFirma(pista, vel), 5999, "Prova"]; // un record lento, da battere: così passa anche la targa d'oro
      partenza("quali"); }
    }finally{ scambia(); }
  }
  /* la griglia della prova di sforzo (lib/corse-sforzo.js): quattro persone, il resto bot, ognuno con la sua auto. Da chiamare nel mondo finto */
  function schiera(n){ P = []; for(var i = 0; i < n; i++){ var p = nuovo("sforzo" + i, i < 4 ? "Prova " + (i + 1) : BOTN[i], i > 3); p.m = i; } partenza("gara"); inGara().forEach(vestita); }
  function partenza(s){ prossima = s; ordine = null; fatte = {}; parti(); $("#pan").hidden = false; /* coperta dalla barra: la sala vera è già lì sotto */ manche++; }
  /* la persona finta: insegue un punto più avanti della strada, come farebbe un telefono */
  function guida(p){ var r = R[mod(Math.round(p.prog) + 7, N)]; p.st = Math.max(-1, Math.min(1, giro(Math.atan2(r.y - p.y, r.x - p.x) - p.a) * 2.4)); p.gas = 1; p.br = tempo % 9 > 8.7 ? 1 : 0; p.seen = Date.now(); if(tempo > 7 && tempo < 8.2) p.st = 1; /* e una volta va a muro */ }
  function unaVolta(n, quando, f){ if(!fatte[n] && tempo > quando){ fatte[n] = 1; f(); } }
  function episodi(){
    unaVolta("contro", 4, function(){ P[3].contro = 1; }); unaVolta("lampo", 6, function(){ P[4].lampo = 1.2; }); unaVolta("scint", 5, function(){ P[5].scint = .3; P[5].sx = 1; P[5].sy = 0; });
    unaVolta("scia", 9, function(){ P[6].scia = .8; P[6].tra = P[5]; }); unaVolta("muro", 10, function(){ suono("muro", .9); suono("urto", .8); }); unaVolta("radio", 11, function(){ suono("box"); });
    if(sess === "quali") unaVolta("box", 12, function(){ QUALI.prova(P[1]); });
    if(sess === "quali"){ unaVolta("scaduto", 20, function(){ tempo = QUALI.durata(); }); unaVolta("finitaQ", QUALI.durata() + 2.5, function(){ segnaFineQ(2); }); } // il tempo che scade e la fine // e una rientra ai box
    if(sess === "gara") unaVolta("pausa", 12, function(){ pausa = {id:"tv", name:"la TV", t:0}; mostraPausa(); avvisa(); pausa.t = 3; mostraPausa(); });
  }
  function fotogramma(t){
    if(!corre) return; requestAnimationFrame(fotogramma); var passato = Math.min(1000, t - (u || t)), a = performance.now(), prima; u = t;
    if($("#hud").hidden) $("#hud").hidden = false; // la sala, aggiornandosi, la spegne
    scambia(); try{
      if(fase === "gara" && !pausa){ guida(P[0]); episodi(); } prima = tempo;
      corri(SVELTO / 60, passato); if(a - motT > 70){ motT = a; motori(); }
      if(tempo > prima) corsi += tempo - prima; if(manche === 1 && corsi > CORTA) partenza("gara");
    }catch(e){ conto.err = String(e && e.message || e).slice(0, 60); basta(); }finally{ if(finto) scambia(); }
    a = performance.now() - a; conto.n++; conto.max = Math.max(conto.max, a);
    if(corre && (corsi > TOTALE || Date.now() - t0 > TETTO)) basta();
  }
  /* finita(): la gara finta è arrivata in fondo. Chiamata da arrivati(), nel mondo finto */
  function arrivo(){ if(prestato) return; if(manche === 1) partenza("gara"); else basta(); }
  function basta(){ if(!corre) return; corre = false; fatto = true; conto.s = (Date.now() - t0) / 1000; pulizia(); }
  function pulizia(){ if(finto) scambia(); // tutto com'era: niente resta nella tela, nella colonna o nei suoni
    clearTimeout(oroT); $("#oro").hidden = true; BORDI.spegni(); CRONACA.zero(); BOX.zero(); if(window.MOVIOLA) MOVIOLA.zero(); STRISCE = []; SEGNI = []; segnoN = -1; avviso = 0; ultimoG = false; fineQ = 0; resto = 0;
    COLONNA.svuota(); righe.k = "";
    $("#luci").innerHTML = ""; $("#hud").hidden = $("#luci").hidden = true; $("#hud").className = ""; document.body.className = ""; mostraPausa(); sporchi = []; rifai = true; pulita = ""; $("#pan").hidden = false; motori();
    var g = muta; muta = null; M = null; if(g) setTimeout(function(){ try{ g.disconnect(); }catch(e){} }, 3000); }
  return {
    apri:function(n){ prestato = true; prepara(n); }, chiudi:function(){ if(!prestato) return; pulizia(); prestato = false; }, scambia:scambia, schiera:schiera,
    comincia:function(){ if(corre || fatto) return; corre = true; t0 = Date.now(); u = corsi = manche = 0; conto = {n:0, max:0, s:0, err:""}; try{ prepara(); }catch(e){ conto.err = String(e && e.message || e).slice(0, 60); return basta(); } requestAnimationFrame(fotogramma); },
    /* interrotto col tasto indietro, o mai partito: si fa alla prossima barra */
    ferma:function(){ if(!corre) return; corre = false; pulizia(); }, arrivo:arrivo, corre:function(){ return corre || prestato; }, fatto:function(){ return fatto; }, serve:function(){ return !fatto; /* anche mai cominciato: si fa sotto la prima barra che capita */ },
    resta:function(){ return fatto ? 0 : Math.max(.01, 1 - Math.max(corsi / TOTALE, corre ? (Date.now() - t0) / TETTO : 0)); },
    nota:function(){ return conto.s ? "\nRiscaldamento " + conto.s.toFixed(1).replace(".", ",") + " s, " + conto.n + " fotogrammi, il più lungo " + Math.round(conto.max) + " ms" + (conto.err ? " · ERRORE " + conto.err : "") : ""; }
  };
})();
