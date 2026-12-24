/* GP DI·VANO: il podio di fine gara (Samu, 24/12), nello stile della premiazione del campionato ma con le auto dei primi tre: terzo, secondo, attesa, chi ha vinto, podio coi tempi. 30 secondi, si salta.
   Seconda versione (Samu, 24/12: «più epico e tensivo, lo schermo più pieno»): un'arena vera attorno alle auto, folla, scintille, e prima di chi vince l'attesa coi dettagli dell'auto al buio.
   Regola: la TV non calcola nessun 3D. Le auto sono immagini già pronte (18 modelli, 12 colori, lib/podio/): v = da vicino, p = sul podio, o = al buio, coi soli contorni. Arena: l0 l1 l2 = davanti al podio, spenta, blu, tutta accesa; ab = di lato al buio, a<colore> = accesa del colore dell'auto, ao = d'oro; n1 n2 n3 = numero sullo schermo; scintille = 10 fotogrammi in fila. Si muovono solo transform e opacity.
   Si scaricano in sala, una alla volta, solo quelle di chi gioca. In versione leggera (povera) restano ferme.
   I tempi T sono battiti di lib/musiche/podio-gara.mp3: la musica scende già da sola sotto la voce e si apre sui nomi. Se si cambia un tempo va rimontata (corse/podio-gara/strumenti/musica.py).
   L'ARRIVO (Samu, 24/12): ogni auto arriva dal fondo della strada con le ruote che girano, rallenta, si ferma al suo posto e sul nome si accendono i riflettori. È un filmato già pronto per modello (r<modello>.mp4, 3,2 s, 1280x720, al buio: il colore si scopre alle luci), con i<modello>.jpg primo fotogramma. L'ultimo fotogramma combacia con ab + v. Un solo <video> riusato; se non parte, o in versione leggera, resta l'auto ferma al buio (ab + o). as = strada con le luci spente. Strumenti: corse/podio-gara/strumenti/arrivo.
   Usa le variabili di tv.html. Solo sintassi vecchia. */
