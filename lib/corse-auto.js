/* Le macchinine delle corse sulla TV, viste dall'alto: stessi colori e modelli sulla TV (tv.html) e sul telefono (volante.html).
   Solo sintassi vecchia: gira anche sui browser delle TV. I modelli cambiano solo l'aspetto, non le prestazioni. */
window.AUTO = (function(){
  var col = ["#ff3b30", "#22c4ff", "#ffd21f", "#14d494", "#ff8f1f", "#a96bff", "#ff7ac0", "#f3f1ff", "#4b6bff", "#b8f02c", "#c07f45", "#98a0bd"];
  var nomi = ["rossa", "azzurra", "gialla", "verde", "arancione", "viola", "rosa", "bianca", "blu", "lime", "bronzo", "grigia"];
  var modelli = ["Berlinetta", "Monoposto", "Cuneo", "Muscolare", "Spider", "Prototipo", "Gran turismo", "Barchetta", "Coupé", "Rally", "Drift", "Hypercar", "Coda lunga", "Elettrica", "Dragster", "Hot rod"];
  var toni = [0, .35, .1, -.15, .03, .2, -.06, .08, .04, .12, .06, .16, -.04, .3, -.2, -.12]; // altezza del rombo di ogni modello
  /* tela 64x44 moltiplicata per k, muso a destra, centro al centro.
     INGOMBRO UGUALE PER TUTTE (Samu, 22/12): bordo bianco compreso, ogni auto tocca x = -29 e 29, y = -17 e 17 e non li supera. Gli urti in tv.html non guardano il modello.
     Le sagome sono simmetriche: si scrive solo la metà bassa, dal muso alla coda, come [x, y, raggio dell'angolo] */
  function fa(m, c, k){
    var t = document.createElement("canvas"); t.width = 64 * k; t.height = 44 * k; var x = t.getContext("2d"); x.scale(k, k); x.translate(32, 22); x.lineJoin = "round";
    var N = "#14151b", V = "#1a2036", W = "#fff", F = "#fff6c2", R = "#ff2d3f", G = "#8d93b5", chiara = c === "#f3f1ff" || c === "#ffd21f" || c === "#b8f02c", L = chiara ? "#23263a" : W, O = "rgba(0,0,12,.22)";
    function via(v){ // la metà scritta più il suo specchio. Raggio da 4 in su = curva morbida da metà lato a metà lato
      var q = v.concat(v.slice().reverse().map(function(e){ return [e[0], -e[1], e[2]]; })), n = q.length, i;
      function verso(a, b, d){ var l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = Math.min(d >= 4 ? l : d, l / 2) / l; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
      x.beginPath(); for(i = 0; i < n; i++){ var e = q[i], a = verso(e, q[(i + n - 1) % n], e[2]), b = verso(e, q[(i + 1) % n], e[2]); x.lineTo(a[0], a[1]); x.quadraticCurveTo(e[0], e[1], b[0], b[1]); } x.closePath(); }
    function p(v, f){ via(v); x.fillStyle = f; x.fill(); }
    function rr(l, a, w, h, r, f){ x.beginPath(); x.moveTo(l + r, a); x.arcTo(l + w, a, l + w, a + h, r); x.arcTo(l + w, a + h, l, a + h, r); x.arcTo(l, a + h, l, a, r); x.arcTo(l, a, l + w, a, r); x.fillStyle = f; x.fill(); }
    function due(l, a, w, h, r, f){ rr(l, a, w, h, r, f); rr(l, -a - h, w, h, r, f); } // uno per lato
    function mezzo(l, w, h, r, f){ rr(l, -h / 2, w, h, r, f); } // al centro
    function bordo(v){ via(v); x.strokeStyle = W; x.lineWidth = 3.6; x.stroke(); }
    function corpo(v){ bordo(v); p(v, c); var g = x.createLinearGradient(0, -16, 0, 16); g.addColorStop(0, "rgba(0,0,20,.34)"); g.addColorStop(.26, "rgba(0,0,20,0)"); g.addColorStop(.5, "rgba(255,255,255,.2)"); g.addColorStop(.74, "rgba(0,0,20,0)"); g.addColorStop(1, "rgba(0,0,20,.34)"); p(v, g); }
    function ala(l, w, h, f){ rr(l - 1.8, -h / 2 - 1.8, w + 3.6, h + 3.6, 2.4, W); mezzo(l, w, h, 1, f || c); }
    function vetri(v, tetto){ p(v, V); if(tetto){ p(tetto, c); p(tetto, "rgba(255,255,255,.16)"); } }
    function linee(q, col, w){ x.strokeStyle = col || O; x.lineWidth = w || .8; [1, -1].forEach(function(s){ x.beginPath(); q.forEach(function(e, i){ x[i ? "lineTo" : "moveTo"](e[0], e[1] * s); }); x.stroke(); }); }
    function casco(a){ x.beginPath(); x.arc(a, 0, 3.1, 0, 7); x.fillStyle = L; x.fill(); mezzo(a + .6, 1.8, 4, .8, N); }
    var auto = [
    function(){ // Berlinetta: tonda, motore dietro, fianchi larghi
      due(9, 10, 11, 6, 2, N); due(-20, 10, 12, 6, 2, N);
      corpo([[27.2, 7, 6], [21, 13.8, 7], [6, 13, 9], [-10, 15.2, 9], [-24, 15.2, 6], [-27.2, 10, 3]]);
      vetri([[11, 6.5, 3], [5, 10, 4], [-9, 9.4, 4], [-17, 5, 2]], [[4, 6.6, 2], [-6, 6.6, 2]]);
      for(var i = 0; i < 3; i++) mezzo(-12.6 - i * 2.3, 1, 8 - i, .4, c);
      linee([[24, 4.5], [13, 8]]); due(19.5, 8.2, 4.6, 2.6, 1.2, F); due(-26.6, 7.5, 1.8, 4, .8, R);
    },
    function(){ // Monoposto: ruote scoperte e due ali
      ala(24, 3.2, 30.4); ala(-27.2, 4.6, 26, c);
      rr(9, -16.6, 11, 7.6, 2.4, N); rr(9, 9, 11, 7.6, 2.4, N); rr(-22, -17, 13, 8.6, 2.6, N); rr(-22, 8.4, 13, 8.6, 2.6, N);
      linee([[17, 3], [13, 11]], G, 1.2); linee([[10, 4], [14, 11]], G, 1.2); linee([[-19, 4], [-15, 10]], G, 1.4);
      corpo([[26, 1.8, 1.6], [8, 4, 6], [3, 9.4, 3], [-8, 9.4, 5], [-19, 4, 4], [-25, 3, 1]]);
      p([[8, 2.6, 2], [3, 4.2, 2], [-5, 3.6, 2]], N); casco(0); mezzo(-22, 14, 1.6, .7, L); mezzo(12, 11, 1.3, .6, L); due(-3, 6.4, 6, 1.6, .7, N);
    },
    function(){ // Cuneo: tutta spigoli, muso a punta, abitacolo avanti
      due(8, 10, 10, 5, 1, N);
      corpo([[27.2, 2.4, .6], [17, 13, .8], [2, 13, .6], [-7, 15.2, .6], [-24, 15.2, .6], [-27.2, 12, .6]]);
      vetri([[16, 3.4, .5], [6, 9.6, .5], [-6, 8.6, .5], [-9, 6, .5]], [[5.4, 5.8, .5], [-5, 5.8, .5]]);
      p([[-10.5, 7.4, .4], [-24, 9.4, .4]], N); for(var i = 0; i < 4; i++) mezzo(-13.4 - i * 2.9, 1.3, 15, .2, c);
      linee([[26, 2], [15, 9.6], [7, 11.6]]); linee([[21, 7.6], [17.4, 11.4]], F, 1.8); linee([[-6, 11], [-13, 13]], N, 2); due(-26.8, 4, 1.4, 8, .3, R);
    },
    function(){ // Muscolare: squadrata, cofano lungo, due strisce
      due(10, 11, 11, 5.4, 1.4, N); due(-21, 11, 11, 5.4, 1.4, N);
      corpo([[27.2, 13.4, 2.6], [22, 15.2, 2], [-3, 14.2, 3], [-11, 15.2, 2], [-22, 15.2, 2], [-27.2, 14.2, 2.4]]);
      due(-27.2, 1.6, 54.4, 3.8, .2, L);
      vetri([[4, 11.4, 2], [-3, 11, 2], [-14, 10.6, 2], [-20, 9.6, 2]], [[-2.4, 8.6, 1.4], [-13.4, 8.2, 1.4]]); due(-13.2, 1.6, 10.6, 3.8, .2, L);
      mezzo(9, 8, 6.4, 1.4, N); mezzo(10.2, 5.6, 4, .8, c); due(24.4, 8, 2.4, 4.6, 1, F); due(-26.8, 7, 1.6, 6.4, .4, R);
    },
    function(){ // Spider: senza tetto, due sedili
      due(9, 10.4, 11, 5.4, 2, N); due(-19, 10.4, 11, 5.4, 2, N);
      corpo([[27.2, 9, 7], [21, 14.4, 8], [12, 14.4, 8], [2, 12.4, 8], [-8, 15.2, 8], [-20, 15.2, 8], [-27.2, 11.5, 7]]);
      p([[7, 9, 3], [2, 11, 3], [-10, 10.4, 3]], N); via([[8.6, 9, 3], [3, 11.4, 1]]); x.fillStyle = "rgba(190,225,255,.85)"; x.fill(); p([[5.6, 7.8, 2], [2, 10.4, 1]], N);
      due(-8.6, 1.4, 8.6, 7, 2.4, "#c98b5a"); due(-8.6, 1.8, 2.8, 6.2, 1.2, "#8f5a34"); due(-14.6, 2.2, 5.4, 5.6, 2.4, c); due(-14.6, 2.2, 5.4, 5.6, 2.4, O);
      linee([[24, 3], [10, 5]]); due(19, 9, 4.6, 3.4, 1.6, F); due(-25.6, 7.4, 2, 4, .9, R);
    },
    function(){ // Prototipo: parafanghi separati, cupola piccola, pinna e ala larga
      ala(-27.2, 4, 30.4, N);
      corpo([[27.2, 12.6, 3], [23, 15.2, 4], [10, 15.2, 2], [6, 10.4, 2], [-6, 10.4, 2], [-10, 15.2, 2], [-22, 15.2, 2]]);
      due(10.5, 10.2, 10, 3.4, 1.4, N); due(-20.5, 10.2, 10, 3.4, 1.4, N); p([[25, 5, 2], [12, 7, 2]], N); p([[25.6, 2.6, 1.6], [10, 4.6, 2]], c);
      vetri([[10, 3.6, 3], [3, 5.6, 3], [-7, 4.4, 3]], [[2, 3.4, 2], [-6, 3, 2]]); mezzo(-24, 19, 1.6, .5, L); due(23.4, 9.8, 2.4, 4, 1, F); due(-4.6, 6.8, 9, 2, .8, N);
    },
    function(){ // Gran turismo: cofano lunghissimo, abitacolo tutto dietro
      due(11, 10, 10, 5, 2, N); due(-21, 10.6, 11, 5.4, 2, N);
      corpo([[27.2, 5.4, 5], [22, 11.6, 6], [6, 12, 9], [-8, 13, 6], [-14, 15.2, 6], [-23, 15.2, 5], [-27.2, 8, 5]]);
      vetri([[-1, 8, 3], [-6, 10.4, 3], [-17, 8.6, 4], [-24, 4.6, 2]], [[-7, 7, 2], [-16, 5.6, 2]]);
      linee([[25, 2.6], [1, 5.4]]); linee([[25, 1], [1, 1.8]]); linee([[14, 8.6], [8, 8.8]], N, 1.7); linee([[6, 9.2], [2, 9.4]], N, 1.7); due(18.6, 7, 5, 2.4, 1.2, F); due(-26.4, 4.6, 1.8, 3.8, .8, R);
    },
    function(){ // Barchetta: da corsa d'epoca, parafanghi a goccia, numero sul cofano
      corpo([[27.2, 5, 5], [22, 9.8, 4], [18, 15.2, 5], [8, 15.2, 5], [1, 9.4, 5], [-7, 10.4, 5], [-11, 15.2, 5], [-20, 15.2, 5], [-27.2, 5.6, 5]]);
      x.beginPath(); x.arc(14, 0, 5.6, 0, 7); x.fillStyle = L; x.fill(); mezzo(12, 4, 1.6, .2, c);
      p([[4, 4, 3], [0, 6.4, 3], [-7, 5.4, 3]], "#6b3f26"); linee([[5, 0], [4.2, 4], [1.4, 6.6]], "#d6ecff", 1.5); casco(-2); mezzo(-20, 12.4, 5, 2.5, c); mezzo(-20, 12.4, 5, 2.5, "rgba(255,255,255,.28)");
      due(17.6, 9.2, 3.6, 3.6, 1.8, F); due(-24, 7.4, 2, 2.6, 1, R); mezzo(23.6, 2.4, 6, 1.2, N); linee([[2, 11.6], [-8, 12.4]], G, 1.4);
    },
    function(){ // Coupé: fari tondi, tetto nero che scende fino in coda
      due(10, 10, 10, 5, 2, N); due(-19, 11, 11, 5, 2, N);
      corpo([[27.2, 8.6, 7], [21, 12.8, 5], [6, 12, 6], [-9, 15.2, 7], [-21, 15.2, 8], [-27.2, 10, 6]]);
      p([[9, 7.6, 3], [3, 10.2, 3], [-9, 8.8, 5], [-23, 5, 3]], V); p([[3, 6.8, 2], [-8, 6.4, 3], [-15, 4.6, 2]], "#474e70");
      x.fillStyle = F; [1, -1].forEach(function(s){ x.beginPath(); x.arc(20.6, 9 * s, 2.7, 0, 7); x.fill(); }); p([[24.6, 4.4, 2], [11.4, 5.6, 2]], "rgba(255,255,255,.2)"); mezzo(-26.4, 1.6, 18, .7, R);
    },
    function(){ // Rally: corta e quadrata, coda bianca, fari in fila sul muso
      due(9, 11, 11, 5.8, 1, N); due(-22, 11, 11, 5.8, 1, N);
      corpo([[27.2, 12, 3], [23, 15.2, 2], [8, 15.2, 1.4], [6, 13.4, 1], [-8, 13.4, 1], [-10, 15.2, 1.4], [-25, 15.2, 2]]);
      p([[-6, 13.4, 0], [-8, 13.4, 1], [-10, 15.2, 1.4], [-25, 15.2, 2]], L); vetri([[9, 11, 1.6], [3, 11.6, 1], [-17, 11.4, 1], [-20, 10.4, 1]], [[3, 9.2, 1], [-16, 9.2, 1]]); p([[-7, 9.2, 0], [-16, 9.2, 1]], L);
      mezzo(-3, 5, 6, 1, N); [-7.4, -2.5, 2.5, 7.4].forEach(function(o){ x.beginPath(); x.arc(23.6, o, 2.6, 0, 7); x.fillStyle = N; x.fill(); x.beginPath(); x.arc(23.8, o, 1.8, 0, 7); x.fillStyle = F; x.fill(); }); mezzo(12, 7, 9, 1, O); ala(-27.2, 4, 25);
    },
    function(){ // Drift: cofano nero e alettone enorme staccato
      due(10, 10.4, 11, 6.4, 1.6, N); due(-19, 10.4, 11, 6.4, 1.6, N);
      corpo([[27.2, 10, 3], [22, 14.6, 3], [8, 13.6, 2], [-6, 13.6, 2], [-10, 14.8, 2], [-22, 14, 3]]);
      p([[25, 7.4, 2], [10, 9.6, 1]], N); due(14, 2.6, 5, 2.4, .8, c); vetri([[9, 9.6, 2], [2, 10.8, 2], [-9, 10, 2], [-15, 8.4, 2]], [[2, 8, 1.4], [-8, 7.4, 1.4]]);
      linee([[-14, 7], [-25, 7]], N, 2); ala(-27.2, 5, 30.4, N); mezzo(-25.4, 1.4, 27, .4, c); due(21.6, 9.6, 3.6, 3, .8, F);
    },
    function(){ // Hypercar: metà nera, cupola a goccia, pinne dietro
      corpo([[27.2, 4, 3], [24, 13, 4], [17, 15.2, 5], [11, 15.2, 5], [2, 11.4, 5], [-8, 14, 4], [-15, 15.2, 3], [-22, 15.2, 3], [-27.2, 13.6, .8], [-27.2, 11.4, .8], [-22.5, 6, 1]]);
      p([[3, 11.2, 2], [-8, 13.4, 4], [-19, 14.4, 3], [-24, 12, 1], [-21, 6, 1]], N); p([[14, 5, 5], [4, 8.6, 5], [-10, 5, 5], [-21, 1, .8]], c); vetri([[13, 4.6, 4], [5, 7.4, 4], [-5, 5.4, 4], [-9, 2.4, 2]], [[3.4, 3.6, 2], [-5, 2.6, 2]]);
      linee([[-7, 10.6], [-21, 11.6]], c, 2.2); linee([[22.6, 5.6], [18, 12]], F, 1.9); linee([[25, 2], [15, 7], [10, 11]], N, 1.4); linee([[-22.8, 8], [-24.6, 12]], R, 1.7);
    },
    function(){ // Coda lunga: goccia aerodinamica, ruote coperte
      corpo([[27.2, 9, 8], [18, 15.2, 10], [2, 15.2, 10], [-14, 11, 16], [-27.2, 4.6, 2.4]]);
      mezzo(-27, 54, 4, .5, L); vetri([[16, 5, 4], [9, 9, 5], [-2, 7.6, 6], [-13, 3, 2]], [[8, 5.6, 3], [-3, 4.4, 3]]); mezzo(-3, 11, 3.4, .5, L);
      linee([[13, 13.4], [3, 13.4]], O, 1.4); linee([[-9, 11], [-18, 8.4]], O, 1.4); due(20.4, 7.6, 3.8, 3.8, 1.9, F); due(-26.8, 2.4, 1.4, 1.8, .4, R);
    },
    function(){ // Elettrica: capsula liscia, tutta vetro, luci a filo
      corpo([[27.2, 13, 9], [14, 15.2, 6], [-14, 15.2, 6], [-27.2, 13, 9]]);
      p([[19, 8, 7], [6, 11.6, 6], [-12, 11.4, 6], [-21, 7.4, 6]], V); p([[16, 5, 4], [4, 7.6, 4], [-1, 7.6, 1]], "rgba(130,190,255,.34)"); mezzo(-3, 1.4, 22, .5, c); mezzo(-13, 1.4, 20, .5, c);
      linee([[25, 0], [24.4, 6], [20, 11.6]], F, 1.7); linee([[-25, 0], [-24.4, 6], [-20, 11.6]], R, 1.7);
    },
    function(){ // Dragster: muso sottilissimo, gomme enormi dietro
      ala(-27.2, 4.4, 21); ala(24.4, 2.8, 13); due(18, 5, 6, 2.8, 1.2, N); rr(-23, -17, 17, 10, 2.6, W); rr(-23, 7, 17, 10, 2.6, W); rr(-21.6, -15.6, 14.2, 7.2, 1.8, N); rr(-21.6, 8.4, 14.2, 7.2, 1.8, N);
      corpo([[26, 1.6, 1.4], [6, 3.4, 4], [-3, 6, 3], [-22, 5.6, 2]]); p([[4, 2.6, 1.6], [-3, 4, 1.6]], N); casco(-1); mezzo(-19, 11, 7, 1, G); for(var i = 0; i < 4; i++) due(-18.4 + i * 2.6, 3, 1.5, 4.4, .6, "#e4e8ff"); mezzo(-17, 7, 3, .8, N); mezzo(8, 15, 1.3, .5, L);
    },
    function(){ // Hot rod: motore cromato in vista, parafanghi staccati
      rr(9.6, -16.4, 11, 6.2, 2.4, N); rr(9.6, 10.2, 11, 6.2, 2.4, N); linee([[15, 2], [15, 11]], G, 1.6);
      ala(24.8, 2.4, 14, G); corpo([[25, 4, 1.6], [21, 5.4, 1], [4, 7.6, 1], [1, 12, 3], [-8, 15.2, 5], [-20, 15.2, 6], [-27.2, 9.4, 4]]);
      mezzo(6, 14, 7.6, 1, N); for(var i = 0; i < 4; i++) due(7 + i * 3.2, 3.2, 2, 5, .8, "#e4e8ff"); mezzo(8, 10, 3.6, 1.4, G); linee([[7, 8.8], [-3, 13.4]], "#e4e8ff", 1.6);
      vetri([[3, 7, 1], [-1, 9, 1], [-14, 8.4, 3], [-17, 6, 2]], [[-1, 6.6, 1], [-12.6, 6, 2]]); due(-26, 5.6, 1.8, 3.4, .8, R); due(21.4, 4.8, 3, 3.4, 1.4, F);
    }];
    (auto[m] || auto[0])();
    var o = document.createElement("canvas"), y = o.getContext("2d"); o.width = t.width; o.height = t.height; // l'ombra ha la forma dell'auto
    y.globalAlpha = .4; y.drawImage(t, k, 3 * k); y.globalAlpha = 1; y.globalCompositeOperation = "source-in"; y.fillStyle = "#00000c"; y.fillRect(0, 0, o.width, o.height);
    y.globalCompositeOperation = "source-over"; y.drawImage(t, 0, 0); return o;
  }
  var pronte = {};
  return {col:col, nomi:nomi, modelli:modelli, toni:toni, fa:function(m, i, k){ var q = m + "," + i + "," + k; return pronte[q] || (pronte[q] = fa(m, col[i], k)); }};
})();
