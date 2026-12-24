/* GP DI·VANO: dalla foto del giocatore al viso illustrato del pilota col casco sotto il braccio.
   Tutto su questo telefono: la foto non va a nessun servizio. Alla TV arriva solo il disegno finito, in un'immagine di tre riquadri
   affiancati: colori, trasparenza, controluce (che la TV tinge col colore dell'auto). Misure del filmato: 1280x544.
   Gira in un Worker (operaio.js), così la schermata non si ferma mai; sulla pagina solo se il telefono non sa farlo. */
import {FilesetResolver, FaceLandmarker, ImageSegmenter} from "./vision_bundle.mjs";
const QUI = new URL(".", import.meta.url).href, V = "?v=1";
export const ZONA = {x:729, y:0, w:300, h:260, k:1.5}; // il riquadro del viso dentro al filmato (lo stesso in lib/corse-piloti.js)
const GEO = {cx:879.6, mento:191, viso:70}, COLLO = {cy:201.5, giu:5.5, su:31, base:35.5}; // mento sopra il colletto, distanza occhi-mento, e il collo che riempie il colletto
const ST = {r:4, q:4, g:4, gm:.55, gs:.28, p:9, pm:.55, ps:.25, t:5};
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const respiro = () => new Promise(r => setTimeout(r, 0)); // tra un passo e l'altro la schermata risponde
const FUORI = typeof document === "undefined"; // siamo nel Worker: niente elementi della pagina
const tela = (w, h) => { if(FUORI) return new OffscreenCanvas(w, h); const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const immagine = src => FUORI ? fetch(src).then(r => r.blob()).then(b => createImageBitmap(b)) : new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = () => no(new Error("immagine")); i.src = src; });

/* roba: quello che volante.html ha già scaricato una volta sola {wasm: programma già compilato, face, cap, per: modelli}. MediaPipe rifarebbe scaricare e compilare il programma (9 MB) a ogni pezzo:
   qui gli si dà sempre lo stesso. Quello che manca si scarica come prima */
const FACCIA = "face_landmarker.task", CAPELLI = "hair_segmenter.tflite", PERSONA = "selfie_segmenter.tflite";
function attrezzi(roba = {}){
  const vero = WebAssembly.instantiateStreaming, mio = roba.wasm && vero, nomi = {[FACCIA]:roba.face, [CAPELLI]:roba.cap, [PERSONA]:roba.per};
  if(mio) WebAssembly.instantiateStreaming = async (r, imp) => ({module:roba.wasm, instance:await WebAssembly.instantiate(roba.wasm, imp)});
  return {f:{wasmLoaderPath:QUI + "vision_wasm_internal.js", wasmBinaryPath:mio ? "data:application/wasm;base64,AA==" : QUI + "vision_wasm_internal.wasm"},
    base:n => ({...(nomi[n] ? {modelAssetBuffer:nomi[n]} : {modelAssetPath:QUI + n}), delegate:"CPU"}), posa(){ if(mio) WebAssembly.instantiateStreaming = vero; }};
}
let pronto = null;
function prepara(roba){
  return pronto || (pronto = (async () => {
    const {f, base, posa} = attrezzi(roba), seg = n => ImageSegmenter.createFromOptions(f, {baseOptions:base(n), runningMode:"IMAGE", outputCategoryMask:false, outputConfidenceMasks:true});
    try{ return {FL:await FaceLandmarker.createFromOptions(f, {baseOptions:base(FACCIA), runningMode:"IMAGE", numFaces:1, outputFacialTransformationMatrixes:true}), CAP:await seg(CAPELLI), PER:await seg(PERSONA), collo:await immagine(QUI + "collo.webp" + V)}; } finally{ posa(); }
  })().catch(e => { pronto = null; throw e; }));
}
function chiudi(){ const p = pronto; pronto = null; if(p) p.then(m => { m.FL.close(); m.CAP.close(); m.PER.close(); }).catch(() => {}); } // finito il viso si libera la memoria

