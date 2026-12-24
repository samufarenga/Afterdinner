/* Le macchinine delle corse sulla TV, viste dall'alto: stessi colori e modelli sulla TV (tv.html) e sul telefono (volante.html).
   Solo sintassi vecchia: gira anche sui browser delle TV. I modelli cambiano solo l'aspetto, non le prestazioni. */
window.AUTO = (function(){
  var col = ["#dc0f1f", "#0aa6e0", "#f5b800", "#00935a", "#ff6a00", "#9a2cee", "#f04a9e", "#eceef4", "#1f5cff", "#9be000", "#94552b", "#747d90"];
  var nomi = ["rossa", "azzurra", "gialla", "verde", "arancione", "viola", "rosa", "bianca", "blu", "lime", "bronzo", "grigia"];
  var modelli = ["Berlinetta", "Monoposto", "Cuneo", "Muscolare", "Spider", "Prototipo", "Gran turismo", "Barchetta", "Coupé", "Rally", "Drift", "Hypercar", "Coda lunga", "Elettrica", "Dragster", "Hot rod", "SUV", "Compatta"];
  /* TINTE METALLICHE (Samu, 22/12: profonde come i piloti 3D). Da ogni colore si ricavano una volta sola: a = luce, m = mezza ombra, b = ombra, t = scritta che ci si legge sopra */
  function rgb(c){ return [1, 3, 5].map(function(i){ return parseInt(c.substr(i, 2), 16); }); }
  function mista(c, d, q){ var a = rgb(c), b = rgb(d); return "#" + a.map(function(v, i){ v = Math.round(v + (b[i] - v) * q); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
  function chiaro(c){ var v = rgb(c); return v[0] * .3 + v[1] * .59 + v[2] * .11 > 150; }
  function tinte(c){ var l = chiaro(c); return {c:c, a:mista(c, "#ffffff", l ? .5 : .3), b:mista(c, "#05060c", l ? .3 : .6), m:mista(c, "#05060c", l ? .12 : .26), t:l ? "#0b0c14" : "#ffffff"}; }
  function lucida(c){ var t = tinte(c); return "linear-gradient(180deg," + t.a + "," + c + " 34%," + mista(c, t.b, .45) + " 78%," + mista(c, t.b, .15) + ")"; } // riquadri e tasti del colore dell'auto
  /* tela 64x44 moltiplicata per k, muso a destra, centro al centro.
     INGOMBRO UGUALE PER TUTTE (Samu, 22/12): bordo bianco compreso, ogni auto tocca x = -29 e 29, y = -17 e 17 e non li supera. Gli urti in tv.html non guardano il modello.
     Le sagome sono simmetriche: si scrive solo la metà bassa, dal muso alla coda, come [x, y, raggio dell'angolo] */
  function fa(m, c, k){
    var t = document.createElement("canvas"); t.width = 64 * k; t.height = 44 * k; var x = t.getContext("2d"); x.scale(k, k); x.translate(32, 22); x.scale(29 / 28.05, 17 / 16.05); /* bordo sottile (Samu, 22/12): le sagome sono scritte a 28,05 x 16,05, qui tornano all'ingombro comune */ x.lineJoin = "round";
    var N = "#14151b", V = "#1a2036", W = "#fff", F = "#fff6c2", R = "#ff2d3f", G = "#8d93b5", chiara = chiaro(c), L = chiara ? "#23263a" : W, O = "rgba(0,0,12,.22)", B = "rgba(255,255,255,.75)";
    function via(v){ // la metà scritta più il suo specchio. Raggio da 4 in su = curva morbida da metà lato a metà lato
      var q = v.concat(v.slice().reverse().map(function(e){ return [e[0], -e[1], e[2]]; })), n = q.length, i;
      function verso(a, b, d){ var l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = Math.min(d >= 4 ? l : d, l / 2) / l; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
      x.beginPath(); for(i = 0; i < n; i++){ var e = q[i], a = verso(e, q[(i + n - 1) % n], e[2]), b = verso(e, q[(i + 1) % n], e[2]); x.lineTo(a[0], a[1]); x.quadraticCurveTo(e[0], e[1], b[0], b[1]); } x.closePath(); }
    function p(v, f){ via(v); x.fillStyle = f; x.fill(); }
    function rr(l, a, w, h, r, f){ x.beginPath(); x.moveTo(l + r, a); x.arcTo(l + w, a, l + w, a + h, r); x.arcTo(l + w, a + h, l, a + h, r); x.arcTo(l, a + h, l, a, r); x.arcTo(l, a, l + w, a, r); x.fillStyle = f; x.fill(); }
    function due(l, a, w, h, r, f){ rr(l, a, w, h, r, f); rr(l, -a - h, w, h, r, f); } // uno per lato
    function mezzo(l, w, h, r, f){ rr(l, -h / 2, w, h, r, f); } // al centro
    function bordo(v){ via(v); x.strokeStyle = B; x.lineWidth = 1.7; x.stroke(); }
    function sfuma(a, b, d, e, q){ var g = x.createLinearGradient(a, b, d, e), i; for(i = 0; i < q.length; i += 2) g.addColorStop(q[i], q[i + 1]); return g; }
    /* carrozzeria: fianchi in ombra, spalle lucide, muso chiaro e coda scura, così da lontano si legge la forma */
    function corpo(v){ bordo(v); p(v, c); var B = "rgba(255,255,255,", S = "rgba(0,0,20,";
      p(v, sfuma(0, -16, 0, 16, [0, S + ".62)", .12, S + ".3)", .17, B + ".34)", .21, B + ".22)", .27, B + "0)", .36, S + ".1)", .5, B + ".16)", .64, S + ".1)", .73, B + "0)", .79, B + ".22)", .83, B + ".34)", .88, S + ".3)", 1, S + ".62)"]));
      p(v, sfuma(-28, 0, 28, 0, [0, S + ".34)", .3, S + "0)", .66, B + "0)", .86, B + ".2)", .95, B + ".06)", 1, S + ".12)"])); }
    function ala(l, w, h, f){ rr(l - .85, -h / 2 - .85, w + 1.7, h + 1.7, 1.4, B); mezzo(l, w, h, 1, f || c); mezzo(l, w * .26, h, .5, "rgba(0,0,16,.34)"); mezzo(l + w * .74, w * .18, h - 1, .3, "rgba(255,255,255,.4)"); due(l, h / 2 - 1.5, w, 1.5, .5, f === N ? c : N); } // profilo, luce sul bordo d'attacco, paratie
    /* vetri: guarnizione nera, parabrezza che riflette il cielo, una lama di luce; il tetto ha il suo lucido */
    function vetro(v){ var a = v[0][0], b = v[v.length - 1][0], l = v[1][1]; via(v); x.strokeStyle = "#07080f"; x.lineWidth = 1.3; x.stroke(); p(v, sfuma(b, 0, a, 0, [0, "#39466f", .16, V, .55, V, .74, "#3f5688", 1, "#9db8e6"]));
      x.save(); via(v); x.clip(); x.fillStyle = "rgba(225,238,255,.5)"; x.beginPath(); x.moveTo(a, -l * .1); x.lineTo(a - 9, -l); x.lineTo(a - 12.5, -l); x.lineTo(a, l * .34); x.fill(); x.restore(); }
    function vetri(v, tetto){ vetro(v); if(tetto){ p(tetto, c); p(tetto, sfuma(0, -8, 0, 8, [0, "rgba(0,0,20,.2)", .22, "rgba(255,255,255,.42)", .5, "rgba(255,255,255,.2)", .78, "rgba(255,255,255,.42)", 1, "rgba(0,0,20,.2)"])); } }
    function specchi(a, b, f){ due(a, b, 2.2, 3, .9, "#07080f"); due(a + .3, b + .2, 1.6, 2.5, .7, f || c); }
    function gomme(l, a, w, h){ due(l, a, w, h, 2.2, N); due(l + 1, a + h * .3, w - 2, .9, .4, "#454a5c"); due(l + 1, a + h * .62, w - 2, .9, .4, "#454a5c"); } // battistrada in vista
    function luci(l, a, w, h, r, f){ due(l - .5, a - .5, w + 1, h + 1, Math.min(r + .4, w / 2), "#0d0f16"); due(l, a, w, h, r, f); due(l + w * .3, a + h * .26, w * .5, h * .48, Math.min(w * .25, h * .24), f === F ? "#ffffff" : "#ff9a94"); }
    function linee(q, col, w){ x.strokeStyle = col || O; x.lineWidth = w || .8; [1, -1].forEach(function(s){ x.beginPath(); q.forEach(function(e, i){ x[i ? "lineTo" : "moveTo"](e[0], e[1] * s); }); x.stroke(); }); }
    function casco(a){ x.beginPath(); x.arc(a, 0, 3.1, 0, 7); x.fillStyle = L; x.fill(); mezzo(a + .6, 1.8, 4, .8, N); }
    var auto = [
    function(){ // Berlinetta: tonda, motore dietro, fianchi larghi
      due(9, 10, 11, 6, 2, N); due(-20, 10, 12, 6, 2, N);
      corpo([[27.2, 7, 6], [21, 13.8, 7], [6, 13, 9], [-10, 15.2, 9], [-24, 15.2, 6], [-27.2, 10, 3]]);
      vetri([[11, 6.5, 3], [5, 10, 4], [-9, 9.4, 4], [-17, 5, 2]], [[4, 6.6, 2], [-6, 6.6, 2]]);
      for(var i = 0; i < 3; i++) mezzo(-12.6 - i * 2.3, 1, 8 - i, .4, c);
      linee([[24, 4.5], [13, 8]]); linee([[20, 3], [14, 4.6]], N, 1.5); linee([[-2, 11.6], [-9, 13]], N, 1.6); specchi(6, 11.4); luci(19.5, 8.2, 4.6, 2.6, 1.2, F); luci(-26.6, 7.5, 1.8, 4, .8, R);
    },
    function(){ // Monoposto: ruote scoperte e due ali
      ala(24, 3.2, 30.4); ala(-27.2, 4.6, 26, c);
      gomme(9, 8.6, 11, 7.2); gomme(-22, 7.6, 13, 8.4); due(10, 14.8, 9, 1, .5, "#ffd21f"); due(-21, 15, 11, 1, .5, "#ffd21f");
      linee([[17, 3], [13, 11]], G, 1.2); linee([[10, 4], [14, 11]], G, 1.2); linee([[-19, 4], [-15, 10]], G, 1.4);
      corpo([[26, 1.8, 1.6], [8, 4, 6], [3, 9.4, 3], [-8, 9.4, 5], [-19, 4, 4], [-25, 3, 1]]);
      p([[8, 2.6, 2], [3, 4.2, 2], [-5, 3.6, 2]], N); casco(0); mezzo(-22, 14, 1.6, .7, L); mezzo(12, 11, 1.3, .6, L); due(-4, 5.6, 7, 2, .8, N); linee([[25, 1], [10, 2.6]], L, .9); linee([[6, 0], [3, 3.6], [-4, 4]], "#07080f", 1.2);
    },
    function(){ // Cuneo: tutta spigoli, muso a punta, abitacolo avanti
      due(8, 10, 10, 5, 1, N);
      corpo([[27.2, 2.4, .6], [17, 13, .8], [2, 13, .6], [-7, 15.2, .6], [-24, 15.2, .6], [-27.2, 12, .6]]);
      vetri([[16, 3.4, .5], [6, 9.6, .5], [-6, 8.6, .5], [-9, 6, .5]], [[5.4, 5.8, .5], [-5, 5.8, .5]]);
      p([[-10.5, 7.4, .4], [-24, 9.4, .4]], N); for(var i = 0; i < 4; i++) mezzo(-13.4 - i * 2.9, 1.3, 15, .2, c);
      linee([[26, 2], [15, 9.6], [7, 11.6]]); linee([[25, 1], [17, 3]], N, 1.3); specchi(9, 11, N); linee([[21, 7.6], [17.4, 11.4]], F, 1.8); linee([[-6, 11], [-13, 13]], N, 2); luci(-26.8, 4, 1.4, 8, .3, R);
    },
    function(){ // Muscolare: squadrata, cofano lungo, due strisce
      due(10, 10.6, 11, 5.4, 1.4, N); due(-21, 10.6, 11, 5.4, 1.4, N);
      corpo([[27.2, 13.4, 2.6], [22, 15.2, 2], [-3, 14.2, 3], [-11, 15.2, 2], [-22, 15.2, 2], [-27.2, 14.2, 2.4]]);
      due(-27.2, 1.6, 54.4, 3.8, .2, L);
      vetri([[4, 11.4, 2], [-3, 11, 2], [-14, 10.6, 2], [-20, 9.6, 2]], [[-2.4, 8.6, 1.4], [-13.4, 8.2, 1.4]]); due(-13.2, 1.6, 10.6, 3.8, .2, L);
      mezzo(9, 8, 6.4, 1.4, N); mezzo(10.2, 5.6, 4, .8, c); linee([[23.4, 0], [23.4, 13]], "rgba(0,0,14,.4)", .8); specchi(3, 13, c); mezzo(25.9, 1.3, 25, .5, "#e4e8ff"); mezzo(-27, 1.2, 26, .5, "#e4e8ff"); luci(24.4, 8, 2.4, 4.6, 1, F); luci(-26.8, 7, 1.6, 6.4, .4, R);
    },
    function(){ // Spider: senza tetto, due sedili
      due(9, 10.4, 11, 5.4, 2, N); due(-19, 10.4, 11, 5.4, 2, N);
      corpo([[27.2, 9, 7], [21, 14.4, 8], [12, 14.4, 8], [2, 12.4, 8], [-8, 15.2, 8], [-20, 15.2, 8], [-27.2, 11.5, 7]]);
      p([[7, 9, 3], [2, 11, 3], [-10, 10.4, 3]], N); via([[8.6, 9, 3], [3, 11.4, 1]]); x.fillStyle = "rgba(190,225,255,.85)"; x.fill(); p([[5.6, 7.8, 2], [2, 10.4, 1]], N);
      due(-8.6, 1.4, 8.6, 7, 2.4, "#c98b5a"); due(-8.6, 1.8, 2.8, 6.2, 1.2, "#8f5a34"); due(-14.6, 2.2, 5.4, 5.6, 2.4, c); due(-14.6, 2.2, 5.4, 5.6, 2.4, O);
      linee([[24, 3], [10, 5]]); linee([[-16, 0], [-16, 8]], "rgba(0,0,14,.4)", .8); linee([[-3.6, 3], [-3.6, 7]], "#e8b27e", 1); specchi(4.6, 12.2); luci(19, 9, 4.6, 3.4, 1.6, F); luci(-25.6, 7.4, 2, 4, .9, R);
    },
    function(){ // Prototipo: parafanghi separati, cupola piccola, pinna e ala larga
      ala(-27.2, 4, 30.4, N);
      corpo([[27.2, 12.6, 3], [23, 15.2, 4], [10, 15.2, 2], [6, 10.4, 2], [-6, 10.4, 2], [-10, 15.2, 2], [-22, 15.2, 2]]);
      [0, 1, 2].forEach(function(i){ due(12 + i * 2.8, 10.2, 1.6, 3.8, .4, N); due(-19 + i * 2.8, 10.2, 1.6, 3.8, .4, N); }); p([[25, 5, 2], [12, 7, 2]], N); p([[25.6, 2.6, 1.6], [10, 4.6, 2]], c);
      vetri([[10, 3.6, 3], [3, 5.6, 3], [-7, 4.4, 3]], [[2, 3.4, 2], [-6, 3, 2]]); mezzo(-15.6, 13, 1.4, .6, "#07080f"); mezzo(-15, 12, .7, .3, L); specchi(7.6, 7.6); luci(23.4, 9.8, 2.4, 4, 1, F); due(-4.6, 6.8, 9, 2, .8, N);
    },
    function(){ // Gran turismo: cofano lunghissimo, abitacolo tutto dietro
      due(11, 10, 10, 5, 2, N); due(-21, 10.6, 11, 5.4, 2, N);
      corpo([[27.2, 5.4, 5], [22, 11.6, 6], [6, 12, 9], [-8, 13, 6], [-14, 15.2, 6], [-23, 15.2, 5], [-27.2, 8, 5]]);
      vetri([[-1, 8, 3], [-6, 10.4, 3], [-17, 8.6, 4], [-24, 4.6, 2]], [[-7, 7, 2], [-16, 5.6, 2]]);
      linee([[25, 2.6], [1, 5.4]]); linee([[25, 1], [1, 1.8]], "rgba(0,0,14,.4)", .8); specchi(-.6, 11.2); linee([[14, 8.6], [8, 8.8]], N, 1.7); linee([[6, 9.2], [2, 9.4]], N, 1.7); luci(18.6, 7, 5, 2.4, 1.2, F); luci(-26.4, 4.6, 1.8, 3.8, .8, R);
    },
    function(){ // Barchetta: da corsa d'epoca, parafanghi a goccia, numero sul cofano
      corpo([[27.2, 5, 5], [22, 9.8, 4], [18, 15.2, 5], [8, 15.2, 5], [1, 9.4, 5], [-7, 10.4, 5], [-11, 15.2, 5], [-20, 15.2, 5], [-27.2, 5.6, 5]]);
      x.beginPath(); x.arc(14, 0, 5.8, 0, 7); x.fillStyle = "#07080f"; x.fill(); x.beginPath(); x.arc(14, 0, 5, 0, 7); x.fillStyle = W; x.fill(); mezzo(10.8, 6.4, 2, .3, N);
      p([[4, 4, 3], [0, 6.4, 3], [-7, 5.4, 3]], "#6b3f26"); linee([[5, 0], [4.2, 4], [1.4, 6.6]], "#d6ecff", 1.5); casco(-2); mezzo(-20, 12.4, 5, 2.5, c); mezzo(-20, 12.4, 5, 2.5, "rgba(255,255,255,.28)");
      luci(17.6, 9.2, 3.6, 3.6, 1.8, F); luci(-24, 7.4, 2, 2.6, 1, R); mezzo(23.6, 2.4, 6, 1.2, N); linee([[2, 11.6], [-8, 12.4]], "#e4e8ff", 1.6);
    },
    function(){ // Coupé: fari tondi, tetto nero che scende fino in coda
      due(10, 10, 10, 5, 2, N); due(-19, 11, 11, 5, 2, N);
      corpo([[27.2, 8.6, 7], [21, 12.8, 5], [6, 12, 6], [-9, 15.2, 7], [-21, 15.2, 8], [-27.2, 10, 6]]);
      vetro([[9, 7.6, 3], [3, 10.2, 3], [-9, 8.8, 5], [-23, 5, 3]]); specchi(4.6, 11.4); p([[3, 6.8, 2], [-8, 6.4, 3], [-15, 4.6, 2]], "#474e70");
      [["#0d0f16", 3.2], ["#e4e8ff", 2.7], [F, 2], [W, 1]].forEach(function(e){ [1, -1].forEach(function(s){ x.beginPath(); x.arc(20.6, 9 * s, e[1], 0, 7); x.fillStyle = e[0]; x.fill(); }); }); p([[24.6, 4.4, 2], [11.4, 5.6, 2]], "rgba(255,255,255,.2)"); for(var i = 0; i < 3; i++) mezzo(-16.6 - i * 2, 1, 6.4 - i * .6, .3, N); mezzo(-26.4, 1.6, 18, .7, R);
    },
    function(){ // Rally: corta e quadrata, coda bianca, fari in fila sul muso
      due(9, 10.2, 11, 5.8, 1, N); due(-22, 10.2, 11, 5.8, 1, N);
      corpo([[27.2, 12, 3], [23, 15.2, 2], [8, 15.2, 1.4], [6, 13.4, 1], [-8, 13.4, 1], [-10, 15.2, 1.4], [-25, 15.2, 2]]);
      p([[-6, 13.4, 0], [-8, 13.4, 1], [-10, 15.2, 1.4], [-25, 15.2, 2]], L); vetri([[9, 11, 1.6], [3, 11.6, 1], [-17, 11.4, 1], [-20, 10.4, 1]], [[3, 9.2, 1], [-16, 9.2, 1]]); p([[-7, 9.2, 0], [-16, 9.2, 1]], L);
      mezzo(-2.4, 4, 6, 1, N); mezzo(.6, 1, 5, .3, "#5a6078"); [-7.4, -2.5, 2.5, 7.4].forEach(function(o){ x.beginPath(); x.arc(23.6, o, 2.6, 0, 7); x.fillStyle = N; x.fill(); x.beginPath(); x.arc(23.8, o, 1.8, 0, 7); x.fillStyle = F; x.fill(); }); due(12, 2.4, 6.4, 1.6, .5, N); specchi(8, 12.4, N); ala(-27.2, 4, 25);
    },
    function(){ // Drift: cofano nero e alettone enorme staccato
      due(10, 9.6, 11, 6.4, 1.6, N); due(-19, 9.6, 11, 6.4, 1.6, N);
      corpo([[27.2, 10, 3], [22, 14.6, 3], [8, 13.6, 2], [-6, 13.6, 2], [-10, 14.8, 2], [-22, 14, 3]]);
      p([[25, 7.4, 2], [10, 9.6, 1]], N); due(14, 2.6, 5, 2.4, .8, c); vetri([[9, 9.6, 2], [2, 10.8, 2], [-9, 10, 2], [-15, 8.4, 2]], [[2, 8, 1.4], [-8, 7.4, 1.4]]);
      linee([[-14, 7], [-25, 7]], N, 2); ala(-27.2, 5, 30.4, N); mezzo(-25, 1.2, 26, .4, c); specchi(6.6, 11.6, N); linee([[-4, 11.4], [-1, 13]], N, 1.4); linee([[-7, 11.4], [-4, 13]], N, 1.4); luci(21.6, 9.6, 3.6, 3, .8, F);
    },
    function(){ // Hypercar: metà nera, cupola a goccia, pinne dietro
      corpo([[27.2, 4, 3], [24, 13, 4], [17, 15.2, 5], [11, 15.2, 5], [2, 11.4, 5], [-8, 14, 4], [-15, 15.2, 3], [-22, 15.2, 3], [-27.2, 13.6, .8], [-27.2, 11.4, .8], [-22.5, 6, 1]]);
      p([[3, 11.2, 2], [-8, 13.4, 4], [-19, 14.4, 3], [-24, 12, 1], [-21, 6, 1]], N); p([[14, 5, 5], [4, 8.6, 5], [-10, 5, 5], [-21, 1, .8]], c); vetri([[13, 4.6, 4], [5, 7.4, 4], [-5, 5.4, 4], [-9, 2.4, 2]], [[3.4, 3.6, 2], [-5, 2.6, 2]]);
      linee([[-7, 10.6], [-21, 11.6]], c, 2.2); linee([[22.6, 5.6], [18, 12]], F, 1.9); linee([[25, 2], [15, 7], [10, 11]], N, 1.4); specchi(7.4, 9.4, N); linee([[-22.8, 8], [-24.6, 12]], R, 1.7);
    },
    function(){ // Coda lunga: goccia aerodinamica, ruote coperte
      corpo([[27.2, 9, 8], [18, 15.2, 10], [2, 15.2, 10], [-14, 11, 16], [-27.2, 4.6, 2.4]]);
      mezzo(-27, 54, 4, .5, L); vetri([[16, 5, 4], [9, 9, 5], [-2, 7.6, 6], [-13, 3, 2]], [[8, 5.6, 3], [-3, 4.4, 3]]); mezzo(-3, 11, 3.4, .5, L);
      specchi(9.4, 11); x.beginPath(); x.arc(20.6, 0, 3.6, 0, 7); x.fillStyle = "#07080f"; x.fill(); x.beginPath(); x.arc(20.6, 0, 2.9, 0, 7); x.fillStyle = W; x.fill(); linee([[13, 13.4], [3, 13.4]], O, 1.4); linee([[-9, 11], [-18, 8.4]], O, 1.4); luci(20.4, 7.6, 3.8, 3.8, 1.9, F); luci(-26.8, 2.4, 1.4, 1.8, .4, R);
    },
    function(){ // Elettrica: capsula liscia, tutta vetro, luci a filo
      corpo([[27.2, 13, 9], [14, 15.2, 6], [-14, 15.2, 6], [-27.2, 13, 9]]);
      vetro([[19, 8, 7], [6, 11.6, 6], [-12, 11.4, 6], [-21, 7.4, 6]]); linee([[9, 14.2], [-9, 14.2]], "#7fe9ff", 1.1); p([[16, 5, 4], [4, 7.6, 4], [-1, 7.6, 1]], "rgba(130,190,255,.34)"); mezzo(-3, 1.4, 22, .5, c); mezzo(-13, 1.4, 20, .5, c);
      linee([[25, 0], [24.4, 6], [20, 11.6]], F, 1.7); linee([[-25, 0], [-24.4, 6], [-20, 11.6]], R, 1.7);
    },
    function(){ // Dragster: muso sottilissimo, gomme enormi dietro
      ala(-27.2, 4.4, 21); ala(24.4, 2.8, 13); due(18, 5, 6, 2.8, 1.2, N); due(-22.4, 7.25, 15.8, 8.8, 2.2, B); gomme(-21.6, 8.05, 14.2, 7.2);
      corpo([[26, 1.6, 1.4], [6, 3.4, 4], [-3, 6, 3], [-22, 5.6, 2]]); p([[4, 2.6, 1.6], [-3, 4, 1.6]], N); casco(-1); mezzo(-19, 11, 7, 1, G); for(var i = 0; i < 4; i++) due(-18.4 + i * 2.6, 3, 1.5, 4.4, .6, "#e4e8ff"); mezzo(-17, 7, 3.4, .8, N); mezzo(-11, 1.6, 3.4, .4, R); linee([[23, 1.4], [6, 2.6]], "#ff3b1f", .9); mezzo(8, 15, 1.3, .5, L);
    },
    function(){ // Hot rod: motore cromato in vista, parafanghi staccati
      gomme(9.6, 9.8, 11, 6.2); linee([[15, 2], [15, 11]], G, 1.6);
      ala(24.8, 2.4, 14, G); corpo([[25, 4, 1.6], [21, 5.4, 1], [4, 7.6, 1], [1, 12, 3], [-8, 15.2, 5], [-20, 15.2, 6], [-27.2, 9.4, 4]]);
      linee([[24, 5], [8, 6.4], [2, 9]], "#ff7a1f", 1.7); linee([[24, 5], [13, 5.6]], "#ffd23a", 1.3); mezzo(6, 14, 7.6, 1, N); for(var i = 0; i < 4; i++) due(7 + i * 3.2, 3.2, 2, 5, .8, "#e4e8ff"); mezzo(8, 10, 3.6, 1.4, G); [10.6, 15.4].forEach(function(o){ x.beginPath(); x.arc(o, 0, 2.1, 0, 7); x.fillStyle = "#e4e8ff"; x.fill(); x.beginPath(); x.arc(o, 0, 1.2, 0, 7); x.fillStyle = N; x.fill(); }); linee([[7, 8.8], [-3, 13.4]], "#e4e8ff", 1.6);
      vetri([[3, 7, 1], [-1, 9, 1], [-14, 8.4, 3], [-17, 6, 2]], [[-1, 6.6, 1], [-12.6, 6, 2]]); luci(-26, 5.6, 1.8, 3.4, .8, R); luci(21.4, 4.8, 3, 3.4, 1.4, F);
    },
    function(){ // SUV (Samu, 24/12): alto e squadrato, tetto lunghissimo con le barre, cofano corto
      due(9.6, 10.4, 11.4, 5.6, 1.6, N); due(-21.4, 10.4, 11.4, 5.6, 1.6, N);
      corpo([[27.2, 11, 3.6], [24.4, 15.2, 3], [10, 15.2, 1], [9, 14.6, 1], [-8.6, 14.6, 1], [-9.6, 15.2, 1], [-25, 15.2, 2], [-27.2, 13.6, 2]]);
      vetri([[13.6, 11, 2.4], [6, 12.4, 1.6], [-21, 12.2, 1.4], [-25, 11, 1.4]], [[3, 9.8, 1.6], [-22.6, 9.6, 1.4]]);
      [-4.4, -13].forEach(function(a){ linee([[a, 9.2], [a - .4, 12.2]], c, 1.4); }); mezzo(-6.2, 6.6, 9.4, 1.2, "#07080f"); mezzo(-5.6, 5.4, 8.2, .9, "#2b3557");
      due(-20.4, 7.5, 23, 1.5, .7, "#07080f"); due(-20, 7.7, 22.2, .9, .4, "#e4e8ff"); linee([[24.6, 8], [14.6, 9]]); mezzo(24.7, .8, 17, .3, "rgba(0,0,14,.4)"); mezzo(26, 1.1, 13, .5, "#e4e8ff"); specchi(10.4, 13); luci(23, 8.4, 2.8, 5, 1.1, F); luci(-26.8, 8, 1.8, 5.2, .6, R); mezzo(-27, 1, 13, .4, "#c9cfe2");
    },
    function(){ // Compatta (Samu, 24/12): corta e tonda, tetto nero a contrasto, coda a portellone
      due(9.4, 10.4, 10.6, 5.4, 2, N); due(-21, 10.6, 10.6, 5.4, 2, N);
      corpo([[27.2, 8.6, 3.9], [23.6, 15.2, 5], [6, 14.9, 5], [-8, 14.9, 5], [-23, 15.2, 5], [-27.2, 10.8, 3]]);
      p([[15.4, 9.6, 3], [6, 13, 3], [-18, 12.6, 3.6], [-25.4, 9, 3]], "#0b0c12"); vetro([[14.4, 9.2, 3], [5, 12, 2.4], [-15, 11.4, 2.4], [-18, 9.6, 2]]);
      var T = [[4, 10, 2], [-6, 10.2, 4], [-22, 8.2, 2.4]]; p(T, "#0b0c12"); p(T, sfuma(0, -9, 0, 9, [0, "rgba(255,255,255,0)", .2, "rgba(255,255,255,.3)", .42, "rgba(255,255,255,.05)", .6, "rgba(255,255,255,.12)", .8, "rgba(255,255,255,.34)", 1, "rgba(255,255,255,0)"]));
      linee([[-4.6, 9.8], [-5, 12.4]], "#0b0c12", 1.5); mezzo(-23.6, 1.5, 13, .7, "#39466f"); mezzo(-21.4, .7, 4, .3, R);
      linee([[24.4, 6.6], [16, 8.4]]); mezzo(25.4, 1.3, 11, .6, N); specchi(9, 13); luci(20.2, 8.6, 4.8, 2.7, 1.2, F); luci(-26.4, 6.4, 2, 5, .9, R);
    }];
    (auto[m] || auto[0])();
    var o = document.createElement("canvas"), y = o.getContext("2d"); o.width = t.width; o.height = t.height; // l'ombra ha la forma dell'auto
    y.globalAlpha = .4; y.drawImage(t, k, 3 * k); y.globalAlpha = 1; y.globalCompositeOperation = "source-in"; y.fillStyle = "#00000c"; y.fillRect(0, 0, o.width, o.height);
    y.globalCompositeOperation = "source-over"; y.drawImage(t, 0, 0); return o;
  }
  var pronte = {};
  return {chiaro:chiaro, tinte:tinte, lucida:lucida, col:col, nomi:nomi, modelli:modelli, fa:function(m, i, k){ var q = m + "," + i + "," + k; return pronte[q] || (pronte[q] = fa(m, col[i], k)); }};
})();
