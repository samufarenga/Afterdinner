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
    punti:function(r){ return r * 3 >= 2 ? 3 : r * 3 >= 1 ? 2 : 1; }, barra:"<b>1 punto</b><b>2 punti</b><b>3 punti</b><i></i>",
    /* elenco di nomi che resta corto anche in 12: i primi, poi «e altri 7» */
    nomi:function(l, n){ return l.length <= n + 1 ? l.join(", ") : l.slice(0, n).join(", ") + " e altri " + (l.length - n); }};
  /* «Come si gioca»: le stesse quattro scene sulla TV (tutte insieme) e sul telefono (una alla volta). Misure in em: la grandezza la decide chi le mostra */
  var GATTO = "<svg viewBox='0 0 60 60'><path pathLength='1' d='M18 32A12 12 0 1 0 42 32A12 12 0 1 0 18 32M20 26L21 13L28 21M32 21L39 13L40 26M25 31v1M35 31v1M28 36l2 2 2-2M8 33h12M40 33h12M10 39l10-3M50 39l-10-3'/></svg>";
  TELA.regole = function(tempo){ var a = tempo / 3, b = a * 2; return [
    {t:"Uno disegna", d:"Vede la parola sul suo telefono e la disegna. Niente lettere né numeri.", v:'<div class="r-tel"><b>GATTO</b><div class="r-fog">' + GATTO + "</div></div>"},
    {t:"Si vede sulla TV", d:"Il disegno nasce in diretta: gli altri lo guardano, tratto per tratto.", v:'<div class="r-tv"><div class="r-fog">' + GATTO + "</div></div>"},
    {t:"Scrivete cosa vedete", d:"Dal telefono, quante volte volete. Il primo che indovina chiude il turno.", v:'<div class="r-ris"><span>cane</span><span>topo</span><span class="ok">gatto</span></div>'},
    {t:"Più veloci, più punti", d:"3 punti entro " + a + " secondi, 2 entro " + b + ", poi 1. Chi disegna ne prende 1 se qualcuno indovina.", v:'<div class="r-pt"><span><b>3</b><small>entro ' + a + ' s</small></span><span><b>2</b><small>entro ' + b + ' s</small></span><span><b>1</b><small>entro ' + tempo + " s</small></span></div>"}]; };
  TELA.cssRegole = ".r-tel{width:5.6em;height:9.4em;border-radius:1em;background:#06071e;border:.22em solid #5a52b8;padding:.55em .45em;text-align:center}.r-tel b{display:block;font-size:.95em;line-height:1.3;color:#ffa41b;margin-bottom:.35em}.r-fog{background:#fff9ec;border-radius:.6em;overflow:hidden}.r-tel .r-fog{height:6.4em}.r-fog svg{display:block;width:auto;height:100%;margin:0 auto}" +
    ".r-tel svg{width:100%}.r-tv{position:relative;width:12.4em;height:7.4em;border-radius:.8em;background:#06071e;border:.22em solid #5a52b8;padding:.45em}.r-tv .r-fog{height:100%}.r-tv:after{content:'';position:absolute;left:32%;width:36%;bottom:-1.05em;height:.5em;border-radius:.3em;background:#5a52b8}" +
    ".r-fog path{fill:none;stroke:#1d1b2e;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;animation:r-dis 2.4s ease-in-out .5s both}@keyframes r-dis{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}" +
    ".r-ris span{display:block;width:8.4em;margin:.35em 0;border-radius:1.1em;line-height:2.1;background:rgba(255,255,255,.14);color:#d9d2ff;font-weight:700;text-align:center;animation:r-su .4s ease-out both}.r-ris span:nth-child(2){animation-delay:.7s}.r-ris span.ok{background:#14d494;color:#14103a;animation-delay:1.4s}" +
    ".r-pt{display:flex}.r-pt span{display:block;width:3.9em;margin:0 .25em;padding:.55em 0 .7em;border-radius:.9em;background:#14d494;color:#14103a;font-weight:700;text-align:center;line-height:1;animation:r-su .4s ease-out both}.r-pt span:nth-child(2){background:#ffa41b;animation-delay:.5s}.r-pt span:nth-child(3){background:#ff3d72;color:#fff;animation-delay:1s}.r-pt b{display:block;font-size:2.4em}.r-pt small{display:block;font-size:.72em;margin-top:.6em;white-space:nowrap}" +
    "@keyframes r-su{from{opacity:0;transform:translateY(.8em)}to{opacity:1;transform:none}}";
})();