window.SVELA = (function(){
  var V = "?v=3", D = "lib/podio/", FERMI = ["l0.jpg", "l1.jpg", "l2.jpg", "ab.jpg", "ao.jpg", "podio.webp", "scintille.webp", "n1.webp", "n2.webp", "n3.webp", "as.jpg"].map(function(f){ return D + f + V; }), N = 0, corre = false, tim = [], imm = {}, dati = null, chiesto = 0, buf = null, sorg = null, vol = null, VOL = .75, film = {}, scende = false, video = null, inScena = null, ritardi = [], cade = false, stop = null;
  var T = {l1: 0.494, v3: 3.668, n3: 6.857, v2: 9.488, n2: 12.623, v1: 15.864, n1: 21.128, tu: 25.423, colpo: 27.382, fine: 29.882, z: [15.864, 16.917, 17.97, 19.022]}, INIZIO = [0, 13.523, 8.588, 0], POSTI = ["", "Secondo posto", "Terzo posto"]; // con meno di tre auto si parte più avanti
  function re(v){ return (v / 19.2).toFixed(3) + "rem"; }

  var s = document.createElement("style"); s.textContent = [
  ".sv{z-index:0}.sv,.sv .sc,.sv .f{position:absolute;left:0;top:0;width:100%;height:100%;margin:0}.sv{overflow:hidden;background:#040408}.sv .logo{position:absolute;left:0;top:0;width:100%;z-index:2;padding-top:1.1rem;font-size:1.6rem}.sv img{position:absolute;display:block}.sv img.f{object-fit:fill}",
  ".sv .sc{opacity:0;visibility:hidden}.sv .sc.pre{visibility:visible;opacity:.004}.sv .sc.on{visibility:visible;opacity:1}",
  ".sv .au{position:absolute;left:30.4rem;top:13rem;width:70rem;height:37.2rem}.sv .au>*{left:0;top:0;width:100%;height:100%}.sv .au canvas{position:absolute}.sv .au canvas.piatta{left:20%;top:18%;width:60%;height:78%}",
  /* al buio: primo fotogramma, poi il filmato; «ferma» = senza filmato, auto già al suo posto; «spenta» = strada buia prima di chi vince */
  ".sv video{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:fill;visibility:hidden}.sv .sc.on:not(.luce) video.va,.sv .luce.passa video.va{visibility:visible}.sv .fe,.sv .sp{visibility:hidden}.sv .on.ferma:not(.luce) .fe,.sv .on.spenta .sp{visibility:visible}.sv .on.spenta.ferma:not(.luce) .fe{visibility:hidden}",
  ".sv .nu{position:absolute;opacity:0}.sv .luce .nu{opacity:.92}",
  /* fontane di scintille: una striscia di 10 fotogrammi che scorre a scatti dentro una finestra. Solo transform */
  ".sv .ba{position:absolute;left:4.6rem;width:90.8rem;top:34.6rem;height:1.5rem;background:linear-gradient(#3b4360,#0b0d18 22%,#05060c 74%,#bcd0ff 75%,#dfe8ff 90%,#22305e)}.sv .ba:after{content:'';position:absolute;left:0;top:100%;width:100%;height:5rem;background:linear-gradient(rgba(150,180,255,.3),rgba(2,3,9,.5) 18%,rgba(2,3,9,0))}",
  ".sv .fo{position:absolute;overflow:hidden;visibility:hidden;width:13.2rem;height:30.4rem}.sv .fo img{left:0;top:0;width:132rem;height:100%}.sv .fuoco .fo{visibility:visible}.sv .fuoco .fo img{animation:svfo .5s steps(10) infinite}.povera .sv .fo{display:none}@keyframes svfo{to{transform:translateX(-132rem)}}",
  /* stacchi netti a tempo di musica, senza dissolvenze tra schermate intere: due sovrapposte a ogni fotogramma erano il lavoro più grosso */
  ".sv .acc,.sv .te>*{opacity:0}.sv .luce .acc{opacity:1}.sv .luce.passa .acc:not(.velo),.sv .luce.passa .nu{animation:svaccende .3s steps(1) both}@keyframes svaccende{0%{opacity:1}22%{opacity:0}50%,100%{opacity:1}}",
  
  ".sv .velo{background:linear-gradient(78deg,rgba(3,3,9,.94) 12%,rgba(3,3,9,.6) 30%,rgba(3,3,9,0) 47%)}.sv .te{position:absolute;left:5rem;bottom:4.6rem;width:40rem;text-align:left;white-space:nowrap}.sv .luce .te>*{opacity:1;transition:opacity .3s .1s ease-out}.sv .te .pu{display:block;color:#fff;margin-top:.3rem;font-weight:700;font-size:3.6rem;line-height:4.2rem}.sv .luce .te .pu{transition-delay:.6s}.sv .cu{display:block;font:400 5rem/5.4rem GrigliaCorsivo,Georgia,serif;margin-left:.2rem}.sv .c0 .cu,.sv .c0 .te .pu{color:#ffcf7a}",
  ".sv .te .nm{position:relative;display:inline-block;overflow:hidden;font:900 8.6rem/1.1 GrigliaNome,Arial Black,sans-serif;text-transform:uppercase;vertical-align:top}.sv .luce .te .nm{transition:none}.sv .nm b{display:block;overflow:hidden;font-weight:900;transform:translateX(-101%)}.sv .nm i{display:block;font-style:normal;transform:translateX(101%)}.sv .nm b+b{position:absolute;left:0;top:0;width:100%;color:#fff}.sv .luce .nm b,.sv .luce .nm i{transform:none;transition:transform .45s .04s cubic-bezier(.2,.8,.3,1)}.sv .luce .nm b+b,.sv .luce .nm b+b i{transition-delay:.32s}",
  ".sv .gr{opacity:0}.sv .tre .gr{opacity:1}.sv .palco .l1,.sv .palco .l2{opacity:0}.sv .blu .l1,.sv .tre .l2{opacity:1}.sv .blu .l0,.sv .tre .l1,.sv .luce .buio,.sv .on:not(.luce) .velo{visibility:hidden}.sv .palco h1{z-index:1}.sv #podio .n div{bottom:.15rem}.sv #podio .n u{line-height:1.7rem}.sv #podio .g3 .n strong{font-size:2.8rem;line-height:2.75rem}.sv #podio .r,.sv #podio .fa{background-color:rgba(21,26,66,.93)}",
  ".sv .lampo{z-index:2;background:#fff3d6;opacity:0;pointer-events:none}.sv .lampo.si{animation:prlampo .5s ease-out both}.sv.subito *{transition:none!important;animation:none!important}.sv.corre~.giu,.sv.corre~.cod{visibility:hidden}"
  ].join("\n"); document.head.appendChild(s);

  function rgba(h, a){ return "rgba(" + [1, 3, 5].map(function(i){ return parseInt(h.substr(i, 2), 16); }).join(",") + "," + a + ")"; }
  function nomi(p){ return [D + "o" + p.m + ".webp" + V, D + "v" + p.m + "-" + p.c + ".webp" + V, D + "p" + p.m + "-" + p.c + ".webp" + V, D + "a" + p.c + ".jpg" + V, D + "i" + p.m + ".jpg" + V]; }
  function fontana(x, y, k){ return '<div class="fo" style="left:' + (x - 6.6 * k) + "rem;top:" + (y - 30.4 * k) + "rem;transform-origin:0 0;transform:scale(" + k + ')"><img src="' + FERMI[6] + '" alt=""></div>'; }
  /* ---------- in sala: un file al secondo, e solo se nessuno sta scegliendo. In gara niente rete ---------- */
  function sospendi(){ for(var u in imm) if(!imm[u].ok){ imm[u].onload = imm[u].onerror = null; imm[u].src = ""; delete imm[u]; } if(scende && stop){ try{ stop.abort(); }catch(x){} } } // comincia una sessione: quello che non è arrivato si richiede dopo
  function carica(u){ var m = imm[u] = new Image(); m.decoding = "async"; m.onload = function(){ m.ok = 1; }; m.onerror = function(){ m.ok = -1; m.da = Date.now(); }; m.src = u; }
  function manca(u){ var m = imm[u]; return !m || m.ok === -1 && Date.now() - m.da > 15000; }
  function scendi(m){ var f = film[m]; if(povera || !window.fetch || f && (f.u || Date.now() - f.da < 15000)) return false; scende = true; f = film[m] = {da:Date.now()}; stop = window.AbortController ? new AbortController() : null; // un filmato per volta
    fetch(D + "r" + m + ".mp4" + V, stop ? {signal:stop.signal} : {}).then(function(r){ if(!r.ok) throw 0; return r.blob(); }).then(function(b){ if(film[m] === f) f.u = URL.createObjectURL(b); }).catch(function(e){ if(e && e.name === "AbortError") delete film[m]; else f.ko = true; }).then(function(){ scende = false; }); return true; }
  /* per la barra di caricamento: quanti pezzi servono a chi gioca e quanti sono arrivati. Un pezzo fallito conta come fatto: la barra non resta mai ferma per colpa sua, e il podio ha il suo ripiego */
  function servono(){ var U = FERMI.slice(); P.forEach(function(p){ nomi(p).forEach(function(u){ if(U.indexOf(u) < 0) U.push(u); }); }); return U; }
  function stato(){ var U = servono(), f = 0, M = {}, n = 1, k = dati || cade ? 1 : 0; U.forEach(function(u){ if(imm[u] && imm[u].ok) f++; }); if(!povera && window.fetch) P.forEach(function(p){ if(!M[p.m]){ M[p.m] = 1; n++; if(film[p.m] && (film[p.m].u || film[p.m].ko)) k++; } }); return {fatti:f + k, tot:U.length + n}; }
  /* tutto subito, quattro pezzi per volta: da chiamare più volte finché stato() dice che ha finito. Mai durante la gara */
  function fretta(){ scarica(); var U = servono(), a = 0; U.forEach(function(u){ if(imm[u] && !imm[u].ok) a++; }); U.forEach(function(u){ if(a < 4 && manca(u)){ carica(u); a++; } }); if(!scende) P.some(function(p){ return scendi(p.m); }); return stato(); }
  function resta(){ var x = stato(); return 1 - x.fatti / x.tot; }
  function scarica(tanti){
    if(!dati && window.fetch && Date.now() - chiesto > 15000){ chiesto = Date.now(); fetch("lib/musiche/podio-gara.mp3" + V).then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(function(b){ dati = b; }).catch(function(){ cade = true; }); return; }
    var U = servono(), q, n = 0; for(q in imm) if(U.indexOf(q) < 0) delete imm[q];
    if(document.fonts && document.fonts.load){ document.fonts.load("900 20px GrigliaNome"); document.fonts.load("20px GrigliaCorsivo"); }
    U.some(function(u){ if(manca(u)){ carica(u); n++; } return n >= (tanti || 3); }); if(n) return;
    for(q in film) if(!P.some(function(p){ return "" + p.m === q; })){ if(film[q].u) URL.revokeObjectURL(film[q].u); delete film[q]; }
    if(!scende) P.some(function(p){ return scendi(p.m); });
  }

  /* ---------- la schermata ---------- */
  function img(u, st){ return '<img class="f" src="' + u + '" alt=""' + (st ? ' style="' + st + '"' : "") + ">"; }
  function vicino(p, i, tempo){
    var h = COL[p.c], n = esc(p.name), U = nomi(p);
    return '<div class="sc c' + i + '">' + img(D + "i" + p.m + ".jpg" + V).replace('"f"', '"f buio"') + img(FERMI[10]).replace('"f"', '"f sp"') + img(FERMI[3]).replace('"f"', '"f fe"') + img(i ? U[3] : FERMI[4]).replace('"f"', '"f acc"') + '<img class="nu" src="' + FERMI[7 + i] + '" alt="" style="left:' + NU[i][0] + "%;top:" + NU[i][1] + "%;width:" + NU[i][2] + "%;height:" + NU[i][3] + '%"><div class="f velo acc"></div>' + (i ? "" : fontana(43, 45, 1.2) + fontana(96, 48, 1.1)) +
      '<div class="au" data-m="' + p.m + '" data-c="' + p.c + '"><img class="acc" src="' + U[1] + '" alt=""><img class="om fe" src="' + U[0] + '" alt=""></div><div class="te"><span class="cu">' + (i ? POSTI[i] : campOn ? "Vince la gara " + CAMP.k + " di " + CAMP.n : "Vince la gara") + '</span><span class="nm"><b style="color:' + (i ? h : "#ffb524") + '"><i>' + n + "</i></b><b><i>" + n + '</i></b></span><span class="pu">' + tempo(p) + "</span></div></div>";
  }
  var NU = [[41.93, 14.07, 15.94, 29.63], [40.78, 13.61, 17.29, 30.09], [40.68, 13.61, 17.5, 30.46]]; // dove sta il numero sullo schermo dell'arena
  var CX = [960, 393.4, 1526.6], SU = [461, 491, 512]; // centro e filo davanti dei tre gradini, in pixel di uno schermo 1920x1080
  function html(cl, h1, resto, tempo, giu){
    var h = '<div class="sc palco">' + img(FERMI[0]).replace('"f"', '"f l0"') + img(FERMI[1]).replace('"f"', '"f l1"') + img(FERMI[2]).replace('"f"', '"f l2"') + '<div class="f" style="top:' + giu + 'rem"><div class="f gr">' + [6, 22.5, 77.5, 94].map(function(x, i){ return fontana(x, 24.6, i % 3 ? .72 : .86); }).join("") + '</div><div class="f gr">', i, k, L = cl.slice(0, 3);
    L.forEach(function(p, i){ h += '<div class="f" style="background:radial-gradient(ellipse 17rem 13rem at ' + CX[i] / 19.2 + "% " + (SU[i] - 90) / 19.2 + "rem," + rgba(COL[p.c], .5) + ',rgba(0,0,0,0) 72%)"></div>'; });
    h += '</div><div class="ba"></div><img src="' + FERMI[5] + '" alt="" style="left:' + re(110) + ";top:" + re(424) + ";width:" + re(1700) + ";height:" + re(246) + '"><div class="f gr">';
    for(i = L.length - 1; i >= 0; i--){ k = i ? 534 : 576; h += '<img class="pi" data-m="' + L[i].m + '" data-c="' + L[i].c + '" src="' + nomi(L[i])[2] + '" alt="" style="left:' + re(CX[i] - k * .502) + ";top:" + re(SU[i] - 9 - k * .373) + ";width:" + re(k) + ";height:" + re(k * .418) + '">'; }
    h += '</div></div><div class="f gr po">' + h1 + resto + "</div></div>";
    for(i = L.length - 1; i >= 0; i--) h += vicino(L[i], i, tempo);
    return '<div id="esito" class="gara sv">' + h + '<div class="f lampo"></div>' + LOGO + "</div>";
  }
  function stringi(e){ [].forEach.call(e.querySelectorAll(".nm"), function(n){ n.style.fontSize = ""; var w = n.offsetWidth, l = 33 * parseFloat(getComputedStyle(document.documentElement).fontSize); if(w > l) n.style.fontSize = (8.6 * l / w * .985).toFixed(2) + "rem"; }); } // nomi lunghi
  function ripara(e){ // un'immagine non arrivata: al suo posto l'auto vista dall'alto
    [].forEach.call(e.querySelectorAll(".au,.pi"), function(x){ var pi = x.tagName === "IMG", m = pi ? x : x.querySelector(".acc"), t; if(!pi){ var o = x.querySelector(".om"); if(o && o.complete && !o.naturalWidth) x.removeChild(o); } if(!m || m.tagName !== "IMG" || m.complete && m.naturalWidth) return; t = document.createElement("canvas"); t.width = 512; t.height = 352; t.getContext("2d").drawImage(AUTO.fa(+x.getAttribute("data-m"), +x.getAttribute("data-c"), 8), 0, 0, 512, 352);
      if(pi){ t.style.cssText = x.style.cssText + ";position:absolute;transform:scale(.62,1.02)"; x.parentNode.replaceChild(t, x); } else { t.className = "acc piatta"; x.replaceChild(t, m); } });
  }

  /* ---------- il filmato dell'arrivo: prontoF() 1,4 s prima, a scena coperta: lo apre, lo fa partire e lo ferma sul primo fotogramma; vaF() sul tempo. Sulla TCL i filmati partono anche 0,7 s dopo la richiesta: chi parte tardi corre un po' di più e si ferma comunque prima delle luci ---------- */
  function prontoF(e, m){ inScena = null; if(povera || !film[m] || !film[m].u){ e.className += " ferma"; return; }
    if(!video){ video = document.createElement("video"); video.muted = true; video.setAttribute("muted", ""); video.setAttribute("playsinline", ""); video.preload = "auto"; video.disablePictureInPicture = true; }
    video.className = ""; inScena = e; e.insertBefore(video, e.querySelector(".sp")); video.src = film[m].u;
    var v = video, q; v.va = false; v.playbackRate = 1; v.onerror = null; v.onplaying = function(){ if(!v.va){ v.pause(); try{ v.currentTime = 0; }catch(x){} } }; q = v.play(); if(q && q.catch) q.catch(function(){}); }
  function vaF(e){ if(inScena !== e) return; var v = video, ok = false, q, da = Date.now(); v.va = true; function no(){ if(!ok && inScena === e){ ok = true; inScena = null; e.className += " ferma"; try{ v.pause(); }catch(x){} } }
    v.onplaying = function(){ if(inScena === e){ ok = true; v.className = "va"; var l = (Date.now() - da) / 1000 - v.currentTime; ritardi.push(Math.round(l * 1000)); if(l > .06) v.playbackRate = Math.min(1.5, 2.8 / (2.8 - l)); } }; v.onerror = no; q = v.play(); if(q && q.catch) q.catch(no); setTimeout(no, 1000); }
  function viaF(){ inScena = null; if(!video) return; video.onplaying = video.onerror = null; try{ video.pause(); video.removeAttribute("src"); video.load(); }catch(e){} if(video.parentNode) video.parentNode.removeChild(video); video = null; }
  /* ---------- lo svolgimento ---------- */
  /* finito: via i tre primi piani, così la TV libera la memoria delle immagini grandi */
  function sgombra(e){ viaF(); [].forEach.call(e.querySelectorAll(".c0,.c1,.c2,.l0,.l1"), function(x){ x.parentNode.removeChild(x); }); }
  function qui(id){ return id === N && fase === "fine" && $("#esito.sv"); }
  function zittaM(sec){ if(!sorg) return; var n = AC.currentTime; try{ vol.gain.cancelScheduledValues(n); vol.gain.setValueAtTime(vol.gain.value, n); vol.gain.linearRampToValueAtTime(0, n + sec); sorg.stop(n + sec + .05); }catch(e){} sorg = null; }
  function ferma(){ N++; tim.forEach(clearTimeout); tim = []; viaF(); if(corre){ corre = false; zittaM(.4); azzittisci(); if(window.ROMBI && AC) ROMBI.zitto(AC); } buf = null; }
  function finale(e){ var S = e.querySelectorAll(".sc"), i; e.className = "gara sv subito"; for(i = 0; i < S.length; i++) S[i].className = S[i].className.replace(/ (pre|on|via|luce|blu|ferma|spenta|passa|fuoco)\b/g, ""); e.querySelector(".palco").className = "sc palco blu on tre"; e.querySelector(".lampo").className = "f lampo"; sgombra(e); }
  /* finito o saltato: tornano le canzoni e la moviola della prossima gara può prepararsi, ma con calma */
  function chiudi(){ var e = $("#esito.sv"); corre = false; tim.forEach(clearTimeout); tim = []; buf = null; if(e){ e.className = e.className.replace(" corre", ""); sgombra(e); } ZITTA = 0; fineT = Date.now() - 6000; if(campOn && CAMP.k >= CAMP.n) PREMIO.prepara(campClassifica(CAMP.k)); cambia(); musica(); }
  function salta(){ if(!corre) return false; var e = $("#esito.sv"); ferma(); if(e) finale(e); chiudi(); return true; }
  /* parti(cl, gia): gia = la si è già vista, si mostra ferma */
  function parti(cl, gia){
    ferma(); var id = N, e = $("#esito.sv"), da = Date.now(), U = FERMI.slice(), chiuse = 0, L = cl.slice(0, 3); if(!e) return; if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(qui(id)) stringi(e); }); else stringi(e);
    if(gia || !L.length){ finale(e); setTimeout(function(){ if(qui(id)) ripara(e); }, 4000); return; }
    corre = true; e.className += " corre"; e.querySelector(".palco").className += " pre";
    var I = [].slice.call(e.querySelectorAll("img")); I.forEach(function(m){ function ok(){ chiuse++; } if(m.decode) m.decode().then(ok, ok); else if(m.complete) ok(); else m.onload = m.onerror = ok; }); // aperte fuori dal filo della pagina, prima di farle vedere
    if(dati && AC && !muto) try{ var q = AC.decodeAudioData(dati.slice(0), function(b){ if(id === N) buf = b; }, function(){}); if(q && q.catch) q.catch(function(){}); }catch(x){}
    avvisa(); musica();
    L.forEach(function(p){ scendi(p.m); }); // gara partita prima che arrivassero tutti: quelli dei primi tre si chiedono adesso
    (function aspetta(){ if(!qui(id)) return; var pronto = chiuse >= I.length && (buf || muto || !AC || AC.state !== "running" || !dati);
      if(!pronto && Date.now() - da < 3000 || Date.now() - da < dopoM * 1000) return setTimeout(aspetta, 60);
      ripara(e); vista(function(){ if(qui(id)) via(e, L, cl, id); }); })();
  }
  function via(e, L, cl, id){
    var t0 = INIZIO[L.length], q = function(c){ return e.querySelector(c); }, pal = q(".palco"), C = [q(".c0"), q(".c1"), q(".c2")], suona = !muto && AC && AC.state === "running", w0 = Date.now() + 50, B = L.map(function(p){ var a = VOCI.nome(p.name), t = "t-" + a.slice(2); return a && VOCI.ha(t) ? t : a; });
    function a(s, f){ if(s >= t0) tim.push(setTimeout(function(){ if(qui(id)) f(); }, Math.max(0, w0 + (s - t0) * 1000 - Date.now()))); }
    function cl1(x, c){ x.className = x.className.replace(/ (pre|on|via|blu)\b/g, "") + (c ? " " + c : ""); }
    function cambio(s, prima, dopo){ a(Math.max(t0, s - .7), function(){ cl1(dopo, "pre"); }); a(Math.max(t0, s - 1.4), function(){ prontoF(dopo, L[C.indexOf(dopo)].m); }); a(s, function(){ cl1(dopo, "on"); cl1(prima, ""); vaF(dopo); arriva(C.indexOf(dopo), .27); }); }
    function arriva(i, g){ if(!muto && AC && AC.state === "running" && window.ROMBI) ROMBI.arriva(AC, USC, L[i].m, g); }
    function accendi(i, x){ var e = C[i]; e.className += " luce" + x + (povera ? "" : " passa"); if(!povera) setTimeout(function(){ if(qui(id)) e.className = e.className.replace(" passa", ""); }, 400); }
    function voce(s, k){ k = k.filter(Boolean); if(k.length) a(Math.max(t0, s - .35), function(){ if(!muto) speaker(k, Math.max(0, w0 / 1000 + s - t0 - Date.now() / 1000)); }); }
    function rombo(s, i, g){ a(s, function(){ if(!muto && AC && AC.state === "running" && window.ROMBI) ROMBI.senti(AC, USC, L[i].m, g); }); }
    function lampo(){ var x = q(".lampo"); if(povera) return; x.className = "f lampo"; void x.offsetWidth; x.className = "f lampo si"; }
    if(suona && buf){ sorg = AC.createBufferSource(); vol = AC.createGain(); vol.gain.value = VOL; sorg.buffer = buf; sorg.connect(vol); vol.connect(USC); sorg.start(AC.currentTime + .05, t0); }
    else if(suona) a(T.n1, function(){ suono("podio"); });
    azzittisci(); musica(); cl1(pal, t0 ? "blu on" : "on"); if(L[2]) voce(.75, ["g-gpa1"]); a(T.l1, function(){ cl1(pal, "blu on"); });
    if(L[2]){ cambio(T.v3, pal, C[2]); voce(T.n3 - 2.25, ["g-gptN1"]); voce(T.n3 + .03, [B[2]]); a(T.n3, function(){ accendi(2, ""); }); rombo(T.n3 + .6, 2, .2); }
    if(L[1]){ cambio(T.v2, L[2] ? C[2] : pal, C[1]); voce(T.n2 - 1.25, ["g-gpsN1"]); voce(T.n2 + .03, [B[1]]); a(T.n2, function(){ accendi(1, ""); }); rombo(T.n2 + .55, 1, .2); }
    /* chi vince: strada spenta, si accende la galleria in fondo con l'auto piccola, parte */
    a(T.v1 - .7, function(){ cl1(C[0], "pre spenta"); }); a(T.v1, function(){ cl1(C[0], "on"); cl1(L[1] ? C[1] : pal, ""); prontoF(C[0], L[0].m); });
    a(T.z[1], function(){ C[0].className = C[0].className.replace(" spenta", ""); }); a(T.z[2], function(){ vaF(C[0]); arriva(0, .27); }); a(T.n1 - 1.28, function(){ suono("rullo"); }); voce(T.n1 - 1.45, ["g-gpvN1"]); voce(T.n1 + .05, [B[0]]); rombo(T.n1 + .8, 0, .34);
    a(T.n1, function(){ C[0].className = "sc c0 on fuoco"; accendi(0, ""); lampo(); });
    a(T.n1 + 3, function(){ C[0].className = "sc c0 on luce"; }); a(T.colpo + .7, function(){ pal.className = "sc palco blu tre on"; }); // le scintille si spengono: ferme non costano niente
    a(T.tu - .9, function(){ pal.className = "sc palco blu tre pre"; pal.style.zIndex = 1; }); a(T.tu, function(){ pal.className = "sc palco blu tre on fuoco"; cl1(C[0], ""); lampo(); });
    a(T.fine, function(){ pal.className = "sc palco blu tre on"; sorg = null; chiudi(); });
  }
  return {html:html, parti:parti, scarica:scarica, fretta:fretta, stato:stato, resta:resta, sospendi:sospendi, salta:salta, ferma:ferma, tempi:T, voci:["g-gpa1", "g-gptN1", "g-gpsN1", "g-gpvN1"], nota:function(){ return ritardi.length ? "Podio: filmati partiti in " + ritardi.slice(-3).join(", ") + " ms" : ""; }, attivo:function(){ return corre; }};
})();
