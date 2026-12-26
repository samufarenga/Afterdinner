/* GP DI·VANO: la qualifica a tempo con partenza dai box (Samu, 26/12). Si parte tutti dentro il box, si esce col GAS quando si vuole, si può rientrare (tasto RIENTRA) e uscire di nuovo.
   Il giro che comincia dal box è di lancio: non conta. Poi ogni giro è cronometrato. Finito il tempo si completa il giro già cominciato.
   Il box è uguale su tutte le piste: il rettilineo del traguardo è sempre in basso, a y 825, e sul lato interno restano liberi i 50 px tra l'asfalto e la strada accanto.
   Si disegna una volta sola sul fondo prima del via: in pista costa soltanto un pezzetto di tetto rimesso sopra l'auto che ci passa sotto. Le auto ai box non si calcolano e non si disegnano.
   p.bx: 0 in pista, 1 dentro il box, 2 sta uscendo, 3 sta entrando. In entrata e in uscita l'auto va da sola e segue la strada: u = punti di R prima del traguardo (negativi), lato = scarto dal centro.
   Usa le variabili di tv.html. Solo sintassi vecchia (browser delle TV). */
var qmin = 3; // minuti di qualifica, da 1 a 5: li sceglie chi ospita
var QUALI = (function(){
  var CORSIA = -74, PISTA = -26, E0 = -52, E1 = -40, U0 = -15.5, U1 = -3.5, X0 = 0; // corsia dei box; imbocco da E0 a E1; uscita da U0 a U1
  var TX = -396, TW = 236, TY = 730, TH = 42, FERMO = -28.5, OLTRE = 60, giroB = 25; // tetto; dove ci si ferma; secondi al massimo dopo la fine; giroB: quanto dura un giro dei bot
  function liscio(k){ k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  function durata(){ return qmin * 60; }
  function latoEnt(u){ return PISTA + (CORSIA - PISTA) * liscio((u - E0) / (E1 - E0)); }
  function latoUsc(u){ return CORSIA + (PISTA - CORSIA) * liscio((u - U0) / (U1 - U0)); }
  function posa(p, u, l){ var i = Math.floor(u), f = u - i, a = R[mod(i, N)], b = R[mod(i + 1, N)], h = a.a + giro(b.a - a.a) * f; p.x = a.x + (b.x - a.x) * f - Math.sin(h) * l; p.y = a.y + (b.y - a.y) * f + Math.cos(h) * l; }

  /* ---------- disegno, prima del via ---------- */
  function T(n, d){ return giorno ? d : n; }
  function luce(c, p){ var i = p.bp; if(!(i >= 0)) return; var x = X0 + TX + 78 + (i % 6) * 25, y = TY + (i < 6 ? 14 : 29), on = p.bx === 1; c.fillStyle = "#0a0d22"; c.fillRect(x - 1.5, y - 1.5, 22, 12); c.fillStyle = COL[p.c]; c.globalAlpha = on ? 1 : .16; c.fillRect(x, y, 19, 9); if(on){ c.globalAlpha = .55; c.fillStyle = "#fff"; c.fillRect(x + 1.5, y + 1, 16, 2.4); } c.globalAlpha = 1; }
  function scala(){ fx.setTransform(fondo.width / W, 0, 0, fondo.width / W, 0, 0); fx.globalAlpha = 1; }
  function cambiaLuce(p){ scala(); luce(fx, p); pulita = ""; sporchi.push([X0 + TX + 75 + (p.bp % 6) * 25, TY + (p.bp < 6 ? 11 : 26), 25, 15]); }
  function forma(c, m){ var i, u; c.beginPath();
    for(i = 0; i <= 40; i++){ u = E0 + (E1 - E0) * i / 40; c.lineTo(X0 + u * 10, 825 + latoEnt(u) - m); } for(i = 0; i <= 40; i++){ u = U0 + (U1 - U0) * i / 40; c.lineTo(X0 + u * 10, 825 + latoUsc(u) - m); }
    for(i = 40; i >= 0; i--){ u = U0 + (U1 - U0) * i / 40; c.lineTo(X0 + u * 10 - 6, 825 + latoUsc(u) + m); } for(i = 40; i >= 0; i--){ u = E0 + (E1 - E0) * i / 40; c.lineTo(X0 + u * 10 + 6, 825 + latoEnt(u) + m); } c.closePath(); }
  function disegnaBox(){
    var c = fx, g, i, x; X0 = R[0].x; scala(); c.save(); c.lineJoin = "round"; c.lineCap = "round"; x = X0 + TX;
    c.beginPath(); c.rect(X0 - 560, 700, 560, 77); c.save(); c.clip(); c.translate(0, 4); forma(c, 20); c.fillStyle = "rgba(2,3,16,.4)"; c.fill(); c.translate(0, -4); forma(c, 19); c.fillStyle = "#f3f5ff"; c.fill(); forma(c, 17.4); c.fillStyle = T("#262b4d", "#565e80"); c.fill(); c.restore();
    c.fillStyle = "rgba(2,3,16,.5)"; c.fillRect(X0 - 404, 770, 262, 6); g = c.createLinearGradient(0, 769, 0, 774); g.addColorStop(0, T("#dfe6ff", "#fff")); g.addColorStop(1, T("#5d6cc6", "#8ea6da")); c.fillStyle = g; c.fillRect(X0 - 404, 769, 262, 4); // muretto verso la pista
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.6; c.setLineDash([9, 9]); c.beginPath(); c.moveTo(X0 - 410, 751); c.lineTo(X0 - 120, 751); c.stroke(); c.setLineDash([]);
    // il tetto, in metallo scuro
    c.fillStyle = "rgba(1,2,12,.5)"; c.fillRect(x + 4, TY + 6, TW, TH);
    g = c.createLinearGradient(0, TY, 0, TY + TH); [[0, "#f4f7ff"], [.07, "#8f9cc8"], [.12, "#3d4778"], [.5, "#232a52"], [.9, "#171c3c"], [.94, "#5d6aa6"], [1, "#0c1029"]].forEach(function(q){ g.addColorStop(q[0], q[1]); }); c.fillStyle = g; c.fillRect(x, TY, TW, TH);
    c.strokeStyle = "rgba(255,255,255,.05)"; c.lineWidth = 1; for(i = 8; i < TW; i += 8){ c.beginPath(); c.moveTo(x + i, TY + 4); c.lineTo(x + i, TY + TH - 4); c.stroke(); }
    [[0, 0], [TW - 7, 1]].forEach(function(q){ g = c.createLinearGradient(x + q[0], 0, x + q[0] + 7, 0); g.addColorStop(q[1], "#ffa41b"); g.addColorStop(1 - q[1], "#7a3a06"); c.fillStyle = g; c.fillRect(x + q[0], TY + 3, 7, TH - 6); });
    c.font = '700 25px "Saira Semi Condensed",Fredoka,sans-serif'; c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.fillText("BOX", x + 15, TY + TH / 2 + 2, 56);
    c.restore(); inGara().forEach(function(p){ luce(c, p); }); pulita = ""; rifai = true;
  }
  /* il tetto torna sopra chi ci passa sotto */
  function copri(){ for(var i = 0; i < P.length; i++){ var p = P[i]; if(p.wait || !(p.bx > 1)) continue; var a = Math.max(X0 + TX, p.x - 30), b = Math.min(X0 + TX + TW, p.x + 30); if(b > a) ax.drawImage(fondo, a * ks, TY * ks, (b - a) * ks, TH * ks, a, TY, b - a, TH); } }

  /* ---------- entrare e uscire ---------- */
  function dentro(p, subito){ p.bx = 1; p.vx = p.vy = p.scia = p.kmh = 0; p.contro = 0; p.vuole = false; p.tolto = !!subito; p.prog = -N - 3; posa(p, FERMO, CORSIA); p.a = p.a0 = 0; if(!subito){ cambiaLuce(p); avviso = 2; } }
  function esce(p){ p.bx = 2; p.u = FERMO; p.vv = 40; cambiaLuce(p); avviso = 2; }
  function guida(p, dt){
    var ox = p.x, oy = p.y, lim; p.a0 = p.a; p.scia = 0;
    if(p.bx === 2){ p.vv = Math.min(p.vv + 190 * dt, 230); p.u += p.vv * dt / 10; posa(p, p.u, latoUsc(p.u)); }
    else { lim = p.u < E0 ? Math.sqrt(190 * 190 + 9000 * (E0 - p.u)) : p.u < -42 ? 190 : Math.max(45, (FERMO + 2 - p.u) * 14); // frena sulla strada, poi sotto il tetto
      p.vv += (Math.min(p.vv, lim) - p.vv) * Math.min(1, 9 * dt); if(p.vv < lim) p.vv = Math.min(lim, p.vv + 200 * dt); p.u += p.vv * dt / 10; posa(p, p.u, p.u < E0 ? p.l0 + (PISTA - p.l0) * liscio((p.u - p.u0) / (E0 - p.u0)) : latoEnt(p.u)); if(p.u >= FERMO - 1){ dentro(p); return; } }
    p.vx = (p.x - ox) / dt; p.vy = (p.y - oy) / dt; p.a += giro(Math.atan2(p.vy, p.vx) - p.a) * Math.min(1, 14 * dt); // il muso segue la strada senza scatti
    if(p.bx === 2 && p.u >= U1){ p.bx = 0; p.prog = Math.round(p.u) - N; p.giri = 0; p.lanciato = false; p.auto = false; p.dist = 26; avviso = 2; }
  }
  /* chi ha chiesto di rientrare: l'auto prende la strada dei box solo se c'è lo spazio per farlo senza tagliare, altrimenti al giro dopo */
  function imbocca(p){
    var u = mod(Math.round(p.prog), N) - N, l, v; if(u < -82 || u > E0 - 4) return; v = Math.hypot(p.vx, p.vy); if(v < 60 || Math.cos(p.a - R[mod(u, N)].a) < .9) return;
    l = lato(p, R[mod(u, N)]); if((E0 - u) * 10 < Math.abs(l - PISTA) * 2.4) return; p.bx = 3; p.u = p.u0 = u + ((p.x - R[mod(u, N)].x) * Math.cos(R[mod(u, N)].a) + (p.y - R[mod(u, N)].y) * Math.sin(R[mod(u, N)].a)) / 10; p.l0 = l; p.vv = v; p.botta = 0; avviso = 2;
  }
  /* il box è solido per chi corre, da tutte e due le parti */
  function muretto(p){ var x = p.x - X0; if(x < -540 || x > -20) return; if(p.y > 751 && p.y < 783){ p.y = 783; if(p.vy < 0) p.vy *= -.3; } else if(p.y <= 751 && p.y > 717){ p.y = 717; if(p.vy > 0) p.vy *= -.3; } }

  /* ---------- i bot (Samu, 26/12: «anche i bot devono fare strategia nell'uscire») ----------
     Niente orari fissati prima: ai box ogni bot guarda la pista due volte al secondo e decide. p.qs è il suo piano:
     t = come esce: "presto" (subito, per mettere al sicuro un tempo), "scia" (aspetta che esca qualcuno, anche una persona, e gli si mette dietro), "libera" (aspetta un buco nel traffico);
     u = entro quando uscire; l = giri buoni che vuole fare; m = margine sul tempo che resta (i principianti a volte lo sbagliano e la bandiera li ferma).
     Chi è primo resta ai box e torna fuori solo se lo battono; gli altri tengono l'ultimo tentativo per la fine. Sapersi mettere in scia e leggere il traffico cresce con la bravura (p.qa) */
  function lancio(){ return giroB * 1.2 + 3; }
  function primo(p){ for(var i = 0; i < P.length; i++) if(P[i] !== p && !P[i].wait && P[i].best && P[i].best < p.best) return false; return true; }
  function vantaggio(p){ var m = 9, i; for(i = 0; i < P.length; i++) if(P[i] !== p && !P[i].wait && P[i].best) m = Math.min(m, P[i].best - p.best); return m; }
  function tipo(p){ var r = Math.random(); return !p.qa ? "presto" : scia && r < .55 ? "scia" : "libera"; }
  function piano0(){
    var B = inGara().filter(function(p){ return p.bot; }).sort(function(a, b){ return b.rango - a.rango; }), T = durata(), t = 1.2, i, a, s, r, lim; if(!B.length) return;
    giroB = 0; a = B[B.length - 1]; for(i = 0; i < N; i++) giroB += 10 / Math.min(VMAX, a.L[i].v * a.skill); giroB *= 1.1; lim = Math.max(3, T - 3.2 * giroB);
    for(i = 0; i < B.length; i++){ a = B[i]; a.qa = Math.random() < (bravi - 1) / 9; r = Math.random();
      s = a.qs = {t:!i || r < .3 ? "presto" : tipo(a), u:0, l:r < .5 ? 1 : 2, m:a.qa ? Math.random() * 2 : Math.random() * 12 - 5, k:i * .04, n:0, g:0, b:0, era:false, fuori:false};
      if(s.t === "presto"){ s.u = t; t += 2 + Math.random() * 3; } else s.u = giroB * (B.length - i < 3 ? 1 + Math.random() * .4 : .4 + Math.random() * .7); // i più bravi per ultimi
      s.u = Math.min(s.u, lim); }
  }
  /* passerebbe qualcuno proprio mentre si esce, o si finirebbe addosso a chi è appena passato? */
  function libera(){ for(var i = 0, z, u; i < P.length; i++){ z = P[i]; if(z.wait || !z.bx && z.fin) continue; if(z.bx === 2) return false; if(z.bx) continue; u = mod(z.prog + N / 2, N) - N / 2; if(u > -70 && u < 28) return false; } return true; }
  function parte(p, z){ var c = p.coppia; if(c && c.coppia === p) c.coppia = null; p.coppia = null; p.lepre = true; p.qf = 0; if(z){ z.qf = 1; if(z.bot && !z.coppia){ p.coppia = z; z.coppia = p; z.lepre = true; p.lepre = false; p.qs.l = z.qs.l = 2; } } p.qs.fuori = true; p.qs.g = 0; esce(p); }
  function aiBox(p){
    var s = p.qs, T = durata(), ult, i, z, u; if(!s || tempo < s.k) return; s.k = tempo + .45; ult = T - lancio() - s.m;
    if(s.fuori){ // appena rientrato: c'è tempo per un altro tentativo intero, o si tiene l'ultimo per la fine?
      s.fuori = false; s.n++; s.era = primo(p); s.t = tipo(p); s.l = Math.random() < .6 ? 1 : 2;
      s.u = !s.era && ult - tempo > lancio() + 3.1 * giroB + 8 ? tempo + 3 + Math.random() * 9 : Math.max(tempo + 2, ult - Math.random() * .8 * giroB); return; }
    if(p.best){ if(tempo > ult + 1) return; // non farebbe in tempo a cominciare un giro buono
      if(primo(p)){ s.era = true; if(tempo < ult - .5 || vantaggio(p) > .25) return; } // il primo aspetta; alla fine esce solo se il vantaggio è poco
      else if(s.era){ s.era = false; s.u = tempo + .8 + Math.random(); s.t = "presto"; return; } } // l'hanno battuto: risponde
    if(s.t === "scia" && tempo > s.u - giroB * 1.3) for(i = 0; i < P.length; i++){ z = P[i]; if(z === p || z.wait || z.fin || z.qf || z.bot && z.rango > p.rango + 4) continue; // meglio qualcuno che va forte: uno molto più lento non serve
      u = z.bx === 2 ? z.u : !z.bx && z.prog < 0 ? z.prog + N : -99; if(u > -14 && u < 14){ parte(p, z); return; } }
    if(tempo < s.u) return;
    if(s.t === "presto" || tempo > (p.best ? ult - .5 : Math.min(s.u + giroB * .6, ult)) || libera()) parte(p);
  }
  /* ha appena finito un giro buono: ne fa un altro o rientra? */
  function finitoGiro(p){
    var s = p.qs, meglio = p.best !== s.b, c = p.coppia; s.g = p.giri; s.b = p.best; if(p.vuole || durata() - tempo < giroB + 5 + lancio()) return; // a rientrare non farebbe in tempo a riuscire: resta fuori e riprova
    if(!meglio && p.giri < 3) return; // giro venuto male: riprova subito
    if(p.giri >= s.l || primo(p) && !c) p.vuole = true;
  }
  function pensa(p){
    var c, d, i, z, k, T = durata(), prima; p.fq = 1; if(!p.qa) return; c = p.coppia;
    if(c && (c.wait || c.fin || c.bx || P.indexOf(c) < 0)) c = null;
    if(p.prog < 0){ // giro di lancio: ci si aspetta, ma solo se si fa in tempo a cominciare il giro buono
      if(T - tempo < giroB * 1.25 * (-p.prog / N) + 3) return; prima = p.lepre && !!c; if(c) d = mod(c.prog - p.prog + N / 2, N) - N / 2;
      if(prima){ if(d < 0 && d > -30) p.fq = .87; return; }
      if(!c) for(d = 99, i = 0; i < P.length; i++){ z = P[i]; if(z === p || z.wait || z.bx || z.fin) continue; k = mod(z.prog - p.prog + N / 2, N) - N / 2; if(k > 2 && k < d && Math.hypot(z.vx, z.vy) > VMAX * .45){ d = k; } } // da solo: si accoda a chi ha davanti, anche a una persona
      if(d < 35 && mod(p.prog, N) > N * .4) p.fq = !scia ? .85 : d > 14 ? 1 : d > 10 ? .92 : d > 0 ? .8 : 1; return; } // senza scia: rallenta e si fa spazio davanti
    if(!c || !scia) return; prima = p.lepre ? p.giri % 2 === 0 : p.giri % 2 === 1; d = mod(c.prog - p.prog + N / 2, N) - N / 2;
    if(!prima && p.giri > 0 && d < 9 && d > -25 && mod(p.prog, N) < N * .3) p.fq = .8; // al giro dopo tocca all'altro tirare: si fa passare
  }

  return {
    durata:durata, copri:copri, resta:function(){ return Math.max(0, durata() - tempo); },
    /* tutti ai box, prima del semaforo */
    via:function(){ var n = 0; inGara().forEach(function(p){ p.bp = n++; p.fq = 1; p.coppia = p.qs = null; p.qf = 0; dentro(p, true); }); piano0(); disegnaBox(); },
    /* un passo di gioco di un'auto */
    passo:function(p, dt){
      var T = durata(), g;
      if(p.bx === 1){ if(p.fin) return; if(tempo >= T){ p.fin = tempo; avviso = avviso || 2; return; }
        if(p.bot) aiBox(p); else if(!p.gas) p.tolto = true; else if(p.tolto){ p.qf = 0; esce(p); CRONACA.uscita(p); } return; } // chi rientra col GAS premuto deve prima lasciarlo
      if(p.bx){ guida(p, dt); return; }
      if(p.bot && !p.fin){ if(p.qs && p.giri > p.qs.g) finitoGiro(p); pensa(p); }
      g = Math.floor(p.prog / N); muovi(p, dt); muretto(p); if(!p.fin && g < 0 && p.prog >= 0 && tempo >= T){ p.fin = tempo; avviso = avviso || 2; } // il giro di lancio è finito a tempo scaduto
      if(p.vuole || p.fin) imbocca(p);
    },
    /* finisce quando tutti hanno completato l'ultimo giro */
    stato:function(){ var a, i, T = durata(); if(tempo < T) return 0; a = inGara(); if(tempo > T + OLTRE) a.forEach(function(p){ if(!p.fin) p.fin = tempo; }); for(i = 0; i < a.length; i++) if(!a[i].fin) return 1; return 2; }, // 0 si corre, 1 tempo scaduto e qualcuno sta chiudendo il giro, 2 finita
    finita:function(){ var u = 0; if(this.stato() < 2) return false; inGara().forEach(function(p){ u = Math.max(u, p.fin); }); return tempo > u + 3.5; }, // il tempo di vedere la targa
    /* il tasto BOX del telefono: -1 niente tasto, 0 RIENTRA, 1 chiesto (si può annullare) */
    tasto:function(p){ return fase !== "gara" || p.wait || p.bx || p.fin || p.off ? -1 : p.vuole ? 1 : 0; },
    chiedi:function(p){ if(pausa || this.tasto(p) < 0) return; p.vuole = !p.vuole; suono("box"); avvisa(); },
    prova:function(p){ if(p.bx === 1) esce(p); p.bx = 3; p.u = p.u0 = -78; p.l0 = 10; p.vv = 300; }, // per il giro di riscaldamento
    dice:function(p){ return p.bx === 1 ? "ai box" : p.bx || p.prog < 0 ? "lancio" : "in giro"; }
  };
})();
