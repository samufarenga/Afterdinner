/* Suoni di Colpo d'occhio: registrazioni vere (CC0, Freesound via FSD50K) e musica suonata su tre note vere di marimba.
   Tutto si prepara all'inizio (SUONI.prepara), poi si suona soltanto. Numeri Freesound: matita 335516, ooh 324890, aww 124996,
   stupore 333412, applauso 182571, mani 347033, rullo 13200, carta 398898, scia 395341, m1 373582, m2 373585, m3 373583.
   Lo carica la TV: solo sintassi vecchia. */
(function(){
  var ac = null, uscita, musicaBus, B = {}, matita = null, brano = null, passo = 0, prossimo = 0, muto = false, ultimoOh = 0, tracciaV = 0;
  var FILE = ["matita", "ooh", "aww", "stupore", "applauso", "mani", "rullo", "carta", "scia", "m1", "m2", "m3"];
  function hz(m){ return 440 * Math.pow(2, (m - 69) / 12); }
  function prepara(contesto){
    if(ac) return; ac = contesto;
    var lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 6; lim.connect(ac.destination);
    uscita = ac.createGain(); uscita.gain.value = muto ? 0 : .9; uscita.connect(lim);
    musicaBus = ac.createGain(); musicaBus.gain.value = .8; musicaBus.connect(uscita);
    var r = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = r.getChannelData(0); for(var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; B.fruscio = r;
    Promise.all(FILE.map(function(n){
      return fetch("lib/colpo/" + n + ".mp3?v=1").then(function(x){ return x.arrayBuffer(); }).then(function(b){ return new Promise(function(ok, no){ ac.decodeAudioData(b, ok, no); }); }).then(function(b){ B[n] = b; }).catch(function(){});
    })).then(function(){
      if(B.matita){ var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = B.matita; s.loop = true; g.gain.value = 0; var l = ac.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = 2600; s.connect(l); l.connect(g); g.connect(uscita); s.start(); matita = {s:s, g:g}; }
      setInterval(suona, 90);
    });
  }
  function pezzo(n, g, o){ // o: quando, altezza, durata, bus
    o = o || {}; if(!ac || !B[n]) return null; var t = ac.currentTime + (o.fra || 0), s = ac.createBufferSource(), v = ac.createGain();
    s.buffer = B[n]; s.playbackRate.value = o.alt || 1; if(o.sale){ v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + o.sale); } else v.gain.setValueAtTime(g, t); if(o.dur) { v.gain.setValueAtTime(g, t + o.dur * .6); v.gain.linearRampToValueAtTime(0, t + o.dur); }
    s.connect(v); v.connect(o.bus || uscita); s.start(t); if(o.dur) s.stop(t + o.dur + .02); return {s:s, v:v};
  }
  function marimba(m, g, fra, bus){ var c = m < 48 ? ["m1", 41.1] : m < 60 ? ["m2", 55] : ["m3", 65]; pezzo(c[0], g, {alt:Math.pow(2, (m - c[1]) / 12), fra:fra, bus:bus}); }
  function nota(tipo, f, fra, d, g, o){ o = o || {}; var t = ac.currentTime + fra, x = ac.createOscillator(), v = ac.createGain(), l = ac.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = o.lp || 4000; x.type = tipo; x.frequency.setValueAtTime(f, t); if(o.a) x.frequency.exponentialRampToValueAtTime(o.a, t + d);
    v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(g, t + (o.at || .006)); v.gain.exponentialRampToValueAtTime(.0001, t + d); x.connect(l); l.connect(v); v.connect(o.bus || uscita); x.start(t); x.stop(t + d + .03); }
  function soffio(fra, d, g, tipo, f, q, bus){ var t = ac.currentTime + fra, s = ac.createBufferSource(), l = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = B.fruscio; l.type = tipo; l.frequency.value = f; l.Q.value = q || .8; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(l); l.connect(v); v.connect(bus || uscita); s.start(t, Math.random() * .5, d + .02); }
  function basso(m, fra, d, g){ nota("triangle", hz(m), fra, d, g, {lp:800, bus:musicaBus}); nota("sine", hz(m), fra, d * .7, g * .7, {bus:musicaBus}); }
  function schiocco(fra, g){ soffio(fra, .06, g, "bandpass", 2200, 3, musicaBus); }
  function spazzola(fra, g){ soffio(fra, .1, g, "bandpass", 4200, .7, musicaBus); }
  function legno(f, fra, g, bus){ nota("sine", f, fra, .07, g, {at:.002, bus:bus || musicaBus}); }

  /* la musica: un tema curioso e giocherellone in re minore, sempre lo stesso, vestito in modo diverso a seconda del momento */
  var AC_ = [[38, 57, 62, 65], [43, 58, 62, 67], [45, 57, 61, 67], [38, 57, 62, 65], [46, 58, 62, 65], [43, 58, 62, 67], [45, 57, 61, 64], [45, 55, 61, 64]];
  var TEMA = [[[0, 74], [2, 77], [3, 76], [5, 74], [7, 69]], [[1, 70], [3, 74], [4, 79], [6, 77]], [[0, 76], [2, 73], [3, 76], [5, 79], [7, 76]], [[0, 77], [3, 74], [6, 69]],
              [[0, 70], [2, 74], [3, 77], [5, 82], [7, 81]], [[1, 79], [3, 77], [4, 74], [6, 70]], [[0, 69], [2, 73], [4, 76], [6, 79]], [[0, 81], [2, 79], [3, 76], [5, 73]]];
  var MAGG = [[38, 57, 62, 66], [43, 59, 62, 67], [45, 57, 61, 67], [38, 57, 62, 66]];
  var TM = [[[0, 74], [2, 78], [3, 81], [5, 78], [6, 81]], [[0, 83], [2, 81], [3, 79], [5, 83]], [[0, 81], [2, 79], [3, 76], [5, 73], [7, 76]], [[0, 78], [3, 81], [4, 86]]];
  var BRANI = {
    sala:{s:.215, f:function(k, t){ var b = (k >> 3) % 8, i = k % 8, c = AC_[b];
      if(i === 0) basso(c[0], t, .4, .16); if(i === 4) basso(c[0] + 7, t, .35, .12); if(i === 7) basso(c[0] + 12, t, .16, .08);
      if(i === 2 || i === 6){ schiocco(t, .13); } if(i % 2) spazzola(t, .03);
      if(i === 3 || i === 6) [1, 2, 3].forEach(function(j){ marimba(c[j], .1, t, musicaBus); });
      TEMA[b].forEach(function(n){ if(n[0] === i) marimba(n[1], .3, t, musicaBus); }); }},
    disegno:{s:.25, f:function(k, t){ var b = (k >> 3) % 8, i = k % 8, c = AC_[b];
      if(i === 0) basso(c[0], t, .7, .12); if(i === 5 && b % 2) basso(c[0] + 7, t, .3, .07);
      if(i % 4 === 2) spazzola(t, .022); var m = [null, null, 1, null, 3, null, null, 2][i]; if(m) marimba(c[m], .13, t, musicaBus);
      if(b === 3 && i > 4) marimba(TEMA[0][i - 5][1], .12, t, musicaBus); }},
    ultimi:{s:.125, f:function(k, t){ var i = k % 8, su = Math.min(12, k >> 3);
      if(i % 2 === 0) basso(38 + (i === 6 ? 1 : 0), t, .16, .13); marimba([50, 57, 62, 57, 51, 57, 63, 57][i] + (su > 5 ? 12 : 0), .1 + su * .012, t, musicaBus);
      if(i === 0){ nota("sine", 96, t, .22, .3, {a:48, bus:musicaBus}); } if(i === 2) nota("sine", 84, t, .2, .2, {a:46, bus:musicaBus}); }},
    fine:{s:.2, f:function(k, t){ var b = (k >> 3) % 4, i = k % 8, c = MAGG[b];
      if(i % 4 === 0) basso(c[0] + (i ? 7 : 0), t, .35, .15); if(i === 2 || i === 6){ schiocco(t, .14); spazzola(t, .06); } if(i % 2) spazzola(t, .03);
      if(i === 3 || i === 6) [1, 2, 3].forEach(function(j){ marimba(c[j], .11, t, musicaBus); });
      TM[b].forEach(function(n){ if(n[0] === i){ marimba(n[1], .3, t, musicaBus); marimba(n[1] - 12, .12, t, musicaBus); } }); }}
  };
  function suona(){ if(!brano || ac.state !== "running") return; var ora = ac.currentTime, b = BRANI[brano]; if(prossimo < ora - .3) prossimo = ora + .05;
    while(prossimo < ora + .3){ var sw = brano === "ultimi" ? 0 : passo % 2 ? b.s * .22 : 0; b.f(passo, Math.max(0, prossimo + sw - ora)); passo++; prossimo += b.s; } }
  function vol(v, sec){ if(!ac) return; var g = musicaBus.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + sec); }

  window.SUONI = {
    prepara:prepara,
    musica:function(n){ n = n || null; if(!ac || n === vuole) return; vuole = n; if(!n){ vol(0, .5); setTimeout(function(){ if(vuole === null) brano = null; }, 550); return; } vol(0, .18); setTimeout(function(){ if(vuole !== n) return; brano = n; passo = 0; prossimo = ac.currentTime + .05; vol(.8, .12); }, 200); },
    abbassa:function(v, quanto){ if(!ac) return; vol(v, .12); clearTimeout(this.t); this.t = setTimeout(function(){ if(vuole) vol(.8, .7); }, quanto); },
    traccia:function(v){ v = Math.round(v * 5) / 5; if(!matita || !ac || v === tracciaV) return; tracciaV = v; var t = ac.currentTime; matita.g.gain.setTargetAtTime(Math.min(.36, v * .36), t, v ? .02 : .05); matita.s.playbackRate.setTargetAtTime(.85 + Math.min(1, v) * .45, t, .05); },
    muto:function(v){ muto = v; if(ac) uscita.gain.setTargetAtTime(v ? 0 : .9, ac.currentTime, .03); },
    fermaTutto:function(){ code.forEach(function(x){ try{ x.v.gain.linearRampToValueAtTime(0, ac.currentTime + .15); x.s.stop(ac.currentTime + .2); }catch(e){} }); code = []; if(ac) this.traccia(0); },
    fa:function(n, x){ if(ac && FX[n]) FX[n](x || 0); }
  };
  var vuole = null, code = [];
  function lungo(n, g, o){ var p = pezzo(n, g, o); if(p) code.push(p); }
  var FX = {
    /* una matita si infila nel suo posto: ogni giocatore sale di una nota */
    entra:function(i){ var s = [62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89]; pezzo("scia", .3, {alt:.8}); marimba(s[i % 12], .75, .13); legno(820, .16, .16, uscita); legno(410, .165, .12, uscita); },
    pronto:function(){ marimba(74, .5, 0); marimba(81, .5, .08); },
    luce:function(){ legno(180, 0, .35, uscita); soffio(0, .05, .25, "bandpass", 3000, 1); nota("sine", 110, .02, 1.4, .05, {at:.3}); },
    occhio:function(){ marimba(86, .7, 0); marimba(93, .5, .07); pezzo("scia", .3, {alt:1.3}); },
    titolo:function(){ [62, 66, 69, 74, 78].forEach(function(m, i){ marimba(m, .42, i * .07); }); },
    tocca:function(){ nota("sine", 105, 0, .5, .5, {a:44}); marimba(50, .7, 0); marimba(57, .6, .14); marimba(62, .7, .28); },
    foglio:function(){ pezzo("carta", .55); pezzo("scia", .35, {alt:.7}); },
    tentativo:function(){ marimba(60 + Math.floor(Math.random() * 3) * 2, .32, 0); legno(500, 0, .1, uscita); },
    quasi:function(){ var t = Date.now(); if(t - ultimoOh > 5000){ ultimoOh = t; SUONI.abbassa(.3, 1500); pezzo("stupore", .55, {sale:.2}); } marimba(69, .6, 0); marimba(70, .6, .09); marimba(74, .7, .18); },
    scende:function(){ marimba(72, .55, 0); marimba(67, .55, .12); marimba(62, .6, .24); },
    tic:function(n){ n = Math.min(10, n); var g = .16 + (10 - n) * .025; legno(n % 2 ? 950 : 1250, 0, g, uscita); legno(n % 2 ? 1900 : 2500, 0, g * .4, uscita); },
    giusto:function(){ SUONI.abbassa(.0, 1200); [62, 66, 69, 74, 78, 81, 86].forEach(function(m, i){ marimba(m, .48, i * .055); }); nota("sine", 120, 0, .6, .55, {a:44}); soffio(0, 1.3, .1, "highpass", 6000); lungo("ooh", .42, {fra:.15, dur:2.4, sale:.3}); lungo("mani", .55, {fra:.7, sale:.5}); },
    lettera:function(i){ marimba([74, 76, 78, 81, 83, 86, 88, 90][i % 8], .45, 0); },
    punto:function(i){ marimba(69 + [0, 3, 5, 8, 10, 12, 15][i % 7], .5, 0); },
    sorpasso:function(){ pezzo("scia", .4, {alt:.9}); marimba(74, .5, .1); marimba(79, .5, .18); },
    scaduto:function(){ SUONI.abbassa(.0, 1900); lungo("aww", .5, {fra:.1, sale:.15}); [67, 65, 62, 57].forEach(function(m, i){ marimba(m, .6, i * .15); }); nota("sine", 90, .45, .8, .4, {a:38}); },
    rullo:function(){ lungo("rullo", .55); },
    corsa:function(p){ marimba(50 + Math.round(p * 26), .3, 0); },
    vince:function(){ [50, 57, 62, 66, 69, 74, 78, 81, 86].forEach(function(m, i){ marimba(m, .42, i * .05); }); nota("sine", 120, 0, .7, .6, {a:42}); soffio(0, 2, .14, "highpass", 5500); lungo("applauso", .6, {fra:.1, sale:.4}); }
  };
})();
