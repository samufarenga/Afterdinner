/* GP DI·VANO: la propria auto in 3D su una pedana che gira, sul telefono in sala (volante.html). In gara e sulla TV restano le auto viste dall'alto di lib/corse-auto.js.
   WebGL scritto a mano, nessuna libreria: ogni modello nasce da pianta (la stessa di corse-auto.js) + profilo di lato, una sola tela riusata per tutte le schermate.
   Si ferma da sola quando la tela non è in pagina o la pagina è nascosta; se il telefono fatica abbassa la definizione. Senza WebGL PEDANA.va() è falso e resta l'auto piatta.
   «Cambia auto»: i diciotto modelli su una circonferenza (giostra), si disegna solo quando qualcosa si muove. */
self.PEDANA = (function(){
  const N = "#14151b", RETE = "rete", V = "#1a2036", F = "#fff6c2", R = "#ff2d3f", G = "#8d93b5", CR = "#e4e8ff", LARGO = .82; // LARGO: in 3D le auto sono un po' più strette, più slanciate
  const OPACO = 1, LUCIDO = 2, CROMO = 3, LUCE = 4, CARBONIO = 5, VETRO = 6, GOMMA = 7; // materiali; 0 = vernice
  const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);

  /* ---------- geometria: x = muso, y = alto, z = fianco ---------- */
  function Rete(){
    /* triangoli in tre mucchi: rade = superfici a maglia larga, solo per le auto lontane della giostra; tutti = sempre; fini = maglia fitta e particolari, solo da vicino */
    const v = [], rade = [], tutti = [], fini = []; let n = 0, ix = tutti; const fine = f => { const o = ix; ix = fini; f(); ix = o; }, salta = n => { const o = []; for(let i = 0; i < n - 1; i += 2) o.push(i); o.push(n - 1); return o; };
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
      for(let z = 0; z < t.length - 1; z++){ const base = n, L = t[z + 1] - t[z] + 1; for(let i = 0; i < A; i++) for(let j = t[z]; j <= t[z + 1]; j++) vert(g[i][j], nn[i][j], k, m, uv && uv(g[i][j], z)); const maglia = (I, K, o) => { for(let i = 0; i < I.length - 1; i++) for(let j = 0; j < K.length - 1; j++){ const a = base + I[i] * L, b = base + I[i + 1] * L; o.push(a + K[j], b + K[j], b + K[j + 1], a + K[j], b + K[j + 1], a + K[j + 1]); } }, tutte = n => Array.from({length:n}, (_, i) => i);
        maglia(tutte(A), tutte(L), fini); if(ix !== fini) maglia(salta(A), salta(L), rade); }
    }
    /* scatola smussata */
    function box(cx, cy, cz, lx, ly, lz, c, m, b, incl){
      if(c === N && m === LUCIDO && lx * lz > 40) m = CARBONIO; // le piastre nere grandi (ali, minigonne, lame) sono di carbonio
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
    function sfera(cx, cy, cz, rx, ry, rz, c, m, sopra){ const g = [], k = Math.max(rx, ry, rz) < 2 ? .6 : 1, A = Math.round(10 * k), B = Math.round(20 * k); for(let i = 0; i <= A; i++){ const a = (sopra ? 0 : -Math.PI / 2) + i / A * (sopra ? Math.PI / 2 : Math.PI), r = []; for(let j = 0; j <= B; j++){ const b = j / B * 2 * Math.PI; r.push([cx + rx * Math.cos(a) * Math.cos(b), cy + ry * Math.sin(a), cz + rz * Math.cos(a) * Math.sin(b)]); } g.push(r); } griglia(g, c, m, () => [cx, cy, cz]); }
    /* solido di rotazione attorno all'asse della ruota: pr = [[raggio, z], …] */
    function tornio(pr, cx, cy, cz, c, m, seg, giro, dentro){ const g = pr.map(q => { const r = []; for(let j = 0; j <= seg; j++){ const b = j / seg * 2 * Math.PI; r.push([cx + q[0] * Math.cos(b), cy + q[0] * Math.sin(b), cz + q[1]]); } return r; }); griglia(g, c, m, dentro || (() => [cx, cy, cz])); }
    /* tubo morbido lungo una fila di punti */
    function filo(P, q, c, m, seg){ seg = seg || 5; griglia(P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = norma(meno(b, a)), u = norma(croce(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), w = croce(d, u), o = []; for(let j = 0; j <= seg; j++){ const t = j / seg * 2 * Math.PI, x = Math.cos(t) * q, y = Math.sin(t) * q; o.push([p[0] + u[0] * x + w[0] * y, p[1] + u[1] * x + w[1] * y, p[2] + (u[2] * x + w[2] * y) / LARGO]); } return o; }), c, m, (p, i) => P[i]); }
    /* terminale di scarico: canna cromata, bocca nera */
    function scarico(x0, x1, y, z, q){ tubo([x0, y, z], [x1, y, z], q * .92, q, CR, CROMO, 16); tubo([x1 + .2, y, z], [x1 - .06, y, z], q * .74, q * .74, "#07070b", OPACO, 14); }
    /* casco bianco: visiera a specchio e fascia del colore dell'auto */
    function casco(x, y, q){ sfera(x, y, 0, q, q * 1.02, q * 1.15, "#ffffff", 0); sfera(x + q * .4, y + q * .06, 0, q * .73, q * .42, q * .96, "#1d2a4d", VETRO); sfera(x - q * .03, y + q * .03, 0, q * 1.01, q * 1.04, q * .34, "c", 0); }
    /* specchietto: braccio, guscio, vetro */
    function specchio(x, y, z, c){ y -= .5; [1, -1].forEach(s => { tubo([x + .8, y - 2, (z - 3) * s], [x, y - .2, z * s], .42, .3, c || "c", c ? LUCIDO : 0, 6); sfera(x, y, z * s, .8, .66, 1.5, c || "c", c ? LUCIDO : 0); fine(() => piana([[-.42, -1], [.42, -1], [.42, 1], [-.42, 1]].map(e => [x - .78, y + e[0], z * s + e[1]]), "#9fb4d8", CROMO, [x + 5, y, z * s])); }); }
    /* ruota intera, lato = +1 o -1: gomma, cerchio incassato, razze */
    function ruota(cx, cy, cz, r, l, lato, razze, col, sup, stile){
      stile = stile || {}; const k = r * (sup || .72), h = l / 2, z = q => q * lato, f = [cx, cy, cz - lato * 9], P = (a, b, t, q) => { const c = Math.cos(b), s = Math.sin(b); return [cx + c * a - s * t, cy + s * a + c * t, cz + z(q)]; };
      const sp = r - k, gola = q => [[r, z(q - .2)], [r - .22, z(q - .13)], [r - .22, z(q + .13)], [r, z(q + .2)]]; // battistrada con due solchi, spalla tonda, cordolo di protezione del cerchio
      tornio([[k, z(-h)], [r * .95, z(-h)], [r, z(-h + .5)], ...gola(-l * .16), ...gola(l * .16), [r, z(h - .5)], [r - .1, z(h - .22)], [r - .3, z(h - .05)], [k + sp * .55, z(h + .06)], [k + sp * .2, z(h)], [k + .1, z(h)]], cx, cy, cz, "#1a1b22", GOMMA, 30, 0, p => [cx + (p[0] - cx) * .8, cy + (p[1] - cy) * .8, cz]);
      if(stile.riga) tornio([[k + sp * .42, z(h + .1)], [k + sp * .6, z(h + .1)]], cx, cy, cz, stile.riga, OPACO, 30, 0, () => f);
      tornio([[k + .16, z(h - .02)], [k + .08, z(h + .1)], [k - .1, z(h + .06)], [k - .16, z(h - .16)], [k - .26, z(h - 1.1)]], cx, cy, cz, stile.labbro || col, CROMO, 30, 0, p => [cx + (p[0] - cx) * 2, cy + (p[1] - cy) * 2, cz + z(h - 3)]);
      piana(Array.from({length:20}, (_, i) => P(k, i / 20 * 2 * Math.PI, 0, h - 1.3)), "#15161d", OPACO, f);
      fine(() => { tubo([cx, cy, cz + z(h - 1.25)], [cx, cy, cz + z(h - 1)], k * .74, k * .74, "#8b90a4", CROMO, 22); tubo([cx, cy, cz + z(h - 1)], [cx, cy, cz + z(h - .96)], k * .4, k * .4, "#2a2c37", OPACO, 14); // disco e campana
      for(let i = 0; i < 12; i++) piana([0, 1, 2, 3].map(j => P(k * .57 + Math.cos(j * Math.PI / 2) * .13, i / 12 * 2 * Math.PI, Math.sin(j * Math.PI / 2) * .13, h - .97)), "#1c1d26", OPACO, f); // fori e pinza del freno
      { const g = []; for(let i = 0; i <= 6; i++){ const b = Math.PI * (.86 + i / 6 * .36); g.push([P(k * .5, b, 0, h - 1), P(k * .52, b, 0, h - .72), P(k * .86, b, 0, h - .72), P(k * .88, b, 0, h - 1)]); } griglia(g, stile.pinza || R, 0, () => P(k * .7, Math.PI * 1.04, 0, h - 1.2)); } });
      const raggio = (b, w, e) => { const u = w * 1.3; piana([P(.3, b, -u, h - .02), P(.3, b, u, h - .02), P(e, b, w, h - .2), P(e, b, -w, h - .2)], col, CROMO, f); fine(() => [1, -1].forEach(d => piana([P(.3, b, d * u, h - .02), P(e, b, d * w, h - .2), P(e, b, d * (w + .1), h - .75), P(.3, b, d * (u + .1), h - .75)], col, CROMO, P(e / 2, b, 0, h - .5)))); };
      for(let i = 0; i < razze; i++){ const b = i / razze * 2 * Math.PI + .3, e = k * .97;
        if(razze > 10) raggio(b, .1, e); else if(razze === 5 && !stile.piene) [-.17, .17].forEach(d => raggio(b + d, .2, e)); // cinque razze doppie
        else if(razze === 10) [-.1, .1].forEach(d => raggio(b + d, .1, e)); else raggio(b, razze > 5 ? .28 : .5, e); }
      tubo([cx, cy, cz + z(h - .6)], [cx, cy, cz + z(h + .1)], r * .23, r * .19, col, CROMO, 14); tubo([cx, cy, cz + z(h + .05)], [cx, cy, cz + z(h + .22)], r * .12, r * .1, "c", 0, 10);
      if(razze < 10) fine(() => { for(let i = 0; i < 5; i++){ const b = i / 5 * 2 * Math.PI; piana([0, 1, 2, 3, 4, 5].map(j => P(r * .155 + Math.cos(j * Math.PI / 3) * .1, b, Math.sin(j * Math.PI / 3) * .1, h + .12)), "#23252f", OPACO, f); } }); // bulloni
    }
    return {v, get ix(){ return rade.concat(tutti, fini); }, get rade(){ return rade.length; }, get lontana(){ return rade.length + tutti.length; }, fine, piana, griglia, box, tubo, sfera, ruota, filo, scarico, casco, specchio};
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
    const rr = (l, a, w, h, r, f) => { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(l + r, a); x.arcTo(l + w, a, l + w, a + h, r); x.arcTo(l + w, a + h, l, a + h, r); x.arcTo(l, a + h, l, a, r); x.arcTo(l, a, l + w, a, r); x.closePath(); if(f === "c") buca(() => x.fill()); else tinta(f); };
    const tinta = f => { if(f === N || f === RETE){ x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = f === N ? trama : rete; x.fill(); x.restore(); } else { x.fillStyle = f; x.fill(); } }; // nero = carbonio, RETE = griglia a nido
    const motivo = (l, f) => { const q = document.createElement("canvas"), y = q.getContext("2d"); q.width = q.height = l; f(y); return x.createPattern(q, "repeat"); };
    const trama = motivo(8, y => { y.fillStyle = "#101116"; y.fillRect(0, 0, 8, 8); y.fillStyle = "#23252e"; y.fillRect(0, 0, 4, 4); y.fillRect(4, 4, 4, 4); }), rete = motivo(10, y => { y.fillStyle = "#07070b"; y.fillRect(0, 0, 10, 10); y.strokeStyle = "#454a5e"; y.lineWidth = 1.6; y.beginPath(); y.moveTo(0, 0); y.lineTo(10, 10); y.moveTo(10, 0); y.lineTo(0, 10); y.stroke(); });
    const buca = f => { x.globalCompositeOperation = "destination-out"; x.fillStyle = x.strokeStyle = "#000"; f(); x.globalCompositeOperation = "source-over"; }; // torna il colore dell'auto
    let giu = 1; const D = {L, O, rr, p(v, f){ via(giroPianta(v)); if(f === "c") buca(() => x.fill()); else tinta(f); },
      due(l, a, w, h, r, f){ rr(l, a, w, h, r, f); rr(l, -a - h, w, h, r, f); }, mezzo(l, w, h, r, f){ rr(l, -h / 2, w, h, r, f); },
      linee(q, col, w){ [1, -1].forEach(s => { const f = () => { x.beginPath(); q.forEach((e, i) => x[i ? "lineTo" : "moveTo"](e[0], e[1] * s)); x.lineWidth = w || .4; x.stroke(); }; if(col === "c") buca(f); else { if(!col || col === O){ x.save(); x.translate(.2, .2 * s * giu); x.strokeStyle = "rgba(255,255,255,.3)"; f(); x.restore(); } x.strokeStyle = col || O; f(); } }); }, // le fughe tra i pannelli hanno lo spigolo in luce
      /* faro sotto vetro: guscio scuro, gemma accesa, lente */
      faro(l, a, w, h, r){ if(w === h){ [[.16, "#0d0f16"], [0, "#cfd6ee"], [-.36, F]].forEach(e => D.tondi(l + w / 2, a + h / 2, w / 2 + e[0], e[1])); return D.linee([[l + w / 2, a + .4], [l + w / 2, a + h - .4]], "#b9b48f", .16); } // faro tondo d'epoca
        [1, -1].forEach(s => { const t = s > 0 ? a : -a - h; rr(l - .3, t - .3, w + .6, h + .6, r + .3, "#0d0f16"); x.save(); rr(l, t, w, h, r, "#39415f"); x.clip(); const n = 3, e = w * .66 / n; for(let i = 0; i < n; i++) rr(l + .25 + i * e, t + h * .2, e - .28, h * .6, .25, i === n - 1 ? F : "#dfe6fb"); x.fillStyle = F; x.fillRect(l + w * .74, t, w * .26, h); x.fillRect(l, s > 0 ? t + h - .42 : t, w, .42); x.restore(); }); },
      /* numero di gara in un tondo; sui fianchi solo cifre uguali anche allo specchio */
      numero(n, a, b, q, g){ x.beginPath(); x.arc(a, b, q, 0, 7); x.fillStyle = "#ffffff"; x.fill(); x.lineWidth = q * .12; x.strokeStyle = "#14151b"; x.stroke(); x.save(); x.translate(a, b); x.scale(1, giu); if(g) x.rotate(g); x.font = "900 10px Arial,sans-serif"; const k = q * 1.25 / Math.max(7.2, x.measureText(n).width * .95); x.scale(k, k); x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = "#14151b"; x.fillText(n, 0, 3.6); x.restore(); },
      tondo(a, b, q, col, w){ x.beginPath(); x.arc(a, b, q, 0, 7); if(w){ x.lineWidth = w; x.strokeStyle = col; x.stroke(); } else { x.fillStyle = col; x.fill(); } }, forma(P, col){ [1, -1].forEach(s => { via(P.map(e => [e[0], e[1] * s])); tinta(col); }); }, forma1(P, col){ via(P); tinta(col); },
      /* fiamme che vanno verso la coda: attacco a, dal bordo b0 al bordo b1, lunghezza di ogni lingua */
      fiamma(a, b0, b1, L, col){ const e = (b1 - b0) / L.length; x.beginPath(); x.moveTo(a, b0); L.forEach((l, i) => { const p = b0 + e * i, q = p + e, t = a - l; x.bezierCurveTo(a - l * .35, p - e * .1, a - l * .6, p + e * .75, t, p + e * .35); x.bezierCurveTo(a - l * .7, q + e * .1, a - l * .45, q - e * .2, a - (i === L.length - 1 ? 0 : 3), q); }); x.closePath(); x.fillStyle = col; x.fill(); },
      tondi(a, b, r, f){ [1, -1].forEach(s => { x.beginPath(); x.arc(a, b * s, r, 0, 7); x.fillStyle = f; x.fill(); }); }};
    /* dietro il vetro: cruscotto, sedili e tergicristalli appena visibili */
    const interni = v => { const a = v[0][0], b = v[v.length - 1][0], l = v[1][1], q = a - (a - v[1][0]) * .75; x.save(); via(giroPianta(v)); x.clip(); x.fillStyle = "#0c1020"; D.linee([[a, 0], [a - .4, v[0][1]]], "#0a0d1a", 1.6); D.due(q - 4.6, 1.5, 3.2, l * .46, 1, "#2f3a63"); D.due(q - 5.4, 2.2, 1.2, l * .3, .5, "#43507f"); x.restore(); x.lineWidth = .32; x.strokeStyle = "#04050a"; x.beginPath(); [.5, -v[0][1] * .75].forEach(z => { x.moveTo(a - .3, z); x.lineTo(a - Math.min(4, (a - q) * .7), z + v[0][1] * .62); }); x.stroke(); };
    zona(0, 580, () => { x.setTransform(PX, 0, 0, PX, 512, 17 * PX);
      if(M.vetri){ const cx = (M.vetri[0][0] + M.vetri[M.vetri.length - 1][0]) / 2; D.p(M.vetri.map(e => [e[0] + Math.sign(e[0] - cx) * .6, e[1] + .6, e[2]]), "#07080f"); D.p(M.vetri, V); interni(M.vetri); if(M.tetto){ D.p(M.tetto, "c"); const a = M.tetto[0], b = M.tetto[M.tetto.length - 1], v = M.montanti; if(v) v.forEach((e, i) => D.linee([i ? b : a, e], "c", .9)); } }
      M.sopra(D); });
    zona(590, 274, () => { giu = -1; x.setTransform(PX, 0, 0, -PX, 512, 590 + 16 * PX); if(M.lato) M.lato(D); else if(M.porta){ const [a, b, c] = M.porta; D.linee([[b, 9.4], [b + .4, 4.4], [b - .8, 3.2], [a + .6, 3.2], [a - .6, 5], [a, 9.4]], O, .28); rr(a + .9, 7.25, 2.4, .8, .4, O); rr(a + 1.05, 7.45, 2.1, .4, .2, "#c9cfe2"); rr(-24, 1.4, 48, 1.3, .3, N); if(c) c(D); }
      if(M.lancia){ const [a, y] = M.lancia; D.tondo(a, y, 1.05, O, .24); D.tondo(a, y, .5, "#c9cfe2"); } if(M.lampeggio){ const [a, y] = M.lampeggio; rr(a, y, 1.7, .6, .3, "#ffab2e"); } });
    zona(868, 156, () => { x.setTransform(14.6, 0, 0, -14.6, 256, 870 + 10.4 * 14.6); if(M.muso) M.muso(D); else { rr(-9, 2, 18, 2, .8, N); }
      x.setTransform(14.6, 0, 0, -14.6, 768, 870 + 10.4 * 14.6); if(M.coda) M.coda(D); else { rr(-11, 1, 22, 2.8, .6, N); D.due(4.2, 5.2, 5, 1.6, .5, R); } });
    return t;
  }

  /* ---------- i diciotto modelli, nell'ordine di AUTO.modelli ----------
     pianta, scocca = profilo del cofano e della coda, vetri + cupola = abitacolo, ruote = [x, raggio, larghezza] davanti e dietro */
  const M = [
    { // Berlinetta
      stop:[8.4, 6.6, 1.7, 1.3], fasce:[[0, 7, 2.2, 3.7, N, LUCIDO], [1, 9, 2, 3.8, N, LUCIDO]], muso(){}, coda(){}, specchi:[7.4, 10.8, 12.4], pinza:"#ffd21f", lampeggio:[7.6, 5.4], pianta:[[27.2, 7, 6], [21, 13.8, 7], [6, 13, 9], [-10, 15.2, 9], [-24, 15.2, 6], [-27.2, 10, 3]], scocca:[[-27.2, 8.2], [-22, 10.4], [-12, 10.8], [0, 9.2], [12, 8.8], [20, 7.4], [27.2, 5.6]],
      vetri:[[11, 6.5, 3], [5, 10, 4], [-9, 9.4, 4], [-19, 5, 2]], tetto:[[3, 6.4, 2], [-7, 6.2, 2]], montanti:[[10, 7.4], [-16, 7.6]], cupola:[[-19, 9.6], [-8, 13.6], [-2, 14.9], [3, 14.2], [11, 8]], ruote:[[14.6, 4.2, 4], [-14.4, 4.4, 4.8]], razze:5, cerchi:CR, porta:[-6, 5, d => d.rr(-9.4, 5.2, 2.8, 3.4, .8, RETE)],
      sopra(d){ d.linee([[20, 3.2], [13.5, 5]], "#0b0c12", .8); d.linee([[-20.5, 9], [-23.6, 9.6]], N, 1); for(let i = 0; i < 4; i++) d.mezzo(-11.6 - i * 1.7, .7, 7.6 - i * .6, .3, "c"); d.linee([[24, 4.5], [13, 8]]); d.faro(18.6, 8, 4.8, 2.6, 1.2); d.mezzo(-23.6, .35, 24, .1, d.O); },
      lati(r){ [5, 7.4].forEach(z => [1, -1].forEach(s => r.scarico(-26, -28.2, 3, z * s * .5, .95))); }},
    { // Monoposto
      riga:"#ffd21f", labbro:"c", pianta:[[26, 1.8, 1.6], [8, 4, 6], [3, 9.4, 3], [-8, 9.4, 5], [-19, 4, 4], [-25, 3, 1]], scocca:[[-25, 6], [-16, 8.4], [-6, 9], [4, 7.6], [14, 6.2], [26, 3.6]], pancia:1.4, aperte:1, ruote:[[14.5, 4.7, 6.4], [-15.5, 5, 7.4]], bordo:[16.6, 17], razze:12, cerchi:"#c9cedf",
      sopra(d){ d.linee([[25, .9], [9, 2.4]], d.L, .5); d.linee([[-8.4, 2.2], [-22, 1.4]], d.O); d.mezzo(-17, 5, .6, .3, N); d.numero("8", 18.6, 0, 1.35, Math.PI / 2); d.p([[8, 2.6, 2], [3, 4, 2], [-5, 3.4, 2]], N); d.mezzo(11, 13, 1.3, .6, d.L); d.due(-4, 5.4, 7, 1.4, .6, N); d.mezzo(-23, 9, 1.4, .6, d.L); }, lato(d){ d.rr(-3, 3, 6.6, 3.6, .8, RETE); d.rr(-9, 7.2, 12, .5, .2, d.L); for(let i = 0; i < 4; i++) d.rr(-9.6 + i * 1.3, 3.4, .6, 2.8, .2, N); }, muso(){}, coda(d){ d.rr(-1.6, 3, 3.2, 2, .5, R); },
      lati(r){ r.box(-6, 1.5, 0, 25, .4, 22, N, LUCIDO, .1); r.box(-23.5, 2.6, 0, 4, .4, 16, N, LUCIDO, .1); for(let i = 0; i < 5; i++) r.box(-24, 2, i * 3.4 - 6.8, 3.6, 1.6, .25, N, LUCIDO, .05); r.box(-26, 5.4, 0, 1, 1.6, 1.8, R, LUCE, .2); [1, -1].forEach(s => { r.box(6.6, 4.2, 8 * s, 4, 3.2, .3, N, LUCIDO, .1); r.box(24.6, 4.4, 9.4 * s, 2.6, .4, 10.6, "c", 0, .15, -.3); r.box(23.2, 5.4, 10 * s, 2, .35, 9.4, "c", 0, .15, -.45); r.box(25, 5.2, 15 * s, 4.6, .4, 1.4, "#ffffff", 0, .1); }); const w = (x, y, z, f) => [1, -1].forEach(s => f(s)); r.box(26, 2.2, 0, 4.6, .6, 30, "c", 0); r.box(23.6, 3.2, 0, 2.6, .5, 28, N, LUCIDO, .2, -.25); w(0, 0, 0, s => { r.box(25, 3.4, 15 * s, 6, 3.4, .7, "c", 0); r.box(-26.4, 9.6, 12.4 * s, 6, 8.4, .8, "c", 0); [[17.6, 15.4], [12, 13.8]].forEach(q => { r.tubo([q[0], 5.4, 2 * s], [14.5, 5.8, 12 * s], .35, .35, N, LUCIDO, 6); r.tubo([q[0], 3.4, 2 * s], [14.5, 3.6, 12 * s], .35, .35, N, LUCIDO, 6); }); r.tubo([-12, 4.6, 5 * s], [-15.5, 5, 11 * s], .4, .4, N, LUCIDO, 6); r.tubo([-19, 4.6, 3 * s], [-15.5, 5, 11 * s], .4, .4, N, LUCIDO, 6); r.tubo([5.4, 8, 3.8 * s], [6, 9.6, 6 * s], .2, .2, N, LUCIDO, 6); r.box(6, 9.8, 6.6 * s, 1, 1.2, 2, "c", 0); });
        r.box(-27, 12.8, 0, 4.4, .6, 24.6, "c", 0, .2, .12); r.box(-24.8, 10.6, 0, 2.6, .5, 24.6, N, LUCIDO, .2, .1); r.box(-23.4, 8, 0, 1.6, 5, 1, N, LUCIDO); r.casco(0, 9.6, 2.5);
        r.tubo([-3.4, 8.6, 0], [-9, 8.4, 0], 3.2, 2, "c", 0); r.box(-4, 11.2, 0, 2, 1.4, 2, N, LUCIDO); [1, -1].forEach(s => { r.tubo([-3, 9, 3.6 * s], [1.4, 11.6, 3 * s], .4, .4, N, LUCIDO, 8); r.tubo([1.4, 11.6, 3 * s], [4.4, 11.4, 0], .4, .4, N, LUCIDO, 8); }); r.tubo([4.4, 11.4, 0], [6, 7.6, 0], .35, .35, N, LUCIDO, 8); }},
    { // Cuneo
      spigoli:1, gobbe:.9, specchi:[10.6, 10, 12.8, N], pinza:"#ff3b30", lampeggio:[7.6, 4.8], pianta:[[27.2, 5, .6], [17, 13, .8], [2, 13, .6], [-7, 15.2, .6], [-24, 15.2, .6], [-27.2, 12, .6]], scocca:[[-27.2, 9.6], [-22, 10.8], [-8, 10.6], [4, 9.4], [16, 7.6], [27.2, 3.4]], n:6,
      vetri:[[16, 5, .5], [6, 9.6, .5], [-6, 9.4, .5], [-12, 7, .5]], tetto:[[4, 6.4, .5], [-6, 6.4, .5]], montanti:[[15.4, 6], [-11.4, 8]], cupola:[[-12, 10.4], [-6, 13.8], [3, 14], [16, 7.2]], tn:4, ruote:[[13.6, 4.2, 4], [-15, 4.5, 4.8]], razze:5, cerchi:"#ffd98a", porta:[-5, 6, d => { d.rr(-9.6, 4.6, 1, 4.6, .1, N); d.rr(-8, 4.6, 1, 4.6, .1, N); }],
      sopra(d){ d.linee([[6, 11.4], [-6, 11.4]], d.O); d.linee([[25.4, 1.4], [18, 3]], N, .8); d.p([[-12.6, 8, .4], [-24, 9.4, .4]], N); for(let i = 0; i < 4; i++) d.mezzo(-15 - i * 2.4, 1.2, 15.4, .2, "c"); d.linee([[26, 3], [17, 9.4]]); d.linee([[21.6, 7.8], [17.6, 11]], F, 1.7); d.linee([[-7, 12], [-13, 13]], N, 1.8); }, coda(d){ d.rr(-11.4, 1, 22.8, 3, .3, N); d.rr(-11, 6, 22, 1.8, .2, N); [1, -1].forEach(s => d.rr(s > 0 ? 3 : -10.4, 6.3, 7.4, 1.2, .2, R)); },
      lati(r){ r.box(-26, 13.2, 0, 5, .7, 27, "c", 0, .2, .1); [1, -1].forEach(s => r.box(-25, 11.4, 9 * s, 2.4, 3.4, .8, N, LUCIDO)); [1, -1].forEach(s => r.scarico(-26, -28.2, 2.6, 2.4 * s, 1)); }},
    { // Muscolare
      specchi:[4.4, 11.8, 15], riga:"#f2f3fa", lancia:[-20.4, 0], lampeggio:[22, 6.4], pianta:[[27.2, 13.4, 2.6], [22, 15.2, 2], [-3, 14.2, 3], [-11, 15.2, 2], [-22, 15.2, 2], [-27.2, 14.2, 2.4]], scocca:[[-27.2, 10], [-22, 10.9], [-12, 10.8], [0, 10.6], [20, 10], [27.2, 8.8]], n:5,
      vetri:[[5, 11.4, 2], [-3, 11.4, 2], [-14, 11, 2], [-22, 9.6, 2]], tetto:[[-2.4, 9, 1.4], [-13, 8.6, 1.4]], montanti:[[4.4, 11], [-21, 10]], cupola:[[-22, 10.2], [-13, 14.8], [-7, 15.8], [-2, 15.2], [5, 10]], tn:3.4, ruote:[[15.6, 4.3, 4], [-15, 4.5, 4.8]], razze:5, cerchi:"#d5d9e8", porta:[-9, 3.6, d => { d.rr(-9, 3, 17.4, .55, .1, d.L); d.rr(5.6, 5.6, 3, .5, .2, N); d.rr(5.6, 6.6, 3, .5, .2, N); }],
      sopra(d){ d.tondi(24, 9.6, .45, CR); d.linee([[18, 7.6], [8, 7]], d.O); d.linee([[-24.6, 1.2], [-24.6, 9]], d.O); d.due(5, 1.6, 23, 3.4, .1, d.L); d.due(-28, 1.6, 6, 3.4, .1, d.L); d.due(-13.6, 1.6, 11.8, 3.4, .1, d.L); d.linee([[27, 12.2], [5.6, 12]]); d.mezzo(-22.6, .35, 23, .1, d.O); },
      muso(d){ d.rr(-12, 4.4, 24, 3.4, .5, N); [-10, 10].forEach(z => { d.rr(z - 1.5, 4.7, 3, 2.9, 1.4, F); }); for(let i = -7; i <= 7; i += 1.4) d.rr(i - .1, 4.8, .2, 2.6, 0, G); d.rr(-12.6, 2.4, 25.2, 1, .4, CR); }, coda(d){ d.rr(-12.4, 5.2, 24.8, 3, .4, N); [-10.6, -7.4, -4.2, 2, 5.2, 8.4].forEach(z => d.rr(z, 5.6, 2.4, 2.2, .3, R)); d.rr(-12.8, 2.6, 25.6, 1, .4, CR); },
      lati(r){ [[27.3, 3], [-27.4, 3.2]].forEach(e => { r.box(e[0], e[1], 0, 1.1, 1.2, 26, CR, CROMO, .4); [1, -1].forEach(s => r.box(e[0] + Math.sign(e[0]) * .35, e[1] + .3, 7 * s, .9, 2.2, 1, CR, CROMO, .35)); }); r.box(11.6, 11, 0, 7, 1.8, 6.6, N, LUCIDO, .7); r.box(15, 11.2, 0, .5, 1, 4.6, G, CROMO, .1); r.box(-26, 11.2, 0, 3, 1, 26, "c", 0, .4); [1, -1].forEach(s => r.scarico(-26, -28.4, 1.8, 7.4 * s, .9)); }},
    { // Spider
      stop:[9.6, 6.4, 1.6, 1.3], fasce:[[0, 7, 2.3, 4, N, LUCIDO], [1, 9.4, 2, 3.4, N, LUCIDO]], muso(){}, coda(){}, specchi:[5.6, 10.8, 13.4], pinza:"#ffd21f", lampeggio:[7.6, 5.2], pianta:[[27.2, 9, 7], [21, 14.4, 8], [12, 14.4, 8], [2, 12.4, 8], [-8, 15.2, 8], [-20, 15.2, 8], [-27.2, 11.5, 7]], scocca:[[-27.2, 8], [-20, 10], [-11, 10.2], [-9.6, 7.4], [2.4, 7.4], [4.6, 9.6], [14, 9], [27.2, 6]], pozzo:[-10.6, 4, 9.6], ruote:[[15, 4.2, 4], [-14, 4.3, 4.6]], razze:10, cerchi:CR, porta:[-8, 4],
      sopra(d){ d.linee([[4.6, 9.4], [2, 10.9], [-10.8, 10.5]], CR, .45); d.mezzo(-15.6, .4, 13, .1, d.O); d.linee([[-15.6, 4], [-21.6, 4.6]], d.O); d.p([[4, 9, 2], [2, 10.4, 2], [-10.6, 10, 2]], "#2a1d1a"); d.linee([[24, 3], [10, 5]]); d.faro(18.4, 8.4, 4.8, 3.4, 1.6); d.mezzo(-22, .35, 20, .1, d.O); },
      lati(r){ [1, -1].forEach(s => { r.box(-3.6, 7.6, 4.9 * s, 6.4, 1.8, 7, "#c98b5a", OPACO, .8); r.box(-7.4, 10.4, 4.9 * s, 2.2, 6.4, 6.8, "#c98b5a", OPACO, .9, .16); r.box(-7.9, 13.4, 4.9 * s, 1.6, 1.8, 3.8, "#8f5a34", OPACO, .6); r.tubo([-10.6, 9.6, 2.6 * s], [-10.6, 13.2, 3.4 * s], .5, .5, CR, CROMO, 10); r.tubo([-10.6, 13.2, 3.4 * s], [-10.6, 13.2, 6.8 * s], .5, .5, CR, CROMO, 10); r.tubo([-10.6, 13.2, 6.8 * s], [-10.6, 9.6, 7.6 * s], .5, .5, CR, CROMO, 10); [-1.6, 0, 1.6].forEach(q => r.filo([[-1, 8.62, 4.9 * s + q], [-5, 8.62, 4.9 * s + q]], .1, "#7a4a28", OPACO, 4)); r.box(-1.6, 7.6, 11.2 * s, 9, 1.6, .7, "#a8713f", OPACO, .3); r.scarico(-26, -28, 2.6, 6 * s, .9); });
        const g = [0, 1].map(k => Array.from({length:13}, (_, i) => { const a = (i / 12 - .5) * 2; return [6.4 - 2.2 * a * a - k * 2.8, 8.8 + k * (4.6 - 1.2 * a * a), a * (10.6 - k * 1.4)]; })); r.griglia(g, "#7fa6c9", LUCIDO, () => [-6, 8, 0]); for(let i = 0; i < 12; i++) r.tubo(g[1][i], g[1][i + 1], .3, .3, N, LUCIDO, 6);
        r.tubo([2.6, 9.6, 4.9], [1.4, 10.6, 4.9], 2, 2, N, OPACO, 16); }},
    { // Prototipo
      specchi:[9.4, 10.6, 11.6], riga:"#ff3b30", pinza:"#ffd21f", pinne:0, pianta:[[27.2, 12.6, 3], [23, 15.2, 4], [10, 15.2, 2], [6, 10.4, 2], [-6, 10.4, 2], [-10, 15.2, 2], [-22, 15.2, 2], [-25, 13, 1]], scocca:[[-25, 6.6], [-14, 7.6], [0, 7.2], [12, 6], [27.2, 3.2]], gobbe:4, pancia:1.3,
      vetri:[[11, 4, 3], [3, 6.4, 3], [-7, 5, 3], [-16, 2.4, 2]], tetto:[[1.4, 3.8, 2], [-7, 3.2, 2]], cupola:[[-16, 7.4], [-6, 12.8], [0, 13.6], [4, 12.4], [11, 6.2]], ruote:[[15.4, 4.2, 4.4], [-15.4, 4.5, 5]], razze:10, cerchi:"#c9cedf",
      sopra(d){ d.linee([[-10, 3.4], [-23, 4]], d.O); d.linee([[-11, 8.6], [-22.6, 9.4]], N, 1.4); d.p([[25, 5.4, 2], [12, 7.4, 2]], N); d.p([[25.6, 2.6, 1.6], [10, 4.6, 2]], "c"); d.faro(21.6, 10, 3.6, 3, 1); d.due(-5, 7.4, 10, 1.8, .8, N); for(let i = 0; i < 4; i++) d.due(12.6 + i * 1.7, 10.8, .8, 3.4, .2, N); }, lato(d){ d.rr(-9, 2.4, 5, 3.6, .8, RETE); d.numero("88", 0, 4.3, 1.9);  d.rr(-24, 1.2, 48, 1, .3, N); },
      lati(r){ r.box(-25.4, 5.6, 0, .6, .5, 22, R, LUCE, .1); for(let i = 0; i < 7; i++) r.box(-25.6, 2, i * 3.6 - 10.8, 3, 2, .3, N, LUCIDO, .05); r.box(-26.6, 13.2, 0, 4.4, .7, 30, N, LUCIDO, .25, .12); [1, -1].forEach(s => { r.box(-26.4, 11.8, 15.2 * s, 5.4, 5, .7, "c", 0); r.box(-24.6, 10, 5 * s, 2, 6, .7, N, LUCIDO); }); r.box(-18, 10, 0, 13, 5.6, .7, "c", 0, .3, -.06); r.box(-3, 14.2, 0, 3, 1.3, 2.4, N, LUCIDO, .5); r.box(27, 1.6, 0, 3, .6, 27, N, LUCIDO, .2); }},
    { // Gran turismo
      stop:[8, 6.8, 1.6, 1.5], fasce:[[0, 5.4, 2.2, 4.1, N, LUCIDO], [1, 8, 2, 3.6, N, LUCIDO]], muso(){}, coda(){}, specchi:[1, 11.4, 12.6], pinza:"#ffd21f", lancia:[-20.6, 8.2], lampeggio:[9.6, 4.2], pianta:[[27.2, 5.4, 5], [22, 11.6, 6], [6, 12, 9], [-8, 13, 6], [-14, 15.2, 6], [-23, 15.2, 5], [-27.2, 8, 5]], scocca:[[-27.2, 8.4], [-21, 10.6], [-13, 10.8], [0, 10], [14, 9.6], [27.2, 6]],
      vetri:[[0, 8.4, 3], [-6, 10.6, 3], [-17, 8.8, 4], [-26, 4.6, 2]], tetto:[[-6.4, 7, 2], [-17, 5.4, 2]], montanti:[[-.6, 8.6], [-24, 6]], cupola:[[-26, 8], [-17, 13.6], [-10, 15.3], [-6, 14.8], [0, 9.6]], ruote:[[15.6, 4.4, 4], [-15.4, 4.5, 4.8]], razze:16, cerchi:CR, porta:[-12, -1, d => { [2.4, 4.4, 6.4].forEach(a => { d.rr(a, 5.4, 1, 3, .3, N); d.rr(a - .18, 5.4, .2, 3, .1, CR); }); }],
      sopra(d){ d.linee([[.2, 8.8], [-6, 11.4], [-17, 9.6], [-24.6, 5.2]], CR, .4); d.linee([[24.6, 4.6], [16, 6.6]], d.O); d.linee([[25, 2.6], [1, 5.4]]); d.linee([[25, 1], [1, 1.8]]); d.linee([[13.4, 8.4], [9, 8.6]], N, 1.3); d.linee([[7, 8.8], [3, 9]], N, 1.3); d.faro(18, 7, 5, 2.6, 1.3); },
      lati(r){ [1, -1].forEach(s => { r.scarico(-26, -28.2, 2.6, 4 * s, 1); }); }},
    { // Barchetta
      stop:[7, 5.4, 1.2, 1.2], fasce:[[0, 4.6, 2.4, 4.4, N, LUCIDO]], muso(){}, coda(){}, lama:0, pinne:0, riga:"#f2f3fa", lampeggio:[6.4, 6.2], pianta:[[27.2, 5, 5], [22, 9.8, 4], [18, 15.2, 5], [8, 15.2, 5], [1, 9.4, 5], [-7, 10.4, 5], [-11, 15.2, 5], [-20, 15.2, 5], [-27.2, 5.6, 5]], scocca:[[-27.2, 6.4], [-20, 8.4], [-9, 9], [2, 8.6], [14, 8], [27.2, 6.4]], gobbe:3.2, ruote:[[14, 4.4, 3.4], [-15, 4.6, 3.8]], razze:20, cerchi:CR,
      sopra(d){ d.numero("8", 13.6, 0, 4.5, Math.PI / 2); [[7, 5.6], [-8.6, 8]].forEach(e => { for(let i = 0; i <= 8; i++) d.tondi(e[0], i / 8 * e[1], .16, "#5a6180"); }); d.linee([[9, 9.6], [18, 10]], d.O);  d.p([[3.6, 4.4, 3], [0, 6.6, 3], [-7, 5.6, 3]], "#6b3f26"); d.faro(19, 9, 3.4, 3.4, 1.7); }, lato(d){ d.rr(-24, 1.4, 48, .9, .3, N); [0, 1.6, 3.2].forEach(a => d.rr(4 + a, 5, .7, 2.4, .2, N)); },
      lati(r){ r.tubo([-13, 12.6, 0], [-13.4, 13.4, 0], 1, 1.1, CR, CROMO, 14); r.specchio(5, 10.8, 5.4); r.casco(-2.2, 11, 2.6); r.sfera(-13, 8.6, 0, 8, 4.4, 4, "c", 0); r.tubo([1.6, 9, 0], [.4, 10.4, 0], 1.6, 1.6, N, OPACO, 14);
        const g = [0, 1].map(k => Array.from({length:11}, (_, i) => { const a = (i / 10 - .5) * 2; return [5 - 3 * a * a - k * 1.6, 8 + k * (3.6 - 1.4 * a * a), a * 6]; })); r.griglia(g, "#8fb4d4", LUCIDO, () => [-5, 8, 0]);
        [1, -1].forEach(s => [0, 1].forEach(k => r.tubo([4 - k * 3, 4 - k * .4, 9.6 * s], [-10, 3 - k * .4, 11.6 * s], .7, .7, CR, CROMO, 10))); }},
    { // Coupé
      fasce:[[0, 8, 2.1, 3.4, N, LUCIDO], [1, 10, 2, 3.4, N, LUCIDO], [1, 11, 5, 5.9, R, LUCE]], muso(){}, coda(){}, specchi:[6.2, 10.8, 13.4], pinza:"#ff3b30", lancia:[9, 7.6], lampeggio:[8.6, 4.4], pianta:[[27.2, 8.6, 7], [21, 12.8, 5], [6, 12, 6], [-9, 15.2, 7], [-21, 15.2, 8], [-27.2, 10, 6]], scocca:[[-27.2, 7.4], [-20, 9.8], [-12, 10.4], [2, 9.6], [14, 8.8], [22, 7], [27.2, 6]],
      vetri:[[9.6, 7.6, 3], [3, 10.4, 3], [-9, 9.4, 5], [-24, 5, 3]], cupola:[[-24, 8], [-14, 12.8], [-4, 15.2], [1, 14.8], [9.6, 8.8]], ruote:[[15.4, 4.2, 4], [-14.4, 4.5, 4.8]], razze:5, cerchi:"#d5d9e8", porta:[-7, 5, d => { d.rr(-8.4, 2.9, 17, .32, .1, d.L); d.rr(-8.4, 3.5, 17, .8, .1, d.L); }],
      tetto:[[2.6, 7.4, 2], [-8, 6.8, 3], [-22, 4.2, 2]], montanti:[[9, 8.2], [-12, 10]],
      sopra(d){ d.p([[2, 6.4, 2], [-8, 5.8, 3], [-14, 4.8, 2]], "#2a3157"); d.linee([[-24.4, 0], [-24.4, 7.4]], d.O); for(let i = 0; i < 4; i++) d.mezzo(-16.4 - i * 1.5, .6, 6.4 - i * .4, .2, N); d.p([[25, 4.4, 2], [11.4, 6, 2]], "rgba(255,255,255,.14)"); d.linee([[25, 4.6], [11, 6.4]]); },
      lati(r){ [1, -1].forEach(s => r.sfera(21.1, 7.6, 9.36 * s, 2.35, 2.12, 2.28, CR, CROMO)); [1, -1].forEach(s => { r.sfera(20.8, 7.5, 9.3 * s, 2.5, 2.3, 2.5, "c", 0); r.sfera(21.5, 7.7, 9.4 * s, 2.2, 1.9, 2, F, LUCE); r.scarico(-26, -28, 2.4, 1.6 * s, .9); }); r.box(-24.6, 9.4, 0, 4, .6, 18, "c", 0, .25, .12); }},
    { // Rally
      pinza:"#ff3b30", labbro:"#ffffff", lampeggio:[7, 8.2], pianta:[[27.2, 12, 3], [23, 15.2, 2], [8, 15.2, 1.4], [6, 13.4, 1], [-8, 13.4, 1], [-10, 15.2, 1.4], [-25, 15.2, 2], [-27.2, 14, 1]], scocca:[[-27.2, 10.6], [-20, 11.4], [0, 11], [12, 10.4], [22, 9.8], [27.2, 7.8]], n:5,
      vetri:[[10, 11, 1.6], [3, 11.8, 1], [-17, 11.6, 1], [-24, 10.6, 1]], tetto:[[2.6, 9.6, 1], [-18, 9.4, 1]], montanti:[[9.6, 11], [-23.6, 11]], cupola:[[-24, 11], [-19, 16.6], [-10, 17.6], [0, 17.2], [3, 16.8], [10, 10.2]], tn:4, ruote:[[14.6, 4.4, 4.4], [-16.4, 4.4, 4.4]], razze:8, cerchi:"#ffffff", porta:[-7, 5, d => { d.numero("88", -.8, 5.9, 2.1); [[4.6, 1.3], [7, .7]].forEach(e => d.forma1([[e[0], 3], [e[0] + 2.6, 10.6], [e[0] + 2.6 + e[1], 10.6], [e[0] + e[1], 3]], d.L));  }],
      sopra(d){  d.tondi(21.6, 10.6, .45, "#c9cfe2"); d.rr(-18, -9.4, 9, 18.8, .4, d.L); d.p([[-22, 13.6, .5], [-28, 15.2, .5]], d.L); d.due(12, 3, 7, 1.2, .3, N); d.linee([[24, 11.6], [11, 11.8]]); }, muso(d){ d.rr(-9, 5.6, 18, 1.8, .4, RETE); d.rr(-11, 1.6, 22, 2.4, .5, RETE); [-10.6, 8.2].forEach(z => d.rr(z, 5.2, 2.6, 2.4, .5, F)); }, coda(d){ d.rr(-13, 1.4, 26, 2.4, .4, N); [-13, 9.6].forEach(z => d.rr(z, 5, 3.4, 4, .5, R)); },
      lati(r){ r.tubo([-13, 17.4, 5], [-17, 22, 5], .16, .1, N, LUCIDO, 6); [1, -1].forEach(s => { r.box(8.8, 2, 13 * s, .5, 3.4, 3.4, R, OPACO, .1); r.box(-27.4, 2.8, 4 * s, .6, .8, 5, "#dfe3f5", OPACO, .1); }); r.tubo([27, 2.8, 8], [28.4, 2.8, 8], .7, .7, R, LUCIDO, 10); [-7.4, -2.5, 2.5, 7.4].forEach(z => { r.tubo([24, 8.8, z], [26.8, 8.8, z], 1.5, 2.1, N, LUCIDO, 16); r.sfera(26.7, 8.8, z, .5, 1.75, 2, F, LUCE); }); r.box(-5, 18, 0, 5, 1.6, 6, N, LUCIDO, .6); r.box(-24, 18, 0, 5, .7, 25, "c", 0, .25, .1); [1, -1].forEach(s => { r.box(-22.4, 16, 8.6 * s, 2, 4, .8, N, LUCIDO); r.box(-20.6, 2, 13.4 * s, .5, 3.6, 4, R, OPACO, .1); r.box(8.4, 11.6, 13 * s, 1.6, 1.6, 2.2, N, LUCIDO, .5); }); r.scarico(-26, -28.4, 2.2, 7, 1.1); }},
    { // Drift
      stop:[10.6, 7.2, 2, 1.1], pinza:"#ff3b30", archi:N, lampeggio:[7.4, 7.8], pianta:[[27.2, 10, 3], [22, 14.6, 3], [8, 13.6, 2], [-6, 13.6, 2], [-10, 15.2, 2], [-22, 15.2, 3], [-26, 12.6, 2]], scocca:[[-26, 9.6], [-20, 10.8], [-10, 10.8], [2, 10.2], [14, 9.4], [22, 8.2], [27.2, 5.8]], gobbe:1.8,
      vetri:[[9.6, 9.6, 2], [2, 11, 2], [-9, 10.4, 2], [-18, 8.4, 2]], tetto:[[2, 8, 1.4], [-8.6, 7.6, 1.4]], montanti:[[9, 9.8], [-17, 8.8]], cupola:[[-18, 10], [-9, 14.4], [-3, 15.4], [2, 14.8], [9.6, 9]], ruote:[[15, 4.4, 4.8], [-14.8, 4.5, 5.2]], razze:6, cerchi:"#ffb23e", porta:[-7, 5, d => { [[-9, 1.8], [-6.4, 1.2], [-4.4, .7]].forEach(e => d.forma1([[e[0], 3], [e[0] + 3, 9.6], [e[0] + 3 + e[1], 9.6], [e[0] + e[1], 3]], N)); d.numero("88", 2.4, 5.9, 1.8); }],
      sopra(d){ d.linee([[-17.4, 1.6], [-24, 1.6]], d.O); d.linee([[-18, 9.4], [-24, 9.8]], N, 1); d.p([[25.4, 7.6, 2], [10, 9.8, 1]], N); d.due(14, 2.6, 5, 2.4, .8, "c"); d.faro(20.4, 9, 4, 3, .8); d.mezzo(-21.6, .35, 22, .1, d.O); }, muso(d){ d.rr(-9, 1.6, 18, 3.4, .5, N); d.rr(-6, 2.4, 12, 1.8, .2, G); },
      lati(r){ r.filo([[27, 3, 7], [28.6, 3, 7], [28.6, 3, 9], [27, 3, 9]], .3, R, LUCIDO, 6); [1, -1].forEach(s => r.box(25, 4, 13 * s, 3.4, .4, 2.6, N, LUCIDO, .1, .35)); r.box(-26, 17, 0, 5.4, .8, 31, N, LUCIDO, .3, .14); r.box(-23.6, 17.2, 0, .8, .5, 29, "c", 0, .15); [1, -1].forEach(s => { r.box(-26, 16.6, 15.8 * s, 6.2, 4.4, .7, N, LUCIDO); r.box(-24.4, 13.2, 7.4 * s, 1.8, 7.4, .8, N, LUCIDO, .2, .2); r.box(0, 1.6, 14.4 * s, 17, .7, 3, N, LUCIDO, .2); r.box(8, 10.8, 12.6 * s, 1.6, 1.4, 2.2, N, LUCIDO, .5); }); r.box(26.4, 1.4, 0, 5, .6, 24, N, LUCIDO, .2); r.tubo([-25, 3, 7], [-28.6, 3.6, 7], 1.3, 1.5, CR, CROMO); }},
    { // Hypercar
      fasce:[[0, 6, 1.7, 2.6, N, LUCIDO]], muso(){}, specchi:[8.6, 9.6, 12.6, N], pinza:"#ff3b30", labbro:"c", filo:"c", pianta:[[27.2, 4, 3], [24, 13, 4], [17, 15.2, 5], [11, 15.2, 5], [2, 11.8, 5], [-8, 14, 4], [-15, 15.2, 3], [-22, 15.2, 3], [-26, 12.6, 1]], scocca:[[-26, 9.4], [-18, 10.6], [-8, 9.8], [2, 8.4], [14, 7.4], [27.2, 4.6]], gobbe:2.6, pancia:1.4,
      vetri:[[14, 4.8, 4], [5, 8, 4], [-5, 6.4, 4], [-14, 2.8, 2]], tetto:[[2.6, 4, 2], [-6, 3, 2]], cupola:[[-14, 9.6], [-5, 13.4], [0, 14], [4, 13.2], [14, 6.6]], ruote:[[15.4, 4.3, 4.2], [-15.6, 4.6, 5]], razze:7, cerchi:"#30333f",
      sopra(d){ d.linee([[24, 3.4], [16, 5]], d.O); d.p([[2.4, 12, 2], [-8, 14.6, 4], [-20, 14.8, 3], [-26, 12, 1], [-21, 6, 1]], N); d.p([[-7, 5.6, 4], [-14, 3.4, 3], [-26, 1.2, .8]], "c"); d.linee([[-7, 11.4], [-21, 12.4]], "c", 1.8); d.linee([[23, 6.4], [18.4, 12.2]], F, 1.5); d.linee([[25, 2.4], [15, 7.4], [9.6, 11]], N, 1.3); }, lato(d){ d.rr(-24, 1.2, 48, 1.3, .3, N); d.rr(-9, 3.6, 12, 3.4, 1.4, N); d.rr(-8.6, 4, 4, 2.6, 1, RETE);  }, coda(d){ d.rr(-12, 1, 24, 6, .8, N); d.rr(-11, 7, 22, .8, .4, R); },
      lati(r){ r.box(-26.1, 7.4, 0, .5, .45, 21, R, LUCE, .1); r.box(-25.4, 12.4, 0, 4.6, .6, 23, N, LUCIDO, .25, .16); [1, -1].forEach(s => { r.box(-24.4, 11, 7.4 * s, 2, 3, .7, N, LUCIDO); r.scarico(-25, -27, 5, 1.7 * s, 1.2); }); [-7, -3.6, 3.6, 7].forEach(z => r.box(-25.4, 2, z, 4, 2.4, .4, N, LUCIDO, .1)); }},
    { // Coda lunga
      stop:[4.4, 4.4, 1, 1], fasce:[[0, 5.6, 2.2, 3.6, N, LUCIDO]], muso(){}, coda(){}, specchi:[11.6, 10.6, 13.8], pinne:0, riga:"#f2f3fa", lampeggio:[6.8, 4.4], pianta:[[27.2, 9, 8], [18, 15.2, 10], [2, 15.2, 10], [-14, 11, 16], [-27.2, 4.6, 2.4]], scocca:[[-27.2, 5.6], [-16, 8.4], [-4, 9.8], [8, 9.6], [18, 8.2], [27.2, 5.6]], gobbe:1.4, coperte:1,
      vetri:[[16, 5, 4], [9, 9, 5], [-2, 8, 6], [-19, 2.8, 2]], tetto:[[7, 5.6, 3], [-4, 4.4, 3]], cupola:[[-19, 7], [-6, 12.8], [2, 14.6], [7, 14], [16, 8]], montanti:[[15, 6]], ruote:[[14, 4.2, 3.6], [-11, 4.2, 3.6]], razze:4, cerchi:CR, porta:[-3, 8, d => d.numero("8", 2.6, 6, 2.2)],
      sopra(d){ d.linee([[13.4, 13.2], [3, 13.2]], d.O); d.linee([[-8, 6], [-20, 4.6]], d.O); for(let i = 0; i < 3; i++) d.due(-9 - i * 1.6, 2.6, .7, 2.4, .2, N); d.mezzo(16, 14, 4, .3, d.L); d.mezzo(-3.6, 10.2, 3.4, .3, d.L); d.mezzo(-30, 11.4, 3.4, .3, d.L); d.numero("8", 20.6, 0, 3.1, Math.PI / 2); d.faro(20, 7.4, 3.8, 3.8, 1.9); },
      lati(r){ r.box(-22, 9.4, 0, 9, 5.4, .7, "c", 0, .3, .04); [1, -1].forEach(s => r.scarico(-26, -28.2, 2.4, 1.4 * s, .8)); }},
    { // Elettrica
      fasce:[[0, 8, 2.2, 3.2, N, LUCIDO], [1, 9, 2.1, 3.4, N, LUCIDO]], muso(){}, coda(){}, specchi:[12, 11.4, 14.6], filo:"#7fe9ff", piene:1, labbro:"c", pinza:"#7fe9ff", pianta:[[27.2, 13, 9], [14, 15.2, 6], [-14, 15.2, 6], [-27.2, 13, 9]], scocca:[[-27.2, 7.4], [-20, 9.8], [0, 10], [18, 9.4], [27.2, 6.4]], n:2.6,
      vetri:[[21, 8, 7], [8, 12, 6], [-12, 12, 6], [-23, 7.4, 6]], cupola:[[-23, 8.6], [-12, 14.8], [-2, 16.4], [6, 15.4], [21, 8.4]], tn:2.3, ruote:[[16, 4.4, 3.8], [-16, 4.4, 3.8]], razze:3, cerchi:"#ffffff", porta:[-8, 7, d => { d.rr(-9, 5.6, 18, .22, .1, d.O); d.rr(10, 6, 1.4, 1.4, .5, "#7fe9ff"); }],
      sopra(d){ d.linee([[-3, 12], [-23, 8.4]], "#0a0d1a", .3); d.p([[17, 5, 4], [5, 7.6, 4], [0, 7.6, 1]], "#33507a"); d.mezzo(-3, 1.2, 24, .5, "c"); d.mezzo(-13, 1.2, 23, .5, "c"); d.linee([[25.6, 0], [25, 6], [20.6, 11.6]], F, 1.1); d.linee([[-25.6, 0], [-25, 6], [-20.6, 11.6]], R, 1.1); }, coda(d){ d.rr(-8, 1.4, 16, 1.6, .5, N); }, lati(){}},
    { // Dragster
      riga:"#f2f3fa", pianta:[[26, 1.6, 1.4], [6, 3.4, 4], [-3, 6, 3], [-22, 5.6, 2]], scocca:[[-22, 6.4], [-9, 7.6], [-3, 8.4], [4, 6.8], [26, 3.4]], pancia:1.6, aperte:1, ruote:[[21, 2.9, 2.4], [-14.4, 6.6, 9.4]], bordo:[7.8, 17], razze:5, cerchi:CR,
      sopra(d){ d.linee([[25, .5], [6, 2.2]], N, .35); d.linee([[-4, 5], [-21, 4.6]], d.L, .5); d.p([[4.6, 2.8, 1.6], [-3.4, 4.4, 1.6]], N); d.mezzo(8, 15, 1.1, .5, d.L); }, lato(d){ d.fiamma(24, 1.4, 5.4, [16, 24, 29], "#ff3b1f"); d.fiamma(24, 1.7, 4.9, [10, 17, 21], "#ffd23a"); d.tondi(-8, 4, .3, "#c9cfe2");  }, muso(){}, coda(){},
      lati(r){ r.tubo([-8.2, 7.4, 0], [-7.4, 7.4, 0], 1.2, 1.2, N, LUCIDO, 14); r.tubo([-8.2, 11.4, 0], [-7.4, 11.4, 0], 1.5, 1.5, CR, CROMO, 14); r.box(-7.8, 9.4, 0, .5, 4.4, 2, "#22242e", OPACO, .1); r.box(-10, 14.2, 0, .5, 1.5, 4.2, R, LUCIDO, .1); r.filo([[-3.6, 14, 0], [-9, 10.6, 0]], .3, CR, CROMO, 6); [1, -1].forEach(s => { r.box(-26.4, 16.2, 10.85 * s, 3.4, 1.4, .1, "#ffffff", OPACO, .04); r.tubo([24, 2.4, 1 * s], [21, 2.9, 5 * s], .25, .25, G, CROMO, 6); }); r.casco(-1, 10, 2.6); r.box(-13.4, 8.6, 0, 10, 3.6, 6, G, CROMO, .5); r.box(-13.4, 11.8, 0, 7, 2.8, 4, CR, CROMO, .5); r.box(-12.4, 14.2, 0, 4.4, 2, 4.6, N, LUCIDO, .6);
        [1, -1].forEach(s => { for(let i = 0; i < 4; i++) r.tubo([-17 + i * 2.5, 8.8, 2.8 * s], [-18.6 + i * 2.5, 13, 7 * s], .55, .7, CR, CROMO, 10); r.tubo([21, 3, 1 * s], [21, 2.9, 6 * s], .35, .35, G, CROMO, 8); r.tubo([-3.6, 7.6, 3.6 * s], [-3.6, 14, 2.4 * s], .45, .45, CR, CROMO, 8); r.tubo([-24, 6, 3 * s], [-26.4, 15.6, 4 * s], .4, .4, N, LUCIDO, 8); r.tubo([-20, 6, 3 * s], [-26.4, 15.6, 4 * s], .4, .4, N, LUCIDO, 8); r.box(-26.4, 16.2, 10.4 * s, 5.8, 3.6, .7, "c", 0); });
        r.tubo([-3.6, 14, 2.4], [-3.6, 14, -2.4], .45, .45, CR, CROMO, 8); r.box(-26.4, 16.4, 0, 5, .8, 20.6, "c", 0, .3, .16); r.box(26, 2.6, 0, 3, .5, 12.6, "c", 0); r.tubo([-14.4, 6.6, 8], [-14.4, 6.6, -8], 1.2, 1.2, G, CROMO); r.box(-24.4, 6.6, 0, 3, 3.4, 5, R, OPACO, .8); }},
    { // Hot rod
      stop:[8, 6, 1.1, 1.5], riga:"#f2f3fa", pianta:[[25, 4, 1.6], [21, 5.4, 1], [4, 7.6, 1], [1, 10.4, 3], [-8, 12, 5], [-20, 12, 6], [-27.2, 7.4, 4]], scocca:[[-27.2, 6.4], [-20, 10.4], [-10, 11.4], [0, 11.4], [3, 11], [8, 10.4], [25, 9.6]], n:3.4, pancia:2.6, aperte:1,
      vetri:[[3.4, 7.4, 1], [-1, 9.4, 1], [-14, 8.8, 3], [-19, 6, 2]], tetto:[[.6, 7.6, 1], [-14, 6.4, 2]], montanti:[[3, 8], [-18, 6.6]], cupola:[[-19, 9.6], [-13, 14.8], [-5, 16.2], [.6, 16], [3.4, 11]], tn:4, ruote:[[16, 4, 3.8], [-15, 5.4, 5.6]], bordo:[15.6, 17], razze:5, cerchi:CR,
      sopra(d){ [1, -1].forEach(s => { d.fiamma(24.6, 3.9 * s, 7 * s, [13, 19], "#ff5a1f"); d.fiamma(24.6, 4.3 * s, 6.6 * s, [8, 13], "#ffc23a"); }); d.linee([[-19.4, 1.4], [-26, 1.2]], d.O); d.p([[21.4, 3.8, 1], [6, 5, 1]], N); }, lato(d){ d.fiamma(25, 3, 9.6, [20, 27, 22, 29], "#ff5a1f"); d.fiamma(25, 3.6, 9, [13, 19, 15, 21], "#ffc23a"); d.rr(-7, 7.6, 2.2, .5, .2, "#c9cfe2"); d.linee([[2, 10], [2, 3.4], [-8, 3.4], [-8, 10]], d.O, .28); }, muso(d){ d.rr(-3.6, 2.8, 7.2, 6.6, .8, CR); for(let i = -3; i <= 3; i += .75) d.rr(i - .16, 3.2, .32, 5.8, .1, N); }, coda(d){ },
      lati(r){ r.filo([[3.9, 11.4, 7.2], [1.2, 16, 6.8], [1.2, 16.5, 0], [1.2, 16, -6.8], [3.9, 11.4, -7.2]], .22, CR, CROMO, 6); r.specchio(4, 12.6, 10); r.tubo([19.4, 11.8, 0], [20.2, 11.8, 0], 1.6, 1.6, G, CROMO, 14); r.box(19.8, 9.6, 0, .4, 4, 2, "#22242e", OPACO, .1); r.sfera(25.2, 10.4, 0, .5, .8, .4, CR, CROMO); r.box(13.4, 10.4, 0, 11, 3, 6.4, G, CROMO, .5); r.box(13.4, 13.2, 0, 7.6, 2.6, 4, CR, CROMO, .5); [11, 15.6].forEach(a => { r.tubo([a, 14.4, 0], [a, 16.4, 0], 1.7, 1.9, CR, CROMO, 14); r.tubo([a, 16.4, 0], [a, 16.8, 0], 1.9, 1.5, N, LUCIDO, 14); });
        [1, -1].forEach(s => { for(let i = 0; i < 4; i++) r.tubo([9 + i * 2.9, 10, 3 * s], [8 + i * 2.9, 7.4, 8 * s], .6, .6, CR, CROMO, 8); r.tubo([18, 7.2, 8 * s], [-7, 4, 12.6 * s], .9, 1.1, CR, CROMO, 10); r.tubo([16, 4, 3 * s], [16, 4, 13 * s], .5, .5, G, CROMO, 8); r.tubo([22, 6, 4 * s], [22.6, 7, 7.2 * s], .3, .3, G, CROMO, 6); r.tubo([21, 7.4, 7.6 * s], [23, 7.4, 7.6 * s], 1, 1.7, CR, CROMO, 14); r.sfera(23, 7.4, 7.6 * s, .6, 1.5, 1.7, F, LUCE); });
        r.tubo([-15, 5.4, 12], [-15, 5.4, -12], 1, 1, G, CROMO); }},
    { // SUV (Samu, 24/12): alto e squadrato, cofano piatto, tetto lungo con le barre, tre finestrini per lato, plastiche scure in basso
      pinza:"#8b90a4", lama:0, pinne:0, spalla:1.1, gobbe:0, n:7, vano:13, pancia:2.9, piega:[[7, 1.1, .5], [7, 1, .5]], razze:5, cerchi:"#dfe3ee", ruote:[[17, 5.3, 4.6], [-16.4, 5.3, 4.6]],
      pianta:[[27.2, 10.4, 3.6], [25, 14.6, 3.2], [20, 15.2, 3], [-25, 15.2, 2.2], [-27.2, 13.6, 2]], scocca:[[-27.2, 13.6], [-25, 14.1], [-8, 14.1], [11, 14], [19, 13.7], [24.6, 13.1], [27.2, 12.2]],
      cabina:{belt:14, lean:.36, zb:profilo([[-25, 13.6], [-21, 14.2], [0, 14.4], [9, 14.2], [15, 13.2]]), x:[-25, 14.6], mx:[-20, 1], arco:[.9, 1.6], m:1.5, r:1.2, T:[[-25, 13.8], [-24, 17.8], [-22.8, 20.2], [-18, 21.2], [-8, 21.5], [-2, 21], [2.6, 19.8], [14.6, 13.8]], para:[3.2, 14.4], luno:[-24.7, -23],
        fin:[[-22.6, 11.6, -20.6, 1.8], [-3, 10.8, -3.2, 1.6], [-13.2, -3.8, -13.5, -4], [-22, -14, -20, -14.3]]},
      sopra(d){ d.linee([[24.6, 8.6], [14.4, 9.6]], d.O, .3); }, muso(){}, coda(){},
      lato(d){ [[10.2, 1], [-3.4, 1]].forEach(e => d.linee([[e[0], 13.4], [e[0], 4.6]], d.O, .3)); d.linee([[-13.8, 13.4], [-13.4, 11], [-10.6, 8.4], [-10.4, 4.6]], d.O, .3); d.linee([[10.2, 4.6], [-10.4, 4.6]], d.O, .3); d.linee([[22, 11.8], [-24, 12]], d.O, .22); [-2.4, -12.2].forEach(a => { d.rr(a - .1, 10.5, 3, 1, .5, d.O); d.rr(a, 10.7, 2.8, .65, .32, "c"); }); d.rr(-30, 0, 60, 4.1, .1, "#1b1c22"); d.rr(-11, 3.5, 22, .3, .1, "#6d7284"); },
      lati(r, k){ const S = "#1b1c22", t = k.toppa;
        [17, -16.4].forEach(x => k.ala(x, 5.75, 1.5, 3.2, "c", 0, .55));
        /* frontale: calandra larga a barre cromate, fari grandi agli angoli, fascia bassa scura con inserto argento, fendinebbia tondi */
        t(1, [-7.4, 7.4, -7.8, 7.8], 8.3, 11.5, "#0b0c11", LUCIDO, .14, 0); t(1, [-7.4, 7.4, -7.5, 7.5], 8.5, 9, CR, CROMO, .3, 0); t(1, [-7.5, 7.5, -7.7, 7.7], 10, 10.7, CR, CROMO, .3, 0); r.tubo(k.punto(1, 0, 9.95, .1), k.punto(1, 0, 9.95, .5), 1.35, 1.3, CR, CROMO, 20); r.tubo(k.punto(1, 0, 9.95, .5), k.punto(1, 0, 9.95, .56), 1.05, 1.05, "c", 0, 20);
        t(1, [-1.6, 1.6, -1.6, 1.6], 6.7, 8.2, "c", 0, .08, 0);t(1, [7.8, 15.4, 8.1, 17.6], [8, 8.9], [11.7, 11.9], "#0d0f16", LUCIDO, .16); t(1, [8.1, 15, 8.4, 17], [8.35, 9.2], [11.4, 11.6], "#aeb8d6", CROMO, .24); [[9.9, 9.95, 1.05], [12.5, 10.2, .85]].forEach(e => [1, -1].forEach(s => { const a = k.punto(1, e[0] * s, e[1], .2), b = k.punto(1, e[0] * s, e[1], .42); r.tubo(a, b, e[2], e[2] * .95, "#0d0f16", LUCIDO, 18); r.tubo(b, k.punto(1, e[0] * s, e[1], .55), e[2] * .8, e[2] * .7, F, LUCE, 16); })); t(1, [14.5, 14.9, 15.4, 16.4], 9.5, 11.2, "#ffab2e", LUCIDO, .3);
        t(1, [-18, 18, -18, 18], 2.9, 4.2, S, OPACO, .3, 0); t(1, [-10.4, 10.4, -12.6, 12.6], 4, 6.6, S, OPACO, .22, 0); t(1, [-5.6, 5.6, -5.8, 5.8], 4.5, 6.1, "#050609", OPACO, .3, 0); t(1, [-9, 9, -10, 10], 2.7, 3.5, "#cdd2e2", CROMO, .6, 0);
        [1, -1].forEach(s => { r.tubo(k.punto(1, 9.6 * s, 5.3, .15), k.punto(1, 9.6 * s, 5.3, .42), 1.1, 1.05, CR, CROMO, 18); r.tubo(k.punto(1, 9.6 * s, 5.3, .42), k.punto(1, 9.6 * s, 5.3, .5), .8, .78, F, LUCE, 16); });
        /* coda: fanali larghi che girano sul fianco, portellone, fascia scura */
        t(-1, [6.4, 16.8, 7.4, 17], [9.8, 9.4], [12.6, 12.8], "#5a0a14", LUCIDO, .16); t(-1, [7, 16.4, 7.8, 16.5], [10.2, 9.8], [12.3, 12.4], R, LUCE, .26); t(-1, [8.4, 11.4, 8.8, 11.4], 10.6, 11.4, "#ffe9e4", LUCE, .34); t(-1, [-6, 6, -6.4, 6.4], 11.4, 12.2, CR, CROMO, .25, 0); t(-1, [-3.6, 3.6, -3.6, 3.6], 8.2, 10.1, S, OPACO, .12, 0); t(-1, [-17, 17, -17, 17], 2.9, 5.2, S, OPACO, .3, 0); t(-1, [-7, 7, -7.6, 7.6], 2.8, 3.8, "#cdd2e2", CROMO, .7, 0); t(-1, [10.6, 14, 10.6, 14], 4.4, 5, R, LUCE, .45);
        [1, -1].forEach(s => { const z = x => k.zc(x, k.T(x)) - 1.6, P = [[1.6, -.3], [.4, .35], [-1.6, .65], [-6, .7], [-12, .7], [-17.6, .65], [-19.4, .4], [-20.6, -.3]].map(e => [e[0], k.T(e[0]) + e[1] + .3, s * z(e[0])]); r.filo(P, .34, "#23252e", LUCIDO, 8); r.box(-9.6, k.T(-9.6) + .5, s * z(-9.6), 1.6, .9, .55, "#23252e", LUCIDO, .2); r.box(0, 2.8, 14.4 * s, 22, .7, 1.4, S, OPACO, .25); r.scarico(-26, -28, 2.3, 8 * s, .8); });
        k.specchi(9.2, 15.3); r.box(-23.6, 20.3, 0, 3.4, .6, 18.6, "c", 0, .3, .12); r.box(-25.2, 19.8, 0, .4, .4, 5, R, LUCE, .1); r.tubo([-20, 21, 0], [-22, 23.4, 0], .16, .1, N, LUCIDO, 6); }},
    { // Compatta (Samu, 24/12): corta e raccolta, cofano corto, tetto ad arco nero a contrasto, cinque porte
      pinza:"#30333f", lama:0, pinne:0, spalla:1.5, gobbe:0, n:5.4, vano:13, pancia:2.3, piega:[[6.4, 1.2, .6], [6.4, 1.1, .5]], piene:1, razze:5, cerchi:"#eef0f8", ruote:[[17.2, 5.4, 4.6], [-17.4, 5.4, 4.6]],
      pianta:[[27.2, 9, 3.8], [24.4, 13.9, 3.8], [18, 15.2, 3.9], [-20, 15.2, 3.9], [-25.4, 14.2, 3], [-27.2, 11.4, 2.4]], scocca:[[-27.2, 12.8], [-25, 14.1], [-12, 14.3], [0, 13.9], [11, 13.8], [18, 13.3], [23, 12.5], [26, 11.6], [27.2, 10.8]],
      cabina:{belt:13.9, lean:.4, col:"#0b0c12", zb:profilo([[-25.2, 12], [-21, 13.6], [-10, 14.2], [4, 14.2], [10, 13.8], [16, 12.4]]), x:[-25.2, 15.6], mx:[-17, 0], arco:[1, 1.8], m:1.6, r:1.6, T:[[-25.2, 13.8], [-23.8, 16.6], [-21.4, 18.6], [-15, 20.1], [-7, 20.6], [-1, 20.1], [4.4, 18.6], [15.6, 13.6]], para:[3.8, 15.4], luno:[-24.8, -22.2],
        fin:[[-18.4, 11.4, -14.8, 1.4], [-3.6, 10.6, -3.8, 1.4], [-12.4, -4.6, -12.2, -4.8], [-17.6, -13, -14.6, -12.8]]},
      sopra(d){ d.linee([[24.4, 7.6], [15, 9.4]], d.O, .3); }, muso(){}, coda(){},
      lato(d){ d.linee([[10.4, 13.2], [10.6, 6], [9.8, 3.6]], d.O, .3); d.linee([[-4.2, 13.2], [-4.2, 3.6]], d.O, .3); d.linee([[-13.4, 13.2], [-12.6, 11], [-10.6, 7.4], [-10.6, 3.6]], d.O, .3); d.linee([[9.8, 3.6], [-10.6, 3.6]], d.O, .3); d.linee([[22, 11.2], [-22, 12]], d.O, .26); d.linee([[9, 5.4], [-9.4, 6]], d.O, .2); [-3.2, -11.8].forEach(a => { d.rr(a - .1, 9.8, 3, 1, .5, d.O); d.rr(a, 10, 2.8, .65, .32, "c"); }); },
      lati(r, k){ const S = "#0b0c11", t = k.toppa; [17.2, -17.4].forEach(x => k.ala(x, 5.85, .9, 2.1, "c", 0, .28));
        /* frontale: calandra unica a trapezio dal cofano al paraurti, fari sottili che partono dai suoi lati, prese d'aria */
        t(1, [-5.2, 5.2, -6.6, 6.6], [2.9, 2.9], 5.4, CR, CROMO, .14, 0); t(1, [-6.6, 6.6, -6.2, 6.2], 5.4, 10.4, CR, CROMO, .14, 0); t(1, [-4.9, 4.9, -6.25, 6.25], 3.2, 5.4, S, LUCIDO, .24, 0); t(1, [-6.25, 6.25, -5.85, 5.85], 5.4, 10.1, S, LUCIDO, .24, 0); for(let i = 0; i < 8; i++){ const y = 3.7 + i * .8, l = y < 5.4 ? 4.8 + (y - 3.2) * .6 : 6.1 - (y - 5.4) * .085; t(1, [-l, l, -l, l], y, y + .15, "#4a4f62", CROMO, .32, 0); } t(1, [-3.3, 3.3, -3.3, 3.3], 5.7, 7.2, "#23252e", OPACO, .42, 0);
        t(1, [7, 14.2, 7.2, 17.4], [8, 8.7], [10, 11.4], "#0d0f16", LUCIDO, .16); t(1, [9, 14.6, 9.2, 16.6], [8.9, 9.4], [10, 11], "#5c6688", CROMO, .22); t(1, [7.6, 14.2, 7.5, 14.7], [8.2, 8.9], [8.6, 9.3], "#ffffff", LUCE, .32); t(1, [14, 14.6, 15.8, 16.8], 8.9, 11, "#ffffff", LUCE, .32); [1, -1].forEach(s => { r.tubo(k.punto(1, 11.6 * s, 9.85, .2), k.punto(1, 11.6 * s, 9.85, .4), .95, .9, "#0d0f16", LUCIDO, 18); r.tubo(k.punto(1, 11.6 * s, 9.85, .4), k.punto(1, 11.6 * s, 9.85, .5), .7, .65, F, LUCE, 16); });
        t(1, [7.2, 15.4, 8.6, 14.8], [3, 3.6], [6, 5.7], S, LUCIDO, .16); t(1, [8.4, 14.4, 8.6, 14.4], 4.7, 4.9, "#5a5f73", CROMO, .26); [1, -1].forEach(s => r.tubo(k.punto(1, 11.4 * s, 4.4, .1), k.punto(1, 11.4 * s, 4.4, .4), .7, .66, F, LUCE, 14)); t(1, [-17, 17, -17, 17], 2.2, 2.7, S, LUCIDO, .4, 0);
        /* coda */
        t(-1, [7.2, 16.6, 6.4, 16.2], [9.3, 9.9], [12, 12.5], "#5a0a14", LUCIDO, .16); t(-1, [7.6, 16.2, 6.9, 15.8], [9.6, 10.2], [11.7, 12.2], R, LUCE, .26); t(-1, [-3.4, 3.4, -3.4, 3.4], 8.4, 10.2, "#23252e", OPACO, .14, 0); t(-1, [-9.4, 9.4, -10, 10], 2.6, 4.6, S, OPACO, .2, 0);
        [1, -1].forEach(s => r.box(0, 2.6, 14 * s, 22, .8, 1.5, "c", 0, .3)); k.specchi(8.6, 15.1); r.box(-22.8, 18.3, 0, 3.8, .6, 15.4, "#0b0c12", LUCIDO, .3, .3); r.box(-24.6, 17.5, 0, .4, .35, 5, R, LUCE, .1); r.tubo([-17, 19.8, 0], [-19.4, 22.4, 0], .16, .1, N, LUCIDO, 6); [5.4, 7.6].forEach(z => r.scarico(-26, -28, 2.6, z, .8)); }}
  ];

  /* auto da strada (SUV e Compatta, Samu 24/12): fiancate dritte, cofano quasi piatto, frontale verticale, abitacolo a parte con vetri veri. k = {r, W, H, fianco, base}
     toppa(d, bordi, y0, y1, …): pezzo che segue il frontale (d = 1) o la coda (d = -1). bordi = [sotto da, sotto a, sopra da, sopra a], misurati lungo il contorno dal centro; y può essere [a un capo, all'altro] */
  function strada(c, k){
    const {r, W, H, fianco, base} = k, C = c.cabina, T = profilo(C.T), LB = C.belt, mis = (a, b, t) => a + (b - a) * t;
    const contorno = (d, y) => { const a = d > 0 ? W.a - .01 : W.da + .01, P = [[a, 0]]; for(let i = 0; i <= 44; i++){ const x = a - d * 13 * Math.pow(i / 44, 2.2); P.push([x, Math.max(.1, fianco(x, y))]); } return P; };
    const punto = (d, t, y, su) => { const P = contorno(d, y); let l = Math.abs(t), i = 1, L; for(; i < P.length - 1; i++){ L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if(l <= L) break; l -= L; } L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) || 1; const u = Math.min(1, l / L), a = P[Math.max(0, i - 2)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], q = Math.hypot(dx, dz) || 1, g = t < 0 ? -1 : 1; return k.piega([mis(P[i - 1][0], P[i][0], u) + d * Math.abs(dz) / q * su, y, g * (mis(P[i - 1][1], P[i][1], u) + Math.abs(dx) / q * su)]); };
    const toppa = (d, B, y0, y1, col, m, su, specchio) => { const f = g => { const a = [], n = 10, v = 3, Y = (y, t) => Array.isArray(y) ? mis(y[0], y[1], t) : y; for(let i = 0; i <= n; i++){ const o = []; for(let j = 0; j <= v; j++){ const t = i / n, w = j / v; o.push(punto(d, g * mis(mis(B[0], B[1], t), mis(B[2], B[3], t), w), mis(Y(y0, t), Y(y1, t), w), su == null ? .16 : su)); } a.push(o); } r.griglia(a, col, m, () => [d * 12, 6, 0]); }; f(1); if(specchio !== 0) f(-1); };
    /* abitacolo */
    const zc = (x, y) => C.zb(x) - (y - LB) * C.lean - Math.pow(Math.max(0, y - LB) / 8, 2) * .5, arcua = (p, z0) => { const u = Math.pow(Math.max(0, p[0] > 0 ? (p[0] - C.mx[1]) / (C.x[1] - C.mx[1]) : (C.mx[0] - p[0]) / (C.mx[0] - C.x[0])), .7); return [p[0] + Math.sign(p[0]) * C.arco[p[0] > 0 ? 1 : 0] * Math.min(1, u) * (1 - Math.pow(Math.min(1, Math.abs(p[2]) / z0), 2)), p[1], p[2]]; };
    const X = []; for(let i = 0; i <= 64; i++) X.push(mis(C.x[0], C.x[1], i / 64 + Math.sin(i / 32 * Math.PI) * -.11)); X.sort((a, b) => a - b);
    const cr = .55, sez = x => { const t = T(x), y0 = Math.min(H(x), LB) - 1.6, R = Math.min(C.r || 1.3, Math.max(.05, (t - LB) * .4)), o = [], za = zc(x, t); for(let i = 0; i <= 6; i++){ const y = mis(y0, t - R, i / 6); o.push([x, y, zc(x, y)]); } const zp = zc(x, t - R); for(let i = 1; i <= 5; i++){ const a = i / 5 * Math.PI / 2; o.push([x, t - R + R * Math.sin(a), zp - R + R * Math.cos(a)]); } for(let i = 1; i < 6; i++){ const z = (zp - R) * (1 - i / 6); o.push([x, t + cr * (1 - Math.pow(z / (zp - R), 2)) * Math.min(1, (t - LB) / 3), z]); } const q = o.slice().reverse().map(p => [p[0], p[1], -p[2]]); return o.concat([[x, t + cr * Math.min(1, Math.max(0, t - LB) / 3), 0]], q).map(p => arcua(p, za)); };
    r.griglia(X.map(sez), C.col || "c", C.col ? LUCIDO : 0, p => [p[0] * .9, LB, 0]);
    /* finestrini: [sotto dietro, sotto davanti, sopra dietro, sopra davanti], y dalla cintura a m sotto il tetto */
    const finestra = (B, col, mt, su, m, giu) => [1, -1].forEach(s => { const g = []; for(let i = 0; i <= 12; i++){ const o = []; for(let j = 0; j <= 6; j++){ const x = mis(mis(B[0], B[1], i / 12), mis(B[2], B[3], i / 12), j / 6), ya = LB + (giu == null ? .55 : giu), y = mis(ya, Math.max(ya + .02, T(x) - m), j / 6), q = arcua([x, y, 0], 99); o.push([x, y, s * (zc(x, y) + su)]); } g.push(o); } r.griglia(g, col, mt, p => [p[0], p[1], 0]); });
    C.fin.forEach((B, i) => finestra(B, i ? "#141a2e" : "#08090d", i ? VETRO : LUCIDO, i ? .13 : .06, i ? C.m : C.m - .35, i ? .6 : .3));
    /* parabrezza e lunotto */
    const cristallo = (xa, xb, mz, col, mt, su) => { const g = []; for(let i = 0; i <= 12; i++){ const x = mis(xa, xb, i / 12), t = T(x), za = zc(x, t), z1 = za - mz, o = []; for(let j = 0; j <= 14; j++){ const z = z1 * (j / 7 - 1), e = (T(x + .05) - T(x - .05)) / .1, l = Math.hypot(e, 1), p = arcua([x, t + cr * (1 - Math.pow(z / Math.max(1, za - 1.3), 2)) * Math.min(1, (t - LB) / 3), z], za); o.push([p[0] - e / l * su, p[1] + su / l, z]); } g.push(o); } r.griglia(g, col, mt, p => [p[0] * .5, 8, 0]); };
    cristallo(C.para[0], C.para[1], 1.25, "#08090d", LUCIDO, .07); cristallo(C.para[0] + .5, C.para[1] - .7, 1.6, "#141a2e", VETRO, .15); cristallo(C.luno[0], C.luno[1], 1.6, "#08090d", LUCIDO, .07); cristallo(C.luno[0] + .25, C.luno[1] - .3, 2.1, "#141a2e", VETRO, .15);
    r.fine(() => [-1.5, 7.5].forEach(z => { const g = []; for(let i = 0; i <= 5; i++){ const x = C.para[1] - .5 - i * .55, t = T(x); g.push([...arcua([x, t + .55, z - i * 1.5], zc(x, t))]); } r.filo(g, .13, "#07080d", OPACO, 4); }));
    /* passaruota sporgenti, squadrati con q alto */
    const ala = (cx, ra, lar, q, col, mt, su) => [1, -1].forEach(s => { const g = []; for(let i = 0; i <= 26; i++){ const a = Math.PI * (i / 26 * 1.2 - .1), f = 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), q) + Math.pow(Math.abs(Math.sin(a)), q), 1 / q); g.push([[0, -.5], [0, su], [lar * .75, su], [lar, -.05]].map(e => { const R = (ra + .1) * (1 + (f - 1) * (e[0] + .3) / lar) + e[0], x = cx + Math.cos(a) * R, y = Math.max(base, ra * .955 + Math.sin(a) * R); return [x, y, s * (fianco(x, Math.min(y, H(x) - 1.2)) + e[1])]; })); } r.griglia(g, col, mt, p => [p[0], p[1], 0]); });
    const specchi = (x, y) => [1, -1].forEach(s => { const z = zc(x, LB); r.tubo([x + .6, y - .9, (z - .6) * s], [x, y - .5, (z + 1.6) * s], .4, .35, N, LUCIDO, 8); r.box(x, y, (z + 2) * s, 1.7, 1.9, 3, "c", 0, .7); r.fine(() => piana4(x - .9, y, (z + 2) * s)); }), piana4 = (x, y, z) => r.piana([[-.62, -1.05], [.62, -1.05], [.62, 1.05], [-.62, 1.05]].map(e => [x, y + e[0], z + e[1]]), "#9fb4d8", CROMO, [x + 5, y, z]);
    return {toppa, punto, T, zc, ala, specchi, LB};
  }

  function costruisci(m){
    const c = M[m], r = Rete(), sterzi = Rete(), W = larghezza(c.pianta), H = profilo(c.scocca, c.spigoli), [rA, rP] = c.ruote, base = c.pancia || 1.9, gola = .55, n = c.n || 3, gobbe = c.aperte ? 0 : c.gobbe == null ? 1.6 : c.gobbe;
    /* scocca: una sezione per ogni x, coi passaruota ritagliati */
    const arco = x => { if(c.aperte) return base; let b = base; [rA, rP].forEach((q, i) => { if(c.coperte && i) { const R0 = q[1] + .4, d = Math.abs(x - q[0]); if(d < R0) b = Math.max(b, q[1] * .5 + .3); return; } const R0 = q[1] + gola, d = Math.abs(x - q[0]); if(d < R0) b = Math.max(b, q[1] + Math.sqrt(R0 * R0 - d * d)); }); return b; };
    const xs = []; for(let i = 0; i <= 56; i++) xs.push((W.da + W.a) / 2 - Math.cos(Math.PI * i / 56) * (W.a - W.da) / 2 * .4 + (i / 56 - .5) * (W.a - W.da) * .6);
    if(!c.aperte) [rA, rP].forEach(q => { const R0 = q[1] + gola; [-1, 1].forEach(s => { [1.0005, .9995, .97, .9, .78].forEach(k => xs.push(q[0] + s * R0 * k)); }); });
    c.scocca.forEach(p => { if(c.spigoli || c.pozzo) xs.push(p[0]); }); xs.sort((a, b) => a - b); xs[0] = W.da + 1e-4; xs[xs.length - 1] = W.a - 1e-4;
    const LATO = 5, SU = 22, SP = c.spigoli ? 1 : c.spalla || 1.7, piega = p => { if(!c.piega) return p; const u = Math.min(1, Math.max(0, (Math.abs(p[0]) - 18) / 9)), k = u * u * (3 - 2 * u), f = c.piega[p[0] > 0 ? 1 : 0], v = p[1] - f[0]; return [p[0] - Math.sign(p[0]) * k * (v > 0 ? f[1] * v * v / 36 : f[2] * v * v / 16), p[1], p[2]]; }, sez = x => {
      const w = Math.max(.3, W(x)), b = arco(x), h = H(x), gb = gobbe * [rA, rP].reduce((s, q) => s + Math.exp(-Math.pow((x - q[0]) / 6.2, 2)), 0), s = Math.max(h - SP + gb, b + .55), r = [];
      const lato = d => { for(let i = 0; i <= LATO; i++){ const t = i / LATO, y = b + (s - b) * t, k = (y - base) / Math.max(1, s - base); r.push([x, y, d * (w - (c.spigoli ? .9 : 1.1) * Math.pow(1 - k, 2))]); } };
      lato(1); const su = []; for(let i = 1; i < SU; i++){ const a = Math.PI * i / SU, k = Math.cos(a), z = w * Math.sign(k) * Math.pow(Math.abs(k), 2 / n), u = Math.abs(z) / w, g = Math.min(1, Math.max(0, (u - .3) / .5)), lift = (s - (h - SP)) * g * g * (3 - 2 * g), hh = c.pozzo && Math.abs(z) > c.pozzo[2] && x > c.pozzo[0] - 1 && x < c.pozzo[1] + 2 ? Math.max(h, 9.6) : h; su.push([x, Math.min(hh, 99) - SP * (1 - Math.pow(Math.sin(a), 2 / n)) + lift, z]); }
      r.push(...su); const k = r.length; lato(-1); r.push(...r.splice(k).reverse()); return c.piega ? r.map(piega) : r; };
    const g = xs.map(sez), q = g[0].length;
    const mezzo = x => (base + H(x)) / 2;
    r.griglia(g, "c", 0, p => [p[0], mezzo(p[0]), 0], (p, z) => z === 1 ? uvAlto(p) : uvLato(p), c.spigoli, [0, LATO, q - 1 - LATO, q - 1]);
    if(c.cabina) [g[0], g[g.length - 1]].forEach(P => { const x = P[0][0], G = []; P = P.concat([P[0]]); for(let i = 0; i <= 5; i++) G.push(P.map(p => { const y = mezzo(x) + (p[1] - mezzo(x)) * i / 5; return [piega([Math.sign(x) * (x > 0 ? W.a : -W.da), y, 0])[0], y, p[2] * i / 5]; })); r.griglia(G, "c", 0, () => [x * .5, mezzo(x), 0]); });
    else [[g[0], 1], [g[g.length - 1], 0]].forEach(e => { const u = uvPunta(e[1]), P = e[0]; r.piana(P, "c", 0, [0, mezzo(P[0][0]), 0], P.map(u)); });
    /* sotto e dentro: scuro, così dai passaruota non si vede attraverso */
    if(!c.aperte){ const z = Math.min(W(rA[0]) - rA[2], W(rP[0]) - rP[2]) - .9; const a = rP[0] - rP[1] - 1, b = rA[0] + rA[1] + 1; let t = 99; for(let x = a; x <= b; x++) t = Math.min(t, H(x)); t = Math.min(t, c.vano || 8.4) - 1; r.box((a + b) / 2, (base + t) / 2, 0, b - a, t - base, z * 2, "#090a12", OPACO, .2); }
    r.box((W.da + W.a) / 2, base + .15, 0, (W.a - W.da) * .8, .3, Math.min(8, W(0) * 1.2), "#090a12", OPACO, .05);
    if(c.vetri){
      const w = larghezza(c.vetri), h = profilo(c.cupola, c.spigoli), tn = c.tn || 2.7, X = []; for(let i = 0; i <= 30; i++) X.push(w.da + 1e-4 + (w.a - w.da - 2e-4) * (.5 - Math.cos(Math.PI * i / 30) / 2)); if(c.spigoli) c.cupola.forEach(p => X.push(Math.max(w.da + 1e-4, Math.min(w.a - 1e-4, p[0])))); X.sort((a, b) => a - b);
      r.griglia(X.map(x => { const o = [], l = w(x), y0 = Math.min(H(x), h(x)) - 1.2, a0 = h(x); for(let i = 0; i <= 26; i++){ const a = Math.PI * i / 26, k = Math.cos(a); o.push([x, y0 + (a0 - y0) * Math.pow(Math.sin(a), 2 / tn), l * Math.sign(k) * Math.pow(Math.abs(k), 2 / tn)]); } return o; }), "c", 0, p => [p[0], 5, 0], uvAlto, c.spigoli);
    }
    const fiancoS = (x, y) => { x = Math.max(W.da + .01, Math.min(W.a - .01, x)); const h = Math.max(H(x) - SP, base + 1); return W(x) - 1.1 * Math.pow(1 - Math.max(0, Math.min(1, (y - base) / (h - base))), 2); };
    c.lati(r, c.cabina && strada(c, {r, W, H, fianco:fiancoS, base, piega}));
    /* fasce sul muso e sulla coda, che seguono la curva della pianta: [dietro, metà larghezza, y basso, y alto, colore, materiale] */
    (c.fasce || []).forEach(([d, zm, y0, y1, k, m]) => { const v = d ? -1 : 1, g = []; for(let i = 0; i <= 24; i++){ const z = (i / 12 - 1) * zm; g.push([0, 1, 2, 3].map(j => { const y = y0 + (y1 - y0) * j / 3; let a = 0, b = d ? W.da : W.a; for(let n = 0; n < 18; n++){ const x = (a + b) / 2, s = Math.max(H(x) - 1.7, base + 1); if(W(x) - 1.1 * Math.pow(1 - Math.min(1, (y - base) / (s - base)), 2) >= Math.abs(z)) a = x; else b = x; } return [a + v * .22, y, z]; })); } r.griglia(g, k, m, () => [0, 5, 0]); });
    if(c.stop){ const [z, y, rz, ry] = c.stop; let x = W.da; while(W(x) < z && x < 0) x += .1; [1, -1].forEach(d => { r.sfera(x + .1, y, z * d, 1, ry + .45, rz + .5, N, LUCIDO); r.sfera(x - .1, y, z * d, 1.1, ry, rz, R, LUCE); r.fine(() => { r.sfera(x - .16, y, z * d, 1.1, ry * .62, rz * .62, "#7a0c1c", LUCIDO); r.sfera(x - .24, y, z * d, 1.1, ry * .34, rz * .34, "#ff8a80", LUCE); }); }); } // luci di coda sugli angoli tondi
    if(!c.aperte){
      const fianco = (x, y) => { const h = Math.max(H(x) - SP, base + 1); return W(x) - 1.1 * Math.pow(1 - Math.max(0, Math.min(1, (y - base) / (h - base))), 2); };
      [rA, rP].forEach((q, i) => { if(c.coperte && i || c.cabina) return; const e = q[1] + gola + .06; [1, -1].forEach(s => { const P = []; for(let j = 0; j <= 16; j++){ const a = Math.PI * (j / 16 * 1.24 - .12), x = q[0] + Math.cos(a) * e, y = Math.max(base, q[1] + Math.sin(a) * e); P.push([x, y, (fianco(x, y) - .02) * s]); } r.fine(() => r.filo(P, .24, c.archi || "c", c.archi ? OPACO : 0, 6)); }); }); // bordo dei passaruota
      /* lama di carbonio che segue la pianta: davanti, sotto le porte, dietro */
      const lama = (a, b, f, y, k, m) => { const X = []; for(let i = 0; i <= 14; i++) X.push(a + (b - a) * i / 14); [1, -1].forEach(s => r.griglia(X.map(x => { const w = W(Math.max(W.da + .02, Math.min(W.a - .02, x - (x > 20 ? f : x < -20 ? -f : 0)))); return [[x, y - .3, s * Math.max(0, w - 2.4)], [x, y - .3, s * (w + f)], [x, y + .16, s * (w + f)], [x, y + .3, s * Math.max(0, w - 2.4)]]; }), k || N, k ? m : CARBONIO, p => [p[0], y, p[2] * .9], 0, 1)); };
      const f = c.lama == null ? .5 : c.lama; if(f){ lama(rA[0] + rA[1] + 1, Math.min(28.6, W.a + f), f, base - .1); lama(rP[0] + rP[1] + 1, rA[0] - rA[1] - 1, f, base - .1); if(c.filo) lama(rP[0] + rP[1] + 1.4, rA[0] - rA[1] - 1.4, f + .12, base + .35, c.filo, LUCE); }
      if(c.pinne !== 0){ const l = Math.min(9, W(W.da + 1.5) * .8), n = 6; r.fine(() => { for(let i = 0; i < n; i++) r.box(W.da + .9, base + .1, (i / (n - 1) * 2 - 1) * l, 2.6, 1.7, .3, N, LUCIDO, .1); }); } // estrattore
    }
    if(c.specchi) r.specchio(...c.specchi);
    const stile = {pinza:c.pinza, riga:c.riga, labbro:c.labbro, piene:c.piene};
    [rA, rP].forEach((e, i) => [1, -1].forEach(s => { const z = (c.bordo ? c.bordo[i] : W(e[0]) - .35 - (c.coperte && i ? .8 : 0)) - e[2] / 2; if(i) r.ruota(e[0], e[1], z * s, e[1], e[2], s, c.razze, c.cerchi, 0, stile); else if(s > 0) sterzi.ruota(0, 0, 0, e[1], e[2], 1, c.razze, c.cerchi, 0, stile); }));
    return {r, sterzi, ax:rA[0], ay:rA[1], az:(c.bordo ? c.bordo[0] : W(rA[0]) - .35) - rA[2] / 2};
  }

  /* ---------- officina: questo stesso file, aperto come Worker, calcola le forme delle auto della giostra su un altro filo: la pagina non si ferma ---------- */
  if(typeof document === "undefined"){
    self.onmessage = e => e.data.forEach(i => { const c = costruisci(i), g = r => ({v:new Float32Array(r.v), ix:new Uint16Array(r.ix), rade:r.rade, lontana:r.lontana}), o = {i, r:g(c.r), sterzi:g(c.sterzi), ax:c.ax, ay:c.ay, az:c.az}; self.postMessage(o, [o.r.v.buffer, o.r.ix.buffer, o.sterzi.v.buffer, o.sterzi.ix.buffer]); });
    return null;
  }
  const QUI = document.currentScript && document.currentScript.src;

  /* ---------- disegno ---------- */
  const VS = `attribute vec3 p,n;attribute vec4 c;attribute vec2 t;uniform mat4 A,B;varying vec3 P,N;varying vec4 C;varying vec2 T;varying vec3 J;void main(){J=p;vec4 w=B*vec4(p,1.);P=w.xyz;N=(B*vec4(n,0.)).xyz;C=c;T=t;gl_Position=A*w;}`;
  /* luci da salone: un pannello grande sopra, uno lungo di lato, riflessi che scorrono sulla carrozzeria mentre gira */
  const FS = `precision PREC float;varying vec3 P,N;varying vec4 C;varying vec2 T;varying vec3 J;uniform vec3 O,K;uniform sampler2D S;uniform float Q;
vec3 studio(vec3 r){vec3 e=mix(vec3(.012,.014,.035),vec3(.15,.17,.33),smoothstep(-.12,.4,r.y));e=mix(e,vec3(.06,.065,.14),smoothstep(.45,1.,r.y));
e+=K*.16*smoothstep(-.5,-.12,r.y)*smoothstep(.06,-.06,r.y);
if(r.y>.03){vec2 q=r.xz/r.y;float l=smoothstep(1.7,1.4,abs(q.x));e+=l*(vec3(1.9)*smoothstep(.34,.26,abs(q.y+.42))+vec3(1.05,1.12,1.35)*smoothstep(.13,.08,abs(q.y-.42)));}
vec2 h=normalize(r.xz+vec2(1e-4));
e+=vec3(1.15,1.2,1.4)*smoothstep(.13,.16,r.y)*smoothstep(.40,.36,r.y)*smoothstep(.45,.6,dot(h,vec2(.42,.907)));
e+=vec3(.75,.7,.95)*smoothstep(.1,.14,r.y)*smoothstep(.55,.48,r.y)*smoothstep(.84,.9,dot(h,vec2(-.95,.3)));return e;}
void main(){vec3 v=normalize(O-P),n=normalize(N);float s=dot(n,v);vec3 k=C.r<0.?K:C.rgb*C.rgb;float m=floor(C.a+.5),g=0.,w=0.,b=0.;
if(T.x>=0.){vec4 t=texture2D(S,T);vec3 c=t.rgb/max(t.a,.004);k=k*(1.-t.a)+c*c*t.a;
g=t.a*smoothstep(.05,.09,c.b-c.r)*smoothstep(.62,.42,c.b);w=t.a*step(.88,c.g)*smoothstep(.12,.2,c.r-c.b);b=t.a*(1.-g)*(1.-smoothstep(.12,.3,c.g));
w+=t.a*step(.9,c.r)*smoothstep(.3,.22,c.g)*step(c.b,.32)*.8;}
if(s<-.3){gl_FragColor=vec4(vec3(.012,.013,.03)*Q,1.);return;}
s=max(s,0.);vec3 L=normalize(vec3(.35,1.,.75));float d=max(dot(n,L),0.),u=n.y*.5+.5,f=pow(1.-s,5.),a=smoothstep(-1.,7.,P.y*sign(P.y+.01)),h=max(dot(n,normalize(L+v)),0.);vec3 e=studio(reflect(-v,n)),o;
if(m==1.)o=k*(d*.8+u*.55)+vec3(.05)*pow(1.-s,3.);
else if(m==7.)o=k*(d*.75+u*.5)+vec3(.09)*pow(h,14.)+vec3(.07,.075,.1)*pow(1.-s,3.);
else if(m==3.)o=k*(e*1.15+.10+.22*d);
else if(m==4.)o=k*1.1+e*.12;
else if(m==5.){vec2 q=(abs(n.y)>.5?J.xz:J.xy)*2.4;float c=mod(floor(q.x)+floor(q.y),2.);o=k*(d+u*.6)*(.7+1.5*c)+e*(.07+.05*c+.7*f)+vec3(.05)*pow(h,20.);}
else if(m==6.)o=k*(.3+.4*u)+e*(.3+.7*f);
else if(m==2.)o=k*(d*.85+u*.5+.06)+e*(.14+.8*f);
else{ /* vernice metallizzata: il colore riflette la luce del salone, i fianchi vanno in ombra, sopra c'è il trasparente lucido */
vec3 z=k*(d*.62+u*.34+.03)*(.42+.72*s*s);z+=k*e*(.55+.5*s)*(1.-g)+k*1.15*pow(h,7.)*(1.-g)+(k*.6+.05)*pow(h,40.)*(1.-g);o=mix(z,k*(.35+.5*u),g)+e*(mix(.085,.16,g)-.03*b+.9*f);o=mix(o,k*1.5+e*.1,min(w,1.));}
o*=mix(.4,1.,a);gl_FragColor=vec4(sqrt(o*1.14/(1.+o*.34))*Q,1.);}`;
  const VD = `attribute vec3 p;attribute vec2 t;uniform mat4 A,B;varying vec2 T;void main(){T=t;gl_Position=A*B*vec4(p,1.);}`, FD = `precision mediump float;varying vec2 T;uniform sampler2D S;uniform float a;void main(){gl_FragColor=texture2D(S,T)*a;}`;
  const tela = document.createElement("canvas"); tela.setAttribute("aria-hidden", "true");
  let gl = null, no = false, pV, pD, piano, orlo, auto = null, chi = "", ci = -1, disco = null, tex = null, giro = 0, ang = -.7, st = 0, stV = 0, prova = false, prima = 0, dens = Math.min(2, window.devicePixelRatio || 1), lenti = 0, conti = 0, mod = -1, col = "", gio = null, box = []; // gio: la giostra, quando è aperta
  function programma(v, f){ const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(q => { const s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); gl.attachShader(p, s); }); gl.linkProgram(p); if(!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || "3D"); const u = {}, a = {}; for(let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++){ const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } for(let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++){ const k = gl.getActiveAttrib(p, i).name; a[k] = gl.getAttribLocation(p, k); } return {p, u, a}; }
  const dati = (v, r) => { const ix = r.ix; const b = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, v instanceof Float32Array ? v : new Float32Array(v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix instanceof Uint16Array ? ix : new Uint16Array(ix), gl.STATIC_DRAW); return {b, i, n:ix.length, da:r.rade || 0, fino:r.lontana || ix.length}; };
  const butta = q => { if(q){ gl.deleteBuffer(q.b); gl.deleteBuffer(q.i); } };
  function immagine(vecchia, t){ const e = vecchia || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, e); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const x = gl.getExtension("EXT_texture_filter_anisotropic"); if(x) gl.texParameteri(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); return e; }
  const RP = 34, HP = 2.6; // pedana: raggio e spessore
  function avvia(){
    if(gl || no) return !!gl;
    try{
      gl = tela.getContext("webgl", {alpha:true, antialias:true, stencil:true, premultipliedAlpha:true}); if(!gl) throw 0; if(gl.isContextLost()){ gl = null; return false; }
      const h = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT); pV = programma(VS, FS.replace("PREC", h && h.precision ? "highp" : "mediump")); pD = programma(VD, FD);
      const v = [], ix = [], o = [], io = []; v.push(0, 0, 0, .5, .5); for(let i = 0; i <= 72; i++){ const a = i / 72 * 2 * Math.PI, x = Math.cos(a), z = Math.sin(a); v.push(x * RP, 0, z * RP, .5 + x * .49, .5 + z * .49); if(i) ix.push(0, i, i + 1); o.push(x * RP, 0, z * RP, .01, .002, x * RP, -HP, z * RP, .01, .024); if(i) io.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }
      piano = dati(v, {ix}); orlo = dati(o, {ix:io}); auto = tex = disco = null; box = []; visto = ""; chi = ""; ci = -1; return true;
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
  const CHIARI = {test:c => AUTO.chiaro(c)}; // auto chiare: scritte e strisce scure
  const PASSI = [
    chiara => { if(!auto || auto.m !== mod){ const c = costruisci(mod); if(auto){ butta(auto.r); butta(auto.s); } auto = {m:mod, r:dati(c.r.v, c.r), s:dati(c.sterzi.v, c.sterzi), ax:c.ax, ay:c.ay, az:c.az, ch:null}; } },
    chiara => { if(auto.ch !== chiara){ tex = immagine(tex, decora(M[mod], chiara)); auto.ch = chiara; } },
    () => { disco = immagine(disco, piattaforma(mod, col)); chi = mod + col; }];
  function carica(){ if(chi !== mod + col){ const chiara = CHIARI.test(col); PASSI.forEach(f => f(chiara)); } }
  /* la stessa preparazione un pezzo alla volta, per il podio sulla TV: dopo l'ultimo passo metti() trova tutto pronto */
  function passi(m, c){ return PASSI.map((f, i) => () => { if(!i){ gio = null; mod = M[m] ? m : 0; col = c; avvia(); } if(gl && chi !== mod + col) f(CHIARI.test(col)); }); }
  const per = (a, b) => { const o = new Float32Array(16); for(let i = 0; i < 4; i++) for(let j = 0; j < 4; j++) for(let k = 0; k < 4; k++) o[i * 4 + j] += b[i * 4 + k] * a[k * 4 + j]; return o; };
  const gira = (a, x, y, z, sy, sz) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, sy || 1, 0, 0, s * (sz || 1), 0, c * (sz || 1), 0, x || 0, y || 0, z || 0, 1]); };
  function lega(P, q, passo, campi){ gl.bindBuffer(gl.ARRAY_BUFFER, q.b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.i); for(let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); campi.forEach(c => { gl.enableVertexAttribArray(P.a[c[0]]); gl.vertexAttribPointer(P.a[c[0]], c[1], gl.FLOAT, false, passo * 4, c[2] * 4); }); }
  const CV = [["p", 3, 0], ["n", 3, 3], ["c", 4, 6], ["t", 2, 10]], CP = [["p", 3, 0], ["t", 2, 3]];
  function pezzoPedana(q, A, B, d, forza){ gl.useProgram(pD.p); gl.uniformMatrix4fv(pD.u.A, false, A); gl.uniformMatrix4fv(pD.u.B, false, B); gl.uniform1i(pD.u.S, 0); gl.uniform1f(pD.u.a, forza); gl.bindTexture(gl.TEXTURE_2D, d); lega(pD, q, 5, CP); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0); }
  function pezzoAuto(q, t, A, occhio, B, S, segno, forza, lontana){ const triangoli = d => gl.drawElements(gl.TRIANGLES, lontana ? d.fino : d.n - d.da, gl.UNSIGNED_SHORT, lontana ? 0 : d.da * 2); gl.useProgram(pV.p); gl.uniformMatrix4fv(pV.u.A, false, A); gl.uniform3fv(pV.u.O, occhio); const k = hex(col); gl.uniform3f(pV.u.K, k[0] * k[0], k[1] * k[1], k[2] * k[2]); gl.uniform1f(pV.u.Q, forza); gl.uniform1i(pV.u.S, 0); gl.bindTexture(gl.TEXTURE_2D, t);
    const Y = per(B, gira(0, 0, 0, 0, segno)); gl.uniformMatrix4fv(pV.u.B, false, Y); lega(pV, q.r, 12, CV); triangoli(q.r);
    lega(pV, q.s, 12, CV); [1, -1].forEach(s => { gl.uniformMatrix4fv(pV.u.B, false, per(Y, gira(S, q.ax, q.ay, q.az * LARGO * s, 1, s))); triangoli(q.s); }); }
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
  /* ---------- giostra: le diciotto auto su una circonferenza, ognuna sulla sua pedana; quella davanti è la scelta ----------
     pos = posizione (cresce verso destra, senza fine), meta = dove si ferma, gv = quanto è girata col dito l'auto davanti */
  const NM = M.length, PASSO = 2 * Math.PI / NM, RG = 32.5 / Math.sin(PASSO / 2), PICCOLA = .74, POSA = -.6;
  // box, per modello: geometria e immagini piccole, tenute; quelle a piena definizione solo per l'auto davanti e le due vicine
  /* posto dell'auto a scarto o: sulla circonferenza, piccola di lato e dietro, intera davanti */
  const posto = (o, extra) => { const t = o * PASSO, k = PICCOLA + (1 - PICCOLA) * Math.pow(Math.max(0, 1 - Math.abs(o)), .8), B = gira(POSA + t + extra, RG * Math.sin(t), 0, RG * (Math.cos(t) - 1)); for(let i = 0; i < 12; i++) B[i] *= k; return B; };
  const giusto = i => ((i % NM) + NM) % NM, scarto = i => { const o = giusto(i - (gio ? gio.pos : mod)); return o > NM / 2 ? o - NM : o; }; // passi dal davanti, da -9 a 9
  /* le forme arrivano dall'officina; se il telefono non ce la fa (o si rompe) si calcolano qui */
  let officina = null, arrivate = [], guardia = 0; // null = chiusa, false = non disponibile
  function chiudi(esito){ clearTimeout(guardia); if(officina) officina.terminate(); officina = esito; parti(); }
  function ordina(){
    if(officina !== null) return; const v = ordine().filter(i => !box[i] && !arrivate[i]); if(!v.length) return;
    const veglia = () => { clearTimeout(guardia); guardia = setTimeout(() => chiudi(false), 5000); };
    try{ officina = new Worker(QUI); officina.onmessage = e => { arrivate[e.data.i] = e.data; if(v.every(i => box[i] || arrivate[i])) chiudi(null); else { veglia(); parti(); } }; officina.onerror = () => chiudi(false); officina.postMessage(v); veglia(); }catch(_){ officina = false; }
  }
  const forma = i => arrivate[i] || officina === false; // si può preparare adesso
  function prepara(i){ const c = arrivate[i] || costruisci(i); delete arrivate[i]; box[i] = {r:dati(c.r.v, c.r), s:dati(c.sterzi.v, c.sterzi), ax:c.ax, ay:c.ay, az:c.az, nato:0}; }
  function vesti(i, uno){ const q = box[i], chiara = CHIARI.test(col); // uno: un passo solo
    if(q.ch !== chiara){ q.t = immagine(q.t, ridotta(decora(M[i], chiara), 512)); q.ch = chiara; if(q.T){ gl.deleteTexture(q.T); q.T = null; } if(uno) return; }
    if(q.col !== col){ q.d = immagine(q.d, ridotta(piattaforma(i, col), 256)); q.col = col; if(q.D){ gl.deleteTexture(q.D); q.D = null; } } }
  const pronta = i => box[i] && box[i].ch === CHIARI.test(col) && box[i].col === col;
  const ordine = () => Array.from({length:NM}, (_, i) => i).sort((a, b) => Math.abs(scarto(a)) - Math.abs(scarto(b))), tutte = () => { for(let i = 0; i < NM; i++) if(!pronta(i)) return false; return true; }; // ordine: dal davanti verso il fondo
  /* un passo breve sull'auto non ancora pronta più vicina, entro lo scarto lim; falso = niente da fare per ora (o si aspetta l'officina) */
  function unPasso(v, lim){ const i = v.find(k => !pronta(k) && Math.abs(scarto(k)) < lim && (box[k] || forma(k))); if(i == null) return false; if(!box[i]) prepara(i); else vesti(i, true); lenti = conti = 0; return true; }
  /* a giostra ferma si lavora svelti, tanto non si muove nulla; mentre si scorre un passo alla volta e solo per le auto che stanno per arrivare davanti; le immagini grandi solo a giostra ferma e completa */
  function lavora(ferma){
    const v = ordine(); if(!tutte()){ ordina(); const t = performance.now(); let n = 0; while(n < (ferma ? 12 : 1) && unPasso(v, ferma ? 99 : 3.6)){ n++; if(performance.now() - t > 14) break; } return n > 0; }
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
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); pezzoPedana(piano, A, B, d, luce); gl.disable(gl.BLEND); pezzoAuto(q, tx, A, occhio, B, 0, 1, luce, v > 1.6); });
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
    /* compaiono tutte insieme, quando ci sono tutte; solo chi scorre prima vede già le vicine */
    const ok = tutte(), fermo = lib && g.meta == null; box.forEach((q, i) => { if(q.nato < 1 && (ok || pronta(i) && (q.nato || !fermo))){ q.nato = Math.min(1, q.nato + d * 5 + .01); vivo = true; } });
    return vivo;
  }
  /* in sala, mentre la propria auto gira, si preparano piano le altre: aprendo «Cambia auto» la giostra è già completa */
  let calma = 0, pari = 0, visto = "";
  function anticipa(t){ if(prova || mano) return; if(visto !== chi){ visto = chi; calma = t + 500; } if(t < calma || (pari ^= 1) || tutte()) return; ordina(); unPasso(ordine(), 99); }
  const GIRO = 18, PIANO = 2 * Math.PI / GIRO; // secondi per un giro intero; velocità della pedana lasciata a sé
  /* il dito sulla pedana (Samu, 26/12): l'auto segue il dito, lasciata continua per inerzia e poi torna a girare piano */
  let mano = null, vel = PIANO;
  function passo(t){
    giro = 0; if(!tela.isConnected || document.hidden || !gl) return; const d = Math.min(100, t - prima) / 1000; prima = t; if(gio){ const vivo = anima(d); disegna(); if(vivo) giro = requestAnimationFrame(passo); else return; }
    else { giro = requestAnimationFrame(passo); anticipa(t); if(!mano){ vel += (PIANO - vel) * (1 - Math.exp(-d * 2.2)); ang += d * vel; } st += (stV - st) * Math.min(1, d * 14); disegna(); }
    /* telefono lento: sotto i 25 fotogrammi al secondo si disegna più piccolo (30 fissi sono il risparmio energetico dell'iPhone, non lentezza) */
    if(++conti > 20){ lenti = d > .04 ? lenti + 1 : Math.max(0, lenti - .5); if(lenti > 30 && dens > .8){ dens = Math.max(.75, dens * .75); lenti = conti = 0; } }
  }
  const parti = () => { if(!giro && gl && tela.isConnected && !document.hidden){ prima = performance.now(); conti = 0; giro = requestAnimationFrame(passo); } };
  document.addEventListener("visibilitychange", parti); addEventListener("resize", () => { if(gio) setTimeout(parti, 60); });
  /* la pagina rifà spesso il suo HTML: la tela (e la rotazione) resta sempre la stessa e viene rimessa al suo posto */
  function parti0(){ if(avvia()) parti(); }
  function giostra(dove, m, c, cambia, scelta){
    m = M[m] ? m : 0; mano = null; const nuova = !gio || tela.parentNode !== dove; if(!nuova && col === c) return !no; col = c; if(nuova) gio = {pos:m, meta:null, gv:0, vv:0, sc:m, detto:m, dito:null, cambia, scelta};
    const ok = avvia(); if(no){ gio = null; return false; } if(nuova) dove.appendChild(tela); if(!ok) return true; lenti = 0;
    try{ if(!pronta(m)){ if(!box[m]) prepara(m); vesti(m); } if(nuova){ const ok = tutte(); box.forEach((q, i) => { q.nato = ok || i === m ? 1 : 0; }); } box[m].nato = 1; disegna(); }catch(_){ no = true; gl = gio = null; tela.remove(); return false; } parti(); return true;
  }
  /* il dito sulla giostra: x, y nella tela. Sceso sull'auto davanti la gira, altrove fa scorrere; un tocco su un'altra auto la porta davanti */
  function giu(x, y){ if(!gio){ mano = prova ? null : {x, t:performance.now(), v:0}; return; } const s = sotto(x, y), t = performance.now(); gio.dito = {x, da:x, t, v:0, s, auto:s === 0 && gio.meta == null, mosso:false}; if(gio.dito.auto) gio.vv = 0; else gio.meta = null; parti(); }
  function muovi(x){ if(mano && !gio){ const t = performance.now(), k = (x - mano.x) * Math.PI / (Math.min(tela.clientWidth, tela.clientHeight * 1.6) * .75 || 1); mano.v = mano.v * .6 + k / (Math.max(4, t - mano.t) / 1000) * .4; mano.x = x; mano.t = t; ang += k; return; } const q = gio && gio.dito; if(!q) return; const t = performance.now(), dx = x - q.x; if(!q.mosso){ if(Math.abs(x - q.da) < 6) return; q.mosso = true; q.x = x; q.t = t; return; }
    const k = q.auto ? dx * Math.PI / (gio.passoPx * 1.5) : -dx / gio.passoPx, dt = Math.max(4, t - q.t) / 1000; q.v = q.v * .6 + k / dt * .4; q.x = x; q.t = t; if(q.auto) gio.gv += k; else gio.pos += k; parti(); }
  function su(){ if(mano){ vel = performance.now() - mano.t > 90 ? 0 : Math.max(-9, Math.min(9, mano.v)); mano = null; } const q = gio && gio.dito; if(!q) return; gio.dito = null; const v = performance.now() - q.t > 90 ? 0 : q.v;
    if(q.auto) gio.vv = q.mosso ? Math.max(-9, Math.min(9, v)) : 0; else if(!q.mosso) gio.meta = Math.round(gio.pos) + (q.s || 0); else { const da = Math.round(gio.pos), m = Math.round(gio.pos + Math.max(-4, Math.min(4, v * .2))); gio.meta = m === da && Math.abs(v) > 1.2 ? Math.round(gio.pos + Math.sign(v) * .5) : m; } parti(); }
  function vai(d){ if(!gio) return; gio.meta = Math.round(gio.meta == null ? gio.pos : gio.meta) + d; parti(); }
  function metti(dove, m, c, pr){ gio = null; mod = M[m] ? m : 0; col = c; prova = !!pr; if(prova) mano = null; const ok = avvia(); if(no) return false; if(tela.parentNode !== dove) dove.appendChild(tela); if(!ok) return true; /* contesto perso (app in secondo piano): torna da solo */ try{ disegna(); }catch(_){ no = true; gl = null; tela.remove(); return false; } parti(); return true; }
  return {_officina:{Rete, decora, M, CHIARI, costruisci}, metti, passi, giostra, giu, muovi, su, vai, davanti:() => gio ? giusto(Math.round(gio.meta == null ? gio.pos : gio.meta)) : -1, _gio:() => gio, _box:() => box, sterza(v){ stV = v; }, va:() => !no, _ang:v => v ? vel : ang, _prova(a, s){ ang = a; st = stV = s || 0; cancelAnimationFrame(giro); giro = 1; disegna(); return (auto.r.n - auto.r.da) / 3; }};
})();