/* ---------- attrezzi sui punti ---------- */
function media(a, w, h, r){ // sfocatura a riquadro, prima in riga e poi in colonna
  const t = new Float32Array(a.length), o = new Float32Array(a.length);
  for(let y = 0; y < h; y++){ let s = 0, n = 0; for(let x = -r; x < w; x++){ if(x + r < w){ s += a[y * w + x + r]; n++; } if(x - r - 1 >= 0){ s -= a[y * w + x - r - 1]; n--; } if(x >= 0) t[y * w + x] = s / n; } }
  for(let x = 0; x < w; x++){ let s = 0, n = 0; for(let y = -r; y < h; y++){ if(y + r < h){ s += t[(y + r) * w + x]; n++; } if(y - r - 1 >= 0){ s -= t[(y - r - 1) * w + x]; n--; } if(y >= 0) o[y * w + x] = s / n; } }
  return o;
}
const gauss = (a, w, h, r) => { r = Math.max(1, Math.round(r)); return media(media(media(a, w, h, r), w, h, r), w, h, r); };
function guidato(p, I, w, h, r, eps){ // la maschera segue i bordi veri della foto
  const n = I.length, mu = f => { const t = new Float32Array(n); for(let i = 0; i < n; i++) t[i] = f(i); return media(t, w, h, r); };
  const mI = mu(i => I[i]), mp = mu(i => p[i]), mII = mu(i => I[i] * I[i]), mIp = mu(i => I[i] * p[i]), a = new Float32Array(n), b = new Float32Array(n), o = new Float32Array(n);
  for(let i = 0; i < n; i++){ a[i] = (mIp[i] - mI[i] * mp[i]) / (mII[i] - mI[i] * mI[i] + eps); b[i] = mp[i] - a[i] * mI[i]; }
  const A = media(a, w, h, r), B = media(b, w, h, r); for(let i = 0; i < n; i++) o[i] = cl(A[i] * I[i] + B[i]); return o;
}
async function pennello(T, M, w, h, r, q){ // pennellate: ogni punto prende il settore più uniforme attorno a sé
  const [R, G, B] = T, n = R.length, o = [new Float32Array(n), new Float32Array(n), new Float32Array(n)], S = [];
  for(let dy = -r; dy <= r; dy++) for(let dx = -r; dx <= r; dx++){ const d = Math.hypot(dx, dy); if(d <= r + .3) S.push([dx, dy, d < .5 ? -1 : Math.floor((Math.atan2(dy, dx) + Math.PI) / (Math.PI / 4)) % 8, Math.exp(-d * d / (r * r * .7))]); }
  const mr = new Float32Array(8), mg = new Float32Array(8), mb = new Float32Array(8), m2 = new Float32Array(8), W = new Float32Array(8);
  for(let y = 0; y < h; y++){ if(y % 60 === 59) await respiro();
    for(let x = 0; x < w; x++){ const i = y * w + x; if(M[i] < .004){ o[0][i] = R[i]; o[1][i] = G[i]; o[2][i] = B[i]; continue; }
      mr.fill(0); mg.fill(0); mb.fill(0); m2.fill(0); W.fill(0);
      for(let k = 0; k < S.length; k++){ const s = S[k], X = cl(x + s[0], 0, w - 1), Y = cl(y + s[1], 0, h - 1), j = Y * w + X, p = s[3], a = R[j], b = G[j], c = B[j], l = a * a + b * b + c * c, z0 = s[2] < 0 ? 0 : s[2], z1 = s[2] < 0 ? 7 : s[2];
        for(let z = z0; z <= z1; z++){ mr[z] += a * p; mg[z] += b * p; mb[z] += c * p; m2[z] += l * p; W[z] += p; } }
      let t = 0, u = 0, v = 0, g = 0;
      for(let z = 0; z < 8; z++){ const e = 1 / W[z], a = mr[z] * e, b = mg[z] * e, c = mb[z] * e, d = Math.max(0, m2[z] * e - a * a - b * b - c * c), p = 1 / (1 + Math.pow(d * 900, q)); t += a * p; u += b * p; v += c * p; g += p; }
      o[0][i] = t / g; o[1][i] = u / g; o[2][i] = v / g; } }
  return o;
}

/* i capelli che la maschera vede a metà (ricci, ciocche, sfondo confuso) si decidono anche dal colore: quello dei capelli sicuri contro quello di sfondo, pelle e vestiti */
function coloriCapelli(T, cap, per, N){
  const L = 14, n = L * L * L, hc = new Float32Array(n), ha = new Float32Array(n), dove = new Uint16Array(N); let sc = 0, sa = 0;
  for(let i = 0; i < N; i++){ const b = j => Math.min(L - 1, Math.sqrt(cl(T[j][i])) * L | 0), k = dove[i] = (b(0) * L + b(1)) * L + b(2); if(cap[i] > .8 && per[i] > .5){ hc[k]++; sc++; } else if(cap[i] < .06){ ha[k]++; sa++; } }
  if(sc < 400 || sa < 400) return;
  const liscia = h => { for(const p of [1, L, L * L]){ const o = h.slice(); for(let i = 0; i < n; i++){ const c = (i / p | 0) % L; h[i] = o[i] * .5 + (c ? o[i - p] : o[i]) * .25 + (c < L - 1 ? o[i + p] : o[i]) * .25; } } }; liscia(hc); liscia(ha);
  for(let i = 0; i < N; i++){ const c = cap[i]; if(c < .04 || c > .96) continue; const k = dove[i], a = hc[k] / sc + 2e-5, b = ha[k] / sa + 2e-5, z = Math.log(c / (1 - c)) * .8 + cl(Math.log(a / b), -3, 3) * .8 + (per[i] > .6 ? .8 : -.3), w = 1 / (1 + Math.exp(-z)); cap[i] = per[i] < .4 ? Math.min(c, w) : w; }
}

