/* Le piste di Racing: forma, linea ideale e velocità giuste. Usate dalla TV (tv.html) e dal telefono (volante.html, per la miniatura).
   Solo sintassi vecchia: gira anche sui browser delle TV.
   Ogni pista è un poligono di spigoli [x, y, raggio] in un campo 1600x900: tratti dritti e curve ad arco, come un circuito vero. Il primo punto è il traguardo.
   Regole per disegnarne una nuova (le controlla /mnt/project-files/corse/strumenti/piste.cjs): raggio almeno 75, 140 tra due tratti vicini, 70 dai bordi,
   e un buco libero per la classifica attorno al punto t (272x424). */
window.CORSE = (function(){
  var W = 1600, H = 900, LARGA = 49, MURO = 67;
  var PISTE = [
    {n:"Baia Blu", d:"Varia, per scaldarsi", t:[812,552], p:[[960,830,0],[1525,830,85],[1525,655,85],[1220,655,85],[1215,475,85],[1525,475,88],[1525,280,95],[1235,280,120],[1070,80,120],[850,80,110],[700,195,130],[520,75,120],[75,75,88],[75,252,88],[415,252,88],[415,430,88],[75,430,110],[75,830,130]]},
    {n:"Luna Piena", d:"Curvoni e gas aperto", t:[800,545], p:[[900,830,0],[1525,830,360],[1525,75,360],[985,75,140],[800,205,120],[615,75,140],[75,75,360],[75,830,360]]},
    {n:"Tornanti", d:"Su e giù per la montagna", t:[455,452], p:[[660,830,0],[1525,830,120],[1525,75,83],[1359,75,83],[1359,640,83],[1193,640,83],[1193,75,83],[1027,75,83],[1027,640,83],[861,640,83],[861,75,83],[75,75,170],[75,830,170]]},
    {n:"Farfalla", d:"Due ali e quattro punte", t:[870,452], p:[[900,830,0],[1525,830,100],[1320,450,200],[1525,75,90],[75,75,80],[480,450,170],[75,830,80]]},
    {n:"Serpentina", d:"Rettilinei e inversioni", t:[317,455], p:[[800,830,0],[1525,830,85],[1525,660,85],[560,660,85],[560,490,85],[1525,490,88],[1525,75,95],[1335,75,88],[1335,315,88],[1145,315,88],[1145,75,88],[75,75,120],[75,830,120]]},
    {n:"Ferro di Cavallo", d:"Larga fuori, stretta in punta", t:[800,250], p:[[900,830,0],[1525,830,380],[1525,75,130],[1180,75,130],[1180,570,250],[420,570,250],[420,75,130],[75,75,130],[75,830,380]]},
    {n:"Fulmine", d:"Zig zag da brividi", t:[770,530], p:[[900,830,0],[1525,830,90],[1525,625,90],[1060,480,78],[1525,320,90],[1525,75,95],[900,75,130],[690,190,120],[480,75,130],[75,75,100],[75,310,90],[480,460,78],[75,625,90],[75,830,90]]},
    {n:"Chiocciola", d:"Dentro e fuori dal guscio", t:[300,300], p:[[600,830,0],[1525,830,85],[1525,75,85],[560,75,83],[560,242,83],[1358,242,85],[1358,662,83],[1190,662,83],[1190,412,85],[700,412,85],[700,655,85],[75,655,85],[75,830,85]]},
    {n:"Costa Alta", d:"Veloce sopra, tecnica sotto", t:[870,500], p:[[900,830,0],[1525,830,140],[1525,470,110],[1210,470,90],[1210,255,90],[1525,255,88],[1525,75,88],[640,75,170],[450,300,150],[75,300,88],[75,480,88],[430,480,85],[430,652,85],[75,652,88],[75,830,88]]},
    {n:"Gran Notte", d:"La più lunga di tutte", t:[820,532], p:[[960,830,0],[1525,830,85],[1525,655,85],[1240,655,85],[1240,480,85],[1525,480,88],[1525,75,87],[1350,75,87],[1350,300,85],[1180,300,85],[1180,75,85],[1010,75,80],[1010,235,80],[620,235,80],[620,75,80],[450,75,85],[450,300,85],[270,300,90],[270,75,95],[75,75,95],[75,480,88],[400,480,85],[400,655,85],[75,655,87],[75,830,87]]}
  ];
  function giro(a){ while(a > Math.PI) a -= 2 * Math.PI; while(a < -Math.PI) a += 2 * Math.PI; return a; }
  function mod(a, n){ return ((a % n) + n) % n; }
  function filo(p){ // da spigoli a curva: una fila fitta di punti
    var d = [], n = p.length, i, k;
    for(i = 0; i < n; i++){
      var a = p[mod(i - 1, n)], b = p[i], c = p[(i + 1) % n], r = b[2];
      if(!r){ d.push([b[0], b[1]]); continue; }
      var u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]);
      u = [u[0] / lu, u[1] / lu]; v = [v[0] / lv, v[1] / lv];
      var an = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))), t = r / Math.tan(an / 2), m = [u[0] + v[0], u[1] + v[1]], lm = Math.hypot(m[0], m[1]), q = r / Math.sin(an / 2);
      var cx = b[0] + m[0] / lm * q, cy = b[1] + m[1] / lm * q, a0 = Math.atan2(b[1] + u[1] * t - cy, b[0] + u[0] * t - cx), da = giro(Math.atan2(b[1] + v[1] * t - cy, b[0] + v[0] * t - cx) - a0), passi = Math.max(4, Math.ceil(Math.abs(da) * r / 4));
      for(k = 0; k <= passi; k++) d.push([cx + Math.cos(a0 + da * k / passi) * r, cy + Math.sin(a0 + da * k / passi) * r]);
    }
    return d;
  }
  /* R[i] = {x, y, a: direzione, c: curvatura, o: scarto della linea ideale dal centro, v: velocità giusta in quel punto} ogni 10 px */
  var fatte = {};
  function geo(k){
    if(fatte[k]) return fatte[k];
    var d = filo(PISTE[k].p), L = 0, i, j, g, R = [];
    d.push(d[0]); var s = [0]; for(i = 1; i < d.length; i++){ L += Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]); s.push(L); }
    var N = Math.round(L / 10);
    for(i = 0, j = 0; i < N; i++){ var q = i * L / N; while(j < d.length - 2 && s[j + 1] <= q) j++; var f = (q - s[j]) / ((s[j + 1] - s[j]) || 1); R.push({x:d[j][0] + (d[j + 1][0] - d[j][0]) * f, y:d[j][1] + (d[j + 1][1] - d[j][1]) * f}); }
    for(g = 0; g < 3; g++){ var S = R.map(function(r, i){ var a = R[mod(i - 1, N)], b = R[(i + 1) % N], c = R[mod(i - 2, N)], e = R[(i + 2) % N]; return {x:(r.x * 2 + a.x + b.x + (c.x + e.x) * .5) / 5, y:(r.y * 2 + a.y + b.y + (c.y + e.y) * .5) / 5}; }); R = S; } // ingresso in curva graduale
    for(i = 0; i < N; i++){ var p = R[mod(i - 1, N)], z = R[(i + 1) % N]; R[i].a = Math.atan2(z.y - p.y, z.x - p.x); }
    for(i = 0; i < N; i++) R[i].c = giro(R[(i + 2) % N].a - R[mod(i - 2, N)].a) / 40;
    linea(R, N);
    return fatte[k] = {R:R, N:N, L:L, n:PISTE[k].n, d:PISTE[k].d, t:PISTE[k].t};
  }
  /* linea ideale: la più dritta possibile dentro la strada (si allarga, taglia all'interno, si riallarga), prima a grandi passi e poi fine */
  function linea(R, N){
    var M = LARGA - 16, o = [], nx = [], ny = [], i, g;
    for(i = 0; i < N; i++){ o.push(0); nx.push(-Math.sin(R[i].a)); ny.push(Math.cos(R[i].a)); }
    function X(i){ return R[i].x + nx[i] * o[i]; } function Y(i){ return R[i].y + ny[i] * o[i]; }
    function cu(x1, y1, x2, y2, x3, y3){ var a = x2 - x1, b = y2 - y1, c = x3 - x2, d = y3 - y2, e = x3 - x1, f = y3 - y1; return 2 * (a * d - b * c) / (Math.sqrt((a * a + b * b) * (c * c + d * d) * (e * e + f * f)) || 1); }
    // ogni punto si sposta finché la sua curva è la media di quelle vicine: così la curva si spalma su tutta la strada che c'è
    [[16, 40], [8, 60], [4, 80], [2, 60], [1, 30]].forEach(function(q){ var h = q[0];
      for(g = 0; g < q[1]; g++) for(i = 0; i < N; i++){
        var a = mod(i - h, N), b = (i + h) % N, c = mod(i - 2 * h, N), e = (i + 2 * h) % N, r = R[i];
        var ax = X(a), ay = Y(a), bx = X(b), by = Y(b), m = .5 * (cu(X(c), Y(c), ax, ay, r.x + nx[i] * o[i], r.y + ny[i] * o[i]) + cu(r.x + nx[i] * o[i], r.y + ny[i] * o[i], bx, by, X(e), Y(e)));
        var dx = bx - ax, dy = by - ay, de = nx[i] * dy - ny[i] * dx; if(Math.abs(de) < 1) continue;
        var o0 = ((ax - r.x) * dy - (ay - r.y) * dx) / de, k1 = cu(ax, ay, r.x + nx[i] * (o0 + 1), r.y + ny[i] * (o0 + 1), bx, by);
        if(Math.abs(k1) > 1e-7) o[i] = Math.max(-M, Math.min(M, o0 + m / k1));
      }
    });
    for(i = 0; i < N; i++){ R[i].o = o[i]; R[i].lx = X(i); R[i].ly = Y(i); }
    for(i = 0; i < N; i++){ var A = R[mod(i - 3, N)], B = R[i], C = R[(i + 3) % N], l1 = Math.hypot(B.lx - A.lx, B.ly - A.ly), l2 = Math.hypot(C.lx - B.lx, C.ly - B.ly);
      B.la = Math.atan2(C.ly - A.ly, C.lx - A.lx); B.ls = giro(Math.atan2(C.ly - B.ly, C.lx - B.lx) - Math.atan2(B.ly - A.ly, B.lx - A.lx)) / ((l1 + l2) / 2); B.lc = Math.abs(B.ls); }
  }
  return {piste:PISTE, geo:geo, W:W, H:H, LARGA:LARGA, MURO:MURO};
})();
