/* La luce sul perimetro della TV in GP DI·VANO (Samu, 23/12; prima c'erano strisce a scacchi che correvano sui bordi).
   Viola = giro veloce, oro = record della pista: si accendono forti con la voce e svaniscono. Rosso = ultimo giro: forte, poi resta tenue fino alla fine della gara.
   La luce sta sotto le auto e ha la forma della pista ritagliata (asfalto e cordoli): non copre mai la strada. Nella colonna sta dietro ai tempi.
   Le fasce si disegnano una volta prima del via; in gara il gioco le stende nella tela delle auto, sotto le auto (dipingi), alla forza del momento. Prima erano tele a parte con dissolvenze CSS: finché la luce era accesa il lavoro grafico quasi raddoppiava e sulla TCL la gara scattava (Samu, 23/12).
   Quando il rosso tenue si è fermato viene stampato sulla pista: per il resto dell'ultimo giro non costa nulla. Solo sintassi vecchia (browser delle TV). */
window.BORDI = (function(){
  var W = CORSE.W, H = CORSE.H, SX = CORSE.SX, D = 145, K = 0, TAGLIO = CORSE.LARGA + 13; // D: quanto entra la luce; K: punti della tela delle auto per ogni unità della pista: fasce a misura esatta, si copiano senza ingrandirle (a metà misura costavano molto di più a ogni fotogramma); TAGLIO: mezza strada più i cordoli
  var COLORI = {ultimo:["255,38,48", "255,120,104"], veloce:["150,44,255", "206,150,255"], record:["255,190,0", "255,236,140"]};
  var FASCE = [[SX, 0, W - SX, D], [SX, H - D, W - SX, D], [W - D, D, D, H - 2 * D], [0, 0, SX, H]]; // l'ultima è dietro la colonna dei tempi
  var FORTE = {ultimo:4000, veloce:2400, record:3400}, E = {}, T = {}, fatta = "", acceso = false, sopra = "", fermo = false, stampa = null;
  var LIV = {}, SOLE = false, quale = null, steso = false; // LIV: per ogni luce la forza adesso (v) e la dissolvenza in corso (da, a, t0, d)
  function crea(){ for(var n in COLORI){ LIV[n] = {v:0, a:0, d:0, s:"", h:0}; E[n] = FASCE.map(function(f, i){
    var c = document.createElement("canvas"); if(i === 3){ c.className = "lb"; document.getElementById("bordiH").appendChild(c); } return c; }); } }
  function disegna(c, f, col, G, giorno){
    var k = f[0] < SX ? .5 : K, w = Math.round(f[2] * k), h = Math.round(f[3] * k); if(c.width !== w || c.height !== h){ c.width = w; c.height = h; }
    var x = c.getContext("2d"), i, g; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, c.width, c.height);
    x.setTransform(c.width / f[2], 0, 0, c.height / f[3], -f[0] * c.width / f[2], -f[1] * c.height / f[3]);
    var hud = f[0] < SX, L = hud ? 75 : D; if(hud) x.globalAlpha = .7; // dietro i tempi più corta e leggera: i numeri si devono leggere
    [[0, 0, 0, D], [0, H, 0, H - D], [0, 0, L, 0], [W, 0, W - D, 0]].forEach(function(l){ g = x.createLinearGradient(l[0], l[1], l[2], l[3]);
      g.addColorStop(0, "rgba(" + col[1] + ",1)"); g.addColorStop(.05, "rgba(" + col[0] + ",.96)"); for(i = 1; i <= 8; i++) g.addColorStop(.05 + .95 * i / 8, "rgba(" + col[0] + "," + (.96 * Math.pow(1 - i / 8, giorno ? 1.35 : 1.7)).toFixed(3) + ")"); x.fillStyle = g; x.fillRect(f[0], f[1], f[2], f[3]); });
    if(hud){ x.globalAlpha = 1; return; }
    x.globalCompositeOperation = "destination-out"; x.lineJoin = "round"; x.lineWidth = TAGLIO * 2; x.strokeStyle = "#000"; x.beginPath();
    for(i = 0; i < G.N; i++) i ? x.lineTo(G.R[i].x, G.R[i].y) : x.moveTo(G.R[i].x, G.R[i].y); x.closePath(); x.stroke();
  }
  // forza e durata di ogni stato: forte si accende in fretta, spenta svanisce piano, tenue è il rosso dell'ultimo giro, sotto = coperta da un'altra luce
  function stato(n, s){ var l = LIV[n]; if(!l || l.s === s) return; l.s = s; l.da = l.v; l.t0 = performance.now(); l.dolce = s !== "forte" && s !== "sotto";
    l.a = s === "forte" ? 1 : s === "tenue" ? (SOLE ? .62 : .42) : 0; l.d = s === "subito" ? 0 : s === "forte" || s === "sotto" ? 300 : s === "tenue" ? 2000 : 2600; if(!l.d){ l.v = l.a; dietro(n); } }
  function dietro(n){ var l = LIV[n], v = n === "ultimo" && l.s === "tenue" ? .42 : l.v; v = Math.round(v * 50) / 50; if(l.h !== v){ l.h = v; E[n][3].style.opacity = v; } } // la fascia dietro i tempi
  function base(){ stato("ultimo", !acceso ? "" : sopra ? "sotto" : T.ultimo ? "forte" : "tenue"); clearTimeout(T.stampa);
    if(!fermo && LIV.ultimo && LIV.ultimo.s === "tenue" && stampa) T.stampa = setTimeout(function(){ fermo = true; stampa(E.ultimo.slice(0, 3), FASCE); }, 2200); } // fermo = il rosso è già sulla pista: resta acceso solo quello, piccolo, dietro la colonna
  function tutte(ks){ var k = quale.n + "," + SOLE + "," + ks, n; K = ks; if(fatta === k) return; fatta = k; for(n in COLORI) FASCE.forEach(function(f, i){ disegna(E[n][i], f, COLORI[n], quale, SOLE); }); }
  return {
    /* a ogni fotogramma, dopo aver pulito la tela dalle auto e prima di ridisegnarle. La prima luce sostituisce quello che c'era (copy, chiuso nella sua fascia): pulire e poi stendere costava il doppio. Quando non c'è più niente di acceso si pulisce una volta.
           sotto: rifà una fascia della pista, quando pista e auto stanno in una tela sola (TV lenta): lì non si può sostituire né pulire */
    dipingi:function(x, sotto){ if(sotto && (steso || ["ultimo", "veloce", "record"].some(function(n){ return LIV[n] && (LIV[n].d || LIV[n].v >= .01 && !(n === "ultimo" && fermo)); }))) FASCE.slice(0, 3).forEach(sotto); var n, l, u, i, f, si = false, ora = performance.now();
      for(n in LIV){ l = LIV[n]; if(l.d){ u = Math.min(1, (ora - l.t0) / l.d); if(u === 1) l.d = 0; l.v = l.da + (l.a - l.da) * (l.dolce ? u * u * (3 - 2 * u) : u * (2 - u)); dietro(n); }
        if(l.v < .01 || n === "ultimo" && fermo) continue;
        for(i = 0; i < 3; i++){ f = E[n][i]; x.save(); x.setTransform(1, 0, 0, 1, Math.round(FASCE[i][0] * K), Math.round(FASCE[i][1] * K)); x.globalAlpha = l.v;
          if(!si && !sotto){ x.beginPath(); x.rect(0, 0, f.width, f.height); x.clip(); x.globalCompositeOperation = "copy"; } x.drawImage(f, 0, 0); x.restore(); }
        si = true; }
      if(steso && !si && !sotto) FASCE.slice(0, 3).forEach(function(q){ x.clearRect(q[0] - 1, q[1] - 1, q[2] + 2, q[3] + 2); }); steso = si; },
    prepara:function(G, giorno, st, ks){ stampa = st; fermo = false; if(!E.ultimo) crea(); if(acceso) base(); SOLE = !!giorno; quale = G; tutte(ks); },
    misura:function(ks){ if(quale) tutte(ks); }, // la tela delle auto ha cambiato misura (versione leggera): stesse luci, stesso stato
    accendi:function(n){ clearTimeout(T[n]);
      if(n === "ultimo"){ acceso = true; fermo = false; } else { if(sopra && sopra !== n){ clearTimeout(T[sopra]); stato(sopra, ""); } sopra = n; stato(n, "forte"); }
      T[n] = setTimeout(function(){ T[n] = 0; if(n !== "ultimo"){ stato(n, ""); sopra = ""; } base(); }, FORTE[n]); base(); },
    spegni:function(){ clearTimeout(T.stampa); for(var n in COLORI){ clearTimeout(T[n]); T[n] = 0; stato(n, "subito"); } acceso = fermo = false; sopra = ""; }
  };
})();