/* ---------- la testa: ritaglio, luce pareggiata, pennellate, luce della scena ---------- */
async function testa(img, H = 560){
  const {FL, CAP, PER} = await prepara(), iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const r0 = FL.detect(img), L = r0.faceLandmarks[0]; await respiro();
  if(!L) return {ok:false, perche:"viso"};
  const m4 = r0.facialTransformationMatrixes && r0.facialTransformationMatrixes[0], P = L.map(p => [p.x * iw, p.y * ih, p.z * iw]);
  if(m4){ const d = m4.data, gira = Math.abs(Math.atan2(d[8], d[10])) * 57.3, alza = Math.abs(Math.asin(cl(d[9], -1, 1))) * 57.3; if(gira > 28 || alza > 30) return {ok:false, perche:"fronte"}; }
  const md = (...k) => { const s = [0, 0]; k.forEach(i => { s[0] += P[i][0]; s[1] += P[i][1]; }); return [s[0] / k.length, s[1] / k.length]; };
  const e1 = md(33, 133), e2 = md(362, 263), ch = P[152], me = [(e1[0] + e2[0]) / 2, (e1[1] + e2[1]) / 2], ang = Math.atan2(e2[1] - e1[1], e2[0] - e1[0]), D = Math.hypot(ch[0] - me[0], ch[1] - me[1]);
  if(D < 45) return {ok:false, perche:"lontano"};
  // tela raddrizzata: occhi in orizzontale, distanza occhi-mento sempre uguale
  const U = H * .857, W = Math.round(H * 1.02), dd = U * .30, k = dd / D, ox = W / 2, oy = H * .58, c = tela(W, H), g = c.getContext("2d", {willReadFrequently:true});
  const co = Math.cos(-ang) * k, si = Math.sin(-ang) * k, tr2 = (x, y) => [(x - me[0]) * co - (y - me[1]) * si + ox, (x - me[0]) * si + (y - me[1]) * co + oy];
  g.setTransform(co, si, -si, co, ox - me[0] * co + me[1] * si, oy - me[0] * si - me[1] * co); g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0);
  const dv = g.getImageData(0, 0, W, H).data; // dove la foto c'è davvero; attorno si allungano i bordi, così le maschere non vedono strisce nere
  g.globalCompositeOperation = "destination-over"; g.drawImage(img, 0, 0, iw, 1, 0, -3 * ih, iw, 3 * ih + 1); g.drawImage(img, 0, ih - 1, iw, 1, 0, ih - 1, iw, 3 * ih); g.drawImage(img, 0, 0, 1, ih, -3 * iw, 0, 3 * iw + 1, ih); g.drawImage(img, iw - 1, 0, 1, ih, iw - 1, 0, 3 * iw, ih); g.globalCompositeOperation = "source-over"; g.setTransform(1, 0, 0, 1, 0, 0);
  const Q = P.map(p => [...tr2(p[0], p[1]), p[2] * k]), d = g.getImageData(0, 0, W, H).data, N = W * H, nuovo = () => new Float32Array(N);
  let R = nuovo(), G = nuovo(), B = nuovo(); const I = nuovo(), dentro = nuovo();
  for(let i = 0; i < N; i++){ R[i] = d[i * 4] / 255; G[i] = d[i * 4 + 1] / 255; B[i] = d[i * 4 + 2] / 255; dentro[i] = dv[i * 4 + 3] / 255; I[i] = .3 * R[i] + .59 * G[i] + .11 * B[i]; }
  const leggi = (S, quale) => { const s = S.segment(c), l = s.confidenceMasks, m = l[Math.min(quale, l.length - 1)], w = m.width, h = m.height, a = m.getAsFloat32Array(), o = nuovo();
    for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ const u = cl((x + .5) / W * w - .5, 0, w - 1.001), v = cl((y + .5) / H * h - .5, 0, h - 1.001), p = u | 0, q = v | 0, e = u - p, f = v - q, z = q * w + p; o[y * W + x] = (a[z] * (1 - e) + a[z + 1] * e) * (1 - f) + (a[z + w] * (1 - e) + a[z + w + 1] * e) * f; }
    l.forEach(x => x.close && x.close()); return o; };
  const cap = leggi(CAP, 1); await respiro(); const per = leggi(PER, 0); await respiro(); chiudi();
  const cap0 = cap.slice(); coloriCapelli([R, G, B], cap, per, N); await respiro();
  const riemp = (pp, sf) => { const z = tela(W, H), q = z.getContext("2d"); q.fillStyle = "#fff"; q.beginPath(); pp.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.closePath(); q.fill(); const a = q.getImageData(0, 0, W, H).data, o = nuovo(); for(let i = 0; i < N; i++) o[i] = a[i * 4 + 3] / 255; return gauss(o, W, H, sf); };
  const faccia = riemp([10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109].map(i => Q[i]), 1);
  // sotto la mandibola è collo: si taglia lungo il mento, orecchie comprese
  const jw = [454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234].map(i => Q[i]), o1 = jw[0], o2 = jw[20], lar = dd * .19;
  const ov = (cx, rx) => Array.from({length:24}, (_, i) => [cx + Math.cos(i / 12 * Math.PI) * rx, oy + dd * .15 + Math.sin(i / 12 * Math.PI) * dd * .33]);
  const sotto = [[o1[0], -9], ...jw.map(p => [p[0], p[1] + 1]), [o2[0], -9]], s0 = riemp(sotto, 1), s1 = riemp(ov(o1[0], lar), 2), s2 = riemp(ov(o2[0], lar), 2), sopra = s0.map((v, i) => Math.max(v, s1[i], s2[i])); // viso e orecchie, senza angoli
  { const gola = riemp([...jw.slice(4, 17).map(p => [p[0], p[1] + 1]), [o2[0] + dd * .22, H + 9], [o1[0] - dd * .22, H + 9]], 2); for(let i = 0; i < N; i++) if(gola[i] > 0) cap[i] = cap[i] * (1 - gola[i]) + Math.min(cap[i], sm(.75, .97, cap0[i])) * gola[i]; } // sotto il mento sta il collo: una zona scura non basta a dire capelli
  const M = nuovo(), Cg = guidato(cap, I, W, H, Math.round(U * .012), 4e-4), Pg = guidato(per, I, W, H, Math.round(U * .012), 4e-4), fine = Math.min(H - 2, Q[152][1] + dd * .62);
  for(let y = 0; y < H; y++){ const giu = 1 - sm(fine - dd * .10, fine, y); for(let x = 0; x < W; x++){ const i = y * W + x; const fr = y < Q[9][1] ? sm(.10, 0, Math.max(o2[0] - x, x - o1[0]) / dd) : 1; M[i] = Math.max(sm(.30, .72, Cg[i]) * sm(.02, .16, Pg[i]), sm(.35, .7, Pg[i]) * sopra[i] * Math.max(fr, sm(.05, .3, cap[i])) * (y < oy ? sm(.75, .97, per[i]) : 1), faccia[i]) * dentro[i] * giu; } } // i capelli lunghi finiscono dietro le spalle (componi)
  { // la foto taglia la testa? allora niente viso: verrebbe un taglio netto. Se la sfiora o ne manca poco, la cima si arrotonda
    let t = 0, tot = 0, x0 = W, x1 = 0, y0 = 0; for(let x = Math.round(o2[0]); x < o1[0]; x++){ tot++; let y = 0; while(y < H - 1 && dentro[y * W + x] < .99) y++; if((y > 1 && y < oy || co * me[1] <= oy * 1.01) && M[Math.min(H - 1, y + 3) * W + x] > .5){ t++; x0 = Math.min(x0, x); x1 = x; y0 += y; } }
    if(t > tot * .62) return {ok:false, perche:"tagliata"};
    if(t > tot * .12){ y0 /= t; const cx = (x0 + x1) / 2, me = Math.max(1, (x1 - x0) / 2); for(let x = 0; x < W; x++){ const u = (x - cx) / me, su = y0 + 2 + dd * .05 * Math.min(1, u * u); for(let y = 0; y < Math.min(oy, su + 4); y++) M[y * W + x] *= sm(su, su + 4, y); } }
  }
  const isole = () => { const s = new Uint8Array(N), st = [Math.round(oy + dd * .3) * W + Math.round(ox)]; s[st[0]] = 1; while(st.length){ const i = st.pop(), x = i % W; for(const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if(j >= 0 && j < N && !s[j] && M[j] > .35){ s[j] = 1; st.push(j); } } const b = gauss(Float32Array.from(s), W, H, 2); for(let i = 0; i < N; i++) if(!s[i]) M[i] *= cl(b[i] * 2.5); };
  isole(); await respiro();
  // colori puliti sul bordo, senza lo sfondo della foto
  const orig = [R, G, B], per1 = (X, S) => { const o = nuovo(); for(let i = 0; i < N; i++) o[i] = X[i] * S[i]; return o; };
  [R, G, B] = orig.map(X => X.slice());
  { const S = nuovo(); for(let i = 0; i < N; i++) S[i] = M[i] > .97 ? 1 : 0; const giri = [3, 7, 16], pes = giri.map(r => gauss(S, W, H, r));
    [R, G, B].forEach((X, c) => { const Y = per1(orig[c], S), s = giri.map(r => gauss(Y, W, H, r)); for(let i = 0; i < N; i++) if(!S[i] && M[i] > 0){ const j = pes[0][i] > .05 ? 0 : pes[1][i] > .03 ? 1 : 2, v = s[j][i] / Math.max(pes[j][i], 1e-4), z = sm(.6, .97, M[i]); X[i] = v * (1 - z) + X[i] * z; } }); }
  await respiro();
  { // capelli contro lo sfondo: quanto è capello e quanto è cielo, punto per punto
    const sc = nuovo(), sb = nuovo(), q0 = nuovo(); for(let i = 0; i < N; i++) q0[i] = cap[i] > .9 ? 1 : 0; const q = gauss(q0, W, H, U * .008); for(let i = 0; i < N; i++){ sc[i] = q[i] > .93 ? 1 : 0; sb[i] = M[i] < .02 && dentro[i] > .99 ? 1 : 0; }
    const rr = U * .028, wc = gauss(sc, W, H, rr), wb = gauss(sb, W, H, rr), F = orig.map(X => gauss(per1(X, sc), W, H, rr)), K = orig.map(X => gauss(per1(X, sb), W, H, rr)), K2 = gauss(per1(orig[0], per1(orig[0], sb)), W, H, rr), O = [R, G, B];
    for(let i = 0; i < N; i++){ if(M[i] <= 0 || faccia[i] > .3 || cap[i] < .15 || wb[i] < .012 || wc[i] < .004) continue; let n = 0, m = 0; const f = [], k = []; for(let j = 0; j < 3; j++){ f[j] = F[j][i] / wc[i]; k[j] = K[j][i] / wb[i]; n += (orig[j][i] - k[j]) * (f[j] - k[j]); m += (f[j] - k[j]) ** 2; }
      if(m < .07) continue; const calmo = 1 - sm(.002, .010, K2[i] / wb[i] - k[0] * k[0]), a = cl(n / m), z = calmo * sm(.012, .12, wb[i]) * sm(.07, .2, m); M[i] *= 1 - z * (1 - sm(.12, .75, a)); for(let j = 0; j < 3; j++){ const u = O[j][i]; O[j][i] = u * (1 - z) + (f[j] * .6 + Math.min(u, f[j] * 1.25) * .4) * z; } }
  }
  isole(); await respiro();
  // via la luce della foto: si pareggiano luminosità e tinta larghe della pelle
  const pel = nuovo(); let mL = 0, mW = 0; const cp = [0, 0, 0];
  for(let i = 0; i < N; i++){ I[i] = .3 * R[i] + .59 * G[i] + .11 * B[i]; pel[i] = Math.max(faccia[i], sm(.35, .8, per[i]) * sopra[i]) * (1 - sm(.15, .75, cap[i])); const w = faccia[i] * pel[i]; mL += I[i] * w; mW += w; cp[0] += R[i] * w; cp[1] += G[i] * w; cp[2] += B[i] * w; }
  if(mW < 50) return {ok:false, perche:"viso"}; mL /= mW; const pelle = cp.map(v => v / mW), vuoi = mL + (.50 + .32 * (cl(mL, .15, .75) - .45) - mL) * .62, gl = vuoi / mL; // esposizione comune a tutte le foto, la carnagione resta la sua
  { const gr = U * .055, sW = gauss(pel, W, H, gr), l = [R, G, B].map(X => gauss(per1(X, pel), W, H, gr)), mp = .3 * pelle[0] + .59 * pelle[1] + .11 * pelle[2], O = [R, G, B];
    for(let i = 0; i < N; i++){ const w = Math.max(sW[i], 1e-3), a = l.map(x => x[i] / w), y = .3 * a[0] + .59 * a[1] + .11 * a[2], z = pel[i] * cl(sW[i] * 2.2), gu = cl(cl(Math.pow(vuoi / Math.max(y, .06), .8), .4, 3.2) * z + cl(gl, .7, 1.5) * (1 - z), .4, 3.2);
      for(let j = 0; j < 3; j++) O[j][i] *= gu * (1 + z * (cl(Math.pow((pelle[j] / mp) / Math.max(a[j] / Math.max(y, .02), .1), .75), .5, 2) - 1)); } }
  const det = nuovo(); for(let i = 0; i < N; i++) det[i] = .3 * R[i] + .59 * G[i] + .11 * B[i]; const g1 = gauss(det, W, H, 1), g2 = gauss(det, W, H, 3);
  [R, G, B] = await pennello([R, G, B], M, W, H, ST.r, ST.q); [R, G, B] = await pennello([R, G, B], M, W, H, ST.r - 2, ST.q);
  // volume: maglia del viso, e per i capelli la forma della sagoma
  const nx = nuovo(), ny = nuovo(), nz = nuovo(), pn = nuovo(), adj = new Map();
  for(const {start:a, end:b} of FaceLandmarker.FACE_LANDMARKS_TESSELATION) for(const [x, y] of [[a, b], [b, a]]){ if(!adj.has(x)) adj.set(x, new Set()); adj.get(x).add(y); }
  const tri = []; for(const [a, s] of adj) for(const b of s) if(b > a) for(const e of adj.get(b)) if(e > b && s.has(e)) tri.push([a, b, e]);
  const vn = Q.map(() => [0, 0, 0]);
  for(const t of tri){ const [a, b, e] = t.map(i => Q[i]), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [e[0] - a[0], e[1] - a[1], e[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if(n[2] > 0) n = n.map(x => -x); t.forEach(i => n.forEach((x, j) => { vn[i][j] += x; })); }
  vn.forEach(n => { const l = Math.hypot(...n) || 1; n[0] /= l; n[1] /= l; n[2] /= -l; });
  for(const t of tri){ const [a, b, e] = t.map(i => Q[i]), [p, q, s] = t.map(i => vn[i]), dn = (b[1] - e[1]) * (a[0] - e[0]) + (e[0] - b[0]) * (a[1] - e[1]); if(Math.abs(dn) < 1e-6) continue;
    for(let y = Math.max(0, Math.floor(Math.min(a[1], b[1], e[1]))); y <= Math.min(H - 1, Math.max(a[1], b[1], e[1])); y++) for(let x = Math.max(0, Math.floor(Math.min(a[0], b[0], e[0]))); x <= Math.min(W - 1, Math.max(a[0], b[0], e[0])); x++){
      const u = ((b[1] - e[1]) * (x - e[0]) + (e[0] - b[0]) * (y - e[1])) / dn, v = ((e[1] - a[1]) * (x - e[0]) + (a[0] - e[0]) * (y - e[1])) / dn, w = 1 - u - v; if(u < -.001 || v < -.001 || w < -.001) continue;
      const i = y * W + x; nx[i] = p[0] * u + q[0] * v + s[0] * w; ny[i] = p[1] * u + q[1] * v + s[1] * w; nz[i] = p[2] * u + q[2] * v + s[2] * w; pn[i] = 1; } }
  await respiro();
  const bm = gauss(M, W, H, U * .022), bg = gauss(M, W, H, U * .05), asX = Math.abs(o1[0] - o2[0]) / 2 * 1.12, cy = oy - dd * .12, asY = dd * 1.45, rp = U * .03, pf = gauss(pn, W, H, rp), mN = [nx, ny, nz].map(a => gauss(a, W, H, rp));
  for(let y = 1; y < H - 1; y++) for(let x = 1; x < W - 1; x++){ const i = y * W + x; let a = cl((x - ox) / asX, -1, 1) * .9, b = cl((y - cy) / asY, -1, 1) * .85;
    const gx = (bg[i - 1] - bg[i + 1]) * U * .10 + (bm[i - 1] - bm[i + 1]) * U * .03, gy = (bg[i - W] - bg[i + W]) * U * .10 + (bm[i - W] - bm[i + W]) * U * .03; a = a * .6 + gx * .7; b = b * .6 + gy * .7;
    const e = Math.sqrt(Math.max(.04, 1 - Math.min(.96, a * a + b * b))), f = sm(.25, .98, pf[i]), pw = Math.max(pf[i], 1e-3), d1 = pn[i] * sm(.8, 1, pf[i]), mz = (j, A) => (mN[j][i] / pw) * (1 - d1) + A[i] * d1;
    nx[i] = mz(0, nx) * f + a * (1 - f); ny[i] = mz(1, ny) * f + b * (1 - f); nz[i] = mz(2, nz) * f + e * (1 - f); }
  const sN = [nx, ny, nz].map(a => gauss(a, W, H, 2)), lu = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, K = lu([-.72, -.62, .62]), RC = lu([.93, -.16, -.12]), RB = lu([-.86, -.30, -.30]);
  const col = g.createImageData(W, H), rim = g.createImageData(W, H);
  for(let i = 0; i < N; i++){ if(M[i] <= 0) continue; let a = sN[0][i], b = sN[1][i], e = sN[2][i]; const l = Math.hypot(a, b, e) || 1; a /= l; b /= l; e /= l;
    const kd = Math.max(0, a * K[0] + b * K[1] + e * K[2]), cq = sm(.35, .7, cap[i]) * (1 - faccia[i]), rc = Math.pow(Math.max(0, a * RC[0] + b * RC[1] + e * RC[2]), 1.5 + 2.5 * cq) * (1 - .35 * cq), rb = Math.pow(Math.max(0, a * RB[0] + b * RB[1] + e * RB[2]), 2.6);
    const gs = kd * ST.g, gf = Math.floor(gs), luc = .13 + .05 * (1 - b) + (kd * (1 - ST.gm) + (gf + sm(.5 - ST.gs, .5 + ST.gs, gs - gf)) / ST.g * ST.gm) * 1.12 * (1 - .12 * cq) + .20 * cq; // luce a gradini morbidi, come in un disegno
    const V = [R[i], G[i], B[i]], Y = .3 * V[0] + .59 * V[1] + .11 * V[2], yy = Y * ST.p, yf = Math.floor(yy), Y2 = Y * (1 - ST.pm) + (yf + sm(.5 - ST.ps, .5 + ST.ps, yy - yf)) / ST.p * ST.pm, f = Y2 / Math.max(Y, .004), h = sm(.35, .7, cap[i]), tr = cl(1 - ST.t * Math.max(0, g2[i] - g1[i] - .006) * (1 - .45 * h));
    for(let j = 0; j < 3; j++){ const li = Math.pow(Math.max(0, Y2 + (V[j] * f - Y2) * 1.2) * tr, 2.2); let q = li * luc * 1.25 * (j === 0 ? 1.02 : j === 2 ? .95 : 1) + (li * .8 + .03) * rb * 1.5; if(j !== 1) q *= 1 + (j ? -.16 : .13) * pel[i] * (1 - sm(.15, .95, luc)); q /= 1 + q * .28; col.data[i * 4 + j] = Math.pow(cl(q), 1 / 2.2) * 255; }
    const lY = Math.pow(Y2 * tr, 2.2), rv = Math.sqrt(cl((lY * .75 + .045) * rc * 2.4)) * 255; rim.data[i * 4] = rim.data[i * 4 + 1] = rim.data[i * 4 + 2] = rv; col.data[i * 4 + 3] = rim.data[i * 4 + 3] = M[i] * 255; }
  let cima = H; for(let y = 0; y < H && cima === H; y++){ let n = 0; for(let x = 0; x < W; x++) if(M[y * W + x] > .5) n++; if(n > 4) cima = y; }
  const foglio = x => { const t = tela(W, H); t.getContext("2d").putImageData(x, 0, 0); return t; };
  return {ok:true, mx:Q[152][0], col:foglio(col), rim:foglio(rim), W, H, dd, ox, oy, cima, pelle:pelle.map(v => cl(v * gl))};
}

/* ---------- collo, ombre e testa in un foglio solo ---------- */
async function componi(T, collo){
  const z = ZONA, W = z.w * z.k, H = z.h * z.k, N = W * H; let k = GEO.viso * z.k / T.dd; const my = (GEO.mento - z.y) * z.k, spazio = my - 6 * z.k;
  k = Math.min(k, spazio / (T.oy + T.dd - T.cima)); // capigliature alte: la testa si stringe quel tanto che basta a stare nello schermo
  const X = (GEO.cx - z.x) * z.k - (T.ox * .5 + T.mx * .5) * k, Y = my - (T.oy + T.dd) * k, dai = (im, f) => { const t = tela(W, H), g = t.getContext("2d", {willReadFrequently:true}); g.imageSmoothingQuality = "high"; f ? g.drawImage(im, X, Y, T.W * k, T.H * k) : g.drawImage(im, 0, 0); return g.getImageData(0, 0, W, H).data; };
  const c = dai(T.col, 1), r = dai(T.rim, 1), t4 = tela(W * 4, H), g4 = t4.getContext("2d", {willReadFrequently:true}); g4.drawImage(collo, 0, 0, W * 4, H); const p = g4.getImageData(0, 0, W * 4, H).data, q = (i, n) => p[((i / W | 0) * W * 4 + i % W + n * W) * 4] / 255;
  const a = new Float32Array(N), s = new Float32Array(N), giu = Math.round(H * .02); for(let i = 0; i < N; i++) a[i] = c[i * 4 + 3] / 255; for(let i = giu * W; i < N; i++) s[i] = a[i - giu * W]; const om = gauss(s, W, H, H * .010);
  const u = tela(W * 3, H), gu = u.getContext("2d"), o = gu.createImageData(W * 3, H), pl = T.pelle.map((v, j) => Math.pow(v * [1, .88, .78][j], 2.2)), metti = (i, n, v) => { const j = ((i / W | 0) * W * 3 + i % W + n * W) * 4; for(let e = 0; e < 3; e++) o.data[j + e] = Array.isArray(v) ? v[e] * 255 : v * 255; o.data[j + 3] = 255; };
  // il collo: largo quanto il colletto, tondo sotto, con la luce del viso
  const nudo = i => { const x = (i % W + .5) / z.k + z.x - GEO.cx, y = (i / W | 0) / z.k + z.y - COLLO.cy, t = cl((y + 34) / 34), l = COLLO.su + (COLLO.base - COLLO.su) * t * t * t, u = x / l, fondo = COLLO.giu * Math.sqrt(Math.max(0, 1 - u * u * .96)); if(y < -46 || Math.abs(u) > 1.05 || y > fondo + 1) return [0, 0, 0];
    const cu = cl(u, -.98, .98), e = Math.sqrt(1 - cu * cu), kd = Math.max(0, cu * -.74 + e * .66), tendine = Math.exp(-Math.pow((Math.abs(cu) - .62 + t * .30) / .10, 2)) * .10, col = 1 - .5 * sm(5, 0, fondo - y);
    return [cl((1 - Math.abs(u)) * l * z.k + .5) * cl((fondo - y) * z.k + .5), (.12 + kd * .98 + tendine * (cu < 0 ? 1 : .5) - Math.exp(-Math.pow(cu / .10, 2)) * .05 * t) * col, Math.pow(Math.max(0, cu * .93 - e * .12), 2.2) * .6 * col]; };
  for(let i = 0; i < N; i++){ const [ac, luce, ri] = nudo(i), b = a[i] * (1 - q(i, 3)), ombra = om[i]; // sotto: ombra della testa sulla tuta, poi il collo, poi la testa
    const as = ombra * .6 * q(i, 3) * (1 - ac), sotto = ac + as, fuori = b + sotto * (1 - b), tk = 1 - .62 * ombra;
    const nk = pl.map(v => { let e = v * luce * 1.25 * tk; e /= 1 + e * .28; return Math.pow(cl(e), 1 / 2.2); }), rk = Math.sqrt(cl(ri * 1.6 * (pl[1] * .75 + .045) * 1.6));
    metti(i, 0, nk.map((v, j) => fuori > .002 ? (c[i * 4 + j] / 255 * b + v * ac * (1 - b)) / fuori : 0)); metti(i, 1, fuori); metti(i, 2, fuori > .002 ? (r[i * 4] / 255 * b + rk * ac * (1 - b)) / fuori : 0); }
  // fuori dalla sagoma si allarga il colore del bordo: il jpeg non lascia aloni
  { const f0 = new Float32Array(N); for(let i = 0; i < N; i++) f0[i] = o.data[((i / W | 0) * W * 3 + i % W + W) * 4] > 60 ? 1 : 0; const w = gauss(f0, W, H, 5); for(let e = 0; e < 3; e++){ const x = new Float32Array(N); for(let i = 0; i < N; i++) x[i] = o.data[((i / W | 0) * W * 3 + i % W) * 4 + e] * f0[i]; const y = gauss(x, W, H, 5); for(let i = 0; i < N; i++) if(!f0[i]) o.data[((i / W | 0) * W * 3 + i % W) * 4 + e] = w[i] > .002 ? y[i] / w[i] : 0; } }
  gu.putImageData(o, 0, 0); const jpeg = async q => FUORI ? new FileReaderSync().readAsDataURL(await u.convertToBlob({type:"image/jpeg", quality:q})) : u.toDataURL("image/jpeg", q);
  let qu = .84, v = await jpeg(qu); while(v.length > 95000 && qu > .5) v = await jpeg(qu -= .08); return v;
}
/* dove sta il viso: occhi e mento, da 0 a 1 sulla foto; null se non c'è. Un viso lontano si cerca anche a pezzi, ingranditi */
export async function trova(src, roba){
  const im = await immagine(src), w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, {f, base, posa} = attrezzi(roba);
  const FL = await FaceLandmarker.createFromOptions(f, {baseOptions:base(FACCIA), runningMode:"IMAGE", numFaces:1}).finally(posa);
  try{ for(const [z, ox, oy] of [[1, 0, 0], [.55, .225, .225], [.6, 0, 0], [.6, .4, 0], [.6, 0, .4], [.6, .4, .4]]){ const l = Math.min(1, 900 / Math.max(w * z, h * z)), c = tela(Math.round(w * z * l), Math.round(h * z * l)); c.getContext("2d").drawImage(im, w * ox, h * oy, w * z, h * z, 0, 0, c.width, c.height);
    const L = FL.detect(c).faceLandmarks[0]; if(L){ const m = k => [33, 133, 362, 263].reduce((s, i) => s + L[i][k], 0) / 4, X = x => ox + x * z, Y = y => oy + y * z; return {ex:X(m("x")), ey:Y(m("y")), mx:X(L[152].x), my:Y(L[152].y)}; } } return null; } finally{ FL.close(); }
}
/* dalla foto (indirizzo data:) al foglio per la TV. {ok, img} oppure {ok:false, perche: viso | fronte | lontano | tagliata} */
export async function volto(src, roba){
  const im = await immagine(src); const {collo} = await prepara(roba);
  try{ const T = await testa(im); if(!T.ok) return T; return {ok:true, img:await componi(T, collo)}; } finally{ chiudi(); }
}
