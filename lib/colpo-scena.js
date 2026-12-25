/* Colpo d'occhio sulla TV: la matita 3D che apre il gioco e annuncia chi disegna, e le matite distese dei giocatori.
   Solo sintassi vecchia, come tv-disegno.html. Immagini in lib/colpo: d0-d11 matite distese, s0-s11 matite che scrivono, una per colore
   di TELA.gente nello stesso ordine; se si aggiunge un colore servono anche le sue due immagini. */
(function(){
  var DOVE = "lib/colpo/", V = "?v=1", W = 1224, H = 534, cv, g, mat, giro = null, BLU = ["#0a3cb4", "#1f6dff", "#a9ccff"];
  function arco(x, y, r, a, b, n){ var p = [], i; for(i = 0; i <= n; i++){ var t = a + (b - a) * i / n; p.push([x + Math.cos(t) * r, y + Math.sin(t) * r]); } return p; }
  function palpebra(x0, x1, y, h, n){ var p = [], i; for(i = 0; i <= n; i++){ var u = i / n; p.push([x0 + (x1 - x0) * u, y - Math.sin(u * Math.PI) * h]); } return p; }
  function strada(p, n){ g.beginPath(); g.moveTo(p[0][0], p[0][1]); for(var i = 1; i < n; i++) g.lineTo(p[i][0], p[i][1]); g.stroke(); }
  /* inchiostro lucido: bordo scuro, colore, riflesso */
  function tubo(p, n, s, c){ if(n < 2) return; g.lineCap = g.lineJoin = "round"; g.strokeStyle = c[0]; g.lineWidth = s; strada(p, n); g.strokeStyle = c[1]; g.lineWidth = s * .74; strada(p, n); g.save(); g.translate(-s * .1, -s * .17); g.strokeStyle = c[2]; g.lineWidth = s * .16; strada(p, n); g.restore(); }
  function sfuma(h, k){ var a = parseInt(h.slice(1), 16), f = function(v){ return Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); }; return "rgb(" + f(a >> 16) + "," + f(a >> 8 & 255) + "," + f(a & 255) + ")"; }
  function punta(x, y){ mat.style.opacity = 1; mat.style.transform = "translate(" + (x / W * 63.75).toFixed(2) + "rem," + (y / H * 27.8).toFixed(2) + "rem)"; }
  function prendi(tav, c){ cv = tav.querySelector("canvas"); g = cv.getContext("2d"); mat = tav.querySelector(".penna"); mat.src = DOVE + "s" + c + ".webp" + V; g.clearRect(0, 0, W, H); }
  /* una sola animazione alla volta; si ferma da sé se la schermata non c'è più */
  function gira(f){ var t0 = 0, io = giro = function(t){ if(giro !== io || !document.body.contains(cv)){ if(giro === io){ giro = null; SUONI.traccia(0); } return; } t0 = t0 || t; if(f((t - t0) / 1000) === false) giro = null; else requestAnimationFrame(io); }; requestAnimationFrame(io); }

  /* apertura: la matita disegna un occhio, scrive il titolo e l'occhio sbatte. suono(nome), fine() quando è tutto scritto */
  function apre(tav, suono, fine){
    prendi(tav, 0); var cy = 190, O = [palpebra(332, 892, cy, 150, 60), palpebra(892, 332, cy, -128, 60), arco(612, cy, 84, -1.57, 4.75, 56), arco(612, cy, 15, -1.57, 11.1, 44)], tot = 0, da = .7, dur = 2.7, fatto = false; O.forEach(function(p){ tot += p.length; });
    var a = tav.querySelector(".titolo i"), b = a.firstChild; suono("luce");
    function scopri(k){ a.style.transform = "translateX(" + (-101 * (1 - k)).toFixed(2) + "%)"; b.style.transform = "translateX(" + (101 * (1 - k)).toFixed(2) + "%)"; } scopri(0);
    function batti(){ cv.classList.remove("batte"); void cv.offsetWidth; cv.classList.add("batte"); suono("occhio"); }
    gira(function(t){
      if(t < da) return;
      if(t < da + dur || !fatto){ var n = Math.min(tot, Math.floor((t - da) / dur * tot)), q = n, l = null; if(n >= tot) fatto = true; g.clearRect(0, 0, W, H); O.forEach(function(p, i){ var k = Math.min(p.length, q); if(k > 1){ tubo(p, k, i === 3 ? 44 : 27, BLU); l = p[k - 1]; } q -= Math.max(0, k); }); if(l) punta(l[0], l[1]); SUONI.traccia(.8 + .3 * Math.sin(t * 21)); return; }
      var v = t - da - dur; if(v < .35){ var e = O[3][44], u = v / .35; SUONI.traccia(0); punta(e[0] + (180 - e[0]) * u, e[1] + (455 - e[1]) * u); return; }
      v -= .35; if(v < 1.25){ scopri(v / 1.25); punta(180 + 870 * v / 1.25, 445 + 34 * Math.sin(v * 24)); SUONI.traccia(.9); return; }
      a.style.transform = b.style.transform = "none"; SUONI.traccia(0); mat.style.opacity = 0; suono("titolo"); setTimeout(function(){ batti(); setTimeout(batti, 330); }, 420); setTimeout(fine, 1700); return false;
    });
  }
  /* a chi tocca: un cerchio intorno alla faccia e una sottolineatura, con la matita del suo colore */
  function cerchia(tav, c, colore){
    prendi(tav, c); var A = arco(262, 267, 158, -1.2, 5.35, 70), K = [sfuma(colore, -.35), colore, sfuma(colore, .65)], S = []; for(var i = 0; i <= 46; i++) S.push([520 + i * 12.2, 372 + Math.sin(i * .55) * 7]);
    gira(function(t){ if(t < .5) return; t -= .5; var n = Math.floor(Math.min(1, t / 1.1) * 71), m = Math.floor(Math.max(0, Math.min(1, (t - 1.45) / .6)) * 47), u, e; g.clearRect(0, 0, W, H); tubo(A, n, 24, K); tubo(S, m, 18, K);
      if(t < 1.1){ e = A[Math.max(0, n - 1)]; punta(e[0], e[1]); SUONI.traccia(1); } else if(t < 1.45){ u = (t - 1.1) / .35; e = A[70]; punta(e[0] + (520 - e[0]) * u, e[1] + (372 - e[1]) * u); SUONI.traccia(0); }
      else if(t < 2.05){ e = S[Math.max(0, m - 1)]; punta(e[0], e[1]); SUONI.traccia(1); } else { SUONI.traccia(0); mat.style.opacity = 0; return false; } });
  }

  function sposta(q){ return "translateX(" + (-(1 - q) * 100).toFixed(2) + "%)"; }
  window.SCENA = {
    apre:apre, cerchia:cerchia, ferma:function(){ giro = null; SUONI.traccia(0); },
    tavola:function(dentro){ return '<div class="tav"><canvas width="' + W + '" height="' + H + '"></canvas>' + dentro + '<img class="penna" alt=""></div>'; },
    /* matita distesa, alta 2em: la gomma sta ferma, corpo e punta scorrono dietro. q = quanto è lunga, da 0 a 1; et = cosa c'è scritto sopra */
    lapis:function(c, et, q, cls){ return '<div class="lp ' + (cls || "") + '"><div class="ta"><div class="co" style="border-image-source:url(' + DOVE + "d" + c + ".webp" + V + ");transform:" + sposta(q) + '"></div></div><div class="go" style="background-image:url(' + DOVE + "d" + c + ".webp" + V + ')"></div><div class="et">' + et + "</div></div>"; },
    lunga:function(el, q){ el.querySelector(".co").style.transform = sposta(q); },
    /* tutte le immagini, prima di cominciare. Se una non arriva si va avanti lo stesso */
    carica:function(ok){ var l = ["studio.jpg", "tavola.jpg"], n, fatto = false, tieni = SCENA.tieni = [], i; for(i = 0; i < 12; i++) l.push("d" + i + ".webp", "s" + i + ".webp"); n = l.length; function fine(){ if(!fatto){ fatto = true; ok(); } }
      l.forEach(function(f){ var m = new Image(); m.onload = m.onerror = function(){ if(!--n) fine(); }; m.src = DOVE + f + V; tieni.push(m); }); setTimeout(fine, 8000); }
  };
})();
