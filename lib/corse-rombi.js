/* GP DI·VANO: il rombo di ognuna delle 18 auto (Samu, 22/12). Stesso ordine di AUTO.modelli in lib/corse-auto.js: un modello nuovo va aggiunto anche qui.
   Cambia solo il suono, mai le prestazioni. Solo sintassi vecchia: gira anche sui browser delle TV.
   Ogni motore è calcolato una volta sola: gli scoppi dei cilindri, uno per uno, passano in tre risonanze (lo scarico) e diventano un secondo di suono che si ripete.
   Alla TV costa una sorgente per auto. In gara i motori sono avvicinati a uno comune (GARA): si riconoscono ma restano un gruppo solo.
   Dal 22/12 sera (Samu: «più realistici») i suoni sono registrazioni VERE di motori, gomme e urti, in lib/corse-suoni.bin (in fondo: VERI). I motori calcolati restano
   come riserva, se il file non arriva o il browser non lo legge. */
window.ROMBI = (function(){
  var SR = 22050, F = 120, GARA = .6; // F = scoppi al secondo nel suono registrato
  /* s = forza dei cilindri in ordine di scoppio; q = quanto ogni scoppio arriva in ritardo (in parti di intervallo); w = durata dello scoppio (più corto = più squillante);
     r = risonanze dello scarico [Hz, larghezza, forza]; n = soffio; v = irregolarità; d = distorsione; f = fischio [volte la frequenza degli scoppi, forza]; t = altezza */
  var M = [
    {t:.10, s:[1,.94,1,.96,1,.95,1,.93], w:.16, r:[[620,140,1],[1450,260,.8],[2900,500,.4]], n:.10, v:.03, d:1.6},                                                        // Berlinetta: otto cilindri sportivo, squillante
    {t:.42, s:[1,.97,1,.98,1], w:.10, r:[[900,160,.9],[2100,300,1.1],[4200,700,.7]], n:.08, v:.015, d:2.2},                                                              // Monoposto: dieci cilindri, urla
    {t:.26, s:[1,.9,.96,.9,.98,.9], w:.20, r:[[480,90,1],[1180,130,1.1],[2400,350,.35]], n:.04, v:.012, d:1.2},                                                           // Cuneo: dodici cilindri, canta
    {t:-.18, s:[1,.62,.95,.5,.9,1,.55,.8], q:[0,.16,0,-.14,.05,0,.18,-.08], w:.2, r:[[150,50,1.3],[380,90,.9],[950,240,1]], n:.12, v:.05, d:1.8},                       // Muscolare: otto cilindri grosso, borbotta
    {t:.05, s:[1,.72,.94,.7], w:.24, r:[[430,80,1],[1000,170,.8],[1900,300,.5]], n:.09, v:.04, d:1.3},                                                                    // Spider: quattro cilindri, allegro e raschiante
    {t:.18, s:[1,.8,1,.8,1,.8], w:.30, r:[[340,90,.8],[1600,300,.5],[3300,600,.4]], n:.34, v:.03, d:1.2, f:[13,.16]},                                                     // Prototipo: sei cilindri turbo, soffio e fischio
    {t:-.06, s:[1,.93,.97,.94,1,.92], w:.28, r:[[210,60,1.2],[520,90,1],[1050,200,.6]], n:.05, v:.015, d:1.1},                                                            // Gran turismo: dodici cilindri, basso e vellutato
    {t:.02, s:[1,.85,.96,.82,1,.86], w:.15, r:[[760,70,1.4],[1520,110,.9],[2300,260,.3]], n:.07, v:.045, d:1.2},                                                          // Barchetta: sei in linea d'epoca, trombetta
    {t:.08, s:[1,.68,.86,1,.7,.88], w:.18, r:[[300,60,.8],[1280,120,1.3],[2700,300,.6]], n:.16, v:.035, d:1.7},                                                           // Coupé: sei boxer, metallico
    {t:-.02, s:[1,.6,.86,.7,.94], q:[0,.07,-.05,.05,0], w:.22, r:[[360,60,1.2],[870,110,1],[2000,360,.4]], n:.26, v:.07, d:2.4, f:[9,.05]},                               // Rally: cinque cilindri turbo, rauco
    {t:.14, s:[1,.34], w:.12, r:[[560,120,1],[1700,220,.9],[3600,600,.6]], n:.12, v:.06, d:3.2},                                                                          // Drift: rotativo, ronza e gratta
    {t:-.10, s:[1,.86,.93,.8,.98,.84,.9,.82], w:.18, r:[[180,50,1.2],[700,130,1.6],[1500,300,1.2]], n:.28, v:.02, d:1.5, f:[17,.09]},                                       // Hypercar: sedici cilindri, profondo con le turbine
    {t:.20, s:[1,.96,.99,.95], w:.38, r:[[260,50,.9],[790,80,1.3],[1580,140,.6]], n:.05, v:.012, d:1},                                                                    // Coda lunga: dodici piatto, ronzio pieno
    {t:.30, el:1, s:[1], w:.7, r:[[1100,300,.3]], n:.03, v:0, d:1, f:[6,.55], f2:[9.5,.3]},                                                                               // Elettrica: niente scoppi, sibilo che sale
    {t:-.26, s:[1,.8,.95,.7,1,.75,.9,.8], q:[0,.1,-.08,.12,0,-.1,.1,0], w:.14, r:[[120,45,1.2],[430,130,1.4],[1500,500,1.8]], n:.55, v:.14, d:3.6},                          // Dragster: scoppi enormi, crepita
    {t:-.12, s:[1,.3,.85,.95,.25,.9,.4,.75], q:[0,.26,-.1,.08,.24,0,-.2,.12], w:.19, r:[[200,45,1.3],[460,70,1.1],[1100,260,1]], n:.14, v:.08, d:2},                      // Hot rod: otto cilindri zoppo, sussulta
    {t:-.14, s:[1,.8,.95,.84], w:.3, r:[[170,50,1.3],[480,90,1],[1300,260,.7]], n:.22, v:.04, d:1.7, f:[11,.05]},   // SUV: quattro cilindri a gasolio col turbo, basso e ruvido
    {t:.09, s:[1,.86,.96,.82], w:.2, r:[[390,80,1],[1080,170,1],[2300,320,.5]], n:.12, v:.03, d:1.5, f:[12,.05]}     // Compatta: quattro cilindri turbo, pronto e brillante
  ];
  var COMUNE = {w:.27, r:[[330,85,1],[900,170,.95],[2100,400,.5]], n:.14, d:1.7};
  function mis(a, b, k){ return a + (b - a) * k; }
  /* il suono in numeri: stesso risultato a ogni partita (il caso è a seme fisso) */
  function campioni(m, k){
    var g = M[m], nc = g.s.length, cicli = Math.max(1, Math.round(F / nc)), L = Math.round(cicli * nc / F * SR), pas = L / (cicli * nc), e = new Float32Array(L), o = new Float32Array(L), i, j, seme = 7 + m * 131;
    function caso(){ seme = (seme * 16807) % 2147483647; return seme / 1073741823.5 - 1; }
    var w = Math.max(2, mis(COMUNE.w, g.w, k) * pas), n = mis(COMUNE.n, g.n, k), d = mis(COMUNE.d, g.d, k), lun = Math.min(Math.ceil(w * 5), L);
    for(i = 0; i < cicli * nc; i++){
      var h = i % nc, amp = mis(1, g.s[h], k) * (1 + caso() * g.v * 2), p = Math.round((i + (g.q ? g.q[h] * k : 0) + caso() * g.v * .5) * pas) + L;
      for(j = 0; j < lun; j++){ var sc = Math.exp(-j / w) * Math.min(1, (j + 1) / 3); e[(p + j) % L] += amp * sc * (1 + n * 2.2 * caso()); }
    }
    var med = 0; for(i = 0; i < L; i++) med += e[i] / L; for(i = 0; i < L; i++){ e[i] = e[i] - med + n * .1 * caso(); o[i] = e[i] * .35; }
    for(j = 0; j < 3; j++){ // risonanze: due passate, si tiene la seconda, così la fine si attacca all'inizio senza scatto
      var c = COMUNE.r[j], q = g.r[j] || [c[0], c[1], 0], fr = mis(c[0], q[0], k), rr = Math.exp(-Math.PI * mis(c[1], q[1], k) / SR), a1 = 2 * rr * Math.cos(2 * Math.PI * fr / SR), a2 = -rr * rr, G = mis(c[2], q[2], k) * (1 - rr) * 3.2, y1 = 0, y2 = 0;
      for(i = 0; i < 2 * L; i++){ var y = e[i % L] * G + a1 * y1 + a2 * y2; y2 = y1; y1 = y; if(i >= L) o[i - L] += y; }
    }
    [g.f, g.f2].forEach(function(f){ if(!f) return; var giri = Math.round(f[0] * F * L / SR), tr = Math.max(1, Math.round(5 * L / SR)); for(i = 0; i < L; i++){ var z = 2 * Math.PI * i / L; o[i] = (g.el && f === g.f ? o[i] * .35 : o[i]) + f[1] * (g.el ? 1 : mis(.6, 1, k)) * Math.sin(giri * z + .5 * Math.sin(tr * z)); } });
    /* i motori cupi sparirebbero dagli altoparlanti piccoli, che i bassi non li fanno: se sopra i 450 Hz resta poco, quella parte si alza */
    var alto = new Float32Array(L), b1 = 0, b2 = 0, ab = 1 - Math.exp(-2 * Math.PI * 450 / SR), tot = 0, su = 0; for(i = 0; i < 2 * L; i++){ b1 += ab * (o[i % L] - b1); b2 += ab * (b1 - b2); if(i >= L){ alto[i - L] = o[i - L] - 2 * b1 + b2; tot += o[i - L] * o[i - L]; su += alto[i - L] * alto[i - L]; } }
    var alza = Math.min(4, Math.max(0, .62 * Math.sqrt(tot / su) - 1)); if(alza) for(i = 0; i < L; i++) o[i] += alto[i] * alza;
    /* stessa forza per tutti, misurata dove l'orecchio (e l'altoparlante del telefono) sente: sopra i 250 Hz circa */
    var pk = 0; for(i = 0; i < L; i++) pk = Math.max(pk, Math.abs(o[i])); med = 0; for(i = 0; i < L; i++){ o[i] = Math.tanh(o[i] / pk * d); med += o[i] / L; }
    var lp = 0, s = 0, al = 1 - Math.exp(-2 * Math.PI * 250 / SR); for(i = 0; i < 2 * L; i++){ var x = o[i % L] - med; lp += al * (x - lp); if(i >= L) s += (x - lp) * (x - lp) + .15 * x * x; }
    s = .22 / Math.sqrt(s / L); for(i = 0; i < L; i++) o[i] = (o[i] - med) * s;
    return o;
  }
  /* ---------- suoni veri ----------
     Registrazioni di pubblico dominio (CC0, uso commerciale libero, nessun obbligo di citazione) da Freesound, raccolta FSD50K. Numero Freesound e autore:
     m0 406386, m15 406889 kyles · m1 388080 monotraum · m2 197219 lmnmrn · m3 410131 soundman9826 · m4 401555 GiocoSound · m5 17609, m11 128612, passa 14829 Heigh-hoo · m6 113180, m8 113216 victormalloy
     m7 170992 jungh001 · m9 211668 Sclolex · m10 202809 bone666138 · m12 209965 jrosin · m13 170421 Eelke · m14 264913 akdanie · gomme 104026 RutgerMuller + 233558 waveplay · u0-u2 54850 qubodup
     u3 340533, w2 340566 mickyman5000. Le più adatte all'orecchio, non per forza lo stesso tipo d'auto. Scartate quelle di F1 prese da lontano: ripetute diventano un fischio.
     m16 410132 soundman9826 · m17 113183 victormalloy.
     w0 346299 PauliusI · w1 426021 HoBoTrails · via 181187 Ears68.
     nome:byte, e per gli anelli i secondi del giro: il pezzo ha .09 s in più prima e dopo, così il silenzio che l'mp3 aggiunge all'inizio non si sente mai. */
  var VERI = "m0:12384:1.26369,m1:19296:2.14441,m2:17568:1.93109,m3:10656:1.06844,m4:16704:1.82756,m5:13536:1.43063,m6:9792:0.94972,m7:12384:1.28234,m8:17568:1.91112,m9:13248:1.40088,m10:10656:1.05997,m11:9216:0.88953,m12:10656:1.04741,m13:15264:1.63544,m14:18432:2.03278,m15:10944:1.08084,gomme:9216:0.9,u0:4032,u1:4032,u2:4320,u3:4032,w0:8352,w1:8640,w2:7488,via:23904,passa:10656,m16:8928:0.83744,m17:15840:1.72762", BIN = "lib/corse-suoni.bin?v=2", BORDO = .09;
  /* per ogni auto: altezza vera della registrazione (scoppi al secondo). In gara le altezze si avvicinano a MEDIA, come GARA */
  var ALT = [45, 55, 200, 95, 68, 162, 79, 184, 64, 50, 42, 73, 92, 315, 100, 55, 97, 110], MEDIA = 125;
  var dove = {}, giro = {}, tot = 0, dati = null, chiesto = 0, perso = false, pezzi = {}; // pezzi: null = si sta aprendo, false = illeggibile
  VERI.split(",").forEach(function(x){ var q = x.split(":"); dove[q[0]] = [tot, +q[1]]; giro[q[0]] = +q[2] || 0; tot += +q[1]; });
  function scarica(){
    if(dati || chiesto || perso) return; if(!window.fetch){ perso = true; return; } chiesto = Date.now();
    fetch(BIN).then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(function(b){ if(b.byteLength !== tot) throw 0; dati = b; perso = false; }).catch(function(){ perso = true; setTimeout(function(){ perso = false; chiesto = 0; }, 15000); });
  }
  /* decodifica un pezzo una volta sola; se il file non c'è ancora lo chiede, e chi chiama riprova */
  function apri(ac, n){
    if(pezzi[n] !== undefined) return; if(!dati){ scarica(); return; }
    pezzi[n] = null; function fine(b){ pezzi[n] = b || false; }
    try{ var p = ac.decodeAudioData(dati.slice(dove[n][0], dove[n][0] + dove[n][1]), fine, function(){ fine(null); }); if(p && p.catch) p.catch(function(){}); }catch(e){ fine(null); }
  }
  var pronti = {};
  function vero(m){ return ALT[m] ? pezzi["m" + m] || null : null; }
  function buf(ac, m, k){ var q = m + "," + k; if(!pronti[q]){ var o = campioni(m, k), b = ac.createBuffer(1, o.length, SR); b.getChannelData(0).set(o); pronti[q] = b; } return pronti[q]; }
  function anello(ac, n, dove){ var v = {s:ac.createBufferSource(), f:ac.createBiquadFilter(), g:ac.createGain()}; v.s.buffer = pezzi[n]; v.s.loop = true; v.s.loopStart = BORDO; v.s.loopEnd = BORDO + giro[n]; v.f.type = "lowpass"; v.g.gain.value = 0; v.s.connect(v.f); v.f.connect(v.g); v.g.connect(dove); v.s.start(0, BORDO + Math.random() * giro[n]); return v; }
  /* una voce accesa: sorgente che si ripete, filtro, volume */
  function voce(ac, dove, m, k){ var v; if(vero(m)){ v = anello(ac, "m" + m, dove); v.vero = true; return v; } v = {s:ac.createBufferSource(), f:ac.createBiquadFilter(), g:ac.createGain()}; v.s.buffer = buf(ac, m, k); v.s.loop = true; v.f.type = "lowpass"; v.g.gain.value = 0; v.s.connect(v.f); v.f.connect(v.g); v.g.connect(dove); v.s.start(0, Math.random() * v.s.buffer.duration); return v; }
  function spegni(v, t, d){ try{ v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, d); v.s.stop(t + d * 6); }catch(e){} }
  var prova = null, voluta = -1;
  function senti(ac, dove, m, vol){
    var t = ac.currentTime + .02, h = (1 + M[m].t) / F, e = M[m].el; if(prova) spegni(prova, ac.currentTime, .03);
    var v = prova = voce(ac, dove, m, 1), r = v.s.playbackRate, f = v.f.frequency, g = v.g.gain, ap = v.vero ? 1.9 : 1;
    function alt(x){ return v.vero ? Math.pow(x / (ALT[m] < 120 ? 100 : 150), .85) : x * h; }
    r.setValueAtTime(alt(60), t); f.setValueAtTime(1500 * ap, t); g.setValueAtTime(0, t); g.linearRampToValueAtTime(vol * .7, t + .05);
    (e ? [[1.1, 260, 7000, 1], [1.9, 90, 2500, .5]] : [[.22, 72, 1800, .7], [.5, 175, 5200, 1], [.78, 92, 2200, .7], [1.2, 235, 7000, 1], [1.95, 64, 1500, .55]]).forEach(function(p){ r.linearRampToValueAtTime(alt(p[1]), t + p[0]); f.linearRampToValueAtTime(p[2] * ap, t + p[0]); g.linearRampToValueAtTime(vol * p[3], t + p[0]); });
    g.linearRampToValueAtTime(0, t + 2.5); v.s.stop(t + 2.55); v.s.onended = function(){ if(prova === v) prova = null; };
  }
  /* podio: l'auto arriva dal fondo. Lontana e ovattata, tre scalate, frena e resta al minimo. 3,2 s, legato a lib/corse-podio.js */
  function arriva(ac, dove, m, vol){
    var t = ac.currentTime + .02, h = (1 + M[m].t) / F, e = M[m].el; if(prova) spegni(prova, ac.currentTime, .03);
    var v = prova = voce(ac, dove, m, 1), r = v.s.playbackRate, f = v.f.frequency, g = v.g.gain, ap = v.vero ? 1.9 : 1, i, n = "gomme";
    function alt(x){ return v.vero ? Math.pow(x / (ALT[m] < 120 ? 100 : 150), .85) : x * h; }
    r.setValueAtTime(alt(235), t); f.setValueAtTime(350 * ap, t); g.setValueAtTime(0, t);
    (e ? [[2.8, 60]] : [[.62, 150], [.68, 220], [1.2, 130], [1.26, 190], [1.8, 100], [1.88, 160], [2.6, 66], [3.1, 60]]).forEach(function(p){ r.linearRampToValueAtTime(alt(p[1]), t + p[0]); });
    [[.6, 700, .16], [1.2, 2200, .5], [1.8, 5600, 1], [2.5, 2600, .6], [3, 1500, .42]].forEach(function(p){ f.linearRampToValueAtTime(p[1] * ap, t + p[0]); g.linearRampToValueAtTime(vol * p[2], t + p[0]); });
    g.linearRampToValueAtTime(vol * .3, t + 3.7); g.linearRampToValueAtTime(0, t + 4.4); v.s.stop(t + 4.45); v.s.onended = function(){ if(prova === v) prova = null; };
    if(pezzi[n]){ var s = ac.createBufferSource(), k = ac.createGain(); s.buffer = pezzi[n]; s.connect(k); k.connect(dove); k.gain.setValueAtTime(0, t + 1.75); k.gain.linearRampToValueAtTime(vol * .32, t + 1.95); k.gain.linearRampToValueAtTime(0, t + 2.6); s.start(t + 1.75); s.stop(t + 2.65); }
  }
  return {
    arriva:function(ac, dove, m, vol){ voluta = -1; if(ALT[m] && !vero(m) && pezzi["m" + m] !== false && !perso) apri(ac, "m" + m); arriva(ac, dove, m, vol); },
    modelli:M.length, campioni:campioni, scarica:scarica,
    pronto:function(m){ return !!vero(m) || !!pronti[m + "," + GARA]; },
    /* prima si prova la registrazione; si calcola il motore solo se non c'è (file non arrivato, browser che non la legge) */
    prepara:function(ac, m){ if(ALT[m] && !perso && pezzi["m" + m] !== false){ apri(ac, "m" + m); if(!chiesto || Date.now() - chiesto < 12000 || dati) return; } buf(ac, m, GARA); },
    /* in gara: hz = scoppi al secondo prima della differenza tra modelli, v = velocità 0-1 */
    accendi:function(ac, dove, m){ return voce(ac, dove, m, GARA); },
    elettrica:function(m){ return !!M[m].el; },
    gira:function(vo, m, hz, taglio, vol, t){ vo.s.playbackRate.setTargetAtTime(vo.vero ? hz / 113 * Math.pow(MEDIA / ALT[m], 1 - GARA) : hz * (1 + M[m].t * GARA) / F, t, .05); vo.f.frequency.setTargetAtTime(vo.vero ? taglio * 2.2 : taglio, t, .08); vo.g.gain.setTargetAtTime(vo.vero ? vol * 1.35 : vol, t, .06); },
    spegni:function(vo, t){ spegni(vo, t, .08); },
    /* scelta dell'auto: si accende, due colpi di gas, torna al minimo e sfuma. Cambiando auto il rombo di prima lascia subito il posto. Se la registrazione sta ancora arrivando si aspetta, al massimo 1,5 s */
    senti:function(ac, dove, m, vol){
      if(prova) spegni(prova, ac.currentTime, .03); prova = null; voluta = m;
      var da = Date.now(); (function via(){
        if(voluta !== m) return; if(ALT[m] && !vero(m) && !perso && pezzi["m" + m] !== false && Date.now() - da < 1500){ apri(ac, "m" + m); setTimeout(via, 40); return; }
        voluta = -1; senti(ac, dove, m, vol);
      })();
    },
    zitto:function(ac){ voluta = -1; if(prova) spegni(prova, ac.currentTime, .04); prova = null; },
    /* effetti della gara: preparati in sala; pezzo() dà null finché non ci sono, e allora la TV usa i vecchi suoni calcolati */
    effetti:function(ac){ for(var n in dove) if(n.charAt(0) !== "m") apri(ac, n); },
    pezzo:function(n){ return pezzi[n] || null; }, anello:anello
  };
})();
