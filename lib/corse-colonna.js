/* GP DI·VANO: le righe della colonna dei tempi, disegnate in UNA tela (Samu, 26/12: con 4 persone e 8 bot metà degli scatti cadeva subito dopo un sorpasso).
   Prima ogni riga era fatta di una decina di pezzi di pagina, su livelli propri: a ogni sorpasso, distacco o lampo il browser rifaceva stile, posizioni e immagini, e con 12 auto succede di continuo. Aspetto e movimenti sono gli stessi.
   Ogni riga è un disegno pronto, rifatto solo quando cambia quello che c'è scritto; nei fotogrammi in cui qualcosa si muove si copiano i disegni pronti. A colonna ferma non si fa niente.
   metti(id, d): d = {i posto, n numero, nome, c colore, foto, fin, x tempo, cl classe del tempo, pv giro veloce}. passo(max): un fotogramma, con al massimo max righe rifatte; torna quante ne ha rifatte.
   Misure in rem come nel resto della pagina. Usa le variabili di tv.html. Solo sintassi vecchia (browser delle TV). */
window.COLONNA = (function(){
  var LW = 8.7, FAM = '"Saira Semi Condensed",Fredoka,"Trebuchet MS",sans-serif', SCIVOLA = 450, R = {}, O = [], tela = null, x = null, k = 0, pa = 0, tot = 0, sporca = false, tutta = true, METRI = {}, spazz = null, motivo = null, motK = 0, FOTO = {};
  function px(r){ return r * k; }
  /* le stesse curve dei movimenti CSS: cubic-bezier(x1, y1, x2, y2) */
  function curva(x1, y1, x2, y2, t){ if(t <= 0) return 0; if(t >= 1) return 1; var a = 0, b = 1, m, i, u; for(i = 0; i < 14; i++){ m = (a + b) / 2; u = 1 - m; if(3 * u * u * m * x1 + 3 * u * m * m * x2 + m * m * m < t) a = m; else b = m; } u = 1 - m; return 3 * u * u * m * y1 + 3 * u * m * m * y2 + m * m * m; }
  function prepara(){
    var box = document.getElementById("rows"), q = fondo.width / 100, w, h;
    if(!tela){ tela = document.createElement("canvas"); tela.style.cssText = "position:absolute;left:0;top:0"; x = tela.getContext("2d"); box.appendChild(tela);
      spazz = new Image(); spazz.onload = tutteDaRifare; spazz.src = "lib/colonna/spazzolato.webp"; if(document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", function(){ METRI = {}; tutteDaRifare(); }); }
    if(q !== k){ k = q; tutteDaRifare(); } w = Math.round(px(LW)); h = Math.ceil(px(tot));
    if(tela.width !== w || tela.height !== h){ tela.width = w; tela.height = h; tela.style.width = w / k + "rem"; tela.style.height = h / k + "rem"; sporca = tutta = true; }
  }
  function tutteDaRifare(){ for(var i = 0; i < O.length; i++) O[i].rifa = true; sporca = tutta = true; }
  /* dove sta la base delle lettere in una riga alta lh: come fa il browser con line-height */
  function base(c, lh, corpo){ var f = c.font, m = METRI[f]; if(!m){ var t = c.measureText("0"); m = METRI[f] = t.fontBoundingBoxAscent ? [t.fontBoundingBoxAscent, t.fontBoundingBoxDescent] : [px(corpo) * 1.135, px(corpo) * .439]; } return (px(lh) - m[0] - m[1]) / 2 + m[0]; }
  function sfuma(c, y0, h, S){ var g = c.createLinearGradient(0, y0, 0, y0 + h), i; for(i = 0; i < S.length; i += 2) g.addColorStop(Math.max(0, Math.min(1, S[i])), S[i + 1]); return g; }
  function r(v){ return px(v) / px(pa); } // rem -> frazione dell'altezza della riga
  function testo(c, t, sx, y, col, ombra){ if(ombra){ c.fillStyle = "rgba(3,4,10,.8)"; c.fillText(t, sx, y + px(.06)); } c.fillStyle = col; c.fillText(t, sx, y); }
  function scacchi(c, w, h){ var l = px(pa * .065), q = px(pa * .12), a, b; c.beginPath(); c.moveTo(q, 0); c.arcTo(w, 0, w, h, q); c.arcTo(w, h, 0, h, q); c.arcTo(0, h, 0, 0, q); c.arcTo(0, 0, w, 0, q); c.clip(); c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#14163f"; for(a = 0; a * l < w; a++) for(b = 0; b * l < h; b++) if((a + b) % 2) c.fillRect(a * l, b * l, Math.min(l, w - a * l), Math.min(l, h - b * l)); }
  function disegna(e){
    var d = e.d, w = Math.round(px(LW)), h = Math.ceil(px(pa)), H = px(pa), c, f, y, L = px(2.15); e.rifa = false; e.tocca = true;
    if(!e.t){ e.t = document.createElement("canvas"); e.c = e.t.getContext("2d"); } if(e.t.width !== w || e.t.height !== h){ e.t.width = w; e.t.height = h; } c = e.c; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, w, h); c.textAlign = "left"; c.textBaseline = "alphabetic";
    // fondo in acciaio scuro; viola per chi ha il giro veloce; filo d'oro per chi è in testa
    c.fillStyle = d.pv ? sfuma(c, 0, H, [r(.06), "#e2c9ff", r(.12), "#a263fa", .45, "#7d33e6", .52, "#5718b4", .95, "#6a26c8", .97, "#1c0540"]) : sfuma(c, 0, H, [r(.05), "rgba(226,234,255,.5)", r(.1), "rgba(160,174,214,.34)", .45, "rgba(112,126,168,.18)", .52, "rgba(6,8,16,.42)", .94, "rgba(60,70,104,.16)", .97, "rgba(0,0,0,.75)"]); c.fillRect(0, 0, w, H);
    if(!d.i && !d.pv){ c.fillStyle = sfuma(c, 0, H, [r(.06), "rgba(255,238,190,.75)", r(.12), "rgba(255,196,84,.42)", .45, "rgba(214,140,30,.3)", .52, "rgba(120,70,6,.42)", .95, "rgba(150,92,14,.3)", .97, "rgba(0,0,0,.7)"]); c.fillRect(0, 0, w, H); }
    // il posto, sul colore dell'auto
    var q = (LUCIDE[d.c].match(/#[0-9a-f]{3,8}|rgba?\([^)]*\)/gi) || [COL[d.c]]); c.fillStyle = q.length === 4 ? sfuma(c, 0, H, [0, q[0], .34, q[1], .78, q[2], 1, q[3]]) : q[0]; c.fillRect(0, 0, L, H);
    c.fillStyle = sfuma(c, px(.07), H - px(.14), [0, "rgba(255,255,255,.26)", .47, "rgba(255,255,255,.05)", .51, "rgba(0,0,0,.14)", .8, "rgba(0,0,0,0)", 1, "rgba(255,255,255,.14)"]); c.fillRect(0, 0, L, H);
    if(spazz && spazz.naturalWidth){ if(!motivo || motK !== k){ motK = k; motivo = document.createElement("canvas"); motivo.width = Math.round(px(8)); motivo.height = Math.round(px(3.2)); motivo.getContext("2d").drawImage(spazz, 0, 0, motivo.width, motivo.height); } c.save(); c.beginPath(); c.rect(0, 0, L, H); c.clip(); for(y = px(.07) - (px(.07) > 0 ? motivo.height : 0); y < H; y += motivo.height) c.drawImage(motivo, 0, y); c.restore(); }
    var a = Math.max(1, Math.floor(px(.07))), b = Math.max(1, Math.floor(px(.1))); c.fillStyle = "rgba(255,255,255,.6)"; c.fillRect(0, 0, L, a); c.fillStyle = "rgba(0,0,0,.55)"; c.fillRect(0, H - a, L, a); c.fillStyle = "rgba(226,232,248,.75)"; c.fillRect(L - b, a, b, H - 2 * a);
    f = d.foto && foto(d.foto); if(f){ var s = px(1.75), cx = px(.2) + s / 2, cy = H - px(.13) - s / 2; c.fillStyle = "#070a22"; c.beginPath(); c.arc(cx, cy, s / 2 + px(.1), 0, 7); c.fill(); c.save(); c.beginPath(); c.arc(cx, cy, s / 2, 0, 7); c.clip(); var z = Math.max(s / f.naturalWidth, s / f.naturalHeight); c.drawImage(f, cx - f.naturalWidth * z / 2, cy - f.naturalHeight * z / 2, f.naturalWidth * z, f.naturalHeight * z); c.restore(); }
    var cn = d.foto ? 1.2 : 1.55; c.font = "700 " + px(cn).toFixed(2) + "px " + FAM; c.textAlign = "center"; c.fillStyle = SCRITTE[d.c]; c.fillText(d.n, L / 2, base(c, d.foto ? pa - 1.95 : pa, cn)); c.textAlign = "left";
    // nome piccolo sopra, tempo grande sotto
    var X = px(2.5), fu = pa * .3; fu = Math.min(fu, fu * (d.fin ? 4.2 : 5.9) / larghezza(d.nome, fu)); c.font = "600 " + px(fu).toFixed(2) + "px " + FAM; testo(c, d.nome, X, Math.floor(px(fu * .05) + base(c, fu * 1.3, fu)), "#e6eaf5", true);
    if(d.x){ var te = d.cl === "te", fe = te ? pa * .4 : d.cl === "lungo" ? Math.min(1.6, pa * .48) : Math.min(1.95, pa * .58), lh = te ? fe * 1.45 : pa * .605; c.font = "700 " + px(fe).toFixed(2) + "px " + FAM; y = H - px(fe * .02) - px(lh) + base(c, lh, fe);
      if(te){ for(var i = 0, u = X; i < d.x.length; i++){ testo(c, d.x.charAt(i), u, y, "#ffcb6b", true); u = X + c.measureText(d.x.slice(0, i + 1)).width + px(fe * .03) * (i + 1); } } else testo(c, d.x, X, y, "#fff", true); }
  }
  function foto(u){ var f = FOTO[u]; if(!f){ if(Object.keys(FOTO).length > 30) FOTO = {}; f = FOTO[u] = new Image(); f.onload = function(){ f.ok = true; tutteDaRifare(); }; f.src = u; } return f.ok ? f : null; }
  var TINTE = {vel:["#a96bff", 1300], sale:["#14d494", 800], arrivo:["#ffa41b", 1300]};
  /* si ritoccano solo le strisce di colonna dove qualcosa si muove: di solito due righe su dodici */
  function stendi(ora){
    var i, e, y, u, v, F = tutta ? [[0, tela.height]] : [], vivo = false, H = px(pa);
    for(i = 0; i < O.length; i++){ e = O[i]; if(!e.t) continue; y = e.a; if(e.t0){ u = (ora - e.t0) / SCIVOLA; if(u >= 1) e.t0 = 0; else y = e.da + (e.a - e.da) * curva(.3, .8, .3, 1, u); }
      if(e.d.fin && !e.ba) e.ba = ora; e.y = y; v = e.t0 ? px(y) : Math.round(px(y)); u = e.t0 || e.l || (e.ba && ora - e.ba < 2400);
      if(u || e.tocca || e.riga !== v){ F.push([Math.floor(Math.min(v, e.riga)), Math.ceil(Math.max(v, e.riga) + H)]); } e.tocca = !!u; e.riga = v; if(u) vivo = true; }
    tutta = false; F.sort(function(a, b){ return a[0] - b[0]; }); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
    for(i = 0; i < F.length; i++){ u = F[i][0]; v = F[i][1]; while(i + 1 < F.length && F[i + 1][0] <= v) v = Math.max(v, F[++i][1]); striscia(u, v, ora); } return vivo;
  }
  function striscia(A, B, ora){
    var i, e, y, u, v, bw, bh, w = tela.width, H = px(pa);
    x.save(); x.beginPath(); x.rect(0, A, w, B - A); x.clip(); x.clearRect(0, A, w, B - A);
    for(i = 0; i < O.length; i++){ e = O[i]; y = e.riga; if(!e.t || y >= B || y + H <= A) continue; x.drawImage(e.t, 0, y);
      if(e.ba){ u = (ora - e.ba) / 300; bw = px(pa * .42); bh = px(pa * .26); x.save(); x.translate(w - px(.25) - bw, y + px(pa * .1) + bh / 2); // la bandiera sventola e resta lì
        if(u < 8){ v = u % 2; v = curva(.42, 0, .58, 1, v > 1 ? 2 - v : v); x.transform(1 - .12 * v, Math.tan((v * 18 - 9) * Math.PI / 180), 0, 1, 0, 0); } x.translate(0, -bh / 2); scacchi(x, bw, bh); x.restore(); }
      if(e.l){ u = (ora - e.l0) / e.l[1]; if(u >= 1) e.l = null; else { x.globalAlpha = .75 * (1 - curva(0, 0, .58, 1, u)); x.fillStyle = e.l[0]; x.fillRect(0, y, w, H); x.globalAlpha = 1; } } }
    x.restore();
  }
  return {
    misura:function(p, n){ if(pa !== p){ pa = p; tutteDaRifare(); } tot = p * n; },
    metti:function(id, d){ var e = R[id], a = d.i * pa, f, q; if(!e){ e = R[id] = {id:id, d:d, da:a, a:a, y:a, t0:0, riga:a * k, rifa:true, tocca:true, l:null, l0:0, ba:0, t:null, c:null}; O.push(e); return; }
      if(e.a !== a){ e.da = e.y; e.a = a; e.t0 = performance.now(); sporca = true; } q = e.d; for(f in d) if(q[f] !== d[f]) e.rifa = true; if(!d.fin) e.ba = 0; e.d = d; },
    tieni:function(vive){ for(var i = O.length - 1; i >= 0; i--) if(!vive[O[i].id]){ delete R[O[i].id]; O.splice(i, 1); sporca = tutta = true; } },
    lampo:function(id, n){ var e = R[id]; if(!e) return; e.l = TINTE[n]; e.l0 = performance.now(); sporca = true; },
    passo:function(max){ var n = 0, i; if(!O.length) return 0; if(max > 9 || k !== fondo.width / 100 || !tela || tela.height !== Math.ceil(px(tot))) prepara();
      for(i = 0; i < O.length && n < max; i++) if(O[i].rifa){ disegna(O[i]); n++; } if(n || sporca) sporca = stendi(performance.now()); return n; },
    svuota:function(){ R = {}; O = []; sporca = false; tutta = true; if(x) x.clearRect(0, 0, tela.width, tela.height); }
  };
})();
