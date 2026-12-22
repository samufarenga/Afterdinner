/* Le macchinine delle corse sulla TV, viste dall'alto: stessi colori e modelli sulla TV (tv.html) e sul telefono (volante.html).
   Solo sintassi vecchia: gira anche sui browser delle TV. I modelli cambiano solo l'aspetto, non le prestazioni. */
window.AUTO = (function(){
  var col = ["#ff3b30", "#22c4ff", "#ffd21f", "#14d494", "#ff8f1f", "#a96bff", "#ff7ac0", "#f3f1ff", "#4b6bff", "#b8f02c", "#c07f45", "#98a0bd"];
  var nomi = ["rossa", "azzurra", "gialla", "verde", "arancione", "viola", "rosa", "bianca", "blu", "lime", "bronzo", "grigia"];
  var modelli = ["Sportiva", "Formula", "Fuoristrada", "Maggiolina"];
  /* tela 64x44 moltiplicata per k, muso a destra, centro al centro */
  function fa(m, c, k){
    var t = document.createElement("canvas"); t.width = 64 * k; t.height = 44 * k; var x = t.getContext("2d"); x.scale(k, k); x.translate(32, 22);
    function rr(l, a, w, h, r, f){ x.beginPath(); x.moveTo(l + r, a); x.arcTo(l + w, a, l + w, a + h, r); x.arcTo(l + w, a + h, l, a + h, r); x.arcTo(l, a + h, l, a, r); x.arcTo(l, a, l + w, a, r); x.fillStyle = f; x.fill(); }
    var N = "#14151b", V = "#1c2233", L = "rgba(255,255,255,.75)", F = "#fff6c2", S = "rgba(0,0,12,.4)";
    if(m === 1){ // monoposto a ruote scoperte
      rr(-26, -8, 54, 22, 8, S);
      rr(-22, -20, 14, 11, 3, N); rr(-22, 9, 14, 11, 3, N); rr(10, -19, 12, 10, 3, N); rr(10, 9, 12, 10, 3, N);
      rr(-16, -14, 3, 28, 1, "#8d93b5"); rr(15, -13, 3, 26, 1, "#8d93b5");
      rr(-31, -14, 7, 28, 2, "#fff"); rr(-30, -13, 5, 26, 2, c); rr(24, -15, 7, 30, 2, "#fff"); rr(25, -14, 5, 28, 2, c);
      rr(-26, -8, 54, 16, 7, "#fff"); rr(-24, -10, 26, 20, 7, "#fff"); rr(-23, -9, 24, 18, 6, c); rr(-24, -6, 50, 12, 6, c); rr(4, -2, 22, 4, 2, L); rr(2, -4, 6, 8, 3, V);
    } else if(m === 2){ // fuoristrada squadrato con la ruota di scorta
      rr(-26, -13, 56, 34, 7, S);
      rr(-22, -20, 15, 40, 4, N); rr(8, -20, 15, 40, 4, N);
      rr(-32, -7, 6, 14, 3, N); rr(-27, -16, 55, 32, 6, "#fff"); rr(-25, -14, 51, 28, 4, c);
      rr(8, -12, 6, 24, 2, V); rr(-23, -11, 4, 22, 2, V); rr(-17, -12, 23, 24, 3, c); rr(-15, -13, 19, 3, 1, L); rr(-15, 10, 19, 3, 1, L);
      rr(17, -9, 7, 18, 2, "rgba(0,0,0,.14)"); rr(24, -13, 4, 7, 2, F); rr(24, 6, 4, 7, 2, F);
    } else if(m === 3){ // tondeggiante
      rr(-22, -12, 48, 30, 14, S);
      rr(-18, -17, 11, 34, 4, N); rr(7, -17, 11, 34, 4, N);
      rr(-25, -13, 50, 26, 13, "#fff"); rr(-23, -11, 46, 22, 11, c); rr(-20, -15, 15, 30, 7, c); rr(5, -15, 14, 30, 7, c);
      rr(5, -9, 5, 18, 3, V); rr(-17, -7, 4, 14, 2, V); rr(-13, -10, 17, 20, 8, c); rr(12, -1, 10, 2, 1, L);
      rr(16, -12, 5, 6, 3, F); rr(16, 6, 5, 6, 3, F);
    } else { // sportiva con alettone e striscia
      rr(-26, -12, 56, 32, 10, S);
      rr(-21, -18, 14, 36, 3, N); rr(10, -17, 13, 34, 3, N);
      rr(-27, -14, 57, 28, 11, "#fff"); rr(-25, -12, 53, 24, 9, c); rr(-25, -3, 53, 6, 2, L);
      rr(8, -9, 7, 18, 3, V); rr(-17, -8, 4, 16, 2, V); rr(-12, -9, 19, 18, 5, c); rr(-31, -15, 7, 30, 3, V);
      rr(23, -10, 4, 6, 2, F); rr(23, 4, 4, 6, 2, F);
    }
    return t;
  }
  var pronte = {};
  return {col:col, nomi:nomi, modelli:modelli, fa:function(m, i, k){ var q = m + "," + i + "," + k; return pronte[q] || (pronte[q] = fa(m, col[i], k)); }};
})();
