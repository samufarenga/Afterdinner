/* GP DI·VANO: la moviola dell'arrivo (Samu, 23/12). A gara finita, prima del podio, la telecamera scende dalla vista dall'alto fin dentro l'auto di chi ha vinto
   e si rivedono gli ultimi secondi quasi a velocità vera, con le posizioni VERE di tutte le auto, fino alla bandiera a scacchi.
   In gara costa solo un nastro di numeri in memoria (30 posizioni al secondo, ultimi 7 secondi). Tutto il pesante si prepara PRIMA, in sala e a piccoli passi (anticipa): sulla TCL di Samu, fatto dopo
   l'arrivo, dava scatti e non finiva in tempo. Le forme (pista, tribune, auto) nascono in due Worker; questo stesso file, aperto come Worker, costruisce la pista. Dopo l'arrivo restano solo le posizioni.
   WebGL scritto a mano, solo ES2015 (Chromium 69). Le forme delle auto vengono da lib/corse-3d.js. Senza WebGL, o se la TV non regge, si va dritti al podio.
   Misure: 1 unità = 1 pixel della pista vista dall'alto = circa 10 cm. x = destra, y = altezza, z = in basso sullo schermo. */
if(typeof window === "undefined") self.window = self; // dentro il Worker
window.MOVIOLA = (function(){
  const SC = .74, OGNI = 2, CAP = 210, MAX = 12, W = 1600, H = 900, ALTO = 30; // ALTO = quanto sale la strada sui ponti
  const TOT = 6.7, DISCESA = [.3, 2.05, 2.75], LINEA = 6.35; // secondi: comincia a scendere, è dietro l'auto, è dentro
  const mod = (a, n) => ((a % n) + n) % n, giro = a => { while(a > Math.PI) a -= 2 * Math.PI; while(a < -Math.PI) a += 2 * Math.PI; return a; };
  const lim = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, liscio = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

  /* ---------- il nastro: per ogni auto x, y, angolo e punto della pista ---------- */
  const nastro = new Float32Array(CAP * MAX * 4), tempi = new Float32Array(CAP); let nk = 0, conta = 0, chi = [], stop = 0;
  /* quanto manca, da 1 a 0: serve alla barra del caricamento */
  function resta(){ if(!Z) return 1; const o = Z.o, n = o.auto.length || 1, v = o.auto.filter(a => Z.forme[a.m] && !Z.forme[a.m].v && Z.vesti[abito(a, 256)]).length; return 1 - (.3 * Math.min(1, Z.base / 13) + .15 * (Z.luce === o.posto.giorno ? 1 : (Z.luceN || 0) / 7) + .2 * (Z.mondoK === o.chiave ? 1 : Z.nuovo ? .5 : 0) + .2 * v / n + .15 * (Z.misK === o.chiave ? 1 : Math.min(.95, (Z.misN || 0) / 12))); }
  function zero(){ nk = conta = stop = 0; chi = []; }
  /* comincia una sessione: i Worker ancora al lavoro si fermano, dopo l'arrivo si riparte da lì */
  function sospendi(){ if(!Z || Z.film || Z.pronto) return; if(Z.wM){ Z.wM.terminate(); Z.wM = null; Z.chiesta = null; } if(Z.wA){ Z.wA.terminate(); Z.wA = null; } if(Z.wS){ Z.wS.terminate(); Z.wS = null; for(const k in Z.forme) if(Z.forme[k].v) Z.forme[k].v.via = false; }
    if(Z.scelta && cv) cv.width = cv.height = 2; } // in gara la tela grande non serve: la memoria grafica resta alla pista. Si riapre nei fotogrammi nascosti dopo l'arrivo
  function registra(L, tempo){
    if(stop && tempo > stop) return; if(conta++ % OGNI) return; const k = nk % CAP, b = k * MAX * 4; tempi[k] = tempo; nk++;
    for(let i = 0; i < MAX; i++) nastro[b + i * 4 + 3] = -1e9;
    for(let i = 0; i < L.length; i++){ const p = L[i]; let j = chi.indexOf(p.id); if(j < 0){ if(chi.length >= MAX) continue; j = chi.push(p.id) - 1; } const q = b + j * 4; nastro[q] = p.x; nastro[q + 1] = p.y; nastro[q + 2] = p.a; nastro[q + 3] = p.prog; if(p.fin && !stop) stop = p.fin + 1; }
  }
  /* dov'era l'auto j all'istante t: curva morbida tra le posizioni registrate */
  function dove(j, t, o){
    if(Z && Z.finta){ const g = 60 + t * 28 + (j % 2 ? -5 : 5) * j, R = Z.finta.R, N = Z.finta.N, i = Math.floor(g), a = R[mod(i, N)], b = R[mod(i + 1, N)]; return {x:mix(a.x, b.x, g - i), y:mix(a.y, b.y, g - i), a:a.a + giro(b.a - a.a) * (g - i), g:mod(g, N)}; } // prova in sala: auto finte in fila
    const n = Math.min(nk, CAP), da = nk - n; let a = da, b = nk - 1; if(n < 4) return null; while(b - a > 1){ const m = (a + b) >> 1; if(tempi[m % CAP] <= t) a = m; else b = m; }
    const f = lim((t - tempi[a % CAP]) / ((tempi[b % CAP] - tempi[a % CAP]) || 1), 0, 1), q = k => (lim(k, da, nk - 1) % CAP) * MAX * 4 + j * 4, A = q(a), B = q(b), P = q(a - 1), D = q(b + 1);
    if(nastro[A + 3] < -1e8 || nastro[B + 3] < -1e8) return null; const c = i => { const p1 = nastro[A + i], p2 = nastro[B + i], p0 = nastro[P + 3] < -1e8 ? p1 : nastro[P + i], p3 = nastro[D + 3] < -1e8 ? p2 : nastro[D + i]; if(Math.abs(p2 - p1) > 40) return f < .5 ? p1 : p2; return p1 + .5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0))); };
    o = o || {}; o.x = c(0); o.y = c(1); o.a = nastro[A + 2] + giro(nastro[B + 2] - nastro[A + 2]) * f; o.g = mix(nastro[A + 3], nastro[B + 3], f); return o;
  }

  /* ---------- matrici (per colonne) ---------- */
  const per = (a, b) => { const o = new Float32Array(16); for(let i = 0; i < 4; i++) for(let j = 0; j < 4; j++) o[i * 4 + j] = b[i * 4] * a[j] + b[i * 4 + 1] * a[4 + j] + b[i * 4 + 2] * a[8 + j] + b[i * 4 + 3] * a[12 + j]; return o; };
  const norma = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const lente = (fy, as, vic, lon, sp) => new Float32Array([(sp ? -1 : 1) / (Math.tan(fy / 2) * as), 0, 0, 0, 0, 1 / Math.tan(fy / 2), 0, 0, 0, 0, (lon + vic) / (vic - lon), -1, 0, 0, 2 * lon * vic / (vic - lon), 0]);
  /* camera = {p, q}: posizione e quaternione. base(avanti, su) -> quaternione */
  function base(av, su){ const f = norma(av), r = norma(croce(f, su)), u = croce(r, f), m = [r[0], u[0], -f[0], r[1], u[1], -f[1], r[2], u[2], -f[2]], t = m[0] + m[4] + m[8]; let s;
    if(t > 0){ s = Math.sqrt(t + 1) * 2; return [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4]; } if(m[0] > m[4] && m[0] > m[8]){ s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; return [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s]; }
    if(m[4] > m[8]){ s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; return [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s]; } s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; return [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s]; }
  function fra(a, b, t){ let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if(d < 0){ d = -d; s = -1; } let u = 1 - t, v = t; if(d < .9995){ const k = Math.acos(d), z = Math.sin(k); u = Math.sin(u * k) / z; v = Math.sin(v * k) / z; } const o = a.map((e, i) => e * u + b[i] * s * v), l = Math.hypot(o[0], o[1], o[2], o[3]); return o.map(e => e / l); }
  const assi = q => { const x = q[0], y = q[1], z = q[2], w = q[3]; return {r:[1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)], u:[2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)], b:[2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]}; };
  function vista(p, q){ const a = assi(q); return new Float32Array([a.r[0], a.u[0], a.b[0], 0, a.r[1], a.u[1], a.b[1], 0, a.r[2], a.u[2], a.b[2], 0, -punto(a.r, p), -punto(a.u, p), -punto(a.b, p), 1]); }
  /* auto o pezzo: x muso, y alto, z fianco, girato di a, col muso su di be */
  function posa(x, y, z, a, be, k){ const c = Math.cos(a), s = Math.sin(a), cb = Math.cos(be || 0), sb = Math.sin(be || 0); k = k || SC; return new Float32Array([c * cb * k, sb * k, s * cb * k, 0, -c * sb * k, cb * k, -s * sb * k, 0, -s * k, 0, c * k, 0, x, y, z, 1]); }

  /* ---------- colori di notte e di giorno, gli stessi toni della pista vista dall'alto ---------- */
  const TINTE = SOLE => { const T = (n, g) => { const c = SOLE ? g : n; return [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16) / 255); }; return {
    asfalto:T("#7d8094", "#6d7287"), ponte:T("#8689a0", "#7b8099"), fuga:T("#2f49b8", "#7d9fe6"), fuga2:T("#2a3fae", "#6c90dc"), riga:T("#f4f6ff", "#ffffff"), erba:T("#25326f", "#6fb95f"), muro:T("#8f9ad8", "#c4d2f0"), muroB:T("#5b68b4", "#9db2e0"), filo:T("#cdd8ff", "#ffffff"), filoP:T("#ffb145", "#ffa41b"), fuori:T("#39458c", "#8fa3cf"),
    rosso:T("#ff3a63", "#e62f4f"), bianco:T("#f4f6ff", "#f6f7ff"), cemento:T("#5d68a8", "#b9c5e2"), cementoB:T("#465092", "#a2b1d6"), tetto:T("#cfd8ff", "#f4f7ff"), palo:T("#7a86c8", "#c3cbe0"), scuro:T("#171b3c", "#3d4668"), nebbia:T("#1c2258", "#cfe3f5"), alto:T("#070923", "#4f95e0"), casa:T("#7681c4", "#e3e9f8"), casaB:T("#4a5596", "#b9c8ea") }; };

  /* ---------- mondo: maglia unica colorata, a riquadri di 320: si disegnano solo quelli davanti alla telecamera ---------- */
  function Maglia(passo){ const celle = {};
    return {quad(P){ let x = 0, z = 0, r = 0; for(let i = 0; i < 4; i++){ x += P[i][0] / 4; z += P[i][2] / 4; } for(let i = 0; i < 4; i++) r = Math.max(r, Math.hypot(P[i][0] - x, P[i][2] - z)); const n = r > 500 ? "tutto" : Math.floor(x / 320) + "," + Math.floor(z / 320), c = celle[n] || (celle[n] = {v:[], x0:1e9, x1:-1e9, z0:1e9, z1:-1e9}); for(let i = 0; i < 4; i++){ for(let j = 0; j < passo; j++) c.v.push(P[i][j]); c.x0 = Math.min(c.x0, P[i][0]); c.x1 = Math.max(c.x1, P[i][0]); c.z0 = Math.min(c.z0, P[i][2]); c.z1 = Math.max(c.z1, P[i][2]); } },
      chiudi(){ const pezzi = []; let L = [], n = 0; const giu = () => { if(!n) return; const v = new Float32Array(n * passo), ix = new Uint16Array(n * 1.5), tratti = []; let a = 0, b = 0; L.forEach(c => { v.set(c.v, a * passo); const m = c.v.length / passo, da = b; for(let i = 0; i < m; i += 4){ const q = a + i; ix[b++] = q; ix[b++] = q + 1; ix[b++] = q + 2; ix[b++] = q; ix[b++] = q + 2; ix[b++] = q + 3; } a += m; tratti.push({da:da, n:b - da, x:(c.x0 + c.x1) / 2, z:(c.z0 + c.z1) / 2, r:Math.hypot(c.x1 - c.x0, c.z1 - c.z0) / 2 + 60}); }); pezzi.push({v:v, ix:ix, tratti:tratti}); L = []; n = 0; };
        Object.keys(celle).sort((a, b) => (a === "tutto") - (b === "tutto")).forEach(k => { const c = celle[k]; while(c.v.length){ const p = c.v.length > 60000 * passo ? Object.assign({}, c, {v:c.v.splice(0, 60000 * passo)}) : c, m = p.v.length / passo; if(n + m > 65000) giu(); L.push(p); n += m; if(p === c) break; } }); giu(); return pezzi; }}; }

  /* mondo(G, posto): strada, cordoli, muri, ponti, tribune, case, torri. Restituisce i mucchi da mandare alla scheda grafica */
  function mondo(G, posto){
    const R = G.R, N = G.N, LA = CORSE.LARGA, MU = CORSE.MURO, SOLE = posto.giorno, C = TINTE(SOLE), M = Maglia(9), S = Maglia(12), L = Maglia(12), P = Maglia(12); // M mondo, S figure (alberi, scritte), L luci, P pubblico
    /* altezza della strada, punto per punto */
    const hh = new Float32Array(N); G.ponti.forEach(b => { for(let i = b.da - 15; i <= b.a + 15; i++) hh[mod(i, N)] = Math.max(hh[mod(i, N)], ALTO * liscio(b.da - 15, b.da - 1, i) * (1 - liscio(b.a + 1, b.a + 15, i))); });
    const alto = i => { const a = Math.floor(i), f = i - a; return mix(hh[mod(a, N)], hh[mod(a + 1, N)], f); };
    const pt = (i, o, y) => { const a = Math.floor(i), f = i - a, r = R[mod(a, N)], q = R[mod(a + 1, N)], x = mix(r.x, q.x, f), z = mix(r.y, q.y, f), nx = mix(-Math.sin(r.a), -Math.sin(q.a), f), nz = mix(Math.cos(r.a), Math.cos(q.a), f), l = Math.hypot(nx, nz) || 1; return [x + nx / l * o, alto(i) + (y || 0), z + nz / l * o]; };
    const idea = i => { const a = Math.floor(i), f = i - a; return mix(R[mod(a, N)].o, R[mod(a + 1, N)].o, f); };
    const dist = (x, z) => { let m = 1e9; for(let i = 0; i < N; i += 2){ const dx = R[i].x - x, dz = R[i].y - z, d = dx * dx + dz * dz; if(d < m) m = d; } return Math.sqrt(m); };
    /* vertice: posizione, colore, quanto fa luce da sé, u, v della grana (u < 0 = liscio) */
    const V = (p, c, k, e, u, v) => [p[0], p[1], p[2], c[0] * k, c[1] * k, c[2] * k, e || 0, u == null ? -9 : u, v || 0];
    const faccia = (a, b, c, d, col, k, e) => M.quad([V(a, col, k, e), V(b, col, k, e), V(c, col, k, e), V(d, col, k, e)]);
    /* scatola girata: centro, metà misure, angolo; k = luce sulle facce (sopra, lunghe, corte) */
    const scatola = (x, y, z, lx, ly, lz, a, col, e, sopra) => { const c = Math.cos(a || 0), s = Math.sin(a || 0), q = (i, j, k) => [x + i * lx * c - k * lz * s, y + j * ly, z + i * lx * s + k * lz * c]; faccia(q(-1, 1, -1), q(1, 1, -1), q(1, 1, 1), q(-1, 1, 1), sopra || col, 1, e); faccia(q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1), col, .82, e); faccia(q(-1, -1, -1), q(1, -1, -1), q(1, 1, -1), q(-1, 1, -1), col, .66, e); faccia(q(1, -1, -1), q(1, -1, 1), q(1, 1, 1), q(1, 1, -1), col, .74, e); faccia(q(-1, -1, -1), q(-1, -1, 1), q(-1, 1, 1), q(-1, 1, -1), col, .58, e); };

    { const n = 3000, u = n / 90; M.quad([[-n, -n], [n + W, -n], [n + W, n + H], [-n, n + H]].map(q => V([q[0], -.7, q[1]], C.erba, 1, 0, q[0] / 90 + u, 2 + q[1] / 90 + 40))); }
    /* tratti: corti in curva, lunghi sul dritto */
    const st = [0]; while(st[st.length - 1] < N){ const i = st[st.length - 1], c = Math.max(Math.abs(R[mod(Math.floor(i), N)].c), Math.abs(R[mod(Math.floor(i) + 2, N)].c)); st.push(Math.min(N, i + (c > .0015 || hh[mod(Math.floor(i), N)] > 0 || hh[mod(Math.floor(i) + 2, N)] > 0 ? 1.5 : 2.5))); }
    const OF = [-LA, -34, -20, -7, 7, 20, 34, LA], sotto = i => { const h = alto(i); if(h < 8) return false; for(const s of [-1, 1]){ const p = pt(i, s * (MU + 4)); for(let j = 0; j < N; j += 2){ if(hh[j] > h - 14) continue; if(Math.hypot(R[j].x - p[0], R[j].y - p[2]) < MU + 8) return true; } } return false; };
    for(let k = 0; k < st.length - 1; k++){
      const a = st[k], b = st[k + 1], h = Math.max(alto(a), alto(b)), pon = h > 12, as = pon ? C.ponte : C.asfalto, filo = pon ? C.filoP : C.filo, va = a / 14, vb = b / 14;
      const gomma = (i, o) => 1 - .3 * Math.exp(-Math.pow((o - idea(i)) / 15, 2)); // l'asfalto è più scuro dove passano tutti
      for(let j = 0; j < OF.length - 1; j++){ const o = OF[j], q = OF[j + 1]; M.quad([V(pt(a, o), as, gomma(a, o), 0, o / 98, va), V(pt(b, o), as, gomma(b, o), 0, o / 98, vb), V(pt(b, q), as, gomma(b, q), 0, q / 98, vb), V(pt(a, q), as, gomma(a, q), 0, q / 98, va)]); }
      const salta = pon && sotto((a + b) / 2);
      [-1, 1].forEach(s => { const f = (o, q, y, z, col, k, e) => faccia(pt(a, s * o, y), pt(b, s * o, y), pt(b, s * q, z), pt(a, s * q, z), col, k, e);
        f(LA - 1.6, LA + 1.6, .12, .12, C.riga, 1); f(LA + 1.6, MU - 6, 0, 0, C.fuga, .95); f(MU - 6, MU - 1, 0, 0, C.fuga2, .8);
        f(MU - 1, MU - 1, 0, 3.4, C.muroB, .8); f(MU - 1, MU - .6, 3.4, 8.2, C.muro, .95); f(MU - .6, MU - .6, 8.2, 9.6, filo, 1, .85); f(MU - .6, MU + 2.6, 9.6, 9.6, filo, 1, .9);
        if(h < .5) f(MU + 2.6, MU + 2.6, 9.6, -.7, C.fuori, .7); else if(salta) f(MU + 2.6, MU + 2.6, 9.6, -5, C.fuori, .7); else faccia(pt(a, s * (MU + 2.6), 9.6), pt(b, s * (MU + 2.6), 9.6), [pt(b, s * (MU + 2.6))[0], -.7, pt(b, s * (MU + 2.6))[2]], [pt(a, s * (MU + 2.6))[0], -.7, pt(a, s * (MU + 2.6))[2]], C.fuori, .62); });
      if(salta) faccia(pt(a, -MU - 2.6, -5), pt(b, -MU - 2.6, -5), pt(b, MU + 2.6, -5), pt(a, MU + 2.6, -5), C.scuro, .8);
    }
    /* cordoli: strisce rosse e bianche in rilievo */
    CORSE.cordoli(G).forEach(q => { const n = Math.max(5, Math.round((q[1] - q[0]) / 1.3)) | 1, s = q[2]; for(let i = 0; i < n; i++){ const a = q[0] + (q[1] - q[0]) * i / n, b = q[0] + (q[1] - q[0]) * (i + 1) / n, la = 9 * (.35 + .65 * Math.sin(lim(Math.min(i, n - i) / 3, 0, 1) * Math.PI / 2)), lb = 9 * (.35 + .65 * Math.sin(lim(Math.min(i + 1, n - i - 1) / 3, 0, 1) * Math.PI / 2)), c = i % 2 ? C.bianco : C.rosso; faccia(pt(a, s * (LA - 1), .2), pt(b, s * (LA - 1), .2), pt(b, s * (LA - 1 + lb * .8), 1), pt(a, s * (LA - 1 + la * .8), 1), c, 1); faccia(pt(a, s * (LA - 1 + la * .8), 1), pt(b, s * (LA - 1 + lb * .8), 1), pt(b, s * (LA - 1 + lb), .1), pt(a, s * (LA - 1 + la), .1), c, .7); } });
    /* griglia di partenza e linea del traguardo */
    for(let i = 0; i < 12; i++){ const g = -3 - i * 4, o = i % 2 ? 20 : -20; faccia(pt(g + 2.2, o - 13, .14), pt(g + 2.4, o - 13, .14), pt(g + 2.4, o + 13, .14), pt(g + 2.2, o + 13, .14), C.riga, .95); [-13, 12].forEach(d => faccia(pt(g + 1.5, o + d, .14), pt(g + 2.4, o + d, .14), pt(g + 2.4, o + d + 1, .14), pt(g + 1.5, o + d + 1, .14), C.riga, .95)); }
    for(let i = 0; i < 4; i++) for(let j = 0; j < 14; j++) faccia(pt(.2 + i * .7, (j / 7 - 1) * LA, .18), pt(.9 + i * .7, (j / 7 - 1) * LA, .18), pt(.9 + i * .7, ((j + 1) / 7 - 1) * LA, .18), pt(.2 + i * .7, ((j + 1) / 7 - 1) * LA, .18), (i + j) % 2 ? C.bianco : C.scuro, (i + j) % 2 ? 1.05 : .5);

    /* figure: p, angolo della figura, u, v, tipo (0 = ferma, 1 = gira verso chi guarda), fase, luce propria. Riquadri del foglio in 1024 */
    const F = (p, dx, dy, u, v, t, fa, e) => [p[0], p[1], p[2], dx, dy, u / 1024, v / 1024, t || 0, fa || 0, e || 0, 0, 0];
    const figura = (D, p, w, h, r, fa, e) => D.quad([F(p, -w / 2, 0, r[0], r[1] + r[3], 1, fa, e), F(p, w / 2, 0, r[0] + r[2], r[1] + r[3], 1, fa, e), F(p, w / 2, h, r[0] + r[2], r[1], 1, fa, e), F(p, -w / 2, h, r[0], r[1], 1, fa, e)]);
    const cartello = (D, a, b, y0, y1, r, e) => D.quad([F([a[0], y0, a[1]], 0, 0, r[0], r[1] + r[3], 0, 0, e), F([b[0], y0, b[1]], 0, 0, r[0] + r[2], r[1] + r[3], 0, 0, e), F([b[0], y1, b[1]], 0, 0, r[0] + r[2], r[1], 0, 0, e), F([a[0], y1, a[1]], 0, 0, r[0], r[1], 0, 0, e)]);
    const TT = [0, 0, 1024, 1024]; let seme = 4177 + N; const caso = () => { seme = (seme * 16807) % 2147483647; return seme / 2147483647; };
    /* pubblico: una striscia di gente dipinta che si ripete; a muoverla con dolcezza, ognuno per conto suo, pensa la scheda grafica (FF) */
    const folla = (a, b, y, h) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 44)); for(let i = 0; i < n; i++){ const t = i / n, z = (i + 1) / n, u = caso(), r = Math.floor(caso() * 2), fa = caso(), p = [mix(a[0], b[0], t), y, mix(a[1], b[1], t)], q = [mix(a[0], b[0], z), y, mix(a[1], b[1], z)]; if(dist(p[0], p[2]) < MU + 5 || dist(q[0], q[2]) < MU + 5) continue; const du = l / n / (h * 14.6 * 1), Q = (e, y, uu, vv) => [e[0], e[1] + y, e[2], 0, 0, uu, vv, 2, fa, 0, 0, 0]; P.quad([Q(p, 0, u, r * .25 + .249), Q(q, 0, u + du, r * .25 + .249), Q(q, h, u + du, r * .25 + .001), Q(p, h, u, r * .25 + .001)]); } };
    /* tribuna: (x, z) in mezzo al bordo davanti, guarda verso (0, v): v = 1 in basso, -1 in alto */
    const tribuna = (x, z, lungo, file, v, tetto) => {
      const pf = 8.4, al = 5.4, y0 = 9; scatola(x, y0 / 2 - .5, z - v * file * pf / 2, lungo / 2, y0 / 2 + .5, file * pf / 2, 0, C.cementoB);
      cartello(S, v > 0 ? [x - lungo / 2, z + .3] : [x + lungo / 2, z - .3], v > 0 ? [x + lungo / 2, z + .3] : [x - lungo / 2, z - .3], 1.5, y0 + 1.5, [0, 640, 1024, 1024 * 10 / lungo * 1], .25);
      for(let f = 0; f < file; f++){ const y = y0 + f * al, a = z - v * f * pf, b = z - v * (f + 1) * pf; faccia([x - lungo / 2, y, a], [x + lungo / 2, y, a], [x + lungo / 2, y, b], [x - lungo / 2, y, b], f % 2 ? C.cemento : C.cementoB, .9); faccia([x - lungo / 2, y, b], [x + lungo / 2, y, b], [x + lungo / 2, y + al, b], [x - lungo / 2, y + al, b], C.cementoB, .72); const m = a - v * pf * .55; for(let q = -1; q < 1; q += 2 / Math.max(1, Math.round(lungo / 170))) { const w = lungo / Math.max(1, Math.round(lungo / 170)); folla([x + q * lungo / 2 + 3, m], [x + q * lungo / 2 + w - 3, m], y, 14.6); } }
      const fondoZ = z - v * file * pf, yy = y0 + file * al; faccia([x - lungo / 2, 0, fondoZ], [x + lungo / 2, 0, fondoZ], [x + lungo / 2, yy + 30, fondoZ], [x - lungo / 2, yy + 30, fondoZ], C.cementoB, .5);
      [-1, 1].forEach(s => { for(let f = 0; f < file; f++) faccia([x + s * lungo / 2, 0, z - v * f * pf], [x + s * lungo / 2, 0, z - v * (f + 1) * pf], [x + s * lungo / 2, y0 + (f + 1) * al, z - v * (f + 1) * pf], [x + s * lungo / 2, y0 + (f + 1) * al, z - v * f * pf], C.cementoB, .62); });
      if(!tetto) return; const yt = yy + 30, av = z + v * 5; faccia([x - lungo / 2 - 4, yt + 5, av], [x + lungo / 2 + 4, yt + 5, av], [x + lungo / 2 + 4, yt, fondoZ - v * 4], [x - lungo / 2 - 4, yt, fondoZ - v * 4], C.cementoB, SOLE ? .62 : .8); faccia([x - lungo / 2 - 4, yt + 2, av], [x + lungo / 2 + 4, yt + 2, av], [x + lungo / 2 + 4, yt + 8, av], [x - lungo / 2 - 4, yt + 8, av], C.tetto, 1, SOLE ? 0 : .8); faccia([x - lungo / 2 - 4, yt + 8, av], [x + lungo / 2 + 4, yt + 8, av], [x + lungo / 2 + 4, yt + 3, fondoZ - v * 4], [x - lungo / 2 - 4, yt + 3, fondoZ - v * 4], C.tetto, .7);
      for(let q = 0; q <= Math.round(lungo / 110); q++){ const X = x - lungo / 2 + 2 + (lungo - 4) * q / Math.round(lungo / 110); scatola(X, yt / 2, fondoZ + v * 2, 1.2, yt / 2, 1.2, 0, C.palo); }
    };
    /* arrivo: tribuna grande sul lato fuori dalla mappa, portale, bandiere */
    const g0 = R[0], fuori = g0.y > H / 2 ? 1 : -1, zf = g0.y + fuori * (MU + 22), fine = {fuori:fuori, z:zf};
    tribuna(g0.x + 95, zf, 330, 10, -fuori, true); tribuna(g0.x - 268, zf, 330, 7, -fuori, true); tribuna(g0.x - 560, zf, 210, 5, -fuori, false); tribuna(g0.x + 400, zf, 210, 6, -fuori, false);
    folla([g0.x - 700, g0.y + fuori * (MU + 8)], [g0.x + 330, g0.y + fuori * (MU + 8)], -.5, 16);
    folla([g0.x - 330, g0.y - fuori * (MU + 6)], [g0.x + 200, g0.y - fuori * (MU + 6)], -.5, 16);
    { const x = g0.x + 10, y = 58; [-1, 1].forEach(s => { scatola(x, y / 2, g0.y + s * (MU + 7), 2.4, y / 2, 2.4, 0, C.palo); }); scatola(x, y + 8, g0.y, 3, 9, MU + 11, 0, C.scuro);
      cartello(S, [x - 3.2, g0.y - MU - 11], [x - 3.2, g0.y + MU + 11], y - 1, y + 17, [0, 512, 1024, 118], 1); cartello(S, [x + 3.2, g0.y + MU + 11], [x + 3.2, g0.y - MU - 11], y - 1, y + 17, [0, 512, 1024, 118], 1);
      if(!SOLE) for(let i = -3; i <= 3; i++) figura(L, [x - 4, y - 7, g0.y + i * 20], 16, 10, TT, .3, 1); }
    [-1, 1].forEach(s => { scatola(g0.x - 16, 4.5, g0.y + s * (MU + 8), 9, 5, 6, 0, C.cemento); figura(S, [g0.x - 15, 9, g0.y + s * (MU + 4)], 13, 20, [512, 0, 166, 256], 0, .35); }); // commissari con la bandiera
    /* scritte lungo i muri del rettilineo: solo nomi nostri */
    for(let i = -52; i < 30; i += 13) [-1, 1].forEach(s => { const a = pt(i, s * (MU - 1.3)), b = pt(i + 12, s * (MU - 1.3)); cartello(S, s > 0 ? [b[0], b[2]] : [a[0], a[2]], s > 0 ? [a[0], a[2]] : [b[0], b[2]], .5, 8.2, [0, 640 + 64 * (mod(i / 13 | 0, 2)), 1024, 64], .3); });

    posto.cose.forEach(z => {
      if(z.t === 3){ figura(S, [z.x, -.6, z.y], z.w * 3.4, z.w * (3.6 + z.v * 1.6), z.v < .5 ? [0, 0, 256, 256] : [256, 0, 256, 256], z.v * 6); return; }
      if(z.t === 1){ let su = 1e9, giu = 1e9; for(let i = 0; i < N; i += 3) if(Math.abs(R[i].x - z.x) < z.w + 60){ const d = R[i].y - z.y; if(d > 0) giu = Math.min(giu, d); else su = Math.min(su, -d); } const v = su < giu ? -1 : 1; tribuna(z.x, z.y + v * z.h, z.w * 2, Math.floor(z.h * 2 / 8.4), v, true); return; }
      const h = 22 + z.w * .5; scatola(z.x, h / 2 - .5, z.y, z.w, h / 2 + .5, z.h, 0, C.casa, 0, C.tetto);
      [1, -1].forEach(s => cartello(S, [z.x - s * z.w, z.y + s * (z.h + .3)], [z.x + s * z.w, z.y + s * (z.h + .3)], 1, h - 2, [0, 768, Math.min(1024, z.w * 9), 128], SOLE ? 0 : 1)); [1, -1].forEach(s => cartello(S, [z.x + s * (z.w + .3), z.y + s * z.h], [z.x + s * (z.w + .3), z.y - s * z.h], 1, h - 2, [0, 768, Math.min(1024, z.h * 9), 128], SOLE ? 0 : 1)); });
    /* alberi e palazzi attorno, fuori dalla mappa */
    for(let i = 0; i < 260; i++){ const a = caso() * 6.283, r = 1 + caso() * .9, x = W / 2 + Math.cos(a) * r * 1010, z = H / 2 + Math.sin(a) * r * 640, w = 8 + caso() * 9; if(z > -45 && z < H + 45 && x > -30 && x < W + 30) continue; if(Math.abs(z - zf) < 150 && Math.abs(x - g0.x) < 720) continue; figura(S, [x, -.6, z], w * 3.4, w * (3.6 + caso() * 1.8), caso() < .5 ? [0, 0, 256, 256] : [256, 0, 256, 256], caso() * 6); }
    /* torri dei fari, solo di notte */
    if(!SOLE){ const T = posto.fari.map(f => [f[0], f[1], f[2], f[3]]); [-620, -420, -80, 270, 520].forEach(d => T.push([g0.x + d, zf + fuori * 4, g0.x + d, g0.y]));
      T.forEach(f => { const a = Math.atan2(f[3] - f[1], f[2] - f[0]), y = 92; scatola(f[0], y / 2, f[1], 1.1, y / 2, 1.1, 0, C.palo); scatola(f[0], y + 3, f[1], 1.6, 4, 11, a, C.palo); const c = Math.cos(a) * 1.9, s = Math.sin(a) * 1.9; for(let i = -1; i <= 1; i++) for(let j = 0; j < 2; j++){ const X = f[0] + c - Math.sin(a) * i * 7, Z = f[1] + s + Math.cos(a) * i * 7; scatola(X, y + 1.2 + j * 3.6, Z, .5, 1.4, 2.8, a, [1, 1, 1], 1); } figura(L, [f[0] + c * 2, y - 43, f[1] + s * 2], 92, 92, TT, 0, 1); });
      for(let i = 0; i < 46; i++){ const q = i % 2 ? [g0.x + 95, 10] : [g0.x - 268, 7], f = Math.floor(caso() * q[1]); figura(L, [q[0] + (caso() - .5) * 310, 9 + f * 5.4 + 7, zf + fuori * (f * 8.4 + 1)], 15, 15, TT, 10 + caso() * 9, 1); } } // lampi dei telefoni tra il pubblico
    return {M:M.chiudi(), S:S.chiudi(), P:P.chiudi(), L:L.chiudi(), hh:hh, fine:fine};
  }

  /* ---------- immagini: una sola volta, piccole ---------- */
  const telaCpu = (w, h, f) => { const t = document.createElement("canvas"); t.width = w; t.height = h; f(t.getContext("2d", {willReadFrequently:true}) || t.getContext("2d"), w, h); return t; }; // va subito riletta per la scheda grafica: disegnata lì, la TV si fermava ad aspettarla
  const tela = (w, h, f) => { const t = document.createElement("canvas"); t.width = w; t.height = h; f(t.getContext("2d"), w, h); return t; };
  function dadi(n){ let s = n; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  /* grana: a sinistra asfalto (venature nel verso di marcia), a destra prato */
  const grana = () => tela(256, 256, (x, w) => { const d = x.createImageData(w, w), r = dadi(91), st = []; for(let i = 0; i < w; i++) st.push((r() - .5) * 26 + 12 * Math.sin(i * .21) * r()); for(let i = 0; i < w * w; i++){ const X = i % w, k = Math.pow(r(), 6); d.data[i * 4] = 128 + st[X] * .7 + (r() - .5) * 46 + k * 60; d.data[i * 4 + 1] = 128 + (r() - .5) * 60 + 14 * Math.sin(X * .049) * Math.sin((i / w | 0) * .0736); d.data[i * 4 + 2] = 128; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); });
  function albero(x, X, SOLE, v){ const r = dadi(31 + v * 77), T = (a, b) => SOLE ? b : a; x.fillStyle = T("#2a2550", "#6b4a33"); x.fillRect(X + 119, 170, 18, 86); const n = v ? 150 : 170; for(let i = 0; i < n; i++){ const t = i / n, a = r() * 6.283, q = Math.sqrt(r()), px = v ? X + 128 + Math.cos(a) * q * (22 + 78 * t) : X + 128 + Math.cos(a) * q * 104, py = v ? 18 + t * 172 : 104 + Math.sin(a) * q * 88, l = (1 - (py / 200)) * .7 + r() * .35 - (px - X - 128) / 400; x.fillStyle = SOLE ? "rgb(" + (34 + l * 92 | 0) + "," + (92 + l * 104 | 0) + "," + (54 + l * 44 | 0) + ")" : "rgb(" + (34 + l * 76 | 0) + "," + (52 + l * 100 | 0) + "," + (108 + l * 104 | 0) + ")"; x.beginPath(); x.arc(px, py, 9 + r() * 11, 0, 7); x.fill(); } }
  const foglio = SOLE => tela(1024, 1024, x => { albero(x, 0, SOLE, 0); albero(x, 256, SOLE, 1);
    { x.save(); x.translate(595, 0); x.lineCap = "round"; x.fillStyle = "#20233a"; x.fillRect(-24, 170, 20, 86); x.fillRect(4, 170, 20, 86); x.strokeStyle = "#ff7a1a"; x.lineWidth = 19; x.beginPath(); x.moveTo(-26, 86); x.lineTo(-46, 52); x.lineTo(-14, 30); x.moveTo(26, 86); x.lineTo(44, 58); x.lineTo(12, 48); x.stroke(); x.fillStyle = "#ff7a1a"; x.beginPath(); x.moveTo(-32, 190); x.lineTo(-36, 90); x.quadraticCurveTo(-32, 72, 0, 70); x.quadraticCurveTo(32, 72, 36, 90); x.lineTo(32, 190); x.fill(); x.fillStyle = "#f4f6ff"; x.fillRect(-34, 118, 68, 11); x.fillRect(-33, 144, 66, 11); x.fillStyle = "#e3a77c"; x.beginPath(); x.ellipse(0, 50, 15, 19, 0, 0, 7); x.fill(); x.fillStyle = "#f4f6ff"; x.beginPath(); x.ellipse(0, 42, 18, 16, 0, Math.PI, 0); x.fill(); x.fillStyle = "#f4f6ff"; x.beginPath(); x.arc(-13, 29, 8, 0, 7); x.arc(12, 47, 8, 0, 7); x.fill(); x.restore(); }
    /* portale: scacchi, nome del gioco, scacchi */
    x.fillStyle = "#0c0e24"; x.fillRect(0, 512, 1024, 118); for(let i = 0; i < 40; i++) for(let j = 0; j < 2; j++){ x.fillStyle = (i + j) % 2 ? "#f6f7ff" : "#0c0e24"; x.fillRect(i * 25.6, 512 + j * 13, 25.6, 13); x.fillRect(i * 25.6, 604 + j * 13, 25.6, 13); }
    x.textAlign = "center"; x.textBaseline = "middle"; const F = "Fredoka,Arial,sans-serif"; x.font = "700 56px " + F; x.fillStyle = "#fff"; x.fillText("GRAN PREMIO DI·VANO", 512, 573, 760); ["#ffa41b", "#ff3d72", "#14d494"].forEach((c, i) => { x.fillStyle = c; [60, 904].forEach(e => { x.beginPath(); x.arc(e + i * 30, 571, 10, 0, 7); x.fill(); }); });
    [["#ff3d72", ["AfterDinner", "GP DI·VANO", "Quizzami", "AfterDinner"]], ["#2a3fd8", ["Termometro", "AfterDinner", "Miccia", "GP DI·VANO"]]].forEach((q, j) => { x.fillStyle = q[0]; x.fillRect(0, 640 + j * 64, 1024, 64); x.font = "700 42px " + F; q[1].forEach((t, i) => { x.fillStyle = i % 2 ? "#ffffff" : j ? "#ffd21f" : "#ffffff"; x.fillText(t, 128 + i * 256, 674 + j * 64, 230); }); });
    const r = dadi(17); for(let i = 0; i < 32; i++) for(let j = 0; j < 3; j++){ x.fillStyle = SOLE ? (r() < .5 ? "#5a7ab8" : "#7f9dd2") : r() < .55 ? (r() < .7 ? "#ffd591" : "#cfe0ff") : "#2a3270"; x.fillRect(i * 32 + 6, 776 + j * 40, 19, 24); } });
  /* pubblico: due file di gente; sotto le stesse due file con le braccia su. Si disegna una striscia (f, da 0 a 3) alla volta */
  const gente = (T, f) => { const x = T.getContext("2d"), pelle = ["#e8bd98", "#d59b72", "#b97a4e", "#7d4f34", "#efcdb0"], maglie = ["#e9ebf2", "#d8344f", "#e08a2e", "#2fae86", "#2f86c9", "#2c3f9e", "#dcb52e", "#8b46b4", "#1b1f3a", "#c94a31", "#59607e", "#aab1c8"], capelli = ["#201613", "#3c261a", "#6f4a28", "#b8925a", "#101016", "#6a6a74"];
    for(let g = 0; g < 2; g++){ const r = dadi(500 + (f % 2) * 91 + g * 7), su = f > 1, n = 30; for(let i = 0; i < n; i++){ const X = (i + (g ? .5 : 0) + .25) * 1024 / n + (r() - .5) * 8, y = f * 128, z = 25 + g * 13 + r() * 9, p = pelle[r() * 5 | 0], m = maglie[r() * 12 | 0], c = capelli[r() * 6 | 0], t = r(), alza = su ? t < .75 : t < .22, w = 13 + r() * 2.5, dy = su ? -6 * r() : 0; x.save(); x.beginPath(); x.rect(0, y, 1024, 128); x.clip(); x.translate(X, y + z + dy);
      x.lineCap = "round"; const br = (s, up) => { x.strokeStyle = m; x.lineWidth = 7; x.beginPath(); x.moveTo(s * (w - 3), 27); x.lineTo(s * (w + 3), up ? 13 : 44); x.stroke(); x.strokeStyle = p; x.lineWidth = 4.6; x.beginPath(); x.moveTo(s * (w + 3), up ? 12 : 45); x.lineTo(s * (w + 1), up ? -8 - 5 * r() : 58); x.stroke(); }; br(-1, alza); br(1, alza && t < .5);
      x.fillStyle = m; x.beginPath(); x.moveTo(-w, 104); x.lineTo(-w, 30); x.quadraticCurveTo(-w, 20, -4, 19); x.lineTo(4, 19); x.quadraticCurveTo(w, 20, w, 30); x.lineTo(w, 104); x.fill(); let q = x.createLinearGradient(-w, 0, w, 0); q.addColorStop(0, "rgba(255,255,255,.16)"); q.addColorStop(.45, "rgba(0,0,20,0)"); q.addColorStop(1, "rgba(0,0,20,.42)"); x.fillStyle = q; x.fill(); q = x.createLinearGradient(0, 26, 0, 84); q.addColorStop(0, "rgba(0,0,20,0)"); q.addColorStop(1, "rgba(0,0,20,.6)"); x.fillStyle = q; x.fill();
      x.fillStyle = "rgba(0,0,20,.35)"; x.fillRect(-4, 14, 8, 6); x.fillStyle = p; x.beginPath(); x.ellipse(0, 7, 7.2, 9.2, 0, 0, 7); x.fill(); q = x.createLinearGradient(-7, 0, 8, 6); q.addColorStop(0, "rgba(255,240,220,.22)"); q.addColorStop(.5, "rgba(0,0,20,0)"); q.addColorStop(1, "rgba(20,0,20,.45)"); x.fillStyle = q; x.fill(); x.fillStyle = "rgba(20,8,20,.6)"; x.fillRect(-4, 5.4, 2.2, 1.8); x.fillRect(2, 5.4, 2.2, 1.8); x.fillRect(-2.4, 11, 4.8, alza ? 2.6 : 1.3);
      x.fillStyle = r() < .25 ? maglie[r() * 12 | 0] : c; x.beginPath(); x.ellipse(0, 2.6, 8, 7.6, 0, Math.PI, 0); x.fill(); if(r() < .35){ x.fillRect(-8, 2, 3, 13); x.fillRect(5, 2, 3, 13); }
      if(alza && r() < .22){ x.fillStyle = maglie[r() * 8 | 0]; x.fillRect(w - 9, -23, 22, 13); x.fillStyle = "rgba(255,255,255,.85)"; x.fillRect(w - 9, -19, 22, 4.6); } x.restore(); } } };
  const tondo = () => tela(256, 256, x => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.07, "rgba(214,226,255,.8)"); g.addColorStop(.2, "rgba(140,165,255,.24)"); g.addColorStop(.5, "rgba(90,115,255,.06)"); g.addColorStop(1, "rgba(60,80,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
  /* cielo e orizzonte, si ripete due volte attorno */
  const cielo = (SOLE, C) => tela(4096, 512, x => { const w = 2048, h = 256; x.scale(2, 2); /* sta quasi fermo e riempie mezzo schermo: è la cosa che si vede sgranata per prima */ const css = c => "rgb(" + c.map(e => Math.round(e * 255)).join() + ")", r = dadi(77), g = x.createLinearGradient(0, 0, 0, 205); if(SOLE){ g.addColorStop(0, "#3f86dc"); g.addColorStop(.6, "#8fc4f2"); g.addColorStop(1, css(C.nebbia)); } else { g.addColorStop(0, "#050619"); g.addColorStop(.55, "#10143f"); g.addColorStop(.85, "#2a2c72"); g.addColorStop(1, "#4a3f86"); } x.fillStyle = g; x.fillRect(0, 0, w, h);
    if(SOLE) for(let i = 0; i < 20; i++){ const X = r() * w, Y = 40 + r() * 100, s = 14 + r() * 22; for(let j = 0; j < 14; j++){ const a = X + (r() - .5) * s * 5, b = Y + (r() - .5) * s * .7, q = s * (.4 + r() * .6); [-w, 0, w].forEach(d => { const e = x.createRadialGradient(a + d, b, 0, a + d, b, q); e.addColorStop(0, "rgba(255,255,255,.34)"); e.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = e; x.fillRect(a + d - q, b - q, q * 2, q * 2); }); } }
    else for(let i = 0; i < 520; i++){ x.fillStyle = "rgba(220,228,255," + (.15 + r() * .6) + ")"; const s = r() < .1 ? 1.6 : 1; x.fillRect(r() * w, Math.pow(r(), 1.4) * 170, s, s); }
    const colli = (y, am, col, k) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, h); for(let i = 0; i <= w; i += 8) x.lineTo(i, y - am * (Math.sin(i / w * 6.283 * 2 + k) * .5 + Math.sin(i / w * 6.283 * 5 + k * 2) * .3 + Math.sin(i / w * 6.283 * 11 + k) * .12)); x.lineTo(w, h); x.fill(); }; colli(188, 20, SOLE ? "#a9c6e8" : "#23265f", 1);
    for(let i = 0; i < 150; i++){ const X = r() * w, b = 8 + r() * 15, a = 12 + Math.pow(r(), 2.4) * 66; x.fillStyle = SOLE ? ["#b9cbe8", "#a7bcdf", "#c9d8ef"][i % 3] : ["#171a48", "#1d2156", "#12143a"][i % 3]; x.fillRect(X, 206 - a, b, a); for(let k = 0; k < b * a / 34; k++){ x.fillStyle = SOLE ? "rgba(90,120,180,.45)" : r() < .7 ? "rgba(255,214,150,.85)" : "rgba(180,210,255,.8)"; x.fillRect(X + 1.5 + Math.floor(r() * (b - 3) / 3) * 3, 208 - a + Math.floor(r() * a / 4) * 4, 1.5, 1.8); } }
    colli(206, 9, SOLE ? "#6fa877" : "#12163f", 3); x.fillStyle = css(C.nebbia); x.fillRect(0, 222, w, 40); });
  /* quanta luce c'è in ogni punto: i fari disegnano pozze di luce sull'asfalto. Vale per strada, muri, tribune e auto */
  const LX = -400, LZ = -400, LW = 2400, LH = 1700;
  const luci = (G, posto, fine) => telaCpu(512, 512, (x, w) => { const sx = w / LW, sz = w / LH, g0 = G.R[0]; x.setTransform(sx, 0, 0, sz, -LX * sx, -LZ * sz);
    if(posto.giorno){ x.fillStyle = "#e6e6e6"; x.fillRect(LX, LZ, LW, LH); x.fillStyle = "rgba(40,60,110,.4)"; posto.cose.forEach(z => { if(z.t === 3){ x.beginPath(); x.arc(z.x + z.w * .7, z.y + z.w * .9, z.w * 1.3, 0, 7); x.fill(); } else x.fillRect(z.x - z.w + 5, z.y - z.h + 9, z.w * 2, z.h * 2); }); return; }
    x.fillStyle = "#343a5c"; x.fillRect(LX, LZ, LW, LH); x.globalCompositeOperation = "lighter"; const pozza = (X, Z, r, f) => { const g = x.createRadialGradient(X, Z, 0, X, Z, r); g.addColorStop(0, "rgba(196,198,214," + f + ")"); g.addColorStop(.5, "rgba(150,156,200," + f * .42 + ")"); g.addColorStop(1, "rgba(90,100,190,0)"); x.fillStyle = g; x.fillRect(X - r, Z - r, r * 2, r * 2); };
    posto.fari.forEach(f => pozza(f[2] * .7 + f[0] * .3, f[3] * .7 + f[1] * .3, 125, .62)); for(let d = -640; d < 540; d += 118) pozza(g0.x + d, g0.y + fine.fuori * 26, 135, .5); pozza(g0.x, g0.y, 240, .4); });

  /* ---------- programmi ---------- */
  const TESTA = "precision PREC float;";
  const LUCE = `vec3 gr(vec3 c){c=min(c,1.);c=mix(c,c*c*(3.-2.*c),.5);return mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12);}uniform sampler2D L;uniform float lu;vec3 luce(vec2 q){return texture2D(L,(q-vec2(${LX}.,${LZ}.))/vec2(${LW}.,${LH}.)).rgb*lu;}`;
  const VM = "attribute vec3 p;attribute vec4 c;attribute vec2 t;uniform mat4 A;uniform vec3 O;varying vec3 P;varying vec4 C;varying vec2 T;void main(){P=p;C=c;T=t;gl_Position=A*vec4(p,1.);}";
  const FM = TESTA + LUCE + "varying vec3 P;varying vec4 C;varying vec2 T;uniform sampler2D S;uniform vec3 F,O;uniform float fd;void main(){float D=distance(P,O);vec3 c=C.rgb;vec3 l=luce(P.xz);float g=0.;if(T.x>-5.){if(T.y>-1.&&T.x<5.){g=texture2D(S,vec2(T.x*2.,T.y)).r-.5;if(D<320.)g+=(texture2D(S,vec2(T.x*7.,T.y*5.)).r-.5)*(1.-smoothstep(200.,320.,D));g*=1.-smoothstep(150.,600.,D)*.7;c*=1.+g*.9;vec3 v=(P-O)/D;float s=1.-abs(v.y);s*=s;s*=s*s;s*=s;if(s>.03)l+=luce(P.xz+v.xz*70.)*s*.35*(1.+g*2.);}else{c*=1.+(texture2D(S,T*.21).g-.5)*.9;if(D<900.)c*=1.+(texture2D(S,T).g-.5)*.9*(1.-smoothstep(600.,900.,D));}}c*=mix(l,vec3(1.),C.a);gl_FragColor=vec4(gr(mix(c,F,1.-exp(-D*fd))),1.);}";
  const VF = "attribute vec3 p;attribute vec4 q;attribute vec3 w;uniform mat4 A;uniform vec3 O,X;uniform float t,k;varying vec2 T;varying vec3 P;varying float D,E;void main(){vec3 z=p;T=q.zw;E=w.z;if(w.x>.5&&w.x<1.5){z+=X*q.x+vec3(0.,1.,0.)*q.y;if(k<.5)z+=X*sin(t*1.3+w.y)*q.y*.012;else if(w.y>5.){float s=fract(t*.55+w.y*3.71);E*=smoothstep(.9,.93,s)*(1.-smoothstep(.94,1.,s));}}if(w.x>1.5){E=w.y;T.y+=step(.38,w.y)*.5;}P=z;D=distance(z,O);gl_Position=A*vec4(z,1.);}";
  const FF = TESTA + LUCE + "varying vec2 T;varying vec3 P;varying float D,E;uniform sampler2D S;uniform vec3 F;uniform float fd,k,tt;void main(){vec2 q=T;float e=E;if(k<-.5){e=0.;float b=floor(T.y*4.)*.25,v=(T.y-b)*4.,o=T.x*47.+E*19.,m=.5+.5*sin(tt*(6.+E*2.)+o+1.7*sin(o*.37));q.y=max(b+.002,b+(v-m*.085)*.25);q.x+=sin(tt*(3.6+E)+o*.6)*.0045*(1.-v)*(1.-v);}vec4 c=texture2D(S,q);float n=1.-exp(-D*fd);if(k>.5){gl_FragColor=vec4(c.rgb*c.a*E*(1.-n*.6),0.);return;}if(c.a<.4)discard;gl_FragColor=vec4(gr(mix(c.rgb*mix(luce(P.xz)*1.1,vec3(1.),e),F,n)),smoothstep(.38,.62,c.a));}";
  const VC = "attribute vec2 p;varying vec2 Q;void main(){Q=p;gl_Position=vec4(p,.99999,1.);}", FC = TESTA + LUCE + "varying vec2 Q;uniform sampler2D S;uniform vec3 X,Y,Z;void main(){vec3 d=normalize(X*Q.x+Y*Q.y-Z);float a=atan(d.z,d.x)/3.14159265,y=d.y/max(length(d.xz),.001);gl_FragColor=vec4(gr(texture2D(S,vec2(a,clamp(.86-y*.95,.002,.9))).rgb),1.);}";
  /* auto: stessi vertici di lib/corse-3d.js, luce più semplice; i riflessi vengono dalla luce vera della pista. den = 1: chi guarda è dentro, le facce girate dall'altra parte spariscono */
  const VA = "attribute vec3 p,n;attribute vec4 c;attribute vec2 t;uniform mat4 A,B;varying vec3 P,N;varying vec4 C;varying vec2 T;void main(){vec4 w=B*vec4(p,1.);P=w.xyz;N=(B*vec4(n,0.)).xyz;C=c;T=t;gl_Position=A*w;}";
  const FA = TESTA + LUCE + `varying vec3 P,N;varying vec4 C;varying vec2 T;uniform vec3 O,K,F,U;uniform sampler2D S;uniform float fd,den,te;uniform vec4 ta;uniform float di,nc;
void main(){if(dot(P,ta.xyz)<ta.w)discard;if(di<1.&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>di)discard;vec3 v=normalize(O-P),n=normalize(N);float s=dot(n,v);if(s<0.){if(den>.5&&den<1.5){if(dot(P,ta.xyz)<nc)discard;gl_FragColor=vec4(.02,.022,.035,1.);return;}n=-n;s=-s;}
vec3 k=C.r<0.?K:C.rgb*C.rgb;float m=floor(C.a+.5),w=0.;if(T.x>=0.){vec4 t=texture2D(S,T);if(te>.5){vec3 c=t.rgb/max(t.a,.004);k=mix(k,c*c,t.a);w=t.a*step(.88,c.g)*smoothstep(.12,.2,c.r-c.b)*.25;}}
vec3 l=luce(P.xz),r=reflect(-v,n);float f=pow(1.-s,5.),u=n.y*.5+.5,d=max(dot(n,U),0.),h=pow(max(dot(n,normalize(U+v)),0.),50.);
vec3 a=r.y>0.?mix(F*1.25,F*.45,min(r.y*1.6,1.)):l*.13;if(den<1.5&&r.y>0.){vec3 z=luce(P.xz+r.xz*55.);a+=z*z*smoothstep(.0,.25,r.y)*.55;}
vec3 o;float g=m==1.||m==7.?.03:m==3.?.8:m==5.?.18:m==6.?.45:m==2.?.22:.17;if(den>1.5)g*=.35;o=k*l*(d*.64+u*.46)+a*(g+(1.-g)*f*(m==1.||m==7.?.12:.75))+l*h*(m==1.?.03:.5);if(m==4.)o=k*1.25;o=mix(o,k*1.4,w);
o=sqrt(o);gl_FragColor=vec4(gr(mix(o,F,1.-exp(-distance(O,P)*fd))),1.);}`;
  const VO = "attribute vec2 p;uniform mat4 A,B;varying vec2 Q;void main(){Q=p;gl_Position=A*B*vec4(p.x*33.,.35,p.y*19.,1.);}", FO = "precision mediump float;varying vec2 Q;uniform float o;void main(){float d=length(max(abs(Q)-vec2(.55,.4),0.))/.45;gl_FragColor=vec4(0.,0.,.02,o*(1.-smoothstep(.1,1.,d)));}"; // ombra sotto l'auto
  const VS2 = "attribute vec2 p;uniform vec4 r;varying vec2 Q;void main(){Q=p;gl_Position=vec4(r.xy+p*r.zw,0.,1.);}", FS2 = TESTA + "varying vec2 Q;uniform float as;void main(){vec2 q=vec2(Q.x*as,Q.y)*1.16;vec2 e=abs(q)-vec2(as-.2,.8);float d=length(max(e,0.))+min(max(e.x,e.y),0.)-.2;if(d>.16)discard;float a=smoothstep(-.03,0.,d);vec3 c=mix(vec3(.10,.11,.17),vec3(.025,.026,.045),smoothstep(-1.,1.,-q.y));c+=vec3(.16)*smoothstep(.05,.0,abs(d-.035));gl_FragColor=vec4(c*a,a);}"; // cornice dello specchietto
  const VB = "attribute vec3 p;attribute vec2 t;uniform mat4 A;varying vec2 T;varying float n;void main(){T=t;n=p.y;gl_Position=A*vec4(p,1.);}", FB = "precision mediump float;varying vec2 T;uniform float lu;void main(){if(T.x>5.){gl_FragColor=vec4(.78,.8,.9,1.);return;}float s=mod(floor(T.x*6.)+floor(T.y*4.),2.);float o=.78+.22*sin(T.x*9.-T.y*2.+lu);gl_FragColor=vec4(mix(vec3(.05,.05,.1),vec3(1.),s)*o,1.);}"; // bandiera a scacchi

  /* ---------- abitacolo, in unità dell'auto, attorno all'occhio di chi guida ---------- */
  function abitacolo(Rete, aperta, chiara){
    const r = Rete(), vol = Rete(), man = Rete(), bra = Rete(), N = "#15161e", G = "#23252f", CR = "#aab0c8", GO = 7, OP = 1, LU = 2, CA = 5, LE = 4, k = 1 / .82; // k: Rete stringe i fianchi
    /* plancia: gobba davanti al volante, bordo morbido */
    const pl = []; for(let i = 0; i <= 14; i++){ const z = (i / 7 - 1) * 12.6, go = 1.05 * Math.exp(-Math.pow(z / 3.4, 2)), b = Math.abs(z) / 12.6; pl.push([[12.5, -13, z * k], [12.4, -3.85 + go * .5, z * k], [11.6, -3.7 + go * .8, z * k], [10 - b * 1.6, -3.55 + go, z * k], [9.1 - b * 1.7, -3.85 + go * .9, z * k], [8.9 - b * 1.7, -4.7, z * k], [9.6, -9, z * k]]); }
    r.griglia(pl, G, GO, p => [9.5, -7, p[2]]);
    r.filo(pl.map(e => [e[4][0] - .06, e[4][1] + .02, e[4][2]]), .06, "#ff3d72", OP, 5); // cucitura
    /* strumenti: schermo acceso */
    r.box(8.95, -3.75, 0, .5, 2.1, 5.4 * k, N, LU, .3, 0); r.piana([[8.68, -4.65, -2.4 * k], [8.68, -4.65, 2.4 * k], [8.68, -2.85, 2.4 * k], [8.68, -2.85, -2.4 * k]], "#0a0c18", LE, [9, -3.5, 0], [[0, 1], [1, 1], [1, 0], [0, 0]]);
    [-9.6, 5.6, 9.6].forEach(z => { r.tubo([8.9 - Math.abs(z) * .13, -4.9, z * k], [8.4 - Math.abs(z) * .13, -4.9, z * k], .75, .7, CR, 3, 18); r.tubo([8.6 - Math.abs(z) * .13, -4.9, z * k], [8.35 - Math.abs(z) * .13, -4.9, z * k], .6, .6, N, OP, 16); });
    if(!aperta){
      /* montanti, tetto, gabbia di sicurezza, portiere */
      [-1, 1].forEach(s => { const c = s > 0 ? 4 : 0, z = q => (q + c) * s * k; r.filo([[12.8, -3.9, z(8.6)], [9.4, -.6, z(8.2)], [5.2, 2.55, z(7.4)], [1, 3.5, z(6.9)], [-1, 3.55, z(6.8)]], .52, N, GO, 8); r.filo([[11.6, -3.9, z(8)], [8.4, -.75, z(7.5)], [4.6, 2.1, z(6.8)], [0, 2.95, z(6.4)], [-1, 3, z(6.3)]], .2, CR, LU, 6);
        r.griglia([[[13, -4, z(8.8)], [13, -9, z(9)]], [[4, -3.3, z(9.2)], [4, -9, z(9.4)]], [[-10, -3, z(9.2)], [-10, -9, z(9.4)]]], G, GO, () => [0, -6, z(20)]); r.filo([[12, -3.9, z(8.8)], [4, -3.25, z(9)], [-10, -2.95, z(9)]], .28, "c", 0, 6); });
      const t = [[5.3, 2.75], [2, 3.55], [0, 3.7], [-1, 3.72]].map(p => [-1, -.6, -.2, .2, .6, 1].map(q => [p[0], p[1] + .35 * (1 - q * q), (q * 9.4 + 2) * k])); r.griglia(t, "#1b1c26", GO, () => [0, 20, 0]); r.filo([[5.4, 2.6, -7.6 * k], [5.7, 2.95, -2 * k], [5.7, 2.95, 5 * k], [5.4, 2.6, 11.6 * k]], .42, N, GO, 8);
    } else { [-1, 1].forEach(s => r.filo([[8, -3.3, 9 * s * k], [3, -2.9, 7 * s * k], [-3, -2.7, 6.2 * s * k], [-9, -2.2, 5 * s * k]], .5, N, GO, 8)); const v = []; for(let i = 0; i <= 12; i++){ const z = (i / 6 - 1); v.push([10.6 - z * z * 2.6, -1.75 - z * z * .9, z * 7.6 * k]); } r.filo(v, .11, CR, 3, 5); }
    /* volante: corona tagliata sotto, razze, tasti, tacca rossa in alto. Centro in 0, asse x */
    const P = [], q = 2.15; for(let i = 0; i <= 40; i++){ const a = i / 40 * 2 * Math.PI, y = Math.cos(a) * q, z = Math.sin(a) * q * 1.12; P.push([0, Math.max(y, -1.7), z * k]); } vol.filo(P, .27, "#1b1c25", GO, 9); vol.filo([-.1, 0, .1].map(a => [-.05, Math.cos(a) * q, Math.sin(a) * q * 1.12 * k]), .3, "#ff2d46", OP, 9);
    [-1, 1].forEach(s => vol.box(.1, .05, 1.35 * s * k, .22, .62, 1.6 * k, N, CA, .1)); vol.box(.1, -1, 0, .22, 1.4, 1.2 * k, N, CA, .1); vol.box(.05, -.2, 0, .5, 1.25, 1.9 * k, N, CA, .3); vol.tubo([-.2, -.2, 0], [-.32, -.2, 0], .36, .33, "c", 0, 18);
    [["#ff3d72", -.68, .2], ["#ffd21f", .68, .2], ["#14d494", -.68, -.55], ["#22c4ff", .68, -.55]].forEach(e => vol.tubo([-.18, e[2], e[1] * k], [-.36, e[2], e[1] * k], .17, .15, e[0], LE, 10));
    /* mani coi guanti sulle ore nove e un quarto: palmo, quattro dita attorno alla corona, pollice */
    [-1, 1].forEach(s => { const z = q * 1.12 * s, g = "#e9ebf5", d = "#1c1e29"; vol.sfera(-.42, .02, z * 1.1 * k, .5, .92, .52 * k, g, GO); for(let i = 0; i < 4; i++){ const y = .62 - i * .4; vol.filo([[-.5, y, (z + .36 * s) * k], [.02, y + .02, (z + .62 * s) * k], [.48, y, (z + .3 * s) * k], [.52, y - .02, (z - .12 * s) * k]], .2, i % 2 ? g : d, GO, 7); } vol.filo([[-.66, .3, z * k], [-.62, .82, (z - .28 * s) * k], [-.42, 1.08, (z - .62 * s) * k]], .21, d, GO, 7); vol.sfera(-.78, -.1, z * 1.08 * k, .22, .5, .34 * k, "c", OP); });
    /* braccio lungo 1 sull'asse x, dal polso al gomito: tuta col colore dell'auto */
    const br = []; for(let i = 0; i <= 6; i++){ const t = i / 6, q = .62 + t * .55 + (i === 0 ? .1 : 0), g = []; for(let j = 0; j <= 14; j++){ const a = j / 14 * 2 * Math.PI; g.push([t, Math.cos(a) * q, Math.sin(a) * q * k]); } br.push(g); } bra.griglia(br, "#262938", OP, p => [p[0], 0, 0]); bra.tubo([-.02, 0, 0], [.1, 0, 0], .74, .74, "#e9ebf5", GO, 22); { const g = [0, 1].map(i => { const o = []; for(let j = 0; j <= 5; j++){ const a = -.5 + j / 5; o.push([.1 + i * .9, Math.cos(a) * (.7 + i * .53), Math.sin(a) * (.7 + i * .53) * k]); } return o; }); bra.griglia(g, "c", OP, p => [p[0], 0, 0]); }
    return {r:r, vol:vol, bra:bra};
  }
  /* posto di guida per modello: [x, y, z] dell'occhio; aperta = senza tetto */
  const POSTI = {0:[-1.5, 13, -3.4], 1:[1.4, 11.6, 0], 2:[1, 13.8, -3.2], 3:[-4, 13.8, -3.6], 4:[-3.4, 13.2, -4], 5:[-1, 12.4, 0], 6:[-1.5, 13, -3.4], 7:[-1, 12.6, -3], 8:[-1.5, 13, -3.4], 9:[-1.5, 13, -3.4], 10:[-1.5, 13, -3.4], 11:[0, 13.6, -3], 12:[1.5, 13.9, -3], 13:[1, 15.5, -3.6], 14:[.6, 12, 0], 15:[-3, 15, -3], 16:[4, 17.4, -4], 17:[4, 17, -4]}, APERTE = {1:1, 4:1, 7:1, 14:1};

  /* ---------- la scena montata ---------- */
  let gl = null, cv = null, box = null, Z = null, anima = 0, poiF = null, buffers = [], texs = [], lenta = false, persa = 0, crolli = 0, perche = "", scheda = "";
  function programma(v, f, alta){ const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f.replace("PREC", alta ? "highp" : "mediump")]].forEach(q => { const s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); gl.attachShader(p, s); gl.deleteShader(s); }); gl.linkProgram(p); if(!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error("moviola: " + gl.getProgramInfoLog(p)); const o = {p:p, u:{}, a:{}}; let n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); while(n--){ const k = gl.getActiveUniform(p, n).name; o.u[k] = gl.getUniformLocation(p, k); } n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); while(n--){ const k = gl.getActiveAttrib(p, n).name; o.a[k] = gl.getAttribLocation(p, k); } return o; }
  let peso = {tri:0, chiamate:0, tex:0, geo:0};
  function manda(q){ const b = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, q.v instanceof Float32Array ? q.v : new Float32Array(q.v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, q.ix instanceof Uint16Array ? q.ix : new Uint16Array(q.ix), gl.STATIC_DRAW); buffers.push(b, i); peso.geo += q.v.length * 4 + q.ix.length * 2; return {b:b, i:i, n:q.ix.length, tratti:q.tratti, rade:q.rade || 0, lontana:q.lontana || q.ix.length}; }
  function immagine(t, ripeti, mip){ const e = gl.createTexture(); texs.push(e); gl.bindTexture(gl.TEXTURE_2D, e); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, mip === 2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t); if(mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, ripeti ? gl.REPEAT : gl.CLAMP_TO_EDGE)); const x = mip && gl.getExtension("EXT_texture_filter_anisotropic"); if(x) gl.texParameteri(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); peso.tex += t.width * t.height * 4 * (mip ? 1.33 : 1); return e; }
  function lega(P, q, passo, campi){ gl.bindBuffer(gl.ARRAY_BUFFER, q.b); if(q.i) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.i); for(let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); campi.forEach(c => { const a = P.a[c[0]]; if(a == null) return; gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, c[1], gl.FLOAT, false, passo * 4, c[2] * 4); }); }
  /* la stessa auto con molti meno triangoli, per quando è lontana: i vertici vicini (entro g) diventano uno solo, spigoli e colori restano separati */
  function semplice(q, g){
    const v = q.v, ix = q.ix, lim = q.lontana || ix.length, celle = {}, gruppi = {}, di = {}, pos = [], L = [], out = [], visti = {};
    for(let i = 0; i < lim; i++){ const a = ix[i]; if(di[a] !== undefined) continue; const o = a * 12, k = Math.round(v[o] / g) + "," + Math.round(v[o + 1] / g) + "," + Math.round(v[o + 2] / g); let c = celle[k]; if(c === undefined){ c = celle[k] = pos.length; pos.push([0, 0, 0, 0]); } const P = pos[c]; P[0] += v[o]; P[1] += v[o + 1]; P[2] += v[o + 2]; P[3]++;
      const n = [v[o + 3], v[o + 4], v[o + 5]], m = n.map(Math.abs), w = m[1] >= m[0] && m[1] >= m[2] ? 1 : m[0] >= m[2] ? 0 : 2, h = c + "|" + w + (n[w] > 0 ? "+" : "-") + [6, 7, 8, 9].map(j => v[o + j].toFixed(1)).join() + (v[o + 10] >= 0); let e = gruppi[h]; if(e === undefined){ e = gruppi[h] = L.length; L.push({c:c, d:Array.prototype.slice.call(v, o, o + 12), n:1}); } else { const d = L[e]; d.n++; for(let j = 3; j < 6; j++) d.d[j] += v[o + j]; d.d[10] += v[o + 10]; d.d[11] += v[o + 11]; } di[a] = e; }
    for(let i = 0; i < lim; i += 3){ const a = di[ix[i]], b = di[ix[i + 1]], c = di[ix[i + 2]], x = L[a].c, y = L[b].c, z = L[c].c; if(x === y || y === z || x === z) continue; const k = [a, b, c].sort((a, b) => a - b).join(); if(visti[k]) continue; visti[k] = 1; out.push(a, b, c); }
    const V = new Float32Array(L.length * 12); L.forEach((e, i) => { const P = pos[e.c], d = e.d; for(let j = 0; j < 3; j++) d[j] = P[j] / P[3]; const l = Math.hypot(d[3], d[4], d[5]) || 1; for(let j = 3; j < 6; j++) d[j] /= l; d[10] /= e.n; d[11] /= e.n; V.set(d, i * 12); }); return {v:V, ix:new Uint16Array(out)}; }
  /* da dentro si vede solo il muso, da vicino: gli stessi triangoli dell'auto intera, ma solo quelli davanti a x */
  function muso(q, x){ const o = []; for(let i = q.rade || 0; i < q.ix.length; i += 3) if(Math.max(q.v[q.ix[i] * 12], q.v[q.ix[i + 1] * 12], q.v[q.ix[i + 2] * 12]) >= x) o.push(q.ix[i], q.ix[i + 1], q.ix[i + 2]); return new Uint16Array(o); }
  function sfolta(q, x){ q.r0 = semplice(q.r, 2.4); q.s0 = semplice(q.sterzi, 1.8); q.muso = muso(q.r, x); return q; }
  const CM = [["p", 3, 0], ["c", 4, 3], ["t", 2, 7]], CF = [["p", 3, 0], ["q", 4, 3], ["w", 3, 7]], CA = [["p", 3, 0], ["n", 3, 3], ["c", 4, 6], ["t", 2, 10]];
  const tria = (n, da) => { gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, (da || 0) * 2); peso.tri += n / 3; peso.chiamate++; };
  /* si vede? palla di raggio r attorno a (x, y, z), contro i lati dell'inquadratura */
  const vede = (x, y, z, r) => { const a = Z.A; for(let i = 0; i < 5; i++){ const s = i % 2 ? -1 : 1, k = i < 4 ? i >> 1 : 3, m = i < 4 ? s : 0, p = a[3] + m * a[k], q = a[7] + m * a[4 + k], u = a[11] + m * a[8 + k], w = a[15] + m * a[12 + k]; if(p * x + q * y + u * z + w < -r * Math.hypot(p, q, u)) return false; } return true; };
  const tratti = q => { let da = 0, n = 0; q.tratti.forEach(t => { if(vede(t.x, 20, t.z, t.r)){ if(n && da + n === t.da) n += t.n; else { if(n) tria(n, da); da = t.da; n = t.n; } } }); if(n) tria(n, da); };
  const uso = (P, A, O) => { gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.A, false, A); if(P.u.O) gl.uniform3fv(P.u.O, O); if(P.u.F) gl.uniform3fv(P.u.F, Z.neb); if(P.u.fd) gl.uniform1f(P.u.fd, Z.fd * (Z.neb1 || 1)); if(P.u.lu) gl.uniform1f(P.u.lu, Z.lu); if(P.u.L) gl.uniform1i(P.u.L, 1); if(P.u.S) gl.uniform1i(P.u.S, 0); };
  const tex = t => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); };

  const butta = q => { gl.deleteBuffer(q.b); gl.deleteBuffer(q.i); buffers = buffers.filter(b => b !== q.b && b !== q.i); }, buttaT = t => { gl.deleteTexture(t); texs = texs.filter(e => e !== t); };
  /* via tutto dalla memoria (si apre un altro gioco, o la scheda grafica ha perso i dati) */
  function libera(){ cancelAnimationFrame(anima); anima = 0; poiF = null; if(Z){ clearTimeout(Z.orologio); [Z.wM, Z.wA, Z.wS].forEach(w => w && w.terminate()); } if(gl){ buffers.forEach(b => gl.deleteBuffer(b)); texs.forEach(t => gl.deleteTexture(t)); const e = gl.getExtension("WEBGL_lose_context"); if(e) e.loseContext(); } buffers = []; texs = []; if(cv) cv.width = cv.height = 1; if(box && box.parentNode) box.parentNode.removeChild(box); gl = cv = box = Z = null; }
  /* fine della moviola: sparisce, ma pista e auto restano pronte per la prossima gara */
  function riposa(){ cancelAnimationFrame(anima); anima = 0; if(!Z) return; Z.film = Z.esce = false; Z.pronto = null; Z.quando = null; box.style.display = "none"; box.style.transition = ""; if(gl.isContextLost()) guasto("la scheda grafica ha perso i dati"); }
  function guasto(m){ perche = m; if(++persa > 1) lenta = true; const f = Z && Z.pronto; libera(); if(f) f(false); }
  function chiudi(){ if(Z && Z.esce) return; if(Z && Z.film && poiF && !gl.isContextLost()) return sfuma(); const f = poiF; poiF = null; riposa(); if(f) f(); }
  /* fine della moviola, anche se la si salta o se la TV rallenta: sempre in dissolvenza. L'ultimo fotogramma resta fermo mentre sotto si costruisce il podio;
     si scioglie solo quando la pagina è di nuovo libera (due fotogrammi regolari di fila), altrimenti la dissolvenza andrebbe persa e il podio comparirebbe di botto */
  function sfuma(){ const io = Z, f = poiF, da = performance.now(); let u = 0, ok = 0; poiF = null; io.esce = true; cancelAnimationFrame(anima); anima = 0;
    if(onda.fps === 30 && onda.salti > onda.n * .05) abbassa(io); // qualche scatto: dalla prossima volta si disegna più piccolo, mai durante il filmato
    if(f) f(); requestAnimationFrame(function libera(t){ if(Z !== io || !io.esce) return; ok = u && t - u < 60 ? ok + 1 : 0; u = t; if(ok < 2 && performance.now() - da < 1500) return void requestAnimationFrame(libera);
      box.style.transition = "opacity .5s linear"; box.style.opacity = 0; setTimeout(() => { if(Z === io && io.esce) riposa(); }, 620); }); }

  /* o = {box: dove, chiave: pista e luce, n: numero della pista, pista: geo, posto: SCENA.posto, auto: [{id, m, c (colore #), nome}], larga, leggero, officina, qui, piste: indirizzi dei file,
     libero(): vero quando si può lavorare senza disturbare}. Si può chiamare quante volte si vuole: fa solo quello che manca */
  function anticipa(o){
    if(lenta || !window.PEDANA || !PEDANA._officina || !o.posto) return false;
    if(!Z){
      box = document.createElement("div"); box.id = "moviola"; box.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;opacity:0;display:none;will-change:opacity"; cv = document.createElement("canvas"); cv.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%"; cv.width = cv.height = 2; box.appendChild(cv);
      const sc = document.createElement("div"); sc.innerHTML = '<div style="position:absolute;left:1.4rem;top:1.2rem;padding:.6rem 1rem .4rem;border-radius:.5rem;background:rgba(8,10,34,.72);text-align:center;font-weight:700;font-size:1.7rem;line-height:1.9rem;color:#fff"><div style="font-size:0;line-height:0;margin-bottom:.35rem">' + ["#ffa41b", "#ff3d72", "#14d494"].map(c => '<i style="display:inline-block;width:.5rem;height:.5rem;margin:0 .22rem;border-radius:50%;background:' + c + '"></i>').join("") + '</div>After<span style="color:#ffa41b">Dinner</span></div><div style="position:absolute;right:2rem;top:1.6rem;padding:.35rem 1rem;border-radius:.5rem;background:rgba(8,10,34,.72);color:#fff;font-weight:700;font-size:1.5rem;line-height:2.1rem;white-space:nowrap"><i style="display:inline-block;width:.9rem;height:.9rem;margin-right:.6rem;border-radius:50%"></i><span></span></div>'; const tg = sc.lastChild; while(sc.firstChild) box.appendChild(sc.firstChild); o.box.appendChild(box);
      try{ gl = cv.getContext("webgl", {alpha:false, antialias:true, powerPreference:"high-performance"}); }catch(e){} if(!gl){ perche = "questa TV non ha il 3D (WebGL)"; lenta = true; libera(); return false; }
      const h = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT), d = gl.getExtension("WEBGL_debug_renderer_info"); scheda = String(gl.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).slice(0, 60); peso = {tri:0, chiamate:0, tex:0, geo:0, lavoro:0, lungo:0};
      Z = {al:!!(h && h.precision), tg0:tg, P:{}, base:0, forme:{}, vesti:{}, ab:{}, scala:1, W:o.larga || 1280, t0:performance.now()}; }
    Z.o = o; if(!Z.orologio && !Z.film) Z.orologio = setTimeout(lavora, 60); return true; }

  /* un passo di lavoro alla volta, poi si lascia respirare la TV. lavoro: quale passo è, per la nota degli fps */
  let lavoro = "";
  const OFF = () => PEDANA._officina, chiaro = a => OFF().CHIARI.test(a.c), abito = (a, l) => a.m + (chiaro(a) ? "c" : "s") + l;
  function lavora(){ const io = Z; if(!io) return; io.orologio = 0; if(gl.isContextLost()) return guasto("la scheda grafica ha perso i dati"); if(!io.pronto && !io.o.libero()){ if(io.t0) io.fermo = (io.fermo || 0) + 400; io.orologio = setTimeout(lavora, 400); return; }
    if(io.pronto && performance.now() - io.quando > 800){ const f = io.pronto; perche = "troppo lenta a partire"; riposa(); return f(false); }
    const t = performance.now(), sole = io.o.posto.giorno, quale = io.base < 13 ? "b" + io.base : io.luce !== sole ? "l" + (io.luceN || 0) : io.mondoK !== io.o.chiave ? "pista" : "auto"; let q; lavoro = ""; try{ q = passo(); }catch(e){ if(window.console) console.log(e); lenta = true; return guasto("errore: " + e.message); } if(Z !== io) return;
    if(q){ const d = performance.now() - t; if(q !== 3){ peso.lavoro += d; if(d > peso.lungo){ peso.lungo = d; peso.quale = lavoro || quale; } } io.orologio = setTimeout(lavora, q === 2 ? (io.o.svelto && io.o.svelto() ? 15 : 60) : io.pronto ? 6 : io.o.svelto && io.o.svelto() ? 4 : Math.max(40, Math.min(300, d * 2))); return; }
    if(!io.pronto && !io.o.auto.length) return; // manca ancora chi gioca
    if(io.t0){ peso.ms = Math.round(performance.now() - io.t0); peso.fermo = io.fermo || 0; io.t0 = 0; } if(io.pronto){ const f = io.pronto; io.pronto = null; io.film = true; f(true); } }
  /* 1 = fatto un passo, 2 = si aspetta un Worker, 3 = fotogramma di prova, 0 = tutto pronto */
  function passo(){
    if(Z.pronto) return ultimi(); // gara finita: da qui in poi non si prepara più niente
    const o = Z.o, SOLE = o.posto.giorno, base = [() => Z.P.m = programma(VM, FM, Z.al), () => Z.P.f = programma(VF, FF, Z.al), () => Z.P.c = programma(VC, FC, Z.al), () => Z.P.o = programma(VO, FO), () => Z.P.a = programma(VA, FA, Z.al), () => Z.P.s = programma(VS2, FS2, Z.al), () => Z.P.b = programma(VB, FB),
      () => { const b = gl.createBuffer(); buffers.push(b); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW); Z.q = {b:b};
        const bb = gl.createBuffer(), bi = gl.createBuffer(), ix = []; buffers.push(bb, bi); for(let i = 0; i < 12; i++) for(let k = 0; k < 7; k++){ const a = i * 8 + k; ix.push(a, a + 8, a + 9, a, a + 9, a + 1); } ix.push(104, 105, 106, 104, 106, 107); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); Z.ban = {b:bb, i:bi, n:ix.length, v:new Float32Array(13 * 8 * 5 + 20)}; },
      () => Z.tg = immagine(grana(), true, 1), () => { Z.tl = immagine(tondo(), false, 1); Z.ts = immagine(tela(256, 128, () => {}), false, 0); }, () => { Z.cifre = cifre(); Z.byte = new Uint8Array(256 * 128 * 4); },
      () => { const a = abitacolo(OFF().Rete, 0); Z.ab[0] = {r:manda(a.r), vol:manda(a.vol), bra:manda(a.bra)}; }, () => { const a = abitacolo(OFF().Rete, 1); Z.ab[1] = {r:manda(a.r), vol:manda(a.vol), bra:manda(a.bra)}; } ];
    if(Z.base < base.length){ base[Z.base++](); return 1; }
    /* notte o giorno: alberi e scritte, pubblico, cielo */
    if(Z.luce !== SOLE){ if(Z.luceN == null || Z.luceV !== SOLE){ Z.luceN = 0; Z.luceV = SOLE; } const C = TINTE(SOLE), n = Z.luceN, metti = (k, t, ...e) => { if(Z[k]) buttaT(Z[k]); Z[k] = null; Z[k] = immagine(t, ...e); };
      if(n === 0) metti("tf", foglio(SOLE), false, 1); else if(n < 5){ if(n === 1) Z.gen = tela(1024, 512, () => {}); gente(Z.gen, n - 1); } else if(n === 5){ metti("tp", Z.gen, true, 1); Z.gen = null; } else metti("tc", cielo(SOLE, C), true, 0);
      if(++Z.luceN === 7){ Z.luce = SOLE; Z.luceN = null; Z.C = C; Z.neb = C.nebbia; Z.fd = SOLE ? .00026 : .00055; Z.lu = SOLE ? 1.12 : 1.32; } return 1; }
    /* la pista: la costruisce il Worker, qui si manda un mucchio alla volta alla scheda grafica */
    if(Z.mondoK !== o.chiave){
      if(Z.chiesta !== o.chiave){ if(Z.wM) Z.wM.terminate(); Z.chiesta = o.chiave; Z.arrivo = null; const k = o.chiave, qua = () => { if(Z && Z.chiesta === k && !Z.arrivo) Z.arrivo = mondo(o.pista, o.posto); };
        try{ const io = Z, w = Z.wM = new Worker(o.qui); w.onmessage = e => { if(Z === io && io.chiesta === k) io.arrivo = e.data; w.terminate(); if(io.wM === w) io.wM = null; }; w.onerror = () => { w.terminate(); if(Z === io && io.wM === w){ io.wM = null; qua(); } }; w.postMessage({piste:o.piste, n:o.n, posto:{giorno:SOLE, cose:o.posto.cose, fari:o.posto.fari}}); }catch(e){ qua(); } return 2; }
      if(!Z.arrivo) return passoAuto() === 1 ? 1 : 2;
      if(Z.nuovo == null){ lavoro = "vecchia pista"; (Z.M || []).concat(Z.S || [], Z.G || [], Z.L || []).forEach(butta); Z.M = Z.S = Z.G = Z.L = null; Z.nuovo = {M:[], S:[], P:[], L:[]}; Z.misK = null; return 1; }
      for(const k of ["M", "S", "P", "L"]) if(Z.arrivo[k].length){ Z.nuovo[k].push(manda(Z.arrivo[k].shift())); return 1; }
      const a = Z.arrivo, hh = a.hh, N = hh.length; if(!a.luci){ lavoro = "luci"; a.luci = luci(o.pista, o.posto, a.fine); return 1; } if(Z.lum) buttaT(Z.lum); Z.lum = immagine(a.luci, false, 0); Z.alto = i => { const c = Math.floor(i), f = i - c; return mix(hh[mod(c, N)], hh[mod(c + 1, N)], f); };
      Z.M = Z.nuovo.M; Z.S = Z.nuovo.S; Z.G = Z.nuovo.P; Z.L = Z.nuovo.L; Z.nuovo = Z.arrivo = null; Z.pista = o.pista; Z.sole = SOLE ? norma([.45, .8, -.4]) : norma([.2, 1, .25]); Z.mondoK = o.chiave; return 1; }
    if(!o.auto.length) return 0; // nessuno in sala: il resto dipende dalle auto scelte
    const a = passoAuto(); if(a) return a;
    if(Z.misK !== o.chiave){ if(o.quieto && !o.quieto()) return 2; /* la prova di velocità vuole la TV libera: insieme al resto del caricamento darebbe tempi falsi */ misura(); return 3; }
    for(const e of o.auto) if(!Z.vesti[abito(e, 512)]){ lavoro = "decori"; Z.vesti[abito(e, 512)] = vesti(e, 512); return 1; } // anche i bot possono vincere: per ultime, se non si fa in tempo restano quelle piccole
    return 0; }
  /* le auto semplici per chi è lontano si calcolano in un Worker: sulla pagina erano il passo più lungo della sala (214 ms sulla TCL, 23/12). Vero se se ne occupa lui; falso = si fa qui */
  function sfoltisce(k, q){ const io = Z; if(io.noS) return false; if(q.via) return true;
    try{ if(!io.wS){ const w = io.wS = new Worker(io.o.qui); w.onerror = () => { io.noS = true; w.terminate(); }; w.onmessage = e => { const f = Z === io && io.forme[e.data.k]; if(!f || !f.v) return; f.v.r0 = e.data.r0; f.v.s0 = e.data.s0; f.v.muso = e.data.muso; }; }
      io.wS.postMessage({k:k, r:q.r, sterzi:q.sterzi, x:inizio(k) - 1}); return q.via = true; }catch(e){ io.noS = true; return false; } }
  /* auto: forme dal secondo Worker, decorazioni una alla volta */
  function passoAuto(){ const o = Z.o, manca = o.auto.map(a => a.m).filter((m, i, l) => !Z.forme[m] && l.indexOf(m) === i);
    for(const k in Z.forme) if(Z.forme[k].v){ const q = Z.forme[k].v; if(!q.r0){ if(sfoltisce(k, q)) continue; lavoro = "sfoltire"; sfolta(q, inizio(k) - 1); return 1; } lavoro = "forme"; const intera = manda(q.r), im = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, im); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, q.muso, gl.STATIC_DRAW); buffers.push(im); Z.forme[k] = {r:intera, m:{b:intera.b, i:im, n:q.muso.length, rade:0, lontana:q.muso.length}, s:manda(q.sterzi), r0:manda(q.r0), s0:manda(q.s0), ax:q.ax, ay:q.ay, az:q.az}; return 1; }
    if(manca.length && !Z.wA){ const io = Z, w = Z.wA = new Worker(o.officina); let n = manca.length; w.onerror = () => { if(Z === io) guasto("le auto in 3D non si caricano"); }; w.onmessage = e => { if(Z !== io) return; io.forme[e.data.i] = {v:e.data}; if(!--n){ w.terminate(); io.wA = null; } }; w.postMessage(manca); return 2; }
    for(const a of o.auto){ const k = abito(a, 256); if(!Z.vesti[k]){ lavoro = "decori"; Z.vesti[k] = vesti(a, 256); return 1; } }
    for(const a of o.auto) if(!a.bot && !Z.vesti[abito(a, 512)]){ Z.vesti[abito(a, 512)] = vesti(a, 512); return 1; }
    if(manca.length || Object.keys(Z.forme).some(k => Z.forme[k].v)) return 2; if(Z.wS){ Z.wS.terminate(); Z.wS = null; } return 0; }
  function vesti(a, l){ const d = OFF().decora(OFF().M[a.m], chiaro(a)), t = immagine(tela(l, l, x => { x.imageSmoothingQuality = "high"; x.drawImage(d, 0, 0, l, l); }), false, 2); d.width = 1; return t; }

  /* prova di velocità, in sala e di nascosto: dodici auto finte sulla pista vera, il caso più pesante. Serve anche a scaldare la scheda grafica: il primo disegno di ogni cosa è il più lento.
     Si misurano le definizioni una per una e si tiene la più alta che costa quanto la più bassa. Prima si guardava solo il tempo totale: sulla TCL 1280 e 768 punti costano uguale (35 ms e 35 ms, foto del 24/12),
     perché il tempo se ne va altrove, eppure si finiva sempre a 640, tre volte meno dello schermo: sgranata e sfocata (Samu, 25/12) */
  const LIVELLI = [640, 960, 1280, 1600], SCALDA = [4.8, 1, 1.9, 4.8], VISTE = [4.8, 1.9], ricorda = v => { try{ if(v) localStorage.setItem("ad.tv.moviola", v); return +localStorage.getItem("ad.tv.moviola") || 1e9; }catch(e){ return 1e9; } };
  const livelli = W => { const m = ricorda(), l = LIVELLI.filter(e => e < W).concat(W).filter(e => e <= m); return l.length ? l : [Math.min(W, 640)]; };
  /* il filmato ha perso colpi: un gradino in meno, e la TV se lo ricorda */
  function abbassa(z){ const ora = Math.round(z.W * z.scelta.scala), l = LIVELLI.filter(e => e < ora), v = l.length ? l[l.length - 1] : ora; z.scelta.scala = v / z.W; ricorda(v); }
  function misura(){ const o = Z.o, k = Z.misN || 0, tutta = !Z.scelta, px = new Uint8Array(4), scatta = T => { const t = performance.now(); fotogramma(T); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
    if(!k){ Z.finta = o.pista; Z.auto = []; for(let i = 0; i < MAX; i++){ const a = o.auto[i % o.auto.length]; Z.auto.push({a:a, j:i, t:Z.vesti[abito(a, 256)]}); } Z.v = o.auto[0]; Z.j = 0; Z.gi1 = null; Z.vetro = vetro(); Z.tempo = T => T; if(tutta){ Z.W = o.larga || 1280; Z.lv = livelli(Z.W); Z.li = 0; Z.d = []; Z.buona = null; } }
    Z.misN = k + 1;
    if(!tutta){ Z.scala = Z.scelta.scala; scatta([4.8, 1.2][k]); if(k < 1) return 1; }
    else { Z.scala = Z.lv[Z.li] / Z.W; if(k < SCALDA.length){ scatta(SCALDA[k]); return 1; }
      const D = Z.d[Z.li] = Z.d[Z.li] || [], T = VISTE[D.length]; D.push(Math.min(scatta(T), scatta(T), scatta(T))); if(D.length < VISTE.length || !scegli()) return 1; } // tre di fila: la scheda grafica si sveglia e il primo, che cambia misura alla tela, non conta
    Z.misN = 0; Z.misK = o.chiave; Z.finta = null; Z.gi1 = null; if(Z.scelta){ cv.width = larga(); cv.height = alta(); return 1; }
    lenta = true; guasto("troppo lenta: " + Math.round(Math.max.apply(null, Z.d[0])) + " ms per fotogramma"); return 1; } // la tela resta già della misura giusta
  const larga = () => Math.round(Z.W * Z.scelta.scala / 2) * 2, alta = () => Math.round(larga() * 9 / 32) * 2;
  /* vero = deciso. Si parte dalla più piccola (d0), poi dalla più grande in giù. Va bene se non passa i 40 ms (con 39 la TCL va a 30 regolari senza uno scatto) e se non costa più di 4 ms oltre la più piccola.
     A 60 solo sotto i 10,5 ms e solo se resta nitida (almeno 1280) */
  function scegli(){ const L = Z.lv, i = Z.li, ms = Math.max.apply(null, Z.d[i]), d0 = Math.max.apply(null, Z.d[0]), prendi = (e, fps) => { Z.scelta = {fps:fps, scala:L[e] / Z.W}; return true; }; peso.prova = L.map((e, j) => Z.d[j] && e + ":" + Math.round(Math.max.apply(null, Z.d[j]))).filter(e => e);
    if(api.sempre) return prendi(L.length - 1, 60);
    if(!i){ if(ms > 42) return true; if(L.length === 1) return prendi(0, ms <= 10.5 ? 60 : 30); Z.li = L.length - 1; return false; }
    if(ms <= 10.5 && L[i] >= 1280) return prendi(i, 60); if(Z.buona == null && ms <= 40 && ms <= Math.max(22, d0 + 4)) Z.buona = i;
    if(Z.buona != null && !(ms < 16 && L[i - 1] >= 1280)) return prendi(Z.buona, 30); if(i > 1){ Z.li--; return false; } return prendi(Z.buona || 0, 30); }
  const vetroDi = i => { const m = OFF().M[i]; return m.vetri ? m.vetri[0][0] + .2 : m.cabina ? m.cabina.x[1] + m.cabina.arco[1] + .1 : -9; }, vetro = () => vetroDi(Z.v.m), inizio = i => Math.max((POSTI[i] || POSTI[0])[0] + 11.6, vetroDi(i)); // il muso si vede da dove finisce il parabrezza

  /* tutto già sulla scheda grafica per questa pista, questa luce e queste auto? (Samu, 23/12: mai scatti, se non è pronta si va dritti al podio) */
  const completa = o => !!Z && !!gl && !gl.isContextLost() && !!Z.scelta && !Z.finta && Z.luce === o.posto.giorno && Z.mondoK === o.chiave && Z.misK === o.chiave && o.auto.every(a => Z.forme[a.m] && !Z.forme[a.m].v && Z.vesti[abito(a, 256)]);
  /* dopo l'arrivo: chi vince, da dove arriva, e due fotogrammi di nascosto. Non prepara niente: se manca qualcosa rinuncia subito */
  function prepara(o, pronto){ perche = ""; const j = chi.indexOf(o.vince), no = m => { perche = m; pronto(false); };
    if(j < 0 || nk < 60 || tempi[(nk - 1) % CAP] < o.arrivo + .3) return no("manca la registrazione dell'arrivo"); if(!completa(o)) return no("non era pronta prima dell'arrivo"); Z.o = o;
    Z.jv = j; Z.pronto = pronto; Z.quando = performance.now(); Z.ultN = 0; clearTimeout(Z.orologio); lavora(); }
  function ultimi(){ const o = Z.o, k = Z.ultN++;
    if(!k){ Z.j = Z.jv; Z.v = o.auto.filter(a => a.id === o.vince)[0]; Z.gi1 = null; Z.ns = 0; Z.vetro = vetro(); Z.scala = Z.scelta.scala; ritmo(); Z.auto = o.auto.map(a => ({a:a, j:chi.indexOf(a.id), t:Z.vesti[abito(a, 256)]})).filter(e => e.j >= 0); Z.tg0.firstChild.style.background = Z.v.c; Z.tg0.lastChild.textContent = "Moviola: " + Z.v.nome; box.style.opacity = 0; box.style.display = "block"; return 1; }
    if(k === 1){ const q = Z.vesti[abito(Z.v, 512)]; if(q) Z.auto.forEach(e => { if(e.a === Z.v) e.t = q; }); return 1; }
    if(k < 4){ fotogramma([4.6, .02][k - 2]); box.style.opacity = box._v = 0; return 1; } Z.attesa = Math.round(performance.now() - Z.quando); return 0; }
  /* quanto corre il tempo della gara in ogni istante del filmato: un po' più lento mentre si scende, poi quasi vero e SEMPRE uguale, anche sul traguardo (Samu: l'auto non deve sembrare lenta) */
  function ritmo(){ const n = 420, c = [0]; for(let i = 1; i <= n; i++) c.push(c[i - 1] + TOT / n * (.55 + .4 * liscio(1.2, 3, i / n * TOT))); const tr = c[Math.round(n * LINEA / TOT)]; Z.tempo = T => { const x = lim(T / TOT * n, 0, n - .001), k = Math.floor(x); return Z.o.arrivo - tr + mix(c[k], c[k + 1], x - k); }; }

  function auto(e, A, O, B, st, den, fino, ta){
    const P = Z.P.a, f = Z.forme[e.a.m]; if(!f) return; uso(P, A, O); const c = [1, 3, 5].map(i => Math.pow(parseInt(e.a.c.substr(i, 2), 16) / 255, 2)); gl.uniform3fv(P.u.K, c); gl.uniform3fv(P.u.U, Z.sole); gl.uniform1f(P.u.den, den); gl.uniform1f(P.u.te, e.t ? 1 : 0); gl.uniform4fv(P.u.ta, ta ? ta.slice(0, 4) : [0, 0, 0, -1]); gl.uniform1f(P.u.di, 1); gl.uniform1f(P.u.nc, ta ? ta[4] : 1e9); tex(e.t || Z.ts);
    /* fino: 3 solo il muso, 2 intera, 1 media, 0 semplice */ const pezzo = d => fino > 1 ? tria(d.n - d.rade, d.rade) : tria(d.lontana), R = fino > 2 ? f.m : fino ? f.r : f.r0, S = fino ? f.s : f.s0; gl.uniformMatrix4fv(P.u.B, false, B); lega(P, R, 12, CA); pezzo(R); lega(P, S, 12, CA);
    [1, -1].forEach(s => { const c = Math.cos(st), z = Math.sin(st), l = new Float32Array([c, 0, z, 0, 0, 1, 0, 0, -z * s, 0, c * s, 0, f.ax, f.ay, f.az * .82 * s, 1]); gl.uniformMatrix4fv(P.u.B, false, per(B, l)); tria(fino === 2 ? S.n - S.rade : S.lontana, fino === 2 ? S.rade : 0); });
  }
  function ombra(A, B, f){ const P = Z.P.o; gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.A, false, A); gl.uniformMatrix4fv(P.u.B, false, B); gl.uniform1f(P.u.o, f); lega(P, Z.q, 2, [["p", 2, 0]]); gl.drawArrays(gl.TRIANGLES, 0, 6); peso.chiamate++; }
  function bandiera(T){ // due bandiere a scacchi sventolate ai lati dell'arrivo
    const R0 = Z.pista.R[0], v = Z.ban.v; let P = Z.P.b; [-1, 1].forEach(s => { const px = R0.x - 16, pz = R0.y + s * 66, an = Math.sin(T * 3.1 + s) * .5 * -s, bx = px, by = 29; let n = 0; const du = [-.25, Math.cos(an) * .22, -s * .97], su = [0, Math.cos(an), -s * Math.sin(an)];
        for(let i = 0; i <= 12; i++) for(let k = 0; k <= 7; k++){ const u = i / 12, w = k / 7, o = Math.sin(u * 7 - T * 7 + w * 1.2) * 2.6 * u, g = -u * u * 2.4; v[n++] = bx + du[0] * u * 34 + o; v[n++] = by + su[1] * w * 22 + du[1] * u * 34 + g + o * .3; v[n++] = pz + su[2] * w * 22 + du[2] * u * 34; v[n++] = u; v[n++] = w; }
        [[-.6, -15], [.6, -15], [.6, 23], [-.6, 23]].forEach(e => { v[n++] = bx + e[0]; v[n++] = by + su[1] * e[1]; v[n++] = pz + su[2] * e[1]; v[n++] = 9; v[n++] = 9; });
        gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.A, false, Z.A); gl.uniform1f(P.u.lu, T * 7); gl.bindBuffer(gl.ARRAY_BUFFER, Z.ban.b); gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW); lega(P, Z.ban, 5, [["p", 3, 0], ["t", 2, 3]]); tria(Z.ban.n); }); }

  /* una vista del mondo: pr = proiezione, cam = {p, q} */
  function scena(pr, cam, T, t, cop, specchio){
    const V = vista(cam.p, cam.q), A = per(pr, V), O = cam.p, X = assi(cam.q); Z.A = A; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, Z.lum);
    /* dal più vicino al più lontano: quello che resta nascosto non si colora. Il cielo va per ultimo, solo dove non c'è altro */
    cop.forEach(c => { if(c.e.j === Z.j) return; const d = Math.hypot(c.p[0] - O[0], c.p[2] - O[2]); if(specchio && d > 700 || !vede(c.p[0], c.p[1] + 6, c.p[2], 30)) return; auto(c.e, A, O, c.B, c.st, 0, specchio ? 0 : d < 50 ? 2 : d < 170 ? 1 : 0); });
    { const P = Z.P.f, l = norma([X.r[0], 0, X.r[2]]); uso(P, A, O); gl.uniform3fv(P.u.X, l); gl.uniform1f(P.u.t, T); gl.uniform1f(P.u.k, 0); gl.uniform1f(P.u.tt, T); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); tex(Z.tf); Z.S.forEach(q => { lega(P, q, 12, CF); tratti(q); }); gl.uniform1f(P.u.k, -1); tex(Z.tp); Z.G.forEach(q => { lega(P, q, 12, CF); tratti(q); }); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); } // bordi morbidi: da lontano alberi e pubblico non sfarfallano
    { const P = Z.P.m; uso(P, A, O); tex(Z.tg); Z.M.forEach(q => { lega(P, q, 9, CM); tratti(q); }); }
    if(!specchio) bandiera(T);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); cop.forEach(c => { if(!specchio || c.e.j !== Z.j) ombra(A, c.B, Z.o.posto.giorno ? .6 : .5); }); gl.disable(gl.BLEND);
    { const P = Z.P.c; uso(P, A, O); tex(Z.tc); const a = 1 / pr[0], b = 1 / pr[5]; gl.uniform3f(P.u.X, X.r[0] * a, X.r[1] * a, X.r[2] * a); gl.uniform3f(P.u.Y, X.u[0] * b, X.u[1] * b, X.u[2] * b); gl.uniform3fv(P.u.Z, X.b); lega(P, Z.q, 2, [["p", 2, 0]]); gl.drawArrays(gl.TRIANGLES, 0, 6); peso.chiamate++; gl.depthMask(true); }
    if(Z.L.length && Z.L[0]){ const P = Z.P.f, l = norma([X.r[0], 0, X.r[2]]); uso(P, A, O); gl.uniform3fv(P.u.X, l); gl.uniform1f(P.u.t, T); gl.uniform1f(P.u.k, 1); tex(Z.tl); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); Z.L.forEach(q => { lega(P, q, 12, CF); tratti(q); }); gl.disable(gl.BLEND); gl.depthMask(true); }
    return A;
  }
  const FOV = .94;
  /* La telecamera è descritta da tre cose sole: da che parte guarda (gi), quanto guarda in basso (al) e il punto che tiene in mezzo. Non si inclina MAI di lato, quindi l'orizzonte
     non può storcersi né capovolgersi. Dall'alto gira una volta sola, per la via più breve, verso dove andrà l'auto quando ci si sale (gi1): se intanto l'auto fa un tornante la telecamera non le corre dietro */
  const morbido = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * x * (x * (6 * x - 15) + 10); };
  function testa(t){ let s = 0, n = 0; const q = dove(Z.j, t); if(!q) return null; for(let i = -9; i <= 9; i++){ const z = dove(Z.j, t + i * .035), k = 10 - Math.abs(i); if(z){ s += giro(z.a - q.a) * k; n += k; } } return q.a + s / n; } // direzione dell'auto senza i colpetti di sterzo
  function camera(T, me, mio, posto){
    const h0 = H / 2 / Math.tan(FOV / 2), cc = [me.x, me.h, me.y], B = mio.B, e = posto, oc = [B[0] * e[0] + B[4] * e[1] + B[8] * e[2] + B[12], B[1] * e[0] + B[5] * e[1] + B[9] * e[2] + B[13], B[2] * e[0] + B[6] * e[1] + B[10] * e[2] + B[14]];
    if(Z.gi1 == null){ const g = testa(Z.tempo(DISCESA[2])); Z.gi1 = g == null ? me.a : g; }
    const a = liscio(DISCESA[0], DISCESA[1], T), b = liscio(DISCESA[1] - .55, DISCESA[2], T), su = -Math.PI / 2, g = me.am2 + me.cu2 * .25;
    const gi = su + giro(Z.gi1 - su) * morbido(.05, 2.5, T) + giro(g - Z.gi1) * morbido(DISCESA[1] - .1, DISCESA[2] + .1, T), al = mix(mix(su, -.36, morbido(.35, DISCESA[1] + .15, T)), Math.asin(lim(Math.sin(me.be2) - .075, -1, 1)), b);
    const f = [Math.cos(gi) * Math.cos(al), Math.sin(al), Math.sin(gi) * Math.cos(al)], q = base(f, [-Math.cos(gi) * Math.sin(al), Math.cos(al), -Math.sin(gi) * Math.sin(al)]);
    const w = 1 - Math.pow(1 - a, 2.6), D = Math.exp(mix(Math.log(h0), Math.log(96), a)), F = [mix(W / 2, cc[0], w), mix(0, cc[1] + 8, w), mix(H / 2, cc[2], w)];
    return {p:F.map((v, i) => mix(v - f[i] * D, oc[i], b)), q:q, dentro:b > .5, den:b, su:a};
  }
  /* il cruscotto: cifre e luci disegnate una volta sola in sala, poi si copiano i pezzi che servono. Mandare una tela alla scheda grafica durante il filmato la faceva aspettare */
  function cifre(){ const F = "px \"Saira Semi Condensed\",Fredoka,Arial,sans-serif", leggi = f => { const t = tela(256, 128, x => { x.fillStyle = "#070914"; x.fillRect(0, 0, 256, 128); x.textAlign = "center"; f(x); }), d = t.getContext("2d").getImageData(0, 0, 256, 128).data; return new Uint8Array(d.buffer); };
    const barra = si => x => { for(let i = 0; i < 20; i++){ x.fillStyle = si ? (i < 11 ? "#14d494" : i < 16 ? "#ffd21f" : "#ff3d72") : "#1c2142"; x.fillRect(10 + i * 11.9, 10, 9, 18); } x.font = "600 20" + F; x.fillStyle = "#9aa6e8"; x.fillText("km/h", 84, 120); }, C = {su:leggi(barra(1)), giu:leggi(barra(0)), n:[], m:{}};
    for(let k = 0; k < 2; k++) C.n.push(leggi(x => { x.font = "700 62" + F; x.fillStyle = "#fff"; for(let i = 0; i < 5; i++) x.fillText(k * 5 + i, 25 + i * 50, 98); })); const M = leggi(x => { x.font = "700 78" + F; x.fillStyle = "#ffa41b"; for(let i = 0; i < 4; i++) x.fillText(3 + i, 32 + i * 64, 106); }); C.m = M; return C; }
  function schermo(km){ const C = Z.cifre, o = Z.byte, copia = (da, x, y, w, h, X) => { for(let r = y; r < y + h; r++){ const a = (r * 256 + x) * 4; o.set(da.subarray(a, a + w * 4), (r * 256 + X) * 4); } }; o.set(C.giu); copia(C.su, 0, 10, Math.round(10 + Math.ceil(lim(km / 420, .2, 1) * 20) * 11.9 - 1), 18, 0);
    const t = String(Math.round(km)), da = Math.round(84 - t.length * 17); for(let i = 0; i < t.length; i++){ const n = +t[i]; copia(C.n[n / 5 | 0], 25 + n % 5 * 50 - 17, 46, 34, 56, da + i * 34); } copia(C.m, ((km > 300 ? 6 : km > 240 ? 5 : km > 180 ? 4 : 3) - 3) * 64, 42, 64, 68, 168);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, Z.ts); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 128, gl.RGBA, gl.UNSIGNED_BYTE, o); }

  function fotogramma(T){
    const w = Math.round(Z.W * Z.scala / 2) * 2, h = Math.round(w * 9 / 32) * 2; if(cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; } peso.tri = peso.chiamate = 0;
    const t = Z.tempo(T), cop = [], al = Z.alto, un = (e, t) => { const q = dove(e.j, t); if(!q) return null; q.h = al(q.g); q.be = Math.atan2(al(q.g + 1.5) - al(q.g - 1.5), 30) * Math.cos(giro(q.a - Z.pista.R[mod(Math.round(q.g), Z.pista.N)].a)); return q; };
    let me = null, mio = null; Z.auto.forEach(e => { const q = un(e, t); if(!q) return; const p1 = dove(e.j, t + .07), p0 = dove(e.j, t - .07), cu = p1 && p0 ? giro(p1.a - p0.a) : 0, c = {e:e, p:[q.x, q.h, q.y], B:posa(q.x, q.h, q.y, q.a, q.be), st:lim(cu * 1.6, -.4, .4)}; cop.push(c); if(e.j === Z.j){ me = q; mio = c; me.cu = cu; me.am2 = testa(t); me.cu2 = giro(testa(t + .14) - testa(t - .14)); { let v = 0, n = 0; for(let i = -8; i <= 8; i++){ const z = dove(e.j, t + i * .03), k = 9 - Math.abs(i); if(z){ v += k * Math.atan2(al(z.g + 1.5) - al(z.g - 1.5), 30); n += k; } } me.be2 = v / n; } // salite dei ponti addolcite
       me.km = p1 && p0 ? Math.hypot(p1.x - p0.x, p1.y - p0.y) / .14 : 0; } }); if(!me) return;
    /* chi guida trema un poco con la strada: il mondo si muove, l'abitacolo segue l'auto */
    const po = POSTI[Z.v.m] || POSTI[0], cam = camera(T, me, mio, po); Z.neb1 = mix(.12, 1, cam.su); cam.p[1] += (Math.sin(t * 19) * .05 + Math.sin(t * 11.3) * .06) * cam.den; if(!Z.liscia) Z.liscia = 0;
    Z.ult = {T:T, p:cam.p.slice(), q:cam.q, auto:mio.p, a:me.a, t:t, km:me.km};
    gl.viewport(0, 0, w, h); gl.clearColor(Z.neb[0], Z.neb[1], Z.neb[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    const as = w / h, fv = FOV, d = Math.hypot(cam.p[0] - mio.p[0], cam.p[1] - mio.p[1], cam.p[2] - mio.p[2]), dentro = cam.den > .99, sw = Math.round(w * .3), sh = Math.round(sw / 4.2), sx = Math.round((w - sw) / 2), sy = h - sh - Math.round(h * .035);
    if(dentro){ /* specchietto: la pista e le auto dietro, viste davvero. Poi quel rettangolo è chiuso: il resto non ci disegna sotto */
      gl.enable(gl.SCISSOR_TEST); gl.scissor(sx, sy, sw, sh); gl.viewport(sx, sy, sw, sh); const g = me.a + Math.PI; scena(lente(.24, sw / sh, 6, 2600, true), {p:[cam.p[0], me.h + 15, cam.p[2]], q:base([Math.cos(g), -.02 - Math.sin(me.be), Math.sin(g)], [0, 1, 0])}, T, t, cop, true); gl.clearDepth(0); gl.clear(gl.DEPTH_BUFFER_BIT); gl.clearDepth(1); gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, w, h); }

    /* l'auto di chi vince e il suo abitacolo, davanti a tutto quando si è vicini */
    const V = vista(cam.p, cam.q); if(d < 60) gl.depthRange(0, .08); Z.A = null; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, Z.lum); const A = per(lente(fv, as, d < 60 ? .5 : d > 250 ? 40 : 5, d < 60 ? 260 : 4200), V);
    const B = mio.B, fx = norma([B[0], B[1], B[2]]), q0 = B[12] * fx[0] + B[13] * fx[1] + B[14] * fx[2], ini = Math.max(po[0] + 11.6, Z.vetro), tag = cam.den > .6 ? [fx[0], fx[1], fx[2], q0 + (cam.den > .93 ? mix(-30, ini, liscio(.93, .985, cam.den)) : -99) * SC, cam.den > .985 ? q0 + ini * SC : 1e9] : null; // il muso si vede da dove finisce il parabrezza
    auto(mio.e, A, cam.p, mio.B, mio.st, 1, cam.den > .985 ? 3 : d < 220 ? 2 : d < 420 ? 1 : 0, tag);
    if(cam.den > .95){
      const P = Z.P.a, st = lim(me.cu * 5, -1.05, 1.05); if((Z.ns = (Z.ns || 0) + 1) % 5 === 1) schermo(me.km); uso(P, A, cam.p); gl.uniform1f(P.u.den, 2); gl.uniform1f(P.u.te, 1); gl.uniform4fv(P.u.ta, [0, 0, 0, -1]); gl.uniform1f(P.u.di, liscio(.95, .99, cam.den)); tex(Z.ts);
      const D = per(mio.B, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, po[0], po[1], po[2], 1])), disegna = (q, B) => { gl.uniformMatrix4fv(P.u.B, false, B); lega(P, q, 12, CA); tria(q.n); }; const AB = Z.ab[APERTE[Z.v.m] || 0]; disegna(AB.r, D);
      const ce = [6.3, -3.75, 0], tl = .3, c = Math.cos(st), s = Math.sin(st), ct = Math.cos(tl), sn = Math.sin(tl); // volante: girato di st attorno al suo asse, inclinato verso chi guida
      const G = new Float32Array([ct, sn, 0, 0, -sn * c, ct * c, s, 0, sn * s, -ct * s, c, 0, ce[0], ce[1], ce[2], 1]); disegna(AB.vol, per(D, G));
      [-1, 1].forEach(l => { const m = [-.7, -.4, 2.5 * l], a = [G[0] * m[0] + G[4] * m[1] + G[8] * m[2] + ce[0], G[1] * m[0] + G[5] * m[1] + G[9] * m[2] + ce[1], G[2] * m[0] + G[6] * m[1] + G[10] * m[2] + ce[2]], b = [-1.2, -6.6, 4.4 * l], x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = norma(x), u = norma(croce([0, 0, 1], f)), z = croce(f, u); disegna(AB.bra, per(D, new Float32Array([x[0], x[1], x[2], 0, u[0], u[1], u[2], 0, z[0], z[1], z[2], 0, a[0], a[1], a[2], 1]))); });
    }
    gl.depthRange(d < 60 ? .08 : 0, 1); scena(lente(fv, as, d > 250 ? 40 : 5, 4200), cam, T, t, cop, false); gl.depthRange(0, 1);
    if(dentro){
        const Q = Z.P.s; gl.disable(gl.DEPTH_TEST); gl.useProgram(Q.p); gl.uniform4f(Q.u.r, 0, (sy + sh / 2) / h * 2 - 1, sw / w * 1.13, sh / h * 1.26); gl.uniform1f(Q.u.as, sw * 1.13 / (sh * 1.26)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); lega(Q, Z.q, 2, [["p", 2, 0]]); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.disable(gl.BLEND); peso.chiamate++;  }
    { const v = liscio(0, .35, T); if(box._v !== v){ box._v = v; box.style.opacity = v; } } // si scioglie dalla pista della gara
  }
  /* va in onda. A 30 i fotogrammi sono uno sì e uno no, sempre uguali. Se la TV va peggio della prova: prima 30 regolari, poi definizione più bassa, alla fine si chiude e si va al podio */
  const onda = {n:0, ms:0, max:0, salti:0};
  function vai(fine){ if(!Z || !Z.film) return fine(); poiF = fine; let t0 = 0, u = 0, m = 0, n = 0, lenti = 0, fps = Z.scelta.fps; onda.n = onda.ms = onda.max = onda.salti = 0; onda.fps = fps;
    (function giro(t){ if(!Z || !gl || !poiF) return; if(gl.isContextLost()) return chiudi(); anima = requestAnimationFrame(giro); if(!t) return; if(!t0) t0 = u = t; let d = t - u; if(d && fps === 30 && d < 29) return; u = t; m += d; n++; if(d){ onda.n++; onda.ms += d; onda.max = Math.max(onda.max, d); if(d > 1500 / fps) onda.salti++; }
      if(m > 500){ const f = n * 1000 / m; m = n = 0; if(!api.sempre){ if(fps === 60 && f < 50) fps = onda.fps = 30; if(f < 18 && ++lenti > 2){ if(++crolli > 1) lenta = true; Z.scelta.fps = 30; abbassa(Z); perche = "interrotta: " + Math.round(f) + " fotogrammi al secondo"; return chiudi(); } if(Z.scelta.fps !== fps) Z.scelta = {fps:fps, scala:Z.scelta.scala}; } }
      const T = (t - t0) / 1000; if(T >= TOT) return sfuma(); try{ fotogramma(T); }catch(e){ perche = "errore: " + e.message; chiudi(); } })(); }
  /* riga di controllo, si legge sulla TV con «Fps in TV» acceso */
  function nota(){ const s = Z && Z.scelta, v = x => String(x).replace(".", ","); return "Moviola " + (perche ? "saltata: " + perche : Z && Z.film && onda.n ? "in onda" : onda.n ? "vista" : s && Z.misK === Z.o.chiave ? "pronta" : Z ? "si prepara" : lenta ? "spenta" : "da preparare") + (onda.n ? " · " + Math.round(onda.n * 1000 / onda.ms) + " fps su " + onda.fps + ", scatti " + onda.salti + ", peggiore " + Math.round(onda.max) + " ms" : "")
      + (s ? " · " + Math.round(Z.W * Z.scala) + " punti" : "") + (peso.prova ? " · prova " + peso.prova.join(" ") + " ms" : "") + (peso.ms ? " · preparata in " + v((peso.ms / 1000).toFixed(1)) + " s" + (peso.fermo > 1000 ? " di cui " + Math.round(peso.fermo / 1000) + " in pausa" : "") + ", passo più lungo " + Math.round(peso.lungo) + " ms (" + peso.quale + ")" : "") + (Z && Z.attesa ? " · attesa " + Z.attesa + " ms" : "") + (scheda ? " · " + scheda : ""); }
  const api = {resta:resta, zero:zero, sospendi:sospendi, registra:registra, anticipa:anticipa, prepara:prepara, vai:vai, chiudi:chiudi, libera:libera, attiva:() => !!Z && !!(Z.film || Z.pronto) && !Z.esce, pronta:() => !!Z && !!Z.scelta && Z.misK === Z.o.chiave && !Z.orologio, completa:o => completa(o), lenta:() => lenta, nota:nota, saltata:m => { perche = m; onda.n = 0; }, peso:() => peso, TOT:TOT,
    ora:() => Z && poiF && Z.ult ? {v:Z.ult.km, T:Z.ult.T, linea:LINEA} : null, // per i suoni
    _foto(T){ fotogramma(T); return cv; }, _z:() => Z, _cam:() => Z.ult, _mondo:mondo, _sfolta:sfolta, sempre:false};
  return api;
})();
/* dentro il Worker: costruisce la pista e la rimanda indietro senza copiarla */
if(typeof document === "undefined") self.onmessage = e => { if(e.data.sterzi){ const q = MOVIOLA._sfolta(e.data, e.data.x); return self.postMessage({k:q.k, r0:q.r0, s0:q.s0, muso:q.muso}); } importScripts(e.data.piste); const m = MOVIOLA._mondo(CORSE.geo(e.data.n), e.data.posto), b = [m.hh.buffer]; ["M", "S", "P", "L"].forEach(k => m[k].forEach(q => b.push(q.v.buffer, q.ix.buffer))); self.postMessage(m, b); };
