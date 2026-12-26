/* ---------- musica e suoni comuni a tutti i giochi ----------
   Regola (Samu, 22/12): ogni gioco ha una base adatta al suo tipo e un effetto per ogni animazione.
   Nuovi giochi:
     ADMusica.suoni(SFX, tone, noise)          aggiunge gli effetti comuni che mancano (page, land, shrink, tap…)
     ADMusica.sync("brano" o null, {ac, vol})  fa partire, cambia o ferma la base (si può chiamare a ogni render)
     ADMusica.segna(nome)                      da chiamare dentro sfx(): abbassa la base sotto i suoni importanti
     ADMusica.tocchi(() => sfx("tap"))         un tocco leggero sui tasti che non hanno già un suono loro
   Il passo della musica segue l'orologio: più telefoni nella stessa stanza suonano insieme. */
(() => {
  const hz = m => 440 * Math.pow(2, (m - 69) / 12), AHEAD = .35, GIRO = 23040; // GIRO: multiplo di tutte le battute, tiene piccolo il numero del passo
  let ac = null, bus = null, cur = null, noiseBuf = null, lastFx = 0, chiusa = false;

  /* ---------- strumenti: niente bassi puri, sugli altoparlanti dei telefoni non si sentono ---------- */
  function osc(type, f, t, dur, g, o = {}){
    const os = ac.createOscillator(), gn = ac.createGain(), end = t + dur; let node = os; gn.gain.value = 0;
    os.type = type; os.frequency.setValueAtTime(f, t); if(o.to) os.frequency.exponentialRampToValueAtTime(o.to, end); if(o.det) os.detune.value = o.det;
    if(o.lp){ const fl = ac.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = o.lp; os.connect(fl); node = fl; }
    const at = o.at || .008;
    gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + at);
    if(o.hold) gn.gain.setValueAtTime(g, t + Math.max(at, dur * o.hold));
    gn.gain.exponentialRampToValueAtTime(.0001, end);
    node.connect(gn).connect(bus); os.start(t); os.stop(end + .03);
  }
  function fruscio(a){ if(!noiseBuf || noiseBuf.sampleRate !== a.sampleRate && !a.startRendering){ noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = noiseBuf.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } } // un secondo di fruscio per i piatti: si può preparare prima
  function hiss(t, dur, g, type, f, q){
    fruscio(ac);
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), gn = ac.createGain();
    gn.gain.value = 0; s.buffer = noiseBuf; fl.type = type; fl.frequency.value = f; fl.Q.value = q || .8;
    gn.gain.setValueAtTime(g, t); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(fl).connect(gn).connect(bus); s.start(t, Math.random() * .5, dur + .02);
  }
  const bass = (m, t, d, g = .1) => osc("triangle", hz(m), t, d, g, {lp:900});
  const pluck = (m, t, g = .05, d = .22) => osc("triangle", hz(m), t, d, g, {lp:2600});
  const marimba = (m, t, g = .06) => { osc("sine", hz(m), t, .3, g, {at:.004}); osc("sine", hz(m) * 4, t, .07, g * .3, {at:.003}); };
  const pad = (ms, t, d, g = .02, lp = 1300) => ms.forEach((m, i) => osc("triangle", hz(m), t, d, g, {lp, at:d * .18, hold:.6, det:i % 2 ? 5 : -5}));
  const stab = (ms, t, g = .025, d = .13) => ms.forEach(m => osc("sawtooth", hz(m), t, d, g, {lp:1700}));
  const hat = (t, g = .02) => hiss(t, .04, g, "highpass", 6500);
  const brush = (t, g = .025) => hiss(t, .09, g, "bandpass", 3600);
  const kick = (t, g = .14) => osc("sine", 170, t, .14, g, {to:55, at:.004});
  const snare = (t, g = .05) => { hiss(t, .11, g, "bandpass", 1900); osc("triangle", 210, t, .07, g * .8, {to:150}); };
  const snap = (t, g = .06) => hiss(t, .05, g, "bandpass", 2300, 3);
  /* da gran premio: archi serrati, ottoni che si gonfiano, tamburi grandi */
  const arco = (m, t, g = .02) => osc("sawtooth", hz(m), t, .12, g, {lp:2400, at:.006});
  const ottone = (ms, t, d, g = .022) => ms.forEach(m => [-6, 6].forEach(x => osc("sawtooth", hz(m), t, Math.max(.16, d * 1.02), g * .62, {lp:2100, at:.03, hold:.72, det:x})));
  const tamburo = (t, g = .12) => { osc("sine", 130, t, .32, g, {to:62, at:.004}); hiss(t, .09, g * .35, "bandpass", 700); };
  /* giro d'accordi e tema: [passo, nota, durata in passi, seconda voce] per ognuna delle 8 battute */
  const GPA = [[38,41,45],[34,38,41],[41,45,48],[36,40,43],[38,41,45],[34,38,41],[43,46,50],[45,49,52]];
  const GPT = [[[0,74,6,69],[6,77,4,74],[10,81,6,77]], [[0,82,8,77],[8,81,4,77],[12,77,4,74]], [[0,84,6,81],[6,81,4,77],[10,77,6,72]], [[0,79,10,76],[10,76,3,72],[13,77,3,74]],
    [[0,81,6,77],[6,86,4,81],[10,84,6,81]], [[0,86,8,82],[8,82,8,77]], [[0,82,6,79],[6,81,4,77],[10,79,6,74]], [[0,81,12,76],[12,85,4,81]]];
  const wood = (f, t, g = .05) => osc("sine", f, t, .06, g, {at:.002});

  /* ---------- i brani: s = secondi per passo, g = volume del brano, f(k, t) suona il passo k all'istante t ---------- */
  const at = (a, i) => a[i % a.length];
  const T = {
    /* home: accordi morbidi, solo se accesa nelle impostazioni */
    home:{s:.28, f(k, t){
      const ch = at([[60,64,67],[57,60,64],[53,57,60],[55,59,62]], k >> 3), i = k % 8;
      if(i === 0) osc("triangle", hz(ch[0] - 12), t, 2.2, .05, {lp:900, at:.04});
      osc("sine", hz(ch[[0,1,2,1,0,2,1,2][i]]) * (i % 4 === 3 ? 2 : 1), t, .5, .05, {at:.04}); }},
    /* Scarabocchi: allegro e leggero, da pastelli */
    scarabocchi:{s:.27, f(k, t){
      const ch = at([[53,57,60],[50,53,57],[46,50,53],[48,52,55]], k >> 3), i = k % 8, n = [0,2,1,2,0,2,1,3][i];
      if(i === 0 || i === 3 || i === 6) bass(ch[0] - 0, t, i ? .28 : .5, .075);
      pluck((n === 3 ? ch[0] + 12 : ch[n]) + 12, t, i % 2 ? .035 : .05);
      if(i % 2) hat(t); if((k >> 5) % 2 && i === 4) marimba(ch[2] + 24, t, .03); }},
    /* mentre si disegna o si indovina: poche note, si pensa in pace */
    disegno:{s:.3, f(k, t){
      const ch = at([[53,57,60],[58,62,65],[50,53,57],[48,55,58]], k >> 3), i = k % 8;
      if(i === 0) bass(ch[0], t, .9, .05);
      const m = at([[0,,2,,1,,,2],[0,,,1,,2,,]], k >> 3)[i]; if(m != null) marimba(ch[m] + 12, t, .035);
      if(i === 2 || i === 6) brush(t, .014); }},
    /* Scarabocchi di coppia: due voci che si rispondono */
    coppia:{s:.25, f(k, t){
      const ch = at([[48,52,55,59],[45,48,52,55],[50,53,57,60],[43,47,50,53]], k >> 3), i = k % 8, low = !((k >> 3) % 2);
      if(i === 0 || i === 5) bass(ch[0], t, .4, .07);
      const m = [0,2,3,,2,,1,][i]; if(m != null) low ? pluck(ch[m] + 12, t, .05) : marimba(ch[m] + 24, t, .045);
      if(i % 4 === 2) snap(t, .03); if(i % 2) hat(t, .012); }},
    /* Quizzami: sigla da quiz televisivo */
    quiz:{s:.16, g:1.4, f(k, t){
      const ch = at([[43,47,50],[45,48,52],[41,45,48],[43,47,50]], k >> 4), i = k % 16;
      const b = [0,,,0,7,,,,12,,,7,0,,5,7][i]; if(b != null) bass(ch[0] + b, t, .2, .085);
      if([3,6,10,13].includes(i)) stab(ch.map(m => m + 12), t, .02);
      if(i % 8 === 0) kick(t); if(i % 8 === 4) snap(t, .05); if(i % 2 === 0) hat(t, i % 4 === 2 ? .022 : .01);
      if((k >> 6) % 2 && [0,2,4,7].includes(i)) marimba(ch[[0,1,2,,2,,,0][i]] + 24, t, .035); }},
    /* Quizzami, tempo che scorre: suspense con le lancette, a ritmo fisso */
    quiz_tempo:{s:.25, g:1.3, f(k, t){
      const r = at([40,40,36,38], k >> 4), i = k % 16;
      if(i % 4 === 0) wood(i % 8 ? 900 : 1250, t, .04);
      if([0,3,8,11].includes(i)) bass(r + (i % 8 ? 0 : 0), t, .24, .075);
      const m = [,,12,,,15,,,,,19,,,15,,][i]; if(m != null) pluck(40 + m + 12, t, .032, .3); }},
    /* Stima: blues dondolante da pub, come una serata a freccette */
    stima:{s:.155, g:1.35, f(k, t){
      const bar = Math.floor(k / 12), r = at([43,43,48,43,50,48,43,50], bar), i = k % 12;
      if(i % 3 === 0) bass(r + [0,4,7,9][i / 3], t, .3, .09);
      if(i === 5 || i === 11) stab([r + 16, r + 19, r + 22], t, .019, .12);
      if([0,3,5,6,9,11].includes(i)) brush(t, i % 6 === 3 ? .035 : .018);
      if(bar % 4 === 3 && [0,2,3,5].includes(i)) pluck(at([67,70,71,74], [0,,1,2,,3][i]), t, .05); }},
    /* Stima mentre si pensa al numero: solo contrabbasso e spazzole */
    stima_pensa:{s:.2, g:1.35, f(k, t){
      const r = at([43,43,48,45], Math.floor(k / 12)), i = k % 12;
      if(i % 6 === 0) bass(r + (i ? 7 : 0), t, .5, .065);
      if(i === 5 || i === 11) brush(t, .016);
      if(i === 3 || i === 8) marimba(r + (i === 3 ? 28 : 31), t, .024); }},
    /* Stima, volano le freccette: attesa tesa, bassa per far sentire i colpi */
    stima_lancio:{s:.16, g:1.4, f(k, t){
      const i = k % 12; if(i % 3 === 0) osc("triangle", hz(38 + (i === 9 ? 1 : 0)), t, .14, .07, {lp:700});
      if(i % 3 === 2) hat(t, .012); if(i === 0) pad([50,56,59], t, 1.8, .009, 1100); }},
    /* GRAN PREMIO DI·VANO: una colonna sonora da gran premio scritta per noi, in re minore. Lo stesso tema passa in tutte le fasi:
       accennato ai box, pieno in gara (archi serrati, ottoni, tamburi), in maggiore sul podio */
    corse_box:{s:.125, g:1.9, f(k, t){
      const b = (k >> 4) % 8, i = k % 16, r = GPA[b][0], c = GPA[b];
      const l = [0,,,0,,,12,,0,,,7,,,10,][i]; if(l != null) bass(r + 12 + l, t, .16, .075);
      if(i === 0) pad([c[0] + 24, c[1] + 12, c[2] + 12], t, 1.9, .009, 1300);
      if(i % 8 === 0) kick(t, .1); if(i % 8 === 4) snap(t, .045); if(i % 2 === 0) hat(t, i % 4 === 2 ? .015 : .008);
      if((k >> 7) % 2) GPT[b].forEach(n => { if(n[0] === i) pluck(n[1], t, .038, .1 * n[2]); }); }},
    corse_via:{s:.125, g:1.3, f(k, t){ const i = k % 8; bass(38, t, .1, i % 2 ? .05 : .08); if(i % 4 === 0) kick(t, .13); hat(t, .008 + i * .002); }},
    /* presentazione della griglia: tamburi larghi e archi che salgono, sotto la voce */
    corse_griglia:{s:.125, g:1.7, f(k, t){
      const b = (k >> 4) % 8, i = k % 16, c = GPA[b];
      if([0,3,6,8].includes(i)) tamburo(t, i ? .09 : .15); if(b % 4 === 3 && i > 11) tamburo(t, .06 + (i - 12) * .02);
      if(i % 2 === 0) arco(c[[0,1,2,1][(i >> 1) % 4]] + 24, t, .017); if(i === 0) pad([c[0] + 12, c[1] + 12, c[2] + 12], t, 1.95, .012, 1100);
      if((k >> 7) % 2 && i % 8 === 0) ottone([c[2] + 12], t, .8, .012); }},
    /* prove e qualifica: solo contro il cronometro */
    corse_quali:{s:.1, g:2.5, f(k, t){
      const b = (k >> 5) % 8, i = k % 16, c = GPA[b];
      arco(c[[0,2,1,2,0,2,1,2][i % 8]] + 24 + (i > 11 ? 12 : 0), t, i % 4 ? .012 : .02);
      if(i % 4 === 0) kick(t, .1); if(i % 8 === 4) snap(t, .035); if(i % 4 === 2) hat(t, .016); if(i % 8 === 0) bass(c[0] + 12, t, .3, .07);
      if((k >> 7) % 2 && i === 0) pad([c[1] + 24, c[2] + 24], t, 1.5, .009, 1800); }},
    /* gara: 32 battute. Archi e tamburi, poi il tema degli ottoni, poi il tema con la seconda voce, poi respiro e rincorsa */
    corse:{s:.1, g:2.6, f(k, t){
      const bar = (k >> 4) % 32, parte = bar >> 3, b = bar % 8, i = k % 16, c = GPA[b], q = parte === 3;
      if(!q || b > 3) arco(c[[0,0,2,0,1,0,2,1,0,0,2,0,1,2,1,0][i]] + 24, t, i % 4 ? .013 : .022);
      if(!q){ if(i % 2 === 0) bass(c[0] + 12 + (i % 8 === 6 ? 12 : 0), t, .15, i % 4 ? .045 : .07);
        if(i % 4 === 0) kick(t, .13); if(i === 4 || i === 12) snare(t, .05); if(i % 4 === 2) hat(t, .017); else if(i % 2) hat(t, .006);
        if(i === 0 && b % 2 === 0 || (b % 4 === 3 && i > 12)) tamburo(t, .1); }
      else { if(i === 0) pad([c[0] + 24, c[1] + 24, c[2] + 24], t, 1.55, .014, 1500); if(i % 8 === 0) tamburo(t, .11); if(b > 3 && i % (b > 5 ? 1 : 2) === 0) snare(t, .012 + (b - 4) * .008 + i * .0008); }
      if(parte === 1 || parte === 2) GPT[b].forEach(n => { if(n[0] === i) ottone(parte === 2 ? [n[1], n[3]] : [n[1]], t, n[2] * .1, parte === 2 ? .02 : .024); });
      if(parte === 0 && (i === 0 || i === 6 || i === 12)) stab([c[0] + 24, c[1] + 24, c[2] + 24], t, .014, .16); }},
    /* podio: il tema in re maggiore */
    corse_podio:{s:.125, g:2, f(k, t){
      const b = (k >> 4) % 8, i = k % 16, M = {65:66, 77:78, 60:61, 72:73, 84:85, 70:71, 82:83}, c = [[38,42,45],[43,47,50],[38,42,45],[45,49,52],[38,42,45],[43,47,50],[40,43,47],[45,49,52]][b];
      if(i % 4 === 0) kick(t, .12); if(i === 4 || i === 12) snare(t, .045); if(i % 4 === 2) hat(t, .016);
      if(i % 2 === 0) bass(c[0] + (i % 8 === 6 ? 12 : 0), t, .2, .06); if(i === 0) pad(c.map(m => m + 24), t, 1.9, .012, 1700);
      arco(c[[0,1,2,1][i % 4]] + 24, t, .01); GPT[b].forEach(n => { if(n[0] === i) ottone([M[n[1]] || n[1]], t, n[2] * .125, .02); }); }},
    /* Senza dire: funk giocoso */
    senzadire:{s:.14, g:1.35, f(k, t){
      const r = at([38,38,43,45], k >> 4), i = k % 16;
      const b = [0,,,12,,,0,,7,,10,,,0,,12][i]; if(b != null) bass(r + b, t, .15, .09);
      if([2,5,7,11,14].includes(i)) stab([r + 27, r + 31, r + 34], t, .016, .07);
      if(i === 0 || i === 8 || i === 10) kick(t, .12); if(i === 4 || i === 12) snare(t, .04); if(i % 2 === 0) hat(t, .014);
      if((k >> 6) % 2 && [0,3,6].includes(i)) marimba(r + [36,,,39,,,41][i], t, .035); }},
    /* Senza dire durante il turno: stesso ritmo ma più asciutto, le voci restano davanti */
    senzadire_turno:{s:.14, g:1.9, f(k, t){
      const r = at([38,38,43,45], k >> 4), i = k % 16;
      const b = [0,,,12,,,0,,7,,,,,,,12][i]; if(b != null) bass(r + b, t, .13, .06);
      if(i === 4 || i === 12) snap(t, .035); if(i % 4 === 2) hat(t, .012); }},
    /* Termometro: giro allegro Do Sol La- Fa */
    termometro:{s:.23, f(k, t){
      const ch = at([[48,52,55],[43,47,50],[45,48,52],[41,45,48]], k >> 3), i = k % 8;
      if(i === 0 || i === 4) bass(ch[0], t, .32, .08);
      if(i === 2 || i === 6) snap(t, .035); if(i % 2) hat(t, .012);
      if(i !== 3) pluck(ch[[0,1,2,1,2,0,1,2][i]] + 24, t, i % 2 ? .03 : .045); }},
    /* Termometro Hot: bossa lenta e calda */
    termometro_hot:{s:.21, g:1.2, f(k, t){
      const ch = at([[45,48,52,55,59],[50,53,57,60,64],[43,47,53,57,59],[40,44,50,52,56]], k >> 4), i = k % 16;
      if([0,6,8,14].includes(i)) bass(ch[0] + (i === 6 || i === 8 ? 7 : 0), t, .36, .08);
      if([0,3,6,10,13].includes(i)) ch.slice(1).forEach(m => osc("triangle", hz(m + 12), t, .26, .012, {lp:1500}));
      if([0,3,6,10,12].includes(i)) wood(1700, t, .016); if(i % 2 === 0) brush(t, .01);
      if((k >> 5) % 2 && [2,5,9].includes(i)) osc("sine", hz(ch[at([4,3,2], i >> 2)] + 12), t, .6, .03, {at:.05}); }},
    /* Porcellino: lounge; il passo si accorcia giro dopo giro (lo decide il gioco con «passo») */
    porcellino:{s:.39, g:0.75, f(k, t, s){
      const ch = at([[45,48,52,55],[41,45,48,52],[43,47,50,53],[40,44,47,50]], k >> 3), i = k % 8;
      if(i === 0) pad(ch.map(m => m + 12), t, s * 6.5, .018);
      if(i === 0 || i === 5) bass(ch[0], t, .5, .085);
      if(i === 3 || i === 7) pluck(ch[(i + (k >> 3)) % 4] + 24, t, .035, .35);
      if(i % 2) brush(t, .02); if(i === 4) snap(t, .03); }},
    /* L'Intruso: giallo da salotto, basso cromatico e pizzicati */
    intruso:{s:.27, g:1.3, f(k, t){
      const bar = (k >> 3) % 4, i = k % 8, tr = [0,0,-2,-1][bar], b = [45,,48,,50,,51,50][i];
      if(b != null) bass(b + tr, t, .26, .085); if(i % 2) snap(t, .04);
      const m = [[69,72,76],[67,72,75],[65,69,74],[64,68,74]][bar]; if(i === 3 || i === 6 || (i === 7 && bar === 3)) pluck(m[k % 3], t, .045, .2); }},
    /* L'Intruso, si vota e si scopre: sospetto */
    intruso_voto:{s:.3, g:1.3, f(k, t){
      const i = k % 8, r = at([45,45,44,41], k >> 3); if(i === 0 || i === 1) bass(r, t, .24, i ? .05 : .08);
      if(i === 4) wood(700, t, .04); if(i === 0) pad([r + 12, r + 15, r + 18], t, 2.2, .01, 1100); }},
    /* Disegno a catena: saltellante, le note passano di mano in mano */
    catena:{s:.24, g:1.25, f(k, t){
      const ch = at([[48,52,55,60],[45,48,52,57],[50,53,57,62],[43,47,50,55]], k >> 3), i = k % 8;
      if(i === 0 || i === 3 || i === 6) bass(ch[0], t, .26, i ? .06 : .085);
      const m = at([[0,1,2,3,,2,1,],[3,2,1,0,,1,2,]], k >> 3)[i]; if(m != null) (i < 4 ? marimba : pluck)(ch[m] + 24, t, .042);
      if(i === 4) snap(t, .045); if(i % 2) hat(t, .013); if((k >> 5) % 2 && i === 7) wood(1250, t, .03); }},
    /* Fronte: gioco da villaggio turistico, saltellante e allegro */
    fronte:{s:.19, g:1.3, f(k, t){
      const ch = at([[48,52,55],[53,57,60],[50,53,57],[43,47,50]], k >> 3), i = k % 8;
      if(i === 0 || i === 4) bass(ch[0] + (i ? 7 : 0), t, .24, .08);
      if(i % 4 === 2) stab(ch.map(m => m + 12), t, .018, .09);
      if(i === 4) snap(t, .045); if(i % 2) hat(t, .013);
      const m = [2,,1,2,,0,1,][(i + (k >> 5) % 2) % 8]; if(m != null && (k >> 4) % 2) marimba(ch[m] + 24, t, .04); }},
    /* Fronte durante il turno: ritmo asciutto, le voci degli amici restano davanti */
    fronte_turno:{s:.17, g:1.3, f(k, t){
      const r = at([48,48,53,50], k >> 4), i = k % 16;
      if([0,6,8,14].includes(i)) bass(r + (i === 6 || i === 14 ? 7 : 0), t, .16, .06);
      if(i % 8 === 4) snap(t, .04); if(i % 4 === 2) hat(t, .014); if(i === 10 || i === 13) wood(i === 10 ? 1100 : 1400, t, .022); }},
    /* Miccia a bomba spenta (stanza, regole, classifica): passo felpato. A bomba accesa resta la base tesa del gioco */
    miccia_attesa:{s:.19, g:1.5, f(k, t){
      const r = at([45,45,41,40], k >> 4), i = k % 16;
      const b = [0,,,7,,,12,,10,,,7,,,3,][i]; if(b != null) bass(r + b, t, .2, .08);
      if(i === 4 || i === 12) snap(t, .06); if(i % 4 === 2) hat(t, .012);
      if((k >> 4) % 2 && [0,3,6].includes(i)) pluck(r + [24,,,27,,,31][i], t, .04, .3); }}
  };

  /* ---------- motore: prenota le note in anticipo, così le animazioni pesanti non la fanno inciampare ---------- */
  function fadeOut(m, s = .3){
    setTimeout(() => clearInterval(m.timer), s * 1000);   // mentre sfuma continua a suonare
    try{ const n = m.ac.currentTime, g = m.g.gain; g.cancelScheduledValues(n); g.setValueAtTime(Math.max(g.value, .0001), n); g.linearRampToValueAtTime(0, n + s); }catch(e){}
    setTimeout(() => { try{ if(m.nodo) m.nodo.stop(); m.g.disconnect(); m.d.disconnect(); }catch(e){} }, s * 1000 + 400);
  }
  /* nastri: un brano registrato prima, tutto intero, e poi fatto girare. Dal vivo sono circa 90 oggetti audio creati ogni secondo, tutti da ripulire: durante la gara sulla TV di Samu potevano costare fotogrammi (26/12).
     Si registra una battuta per volta e le code dell'ultima finiscono sulla prima, così il giro non si sente. Mono e a 32 kHz per non occupare memoria. Finché un nastro non è pronto il brano suona dal vivo come sempre */
  const NASTRI = {}, GIRI = {corse:512, corse_quali:256}, HZ = 32000, CODA = 2, OFF = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  let registra = null; // quello in lavorazione
  const chiave = (n, passo) => n + "|" + (passo || T[n].s);
  /* lista: [[brano, passo], …]; libero() falso = ci si ferma e si riprende alla prossima chiamata; svelto() = senza pause tra una battuta e l'altra */
  function nastri(lista, a, libero, svelto){
    if(!OFF || registra) return; const q = lista.find(x => GIRI[x[0]] && !NASTRI[chiave(x[0], x[1])]); if(!q || !libero()) return;
    const s = q[1] || T[q[0]].s, K = GIRI[q[0]], n = registra = nastri[chiave(...q)] = nastri[chiave(...q)] || {k:0, tot:K, giu:new Float32Array(Math.round(K * s * HZ))};
    const male = () => { NASTRI[chiave(...q)] = {no:true}; delete nastri[chiave(...q)]; registra = null; };
    (function battuta(){
      if(!libero()){ registra = null; return; }
      try{
        const o = new OFF(1, Math.ceil((16 * s + CODA) * HZ), HZ), da = Math.round(n.k * s * HZ), ac0 = ac, bus0 = bus; ac = o; bus = o.destination;
        try{ for(let i = 0; i < 16; i++) T[q[0]].f(n.k + i, i * s, s); }finally{ ac = ac0; bus = bus0; }
        o.oncomplete = e => { try{
          const d = e.renderedBuffer.getChannelData(0), g = n.giu, L = g.length; for(let i = 0, j = da % L; i < d.length; i++){ g[j] += d[i]; if(++j === L) j = 0; }
          n.k += 16; if(n.k < K){ setTimeout(battuta, svelto() ? 0 : 60); return; }
          const b = a.createBuffer(1, L, HZ); b.getChannelData(0).set(g); NASTRI[chiave(...q)] = {b}; delete nastri[chiave(...q)]; registra = null;
        }catch(x){ male(); } };
        const p = o.startRendering(); if(p && p.catch) p.catch(male);
      }catch(x){ male(); }
    })();
  }
  /* quanto manca, da 1 a 0 */
  function nastriResta(lista){ if(!OFF) return 0; let r = 0; lista.forEach(x => { const k = chiave(x[0], x[1]); if(!NASTRI[k]) r += nastri[k] ? 1 - nastri[k].k / nastri[k].tot : 1; }); return lista.length ? r / lista.length : 0; }
  function pump(m = cur){
    if(!m || m.nodo || m.ac.state !== "running") return;
    ac = m.ac; bus = m.g; const now = ac.currentTime;
    if(m.next == null || m.next < now - .05){ const L = m.attesa, w = Date.now() / 1000 + L, k = Math.ceil(w / m.s); m.attesa = .08; m.k = k; m.next = now + L + (k * m.s - w); }
    while(m.next < now + AHEAD){ try{ T[m.name].f(m.k % GIRO, Math.max(m.next, now), m.s); }catch(e){} m.k++; m.next += m.s; }
  }
  function sync(name, o = {}){
    if(!name || !T[name] || chiusa){ if(cur){ fadeOut(cur); cur = null; } return; }
    let a; try{ a = o.ac(); }catch(e){ return; }
    const s = o.passo || T[name].s, v = Math.max(.0001, (o.vol == null ? .7 : o.vol) * (T[name].g || 1));
    if(cur && cur.name === name && cur.s === s && cur.ac === a){ if(Math.abs(cur.v - v) > .01){ cur.v = v; cur.g.gain.setTargetAtTime(v, a.currentTime, .1); } return; }
    const prima = !!cur; if(cur) fadeOut(cur, 1.1); // cambio di base = dissolvenza: il vecchio scende mentre il nuovo sale
    const g = a.createGain(), d = a.createGain();
    const n0 = a.currentTime + (prima ? .25 : 0); g.gain.value = 0; g.gain.setValueAtTime(0, n0); g.gain.linearRampToValueAtTime(v, n0 + .8); g.connect(d).connect(a.destination);
    const na = NASTRI[chiave(name, s)];
    if(na && na.b){ const nodo = a.createBufferSource(); nodo.buffer = na.b; nodo.loop = true; nodo.connect(g); nodo.start(n0, (Date.now() / 1000) % na.b.duration); cur = {name, s, v, ac:a, g, d, nodo}; return; }
    cur = {name, s, v, ac:a, g, d, next:null, k:0, attesa:prima ? .3 : .08}; const m = cur; m.timer = setInterval(() => pump(m), 80); pump(m);
  }
  /* la base si abbassa sotto i suoni importanti e poi risale */
  function duck(sec){ if(!cur) return; const n = cur.ac.currentTime, g = cur.d.gain; if((cur.du || 0) > n + sec) return; cur.du = n + sec; g.cancelScheduledValues(n); g.setTargetAtTime(.25, n, .06); g.setTargetAtTime(1, n + sec, .35); }
  const DUCK = {drumroll:2.6, fanfare:1.8, sad:2.2, gong:1.4, whistle:.9, timeUp:1, reveal:1, zero:1, attn:.6, hurry:.6, sprint:.7, boom:2.4};
  function segna(n, v){ lastFx = performance.now(); if(DUCK[n]) duck(n === "drumroll" && v ? v : DUCK[n]); }

  /* si cambia pagina: la base sfuma e non riparte finché la pagina non torna in primo piano */
  function chiudi(sec = .4){ chiusa = true; if(cur){ fadeOut(cur, sec); cur = null; } }
  window.addEventListener("pageshow", e => { if(e.persisted) chiusa = false; });
  /* iPhone: l'audio si sblocca solo quando il dito si alza (non quando si appoggia) e può fermarsi da solo dopo una chiamata
     o un cambio di app: a ogni tocco, se deve suonare ed è fermo, riparte */
  function sblocca(get){ ["touchend","pointerup","click","keydown"].forEach(ev => document.addEventListener(ev, () => { try{ const a = get(); if(a && a.state !== "running") a.resume().then(() => pump()).catch(() => {}); }catch(e){} }, {capture:true, passive:true})); }
  /* un effetto suona subito o niente: con l'audio ancora fermo i suoni si accumulavano e partivano tutti insieme al primo tocco */
  function subito(a, play){ if(a.state === "running"){ play(); return; } const t0 = performance.now(); a.resume().then(() => { if(performance.now() - t0 < 400){ try{ play(); }catch(e){} } }).catch(() => {}); }

  /* ---------- effetti comuni: si aggiungono solo quelli che il gioco non ha già ---------- */
  function suoni(FX, tone, noise){
    const X = {
      tap(){ tone(1400, 0, .035, {type:"sine", gain:.05}); },
      page(){ noise(0, .2, {from:900, to:2800, gain:.07}); tone(700, .08, .09, {type:"sine", gain:.05}); },              // cambia la scena delle regole
      land(){ noise(0, .12, {from:1100, to:400, gain:.14}); tone(330, 0, .16, {type:"triangle", gain:.12, to:200}); },     // una carta o un riquadro si posa
      fall(){ tone(1100, 0, .42, {type:"sine", gain:.06, to:380}); },                                                       // cade dall'alto
      shrink(){ noise(0, .55, {from:2400, to:500, gain:.06}); tone(760, 0, .5, {type:"sine", gain:.05, to:380}); },         // il primo piano torna al suo posto
      word(){ tone(520, 0, .06, {type:"triangle", gain:.08}); },                                                            // una parola alla volta
      count(){ tone(1050, 0, .04, {type:"triangle", gain:.07}); },                                                          // i punti salgono
      spin(){ [0,.13,.27,.43,.62,.86].forEach((t, i) => noise(t, .12, {from:900 + i * 120, to:2600, gain:.1 - i * .009})); }, // la carta gira e rallenta
      shimmer(){ [1568,2093,1760,2349,2637,2093,3136].forEach((f, i) => tone(f, i * .11, .35, {type:"sine", gain:.035})); },  // scintille dorate
      foot(){ tone(587, 0, .1, {type:"sine", gain:.07}); tone(784, .08, .16, {type:"sine", gain:.07}); },                   // compaiono i tasti finali
      turn(){ tone(523, 0, .12, {type:"triangle", gain:.1}); tone(784, .11, .24, {type:"triangle", gain:.1}); },            // tocca a…
      timeUp(){ tone(392, 0, .5, {type:"triangle", gain:.12}); tone(294, .16, .7, {type:"triangle", gain:.12}); }
    };
    for(const k in X) if(!FX[k]) FX[k] = X[k];
    return FX;
  }
  function tocchi(play){
    document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("button"); if(!b || b.disabled) return; const t0 = performance.now(); setTimeout(() => { if(lastFx < t0 - 60) play(); }, 0); }, true);
  }
  document.addEventListener("visibilitychange", () => { if(document.visibilityState === "hidden") sync(null); });
  window.addEventListener("pagehide", () => { if(cur) fadeOut(cur, .02); cur = null; });
  window.ADMusica = {fruscio, sync, chiudi, sblocca, subito, segna, suoni, tocchi, duck, nastri, nastriResta, get dalNastro(){ return !!(cur && cur.nodo); }, brani:T, get on(){ return !!cur; }, get brano(){ return cur && cur.name; },
    /* solo per le prove: suona un brano dentro un contesto dato */
    _prova(name, a, dst, da, a_){ ac = a; bus = dst; const s = T[name].s; for(let k = 0; k * s < a_ - da; k++) T[name].f(k, da + k * s, s); }};
})();
