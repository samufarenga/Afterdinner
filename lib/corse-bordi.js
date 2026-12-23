/* La luce sul perimetro della TV in GP DI·VANO (Samu, 23/12; prima c'erano strisce a scacchi che correvano sui bordi).
   Viola = giro veloce, oro = record della pista: si accendono forti con la voce e svaniscono. Rosso = ultimo giro: forte, poi resta tenue fino alla fine della gara.
   La luce sta sotto le auto e ha la forma della pista ritagliata (asfalto e cordoli): non copre mai la strada. Nella colonna sta dietro ai tempi.
   Si disegna una volta prima del via, su poche fasce lungo i bordi; in gara cambia solo l'opacità. Quando il rosso tenue si è fermato viene stampato sulla pista: per il resto dell'ultimo giro non costa nulla. Solo sintassi vecchia (browser delle TV). */
window.BORDI = (function(){
  var W = CORSE.W, H = CORSE.H, SX = CORSE.SX, D = 145, K = .5, TAGLIO = CORSE.LARGA + 13; // D: quanto entra la luce; K: le fasce sono più piccole dello schermo, tanto sono sfumature; TAGLIO: mezza strada più i cordoli
  var COLORI = {ultimo:["255,38,48", "255,120,104"], veloce:["150,44,255", "206,150,255"], record:["255,190,0", "255,236,140"]};
  var FASCE = [[SX, 0, W - SX, D], [SX, H - D, W - SX, D], [W - D, D, D, H - 2 * D], [0, 0, SX, H]]; // l'ultima è dietro la colonna dei tempi
  var FORTE = {ultimo:4000, veloce:2400, record:3400}, E = {}, T = {}, fatta = "", acceso = false, sopra = "", fermo = false, stampa = null;
  function crea(){ for(var n in COLORI) E[n] = FASCE.map(function(f, i){
    var c = document.createElement("canvas"), s = c.style; c.className = "lb"; c.width = Math.round(f[2] * K); c.height = Math.round(f[3] * K);
    if(i < 3){ s.left = f[0] / 16 + "rem"; s.top = f[1] / 16 + "rem"; s.width = f[2] / 16 + "rem"; s.height = f[3] / 16 + "rem"; }
    document.getElementById(i < 3 ? "bordi" : "bordiH").appendChild(c); return c; }); }
  function disegna(c, f, col, G, giorno){
    var x = c.getContext("2d"), i, g; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, c.width, c.height);
    x.setTransform(c.width / f[2], 0, 0, c.height / f[3], -f[0] * c.width / f[2], -f[1] * c.height / f[3]);
    var hud = f[0] < SX, L = hud ? 75 : D; if(hud) x.globalAlpha = .7; // dietro i tempi più corta e leggera: i numeri si devono leggere
    [[0, 0, 0, D], [0, H, 0, H - D], [0, 0, L, 0], [W, 0, W - D, 0]].forEach(function(l){ g = x.createLinearGradient(l[0], l[1], l[2], l[3]);
      g.addColorStop(0, "rgba(" + col[1] + ",1)"); g.addColorStop(.05, "rgba(" + col[0] + ",.96)"); for(i = 1; i <= 8; i++) g.addColorStop(.05 + .95 * i / 8, "rgba(" + col[0] + "," + (.96 * Math.pow(1 - i / 8, giorno ? 1.35 : 1.7)).toFixed(3) + ")"); x.fillStyle = g; x.fillRect(f[0], f[1], f[2], f[3]); });
    if(hud){ x.globalAlpha = 1; return; }
    x.globalCompositeOperation = "destination-out"; x.lineJoin = "round"; x.lineWidth = TAGLIO * 2; x.strokeStyle = "#000"; x.beginPath();
    for(i = 0; i < G.N; i++) i ? x.lineTo(G.R[i].x, G.R[i].y) : x.moveTo(G.R[i].x, G.R[i].y); x.closePath(); x.stroke();
  }
  function stato(n, s){ (E[n] || []).forEach(function(c){ c.className = "lb" + (s ? " " + s : ""); }); }
  function base(){ // fermo = il rosso è già stampato sulla pista: resta acceso solo quello, piccolo, dietro la colonna
    var s = !acceso ? "" : sopra ? "sotto" : T.ultimo ? "forte" : "tenue"; stato("ultimo", s); clearTimeout(T.stampa);
    if(fermo) E.ultimo.slice(0, 3).forEach(function(c){ c.className = "lb subito"; });
    else if(s === "tenue" && stampa) T.stampa = setTimeout(function(){ fermo = true; stampa(E.ultimo.slice(0, 3), FASCE); base(); }, 2200); }
  return {
    prepara:function(G, giorno, st){ var k = G.n + "," + giorno, n; stampa = st; fermo = false; if(!E.ultimo) crea(); if(acceso) base(); if(fatta === k) return; fatta = k; document.getElementById("bordi").className = giorno ? "sole" : ""; for(n in COLORI) FASCE.forEach(function(f, i){ disegna(E[n][i], f, COLORI[n], G, giorno); }); },
    accendi:function(n){ clearTimeout(T[n]);
      if(n === "ultimo"){ acceso = true; fermo = false; } else { if(sopra && sopra !== n){ clearTimeout(T[sopra]); stato(sopra, ""); } sopra = n; stato(n, "forte"); }
      T[n] = setTimeout(function(){ T[n] = 0; if(n !== "ultimo"){ stato(n, ""); sopra = ""; } base(); }, FORTE[n]); base(); },
    spegni:function(){ clearTimeout(T.stampa); for(var n in COLORI){ clearTimeout(T[n]); T[n] = 0; stato(n, "subito"); } acceso = fermo = false; sopra = ""; }
  };
})();
