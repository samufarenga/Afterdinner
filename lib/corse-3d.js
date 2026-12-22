/* GP DI·VANO: la propria auto in 3D su una pedana che gira, sul telefono in sala (volante.html). In gara e sulla TV restano le auto viste dall'alto di lib/corse-auto.js.
   WebGL scritto a mano, nessuna libreria: ogni modello nasce da pianta (la stessa di corse-auto.js) + profilo di lato, una sola tela riusata per tutte le schermate.
   Si ferma da sola quando la tela non è in pagina o la pagina è nascosta; se il telefono fatica abbassa la definizione. Senza WebGL PEDANA.va() è falso e resta l'auto piatta.
   «Cambia auto»: i sedici modelli su una circonferenza (giostra), si disegna solo quando qualcosa si muove. */
window.PEDANA = (function(){
  const N = "#14151b", V = "#1a2036", F = "#fff6c2", R = "#ff2d3f", G = "#8d93b5", CR = "#e4e8ff", LARGO = .82; // LARGO: in 3D le auto sono un po' più strette, più slanciate
  const OPACO = 1, LUCIDO = 2, CROMO = 3, LUCE = 4; // materiali; 0 = vernice
  const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);

  /* ---------- geometria: x = muso, y = alto, z = fianco ---------- */
  function Rete(){
    const v = [], ix = []; let n = 0;
    const vert = (p, q, c, m, u) => { v.push(p[0], p[1], p[2] * LARGO, q[0], q[1], q[2], c[0], c[1], c[2], m, u ? u[0] : -1, u ? u[1] : -1); return n++; };
    const colore = c => c === "c" ? [-1, 0, 0] : hex(c); // "c" = colore del giocatore
    const norma = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const meno = (a, b) => [a[0] - b[0], a[1] - b[1], (a[2] - b[2]) * LARGO];
    /* faccia piana; f = un punto dalla parte interna, per sapere dov'è il fuori */
    function piana(P, c, m, f, uv){ let q = norma(croce(meno(P[1], P[0]), meno(P[2], P[0]))); const o = meno(P[0], f); if(q[0] * o[0] + q[1] * o[1] + q[2] * o[2] < 0) q = q.map(e => -e); const k = colore(c), i = P.map((p, j) => vert(p, q, k, m, uv && uv[j])); for(let j = 2; j < i.length; j++) ix.push(i[0], i[j - 1], i[j]); }
    /* griglia di punti g[i][j] con normali morbide (o a spigoli); fuori(p, i) = punto interno; uv(p, i, j, pezzo) */
    function griglia(g, c, m, dentro, uv, spigoli, tagli){
      const A = g.length, B = g[0].length, k = colore(c), t = tagli || [0, B - 1];
      if(spigoli){ for(let i = 0; i < A - 1; i++) for(let j = 0; j < B - 1; j++){ const P = [g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]], z = t.findIndex((a, q) => q < t.length - 1 && j >= a && j < t[q + 1]); if(Math.hypot(...croce(meno(P[2], P[0]), meno(P[3], P[1]))) < 1e-5) continue; let q = norma(croce(meno(P[2], P[0]), meno(P[3], P[1]))); const o = meno(P[0], dentro(P[0], i)); if(q[0] * o[0] + q[1] * o[1] + q[2] * o[2] < 0) q = q.map(e => -e); const e = P.map(p => vert(p, q, k, m, uv && uv(p, z))); ix.push(e[0], e[1], e[2], e[0], e[2], e[3]); } return; }
      const nn = g.map((r, i) => r.map((p, j) => { const a = g[Math.max(0, i - 1)][j], b = g[Math.min(A - 1, i + 1)][j], d = r[Math.max(0, j - 1)], e = r[Math.min(B - 1, j + 1)]; let q = croce(meno(b, a), meno(e, d)); if(Math.hypot(...q) < 1e-6) q = meno(p, dentro(p, i)); return norma(q); }));
      let verso = 0; g.forEach((r, i) => r.forEach((p, j) => { const o = meno(p, dentro(p, i)), q = nn[i][j]; verso += q[0] * o[0] + q[1] * o[1] + q[2] * o[2]; })); if(verso < 0) nn.forEach(r => r.forEach(q => { q[0] = -q[0]; q[1] = -q[1]; q[2] = -q[2]; })); // un verso solo per tutta la superficie: l'interno dei parafanghi guarda verso il centro
      for(let z = 0; z < t.length - 1; z++){ const base = n, L = t[z + 1] - t[z] + 1; for(let i = 0; i < A; i++) for(let j = t[z]; j <= t[z + 1]; j++) vert(g[i][j], nn[i][j], k, m, uv && uv(g[i][j], z)); for(let i = 0; i < A - 1; i++) for(let j = 0; j < L - 1; j++){ const a = base + i * L + j; ix.push(a, a + L, a + L + 1, a, a + L + 1, a + 1); } }
    }
    /* scatola smussata */
    function box(cx, cy, cz, lx, ly, lz, c, m, b, incl){
      const h = [lx / 2, ly / 2, lz / 2]; b = Math.min(b == null ? .35 : b, h[0], h[1], h[2]) * .999; const s = Math.sin(incl || 0), k = Math.cos(incl || 0), cc = [cx, cy, cz];
      const pt = (sx, sy, sz, a) => { const q = [sx * (h[0] - (a === 0 ? 0 : b)), sy * (h[1] - (a === 1 ? 0 : b)), sz * (h[2] - (a === 2 ? 0 : b))]; return [cx + q[0] * k - q[1] * s, cy + q[0] * s + q[1] * k, cz + q[2]]; };
      const S = [-1, 1];
      S.forEach(a => { piana([pt(a, -1, -1, 0), pt(a, 1, -1, 0), pt(a, 1, 1, 0), pt(a, -1, 1, 0)], c, m, cc); piana([pt(-1, a, -1, 1), pt(1, a, -1, 1), pt(1, a, 1, 1), pt(-1, a, 1, 1)], c, m, cc); piana([pt(-1, -1, a, 2), pt(1, -1, a, 2), pt(1, 1, a, 2), pt(-1, 1, a, 2)], c, m, cc);
        S.forEach(d => { piana([pt(a, d, -1, 0), pt(a, d, 1, 0), pt(a, d, 1, 1), pt(a, d, -1, 1)], c, m, cc); piana([pt(a, -1, d, 0), pt(a, 1, d, 0), pt(a, 1, d, 2), pt(a, -1, d, 2)], c, m, cc); piana([pt(-1, a, d, 1), pt(1, a, d, 1), pt(1, a, d, 2), pt(-1, a, d, 2)], c, m, cc);
          S.forEach(e => piana([pt(a, d, e, 0), pt(a, d, e, 1), pt(a, d, e, 2)], c, m, cc)); }); });
    }
    /* tubo da a a b (anche a cono), coi tappi */
    function tubo(a, b, ra, rb, c, m, seg){
      seg = seg || 12; const d = norma([b[0] - a[0], b[1] - a[1], (b[2] - a[2]) * LARGO]), u = norma(croce(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), w = croce(d, u);
      const giro = (p, r) => { const o = []; for(let i = 0; i <= seg; i++){ const t = i / seg * 2 * Math.PI, x = Math.cos(t) * r, y = Math.sin(t) * r; o.push([p[0] + u[0] * x + w[0] * y, p[1] + u[1] * x + w[1] * y, p[2] + (u[2] * x + w[2] * y) / LARGO]); } return o; };
      const A = giro(a, ra), B = giro(b, rb), mez = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; griglia([A, B], c, m, (p, i) => i ? b : a); piana(A.slice(0, seg), c, m, mez); piana(B.slice(0, seg), c, m, mez);
    }
    function sfera(cx, cy, cz, rx, ry, rz, c, m, sopra){ const g = []; for(let i = 0; i <= 10; i++){ const a = (sopra ? 0 : -Math.PI / 2) + i / 10 * (sopra ? Math.PI / 2 : Math.PI), r = []; for(let j = 0; j <= 18; j++){ const b = j / 18 * 2 * Math.PI; r.push([cx + rx * Math.cos(a) * Math.cos(b), cy + ry * Math.sin(a), cz + rz * Math.cos(a) * Math.sin(b)]); } g.push(r); } griglia(g, c, m, () => [cx, cy, cz]); }
    /* solido di rotazione attorno all'asse della ruota: pr = [[raggio, z], …] */
    function tornio(pr, cx, cy, cz, c, m, seg, giro, dentro){ const g = pr.map(q => { const r = []; for(let j = 0; j <= seg; j++){ const b = j / seg * 2 * Math.PI; r.push([cx + q[0] * Math.cos(b), cy + q[0] * Math.sin(b), cz + q[1]]); } return r; }); griglia(g, c, m, dentro || (() => [cx, cy, cz])); }
    /* ruota intera, lato = +1 o -1: gomma, cerchio incassato, razze */
    function ruota(cx, cy, cz, r, l, lato, razze, col, sup){
      const k = r * (sup || .7), h = l / 2, z = q => q * lato;
      tornio([[k, z(-h)], [r * .94, z(-h)], [r, z(-h + .45)], [r, z(h - .45)], [r * .94, z(h)], [k + .1, z(h)]], cx, cy, cz, "#17181f", OPACO, 28);
      tornio([[k + .1, z(h + .04)], [k, z(h - .1)], [k - .1, z(h - 1)]], cx, cy, cz, col, CROMO, 28, 0, p => [cx + (p[0] - cx) * 2, cy + (p[1] - cy) * 2, cz + z(h - 3)]);
      piana(Array.from({length:20}, (_, i) => { const b = i / 20 * 2 * Math.PI; return [cx + k * Math.cos(b), cy + k * Math.sin(b), cz + z(h - 1.05)]; }), "#23252f", OPACO, [cx, cy, cz - lato * 9]);
      tubo([cx, cy, cz + z(h - 1.1)], [cx, cy, cz + z(h - .85)], k * .72, k * .72, "#7d8296", CROMO, 18); // disco del freno
      for(let i = 0; i < razze; i++){ const b = i / razze * 2 * Math.PI + .3, w = razze > 8 ? .16 : razze > 5 ? .32 : .46, c = Math.cos(b), s = Math.sin(b), P = (a, t, q) => [cx + c * a - s * t, cy + s * a + c * t, cz + z(q)], f = [cx, cy, cz - lato * 9], e = k * .98;
        piana([P(.3, -w * 1.25, h - .05), P(.3, w * 1.25, h - .05), P(e, w, h - .3), P(e, -w, h - .3)], col, CROMO, f); [1, -1].forEach(d => piana([P(.3, d * w * 1.25, h - .05), P(e, d * w, h - .3), P(e, d * w, h - .9), P(.3, d * w * 1.25, h - .9)], col, CROMO, P(e / 2, 0, h - .5))); }
      tubo([cx, cy, cz + z(h - .6)], [cx, cy, cz + z(h + .12)], r * .2, r * .15, "c", 0, 12);
    }
    return {v, ix, piana, griglia, box, tubo, sfera, ruota};
  }
  /* pianta: metà lato scritta come [x, z, raggio], stessa regola di via() in corse-auto.js. Restituisce la larghezza a ogni x */
  function giroPianta(v){
    const q = v.concat(v.slice().reverse().map(e => [e[0], -e[1], e[2]])), n = q.length, o = [];
    const verso = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = Math.min(d >= 4 ? l : d, l / 2) / l; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
    for(let i = 0; i < n; i++){ const e = q[i], a = verso(e, q[(i + n - 1) % n], e[2]), b = verso(e, q[(i + 1) % n], e[2]); for(let j = 0; j <= 10; j++){ const t = j / 10, s = 1 - t; o.push([a[0] * s * s + 2 * e[0] * s * t + b[0] * t * t, a[1] * s * s + 2 * e[1] * s * t + b[1] * t * t]); } }
    return o;
  }
  function larghezza(v){ const o = giroPianta(v), n = o.length, f = x => { let m = 0; for(let i = 0; i < n; i++){ const a = o[i], b = o[(i + 1) % n]; if((a[0] - x) * (b[0] - x) > 0) continue; const d = b[0] - a[0]; m = Math.max(m, Math.abs(d) < 1e-6 ? Math.max(a[1], b[1]) : a[1] + (b[1] - a[1]) * (x - a[0]) / d); } return m; }; f.da = Math.min(...o.map(p => p[0])); f.a = Math.max(...o.map(p => p[0])); return f; }
  /* profilo di lato: [[x, altezza], …] da dietro a davanti, curva morbida che non supera i punti */
  function profilo(p, dritto){
    const d = p.map((e, i) => i ? (e[1] - p[i - 1][1]) / (e[0] - p[i - 1][0]) : 0), t = p.map((e, i) => !i ? d[1] : i === p.length - 1 ? d[i] : d[i] * d[i + 1] <= 0 ? 0 : 2 * d[i] * d[i + 1] / (d[i] + d[i + 1]));
    return x => { if(x <= p[0][0]) return p[0][1]; for(let i = 1; i < p.length; i++) if(x <= p[i][0]){ const a = p[i - 1], b = p[i], l = b[0] - a[0], s = (x - a[0]) / l; if(dritto) return a[1] + (b[1] - a[1]) * s; const s2 = s * s, s3 = s2 * s; return a[1] * (2 * s3 - 3 * s2 + 1) + t[i - 1] * l * (s3 - 2 * s2 + s) + b[1] * (3 * s2 - 2 * s3) + t[i] * l * (s3 - s2); } return p[p.length - 1][1]; };
  }

  /* ---------- decorazioni: una tela 1024x1024 divisa in vista dall'alto, fianco, muso e coda. Dove è trasparente si vede il colore dell'auto ---------- */
  const PX = 1024 / 60, uvAlto = p => [(p[0] + 30) / 60, (p[2] + 17) * PX / 1024], uvLato = p => [(p[0] + 30) / 60, (590 + (16 - p[1]) * PX) / 1024], uvPunta = dietro => p => [((dietro ? 768 : 256) + p[2] * 14.6) / 1024, (870 + (10.4 - p[1]) * 14.6) / 1024];
  function decora(M, chiara){
    const t = document.createElement("canvas"); t.width = t.height = 1024; const x = t.getContext("2d"), L = chiara ? "#23263a" : "#ffffff", O = "rgba(0,0,12,.5)"; x.lineJoin = x.lineCap = "round";
    const zona = (y, h, f) => { x.save(); x.beginPath(); x.rect(0, y, 1024, h); x.clip(); f(); x.restore(); };
    const via = o => { x.beginPath(); o.forEach((p, i) => x[i ? "lineTo" : "moveTo"](p[0], p[1])); x.closePath(); };
    const rr = (l, a, w, h, r, f) => { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(l + r, a); x.arcTo(l + w, a, l + w, a + h, r); x.arcTo(l + w, a + h, l, a + h, r); x.arcTo(l, a + h, l, a, r); x.arcTo(l, a, l + w, a, r); x.closePath(); if(f === "c") buca(() => x.fill()); else { x.fillStyle = f; x.fill(); } };
    const buca = f => { x.globalCompositeOperation = "destination-out"; x.fillStyle = x.strokeStyle = "#000"; f(); x.globalCompositeOperation = "source-over"; }; // torna il colore dell'auto
    const D = {L, O, rr, p(v, f){ via(giroPianta(v)); if(f === "c") buca(() => x.fill()); else { x.fillStyle = f; x.fill(); } },
      due(l, a, w, h, r, f){ rr(l, a, w, h, r, f); rr(l, -a - h, w, h, r, f); }, mezzo(l, w, h, r, f){ rr(l, -h / 2, w, h, r, f); },
      linee(q, col, w){ [1, -1].forEach(s => { const f = () => { x.beginPath(); q.forEach((e, i) => x[i ? "lineTo" : "moveTo"](e[0], e[1] * s)); x.lineWidth = w || .4; x.stroke(); }; if(col === "c") buca(f); else { x.strokeStyle = col || O; f(); } }); },
      tondi(a, b, r, f){ [1, -1].forEach(s => { x.beginPath(); x.arc(a, b * s, r, 0, 7); x.fillStyle = f; x.fill(); }); }};
    zona(0, 580, () => { x.setTransform(PX, 0, 0, PX, 512, 17 * PX);
      if(M.vetri){ const cx = (M.vetri[0][0] + M.vetri[M.vetri.length - 1][0]) / 2; D.p(M.vetri.map(e => [e[0] + Math.sign(e[0] - cx) * .6, e[1] + .6, e[2]]), V); if(M.tetto){ D.p(M.tetto, "c"); const a = M.tetto[0], b = M.tetto[M.tetto.length - 1], v = M.montanti; if(v) v.forEach((e, i) => D.linee([i ? b : a, e], "c", .9)); } }
      M.sopra(D); });
    zona(590, 274, () => { x.setTransform(PX, 0, 0, -PX, 512, 590 + 16 * PX); if(M.lato) M.lato(D); else if(M.porta){ const [a, b, c] = M.porta; D.linee([[b, 9.4], [b + .4, 4.4], [b - .8, 3.2], [a + .6, 3.2], [a - .6, 5], [a, 9.4]], O, .28); rr(a + 1, 7.4, 2.2, .55, .27, O); rr(-24, 1.4, 48, 1.3, .3, N); if(c) c(D); } });
    zona(868, 156, () => { x.setTransform(14.6, 0, 0, -14.6, 256, 870 + 10.4 * 14.6); if(M.muso) M.muso(D); else { rr(-9, 2, 18, 2, .8, N); }
      x.setTransform(14.6, 0, 0, -14.6, 768, 870 + 10.4 * 14.6); if(M.coda) M.coda(D); else { rr(-11, 1, 22, 2.8, .6, N); D.due(4.2, 5.2, 5, 1.6, .5, R); } });
    return t;
  }

  /* ---------- i sedici modelli, nell'ordine di AUTO.modelli ----------
     pianta, scocca = profilo del cofano e della coda, vetri + cupola = abitacolo, ruote = [x, raggio, larghezza] davanti e dietro */
  const M = [
    { // Berlinetta
      stop:[8.4, 6.6, 1.7, 1.3], fasce:[[0, 7, 2.2, 3.7, N, LUCIDO], [1, 9, 2, 3.8, N, LUCIDO]], muso(){}, coda(){}, pianta:[[27.2, 7, 6], [21, 13.8, 7], [6, 13, 9], [-10, 15.2, 9], [-24, 15.2, 6], [-27.2, 10, 3]], scocca:[[-27.2, 8.2], [-22, 10.4], [-12, 10.8], [0, 9.2], [12, 8.8], [20, 7.4], [27.2, 5.6]],
      vetri:[[11, 6.5, 3], [5, 10, 4], [-9, 9.4, 4], [-19, 5, 2]], tetto:[[3, 6.4, 2], [-7, 6.2, 2]], montanti:[[10, 7.4], [-16, 7.6]], cupola:[[-19, 9.6], [-8, 13.6], [-2, 14.9], [3, 14.2], [11, 8]], ruote:[[14.6, 4.2, 4], [-14.4, 4.4, 4.8]], razze:5, cerchi:CR, porta:[-6, 5, d => d.rr(-9.4, 5.2, 2.8, 3.4, .8, N)],
      sopra(d){ for(let i = 0; i < 4; i++) d.mezzo(-11.6 - i * 1.7, .7, 7.6 - i * .6, .3, "c"); d.linee([[24, 4.5], [13, 8]]); d.due(18.6, 8, 4.8, 2.6, 1.2, F); d.mezzo(-23.6, .35, 24, .1, d.O); },
      lati(r){ [5, 7.4].forEach(z => [1, -1].forEach(s => r.tubo([-26, 3, z * s * .5], [-28.2, 3, z * s * .5], .95, .95, CR, CROMO))); }},
    { // Monoposto
      pianta:[[26, 1.8, 1.6], [8, 4, 6], [3, 9.4, 3], [-8, 9.4, 5], [-19, 4, 4], [-25, 3, 1]], scocca:[[-25, 6], [-16, 8.4], [-6, 9], [4, 7.6], [14, 6.2], [26, 3.6]], pancia:1.4, aperte:1, ruote:[[14.5, 4.7, 6.4], [-15.5, 5, 7.4]], bordo:[16.6, 17], razze:12, cerchi:"#c9cedf",
      sopra(d){ d.p([[8, 2.6, 2], [3, 4, 2], [-5, 3.4, 2]], N); d.mezzo(11, 13, 1.3, .6, d.L); d.due(-4, 5.4, 7, 1.4, .6, N); d.mezzo(-23, 9, 1.4, .6, d.L); }, lato(d){ d.rr(-3, 3, 6.6, 3.6, .8, N); }, muso(){}, coda(d){ d.rr(-1.6, 3, 3.2, 2, .5, R); },
      lati(r){ const w = (x, y, z, f) => [1, -1].forEach(s => f(s)); r.box(26, 2.2, 0, 4.6, .6, 30, "c", 0); r.box(23.6, 3.2, 0, 2.6, .5, 28, N, LUCIDO, .2, -.25); w(0, 0, 0, s => { r.box(25, 3.4, 15 * s, 6, 3.4, .7, "c", 0); r.box(-26.4, 9.6, 12.4 * s, 6, 8.4, .8, "c", 0); [[17.6, 15.4], [12, 13.8]].forEach(q => { r.tubo([q[0], 5.4, 2 * s], [14.5, 5.8, 12 * s], .35, .35, N, LUCIDO, 6); r.tubo([q[0], 3.4, 2 * s], [14.5, 3.6, 12 * s], .35, .35, N, LUCIDO, 6); }); r.tubo([-12, 4.6, 5 * s], [-15.5, 5, 11 * s], .4, .4, N, LUCIDO, 6); r.tubo([-19, 4.6, 3 * s], [-15.5, 5, 11 * s], .4, .4, N, LUCIDO, 6); r.tubo([5.4, 8, 3.8 * s], [6, 9.6, 6 * s], .2, .2, N, LUCIDO, 6); r.box(6, 9.8, 6.6 * s, 1, 1.2, 2, "c", 0); });
        r.box(-27, 12.8, 0, 4.4, .6, 24.6, "c", 0, .2, .12); r.box(-24.8, 10.6, 0, 2.6, .5, 24.6, N, LUCIDO, .2, .1); r.box(-23.4, 8, 0, 1.6, 5, 1, N, LUCIDO); r.sfera(0, 9.6, 0, 2.5, 2.5, 2.9, "#ffffff", 0); r.sfera(1, 9.8, 0, 1.8, 1.1, 2.4, N, LUCIDO);
        r.tubo([-3.4, 8.6, 0], [-9, 8.4, 0], 3.2, 2, "c", 0); r.box(-4, 11.2, 0, 2, 1.4, 2, N, LUCIDO); [1, -1].forEach(s => { r.tubo([-3, 9, 3.6 * s], [1.4, 11.6, 3 * s], .4, .4, N, LUCIDO, 8); r.tubo([1.4, 11.6, 3 * s], [4.4, 11.4, 0], .4, .4, N, LUCIDO, 8); }); r.tubo([4.4, 11.4, 0], [6, 7.6, 0], .35, .35, N, LUCIDO, 8); }},
    { // Cuneo
      spigoli:1, pianta:[[27.2, 5, .6], [17, 13, .8], [2, 13, .6], [-7, 15.2, .6], [-24, 15.2, .6], [-27.2, 12, .6]], scocca:[[-27.2, 9.6], [-22, 10.8], [-8, 10.6], [4, 9.4], [16, 7.6], [27.2, 3.4]], n:6,
      vetri:[[16, 5, .5], [6, 9.6, .5], [-6, 9.4, .5], [-12, 7, .5]], tetto:[[4, 6.4, .5], [-6, 6.4, .5]], montanti:[[15.4, 6], [-11.4, 8]], cupola:[[-12, 10.4], [-6, 13.8], [3, 14], [16, 7.2]], tn:4, ruote:[[13.6, 4.2, 4], [-15, 4.5, 4.8]], razze:5, cerchi:"#ffd98a", porta:[-5, 6, d => { d.rr(-9.6, 4.6, 1, 4.6, .1, N); d.rr(-8, 4.6, 1, 4.6, .1, N); }],
      sopra(d){ d.p([[-12.6, 8, .4], [-24, 9.4, .4]], N); for(let i = 0; i < 4; i++) d.mezzo(-15 - i * 2.4, 1.2, 15.4, .2, "c"); d.linee([[26, 3], [17, 9.4]]); d.linee([[21.6, 7.8], [17.6, 11]], F, 1.7); d.linee([[-7, 12], [-13, 13]], N, 1.8); }, coda(d){ d.rr(-11.4, 1, 22.8, 3, .3, N); d.rr(-11, 6, 22, 1.8, .2, N); [1, -1].forEach(s => d.rr(s > 0 ? 3 : -10.4, 6.3, 7.4, 1.2, .2, R)); },
      lati(r){ r.box(-26, 13.2, 0, 5, .7, 27, "c", 0, .2, .1); [1, -1].forEach(s => r.box(-25, 11.4, 9 * s, 2.4, 3.4, .8, N, LUCIDO)); [1, -1].forEach(s => r.tubo([-26, 2.6, 2.4 * s], [-28.2, 2.6, 2.4 * s], 1, 1, CR, CROMO)); }},
    { // Muscolare
      pianta:[[27.2, 13.4, 2.6], [22, 15.2, 2], [-3, 14.2, 3], [-11, 15.2, 2], [-22, 15.2, 2], [-27.2, 14.2, 2.4]], scocca:[[-27.2, 10], [-22, 10.9], [-12, 10.8], [0, 10.6], [20, 10], [27.2, 8.8]], n:5,
      vetri:[[5, 11.4, 2], [-3, 11.4, 2], [-14, 11, 2], [-22, 9.6, 2]], tetto:[[-2.4, 9, 1.4], [-13, 8.6, 1.4]], montanti:[[4.4, 11], [-21, 10]], cupola:[[-22, 10.2], [-13, 14.8], [-7, 15.8], [-2, 15.2], [5, 10]], tn:3.4, ruote:[[15.6, 4.3, 4], [-15, 4.5, 4.8]], razze:5, cerchi:"#d5d9e8", porta:[-9, 3.6],
      sopra(d){ d.due(5, 1.6, 23, 3.4, .1, d.L); d.due(-28, 1.6, 6, 3.4, .1, d.L); d.due(-13.6, 1.6, 11.8, 3.4, .1, d.L); d.linee([[27, 12.2], [5.6, 12]]); d.mezzo(-22.6, .35, 23, .1, d.O); },
      muso(d){ d.rr(-12, 4.4, 24, 3.4, .5, N); [-10, 10].forEach(z => { d.rr(z - 1.5, 4.7, 3, 2.9, 1.4, F); }); for(let i = -7; i <= 7; i += 1.4) d.rr(i - .1, 4.8, .2, 2.6, 0, G); d.rr(-12.6, 2.4, 25.2, 1, .4, CR); }, coda(d){ d.rr(-12.4, 5.2, 24.8, 3, .4, N); [-10.6, -7.4, -4.2, 2, 5.2, 8.4].forEach(z => d.rr(z, 5.6, 2.4, 2.2, .3, R)); d.rr(-12.8, 2.6, 25.6, 1, .4, CR); },
      lati(r){ r.box(11.6, 11, 0, 7, 1.8, 6.6, N, LUCIDO, .7); r.box(15, 11.2, 0, .5, 1, 4.6, G, CROMO, .1); r.box(-26, 11.2, 0, 3, 1, 26, "c", 0, .4); [1, -1].forEach(s => r.tubo([-26, 1.8, 7.4 * s], [-28.4, 1.8, 7.4 * s], .9, .9, CR, CROMO)); }},
    { // Spider
      stop:[9.6, 6.4, 1.6, 1.3], fasce:[[0, 7, 2.3, 4, N, LUCIDO], [1, 9.4, 2, 3.4, N, LUCIDO]], muso(){}, coda(){}, pianta:[[27.2, 9, 7], [21, 14.4, 8], [12, 14.4, 8], [2, 12.4, 8], [-8, 15.2, 8], [-20, 15.2, 8], [-27.2, 11.5, 7]], scocca:[[-27.2, 8], [-20, 10], [-11, 10.2], [-9.6, 7.4], [2.4, 7.4], [4.6, 9.6], [14, 9], [27.2, 6]], pozzo:[-10.6, 4, 9.6], ruote:[[15, 4.2, 4], [-14, 4.3, 4.6]], razze:10, cerchi:CR, porta:[-8, 4],
      sopra(d){ d.p([[4, 9, 2], [2, 10.4, 2], [-10.6, 10, 2]], "#2a1d1a"); d.linee([[24, 3], [10, 5]]); d.due(18.4, 8.4, 4.8, 3.4, 1.6, F); d.mezzo(-22, .35, 20, .1, d.O); },
      lati(r){ [1, -1].forEach(s => { r.box(-3.6, 7.6, 4.9 * s, 6.4, 1.8, 7, "#c98b5a", OPACO, .8); r.box(-7.4, 10.4, 4.9 * s, 2.2, 6.4, 6.8, "#c98b5a", OPACO, .9, .16); r.box(-7.9, 13.4, 4.9 * s, 1.6, 1.8, 3.8, "#8f5a34", OPACO, .6); r.tubo([-10.6, 9.6, 2.6 * s], [-10.6, 13.2, 3.4 * s], .5, .5, CR, CROMO, 10); r.tubo([-10.6, 13.2, 3.4 * s], [-10.6, 13.2, 6.8 * s], .5, .5, CR, CROMO, 10); r.tubo([-10.6, 13.2, 6.8 * s], [-10.6, 9.6, 7.6 * s], .5, .5, CR, CROMO, 10); r.box(5.4, 10, 13 * s, 1.6, 1.4, 2.2, "c", 0, .5); r.tubo([-26, 2.6, 6 * s], [-28, 2.6, 6 * s], .9, .9, CR, CROMO); });
        const g = [0, 1].map(k => Array.from({length:13}, (_, i) => { const a = (i / 12 - .5) * 2; return [6.4 - 2.2 * a * a - k * 2.8, 8.8 + k * (4.6 - 1.2 * a * a), a * (10.6 - k * 1.4)]; })); r.griglia(g, "#7fa6c9", LUCIDO, () => [-6, 8, 0]); for(let i = 0; i < 12; i++) r.tubo(g[1][i], g[1][i + 1], .3, .3, N, LUCIDO, 6);
        r.tubo([2.6, 9.6, 4.9], [1.4, 10.6, 4.9], 2, 2, N, OPACO, 16); }},
    { // Prototipo
      pianta:[[27.2, 12.6, 3], [23, 15.2, 4], [10, 15.2, 2], [6, 10.4, 2], [-6, 10.4, 2], [-10, 15.2, 2], [-22, 15.2, 2], [-25, 13, 1]], scocca:[[-25, 6.6], [-14, 7.6], [0, 7.2], [12, 6], [27.2, 3.2]], gobbe:4, pancia:1.3,
      vetri:[[11, 4, 3], [3, 6.4, 3], [-7, 5, 3], [-16, 2.4, 2]], tetto:[[1.4, 3.8, 2], [-7, 3.2, 2]], cupola:[[-16, 7.4], [-6, 12.8], [0, 13.6], [4, 12.4], [11, 6.2]], ruote:[[15.4, 4.2, 4.4], [-15.4, 4.5, 5]], razze:10, cerchi:"#c9cedf",
      sopra(d){ d.p([[25, 5.4, 2], [12, 7.4, 2]], N); d.p([[25.6, 2.6, 1.6], [10, 4.6, 2]], "c"); d.due(21.6, 10, 3.6, 3, 1, F); d.due(-5, 7.4, 10, 1.8, .8, N); for(let i = 0; i < 4; i++) d.due(12.6 + i * 1.7, 10.8, .8, 3.4, .2, N); }, lato(d){ d.rr(-9, 2.4, 6, 4, .8, N); d.rr(-24, 1.2, 48, 1, .3, N); },
      lati(r){ r.box(-26.6, 13.2, 0, 4.4, .7, 30, N, LUCIDO, .25, .12); [1, -1].forEach(s => { r.box(-26.4, 11.8, 15.2 * s, 5.4, 5, .7, "c", 0); r.box(-24.6, 10, 5 * s, 2, 6, .7, N, LUCIDO); }); r.box(-18, 10, 0, 13, 5.6, .7, "c", 0, .3, -.06); r.box(-3, 14.2, 0, 3, 1.3, 2.4, N, LUCIDO, .5); r.box(27, 1.6, 0, 3, .6, 27, N, LUCIDO, .2); }},
    { // Gran turismo
      stop:[8, 6.8, 1.6, 1.5], fasce:[[0, 5.4, 2.2, 4.1, N, LUCIDO], [1, 8, 2, 3.6, N, LUCIDO]], muso(){}, coda(){}, pianta:[[27.2, 5.4, 5], [22, 11.6, 6], [6, 12, 9], [-8, 13, 6], [-14, 15.2, 6], [-23, 15.2, 5], [-27.2, 8, 5]], scocca:[[-27.2, 8.4], [-21, 10.6], [-13, 10.8], [0, 10], [14, 9.6], [27.2, 6]],
      vetri:[[0, 8.4, 3], [-6, 10.6, 3], [-17, 8.8, 4], [-26, 4.6, 2]], tetto:[[-6.4, 7, 2], [-17, 5.4, 2]], montanti:[[-.6, 8.6], [-24, 6]], cupola:[[-26, 8], [-17, 13.6], [-10, 15.3], [-6, 14.8], [0, 9.6]], ruote:[[15.6, 4.4, 4], [-15.4, 4.5, 4.8]], razze:16, cerchi:CR, porta:[-12, -1, d => { [2.4, 4.4, 6.4].forEach(a => d.rr(a, 5.4, 1, 3, .3, N)); }],
      sopra(d){ d.linee([[25, 2.6], [1, 5.4]]); d.linee([[25, 1], [1, 1.8]]); d.linee([[13.4, 8.4], [9, 8.6]], N, 1.3); d.linee([[7, 8.8], [3, 9]], N, 1.3); d.due(18, 7, 5, 2.6, 1.3, F); },
      lati(r){ [1, -1].forEach(s => { r.tubo([-26, 2.6, 4 * s], [-28.2, 2.6, 4 * s], 1, 1, CR, CROMO); r.box(1.6, 10.6, 11.6 * s, 1.6, 1.4, 2.2, "c", 0, .5); }); }},
    { // Barchetta
      stop:[7, 5.4, 1.2, 1.2], fasce:[[0, 4.6, 2.4, 4.4, N, LUCIDO]], muso(){}, coda(){}, pianta:[[27.2, 5, 5], [22, 9.8, 4], [18, 15.2, 5], [8, 15.2, 5], [1, 9.4, 5], [-7, 10.4, 5], [-11, 15.2, 5], [-20, 15.2, 5], [-27.2, 5.6, 5]], scocca:[[-27.2, 6.4], [-20, 8.4], [-9, 9], [2, 8.6], [14, 8], [27.2, 6.4]], gobbe:3.2, ruote:[[14, 4.4, 3.4], [-15, 4.6, 3.8]], razze:20, cerchi:CR,
      sopra(d){ d.rr(9, -4.6, 9.2, 9.2, 4.6, d.L); d.mezzo(12.8, 1.4, 5.4, .2, "c"); d.p([[3.6, 4.4, 3], [0, 6.6, 3], [-7, 5.6, 3]], "#6b3f26"); d.due(19, 9, 3.4, 3.4, 1.7, F); }, lato(d){ d.rr(-24, 1.4, 48, .9, .3, N); [0, 1.6, 3.2].forEach(a => d.rr(4 + a, 5, .7, 2.4, .2, N)); },
      lati(r){ r.sfera(-2.2, 11, 0, 2.6, 2.7, 3.1, "#ffffff", 0); r.sfera(-1.2, 11.1, 0, 2, 1, 2.6, N, LUCIDO); r.sfera(-13, 8.6, 0, 8, 4.4, 4, "c", 0); r.tubo([1.6, 9, 0], [.4, 10.4, 0], 1.6, 1.6, N, OPACO, 14);
        const g = [0, 1].map(k => Array.from({length:11}, (_, i) => { const a = (i / 10 - .5) * 2; return [5 - 3 * a * a - k * 1.6, 8 + k * (3.6 - 1.4 * a * a), a * 6]; })); r.griglia(g, "#8fb4d4", LUCIDO, () => [-5, 8, 0]);
        [1, -1].forEach(s => [0, 1].forEach(k => r.tubo([4 - k * 3, 4 - k * .4, 9.6 * s], [-10, 3 - k * .4, 11.6 * s], .7, .7, CR, CROMO, 10))); }},
    { // Coupé
      fasce:[[0, 8, 2.1, 3.4, N, LUCIDO], [1, 10, 2, 3.4, N, LUCIDO], [1, 11, 5, 5.9, R, LUCE]], muso(){}, coda(){}, pianta:[[27.2, 8.6, 7], [21, 12.8, 5], [6, 12, 6], [-9, 15.2, 7], [-21, 15.2, 8], [-27.2, 10, 6]], scocca:[[-27.2, 7.4], [-20, 9.8], [-12, 10.4], [2, 9.6], [14, 8.8], [22, 7], [27.2, 6]],
      vetri:[[9.6, 7.6, 3], [3, 10.4, 3], [-9, 9.4, 5], [-24, 5, 3]], cupola:[[-24, 8], [-14, 12.8], [-4, 15.2], [1, 14.8], [9.6, 8.8]], ruote:[[15.4, 4.2, 4], [-14.4, 4.5, 4.8]], razze:5, cerchi:"#d5d9e8", porta:[-7, 5],
      tetto:[[2.6, 7.4, 2], [-8, 6.8, 3], [-22, 4.2, 2]], montanti:[[9, 8.2], [-12, 10]],
      sopra(d){ d.p([[2, 6.4, 2], [-8, 5.8, 3], [-14, 4.8, 2]], "#3c4266"); for(let i = 0; i < 4; i++) d.mezzo(-16.4 - i * 1.5, .6, 6.4 - i * .4, .2, N); d.p([[25, 4.4, 2], [11.4, 6, 2]], "rgba(255,255,255,.14)"); d.linee([[25, 4.6], [11, 6.4]]); },
      lati(r){ [1, -1].forEach(s => { r.sfera(20.8, 7.5, 9.3 * s, 2.5, 2.3, 2.5, "c", 0); r.sfera(21.5, 7.7, 9.4 * s, 2.2, 1.9, 2, F, LUCE); r.tubo([-26, 2.4, 1.6 * s], [-28, 2.4, 1.6 * s], .9, .9, CR, CROMO); }); r.box(-24.6, 9.4, 0, 4, .6, 18, "c", 0, .25, .12); }},
    { // Rally
      pianta:[[27.2, 12, 3], [23, 15.2, 2], [8, 15.2, 1.4], [6, 13.4, 1], [-8, 13.4, 1], [-10, 15.2, 1.4], [-25, 15.2, 2], [-27.2, 14, 1]], scocca:[[-27.2, 10.6], [-20, 11.4], [0, 11], [12, 10.4], [22, 9.8], [27.2, 7.8]], n:5,
      vetri:[[10, 11, 1.6], [3, 11.8, 1], [-17, 11.6, 1], [-24, 10.6, 1]], tetto:[[2.6, 9.6, 1], [-18, 9.4, 1]], montanti:[[9.6, 11], [-23.6, 11]], cupola:[[-24, 11], [-19, 16.6], [-10, 17.6], [0, 17.2], [3, 16.8], [10, 10.2]], tn:4, ruote:[[14.6, 4.4, 4.4], [-16.4, 4.4, 4.4]], razze:8, cerchi:"#ffffff", porta:[-7, 5, d => { d.rr(-3, 4, 5, 3, .4, d.L); }],
      sopra(d){ d.rr(-18, -9.4, 9, 18.8, .4, d.L); d.p([[-22, 13.6, .5], [-28, 15.2, .5]], d.L); d.due(12, 3, 7, 1.2, .3, N); d.linee([[24, 11.6], [11, 11.8]]); }, muso(d){ d.rr(-9, 5.6, 18, 1.8, .4, N); d.rr(-11, 1.6, 22, 2.4, .5, N); [-10.6, 8.2].forEach(z => d.rr(z, 5.2, 2.6, 2.4, .5, F)); }, coda(d){ d.rr(-13, 1.4, 26, 2.4, .4, N); [-13, 9.6].forEach(z => d.rr(z, 5, 3.4, 4, .5, R)); },
      lati(r){ [-7.4, -2.5, 2.5, 7.4].forEach(z => { r.tubo([24, 8.8, z], [26.8, 8.8, z], 1.5, 2.1, N, LUCIDO, 16); r.sfera(26.7, 8.8, z, .5, 1.75, 2, F, LUCE); }); r.box(-5, 18, 0, 5, 1.6, 6, N, LUCIDO, .6); r.box(-24, 18, 0, 5, .7, 25, "c", 0, .25, .1); [1, -1].forEach(s => { r.box(-22.4, 16, 8.6 * s, 2, 4, .8, N, LUCIDO); r.box(-20.6, 2, 13.4 * s, .5, 3.6, 4, R, OPACO, .1); r.box(8.4, 11.6, 13 * s, 1.6, 1.6, 2.2, N, LUCIDO, .5); }); r.tubo([-26, 2.2, 7], [-28.4, 2.2, 7], 1.1, 1.1, CR, CROMO); }},
    { // Drift
      stop:[10.6, 7.2, 2, 1.1], pianta:[[27.2, 10, 3], [22, 14.6, 3], [8, 13.6, 2], [-6, 13.6, 2], [-10, 15.2, 2], [-22, 15.2, 3], [-26, 12.6, 2]], scocca:[[-26, 9.6], [-20, 10.8], [-10, 10.8], [2, 10.2], [14, 9.4], [22, 8.2], [27.2, 5.8]], gobbe:1.8,
      vetri:[[9.6, 9.6, 2], [2, 11, 2], [-9, 10.4, 2], [-18, 8.4, 2]], tetto:[[2, 8, 1.4], [-8.6, 7.6, 1.4]], montanti:[[9, 9.8], [-17, 8.8]], cupola:[[-18, 10], [-9, 14.4], [-3, 15.4], [2, 14.8], [9.6, 9]], ruote:[[15, 4.4, 4.8], [-14.8, 4.5, 5.2]], razze:6, cerchi:"#ffb23e", porta:[-7, 5],
      sopra(d){ d.p([[25.4, 7.6, 2], [10, 9.8, 1]], N); d.due(14, 2.6, 5, 2.4, .8, "c"); d.due(20.4, 9, 4, 3, .8, F); d.mezzo(-21.6, .35, 22, .1, d.O); }, muso(d){ d.rr(-9, 1.6, 18, 3.4, .5, N); d.rr(-6, 2.4, 12, 1.8, .2, G); },
      lati(r){ r.box(-26, 17, 0, 5.4, .8, 31, N, LUCIDO, .3, .14); r.box(-23.6, 17.2, 0, .8, .5, 29, "c", 0, .15); [1, -1].forEach(s => { r.box(-26, 16.6, 15.8 * s, 6.2, 4.4, .7, N, LUCIDO); r.box(-24.4, 13.2, 7.4 * s, 1.8, 7.4, .8, N, LUCIDO, .2, .2); r.box(0, 1.6, 14.4 * s, 17, .7, 3, N, LUCIDO, .2); r.box(8, 10.8, 12.6 * s, 1.6, 1.4, 2.2, N, LUCIDO, .5); }); r.box(26.4, 1.4, 0, 5, .6, 24, N, LUCIDO, .2); r.tubo([-25, 3, 7], [-28.6, 3.6, 7], 1.3, 1.5, CR, CROMO); }},
    { // Hypercar
      fasce:[[0, 6, 1.7, 2.6, N, LUCIDO]], muso(){}, pianta:[[27.2, 4, 3], [24, 13, 4], [17, 15.2, 5], [11, 15.2, 5], [2, 11.8, 5], [-8, 14, 4], [-15, 15.2, 3], [-22, 15.2, 3], [-26, 12.6, 1]], scocca:[[-26, 9.4], [-18, 10.6], [-8, 9.8], [2, 8.4], [14, 7.4], [27.2, 4.6]], gobbe:2.6, pancia:1.4,
      vetri:[[14, 4.8, 4], [5, 8, 4], [-5, 6.4, 4], [-14, 2.8, 2]], tetto:[[2.6, 4, 2], [-6, 3, 2]], cupola:[[-14, 9.6], [-5, 13.4], [0, 14], [4, 13.2], [14, 6.6]], ruote:[[15.4, 4.3, 4.2], [-15.6, 4.6, 5]], razze:7, cerchi:"#30333f",
      sopra(d){ d.p([[2.4, 12, 2], [-8, 14.6, 4], [-20, 14.8, 3], [-26, 12, 1], [-21, 6, 1]], N); d.p([[-7, 5.6, 4], [-14, 3.4, 3], [-26, 1.2, .8]], "c"); d.linee([[-7, 11.4], [-21, 12.4]], "c", 1.8); d.linee([[23, 6.4], [18.4, 12.2]], F, 1.5); d.linee([[25, 2.4], [15, 7.4], [9.6, 11]], N, 1.3); }, lato(d){ d.rr(-24, 1.2, 48, 1.3, .3, N); d.rr(-9, 3.6, 12, 3.4, 1.4, N); }, coda(d){ d.rr(-12, 1, 24, 6, .8, N); d.rr(-11, 7, 22, .8, .4, R); },
      lati(r){ r.box(-25.4, 12.4, 0, 4.6, .6, 23, N, LUCIDO, .25, .16); [1, -1].forEach(s => { r.box(-24.4, 11, 7.4 * s, 2, 3, .7, N, LUCIDO); r.tubo([-25, 5, 1.7 * s], [-27, 5, 1.7 * s], 1.2, 1.2, CR, CROMO); }); [-7, -3.6, 3.6, 7].forEach(z => r.box(-25.4, 2, z, 4, 2.4, .4, N, LUCIDO, .1)); }},
    { // Coda lunga
      stop:[4.4, 4.4, 1, 1], fasce:[[0, 5.6, 2.2, 3.6, N, LUCIDO]], muso(){}, coda(){}, pianta:[[27.2, 9, 8], [18, 15.2, 10], [2, 15.2, 10], [-14, 11, 16], [-27.2, 4.6, 2.4]], scocca:[[-27.2, 5.6], [-16, 8.4], [-4, 9.8], [8, 9.6], [18, 8.2], [27.2, 5.6]], gobbe:1.4, coperte:1,
      vetri:[[16, 5, 4], [9, 9, 5], [-2, 8, 6], [-19, 2.8, 2]], tetto:[[7, 5.6, 3], [-4, 4.4, 3]], cupola:[[-19, 7], [-6, 12.8], [2, 14.6], [7, 14], [16, 8]], montanti:[[15, 6]], ruote:[[14, 4.2, 3.6], [-11, 4.2, 3.6]], razze:4, cerchi:CR, porta:[-3, 8],
      sopra(d){ d.mezzo(16, 14, 4, .3, d.L); d.mezzo(-3.6, 10.2, 3.4, .3, d.L); d.mezzo(-30, 11.4, 3.4, .3, d.L); d.due(20, 7.4, 3.8, 3.8, 1.9, F); },
      lati(r){ r.box(-22, 9.4, 0, 9, 5.4, .7, "c", 0, .3, .04); [1, -1].forEach(s => r.tubo([-26, 2.4, 1.4 * s], [-28.2, 2.4, 1.4 * s], .8, .8, CR, CROMO)); }},
    { // Elettrica
      fasce:[[0, 8, 2.2, 3.2, N, LUCIDO], [1, 9, 2.1, 3.4, N, LUCIDO]], muso(){}, coda(){}, pianta:[[27.2, 13, 9], [14, 15.2, 6], [-14, 15.2, 6], [-27.2, 13, 9]], scocca:[[-27.2, 7.4], [-20, 9.8], [0, 10], [18, 9.4], [27.2, 6.4]], n:2.6,
      vetri:[[21, 8, 7], [8, 12, 6], [-12, 12, 6], [-23, 7.4, 6]], cupola:[[-23, 8.6], [-12, 14.8], [-2, 16.4], [6, 15.4], [21, 8.4]], tn:2.3, ruote:[[16, 4.4, 3.8], [-16, 4.4, 3.8]], razze:3, cerchi:"#ffffff", porta:[-8, 7],
      sopra(d){ d.p([[17, 5, 4], [5, 7.6, 4], [0, 7.6, 1]], "#33507a"); d.mezzo(-3, 1.2, 24, .5, "c"); d.mezzo(-13, 1.2, 23, .5, "c"); d.linee([[25.6, 0], [25, 6], [20.6, 11.6]], F, 1.1); d.linee([[-25.6, 0], [-25, 6], [-20.6, 11.6]], R, 1.1); }, coda(d){ d.rr(-8, 1.4, 16, 1.6, .5, N); }, lati(){}},
    { // Dragster
      pianta:[[26, 1.6, 1.4], [6, 3.4, 4], [-3, 6, 3], [-22, 5.6, 2]], scocca:[[-22, 6.4], [-9, 7.6], [-3, 8.4], [4, 6.8], [26, 3.4]], pancia:1.6, aperte:1, ruote:[[21, 2.9, 2.4], [-14.4, 6.6, 9.4]], bordo:[7.8, 17], razze:5, cerchi:CR,
      sopra(d){ d.p([[4.6, 2.8, 1.6], [-3.4, 4.4, 1.6]], N); d.mezzo(8, 15, 1.1, .5, d.L); }, lato(d){ d.rr(-4, 3.6, 9, 1, .3, d.L); }, muso(){}, coda(){},
      lati(r){ r.sfera(-1, 10, 0, 2.6, 2.6, 3, "#ffffff", 0); r.sfera(0, 10.2, 0, 1.9, 1.1, 2.5, N, LUCIDO); r.box(-13.4, 8.6, 0, 10, 3.6, 6, G, CROMO, .5); r.box(-13.4, 11.8, 0, 7, 2.8, 4, CR, CROMO, .5); r.box(-12.4, 14.2, 0, 4.4, 2, 4.6, N, LUCIDO, .6);
        [1, -1].forEach(s => { for(let i = 0; i < 4; i++) r.tubo([-17 + i * 2.5, 8.8, 2.8 * s], [-18.6 + i * 2.5, 13, 7 * s], .55, .7, CR, CROMO, 10); r.tubo([21, 3, 1 * s], [21, 2.9, 6 * s], .35, .35, G, CROMO, 8); r.tubo([-3.6, 7.6, 3.6 * s], [-3.6, 14, 2.4 * s], .45, .45, CR, CROMO, 8); r.tubo([-24, 6, 3 * s], [-26.4, 15.6, 4 * s], .4, .4, N, LUCIDO, 8); r.tubo([-20, 6, 3 * s], [-26.4, 15.6, 4 * s], .4, .4, N, LUCIDO, 8); r.box(-26.4, 16.2, 10.4 * s, 5.8, 3.6, .7, "c", 0); });
        r.tubo([-3.6, 14, 2.4], [-3.6, 14, -2.4], .45, .45, CR, CROMO, 8); r.box(-26.4, 16.4, 0, 5, .8, 20.6, "c", 0, .3, .16); r.box(26, 2.6, 0, 3, .5, 12.6, "c", 0); r.tubo([-14.4, 6.6, 8], [-14.4, 6.6, -8], 1.2, 1.2, G, CROMO); r.box(-24.4, 6.6, 0, 3, 3.4, 5, R, OPACO, .8); }},
    { // Hot rod
      stop:[8, 6, 1.1, 1.5], pianta:[[25, 4, 1.6], [21, 5.4, 1], [4, 7.6, 1], [1, 10.4, 3], [-8, 12, 5], [-20, 12, 6], [-27.2, 7.4, 4]], scocca:[[-27.2, 6.4], [-20, 10.4], [-10, 11.4], [0, 11.4], [3, 11], [8, 10.4], [25, 9.6]], n:3.4, pancia:2.6, aperte:1,
      vetri:[[3.4, 7.4, 1], [-1, 9.4, 1], [-14, 8.8, 3], [-19, 6, 2]], tetto:[[.6, 7.6, 1], [-14, 6.4, 2]], montanti:[[3, 8], [-18, 6.6]], cupola:[[-19, 9.6], [-13, 14.8], [-5, 16.2], [.6, 16], [3.4, 11]], tn:4, ruote:[[16, 4, 3.8], [-15, 5.4, 5.6]], bordo:[15.6, 17], razze:5, cerchi:CR,
      sopra(d){ d.p([[21.4, 3.8, 1], [6, 5, 1]], N); }, lato(d){ d.linee([[2, 10], [2, 3.4], [-8, 3.4], [-8, 10]], d.O, .28); }, muso(d){ d.rr(-3.6, 2.8, 7.2, 6.6, .8, CR); for(let i = -3; i <= 3; i += .75) d.rr(i - .16, 3.2, .32, 5.8, .1, N); }, coda(d){ },
      lati(r){ r.box(13.4, 10.4, 0, 11, 3, 6.4, G, CROMO, .5); r.box(13.4, 13.2, 0, 7.6, 2.6, 4, CR, CROMO, .5); [11, 15.6].forEach(a => { r.tubo([a, 14.4, 0], [a, 16.4, 0], 1.7, 1.9, CR, CROMO, 14); r.tubo([a, 16.4, 0], [a, 16.8, 0], 1.9, 1.5, N, LUCIDO, 14); });
        [1, -1].forEach(s => { for(let i = 0; i < 4; i++) r.tubo([9 + i * 2.9, 10, 3 * s], [8 + i * 2.9, 7.4, 8 * s], .6, .6, CR, CROMO, 8); r.tubo([18, 7.2, 8 * s], [-7, 4, 12.6 * s], .9, 1.1, CR, CROMO, 10); r.tubo([16, 4, 3 * s], [16, 4, 13 * s], .5, .5, G, CROMO, 8); r.tubo([22, 6, 4 * s], [22.6, 7, 7.2 * s], .3, .3, G, CROMO, 6); r.tubo([21, 7.4, 7.6 * s], [23, 7.4, 7.6 * s], 1, 1.7, CR, CROMO, 14); r.sfera(23, 7.4, 7.6 * s, .6, 1.5, 1.7, F, LUCE); });
        r.tubo([-15, 5.4, 12], [-15, 5.4, -12], 1, 1, G, CROMO); }}
  ];

  function costruisci(m){
    const c = M[m], r = Rete(), sterzi = Rete(), W = larghezza(c.pianta), H = profilo(c.scocca, c.spigoli), [rA, rP] = c.ruote, base = c.pancia || 1.9, gola = .55, n = c.n || 3, gobbe = c.aperte ? 0 : c.gobbe == null ? 1.6 : c.gobbe;
    /* scocca: una sezione per ogni x, coi passaruota ritagliati */
    const arco = x => { if(c.aperte) return base; let b = base; [rA, rP].forEach((q, i) => { if(c.coperte && i) { const R0 = q[1] + .4, d = Math.abs(x - q[0]); if(d < R0) b = Math.max(b, q[1] * .5 + .3); return; } const R0 = q[1] + gola, d = Math.abs(x - q[0]); if(d < R0) b = Math.max(b, q[1] + Math.sqrt(R0 * R0 - d * d)); }); return b; };
    const xs = []; for(let i = 0; i <= 56; i++) xs.push((W.da + W.a) / 2 - Math.cos(Math.PI * i / 56) * (W.a - W.da) / 2 * .4 + (i / 56 - .5) * (W.a - W.da) * .6);
    if(!c.aperte) [rA, rP].forEach(q => { const R0 = q[1] + gola; [-1, 1].forEach(s => { [1.0005, .9995, .97, .9, .78].forEach(k => xs.push(q[0] + s * R0 * k)); }); });
    c.scocca.forEach(p => { if(c.spigoli || c.pozzo) xs.push(p[0]); }); xs.sort((a, b) => a - b); xs[0] = W.da + 1e-4; xs[xs.length - 1] = W.a - 1e-4;
    const LATO = 5, SU = 22, sez = x => {
      const w = Math.max(.3, W(x)), b = arco(x), h = H(x), gb = gobbe * [rA, rP].reduce((s, q) => s + Math.exp(-Math.pow((x - q[0]) / 6.2, 2)), 0), s = Math.max(h - (c.spigoli ? 1 : 1.7) + gb, b + .55), r = [];
      const lato = d => { for(let i = 0; i <= LATO; i++){ const t = i / LATO, y = b + (s - b) * t, k = (y - base) / Math.max(1, s - base); r.push([x, y, d * (w - (c.spigoli ? .9 : 1.1) * Math.pow(1 - k, 2))]); } };
      lato(1); const su = []; for(let i = 1; i < SU; i++){ const a = Math.PI * i / SU, k = Math.cos(a), z = w * Math.sign(k) * Math.pow(Math.abs(k), 2 / n), u = Math.abs(z) / w, g = Math.min(1, Math.max(0, (u - .3) / .5)), lift = (s - (h - (c.spigoli ? 1 : 1.7))) * g * g * (3 - 2 * g), hh = c.pozzo && Math.abs(z) > c.pozzo[2] && x > c.pozzo[0] - 1 && x < c.pozzo[1] + 2 ? Math.max(h, 9.6) : h; su.push([x, Math.min(hh, 99) - 1.7 * (c.spigoli ? 1 / 1.7 : 1) * (1 - Math.pow(Math.sin(a), 2 / n)) + lift, z]); }
      r.push(...su); const k = r.length; lato(-1); r.push(...r.splice(k).reverse()); return r; };
    const g = xs.map(sez), q = g[0].length;
    const mezzo = x => (base + H(x)) / 2;
    r.griglia(g, "c", 0, p => [p[0], mezzo(p[0]), 0], (p, z) => z === 1 ? uvAlto(p) : uvLato(p), c.spigoli, [0, LATO, q - 1 - LATO, q - 1]);
    [[g[0], 1], [g[g.length - 1], 0]].forEach(e => { const u = uvPunta(e[1]), P = e[0]; r.piana(P, "c", 0, [0, mezzo(P[0][0]), 0], P.map(u)); });
    /* sotto e dentro: scuro, così dai passaruota non si vede attraverso */
    if(!c.aperte){ const z = Math.min(W(rA[0]) - rA[2], W(rP[0]) - rP[2]) - .9; const a = rP[0] - rP[1] - 1, b = rA[0] + rA[1] + 1; let t = 99; for(let x = a; x <= b; x++) t = Math.min(t, H(x)); t = Math.min(t, 8.4) - 1; r.box((a + b) / 2, (base + t) / 2, 0, b - a, t - base, z * 2, "#090a12", OPACO, .2); }
    r.box((W.da + W.a) / 2, base + .15, 0, (W.a - W.da) * .8, .3, Math.min(8, W(0) * 1.2), "#090a12", OPACO, .05);
    if(c.vetri){
      const w = larghezza(c.vetri), h = profilo(c.cupola, c.spigoli), tn = c.tn || 2.7, X = []; for(let i = 0; i <= 30; i++) X.push(w.da + 1e-4 + (w.a - w.da - 2e-4) * (.5 - Math.cos(Math.PI * i / 30) / 2)); if(c.spigoli) c.cupola.forEach(p => X.push(Math.max(w.da + 1e-4, Math.min(w.a - 1e-4, p[0])))); X.sort((a, b) => a - b);
      r.griglia(X.map(x => { const o = [], l = w(x), y0 = Math.min(H(x), h(x)) - 1.2, a0 = h(x); for(let i = 0; i <= 26; i++){ const a = Math.PI * i / 26, k = Math.cos(a); o.push([x, y0 + (a0 - y0) * Math.pow(Math.sin(a), 2 / tn), l * Math.sign(k) * Math.pow(Math.abs(k), 2 / tn)]); } return o; }), "c", 0, p => [p[0], 5, 0], uvAlto, c.spigoli);
    }
    c.lati(r);
    /* fasce sul muso e sulla coda, che seguono la curva della pianta: [dietro, metà larghezza, y basso, y alto, colore, materiale] */
    (c.fasce || []).forEach(([d, zm, y0, y1, k, m]) => { const v = d ? -1 : 1, g = []; for(let i = 0; i <= 24; i++){ const z = (i / 12 - 1) * zm; g.push([0, 1, 2, 3].map(j => { const y = y0 + (y1 - y0) * j / 3; let a = 0, b = d ? W.da : W.a; for(let n = 0; n < 18; n++){ const x = (a + b) / 2, s = Math.max(H(x) - 1.7, base + 1); if(W(x) - 1.1 * Math.pow(1 - Math.min(1, (y - base) / (s - base)), 2) >= Math.abs(z)) a = x; else b = x; } return [a + v * .22, y, z]; })); } r.griglia(g, k, m, () => [0, 5, 0]); });
    if(c.stop){ const [z, y, rz, ry] = c.stop; let x = W.da; while(W(x) < z && x < 0) x += .1; [1, -1].forEach(d => { r.sfera(x + .1, y, z * d, 1, ry + .45, rz + .5, N, LUCIDO); r.sfera(x - .1, y, z * d, 1.1, ry, rz, R, LUCE); }); } // luci di coda sugli angoli tondi
    [rA, rP].forEach((e, i) => [1, -1].forEach(s => { const z = (c.bordo ? c.bordo[i] : W(e[0]) - .35 - (c.coperte && i ? .8 : 0)) - e[2] / 2; if(i) r.ruota(e[0], e[1], z * s, e[1], e[2], s, c.razze, c.cerchi); else if(s > 0) sterzi.ruota(0, 0, 0, e[1], e[2], 1, c.razze, c.cerchi); }));
    return {r, sterzi, ax:rA[0], ay:rA[1], az:(c.bordo ? c.bordo[0] : W(rA[0]) - .35) - rA[2] / 2};
  }

  /* ---------- disegno ---------- */
  const VS = `attribute vec3 p,n;attribute vec4 c;attribute vec2 t;uniform mat4 A,B;varying vec3 P,N;varying vec4 C;varying vec2 T;void main(){vec4 w=B*vec4(p,1.);P=w.xyz;N=(B*vec4(n,0.)).xyz;C=c;T=t;gl_Position=A*w;}`;
  /* luci da salone: un pannello grande sopra, uno lungo di lato, riflessi che scorrono sulla carrozzeria mentre gira */
  const FS = `precision PREC float;varying vec3 P,N;varying vec4 C;varying vec2 T;uniform vec3 O,K;uniform sampler2D S;uniform float Q;
vec3 studio(vec3 r){vec3 e=mix(vec3(.02,.022,.05),vec3(.16,.18,.34),smoothstep(-.25,.35,r.y));e=mix(e,vec3(.10,.11,.22),smoothstep(.4,1.,r.y));
if(r.y>.03){vec2 q=r.xz/r.y;e+=vec3(1.5)*smoothstep(1.5,1.1,abs(q.x))*smoothstep(.62,.4,abs(q.y+.35));}
e+=vec3(1.05,1.1,1.3)*smoothstep(.12,.17,r.y)*smoothstep(.46,.38,r.y)*smoothstep(.35,.75,dot(normalize(r.xz+vec2(1e-4)),vec2(.42,.907)));
e+=vec3(.75,.7,.95)*smoothstep(.1,.16,r.y)*smoothstep(.6,.45,r.y)*smoothstep(.8,.93,dot(normalize(r.xz+vec2(1e-4)),vec2(-.95,.3)));return e;}
void main(){vec3 v=normalize(O-P),n=normalize(N);float s=dot(n,v);vec3 k=C.r<0.?K:C.rgb*C.rgb;float m=floor(C.a+.5);
if(T.x>=0.){vec4 t=texture2D(S,T);k=k*(1.-t.a)+t.rgb*t.rgb/max(t.a,.004);}
if(s<-.3){gl_FragColor=vec4(vec3(.012,.013,.03)*Q,1.);return;}
s=max(s,0.);float d=max(dot(n,normalize(vec3(.35,1.,.75))),0.),u=n.y*.5+.5,f=pow(1.-s,5.),a=smoothstep(-1.,7.,P.y*sign(P.y+.01));vec3 e=studio(reflect(-v,n)),o;
if(m==1.)o=k*(d*.8+u*.55)+vec3(.05)*pow(1.-s,3.);
else if(m==3.)o=k*(e*1.15+.10+.22*d);
else if(m==4.)o=k*1.1+e*.12;
else o=k*(d*.85+u*.5+.06)+e*((m==2.?.13:.10)+.8*f);
o*=mix(.45,1.,a);gl_FragColor=vec4(sqrt(o*1.12/(1.+o*.32))*Q,1.);}`;
  const VD = `attribute vec3 p;attribute vec2 t;uniform mat4 A,B;varying vec2 T;void main(){T=t;gl_Position=A*B*vec4(p,1.);}`, FD = `precision mediump float;varying vec2 T;uniform sampler2D S;uniform float a;void main(){gl_FragColor=texture2D(S,T)*a;}`;
  const tela = document.createElement("canvas"); tela.setAttribute("aria-hidden", "true");
  let gl = null, no = false, pV, pD, piano, orlo, auto = null, chi = "", ci = -1, disco = null, tex = null, giro = 0, ang = -.7, st = 0, stV = 0, prova = false, prima = 0, dens = Math.min(2, window.devicePixelRatio || 1), lenti = 0, conti = 0, mod = -1, col = "", gio = null, box = []; // gio: la giostra, quando è aperta
  function programma(v, f){ const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(q => { const s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); gl.attachShader(p, s); }); gl.linkProgram(p); if(!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || "3D"); const u = {}, a = {}; for(let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++){ const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } for(let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++){ const k = gl.getActiveAttrib(p, i).name; a[k] = gl.getAttribLocation(p, k); } return {p, u, a}; }
  const dati = (v, ix) => { const b = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); return {b, i, n:ix.length}; };
  const butta = q => { if(q){ gl.deleteBuffer(q.b); gl.deleteBuffer(q.i); } };
  function immagine(vecchia, t){ const e = vecchia || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, e); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const x = gl.getExtension("EXT_texture_filter_anisotropic"); if(x) gl.texParameteri(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); return e; }
  const RP = 34, HP = 2.6; // pedana: raggio e spessore
  function avvia(){
    if(gl || no) return !!gl;
    try{
      gl = tela.getContext("webgl", {alpha:true, antialias:true, stencil:true, premultipliedAlpha:true}); if(!gl) throw 0; if(gl.isContextLost()){ gl = null; return false; }
      const h = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT); pV = programma(VS, FS.replace("PREC", h && h.precision ? "highp" : "mediump")); pD = programma(VD, FD);
      const v = [], ix = [], o = [], io = []; v.push(0, 0, 0, .5, .5); for(let i = 0; i <= 72; i++){ const a = i / 72 * 2 * Math.PI, x = Math.cos(a), z = Math.sin(a); v.push(x * RP, 0, z * RP, .5 + x * .49, .5 + z * .49); if(i) ix.push(0, i, i + 1); o.push(x * RP, 0, z * RP, .01, .002, x * RP, -HP, z * RP, .01, .024); if(i) io.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }
      piano = dati(v, ix); orlo = dati(o, io); auto = tex = disco = null; box = []; chi = ""; ci = -1; return true;
    }catch(_){ gl = null; no = true; return false; }
  }
  tela.addEventListener("webglcontextlost", e => { e.preventDefault(); gl = null; cancelAnimationFrame(giro); giro = 0; });
  tela.addEventListener("webglcontextrestored", () => { if(gio) parti0(); else if(tela.parentNode) metti(tela.parentNode, mod, col, prova); });
  /* piano della pedana: scuro e lucido, tacche sul bordo, ombra dell'auto. La striscia in alto a sinistra (fuori dal tondo) colora l'orlo */
  function piattaforma(m, c){
    const t = document.createElement("canvas"); t.width = t.height = 512; const x = t.getContext("2d"), g = x.createRadialGradient(256, 256, 20, 256, 256, 251), k = 251 / RP;
    g.addColorStop(0, "rgba(64,70,142,.86)"); g.addColorStop(.7, "rgba(36,40,96,.9)"); g.addColorStop(1, "rgba(24,27,70,.96)"); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    const s = document.createElement("canvas"); s.width = s.height = 40; const y = s.getContext("2d"), e = 40 / 512; y.setTransform(k * e, 0, 0, k * e * LARGO, 20, 20); y.fillStyle = "rgba(2,3,14,.8)"; const via = o => { y.beginPath(); o.forEach((p, i) => y[i ? "lineTo" : "moveTo"](p[0], p[1])); y.fill(); }; via(giroPianta(M[m].pianta)); if(M[m].aperte) M[m].ruote.forEach((q, i) => [1, -1].forEach(d => { const z = M[m].bordo[i]; y.fillRect(q[0] - q[1] * .8, d > 0 ? z - q[2] : -z, q[1] * 1.6, q[2]); }));
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.save(); x.beginPath(); x.arc(256, 256, 251, 0, 7); x.clip(); x.drawImage(s, 0, 0, 512, 512); x.restore();
    x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2; for(let i = 0; i < 60; i++){ const a = i / 60 * 2 * Math.PI, l = i % 5 ? 5 : 11; x.beginPath(); x.moveTo(256 + Math.cos(a) * 240, 256 + Math.sin(a) * 240); x.lineTo(256 + Math.cos(a) * (240 - l), 256 + Math.sin(a) * (240 - l)); x.stroke(); }
    x.strokeStyle = c; x.lineWidth = 5; x.beginPath(); x.arc(256, 256, 247, 0, 7); x.stroke();
    x.fillStyle = c; x.fillRect(0, 0, 14, 5); x.fillStyle = "#171a44"; x.fillRect(0, 5, 14, 12); return t;
  }
  const ridotta = (t, l) => { const q = document.createElement("canvas"); q.width = q.height = l; const x = q.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(t, 0, 0, l, l); return q; };
  const CHIARI = /^#(f3f1ff|ffd21f|b8f02c)$/;
  function carica(){
    if(chi !== mod + col){ const chiara = CHIARI.test(col);
      if(!auto || auto.m !== mod){ const c = costruisci(mod); if(auto){ butta(auto.r); butta(auto.s); } auto = {m:mod, r:dati(c.r.v, c.r.ix), s:dati(c.sterzi.v, c.sterzi.ix), ax:c.ax, ay:c.ay, az:c.az, ch:null}; }
      if(auto.ch !== chiara){ tex = immagine(tex, decora(M[mod], chiara)); auto.ch = chiara; }
      disco = immagine(disco, piattaforma(mod, col)); chi = mod + col; }
  }
  const per = (a, b) => { const o = new Float32Array(16); for(let i = 0; i < 4; i++) for(let j = 0; j < 4; j++) for(let k = 0; k < 4; k++) o[i * 4 + j] += b[i * 4 + k] * a[k * 4 + j]; return o; };
  const gira = (a, x, y, z, sy, sz) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, sy || 1, 0, 0, s * (sz || 1), 0, c * (sz || 1), 0, x || 0, y || 0, z || 0, 1]); };
  function lega(P, q, passo, campi){ gl.bindBuffer(gl.ARRAY_BUFFER, q.b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.i); for(let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); campi.forEach(c => { gl.enableVertexAttribArray(P.a[c[0]]); gl.vertexAttribPointer(P.a[c[0]], c[1], gl.FLOAT, false, passo * 4, c[2] * 4); }); }
  const CV = [["p", 3, 0], ["n", 3, 3], ["c", 4, 6], ["t", 2, 10]], CP = [["p", 3, 0], ["t", 2, 3]];
  function pezzoPedana(q, A, B, d, forza){ gl.useProgram(pD.p); gl.uniformMatrix4fv(pD.u.A, false, A); gl.uniformMatrix4fv(pD.u.B, false, B); gl.uniform1i(pD.u.S, 0); gl.uniform1f(pD.u.a, forza); gl.bindTexture(gl.TEXTURE_2D, d); lega(pD, q, 5, CP); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0); }
  function pezzoAuto(q, t, A, occhio, B, S, segno, forza){ gl.useProgram(pV.p); gl.uniformMatrix4fv(pV.u.A, false, A); gl.uniform3fv(pV.u.O, occhio); const k = hex(col); gl.uniform3f(pV.u.K, k[0] * k[0], k[1] * k[1], k[2] * k[2]); gl.uniform1f(pV.u.Q, forza); gl.uniform1i(pV.u.S, 0); gl.bindTexture(gl.TEXTURE_2D, t);
    const Y = per(B, gira(0, 0, 0, 0, segno)); gl.uniformMatrix4fv(pV.u.B, false, Y); lega(pV, q.r, 12, CV); gl.drawElements(gl.TRIANGLES, q.r.n, gl.UNSIGNED_SHORT, 0);
    lega(pV, q.s, 12, CV); [1, -1].forEach(s => { gl.uniformMatrix4fv(pV.u.B, false, per(Y, gira(S, q.ax, q.ay, q.az * LARGO * s, 1, s))); gl.drawElements(gl.TRIANGLES, q.s.n, gl.UNSIGNED_SHORT, 0); }); }
  function disegna(){
    if(gio) return disegnaGiostra();
    const l = Math.round(tela.clientWidth * dens), h = Math.round(tela.clientHeight * dens); if(!l || !h || !gl || gl.isContextLost()) return;
    if(tela.width !== l || tela.height !== h){ tela.width = l; tela.height = h; } carica();
    /* inquadratura: la pedana sta sempre intera, in larghezza e in altezza */
    const al = prova ? .62 : .33, f = 1 / Math.tan(.21), as = l / h, su = prova ? 0 : 1, dist = Math.max((RP + 1) * f / as * 1.0 + RP * Math.cos(al) * .35, (prova ? 27 : 20.5) * f + RP * Math.cos(al) * .5), ca = Math.cos(al), sa = Math.sin(al), occhio = [0, su + sa * dist, ca * dist], vic = dist - 60, lon = dist + 60;
    const vista = new Float32Array([1, 0, 0, 0, 0, ca, sa, 0, 0, -sa, ca, 0, 0, -su * ca, -su * sa - dist, 1]), pro = new Float32Array([f / as, 0, 0, 0, 0, f, 0, 0, 0, 0, (lon + vic) / (vic - lon), -1, 0, 0, 2 * lon * vic / (vic - lon), 0]), A = per(pro, vista);
    const a = prova ? Math.PI / 2 - st * 60 * Math.PI / 180 : ang, B = gira(a, 0, 0, 0), S = -st * .42;
    gl.viewport(0, 0, l, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.activeTexture(gl.TEXTURE0);
    const pedana = q => pezzoPedana(q, A, B, disco, 1), macchina = (segno, forza) => pezzoAuto(auto, tex, A, occhio, B, S, segno, forza);
    pedana(orlo);
    /* riflesso sul piano: l'auto capovolta, solo dentro il tondo, poi il piano mezzo trasparente sopra */
    gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.ALWAYS, 1, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.colorMask(false, false, false, false); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); pedana(piano); gl.colorMask(true, true, true, true); gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT); gl.stencilFunc(gl.EQUAL, 1, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); macchina(-1, .8); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.STENCIL_TEST);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); pedana(piano); gl.disable(gl.BLEND); macchina(1, 1);
  }
  /* ---------- giostra: le sedici auto su una circonferenza, ognuna sulla sua pedana; quella davanti è la scelta ----------
     pos = posizione (cresce verso destra, senza fine), meta = dove si ferma, gv = quanto è girata col dito l'auto davanti */
  const NM = M.length, PASSO = 2 * Math.PI / NM, RG = 32.5 / Math.sin(PASSO / 2), PICCOLA = .74, POSA = -.6;
  // box, per modello: geometria e immagini piccole, tenute; quelle a piena definizione solo per l'auto davanti e le due vicine
  /* posto dell'auto a scarto o: sulla circonferenza, piccola di lato e dietro, intera davanti */
  const posto = (o, extra) => { const t = o * PASSO, k = PICCOLA + (1 - PICCOLA) * Math.pow(Math.max(0, 1 - Math.abs(o)), .8), B = gira(POSA + t + extra, RG * Math.sin(t), 0, RG * (Math.cos(t) - 1)); for(let i = 0; i < 12; i++) B[i] *= k; return B; };
  const giusto = i => ((i % NM) + NM) % NM, scarto = i => { const o = giusto(i - gio.pos); return o > NM / 2 ? o - NM : o; }; // passi dal davanti, da -8 a 8
  function prepara(i){ const c = costruisci(i); box[i] = {r:dati(c.r.v, c.r.ix), s:dati(c.sterzi.v, c.sterzi.ix), ax:c.ax, ay:c.ay, az:c.az, nato:0}; }
  function vesti(i, uno){ const q = box[i], chiara = CHIARI.test(col); // uno: un passo solo
    if(q.ch !== chiara){ q.t = immagine(q.t, ridotta(decora(M[i], chiara), 512)); q.ch = chiara; if(q.T){ gl.deleteTexture(q.T); q.T = null; } if(uno) return; }
    if(q.col !== col){ q.d = immagine(q.d, ridotta(piattaforma(i, col), 256)); q.col = col; if(q.D){ gl.deleteTexture(q.D); q.D = null; } } }
  const pronta = i => box[i] && box[i].ch === CHIARI.test(col) && box[i].col === col;
  /* un passo breve per fotogramma, dal davanti verso il fondo; mentre si scorre solo le auto che stanno per arrivare davanti; le immagini grandi solo a giostra ferma */
  function lavora(ferma){
    const v = Array.from({length:NM}, (_, i) => i).sort((a, b) => Math.abs(scarto(a)) - Math.abs(scarto(b)));
    const i = v.find(k => !pronta(k)); if(i != null){ if(ferma || Math.abs(scarto(i)) < 3.6){ if(!box[i]) prepara(i); else vesti(i, true); lenti = conti = 0; } return true; }
    if(!ferma) return false;
    const g = v.slice(0, 3).find(k => !box[k].T || !box[k].D); if(g == null) return false;
    v.slice(3).forEach(k => { const q = box[k]; if(q.T){ gl.deleteTexture(q.T); q.T = null; } if(q.D){ gl.deleteTexture(q.D); q.D = null; } });
    if(!box[g].T) box[g].T = immagine(null, decora(M[g], CHIARI.test(col))); else box[g].D = immagine(null, piattaforma(g, col)); return true;
  }
  function disegnaGiostra(){
    const l = Math.round(tela.clientWidth * dens), h = Math.round(tela.clientHeight * dens); if(!l || !h || !gl || gl.isContextLost()) return;
    if(tela.width !== l || tela.height !== h){ tela.width = l; tela.height = h; }
    const al = .235, dist = 235, ca = Math.cos(al), sa = Math.sin(al), as = l / h, f = Math.min(8.3, as * 4.4), giu = .5; // f: quanto è grande; giu: l'auto davanti sta sotto la metà, dietro si vede il giro
    const occhio = [0, sa * dist, ca * dist], vic = dist - 80, lon = dist + 2 * RG + 80;
    const vista = new Float32Array([1, 0, 0, 0, 0, ca, sa, 0, 0, -sa, ca, 0, 0, 0, -dist, 1]), pro = new Float32Array([f / as, 0, 0, 0, 0, f, 0, 0, 0, giu, (lon + vic) / (vic - lon), -1, 0, 0, 2 * lon * vic / (vic - lon), 0]), A = per(pro, vista);
    gio.A = A; gio.passoPx = RG * Math.sin(PASSO) * f / as / dist * tela.clientWidth / 2;
    gl.viewport(0, 0, l, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.activeTexture(gl.TEXTURE0);
    const u = Array.from({length:NM}, (_, i) => ({i, o:scarto(i)})).filter(e => pronta(e.i)).sort((a, b) => Math.abs(b.o) - Math.abs(a.o)); // dal fondo al davanti
    if(u.length){ const k = RG / RP; gl.disable(gl.DEPTH_TEST); pezzoPedana(orlo, A, new Float32Array([k, 0, 0, 0, 0, .4, 0, 0, 0, 0, k, 0, 0, -HP * .6, -RG, 1]), box[u[u.length - 1].i].d, .34); gl.enable(gl.DEPTH_TEST); } // la circonferenza
    u.forEach(e => { const q = box[e.i], v = Math.abs(e.o), luce = Math.max(.42, 1 - v * .13) * q.nato, B = posto(e.o, e.i === gio.sc ? gio.gv : 0), tx = q.T || q.t, d = q.D || q.d;
      if(!q.nato) return;
      pezzoPedana(orlo, A, B, d, luce);
      if(v < 1.6){ /* riflesso come nella pedana singola */
        gl.clear(gl.STENCIL_BUFFER_BIT); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.ALWAYS, 1, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.colorMask(false, false, false, false); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); pezzoPedana(piano, A, B, d, 1); gl.colorMask(true, true, true, true); gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
        gl.clear(gl.DEPTH_BUFFER_BIT); gl.stencilFunc(gl.EQUAL, 1, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); pezzoAuto(q, tx, A, occhio, B, 0, -1, .8 * luce); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.STENCIL_TEST); }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); pezzoPedana(piano, A, B, d, luce); gl.disable(gl.BLEND); pezzoAuto(q, tx, A, occhio, B, 0, 1, luce); });
  }
  /* che auto c'è sotto il dito (x, y nella tela): scarto dal davanti, 0 = quella davanti; null = nessuna */
  function sotto(x, y){
    if(!gio || !gio.A) return null; const A = gio.A, l = tela.clientWidth, h = tela.clientHeight, u = Array.from({length:NM}, (_, i) => i).sort((a, b) => Math.abs(scarto(a)) - Math.abs(scarto(b)));
    for(const i of u){ const o = scarto(i), B = per(A, posto(o, i === gio.sc ? gio.gv : 0)); let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
      [-28, 28].forEach(X => [0, 15].forEach(Y => [-13, 13].forEach(Z => { const w = B[3] * X + B[7] * Y + B[11] * Z + B[15], px = ((B[0] * X + B[4] * Y + B[8] * Z + B[12]) / w + 1) * l / 2, py = (1 - (B[1] * X + B[5] * Y + B[9] * Z + B[13]) / w) * h / 2; a = Math.min(a, px); b = Math.max(b, px); c = Math.min(c, py); d = Math.max(d, py); })));
      if(x >= a && x <= b && y >= c && y <= d) return Math.round(o); }
    return null;
  }
  function scegli(){ const i = giusto(Math.round(gio.pos)); if(i !== gio.sc){ gio.sc = i; gio.gv = gio.vv = 0; gio.cambia(i); } }
  function ferma(){ if(gio.detto !== gio.sc){ gio.detto = gio.sc; gio.scelta(gio.sc); } }
  /* muove tutto di un istante; restituisce vero se c'è ancora da disegnare */
  function anima(d){
    const g = gio, lib = !g.dito; let vivo = !lib;
    if(lib && g.meta != null){ g.pos += (g.meta - g.pos) * (1 - Math.exp(-d * 8.5)); if(Math.abs(g.meta - g.pos) < .002){ g.pos = g.meta; g.meta = null; } vivo = true; }
    scegli();
    if(!(g.dito && g.dito.auto) && g.vv){ g.gv += g.vv * d; g.vv *= Math.exp(-d * 3.2); if(Math.abs(g.vv) < .03) g.vv = 0; vivo = true; }
    if(lib && g.meta == null) ferma();
    if(lavora(lib && g.meta == null && !g.vv)) vivo = true;
    box.forEach(q => { if(q.nato < 1 && q.col){ q.nato = Math.min(1, q.nato + d * 5 + .01); vivo = true; } });
    return vivo;
  }
  const GIRO = 18; // secondi per un giro intero
  function passo(t){
    giro = 0; if(!tela.isConnected || document.hidden || !gl) return; const d = Math.min(100, t - prima) / 1000; prima = t; if(gio){ const vivo = anima(d); disegna(); if(vivo) giro = requestAnimationFrame(passo); else return; }
    else { giro = requestAnimationFrame(passo); ang += d * 2 * Math.PI / GIRO; st += (stV - st) * Math.min(1, d * 14); disegna(); }
    /* telefono lento: sotto i 25 fotogrammi al secondo si disegna più piccolo (30 fissi sono il risparmio energetico dell'iPhone, non lentezza) */
    if(++conti > 20){ lenti = d > .04 ? lenti + 1 : Math.max(0, lenti - .5); if(lenti > 30 && dens > .8){ dens = Math.max(.75, dens * .75); lenti = conti = 0; } }
  }
  const parti = () => { if(!giro && gl && tela.isConnected && !document.hidden){ prima = performance.now(); conti = 0; giro = requestAnimationFrame(passo); } };
  document.addEventListener("visibilitychange", parti); addEventListener("resize", () => { if(gio) setTimeout(parti, 60); });
  /* la pagina rifà spesso il suo HTML: la tela (e la rotazione) resta sempre la stessa e viene rimessa al suo posto */
  function parti0(){ if(avvia()) parti(); }
  function giostra(dove, m, c, cambia, scelta){
    m = M[m] ? m : 0; const nuova = !gio || tela.parentNode !== dove; if(!nuova && col === c) return !no; col = c; if(nuova) gio = {pos:m, meta:null, gv:0, vv:0, sc:m, detto:m, dito:null, cambia, scelta};
    const ok = avvia(); if(no){ gio = null; return false; } if(nuova) dove.appendChild(tela); if(!ok) return true; lenti = 0;
    try{ if(!pronta(m)){ if(!box[m]) prepara(m); vesti(m); } box[m].nato = 1; disegna(); }catch(_){ no = true; gl = gio = null; tela.remove(); return false; } parti(); return true;
  }
  /* il dito sulla giostra: x, y nella tela. Sceso sull'auto davanti la gira, altrove fa scorrere; un tocco su un'altra auto la porta davanti */
  function giu(x, y){ if(!gio) return; const s = sotto(x, y), t = performance.now(); gio.dito = {x, da:x, t, v:0, s, auto:s === 0 && gio.meta == null, mosso:false}; if(gio.dito.auto) gio.vv = 0; else gio.meta = null; parti(); }
  function muovi(x){ const q = gio && gio.dito; if(!q) return; const t = performance.now(), dx = x - q.x; if(!q.mosso){ if(Math.abs(x - q.da) < 6) return; q.mosso = true; q.x = x; q.t = t; return; }
    const k = q.auto ? dx * Math.PI / (gio.passoPx * 1.5) : -dx / gio.passoPx, dt = Math.max(4, t - q.t) / 1000; q.v = q.v * .6 + k / dt * .4; q.x = x; q.t = t; if(q.auto) gio.gv += k; else gio.pos += k; parti(); }
  function su(){ const q = gio && gio.dito; if(!q) return; gio.dito = null; const v = performance.now() - q.t > 90 ? 0 : q.v;
    if(q.auto) gio.vv = q.mosso ? Math.max(-9, Math.min(9, v)) : 0; else if(!q.mosso) gio.meta = Math.round(gio.pos) + (q.s || 0); else { const da = Math.round(gio.pos), m = Math.round(gio.pos + Math.max(-4, Math.min(4, v * .2))); gio.meta = m === da && Math.abs(v) > 1.2 ? Math.round(gio.pos + Math.sign(v) * .5) : m; } parti(); }
  function vai(d){ if(!gio) return; gio.meta = Math.round(gio.meta == null ? gio.pos : gio.meta) + d; parti(); }
  function metti(dove, m, c, pr){ gio = null; mod = M[m] ? m : 0; col = c; prova = !!pr; const ok = avvia(); if(no) return false; if(tela.parentNode !== dove) dove.appendChild(tela); if(!ok) return true; /* contesto perso (app in secondo piano): torna da solo */ try{ disegna(); }catch(_){ no = true; gl = null; tela.remove(); return false; } parti(); return true; }
  return {metti, giostra, giu, muovi, su, vai, davanti:() => gio ? giusto(Math.round(gio.meta == null ? gio.pos : gio.meta)) : -1, _gio:() => gio, _box:() => box, sterza(v){ stV = v; }, va:() => !no, _prova(a, s){ ang = a; st = stV = s || 0; cancelAnimationFrame(giro); giro = 1; disegna(); return auto.r.n / 3; }};
})();
