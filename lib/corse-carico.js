/* GP DI·VANO: il caricamento con la barra, solo sulla TV (idea di Samu, 24/12: «preferisco un caricamento lì che problemi dopo»). Parte quando chi ospita dà l'ok, prima di ogni sessione,
   e finisce tutto quello che in gara farebbe scatti: voci e motori aperti, pista e luci disegnate, auto, moviola, immagini delle scene che seguono. In sala il lavoro comincia già da solo, piano:
   qui si completa in fretta. Se è tutto pronto la barra non compare. Dopo MAX si parte comunque: quello che manca si rinuncia a vederlo (silenzio in tv.html), la gara resta fluida.
   La barra segue il lavoro vero. nota() scrive quanto è durato, pezzo per pezzo, con «Fps in TV» acceso. Solo sintassi vecchia (browser delle TV). */
window.CARICO = (function(){
  var MAX = 15000, el = null, corre = false, poi = null, t0 = 0, giro = 0, durata = {}, totale = 0, mancato = [], visto = 0, L = [];
  var s = document.createElement("style"); s.textContent = [
    "#stage.carica #pan{visibility:hidden!important}",
    "#carico{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;text-align:center;color:#fff;font-family:'Saira Semi Condensed',Fredoka,'Trebuchet MS',sans-serif;background:radial-gradient(56rem 30rem at 50% 27rem,#1c2a5e 0,rgba(12,17,46,.6) 55%,rgba(6,7,26,0) 100%),linear-gradient(#090c20,#0b1030 60%,#06071a) #06071a}",
    "#carico .logo{position:absolute;left:0;top:2rem;width:100%;font-family:Fredoka,'Trebuchet MS',sans-serif}",
    "#carico h2{position:absolute;left:0;top:19.4rem;width:100%;font-size:5.4rem;line-height:1.1;font-weight:700}#carico .cu{position:absolute;left:0;top:16rem;width:100%;font-size:2rem;line-height:1.2;font-weight:700;color:#ffb648}",
    "#carico .ba{position:absolute;left:24rem;top:31rem;width:52rem;height:2.6rem;border-radius:1.3rem;background:linear-gradient(#0a0c18,#1b2036);box-shadow:0 0 0 .22rem #8a95b0,0 0 0 .3rem #1a1e2d,0 .5rem 1.2rem rgba(0,0,0,.5);overflow:hidden}",
    "#carico .ba i{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:1.3rem;background:linear-gradient(#ffe0a0,#ffa41b 45%,#b86400);transform:translateX(-100%);transition:transform .25s linear;will-change:transform}",
    "#carico p{position:absolute;left:0;top:35.2rem;width:100%;font-size:1.7rem;line-height:1.3;font-weight:600;color:#c3cbe2}"
  ].join("\n"); document.head.appendChild(s);

  /* i pezzi: [nome, quanto pesa sulla barra, resta(): da 0 (fatto) a 1, spinge(): fa un passo] */
  var imm = {};
  function immagini(){ var U = ["lib/colonna/carbonio.png", "lib/colonna/spazzolato.webp"], n = 0; U.forEach(function(u){ if(!imm[u]){ var m = imm[u] = new Image(); m.onload = m.onerror = function(){ m.ok = 1; }; m.src = u; } if(!imm[u].ok) n++; }); return n / U.length; }
  function frazione(f){ return function(){ var v = f(); return v > 0 ? Math.min(1, v) : 0; }; }
  function pezzi(){
    var q = [], suono = !muto && AC && AC.state === "running", gara = prossima === "gara", sigla = !gara || prossima === FORMATI[formato][0];
    if(suono) q.push(["voci", 2, frazione(VOCI.resta), function(){}]);
    q.push(["pista", 2, frazione(restaGara), function(){ passoGara(); }]);
    if(sigla) q.push(["presentazione", 1, frazione(SIGLA.resta), function(){ SIGLA.scarica(8); }]);
    if(gara) q.push(["piloti", 2, frazione(PILOTI.resta), function(){}], ["podio", 1, frazione(function(){ if(!SVELA.fretta) return SVELA.resta(); var x = SVELA.stato(); return x.tot ? 1 - x.fatti / x.tot : 0; }), function(){ if(SVELA.fretta) SVELA.fretta(); else SVELA.scarica(8); }]);
    q.push(["colonna", .2, immagini, function(){}]);
    if(!povera && window.MOVIOLA && !MOVIOLA.lenta()) q.push(["moviola", 5, function(){ return MOVIOLA.lenta() ? 0 : MOVIOLA.completa(oggettoM()) ? 0 : Math.max(.02, MOVIOLA.resta()); }, function(){ anticipaM(); }]);
    return q;
  }
  function mostra(fatto){
    if(corre) return; poi = fatto; preparaVoci(); L = pezzi(); durata = {}; mancato = []; totale = 0; visto = 0;
    if(!L.some(function(x){ return x[2]() > 0; })){ var f = poi; poi = null; f(); return; }
    corre = true; t0 = Date.now(); giro++; if(prossima === "gara") preparaPiloti();
    el = document.createElement("div"); el.id = "carico"; el.innerHTML = LOGO + '<div class="cu">' + esc(CORSE.piste[pista].n) + "</div><h2>Prepariamo la pista</h2><div class=\"ba\"><i></i></div><p></p>"; $("#stage").insertBefore(el, $("#ferma")); $("#stage").className = "carica"; $("#indietro").hidden = false; avvisa();
    var io = giro; vista(function(){ if(io === giro) passo(io); }, 400);
  }
  function passo(io){
    if(!corre || io !== giro) return; if(!ferma()) return chiudi();
    var ora = Date.now() - t0, peso = 0, fatto = 0, manca = [];
    L.forEach(function(x){ var r = x[2](); peso += x[1]; fatto += x[1] * (1 - r); if(r > 0){ manca.push(x[0]); if(ora < MAX) x[3](); } else if(durata[x[0]] == null) durata[x[0]] = ora; });
    visto = Math.max(visto, fatto / peso); el.querySelector(".ba i").style.transform = "translateX(" + (visto * 100 - 100).toFixed(1) + "%)";
    var t = manca.length ? {voci:"Voci e motori", pista:"Pista e auto", presentazione:"Presentazione", piloti:"Piloti", podio:"Podio", colonna:"Tempi", moviola:"Moviola"}[manca[0]] : "Pronti"; var p = el.querySelector("p"); if(p.textContent !== t) p.textContent = t;
    if((!manca.length && ora > 600) || ora >= MAX){ totale = ora; mancato = manca; setTimeout(function(){ if(corre && io === giro) finisci(); }, 260); return; }
    setTimeout(function(){ passo(io); }, 40);
  }
  function quieto(){ return !corre || !L.some(function(x){ return x[0] !== "moviola" && x[2]() > 0; }) || Date.now() - t0 > MAX - 3000; } // è rimasta solo la moviola
  function via(){ corre = false; $("#stage").className = ""; giro++; if(el && el.parentNode) el.parentNode.removeChild(el); el = null; }
  function finisci(){ var f = poi; poi = null; if(!ferma()) return chiudi(); corre = false; f(); $("#stage").className = ""; var e = el; el = null; giro++; requestAnimationFrame(function(){ if(e && e.parentNode) e.parentNode.removeChild(e); }); } // la schermata nuova è già sotto quando la barra sparisce
  function chiudi(){ if(!corre) return; poi = null; via(); avvisa(); }
  function nota(){ if(!totale) return ""; return "\nCaricamento " + (totale / 1000).toFixed(1).replace(".", ",") + " s: " + L.map(function(x){ return x[0] + " " + (durata[x[0]] == null ? "NON finito" : (durata[x[0]] / 1000).toFixed(1).replace(".", ",")); }).join(" · "); }
  return {mostra:mostra, chiudi:chiudi, attivo:function(){ return corre; }, nota:nota, quieto:quieto, dati:function(){ return {totale:totale, durata:durata, mancato:mancato}; }};
})();
