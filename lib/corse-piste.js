/* Le piste di Racing: forma, linea ideale e velocità giuste. Usate dalla TV (tv.html) e dal telefono (volante.html, per la miniatura).
   Solo sintassi vecchia: gira anche sui browser delle TV.
   Ogni pista è un poligono di spigoli [x, y, raggio] in un campo 1600x900: tratti dritti e curve ad arco, come un circuito vero. Il primo punto è il traguardo.
   La colonna a sinistra (fino a x = SX) è della classifica; la pista riempie tutto il resto, senza zone vuote (Samu, 22/12).
   Regole per disegnarne una nuova (le controlla /mnt/project-files/corse/strumenti/piste.cjs): corsie su una griglia di 153x150 da (455,75) a (1525,825),
   raggio almeno 75, 148 tra due tratti vicini, 520 di rettilineo prima del traguardo. ponte: "h" o "v" = il tratto che passa sopra è quello orizzontale o verticale;
   l'incrocio deve stare su due tratti dritti. */
window.CORSE = (function(){
  var W = 1600, H = 900, SX = 384, LARGA = 49, MURO = 67;
  var PISTE = [
    {n:"Baia Blu", d:"Varia, per scaldarsi", p:[[1140,825,0],[1525,825,75],[1525,675,75],[1230,675,75],[1230,525,75],[1525,525,85],[1525,75,150],[1330,75,110],[1160,340,130],[960,75,130],[455,75,75],[455,225,75],[880,225,75],[880,375,75],[455,375,75],[455,525,75],[1060,525,75],[1060,675,75],[455,675,75],[455,825,75]]},
    {n:"Drago", d:"Curvoni a onde, gas aperto", p:[[1190,825,0],[1525,825,115],[1525,590,115],[1290,530,130],[1070,670,130],[850,530,130],[620,600,110],[620,370,110],[850,280,130],[1070,420,130],[1290,280,130],[1525,380,100],[1525,85,100],[1290,75,130],[1070,195,130],[850,75,130],[455,115,120],[455,825,120]]},
    {n:"Tornanti", d:"Su e giù per la montagna", p:[[1144,825,0],[1526,825,110],[1526,75,75],[1373,75,75],[1373,675,75],[1220,675,75],[1220,75,75],[1067,75,75],[1067,675,75],[914,675,75],[914,75,75],[761,75,75],[761,675,75],[608,675,75],[608,75,75],[455,75,75],[455,825,110]]},
    {n:"Serpentina", d:"Rettilinei e inversioni", p:[[1144,825,0],[1526,825,75],[1526,675,75],[608,675,75],[608,525,75],[1526,525,75],[1526,375,75],[608,375,75],[608,225,75],[1526,225,75],[1526,75,75],[455,75,110],[455,825,110]]},
    {n:"Fulmine", d:"Zig zag da brividi", p:[[1190,825,0],[1525,825,100],[1525,75,90],[1340,75,95],[1340,290,110],[1240,390,110],[1240,670,95],[1040,670,95],[1040,390,110],[1140,290,110],[1140,75,95],[940,75,95],[940,290,110],[840,390,110],[840,670,95],[640,670,95],[640,390,110],[740,290,110],[740,75,95],[455,75,120],[455,825,120]]},
    {n:"Chiocciola", d:"Dentro e fuori dal guscio", p:[[1067,825,0],[1526,825,120],[1526,75,120],[455,75,120],[455,525,75],[1220,525,75],[1220,375,75],[608,375,75],[608,225,75],[1373,225,100],[1373,675,100],[455,675,75],[455,825,75]]},
    {n:"Costa Alta", d:"Veloce sopra, tecnica sotto", p:[[1144,825,0],[1526,825,75],[1526,675,75],[1067,675,75],[1067,525,75],[1526,525,75],[1526,75,170],[1297,75,110],[1144,368,120],[975,75,130],[455,75,150],[455,375,75],[914,375,75],[914,675,75],[761,675,75],[761,525,75],[455,525,75],[455,825,120]]},
    {n:"Otto Volante", d:"Col ponte: si passa sopra e sotto", ponte:"h", p:[[1144,825,0],[1526,825,110],[1526,75,90],[1067,75,75],[1067,225,75],[1373,225,75],[1373,675,75],[1067,675,75],[1067,525,75],[1220,525,75],[1220,375,75],[608,375,75],[608,225,75],[455,225,75],[455,75,75],[914,75,75],[914,675,75],[608,675,75],[608,525,75],[455,525,75],[455,825,110]]},
    {n:"Cavalcavia", d:"Il rettilineo vola sopra la pista", ponte:"v", p:[[1144,825,0],[1526,825,110],[1526,75,75],[1373,75,75],[1373,675,75],[1220,675,75],[1220,75,75],[914,75,75],[914,675,75],[1067,675,75],[1067,375,75],[608,375,75],[608,225,75],[761,225,75],[761,75,75],[455,75,100],[455,525,75],[761,525,75],[761,675,75],[455,675,75],[455,825,75]]},
    {n:"Gran Notte", d:"La più lunga di tutte", p:[[1144,825,0],[1526,825,75],[1526,675,75],[1220,675,75],[1220,525,75],[1526,525,75],[1526,75,75],[1373,75,75],[1373,375,75],[1220,375,75],[1220,75,75],[914,75,75],[914,225,75],[1067,225,75],[1067,675,75],[914,675,75],[914,375,75],[761,375,75],[761,75,75],[455,75,75],[455,225,75],[608,225,75],[608,375,75],[455,375,75],[455,525,75],[761,525,75],[761,675,75],[455,675,75],[455,825,75]]}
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
    return fatte[k] = {R:R, N:N, L:L, n:PISTE[k].n, d:PISTE[k].d, ponte:ponte(R, N, PISTE[k].ponte)};
  }
  /* dove la pista passa sopra se stessa: su = punto del tratto alto, giu = punto di quello basso */
  function ponte(R, N, verso){
    if(!verso) return null; var i, j, m = 1e9, p = null;
    for(i = 0; i < N; i++) for(j = i + 30; j < N; j++){ if(N - j + i < 30) continue; var d = Math.hypot(R[i].x - R[j].x, R[i].y - R[j].y); if(d < m){ m = d; p = [i, j]; } }
    if((Math.abs(Math.sin(R[p[0]].a)) > .7) !== (verso === "v")) p.reverse();
    return {su:p[0], giu:p[1], x:R[p[0]].x, y:R[p[0]].y};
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
  return {piste:PISTE, geo:geo, W:W, H:H, SX:SX, LARGA:LARGA, MURO:MURO};
})();
