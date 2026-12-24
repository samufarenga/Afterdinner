/* GP DI·VANO: la premiazione del campionato (Samu, 23-24/12). I primi tre in 3D, coppa in mano al campione, attesa e voce del telecronista, orchestra sotto.
   Regola: la TV non calcola nessun 3D. Sono immagini già pronte (lib/premiazione/<posa><inquadratura>-<colore>.webp), si muovono solo transform e opacity.
   Pose: cc casco in testa e coppa a due mani, cf casco sotto il braccio e coppa in una mano (chi ha mandato il viso), bc braccia conserte, bt casco sotto il braccio. Niente cifra = primo piano, 1 2 3 = posto sul podio.
   I tempi T sono battiti dell'orchestra (lib/premiazione/titani.mp3): la musica scende già da sola sotto la voce, si apre sui nomi e chiude col colpo. Se si cambia un tempo va rimontata.
   Usa le variabili di tv.html. Solo sintassi vecchia. */
window.PREMIO = (function(){
  var V = "?v=2", D = "lib/premiazione/", N = 0, corre = false, imm = {}, brano = null, bufM = null, chiesto = false, sorg = null, volM = null, tim = [], VOLP = .75;
  var T = {v3:4.9, n3:8.429, v2:13.2, n2:16.858, co:20, v1:26, n1:30.906, tu:36.525, colpo:42.145, fine:47.7}, INIZIO = [0, 15.4, 8.9, 0]; // con meno di tre in classifica si parte più avanti
  /* ritagli e testa, in pixel di uno schermo 1920x1080: [sinistra, alto, destra, basso]; testa: [centro del mento, altezza del mento, scala] rispetto alla ZONA di corse-piloti.js */
  var R = {cc:[1107.6,19.9,1457.3,855.5], cf:[841.5,285.3,1603.8,1004.5], bc:[1110,403.3,1451.9,992.1], bt:[1057,588.8,1601.2,992.1], cc1:[852,0,1062,838], cf1:[698,144,1142,840], bc2:[462,346,668,948], bt2:[422,458,736,948], bc3:[1254,386,1460,988], bt3:[1216,498,1548,988]},
      TE = {"":[1286,595,1.1416], 1:[960,345.8,.68], 2:[555.4,455.2,.68], 3:[1364.6,495.7,.68]},
      /* primi piani (Samu, 24/12: piloti più grandi): [ingrandimento, x e y del ritaglio che restano fermi, dove finiscono sullo schermo]. Si vede dalla cintura in su, la testa sotto il logo */
      ZM = {bc:[1.6,1286,403,1330,142], bt:[1.6,1286,403,1330,142], cf:[1.33,1286,283,1395,124], cc:[1.16,1286,19,1330,112]}, POSTI = ["Campione del mondo", "Secondo posto", "Terzo posto"];
  function re(v){ return (v / 19.2).toFixed(3) + "rem"; }

  var s = document.createElement("style"); s.textContent = [
  "#cam .pr,#cam .pr .sc,#cam .pr .f{position:absolute;left:0;top:0;width:100%;height:100%;margin:0}#cam .pr{overflow:hidden;background:#040408}#cam .pr .logo{position:absolute;left:0;top:0;width:100%;z-index:2;padding-top:1.1rem;font-size:1.6rem}#cam .pr img{position:absolute;display:block}#cam .pr img.f{object-fit:fill}",
  "#cam .pr .sc{opacity:0;visibility:hidden}#cam .pr .sc.pre{visibility:visible;opacity:.004}#cam .pr .sc.on{visibility:visible;opacity:1;transition:opacity .4s linear}#cam .pr .sc.via{visibility:visible;opacity:0;transition:opacity .3s linear}",
  "#stage #cam .pr canvas{position:absolute;left:auto;top:auto;width:auto;height:auto}#cam .pr .zo{transform-origin:67% 45%}#cam .pr .on .zo{animation:prvicino 3.2s cubic-bezier(.3,.3,.45,1) both}#cam .pr .c0.on .zo{animation-duration:4.6s}#cam .pr .on .zo:not(.cp){will-change:transform}#cam .pr .sc:not(.luce) .pil canvas:not(.om){visibility:hidden}#cam .pr .cp.zo{transform-origin:50% 50%}#cam .pr .on .cp.zo{animation:prcoppa 6.4s linear both}.povera #cam .pr .on .zo{animation:none}",
  /* la sagoma si avvicina e si ferma quando si accende: accensione e scivolata insieme pesavano sulla TV di Samu (24/12) */
  "@keyframes prvicino{from{transform:scale(1)}to{transform:scale(1.075)}}@keyframes prcoppa{from{transform:scale(.86)}to{transform:scale(1.02)}}",
  "#cam .pr .acc,#cam .pr .te>*{opacity:0}#cam .pr .luce .acc{opacity:1;transition:opacity .28s ease-out}#cam .pr .om{opacity:1}#cam .pr .luce .om{opacity:0;transition:opacity .3s ease-out}",
  "#cam .pr .gn{position:absolute;left:3rem;top:13rem;height:27rem;font:900 27rem/27rem GrigliaNome,Arial Black,sans-serif;white-space:nowrap;text-transform:uppercase;background:linear-gradient(90deg,rgba(255,255,255,.1) 31.7rem,rgba(255,255,255,0) 48.5rem);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}",
  "#cam .pr .te{position:absolute;left:6rem;bottom:11rem;width:36rem;text-align:left;white-space:nowrap}#cam .pr .luce .te>*{opacity:1;transition:opacity .3s .12s ease-out}#cam .pr .te .pu{position:static;display:block;color:#fff;margin-top:.5rem;font-weight:600;font-size:3rem;line-height:3.6rem}#cam .pr .luce .te .pu{transition-delay:.7s}#cam .pr .cu{display:block;font:400 5rem/5.4rem GrigliaCorsivo,Georgia,serif;margin-left:.2rem}#cam .pr .c0 .cu,#cam .pr .c0 .te .pu{color:#ffcf7a}",
  "#cam .pr .te .nm{position:relative;display:inline-block;overflow:hidden;font:900 8.6rem/1.1 GrigliaNome,Arial Black,sans-serif;text-transform:uppercase;vertical-align:top}#cam .pr .luce .te .nm{transition:none}#cam .pr .nm b{display:block;overflow:hidden;font-weight:900;transform:translateX(-101%)}#cam .pr .nm i{display:block;font-style:normal;transform:translateX(101%)}#cam .pr .nm b+b{position:absolute;left:0;top:0;width:100%;color:#fff}#cam .pr .luce .nm b,#cam .pr .luce .nm i{transform:none;transition:transform .5s .05s cubic-bezier(.2,.8,.3,1)}#cam .pr .luce .nm b+b,#cam .pr .luce .nm b+b i{transition-delay:.38s}",
  "#cam .pr .tt{transform:scale(.89);transform-origin:50% 100%}#cam .pr .gr{opacity:0}#cam .pr .tre .gr{opacity:1;transition:opacity .35s ease-out}#cam .pr .ta{position:absolute;width:18rem;margin-left:-9rem;text-align:center;white-space:nowrap;opacity:0}#cam .pr .tre .ta{opacity:1;transition:opacity .4s .7s ease-out}#cam .pr .ta b{display:block;font:900 2.4rem/2.6rem GrigliaNome,Arial Black,sans-serif;text-transform:uppercase}#cam .pr .ta em{display:block;font-style:normal;font-weight:700;font-size:1.75rem;line-height:2.1rem;color:#ffcf7a}",
  "#cam .pr .co{position:absolute;bottom:2.2rem;width:17.6rem;opacity:0}#cam .pr .co.sx{left:1.6rem;transform:translateX(-2rem)}#cam .pr .co.dx1{right:1.6rem;transform:translateX(2rem)}#cam .pr .resto .co{opacity:1;transform:none;transition:opacity .4s ease-out,transform .4s ease-out}#cam .pr .co .cr{height:2.7rem;margin-top:.4rem}#cam .pr .co .cr>*{line-height:2.7rem}#cam .pr .co .pi{width:2.7rem;font-size:1.5rem}#stage #cam .pr .co canvas{position:absolute;left:3rem;top:.25rem;width:3.1rem;height:2.15rem}#cam .pr .co .no{left:6.5rem}#cam .pr .co .to{font-size:1.5rem;right:.7rem}",
  "#cam .pr .lampo{z-index:2;background:#fff3d6;opacity:0;pointer-events:none}#cam .pr .lampo.si{animation:prlampo .5s ease-out both}@keyframes prlampo{from{opacity:.75}to{opacity:0}}#cam .pr.subito *{transition:none!important;animation:none!important}"
  ].join("\n"); document.head.appendChild(s);

  function rgba(h, a){ return "rgba(" + [1, 3, 5].map(function(i){ return parseInt(h.substr(i, 2), 16); }).join(",") + "," + a + ")"; }
  function persona(d){ return byId(d.i); }
  function viso(d){ var p = persona(d); return p && p.volto && p.volto.im || null; }
  function posa(d, i){ var v = viso(d); return i ? (v ? "bt" : "bc") : v ? "cf" : "cc"; }
  /* ---------- preparazione: si comincia sul podio dell'ultima gara, quando non si muove più niente ---------- */
  function carica(u){ if(imm[u]) return; var m = imm[u] = new Image(); m.decoding = "async"; m.onload = function(){ m.ok = 1; }; m.onerror = function(){ m.ok = -1; }; m.src = D + u + V; }
  function serve(L){ var q = ["largo.jpg", "attesa.jpg", "oro.jpg", "coppa.jpg", "podio.webp"]; L.slice(0, 3).forEach(function(x, i){ q.push(posa(x.d, i) + "-" + x.d.c + ".webp", posa(x.d, i) + (i + 1) + "-" + x.d.c + ".webp"); }); return q; }
  function prepara(L){
    serve(L).forEach(carica); if(!imm.tazza){ imm.tazza = new Image(); imm.tazza.src = "lib/coppa.webp?v=1"; }
    if(document.fonts && document.fonts.load){ document.fonts.load("900 20px GrigliaNome"); document.fonts.load("20px GrigliaCorsivo"); }
    if(!chiesto && window.fetch){ chiesto = true; fetch(D + "titani.mp3" + V).then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(function(b){ brano = b; apriBrano(); }).catch(function(){ chiesto = false; }); } else apriBrano();
  }
  function apriBrano(){ if(!brano || bufM || !AC) return; var b = brano; brano = null; try{ var q = AC.decodeAudioData(b, function(x){ bufM = x; }, function(){}); if(q && q.catch) q.catch(function(){}); }catch(e){} }
  /* le frasi e i nomi che servono, da tenere aperti solo a campionato finito */
  function nomeV(n){ var a = VOCI.nome(n), t = "t-" + a.slice(2); return a && VOCI.ha(t) ? t : a; }
  var FR = ["cpa", "cptN", "cpt", "cpsN", "cps", "cpr", "cpc", "cpu", "cpvN", "cpv", "cpf"];
  function tutte(){ if(!CAMP || !campOn || CAMP.z || CAMP.k < CAMP.n) return []; var k = []; FR.forEach(function(a){ k = k.concat(VOCI.frasi(a)); }); campClassifica(CAMP.k).slice(0, 3).forEach(function(x){ var n = nomeV(x.d.n); if(n) k.push(n); }); return k; }
  function una(a){ var k = VOCI.frasi(a); return k[Math.floor(Math.random() * k.length)]; }

  /* ---------- la schermata ---------- */
  function punti(x, i){ var v = x.q[1]; return x.t + " punti" + (i || !v ? "" : v === 1 ? ", una vittoria" : ", " + v + " vittorie"); }
  function img(u, st){ return '<img class="f" src="' + D + u + V + '" alt=""' + (st ? ' style="' + st + '"' : "") + ">"; }
  function vicino(x, i){
    var h = COL[x.d.c], n = esc(x.d.n);
    return '<div class="sc c' + i + '">' + img("attesa.jpg") + '<div class="f acc">' + (i ? '<div class="f" style="background:radial-gradient(ellipse 62rem 54rem at 66% 40%,' + rgba(h, .5) + "," + rgba(h, .15) + ' 45%,rgba(0,0,0,0) 75%),#060609"></div>' : img("oro.jpg") + '<div class="f" style="background:radial-gradient(ellipse 34rem 40rem at 67% 60%,' + rgba(h, .4) + ',rgba(0,0,0,0) 75%)"></div>') +
      '<div class="gn">' + n + '</div></div><div class="f zo"><div class="f pil" data-i="' + i + '"></div></div><div class="te"><span class="cu">' + POSTI[i] + '</span><span class="nm" style="font-size:8.6rem"><b style="color:' + (i ? h : "#ffb524") + '"><i>' + n + "</i></b><b><i>" + n + '</i></b></span><span class="pu">' + punti(x, i) + "</span></div></div>";
  }
  function riga(x, i){ return '<div class="cr">' + campTarga(x.d, i) + campAuto(x.d) + '<span class="no"' + campNome(x.d.n, 7.4, 1.35) + ">" + esc(x.d.n) + '</span><span class="to">' + x.t + "</span></div>"; }
  function html(L){
    var X = [50, 27.97, 72.03], Y = [46.9, 49.5, 50.8], W = L.slice(3, 12), m = Math.ceil(W.length / 2), h = "", i;
    h += '<div class="sc palco">' + img("largo.jpg") + '<div class="f tt"><div class="f gr">' + [1, 2, 0].filter(function(i){ return L[i]; }).map(function(i){ return '<div class="f" style="background:radial-gradient(ellipse 15rem 21rem at ' + X[i] + "% " + (i ? 55 : 45) + "%," + rgba(COL[L[i].d.c], .45) + ',rgba(0,0,0,0) 72%)"></div>'; }).join("") + '</div><div class="f gr" id="prtre"></div><img src="' + D + "podio.webp" + V + '" alt="" style="left:' + re(327) + ";top:" + re(706) + ";width:" + re(1266) + ";height:" + re(374) + '">';
    for(i = 0; i < 3; i++) if(L[i]) h += '<div class="ta" style="left:' + X[i] + "rem;top:" + Y[i] + 'rem"><b' + ' style="font-size:2.4rem">' + esc(L[i].d.n) + "</b><em>" + L[i].t + " punti</em></div>";
    h += '</div><div class="co sx">' + W.slice(0, m).map(function(x, i){ return riga(x, i + 4); }).join("") + '</div><div class="co dx1">' + W.slice(m).map(function(x, i){ return riga(x, i + 4 + m); }).join("") + "</div></div>";
    if(L[2]) h += vicino(L[2], 2); if(L[1]) h += vicino(L[1], 1);
    return '<div class="pr">' + h + '<div class="sc tz">' + img("coppa.jpg") + '<div class="f zo cp"><img src="lib/coppa.webp?v=1" alt="" style="height:30rem;top:15rem;left:50%;transform:translateX(-50%)"></div></div>' + vicino(L[0], 0) + '<div class="f lampo"></div>' + LOGO + "</div>";
  }
  /* un pilota: corpo e testa in una sola tela, più la sua sagoma nera */
  function tela(d, i, k){
    var a = posa(d, i), n = a + k, b = R[n], m = imm[n + "-" + d.c + ".webp"], z = null, te = TE[k], v = viso(d), x0 = b[0], y0 = b[1], x1 = b[2], y1 = b[3], Z = k ? [1, 0, 0, 0, 0] : ZM[a], t = document.createElement("canvas"), g, q = povera ? .667 : Math.min(1, document.documentElement.clientWidth * (window.devicePixelRatio || 1) / 1920);
    if(!m || m.ok !== 1) return null;
    if(v){ try{ PILOTI.viso(v, COL[d.c]); z = v._t; }catch(e){} }
    var hx = te[0] - 150.6 * te[2], hy = te[1] - 199 * te[2]; if(z){ x0 = Math.min(x0, hx); y0 = Math.min(y0, hy); x1 = Math.max(x1, hx + 300 * te[2]); }
    y1 = Math.min(y1, Z[2] + (1080 - Z[4]) / Z[0]); // quello che finirebbe sotto lo schermo non si tiene in memoria
    q *= Z[0]; t.width = Math.ceil((x1 - x0) * q); t.height = Math.ceil((y1 - y0) * q); g = t.getContext("2d"); g.scale(q, q); g.translate(-x0, -y0); g.drawImage(m, b[0], b[1], b[2] - b[0], b[3] - b[1]); if(z) g.drawImage(z, hx, hy, 300 * te[2], 260 * te[2]);
    t.style.cssText = "left:" + re((x0 - Z[1]) * Z[0] + Z[3]) + ";top:" + re((y0 - Z[2]) * Z[0] + Z[4] - (k === 3 ? 16.6 : 0)) + ";width:" + re((x1 - x0) * Z[0]) + ";height:" + re((y1 - y0) * Z[0]); return t;
  }
  function sagoma(t){ var o = document.createElement("canvas"), g = o.getContext("2d"); o.width = t.width; o.height = t.height; g.drawImage(t, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#030306"; g.fillRect(0, 0, o.width, o.height); o.style.cssText = t.style.cssText; o.className = "om"; return o; }
  function stringi(e){ // nomi lunghi
    [].forEach.call(e.querySelectorAll(".nm"), function(n){ var w = n.offsetWidth, l = 34 * parseFloat(getComputedStyle(document.documentElement).fontSize); if(w > l) n.style.fontSize = (8.6 * l / w * .985).toFixed(2) + "rem"; });
    [].forEach.call(e.querySelectorAll(".ta b"), function(n){ n.style.display = "inline-block"; var w = n.offsetWidth, l = 17 * parseFloat(getComputedStyle(document.documentElement).fontSize) * .89; n.style.display = ""; w *= .89; if(w > l) n.style.fontSize = (2.4 * l / w * .985).toFixed(2) + "rem"; });
  }

  /* ---------- lo svolgimento ---------- */
  function qui(id){ return id === N && campMostra() && campV === "campione" && document.querySelector("#cam .pr"); }
  function zittaM(sec){ if(!sorg) return; var n = AC.currentTime; try{ volM.gain.cancelScheduledValues(n); volM.gain.setValueAtTime(volM.gain.value, n); volM.gain.linearRampToValueAtTime(0, n + sec); sorg.stop(n + sec + .05); }catch(e){} sorg = null; }
  function ferma(){ N++; tim.forEach(clearTimeout); tim = []; if(corre){ corre = false; zittaM(.5); azzittisci(); } if(!campMostra()){ imm = {}; bufM = null; if(!brano) chiesto = false; } }
  function finale(e){ // tutto com'è alla fine, senza movimenti
    var S = e.querySelectorAll(".sc"), i; e.className = "pr subito"; for(i = 0; i < S.length; i++) S[i].className = S[i].className.replace(/ (pre|on|via|luce)\b/g, ""); e.querySelector(".palco").className = "sc palco on tre resto"; e.querySelector(".lampo").className = "f lampo";
  }
  function chiudi(){ corre = false; tim.forEach(clearTimeout); tim = []; avvisa(); musica(); }
  function salta(){ var e = document.querySelector("#cam .pr"); if(!corre) return false; N++; zittaM(.5); azzittisci(); if(e){ if(!e.pronte) monta(e, e.L, N, function(){}); finale(e); } chiudi(); return true; }
  /* le tele, una alla volta con un respiro in mezzo */
  function monta(e, L, id, poi){
    if(e.pronte) return poi(); var q = []; e.pronte = true;
    [1, 2, 0].forEach(function(i){ if(L[i]) q.push([i, i + 1]); }); [2, 1, 0].forEach(function(i){ if(L[i]) q.push([i, ""]); });
    (function altra(){ var x = q.shift(), t, o; if(!x) return poi(); try{ t = tela(L[x[0]].d, x[0], x[1]); }catch(y){ t = null; }
      if(t){ o = x[1] ? e.querySelector("#prtre") : e.querySelector('.pil[data-i="' + x[0] + '"]'); o.appendChild(t); if(!x[1]) o.appendChild(sagoma(t)); }
      setTimeout(altra, 20); })();
  }
  /* parti(L, gia): gia = la si è già vista, si mostra ferma */
  function parti(L, gia){
    ferma(); var id = N, e = document.querySelector("#cam .pr"), da = Date.now(); if(!e) return; e.L = L; prepara(L); stringi(e); if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(qui(id)) stringi(e); });
    if(!gia) corre = true;
    (function aspetta(){ if(!qui(id)) return; var U = serve(L), ok = U.every(function(u){ return imm[u] && imm[u].ok; }) && (muto || !AC || AC.state !== "running" || (bufM && VOCI.pezzo("g-cpa1"))); // immagini, orchestra e voce, ma non all'infinito
      if(!ok && Date.now() - da < (gia ? 4000 : 9000)) return setTimeout(aspetta, 100);
      monta(e, L, id, function(){ if(!qui(id)) return; if(gia){ finale(e); return; } vista(function(){ if(qui(id)) via(e, L, id); }); }); })();
    if(gia) finale(e);
  }
  function via(e, L, id){
    var t0 = INIZIO[Math.min(3, L.length)], q = function(c){ return e.querySelector(c); }, pal = q(".palco"), C = [q(".c0"), q(".c1"), q(".c2")], tz = q(".tz"), suona = !muto && AC && AC.state === "running", n = L.slice(0, 3).map(function(x){ return nomeV(x.d.n); }), da = suona ? AC.currentTime + .05 : 0, w0 = Date.now() + 50;
    function a(s, f){ if(s >= t0) tim.push(setTimeout(function(){ if(qui(id)) f(); }, Math.max(0, w0 + (s - t0) * 1000 - Date.now()))); }
    function cl(x, c){ x.className = x.className.replace(/ (pre|on|via)\b/g, "") + (c ? " " + c : ""); }
    function cambio(s, prima, dopo, poi){ a(s - .7, function(){ cl(dopo, "pre"); }); a(s, function(){ cl(dopo, "on"); if(poi) poi(); }); a(s + .1, function(){ cl(prima, "via"); }); a(s + .6, function(){ cl(prima, ""); }); }
    function voce(s, k){ k = k.filter(Boolean); if(k.length) a(Math.max(t0, s - .4), function(){ if(!muto) speaker(k, Math.max(0, w0 / 1000 + s - t0 - Date.now() / 1000)); }); }
    function lampo(){ var x = q(".lampo"); if(povera) return; x.className = "f lampo"; void x.offsetWidth; x.className = "f lampo si"; }
    if(suona && bufM){ sorg = AC.createBufferSource(); volM = AC.createGain(); volM.gain.value = VOLP; sorg.buffer = bufM; sorg.connect(volM); volM.connect(USC); sorg.start(da, t0); }
    else if(suona){ a(T.n1 - 1.28, function(){ suono("rullo"); }); a(T.n1, function(){ suono("podio"); }); }
    azzittisci(); musica(); avvisa(); cl(pal, "on"); voce(t0 + .7, [una("cpa")]);
    if(L[2]){ cambio(T.v3, pal, C[2]); if(n[2]){ voce(5.3, [una("cptN")]); voce(T.n3 + .05, [n[2]]); } else voce(T.n3 - .1, [una("cpt")]); a(T.n3, function(){ C[2].className += " luce"; }); }
    if(L[1]){ cambio(T.v2, L[2] ? C[2] : pal, C[1]); if(n[1]){ voce(13.42, [una("cpsN")]); voce(T.n2 + .05, [n[1]]); } else voce(T.n2 - .1, [una("cps")]); a(T.n2, function(){ C[1].className += " luce"; }); }
    cambio(T.co, L[1] ? C[1] : pal, tz); voce(20.4, ["g-cpr1"]); voce(23.2, [ribaltato() ? "g-cpu1" : "g-cpc" + CAMP.n]);
    cambio(T.v1, tz, C[0]); if(n[0]){ voce(26.4, [una("cpvN")]); voce(T.n1 + .05, [n[0]]); } else voce(26.4, ["g-cpv1"]); voce(T.n1 + 1.15, ["g-cpf1"]);
    a(T.n1, function(){ C[0].className += " luce"; lampo(); });
    a(T.tu - .9, function(){ pal.className = "sc palco tre pre"; pal.style.zIndex = 1; }); a(T.tu, function(){ pal.className = "sc palco tre on"; }); a(T.tu + .5, function(){ cl(C[0], ""); });
    a(T.colpo, function(){ pal.className = "sc palco tre on resto"; lampo(); });
    a(T.fine, function(){ sorg = null; bufM = null; brano = null; chiesto = false; chiudi(); });
  }
  function ribaltato(){ var L = campClassifica(CAMP.k), P1 = campClassifica(CAMP.k - 1); return L[1] && P1[0] && P1[0].d !== L[0].d; } // chi guidava prima dell'ultima gara non ha vinto il titolo
  return {html:html, parti:parti, prepara:prepara, salta:salta, ferma:ferma, tutte:tutte, tempi:T, attivo:function(){ return corre; }};
})();
