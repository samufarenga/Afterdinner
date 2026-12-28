/* GP DI·VANO: il caricamento con la barra, solo sulla TV (idea di Samu, 24/12: «preferisco un caricamento lì che problemi dopo»). Parte quando chi ospita dà l'ok, prima di ogni sessione,
   e finisce tutto quello che in gara farebbe scatti: voci e motori aperti, pista e luci disegnate, auto, moviola, immagini delle scene che seguono. In sala il lavoro comincia già da solo, piano:
   qui si completa in fretta. Dura sempre almeno MIN: comparsa per un attimo sembrava uno scatto (Samu, 24/12). Dopo MAX si parte comunque: quello che manca si rinuncia a vederlo (silenzio in tv.html), la gara resta fluida.
   Per ultima la prova generale (provaVia in tv.html): pista, colonna e semaforo si mostrano davvero, coperti da questa schermata, così la TV li ha già disegnati una volta quando si parte.
   La barra segue il lavoro vero. nota() scrive quanto è durato, pezzo per pezzo, con «Fps in TV» acceso. Solo sintassi vecchia (browser delle TV). */
window.CARICO = (function(){
  var MAX = 25000, VOLTI = 15000, MIN = 2800, LUCI = 24, el = null, corre = false, poi = null, t0 = 0, giro = 0, durata = {}, totale = 0, mancato = [], visto = 0, L = [], APRE = 30000, apre = false, tetto = MAX; // apre: la barra dell'apertura del gioco, col giro di riscaldamento (lib/corse-rodaggio.js); Samu, 26/12: «anche 30 secondi»
  var s = document.createElement("style"); s.textContent = [
    "#stage.carica #pan{visibility:hidden!important}",
    /* appena trasparente: se fosse piena il browser non disegnerebbe quello che sta sotto, e la prova generale non servirebbe */
    "#carico{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;text-align:center;color:#fff;opacity:.999;font-family:'Saira Semi Condensed',Fredoka,'Trebuchet MS',sans-serif;background:radial-gradient(62rem 34rem at 50% 27rem,rgba(66,92,196,.5) 0,rgba(30,42,104,.3) 50%,rgba(6,7,26,0) 100%),linear-gradient(rgba(8,10,24,.2),rgba(4,5,14,.75)),url(lib/colonna/carbonio.png) 0 0/1.6rem 1.6rem,#0b0d18}",
    "#carico .logo{position:absolute;left:0;top:2rem;width:100%;font-family:Fredoka,'Trebuchet MS',sans-serif}",
    /* targa in acciaio spazzolato con cornice cromata, come colonna e griglia */
    "#carico .cr{position:absolute;left:15rem;top:14.9rem;width:70rem;height:26.6rem;border-radius:2.2rem;background:linear-gradient(#fff,#a4aec6 18%,#4b556e 50%,#c9d1e2 62%,#4a536a);box-shadow:0 1.2rem 3rem rgba(0,0,0,.6)}",
    "#carico .ta{position:absolute;left:.4rem;top:.4rem;right:.4rem;bottom:.4rem;border-radius:1.85rem;background:url(lib/colonna/spazzolato.webp) 0 0/16rem 6.4rem,linear-gradient(rgba(255,255,255,.4) .1rem,rgba(255,255,255,0) .2rem),linear-gradient(#4c5573,#2f364f 47%,#1b2032 53%,#333a57)}",
    "#carico .ta>*{position:absolute;left:0;width:100%;white-space:nowrap}#carico .cu{top:2.5rem;font-size:2.1rem;line-height:2.5rem;font-weight:700;color:#ffb648;text-shadow:0 .1rem 0 rgba(3,4,10,.8)}",
    "#carico h2{top:5.4rem;font:800 4.8rem/5.6rem Oxanium,'Saira Semi Condensed',Fredoka,sans-serif;letter-spacing:.04em;text-indent:.04em;text-transform:uppercase;background:linear-gradient(#fff 18%,#dfe5f2 46%,#96a1bb 53%,#eef1f8 82%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}",
    /* la barra: ventiquattro luci in una vaschetta incassata, come il contagiri sul volante di una Formula 1. Si accendono e basta: niente animazioni, la TV ha altro da fare */
    "#carico .ta .ba{left:4rem;top:13.4rem;width:61.2rem;height:5.4rem;border-radius:1rem;background:linear-gradient(#04050b,#11152a);box-shadow:0 0 0 .14rem #0a0c16,0 0 0 .34rem #97a2bd,0 0 0 .42rem #1a1e2d}",
    "#carico .ba i{position:absolute;top:.7rem;width:1.95rem;height:4rem;border-radius:.35rem;background:linear-gradient(#2c3350,#171b2e 48%,#0e1120 52%,#1d2238);box-shadow:inset 0 0 0 .08rem rgba(150,164,205,.28)}",
    "#carico .ba i.si{background:linear-gradient(#fff0c4,#ffc04a 22%,#ffa41b 48%,#d47c00 54%,#ffb133);box-shadow:inset 0 0 0 .08rem rgba(255,244,210,.8),0 0 .9rem rgba(255,164,27,.55)}",
    "#carico p{top:21.2rem;font-size:2rem;line-height:2.6rem;font-weight:600;color:#dfe5f2;text-shadow:0 .1rem 0 rgba(3,4,10,.8)}",
    /* prova generale: i droni al loro posto, con le luci accese */
    "#stage.carica .dr,#stage.carica .dr p{animation:none!important;transform:none!important;opacity:1!important}"
  ].join("\n"); document.head.appendChild(s);

  /* i pezzi: [nome, quanto pesa sulla barra, resta(): da 0 (fatto) a 1, spinge(): fa un passo] */
  var imm = {};
  function immagini(){ var U = ["lib/colonna/carbonio.png", "lib/colonna/spazzolato.webp"], n = 0; U.forEach(function(u){ if(!imm[u]){ var m = imm[u] = new Image(); m.onload = m.onerror = function(){ m.ok = 1; }; m.src = u; } if(!imm[u].ok) n++; }); return n / U.length; }
  function frazione(f){ return function(){ var v = f(); return v > 0 ? Math.min(1, v) : 0; }; }
  function pezzi(){
    var q = [], suono = !muto && AC && AC.state === "running", gara = prossima === "gara", sigla = !gara || prossima === FORMATI[formato][0];
    if(suono) q.push(["voci", 2, frazione(VOCI.resta), function(){}]);
    if(suono && window.ADMusica && ADMusica.nastri) q.push(["musica", 2, frazione(function(){ return ADMusica.nastriResta(listaN()); }), nastriG]);
    q.push(["pista", 2, frazione(restaGara), function(){ if(!RODAGGIO.corre()) passoGara(); }]);
    if(sigla) q.push(["presentazione", 1, frazione(SIGLA.resta), function(){ SIGLA.scarica(8); }]);
    if(gara) q.push(["piloti", 2, frazione(PILOTI.resta), function(){}], ["podio", 1, frazione(function(){ if(!SVELA.fretta) return SVELA.resta(); var x = SVELA.stato(); return x.tot ? 1 - x.fatti / x.tot : 0; }), function(){ if(SVELA.fretta) SVELA.fretta(); else SVELA.scarica(8); }]);
    q.push(["colonna", .2, immagini, function(){}]);
    if(apre || RODAGGIO.serve()) q.push(["riscaldamento", 12, RODAGGIO.resta, function(){ if(restaGara() > 0 && Date.now() - t0 < 5000) return; RODAGGIO.comincia(); }]);
    if(apre) return q.filter(function(x){ return /^(pista|colonna|riscaldamento)$/.test(x[0]); });
    if(!povera && !essenziale && window.MOVIOLA && !MOVIOLA.lenta()) q.push(["moviola", 5, function(){ return MOVIOLA.lenta() ? 0 : MOVIOLA.completa(oggettoM()) ? 0 : Math.max(.02, MOVIOLA.resta()); }, function(){ anticipaM(); }]);
    if(gara) q.push(["volti", 1.5, frazione(function(){ return Date.now() - t0 > VOLTI ? 0 : voltiMancano() / Math.max(1, umani().length); }), function(){}]); // i telefoni lenti hanno il tempo di finire il volto del pilota; chi non ce la fa ha il casco
    if(gara) q.push(["griglia", 1, function(){ var a = preparaG(function(){ return corre; }), b = !suono || !window.MGRI || MGRI.apri(AC); return a && b ? 0 : 1; }, function(){}]);
    if(gara) q.push(["scene", 3, function(){ return sceneF ? 0 : 1 - sceneK / 13; }, function(){ if((voltiMancano() && Date.now() - t0 < VOLTI) || PILOTI.resta() > 0 || Date.now() - sceneT < 140) return; sceneT = Date.now(); if(provaG(sceneK)) sceneK++; else { sceneF = true; provaG(-1); } }]);
    q.push(["prova", 1, function(){ return provaT ? Math.max(0, 1 - (Date.now() - provaT) / 700) : 1; }, function(altro){ if(!provaT && !altro){ provaT = Date.now(); provaVia(true); } }]);
    return q;
  }
  var provaT = 0, sceneK = 0, sceneT = 0, sceneF = false;
  function mostra(fatto, apri){
    if(corre) return; apre = !!apri; tetto = apre ? APRE : RODAGGIO.serve() ? MAX + 25000 : MAX; /* riscaldamento interrotto col tasto indietro: si rifà qui */ poi = fatto; preparaVoci(); if(AC && window.ADMusica && ADMusica.fruscio) try{ ADMusica.fruscio(AC); }catch(e){} L = pezzi(); durata = {}; mancato = []; totale = 0; visto = 0; provaT = sceneK = sceneT = 0; sceneF = false;
    corre = true; t0 = Date.now(); giro++; if(prossima === "gara" && !apre) preparaPiloti();
    var luci = "", i; for(i = 0; i < LUCI; i++) luci += '<i style="left:' + (.95 + i * 2.488).toFixed(3) + 'rem"></i>';
    el = document.createElement("div"); el.id = "carico"; el.innerHTML = LOGO + '<div class="cr"><div class="ta"><div class="cu">' + (apre ? "GP DI·VANO" : esc(CORSE.piste[pista].n)) + "</div><h2>" + (apre ? "Scaldiamo i motori" : "Prepariamo la pista") + "</h2><div class=\"ba\">" + luci + "</div><p></p></div></div>"; $("#stage").insertBefore(el, $("#griglia").nextSibling); $("#stage").className = "carica"; $("#indietro").hidden = false; avvisa();
    var io = giro; vista(function(){ if(io === giro) passo(io); }, 400);
  }
  function passo(io){
    if(!corre || io !== giro) return; if(!apre && !ferma()) return chiudi();
    var ora = Date.now() - t0, peso = 0, fatto = 0, manca = [];
    L.forEach(function(x){ var r = x[2](); peso += x[1]; fatto += x[1] * (1 - r); if(r > 0){ manca.push(x[0]); if(ora < tetto) x[3](manca.length > 1); } else if(durata[x[0]] == null) durata[x[0]] = ora; });
    visto = Math.max(visto, Math.min(fatto / peso, ora / MIN)); var A = el.querySelectorAll(".ba i"), su = manca.length ? Math.floor(visto * LUCI + .001) : Math.round(visto * LUCI), j; for(j = 0; j < su; j++) if(!A[j].className) A[j].className = "si";
    var t = RODAGGIO.corre() ? "Giro di riscaldamento" : manca.length ? {voci:"Voci e motori", musica:"Musica della gara", pista:"Pista e auto", presentazione:"Presentazione", piloti:"Piloti", volti:"Volti dei piloti", podio:"Podio", colonna:"Tempi", moviola:"Moviola", riscaldamento:"Giro di riscaldamento", griglia:"Griglia di partenza", scene:"Presentazione dei piloti", prova:"Semaforo"}[manca[0]] : visto < 1 ? "Semaforo" : "Pronti"; var p = el.querySelector("p"); if(p.textContent !== t) p.textContent = t;
    if((!manca.length && ora >= MIN) || ora >= tetto){ totale = ora; mancato = manca; setTimeout(function(){ if(corre && io === giro) finisci(); }, 260); return; }
    setTimeout(function(){ passo(io); }, 40);
  }
  function quieto(){ return !corre || !L.some(function(x){ return x[0] !== "moviola" && x[0] !== "prova" && x[2]() > 0; }) || Date.now() - t0 > tetto - 3000; }
  function apertura(){ mostra(function(){ if(ferma()) pannello(); }, true); } // è rimasta solo la moviola
  function fineP(){ RODAGGIO.ferma(); if(sceneK && !sceneF){ sceneF = true; provaG(-1); } if(provaT){ provaT = 0; provaVia(false); } }
  function via(){ corre = false; fineP(); $("#stage").className = ""; giro++; if(el && el.parentNode) el.parentNode.removeChild(el); el = null; }
  function finisci(){ var f = poi; poi = null; if(!apre && !ferma()) return chiudi(); corre = false; fineP(); f(); $("#stage").className = ""; var e = el; el = null; giro++; requestAnimationFrame(function(){ if(e && e.parentNode) e.parentNode.removeChild(e); }); } // la schermata nuova è già sotto quando la barra sparisce
  function chiudi(){ if(SFORZO.stato()){ SFORZO.chiudi(); return; } if(!corre) return; poi = null; via(); avvisa(); }
  function nota(){ if(!totale) return ""; return "\nCaricamento " + (totale / 1000).toFixed(1).replace(".", ",") + " s: " + L.map(function(x){ return x[0] + " " + (durata[x[0]] == null ? "NON finito" : (durata[x[0]] / 1000).toFixed(1).replace(".", ",")); }).join(" · "); }
  return {mostra:mostra, apertura:apertura, chiudi:chiudi, attivo:function(){ return corre || SFORZO.stato() > 0; }, inizio:function(){ return corre && apre; }, nota:nota, quieto:quieto, dati:function(){ return {totale:totale, durata:durata, mancato:mancato}; }};
})();
