/* GP DI·VANO: la prova di sforzo della TV (Samu, 26/12: «capire se siamo al limite del suo processore o no»). Si lancia dal telefono di chi ospita, Comandi → Prova della TV, solo in sala. Mai da sola, mai in gara.
   Corre una gara vera e muta nel mondo finto del riscaldamento (RODAGGIO.apri), senza nessuna copertura sopra, e misura:
   1. schermo fermo: una pista senza auto. I fotogrammi in ritardo qui non dipendono dalla gara;
   2. la gara con 4, 8 e 12 auto;
   3. la riserva: a ogni fotogramma si aggiunge lavoro inutile finché la TV non perde il passo, prima a schermo fermo e poi con 12 auto. La differenza è quanto si prende la gara.
      Calcolo = millesimi di attesa attiva. Grafica = copie della pista a tutto schermo, quasi trasparenti: non si vedono ma la scheda grafica le mescola tutte.
   Non comprende i messaggi dei telefoni veri, la voce e la musica. Il risultato resta sullo schermo da fotografare. Solo sintassi vecchia (browser delle TV). */
window.SFORZO = (function(){
  var SCARTO = 600, PASSO = 1200, TROPPI = .08, TETTO = 360000; // millesimi buttati e misurati a ogni gradino; quota di ritardi oltre la quale la TV ha perso il passo
  var stato = 0, el = null, u = 0, da = 0, motT = 0, tipo = 0, F = null, coda = [], ora = null, R = {}, aperto = false, attesa = 0; // stato: 0 niente, 1 in prova, 2 risultato
  var s = document.createElement("style"); s.textContent = [
    "#stage.sforzo #pan,#stage.sforzo #indietro,#stage.sforzo #snd,#stage.sforzo #fps{display:none!important}",
    "#sforzo{position:absolute;left:0;top:0;width:100%;height:100%;color:#fff;text-align:center;font-family:'Saira Semi Condensed',Fredoka,'Trebuchet MS',sans-serif;z-index:5;pointer-events:none}",
    "#sforzo .dice{position:absolute;left:27rem;bottom:1.2rem;width:46rem;box-sizing:border-box;padding:.6rem 1rem;border-radius:1rem;background:#11152a;font-size:1.5rem;line-height:2rem;font-weight:600}",
    "#sforzo.fine{background:url(lib/colonna/carbonio.png) 0 0/1.6rem 1.6rem,#0b0d18}#sforzo .logo{position:absolute;left:0;top:1.4rem;width:100%;font-family:Fredoka,'Trebuchet MS',sans-serif}",
    "#sforzo h2{position:absolute;left:8rem;right:8rem;top:8.6rem;margin:0;font-size:2.7rem;line-height:3.2rem;font-weight:800;color:#ffb648}",
    "#sforzo table{position:absolute;left:10rem;top:13.4rem;width:80rem;border-collapse:collapse;font-size:1.8rem;line-height:2.4rem;table-layout:fixed}#sforzo th{color:#b9c4e4;font-weight:600;padding:.25rem .5rem}#sforzo td{padding:.5rem .5rem;border-top:.1rem solid #333a57;font-weight:700}#sforzo td:first-child,#sforzo th:first-child{text-align:left}",
    "#sforzo .ris{position:absolute;left:10.5rem;right:10rem;top:35.6rem;text-align:left;font-size:1.9rem;line-height:3rem;font-weight:600}#sforzo .ris b{color:#ffb648}#sforzo .tv{position:absolute;left:10.5rem;right:10rem;bottom:5rem;font-size:1.3rem;line-height:1.9rem;color:#b9c4e4;text-align:left}#sforzo .esci{position:absolute;left:0;width:100%;bottom:1.1rem;font-size:1.4rem;line-height:1.8rem;color:#dfe5f2}"
  ].join("\n"); document.head.appendChild(s);
  function virgola(x, d){ return x.toFixed(d).replace(".", ","); }
  function dice(t){ var e = el && el.querySelector(".dice"); if(e && e.textContent !== t) e.textContent = t; }

  /* le tappe. auto: quante corrono (0 = pista ferma); dura: millesimi misurati; cerca: quale carico far crescere */
  function tappe(){ return [
    {k:"fermo", auto:0, dura:12000, t:"Schermo fermo"}, {k:"cpu0", auto:0, cerca:"calcolo", t:"Riserva di calcolo, schermo fermo"}, {k:"gpu0", auto:0, cerca:"grafica", t:"Riserva grafica, schermo fermo"},
    {k:"a4", auto:4, dura:12000, t:"Gara con 4 auto"}, {k:"a8", auto:8, dura:12000, t:"Gara con 8 auto"}, {k:"a12", auto:12, dura:25000, t:"Gara con 12 auto"},
    {k:"cpu12", auto:12, cerca:"calcolo", t:"Riserva di calcolo, 12 auto"}, {k:"gpu12", auto:12, cerca:"grafica", t:"Riserva grafica, 12 auto"}]; }
  function azzera(){ F = {n:0, k:0, t:0, max:0, js:0, jm:0, lj:0, b:[]}; da = 0; }
  function prossimaT(){
    ora = coda.shift(); if(!ora) return risultato(); azzera(); attesa = 0;
    if(ora.cerca){ ora.ok = 0; ora.ko = 0; ora.prova = ora.cerca === "calcolo" ? 2 : 1; ora.ripete = false; }
    dice("Prova della TV, " + (8 - coda.length) + " di 8: " + ora.t);
    if(ora.auto && ora.auto !== prossimaT.auto){ prossimaT.auto = ora.auto; RODAGGIO.scambia(); try{ RODAGGIO.schiera(ora.auto); GIRI = 99; }finally{ RODAGGIO.scambia(); } attesa = 1; }
    $("#hud").hidden = $("#luci").hidden = !ora.auto;
  }
  /* la persona finta: insegue un punto più avanti della strada */
  function guida(p){ var r = window.R[mod(Math.round(p.prog) + 7, N)]; p.st = Math.max(-1, Math.min(1, giro(Math.atan2(r.y - p.y, r.x - p.x) - p.a) * 2.4)); p.gas = 1; p.br = 0; p.seen = Date.now(); }
  function gara(dt, passato, t){
    if($("#hud").hidden) $("#hud").hidden = false; // la sala, aggiornandosi, la spegne
    RODAGGIO.scambia(); try{ P.forEach(function(p){ if(!p.bot) guida(p); }); corri(fase === "luci" ? 4 / 60 : dt, passato); if(t - motT > 70){ motT = t; motori(); } if(attesa === 1 && fase === "gara" && tempo > 4) attesa = 0; }finally{ RODAGGIO.scambia(); }
  }
  /* un puntino che si sposta: senza, a schermo fermo la TV non avrebbe nessun fotogramma da fare */
  function puntino(t){ rimetti(20, 860, 40, 20); ax.fillStyle = "#ffa41b"; ax.fillRect(24 + t / 40 % 26, 866, 6, 6); }
  function carico(tipoC, q){
    if(tipoC === "calcolo"){ var a = performance.now(); while(performance.now() - a < q){} return; }
    ax.setTransform(1, 0, 0, 1, 0, 0); ax.globalAlpha = .02; for(var i = 0; i < q; i++) ax.drawImage(fondo, 0, 0); ax.globalAlpha = 1; ax.setTransform(ks, 0, 0, ks, 0, 0);
  }
  function fotogramma(t){
    if(stato !== 1) return; requestAnimationFrame(fotogramma); if(document.hidden || Date.now() - fotogramma.da > TETTO){ chiudi(); return; }
    var d = Math.min(1000, t - (u || t)), a = performance.now(), j, tardi; u = t;
    try{
      if(!ora || !aperto) return;
      if(document.body.className !== "corsa") document.body.className = "corsa";
      if(ora.auto) gara(Math.min(.1, d / 1000), d, a); else puntino(t);
      j = performance.now() - a; if(ora.cerca && !attesa) carico(ora.cerca, ora.prova);
      if(attesa) return; if(!da){ da = t; F.lj = j; return; } if(t - da < SCARTO){ F.lj = j; return; }
      if(d > 0){ F.n++; F.t += d; F.max = Math.max(F.max, d); if(!tipo) F.b.push(d); else if(d > tipo * 1.5) F.k++; F.js += F.lj; F.jm = Math.max(F.jm, F.lj); } F.lj = j;
      if(t - da - SCARTO < (ora.cerca ? PASSO : ora.dura)) return;
      if(!tipo){ tipo = F.b.slice().sort(function(x, y){ return x - y; })[F.b.length >> 1] || 1000 / 60; F.k = F.b.filter(function(x){ return x > tipo * 1.5; }).length; }
      if(!ora.cerca){ R[ora.k] = F; prossimaT(); return; }
      gradino(F.k > F.n * TROPPI || F.t / F.n > tipo * 1.2);
    }catch(e){ R.errore = String(e && e.message || e).slice(0, 80); risultato(); }
  }
  /* si sale finché la TV perde il passo (due volte di fila: un singhiozzo da solo non conta), poi si stringe tra l'ultimo gradino buono e il primo cattivo */
  function gradino(tardi){
    if(tardi && !ora.ripete){ ora.ripete = true; azzera(); return; } ora.ripete = false; var c = ora.cerca === "calcolo", fine;
    if(tardi) ora.ko = ora.prova; else ora.ok = ora.prova; fine = c ? 1 : Math.max(1, ora.ok * .15);
    if(ora.ko ? ora.ko - ora.ok <= fine : ora.ok >= (c ? 30 : 200)){ R[ora.k] = {v:ora.ok, oltre:!ora.ko}; prossimaT(); return; }
    ora.prova = ora.ko ? c ? (ora.ok + ora.ko) / 2 : Math.max(ora.ok + 1, Math.floor((ora.ok + ora.ko) / 2)) : c ? ora.ok + 3 : Math.ceil(ora.ok * 1.8); azzera();
  }

  function quota(a, b){ return a && b && a.v > 0 && !a.oltre ? Math.max(0, Math.min(100, Math.round((a.v - b.v) / a.v * 100))) : null; }
  function perc(f){ return f.k / f.n * 100; }
  /* il verdetto, solo dai numeri appena misurati */
  function verdetto(qc, qg){
    if(R.errore || !R.a12 || !R.cpu12 || !R.gpu12) return "Prova non finita"; var f = R.fermo, d = R.a12, m = Math.max(qc || 0, qg || 0);
    if(!R.cpu0.v || !R.gpu0.v) return "La TV non ha riserva nemmeno a schermo fermo";
    if(m >= 80) return "Con 12 auto la TV è vicina al limite: " + (qc >= qg ? "calcolo" : "grafica");
    if(perc(d) > 5) return "La TV perde il passo pur avendo riserva"; if(perc(d) > .5 && perc(f) > perc(d) / 2) return "La TV non è al limite: scatta anche a schermo fermo";
    return m >= 60 ? "Con 12 auto la TV regge, con poca riserva" : perc(d) > .5 ? "La TV non è al limite, ma qualche scatto c'è" : "La TV non è al limite";
  }
  function riga(n, f){ return "<tr><td>" + n + "</td>" + (f ? "<td>" + Math.round(f.n * 1000 / f.t) + "</td><td>" + f.k + " su " + f.n + " (" + virgola(perc(f), 1) + "%)</td><td>" + Math.round(f.max) + " ms</td><td>" + virgola(f.js / f.n, 1) + " ms</td><td>" + virgola(f.jm, 0) + " ms</td>" : '<td colspan="5">non misurata</td>') + "</tr>"; }
  function riserva(n, a, b, q, un, d){ return "<b>" + n + "</b>: " + (a && b ? (a.oltre ? "oltre " : "") + virgola(a.v, d) + un + " liberi a schermo fermo, " + (b.oltre ? "oltre " : "") + virgola(b.v, d) + " con 12 auto" + (q == null ? "" : ": la gara ne usa circa il <b>" + q + "%</b>") : "non misurata") + "<br>"; }
  function risultato(){
    var qc = quota(R.cpu0, R.cpu12), qg = quota(R.gpu0, R.gpu12), n = navigator, cr = (n.userAgent.match(/Chrome\/(\d+)/) || [])[1], me = window.performance && performance.memory;
    chiudiMondo(); stato = 2; el.className = "fine";
    el.innerHTML = LOGO + "<h2>" + verdetto(qc, qg) + '</h2><table><tr><th style="width:21%"></th><th style="width:9%">Fps</th><th style="width:24%">In ritardo</th><th>Il peggiore</th><th>Calcolo medio</th><th>Calcolo massimo</th></tr>' + riga("Schermo fermo", R.fermo) + riga("4 auto", R.a4) + riga("8 auto", R.a8) + riga("12 auto", R.a12) + '</table><div class="ris">'
      + riserva("Calcolo", R.cpu0, R.cpu12, qc, " ms", 1) + riserva("Grafica", R.gpu0, R.gpu12, qg, " schermi", 0) + '</div><div class="tv">'
      + esc("Fotogramma " + virgola(tipo || 0, 1) + " ms · disegno " + au.width + "×" + au.height + ", schermo " + Math.round(innerWidth * (window.devicePixelRatio || 1)) + "×" + Math.round(innerHeight * (window.devicePixelRatio || 1)) + " · " + (n.hardwareConcurrency || "?") + " processori · memoria " + (n.deviceMemory ? n.deviceMemory + " GB (arrotondata dal browser)" : "non dichiarata") + (me ? " · gioco " + Math.round(me.usedJSHeapSize / 1048576) + " MB" : "") + " · Chrome " + (cr || "?") + " · versione " + VERS + (povera ? " · versione leggera" : "") + (R.errore ? " · ERRORE " + R.errore : "")) + '</div><div class="esci">Fai una foto, poi premi OK</div>';
    avvisa();
  }
  function chiudiMondo(){ if(!aperto) return; aperto = false; RODAGGIO.chiudi(); $("#stage").className = ""; }
  /* prima si aspetta che voci e motori siano aperti: aprirli mentre si misura falserebbe i numeri */
  function pronti(io){
    if(stato !== 1 || io !== pronti.n) return; var suono = !muto && AC && AC.state === "running";
    if(suono && VOCI.resta() > 0 && Date.now() - fotogramma.da < 20000){ setTimeout(function(){ pronti(io); }, 200); return; }
    try{ RODAGGIO.apri(12); aperto = true; document.body.className = "corsa"; rimetti(0, 0, W, H); prossimaT(); }catch(e){ R.errore = String(e && e.message || e).slice(0, 80); aperto = true; risultato(); }
  }
  function comincia(){
    if(stato || !ferma() || CARICO.attivo() || SVELA.attivo() || PREMIO.attivo() || titolo || menu || sceglie) return;
    stato = 1; R = {}; tipo = u = 0; ora = null; coda = tappe(); prossimaT.auto = 0; fotogramma.da = Date.now(); pronti.n = (pronti.n || 0) + 1;
    if(LASTRA.w){ LASTRA.w.terminate(); LASTRA.w = null; LASTRA.chiesta = ""; } if(window.MOVIOLA) MOVIOLA.sospendi(); SVELA.sospendi(); SIGLA.sospendi(); // come silenzio(): la TV fa solo la prova
    el = document.createElement("div"); el.id = "sforzo"; el.innerHTML = '<div class="dice">Prova della TV: un attimo e si parte</div>'; $("#stage").appendChild(el); $("#stage").className = "sforzo"; musica(); avvisa();
    requestAnimationFrame(fotogramma); var io = pronti.n; setTimeout(function(){ pronti(io); }, 800);
  }
  function chiudi(){ if(!stato) return; chiudiMondo(); stato = 0; ora = null; $("#stage").className = ""; if(el && el.parentNode) el.parentNode.removeChild(el); el = null; musica(); cambia(); }
  return {comincia:comincia, chiudi:chiudi, stato:function(){ return stato; }, dati:function(){ return R; }};
})();
