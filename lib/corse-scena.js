/* Il disegno della pista di Racing: tutto nei blu dell'app, con la luce dall'alto e i muri che hanno un'altezza.
   Si disegna una volta sola sul fondo, quindi durante la gara non costa nulla. Solo sintassi vecchia (browser delle TV).
   SCENA(c, larghezza in pixel, geometria di CORSE.geo, {griglia: posti, solo: true = solo la parte con la pista, senza la colonna della classifica}) */
window.SCENA = function(c, px, G, op){
  var W = CORSE.W, H = CORSE.H, LARGA = CORSE.LARGA, MURO = CORSE.MURO, R = G.R, N = G.N, k = px / (op && op.solo ? CORSE.W - CORSE.SX : CORSE.W), i, j, ALTO = 9; op = op || {};
  function mod(a, n){ return ((a % n) + n) % n; }
  function pt(i, o){ // anche tra un punto e l'altro
    var a = Math.floor(i), f = i - a, r = R[mod(a, N)], q = R[mod(a + 1, N)], x = r.x + (q.x - r.x) * f, y = r.y + (q.y - r.y) * f, nx = -Math.sin(r.a) * (1 - f) - Math.sin(q.a) * f, ny = Math.cos(r.a) * (1 - f) + Math.cos(q.a) * f, l = Math.hypot(nx, ny) || 1;
    return [x + nx / l * o, y + ny / l * o]; }
  function tratto(o, dx, dy, da, a){ c.beginPath(); for(var i = da; i <= a; i += .5){ var q = pt(i, o); i > da ? c.lineTo(q[0] + dx, q[1] + dy) : c.moveTo(q[0] + dx, q[1] + dy); } }
  function giroP(o, dx, dy){ c.beginPath(); for(var i = 0; i < N; i++){ var q = pt(i, o); i ? c.lineTo(q[0] + dx, q[1] + dy) : c.moveTo(q[0] + dx, q[1] + dy); } c.closePath(); }
  function banda(col, w, dx, dy){ giroP(0, dx || 0, dy || 0); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
  function curva(i){ var s = 0; for(var j = -2; j <= 2; j++) s += R[mod(i + j, N)].c; return s / 5; }
  var seme = 7 + G.n.length * 31 + N; function caso(){ seme = (seme * 16807) % 2147483647; return seme / 2147483647; }
  c.setTransform(k, 0, 0, k, op.solo ? -CORSE.SX * k : 0, 0); c.lineJoin = "round"; c.lineCap = "butt"; c.setLineDash([]);

  /* terreno: gradoni che salgono verso la pista, ognuno con la sua ombra */
  var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1f2369"); g.addColorStop(1, "#0f1138"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  [[150, "#232877", "#1a1e5e"], [112, "#282e86", "#1e2269"], [82, "#2e3596", "#222775"]].forEach(function(l){
    banda("rgba(6,7,34,.16)", l[0] * 2 + 6, 0, 9); banda("rgba(6,7,34,.18)", l[0] * 2, 0, 5);
    var q = c.createLinearGradient(0, 0, 0, H); q.addColorStop(0, l[1]); q.addColorStop(1, l[2]); banda(q, l[0] * 2); });
  // luce morbida dall'alto
  g = c.createRadialGradient(W / 2, -80, 0, W / 2, -80, 900); g.addColorStop(0, "rgba(170,180,255,.16)"); g.addColorStop(1, "rgba(170,180,255,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H);

  /* alberelli e tribuna, solo dove c'è posto */
  function libero(x, y, r){ if(x < r || y < r + 6 || x > W - r || y > H - r) return false;
    for(var i = 0; i < N; i += 2) if(Math.hypot(R[i].x - x, R[i].y - y) < MURO + 12 + r) return false; return true; }
  var cose = [];
  (function(){ // tribuna lungo il rettilineo del traguardo
    for(var d = 0; d < 34; d++) for(var s = -1; s < 2; s += 2){ var i = mod(-6 + (d % 2 ? -1 : 1) * d * 2, N), r = R[i], q = pt(i, s * (MURO + 50)); if(Math.abs(Math.sin(r.a)) > .05) continue;
      var ok = true; for(var e = -110; e <= 110; e += 22) if(!libero(q[0] + e, q[1], 26)) ok = false; if(ok){ cose.push({y:q[1], x:q[0], t:1}); return; } } })();
  for(i = 0; i < 700 && cose.length < 46; i++){ var x = caso() * W, y = caso() * H, r = 9 + caso() * 11; if(!libero(x, y, r)) continue; var ok = true; cose.forEach(function(z){ if(z.t ? Math.abs(z.x - x) < 140 + r && Math.abs(z.y - y) < 44 + r : Math.hypot(z.x - x, z.y - y) < (z.r + r) * .82) ok = false; }); if(ok) cose.push({x:x, y:y, r:r, v:caso()}); }
  function rett(x, y, w, h, r, f){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fillStyle = f; c.fill(); }
  function tribuna(z){
    rett(z.x - 122, z.y - 20, 250, 50, 9, "rgba(5,6,30,.35)");
    for(var f = 3; f >= 0; f--){ var y = z.y + 14 - f * 13; rett(z.x - 122, y - 4, 244, 16, 5, "#171a52"); rett(z.x - 122, y - 8, 244, 15, 5, ["#4a53c0", "#525cca", "#5a65d4", "#636ede"][f]);
      for(var e = 0; e < 21; e++) if(caso() < .82){ c.fillStyle = ["#ffa41b", "#ff3d72", "#14d494", "#cfd4ff", "#8f98f0", "#8f98f0"][Math.floor(caso() * 6)]; c.beginPath(); c.arc(z.x - 111 + e * 11.1, y - 4 - caso() * 2, 3.4, 0, 7); c.fill(); } } }
  function albero(z){ var r = z.r, col = z.v < .55 ? ["#6d78ee", "#3a43a8"] : z.v < .85 ? ["#8b7bf5", "#4b3cab"] : ["#5aa0f5", "#2c5cb0"];
    c.fillStyle = "rgba(5,6,30,.3)"; c.beginPath(); c.ellipse(z.x + r * .45, z.y + r * .55, r * 1.05, r * .72, 0, 0, 7); c.fill();
    var g = c.createRadialGradient(z.x - r * .35, z.y - r * .75, r * .1, z.x, z.y - r * .3, r * 1.15); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; c.beginPath(); c.arc(z.x, z.y - r * .3, r, 0, 7); c.fill(); }
  cose.sort(function(a, b){ return a.y - b.y; }).forEach(function(z){ z.t ? tribuna(z) : albero(z); });

  /* strada: via di fuga, asfalto più chiaro al centro, riga bianca ai bordi, gommatura sulla linea ideale */
  banda("rgba(5,6,30,.3)", MURO * 2 + 14, 3, 7);
  banda("#343b9c", MURO * 2 + 4); banda("#3a42a8", MURO * 2 - 10);
  banda("#dfe3ff", LARGA * 2 + 5); banda("#15173f", LARGA * 2); banda("#191c49", LARGA * 2 - 16); banda("#1d2052", LARGA * 2 - 40);
  c.beginPath(); for(i = 0; i < N; i++) i ? c.lineTo(R[i].lx, R[i].ly) : c.moveTo(R[i].lx, R[i].ly); c.closePath(); c.strokeStyle = "rgba(6,7,28,.2)"; [30, 22, 12].forEach(function(w){ c.lineWidth = w; c.stroke(); });

  /* cordoli: lunghi quanto la curva più l'ingresso e l'uscita, che nascono e muoiono sottili; strisce tutte uguali */
  function cordolo(da, a, lato){
    var L = [], s = 0, u = null, n = (a - da) * 5, i, v;
    for(i = 0; i <= n; i++){ v = da + (a - da) * i / n; var q = pt(v, lato * LARGA); if(u) s += Math.hypot(q[0] - u[0], q[1] - u[1]); u = q; L.push([v, s]); }
    function largo(x){ var m = Math.min(1, Math.min(x, s - x) / 34); return 4.5 + 7.5 * Math.sin(m * Math.PI / 2); }
    function posto(x){ var i = 0; while(i < L.length - 2 && L[i + 1][1] < x) i++; var f = (x - L[i][1]) / ((L[i + 1][1] - L[i][1]) || 1); return L[i][0] + (L[i + 1][0] - L[i][0]) * f; }
    function pezzo(x0, x1, col, dy, extra){ c.beginPath(); var n = Math.max(2, Math.ceil((x1 - x0) / 5)), i, x, p;
      for(i = 0; i <= n; i++){ p = pt(posto(x0 + (x1 - x0) * i / n), lato * (LARGA - 1)); i ? c.lineTo(p[0], p[1] + dy) : c.moveTo(p[0], p[1] + dy); }
      for(i = n; i >= 0; i--){ x = x0 + (x1 - x0) * i / n; p = pt(posto(x), lato * (LARGA - 1 + largo(x) + extra)); c.lineTo(p[0], p[1] + dy); } c.closePath(); c.fillStyle = col; c.fill(); }
    if(s < 60) return; var m = Math.max(5, Math.round(s / 17)); if(m % 2 === 0) m++; // dispari: comincia e finisce col rosso
    pezzo(0, s, "rgba(5,6,30,.45)", 3.5, 1.5);
    for(i = 0; i < m; i++) pezzo(s * i / m, s * (i + 1) / m, i % 2 ? "#f6f7ff" : "#f2406f", 0, 0);
    // luce sul bordo alto: li fa sembrare in rilievo
    c.beginPath(); L.forEach(function(q, i){ var p = pt(q[0], lato * (LARGA - 1 + largo(q[1]) * .62)); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.strokeStyle = "rgba(255,255,255,.28)"; c.lineWidth = 2; c.stroke();
  }
  var S = [], ini = 0; for(i = 0; i < N; i++){ var q = curva(i); S.push(Math.abs(q) > .0036 ? (q > 0 ? 1 : -1) : 0); }
  while(ini < N && S[ini]) ini++;
  var tratti = [], da = -1, l = 0; for(i = ini; i <= ini + N; i++){ var v = i < ini + N ? S[mod(i, N)] : 0; if(v !== l){ if(l && i - da > 4) tratti.push([da, i - 1, l]); da = i; l = v; } }
  // dentro la curva, e fuori in uscita; due cordoli che si toccano dallo stesso lato diventano uno solo
  [-1, 1].forEach(function(lato){
    var u = []; tratti.forEach(function(t){ if(t[2] === lato) u.push([t[0] - 6, t[1] + 6]); else if(t[1] - t[0] > 9) u.push([t[1] - 2, t[1] + 14]); });
    u.sort(function(a, b){ return a[0] - b[0]; });
    if(u.length > 1 && u[u.length - 1][1] > u[0][0] + N - 9){ u[0][0] = u[u.length - 1][0] - N; u.pop(); }
    for(var i = 0; i < u.length; i++){ while(u[i + 1] && u[i + 1][0] < u[i][1] + 9){ u[i][1] = Math.max(u[i][1], u[i + 1][1]); u.splice(i + 1, 1); } cordolo(u[i][0], u[i][1], lato); }
  });

  /* griglia e traguardo */
  c.strokeStyle = "rgba(223,227,255,.6)"; c.lineWidth = 2.5; c.lineCap = "round";
  for(i = 0; i < (op.griglia || 12); i++){ var r = R[mod(-3 - i * 4, N)], s = i % 2 ? 20 : -20; c.save(); c.translate(r.x - Math.sin(r.a) * s, r.y + Math.cos(r.a) * s); c.rotate(r.a); c.beginPath(); c.moveTo(18, -13); c.lineTo(25, -13); c.lineTo(25, 13); c.lineTo(18, 13); c.stroke(); c.restore(); }
  var p = R[1]; c.save(); c.translate(p.x, p.y); c.rotate(p.a);
  for(i = 0; i < 3; i++) for(j = 0; j < 12; j++){ c.fillStyle = (i + j) % 2 ? "#f6f7ff" : "#0c0d2b"; c.fillRect(i * 8 - 8, j * LARGA / 6 - LARGA, 8, LARGA / 6 + .5); }
  c.restore();

  /* muri con un'altezza: prima l'ombra per terra, poi la parete che sale, in cima il bordo chiaro */
  [-1, 1].forEach(function(s){ giroP(s * (MURO + 1), 2, 6); c.strokeStyle = "rgba(5,6,30,.28)"; c.lineWidth = 9; c.stroke(); });
  for(j = 0; j <= ALTO; j += 1.5) [-1, 1].forEach(function(s){ giroP(s * (MURO + 2), 0, -j); c.strokeStyle = j < 3 ? "#3f48ad" : j < 6 ? "#4a54bf" : "#5661d0"; c.lineWidth = 5; c.stroke(); });
  [-1, 1].forEach(function(s){ giroP(s * (MURO + 2), 0, -ALTO - .5); c.strokeStyle = "#c6ccff"; c.lineWidth = 5; c.stroke(); giroP(s * (MURO + 2), 0, -ALTO - 1.6); c.strokeStyle = "#eef0ff"; c.lineWidth = 1.6; c.stroke(); });
  c.lineCap = "butt";

  /* ponte: il tratto alto si ridisegna sopra quello basso, con la sua ombra, lo spessore e le spallette */
  if(G.ponte){ var B = G.ponte.su, da = B - 10, a = B + 10;
    [[34, 20, .16], [22, 15, .2], [12, 10, .26]].forEach(function(q){ tratto(0, 0, q[1], da + 1, a - 1); c.strokeStyle = "rgba(4,5,26," + q[2] + ")"; c.lineWidth = MURO * 2 + q[0]; c.stroke(); });
    for(j = 9; j > 0; j -= 1.5){ tratto(0, 0, j, da, a); c.strokeStyle = j > 4 ? "#262b80" : "#333a9c"; c.lineWidth = MURO * 2 + 9; c.stroke(); }
    [["#343b9c", MURO * 2 + 9], ["#3a42a8", MURO * 2 - 10], ["#dfe3ff", LARGA * 2 + 5], ["#1a1d4c", LARGA * 2], ["#1f225a", LARGA * 2 - 16], ["#24286a", LARGA * 2 - 40]].forEach(function(q){ tratto(0, 0, 0, da, a); c.strokeStyle = q[0]; c.lineWidth = q[1]; c.stroke(); });
    c.beginPath(); for(i = da; i <= a; i++){ var z = R[mod(i, N)]; i > da ? c.lineTo(z.lx, z.ly) : c.moveTo(z.lx, z.ly); } c.strokeStyle = "rgba(6,7,28,.2)"; [30, 22, 12].forEach(function(w){ c.lineWidth = w; c.stroke(); });
    [da + .5, a - .5].forEach(function(i){ var u = pt(i, -LARGA), v = pt(i, LARGA); c.beginPath(); c.moveTo(u[0], u[1]); c.lineTo(v[0], v[1]); c.strokeStyle = "rgba(200,206,255,.35)"; c.lineWidth = 3; c.stroke(); }); // giunti
    for(j = 0; j <= ALTO; j += 1.5) [-1, 1].forEach(function(s){ tratto(s * (MURO + 2), 0, -j, da, a); c.strokeStyle = j < 3 ? "#3f48ad" : j < 6 ? "#4a54bf" : "#5661d0"; c.lineWidth = 5; c.stroke(); });
    [-1, 1].forEach(function(s){ tratto(s * (MURO + 2), 0, -ALTO - .5, da, a); c.strokeStyle = "#ffa41b"; c.lineWidth = 5; c.stroke(); tratto(s * (MURO + 2), 0, -ALTO - 1.6, da, a); c.strokeStyle = "#ffd9a0"; c.lineWidth = 1.6; c.stroke(); });
  }
};
/* il contorno del ponte, da usare come maschera: chi passa sotto ci sparisce dietro */
SCENA.ponte = function(x, G){
  var R = G.R, N = G.N, B = G.ponte.su, w = CORSE.MURO + 5, i, L = [];
  for(i = -10; i <= 10; i++){ var r = R[((B + i) % N + N) % N]; L.push([r.x + Math.sin(r.a) * w, r.y - Math.cos(r.a) * w]); }
  for(i = 10; i >= -10; i--){ r = R[((B + i) % N + N) % N]; L.push([r.x - Math.sin(r.a) * w, r.y + Math.cos(r.a) * w]); }
  x.beginPath(); [9, 0, -11].forEach(function(d){ L.forEach(function(q, i){ i ? x.lineTo(q[0], q[1] + d) : x.moveTo(q[0], q[1] + d); }); x.closePath(); });
};
