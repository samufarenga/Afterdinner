/* GP DI·VANO: musica della presentazione della griglia (scelta di Samu, 24/12): «Rock da gran premio».
   Il file ha due parti: un corpo che gira a battute intere sotto i piloti e un finale col colpo. Quando comincia la griglia dall'alto si sa quanto manca al semaforo:
   si salta sul finale a inizio battuta e il colpo cade nell'istante in cui arrivano i droni. Per farlo combaciare chiudi() dice di quanto allungare o accorciare lo scorrimento.
   Il file si scarica in sala e si apre solo per la presentazione, poi si libera. Se manca, torna la base di prima (corse_griglia in lib/musica.js). Autori: crediti.html.
   bat = un battito, da = inizio, a2-b = tratto che gira, fin = inizio del finale, F = battiti dal finale al colpo. Tempi in secondi, fatti da impacca.py */
(function(){
  var x = {bat:.35294, da:.1, a2:11.3941, b:33.9823, fin:34.0943, F:16}, VOL = .7, SFUMA = .012, dati = null, chiesto = 0, buf = null, v = null, sale = 0, viva = false, giu = 0;
  function scarica(){ // chiamata ogni mezzo secondo in sala: fa qualcosa solo la prima volta, e riprova dopo 15 s se la rete manca
    if(dati || !window.fetch || Date.now() - chiesto < 15000) return; chiesto = Date.now();
    fetch("lib/musiche/griglia.mp3?v=1").then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(function(d){ dati = d; }).catch(function(){});
  }
  /* inizia la presentazione: attesa = secondi da lasciare alle canzoni della sala per spegnersi */
  var aperto = null, apre = false; // già aperto sotto la barra di caricamento: apri() vero quando non c'è più niente da fare
  function apri(ac){ if(!ac || !dati || aperto) return true; if(!apre){ apre = true; try{ ac.decodeAudioData(dati.slice(0), function(b){ aperto = b; apre = false; }, function(){ apre = false; dati = null; }); }catch(e){ apre = false; return true; } } return false; }
  function prepara(ac, attesa){
    via(.1); if(ac && aperto){ viva = {}; sale = ac.currentTime + (attesa || 0); buf = aperto; aperto = null; return; } if(!ac || !dati) return; var io = viva = {}; sale = ac.currentTime + (attesa || 0);
    try{ ac.decodeAudioData(dati.slice(0), function(b){ if(viva !== io) return; buf = b; if(io.parte) suona(ac, io.dove); }, function(){ if(viva === io) viva = false; }); }catch(e){ viva = false; return; }
  }
  /* si vede il primo pilota: si parte. Se il file si sta ancora aprendo, appena è pronto */
  function suona(ac, dove){
    if(!viva || v) return; viva.parte = true; viva.dove = dove; if(!buf || viva.tardi) return;
    var t = Math.max(ac.currentTime + .03, sale); v = {ac:ac, t0:t, s:ac.createBufferSource(), c:ac.createGain(), d:ac.createGain(), g:ac.createGain(), zitta:false};
    v.s.buffer = buf; v.s.loop = true; v.s.loopStart = x.a2; v.s.loopEnd = x.b; v.g.gain.value = VOL; v.s.connect(v.c); v.c.connect(v.d); v.d.connect(v.g); v.g.connect(dove); v.s.start(t, x.da); giu = 0;
  }
  /* mancano «resta» secondi al semaforo, di cui «scorre» di nastro che si muove: prenota il finale e restituisce la correzione in secondi (0 = nessuna musica) */
  function chiudi(resta, scorre){
    if(!v){ if(viva) viva.tardi = true; return 0; }
    var ac = v.ac, ora = ac.currentTime, batt = 4 * x.bat, fine = ora + resta, q = Math.round((fine - x.F * x.bat - v.t0) / batt), t, s;
    while(v.t0 + q * batt < ora + .05 || v.t0 + (q * 4 + x.F) * x.bat - fine < -.2 * scorre) q++;
    t = v.t0 + q * batt; s = ac.createBufferSource(); s.buffer = buf; v.f = ac.createGain(); s.connect(v.f); v.f.connect(v.d);
    v.f.gain.setValueAtTime(0, t - SFUMA); v.f.gain.linearRampToValueAtTime(1, t); v.c.gain.setValueAtTime(1, t - SFUMA); v.c.gain.linearRampToValueAtTime(0, t);
    s.start(t - SFUMA, x.fin - SFUMA); v.s.stop(t + .05); v.s2 = s; v.colpo = t + x.F * x.bat; s.onended = function(){ if(v && v.s2 === s) via(0); };
    return v.colpo - fine;
  }
  function via(s){ // sfuma e libera la memoria
    var w = v; viva = false; buf = null; v = null; if(!w) return; var n = w.ac.currentTime; w.g.gain.cancelScheduledValues(n); w.g.gain.setTargetAtTime(0, n, Math.max(.01, s / 4));
    [w.s, w.s2].forEach(function(a){ if(a) try{ a.onended = null; a.stop(n + s + .1); }catch(e){} }); setTimeout(function(){ try{ w.g.disconnect(); }catch(e){} }, s * 1000 + 300);
  }
  /* fine della presentazione: se è arrivata da sola si lascia suonare la coda sotto i droni, se è stata saltata si sfuma */
  function finita(){ if(!v || !v.colpo || v.ac.currentTime < v.colpo - .3) via(.4); }
  function zitta(z){ if(v && v.zitta !== z){ v.zitta = z; v.g.gain.setTargetAtTime(z ? 0 : VOL, v.ac.currentTime, .06); } }
  /* sotto la voce scende, poi risale */
  function duck(s){ if(!v) return; var n = v.ac.currentTime, g = v.d.gain; if(giu > n + s) return; giu = n + s; g.cancelScheduledValues(n); g.setTargetAtTime(.4, n, .09); g.setTargetAtTime(1, n + s, .4); }
  window.MGRI = {scarica:scarica, apri:apri, butta:function(){ aperto = null; }, prepara:prepara, suona:suona, chiudi:chiudi, finita:finita, via:via, zitta:zitta, duck:duck, get on(){ return !!viva; }, get stato(){ return v; }};
})();
