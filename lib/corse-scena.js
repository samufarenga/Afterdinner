/* Il disegno della pista di GP DI·VANO, «Notturna» (scelta di Samu, 22/12): gara di notte coi fari, asfalto vero, muri con la luce in cima.
   Si disegna una volta sola sul fondo, quindi durante la gara non costa nulla. Solo sintassi vecchia e niente ctx.filter (browser delle TV): le luci sono sfumature.
   SCENA(c, larghezza in pixel, geometria di CORSE.geo, {griglia: posti, solo: true = solo la parte con la pista, senza la colonna della classifica, giorno: true = pista di giorno, posto: true = calcola solo SCENA.posto}) */
window.SCENA = function(c, px, G, op){
  op = op || {}; var W = CORSE.W, H = CORSE.H, SX = CORSE.SX, LARGA = CORSE.LARGA, MURO = CORSE.MURO, R = G.R, N = G.N, k = px / (op.solo ? W - SX : W), i, j, ALTO = 8, g, VIE = {}, SOLE = !!op.giorno;
  function T(notte, giorno){ return SOLE ? giorno : notte; } // ogni colore ha la sua versione di notte e di giorno
  function mod(a, n){ return ((a % n) + n) % n; }
  function pt(i, o){ // anche tra un punto e l'altro
    var a = Math.floor(i), f = i - a, r = R[mod(a, N)], q = R[mod(a + 1, N)], x = r.x + (q.x - r.x) * f, y = r.y + (q.y - r.y) * f, nx = -Math.sin(r.a) * (1 - f) - Math.sin(q.a) * f, ny = Math.cos(r.a) * (1 - f) + Math.cos(q.a) * f, l = Math.hypot(nx, ny) || 1;
    return [x + nx / l * o, y + ny / l * o]; }
  /* linee parallele alla pista: si calcolano una volta e si riusano (da, a: solo un tratto, per i ponti) */
  function via(o, da, a){
    var n = o + "|" + da + "|" + a, p = VIE[n], i, q; if(p) return p; p = VIE[n] = new Path2D();
    if(da == null){ for(i = 0; i < N; i++){ q = pt(i, o); i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); } p.closePath(); }
    else for(i = da; i <= a; i += .5){ q = pt(i, o); i > da ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); }
    return p; }
  function riga(x, o, col, w, dx, dy, da, a){ x.strokeStyle = col; x.lineWidth = w; if(dx || dy) x.translate(dx || 0, dy || 0); x.stroke(via(o, da, a)); if(dx || dy) x.translate(-(dx || 0), -(dy || 0)); }
  function banda(col, w, dx, dy){ riga(c, 0, col, w, dx, dy); }
  var ideale = new Path2D(); for(i = 0; i < N; i++) i ? ideale.lineTo(R[i].lx, R[i].ly) : ideale.moveTo(R[i].lx, R[i].ly); ideale.closePath();
  var seme = 7 + G.n.length * 31 + N; function caso(){ seme = (seme * 16807) % 2147483647; return seme / 2147483647; }
  /* distanza dalla pista, su una griglia di 10 px: serve a trovare posto per tribune, box, alberi e fari */
  var DW = 161, DD = new Float32Array(DW * 91), RA = 13; for(i = 0; i < DD.length; i++) DD[i] = 1e6;
  for(i = 0; i < N; i += 2){ var cx = Math.round(R[i].x / 10), cy = Math.round(R[i].y / 10); for(var yy = Math.max(0, cy - RA); yy <= Math.min(90, cy + RA); yy++) for(var xx = Math.max(0, cx - RA); xx <= Math.min(160, cx + RA); xx++){ var ux = xx * 10 - R[i].x, uy = yy * 10 - R[i].y, u2 = ux * ux + uy * uy; if(u2 < DD[yy * DW + xx]) DD[yy * DW + xx] = u2; } }
  function dist(x, y){ return Math.sqrt(DD[Math.max(0, Math.min(90, Math.round(y / 10))) * DW + Math.max(0, Math.min(160, Math.round(x / 10)))]) - 4; }
  function rett(x, y, w, h, r, f){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); if(f){ c.fillStyle = f; c.fill(); } }
  function grana(a){ var t = document.createElement("canvas"), x, d, i, l; t.width = t.height = 160; x = t.getContext("2d"); d = x.createImageData(160, 160); for(i = 0; i < 25600; i++){ l = caso() > .5 ? 255 : 0; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = l; d.data[i * 4 + 3] = Math.pow(caso(), 2.2) * a * 255; } x.putImageData(d, 0, 0); return c.createPattern(t, "repeat"); }
  function alone(x, y, r, col, forza){ var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(" + col + "," + forza + ")"); g.addColorStop(.25, "rgba(" + col + "," + forza * .5 + ")"); g.addColorStop(.55, "rgba(" + col + "," + forza * .14 + ")"); g.addColorStop(1, "rgba(" + col + ",0)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  c.setTransform(k, 0, 0, k, op.solo ? -SX * k : 0, 0); c.lineJoin = "round"; c.lineCap = "butt"; c.setLineDash([]); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";

  /* terreno: due gradoni appena accennati verso la pista */
  g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, T("#10163f", "#93cb84")); g.addColorStop(1, T("#070a20", "#78b772")); c.fillStyle = g; c.fillRect(0, 0, W, H);
  [[122, T("#121846", "#86c17b")], [92, T("#151c52", "#9bd18b")]].forEach(function(l){ banda(T("rgba(2,3,16,.35)", "rgba(30,85,50,.14)"), l[0] * 2 + 4, 0, 5); banda(l[1], l[0] * 2); });
  c.fillStyle = grana(.07); c.fillRect(0, 0, W, H);

  /* torri dei fari: lungo i muri, mai tra due strade troppo vicine */
  var fari = [], cose = [], n, x, y, q;
  for(i = 4; i < N; i += 3) for(j = -1; j <= 1; j += 2){ q = pt(i, j * (MURO + 13)); if(q[0] < SX + 14 || q[0] > W - 10 || q[1] < 20 || q[1] > H - 10 || dist(q[0], q[1]) < MURO + 5) continue; if(fari.every(function(f){ return Math.hypot(f[0] - q[0], f[1] - q[1]) > 128; })) fari.push([q[0], q[1], R[i].x, R[i].y]); }

  /* tribune (1), box e palazzine (2), alberi (3): solo dove c'è posto */
  function libero(x, y, w, h){ if(x - w < SX + 6 || x + w > W - 4 || y - h < 4 || y + h > H - 4) return false; for(var a = -1; a <= 1; a += .5) for(var b = -1; b <= 1; b += .5) if(dist(x + a * w, y + b * h) < MURO + 15) return false; return !cose.some(function(z){ return Math.abs(z.x - x) < z.w + w + 7 && Math.abs(z.y - y) < z.h + h + 9; }); }
  [[1, 124, 24], [1, 96, 22], [1, 64, 20], [2, 58, 26], [2, 44, 20], [2, 30, 17]].forEach(function(t){ for(var n = 0; n < 700; n++){ var x = SX + caso() * (W - SX), y = caso() * H; if(libero(x, y, t[1], t[2])) cose.push({t:t[0], x:x, y:y, w:t[1], h:t[2]}); if(t[0] === 1 && cose.length > 2) break; if(cose.length > 13) break; } });
  for(i = 0; i < 2200 && cose.length < 230; i++){ n = 5 + caso() * 7; x = SX + 8 + caso() * (W - SX - 12); y = caso() * H; if(dist(x, y) > MURO + 11 + n && !cose.some(function(z){ return z.t === 3 ? Math.hypot(z.x - x, z.y - y) < (z.w + n) * .8 : Math.abs(z.x - x) < z.w + n + 2 && Math.abs(z.y - y) < z.h + n + 4; })) cose.push({t:3, x:x, y:y, w:n, h:n, v:caso()}); }
  SCENA.posto = {G:G, cose:cose, fari:fari, giorno:SOLE}; // dove stanno alberi, tribune e fari: li riusa la moviola in 3D (lib/corse-moviola.js)
  if(op.posto) return; // serviva solo sapere dove stanno
  function tribuna(z){ var w = z.w * 2, n = Math.floor((z.h * 2 - 8) / 8.5), f, e, y; rett(z.x - z.w, z.y - z.h, w, z.h * 2, 3, T("#12173f", "#5673b5"));
    for(f = 0; f < n; f++){ y = z.y + z.h - 9 - f * 8.5; c.fillStyle = f % 2 ? T("#252e78", "#86a2dc") : T("#1f2768", "#7894d2"); c.fillRect(z.x - z.w + 2, y, w - 4, 7.6); for(e = z.x - z.w + 5; e < z.x + z.w - 4; e += 4.4) if(caso() < .86){ c.fillStyle = T(["#5f6cc4", "#7f8ce0", "#39459c", "#c9d2ff", "#ff7a9a", "#ffbe5c"], ["#eaf1ff", "#c3d4fa", "#3d569c", "#ffffff", "#ff7a9a", "#ffbe5c"])[Math.floor(Math.pow(caso(), 1.7) * 6)]; c.fillRect(e, y + 1.2 + caso() * 1.6, 2.6, 3.6); } }
    var g = c.createLinearGradient(0, z.y - z.h - 6, 0, z.y - z.h + 8); g.addColorStop(0, T("#aebcff", "#ffffff")); g.addColorStop(.25, T("#4c5ab8", "#eaf1ff")); g.addColorStop(1, T("#28316f", "#c2d2f2")); rett(z.x - z.w - 3, z.y - z.h - 6, w + 6, 13, 2.5, g); }
  function palazzo(z){ var al = 9, e, g = c.createLinearGradient(z.x - z.w, z.y - z.h, z.x + z.w, z.y + z.h); rett(z.x - z.w, z.y - z.h + al, z.w * 2, z.h * 2 - al, 2, T("#0f143a", "#6f8ac6"));
    for(e = z.x - z.w + 5; e < z.x + z.w - 6; e += 8){ c.fillStyle = caso() < .72 ? (caso() < .75 ? T("#ffd591", "#3f5a9e") : T("#cfe0ff", "#dfeaff")) : T("#1d2558", "#4c67ab"); c.fillRect(e, z.y + z.h - al + 2, 4.6, 4.4); }
    g.addColorStop(0, T("#2a347e", "#fbfcff")); g.addColorStop(1, T("#1a2158", "#dbe6fb")); rett(z.x - z.w, z.y - z.h - al + 4, z.w * 2, z.h * 2 - 6, 2, g); c.strokeStyle = T("rgba(160,180,255,.45)", "rgba(255,255,255,.9)"); c.lineWidth = 1.1; rett(z.x - z.w + .6, z.y - z.h - al + 4.6, z.w * 2 - 1.2, z.h * 2 - 7.2, 2); c.stroke();
    c.fillStyle = T("#141a48", "#a9bfe8"); for(e = 0; e * 22 + 18 < z.w * 2 - 4; e++) c.fillRect(z.x - z.w + 8 + e * 22, z.y - z.h + 2, 10, 6); }
  function albero(z){ var r = z.w, g = c.createRadialGradient(z.x - r * .4, z.y - r * .6, r * .1, z.x, z.y, r * 1.1), e; g.addColorStop(0, z.v < .6 ? T("#26307a", "#58a565") : T("#2d2f80", "#6bb068")); g.addColorStop(1, z.v < .6 ? T("#0c1133", "#2b744b") : T("#0f1036", "#35804c")); c.fillStyle = g; c.beginPath();
    for(e = 0; e < 7; e++){ var q = e / 7 * 6.283 + z.v * 6, X = z.x + Math.cos(q) * r * .6, Y = z.y + Math.sin(q) * r * .6; c.moveTo(X + r * .45, Y); c.arc(X, Y, r * .45, 0, 7); } c.moveTo(z.x + r * .7, z.y); c.arc(z.x, z.y, r * .7, 0, 7); c.fill(); c.fillStyle = T("rgba(130,150,255,.16)", "rgba(255,255,255,.2)"); c.beginPath(); c.arc(z.x - r * .32, z.y - r * .36, r * .38, 0, 7); c.fill(); }
  cose.forEach(function(z){ c.fillStyle = T("rgba(2,3,15,.4)", "rgba(20,62,48,.32)"); if(z.t === 3){ c.beginPath(); c.arc(z.x + z.w * .3, z.y + z.w * .55, z.w * .95, 0, 7); c.fill(); } else [[3, 6], [6, 11]].forEach(function(o){ c.fillRect(z.x - z.w + o[0], z.y - z.h + o[1], z.w * 2, z.h * 2); }); });
  cose.sort(function(a, b){ return a.y + a.h - b.y - b.h; }).forEach(function(z){ (z.t === 1 ? tribuna : z.t === 2 ? palazzo : albero)(z); });

  /* strada: via di fuga blu, riga bianca, asfalto con la grana, venature nel verso di marcia, gomma sulla linea ideale. da, a = solo un tratto (ponti) */
  var punti = grana(.13);
  function strada(da, a){
    var ponte = da != null; [[T("#1b2466", "#6f91d8"), MURO * 2 + 2], [T("#222d7c", "#86a6e6"), MURO * 2 - 8], [T("#1a2263", "#7899de"), MURO * 2 - 22], [T("#eef2ff", "#ffffff"), LARGA * 2 + 4], [ponte ? T("#20254a", "#434a68") : T("#1b1f3a", "#3a405c"), LARGA * 2], [ponte ? T("#252a50", "#4a5170") : T("#1f2341", "#414864"), LARGA * 2 - 26], [punti, LARGA * 2]].forEach(function(q){ riga(c, 0, q[0], q[1], 0, 0, da, a); });
    if(!ponte){ for(var i = 0; i < 16; i++){ c.setLineDash([40 + caso() * 160, 60 + caso() * 300]); c.lineDashOffset = caso() * 900; riga(c, Math.round((caso() * 2 - 1) * (LARGA - 5)), i % 2 ? "rgba(255,255,255,.035)" : "rgba(0,0,12,.13)", 1 + caso() * 3); } c.setLineDash([]); }
    var l = ideale; if(ponte){ l = new Path2D(); for(i = da; i <= a; i++){ var z = R[mod(i, N)]; i > da ? l.lineTo(z.lx, z.ly) : l.moveTo(z.lx, z.ly); } }
    [[34, .09], [24, .11], [15, .13], [8, .1]].forEach(function(w){ c.strokeStyle = "rgba(3,4,16," + w[1] + ")"; c.lineWidth = w[0]; c.stroke(l); }); }
  banda(T("rgba(1,2,12,.45)", "rgba(20,62,48,.34)"), MURO * 2 + 16, 2, 7); strada();

  /* cordoli: lunghi quanto la curva più l'ingresso e l'uscita, che nascono e muoiono sottili; strisce tutte uguali */
  function cordolo(da, a, lato){
    var L = [], s = 0, u = null, n = (a - da) * 5, i, v;
    for(i = 0; i <= n; i++){ v = da + (a - da) * i / n; var q = pt(v, lato * LARGA); if(u) s += Math.hypot(q[0] - u[0], q[1] - u[1]); u = q; L.push([v, s]); }
    function largo(x){ var m = Math.min(1, Math.min(x, s - x) / 34); return 9 * (.35 + .65 * Math.sin(m * Math.PI / 2)); }
    function posto(x){ var i = 0; while(i < L.length - 2 && L[i + 1][1] < x) i++; var f = (x - L[i][1]) / ((L[i + 1][1] - L[i][1]) || 1); return L[i][0] + (L[i + 1][0] - L[i][0]) * f; }
    function pezzo(x0, x1, col, dy, extra){ c.beginPath(); var n = Math.max(2, Math.ceil((x1 - x0) / 5)), i, x, p;
      for(i = 0; i <= n; i++){ p = pt(posto(x0 + (x1 - x0) * i / n), lato * (LARGA - 1)); i ? c.lineTo(p[0], p[1] + dy) : c.moveTo(p[0], p[1] + dy); }
      for(i = n; i >= 0; i--){ x = x0 + (x1 - x0) * i / n; p = pt(posto(x), lato * (LARGA - 1 + largo(x) + extra)); c.lineTo(p[0], p[1] + dy); } c.closePath(); c.fillStyle = col; c.fill(); }
    if(s < 60) return; var m = Math.max(5, Math.round(s / 13)); if(m % 2 === 0) m++; // dispari: comincia e finisce col rosso
    pezzo(0, s, "rgba(3,4,18,.5)", 2.5, 1);
    for(i = 0; i < m; i++) pezzo(s * i / m, s * (i + 1) / m, i % 2 ? "#eef1ff" : "#e62f5f", 0, 0);
    c.beginPath(); L.forEach(function(q, i){ var p = pt(q[0], lato * (LARGA - 1 + largo(q[1]) * .7)); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1.2; c.stroke();
  }
  CORSE.cordoli(G).forEach(function(q){ cordolo(q[0], q[1], q[2]); });

  /* griglia e traguardo */
  c.strokeStyle = "rgba(235,240,255,.75)"; c.lineWidth = 2;
  for(i = 0; i < (op.griglia || 12); i++){ var r = R[mod(-3 - i * 4, N)], s = i % 2 ? 20 : -20; c.save(); c.translate(r.x - Math.sin(r.a) * s, r.y + Math.cos(r.a) * s); c.rotate(r.a); c.beginPath(); c.moveTo(17, -13); c.lineTo(25, -13); c.lineTo(25, 13); c.lineTo(17, 13); c.stroke(); c.restore(); }
  var p = R[1]; c.save(); c.translate(p.x, p.y); c.rotate(p.a);
  for(i = 0; i < 3; i++) for(j = 0; j < 14; j++){ c.fillStyle = (i + j) % 2 ? "#f3f5ff" : "#0b0d22"; c.fillRect(i * 7 - 8, j * LARGA / 7 - LARGA, 7, LARGA / 7 + .4); }
  c.restore();

  /* luce dei fari sull'asfalto, più buio verso i bordi dello schermo */
  if(!SOLE){ c.globalCompositeOperation = "screen"; fari.forEach(function(f){ alone(f[2] * .62 + f[0] * .38, f[3] * .62 + f[1] * .38, 150, "120,146,245", .4); }); c.globalCompositeOperation = "source-over";
  g = c.createRadialGradient(950, 430, 300, 950, 430, 900); g.addColorStop(0, "rgba(3,4,20,0)"); g.addColorStop(1, "rgba(3,4,20,.55)"); c.fillStyle = g; c.fillRect(0, 0, W, H); }

  /* muri con un'altezza: ombra per terra, parete che sale, bordo chiaro acceso in cima */
  function muri(da, a, cima, filo, luce){
    var S = [-1, 1], o = MURO + 1; S.forEach(function(s){ riga(c, s * o, T("rgba(1,2,12,.5)", "rgba(30,50,105,.38)"), 7, 1, 5, da, a); });
    for(var j = 0; j <= ALTO; j += 2) S.forEach(function(s){ riga(c, s * o, j < 3 ? T("#1b2358", "#7f97cc") : j < 6 ? T("#242e70", "#a3b8e4") : T("#2e3a88", "#c0d0f2"), 4.5, 0, -j, da, a); });
    S.forEach(function(s){ riga(c, s * o, cima, 3.6, 0, -ALTO - .4, da, a); riga(c, s * o, filo, 1.2, 0, -ALTO - 1.2, da, a); });
    if(SOLE) return; c.globalCompositeOperation = "lighter"; [[24, .045], [17, .06], [11, .09], [6, .12]].forEach(function(w){ S.forEach(function(s){ riga(c, s * o, "rgba(" + luce + "," + w[1] + ")", w[0], 0, -ALTO - 1, da, a); }); }); c.globalCompositeOperation = "source-over"; }
  muri(null, null, T("#7c8fe0", "#eef3ff"), T("#dfe6ff", "#ffffff"), "74,102,255");

  /* ponti: il tratto alto si ridisegna sopra quello basso, con la sua ombra, lo spessore e le spallette accese d'arancio */
  G.ponti.forEach(function(B){ var da = B.da, a = B.a;
    [[34, 20, .2], [22, 15, .24], [12, 10, .3]].forEach(function(q){ riga(c, 0, T("rgba(1,2,14,", "rgba(30,50,105,") + q[2] + ")", MURO * 2 + q[0], 0, q[1], da + 1, a - 1); });
    for(j = 9; j > 0; j -= 1.5) riga(c, 0, j > 4 ? T("#141a4a", "#6a83bd") : T("#1f2868", "#8ea6d9"), MURO * 2 + 6, 0, j, da, a);
    strada(da, a);
    [da + .5, a - .5].forEach(function(i){ var u = pt(i, -LARGA), v = pt(i, LARGA); c.beginPath(); c.moveTo(u[0], u[1]); c.lineTo(v[0], v[1]); c.strokeStyle = "rgba(200,206,255,.35)"; c.lineWidth = 3; c.stroke(); }); // giunti
    muri(da, a, "#ffa41b", "#ffe2b5", "255,140,30");
  });

  /* i fari accesi, mai bianchi pieni: abbagliavano (Samu, 23/12). Di giorno le torri non ci sono */
  if(SOLE) return;
  fari.forEach(function(f){ c.strokeStyle = "#5a68b8"; c.lineWidth = 2; c.beginPath(); c.moveTo(f[0], f[1]); c.lineTo(f[0], f[1] - 13); c.stroke(); rett(f[0] - 7, f[1] - 18, 14, 5, 1.5, "#a0addf"); });
  c.globalCompositeOperation = "lighter"; fari.forEach(function(f){ alone(f[0], f[1] - 15, 33, "170,190,250", .52); }); c.globalCompositeOperation = "source-over";
};
/* il contorno del ponte B, da usare come maschera: chi passa sotto ci sparisce dietro */
SCENA.ponte = function(x, G, B){
  var R = G.R, N = G.N, w = CORSE.MURO + 5, i, r, L = [];
  for(i = B.da; i <= B.a; i++){ r = R[(i % N + N) % N]; L.push([r.x + Math.sin(r.a) * w, r.y - Math.cos(r.a) * w]); }
  for(i = B.a; i >= B.da; i--){ r = R[(i % N + N) % N]; L.push([r.x - Math.sin(r.a) * w, r.y + Math.cos(r.a) * w]); }
  x.beginPath(); [9, 0, -11].forEach(function(d){ L.forEach(function(q, i){ i ? x.lineTo(q[0], q[1] + d) : x.moveTo(q[0], q[1] + d); }); x.closePath(); });
};
