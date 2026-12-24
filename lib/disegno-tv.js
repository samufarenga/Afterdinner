/* Gioco di disegno sulla TV: foglio, colori e tratti uguali sulla TV (tv-disegno.html) e sul telefono (disegna.html).
   Lo carica anche la TV: solo sintassi vecchia (ES2015). Il foglio è 7:6: x da 0 a 1000, y da 0 a TELA.alto.
   Un tratto è {c: colore, s: spessore, p: [x0, y0, x1, y1, ...]}. */
(function(){
  var ALTO = 857;
  /* disegna i punti da «da» (quanti ce ne sono già sul foglio) ad «a», smussando gli angoli */
  function tratto(g, k, st, da, a){
    var p = st.p, i; if(a <= da) return;
    function mx(j){ return (p[2 * j - 2] + p[2 * j]) / 2 * k; }
    function my(j){ return (p[2 * j - 1] + p[2 * j + 1]) / 2 * k; }
    g.strokeStyle = st.c; g.lineWidth = st.s * k; g.lineCap = g.lineJoin = "round"; g.beginPath();
    if(da < 2) g.moveTo(p[0] * k, p[1] * k); else g.moveTo(mx(da - 1), my(da - 1));
    for(i = Math.max(1, da); i < a; i++) if(i === 1) g.lineTo(mx(1), my(1)); else g.quadraticCurveTo(p[2 * i - 2] * k, p[2 * i - 1] * k, mx(i), my(i));
    g.lineTo(p[2 * a - 2] * k + (a === 1 ? .1 : 0), p[2 * a - 1] * k); g.stroke();
  }
  function foglio(g, lato, tratti){ g.fillStyle = "#fff9ec"; g.fillRect(0, 0, lato, lato * ALTO / 1000); tratti.forEach(function(st){ tratto(g, lato / 1000, st, 0, st.p.length / 2); }); }
  window.TELA = {tratto:tratto, foglio:foglio, alto:ALTO, carta:"#fff9ec", spessori:[9, 20, 44], gomma:70,
    inks:["#1d1b2e", "#9aa0a6", "#8d5a35", "#f2c79b", "#e53935", "#ff3d72", "#ff9ecb", "#ffa41b", "#ffd600", "#14b886", "#0b6e4f", "#26c6da", "#3d8bff", "#1a3fa0", "#8e44ef"],
    gente:["#ffa41b", "#ff3d72", "#14d494", "#22c4ff", "#b18cff", "#ffd21f", "#ff8a5c", "#9fe870", "#5b9dff", "#ff9bd6", "#e9e4ff", "#d3a679"],
    /* punti di chi indovina, come in Scarabocchi di coppia: 3 nel primo terzo del tempo, 2 nel secondo, 1 nell'ultimo. r = quanto tempo resta, da 1 a 0 */
    punti:function(r){ return r * 3 >= 2 ? 3 : r * 3 >= 1 ? 2 : 1; }, barra:["", "uno", "due", ""],
    /* elenco di nomi che resta corto anche in 12: i primi, poi «e altri 7» */
    nomi:function(l, n){ return l.length <= n + 1 ? l.join(", ") : l.slice(0, n).join(", ") + " e altri " + (l.length - n); }};
})();
