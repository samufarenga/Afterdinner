/* GP DI·VANO: la presentazione che apre il fine settimana (Samu, 24/12), prima del semaforo della prima sessione. Due versioni: gara singola (16 s) e campionato.
   Gara singola: il circuito vero, visto dall'alto e inclinato, senza niente che ci gira sopra: solo un avvicinamento lento di tutta la pista (Samu, 24/12); le auto a tempo di musica; lo schieramento sotto il portale.
   Campionato, prima gara (24 s): la coppa, il calendario, il circuito, le auto, lo schieramento con la coppa. Gare dopo (16 s): circuito, chi è in testa, schieramento.
   Prima della qualifica, dopo le prove, c'è solo lo schieramento sotto il portale con la voce: mostra(poi, true), 4 s. Prima della gara niente: ha già piloti e griglia (Samu, 24/12).
   Non ripete la presentazione della griglia, che resta: qui niente posti né piloti. La saltano chi ospita o il tasto centrale del telecomando.
   Regola: la TV non calcola nessun 3D. Sfondi già pronti in lib/sigla/ (g = portale della gara, c = del campionato, 0 spento 1 acceso; s<colore> = studio, sb = studio al buio; k0 k1 = coppa), auto da lib/podio/, pista copiata da #fondo, che si disegna qui invece che al via.
   Si muovono solo transform e opacity, stacchi netti. In versione leggera (povera) resta tutto fermo. Se gli sfondi non sono arrivati si parte senza presentazione.
   I tempi sono battiti delle musiche in lib/musiche/ (sigla-gara, sigla-campionato, sigla-campionato-2): se si cambia un tempo vanno rimontate (corse/sigla/strumenti/fai.py). Usa le variabili di tv.html. Solo sintassi vecchia. */
window.SIGLA = (function(){
  var V = "?v=1", D = "lib/sigla/", AU = "lib/podio/", VA = "?v=2", N = 0, corre = false, poi = null, tim = [], imm = {}, mus = {}, chiesto = 0, buf = null, sorg = null, vol = null, VOL = .75, el = null;
  var T = { // v = quando parte la voce, n = nome della pista, l = si accende, h = colpo finale
    gara:{f:"sigla-gara", pista:0, n:5.62, auto:[7.88, 8.865, 9.85, 10.835], passo:.4925, griglia:11.82, h:15.2, fine:16.2},
    primo:{f:"sigla-campionato", coppa:0, l:4, cal:8, pista:14, n:14, auto:[17, 18, 19], passo:.5, griglia:20, h:22, fine:23.5},
    dopo:{f:"sigla-campionato-2", pista:0, n:4, testa:8, tl:10, griglia:12, h:14, fine:15.5},
    breve:{f:"sigla-gara", da:11.82, griglia:0, h:3.38, fine:4.4}}; // da = da che punto della musica della gara

  var s = document.createElement("style"); s.textContent = [
  "#sigla,#sigla .sc,#sigla .f{position:absolute;left:0;top:0;width:100%;height:100%;margin:0}#sigla{overflow:hidden;background:#04040a;text-align:left;color:#fff}#sigla>.logo{position:absolute;left:0;top:1.1rem;width:100%;z-index:2;font-size:1.6rem;text-align:center}#sigla img{position:absolute;display:block}",
  "#sigla .sc{opacity:0;visibility:hidden;overflow:hidden}#sigla .sc.pre{visibility:visible;opacity:.004}#sigla .sc.on{visibility:visible;opacity:1}#sigla .acc{opacity:0}#sigla .luce .acc{opacity:1}#sigla .luce .spe{visibility:hidden}",
  /* il circuito */
  "#sigla .ci{background:radial-gradient(60rem 34rem at 62% 56%,#1c2a78 0,#0d1440 45%,#05071a 100%) #05071a}#sigla.camp .ci{background:radial-gradient(60rem 34rem at 62% 56%,#5a3d10 0,#251a0c 45%,#080610 100%) #080610}",
  /* la pista è già inclinata nell'immagine (prepara): qui si ingrandisce soltanto. Inclinarla dal vivo costava alla TV quasi il doppio */
  "#sigla .pi{position:absolute;left:0;top:4rem;width:100rem;height:42rem;transform-origin:54rem 19.535rem}#sigla .on .pi{animation:siavv 8s linear both}#sigla .on.breve .pi{animation-delay:-4.8s}.povera #sigla .on .pi{animation:none}@keyframes siavv{from{transform:scale(.89)}to{transform:scale(1.022)}}",
  "#stage #sigla .pi canvas{position:absolute;left:0;top:0;width:100%;height:100%}",
  "#sigla .velo{position:absolute;left:0;bottom:0;width:62rem;height:27rem;background:radial-gradient(ellipse 60rem 26rem at 8% 88%,rgba(3,4,14,.88) 0,rgba(3,4,14,.6) 45%,rgba(3,4,14,0) 100%)}",
  /* le scritte */
  "#sigla .te{position:absolute;left:5rem;bottom:4.4rem;width:60rem;white-space:nowrap}#sigla .te>*{opacity:0}#sigla .luce .te>*,#sigla .te.si>*{opacity:1;transition:opacity .3s .08s ease-out}#sigla .te.no>*{opacity:0;transition:opacity .15s}#sigla .cu{display:block;font:400 4.6rem/5rem GrigliaCorsivo,Georgia,serif;margin-left:.2rem}#sigla.camp .cu{color:#ffcf7a}",
  "#sigla .nm{position:relative;display:inline-block;overflow:hidden;font:900 8.6rem/1.1 GrigliaNome,Arial Black,sans-serif;text-transform:uppercase;vertical-align:top}#sigla .nm b{display:block;overflow:hidden;font-weight:900;transform:translateX(-101%)}#sigla .nm i{display:block;font-style:normal;transform:translateX(101%)}#sigla .nm b+b{position:absolute;left:0;top:0;width:100%;color:#fff}#sigla .luce .te .nm,#sigla .te.si .nm{transition:none}#sigla .luce .nm b,#sigla .luce .nm i,#sigla .si .nm b,#sigla .si .nm i{transform:none;transition:transform .4s cubic-bezier(.2,.8,.3,1)}#sigla .luce .nm b+b,#sigla .luce .nm b+b i,#sigla .si .nm b+b,#sigla .si .nm b+b i{transition-delay:.22s}",
  "#sigla .da{display:block;margin-top:1.1rem;height:5rem}#sigla .da span{display:inline-block;vertical-align:top;margin-right:2.6rem;padding-left:1rem;border-left:.22rem solid #6f86ff;font-weight:700;font-size:2.5rem;line-height:2.9rem;font-variant-numeric:tabular-nums}#sigla.camp .da span{border-color:#ffb524}#sigla .da small{display:block;font-size:1.45rem;line-height:1.8rem;font-weight:500;color:#c3cbf5}#sigla.camp .da small{color:#ecd9b4}#sigla .da u{display:inline-block;width:1.7rem;height:.9rem;margin:1rem .3rem 0 0;background:rgba(255,255,255,.2)}#sigla .da u.p{background:#fff}",
  "#sigla .pu{display:block;font-weight:700;font-size:3.2rem;line-height:3.8rem;margin-top:.3rem}",
  /* le auto: buio e luce a ogni battito */
  "#sigla .au{position:absolute;left:30.4rem;top:13rem;width:70rem;height:37.2rem}#sigla .au img{left:0;top:0;width:100%;height:100%}#sigla .on .au{animation:sientra 1.05s linear both}#sigla .on.lunga .au{animation-duration:2.1s}.povera #sigla .on .au{animation:none}@keyframes sientra{from{transform:translateX(-7rem)}to{transform:none}}",
  /* le ruote che girano (Samu, 24/12): una striscia di fotogrammi per ruota sopra l'auto accesa, che scorre a scatti. Al buio i cerchi non si vedono */
  "#sigla .ru{position:absolute;overflow:hidden}#sigla .au .ru img{animation:siruota 1s infinite}.povera #sigla .ru{display:none}#sigla .sc:not(.luce) .ru img{animation-play-state:paused}@keyframes siruota{to{transform:translateX(-100%)}}",
  "#sigla .z0 .au{animation:none;transform:translate(20rem,17rem) scale(2.1)}#sigla .z1 .au{animation:none;transform:translate(-14rem,14rem) scale(2.1)}#sigla .z2 .au{animation:none;transform:translate(-42rem,-5rem) scale(2.2)}",
  /* la coppa e il calendario */
  "#sigla .on.vai .zo{animation:sizoo 5s linear both}.povera #sigla .on.vai .zo{animation:none}@keyframes sizoo{from{transform:scale(1)}to{transform:scale(1.07)}}",
  "#sigla .ca{background:radial-gradient(70rem 40rem at 50% 60%,#4a3310 0,#1d150c 50%,#070510 100%)}#sigla .ca h2{position:absolute;left:0;top:4.4rem;width:100%;margin:0;text-align:center;font:400 4.6rem/5.4rem GrigliaCorsivo,Georgia,serif;color:#ffcf7a}#sigla .ta{position:absolute;opacity:.16;background:#150f0c;border:.16rem solid #7a5a22;box-sizing:border-box;text-align:center}#sigla .ta.v{opacity:1}#sigla .ta.v.ora{border-color:#ffb524;background:#3a2809}#sigla .ta b{position:absolute;left:0;top:.6rem;width:100%;font:900 2.4rem/2.8rem GrigliaNome,Arial Black,sans-serif;color:#ffb524}#sigla .ta span{position:absolute;left:0;bottom:.8rem;width:100%;font-weight:700;font-size:1.7rem;line-height:2.2rem;white-space:nowrap}#stage #sigla .ta canvas{position:absolute;left:8%;width:84%;top:3.6rem}",
  /* lo schieramento */
  "#sigla .so{position:absolute;left:0;top:21.7rem;width:100%;text-align:center}#sigla .so .cu{margin:0;font-size:3.4rem;line-height:3.7rem;color:#fff}#sigla .so b{display:block;font:900 4.4rem/4.9rem GrigliaNome,Arial Black,sans-serif;text-transform:uppercase;white-space:nowrap}",
  "#sigla .fo{position:absolute;overflow:hidden;visibility:hidden;width:13.2rem;height:30.4rem;transform-origin:0 0}#sigla .fo img{left:0;top:0;width:132rem;height:100%}#sigla .fuoco .fo{visibility:visible}#sigla .fuoco .fo img{animation:sifo .5s steps(10) infinite}.povera #sigla .fo{display:none}@keyframes sifo{to{transform:translateX(-132rem)}}",
  "#sigla.calma .zo,#sigla.calma .pi{animation-play-state:paused!important}",
  "#sigla .lampo{z-index:3;background:#fff;opacity:0;pointer-events:none}#sigla .lampo.si{animation:silampo .4s ease-out both}@keyframes silampo{from{opacity:.4}to{opacity:0}}"
  ].join("\n"); document.head.appendChild(s);

  /* ruote, per modello: [fotogrammi, dietro, davanti]; ogni ruota: x, y, larghezza e altezza in punti dell'immagine 1200 x 638, e di quanti rem avanza l'auto mentre passa la striscia. Le strisce sono lib/podio/g<modello>a|b.webp (corse/sigla/strumenti/ruote) */
  var RU = [[12,[197.8,295.2,167,167,4.41],[594.3,303.7,204,235,4.21]],[6,[152.8,273.7,210,190,2.09],[541.8,275.6,254,284,1.96]],[12,[189.3,291.5,169,171,4.51],[584.9,302.8,201,234,4.21]],[12,[189.3,291.5,169,171,4.51],[590.6,301.8,208,242,4.31]],[6,[203.4,299.0,162,164,2.15],[587.8,297.1,209,257,2.1]],[6,[184.6,291.5,171,170,2.26],[584.0,298.1,215,259,2.1]],[6,[186.5,291.5,168,170,1.41],[628.1,293.4,205,253,1.38]],[6,[188.4,288.7,160,173,1.15],[568.1,299.0,191,248,1.1]],[12,[196.8,292.4,169,170,4.51],[617.8,303.7,204,235,4.21]],[8,[174.3,294.3,160,164,2.76],[566.2,284.9,225,273,2.76]],[10,[191.2,291.5,174,171,3.76],[584.9,286.8,230,264,3.68]],[9,[181.8,287.8,173,174,3.29],[580.2,290.6,221,267,3.08]],[15,[290.6,302.8,150,160,5.26],[579.3,325.2,174,203,5.26]],[16,[184.6,294.3,154,164,7.35],[599.0,293.4,208,262,7.35]],[12,[146.2,218.4,272,247,6.62],[773.4,369.3,145,167,2.91]],[12,[153.7,261.5,200,203,5.41],[589.6,317.8,197,228,4.01]],[12,[163.1,263.4,184,196,5.31],[592.4,254.0,252,299,5.31]],[12,[150.9,258.7,186,200,5.41],[595.2,249.3,256,303,5.41]]], PASSO = 7; // rem percorsi in una scena (sientra): la distanza di sempre, voluta da Samu (24/12)
  function ruote(m, sec){ var g = RU[m], k = 70 / 1200; if(povera || !g) return ""; return [1, 2].map(function(w){ var q = g[w]; return '<div class="ru acc" style="left:' + (q[0] * k).toFixed(3) + "rem;top:" + (q[1] * k).toFixed(3) + "rem;width:" + (q[2] * k).toFixed(3) + "rem;height:" + (q[3] * k).toFixed(3) + 'rem">' + img(striscia(m, w), "", "width:" + g[0] * 100 + "%;animation-duration:" + (q[4] / PASSO * sec).toFixed(3) + "s;animation-timing-function:steps(" + g[0] + ")") + "</div>"; }).join(""); }
  function striscia(m, w){ return AU + "g" + m + (w === 1 ? "a" : "b") + ".webp" + VA; }
  function giranti(m){ return povera || !RU[m] ? [] : [striscia(m, 1), striscia(m, 2)]; }

  /* ---------- quale presentazione, e cosa le serve ---------- */
  function quale(){ return !campOn ? "gara" : CAMP.k ? "dopo" : "primo"; }
  function ultima(){ return campOn && CAMP.k === CAMP.n - 1; }
  function corrono(){ return P.filter(function(p){ return !p.off; }).sort(function(a, b){ return (a.bot ? 1 : 0) - (b.bot ? 1 : 0); }); } // prima le persone
  function primo(){ return campClassifica(CAMP.k); }
  function auto(m, c, x){ return AU + x + m + (x === "o" ? "" : "-" + c) + ".webp" + VA; }
  function inPrimo(q){ return q === "dopo" ? [] : corrono().slice(0, T[q].auto.length); }
  function sfondi(q){ var g = q === "gara" ? "g" : "c", F = [D + g + "0.jpg" + V, D + g + "1.jpg" + V, D + "sb.jpg" + V]; if(q !== "gara") F.push(D + "coppa.webp" + V, AU + "scintille.webp" + VA); if(q === "primo") F.push(D + "k0.jpg" + V, D + "k1.jpg" + V); return F; }
  function lista(q){
    var U = sfondi(q); inPrimo(q).forEach(function(p){ U.push(D + "s" + p.c + ".jpg" + V, auto(p.m, p.c, "o"), auto(p.m, p.c, "v")); U = U.concat(giranti(p.m)); });
    if(q === "dopo"){ var d = primo()[0].d; U.push(D + "s" + d.c + ".jpg" + V, auto(d.m, d.c, "o"), auto(d.m, d.c, "v")); U = U.concat(giranti(d.m)); }
    corrono().forEach(function(p){ U.push(auto(p.m, p.c, "p")); }); return U;
  }
  function kPista(k){ return "k-" + PISTE[k].n.toLowerCase().replace(/[^a-z]/g, ""); }
  function breveS(){ return FORMATI[formato].indexOf("quali") > 0; } // la qualifica dopo le prove ha la scena breve
  function voceNome(n){ var a = VOCI.nome(n), t = "t-" + a.slice(2); return a && VOCI.ha(t) ? t : a; }
  function kSess(){ return {prove:"g-ifp1", quali:"g-ifq1", gara:"g-ifg1"}[FORMATI[formato][0]]; }
  function voci(){ // solo quelle che servono adesso
    if(typeof campOn === "undefined" || !PISTE[pista]) return []; var q = quale(), K = [kPista(pista), kSess()].concat(breveS() ? "g-ibq1" : []);
    if(q === "gara") return K.concat(["g-ip1", "g-ipN1", "g-ig1", "g-ig2"]);
    if(q === "primo") return K.concat(["g-ic1", "g-icN1", "g-if1"], CAMP.n === 10 ? ["g-icb1", "g-icb2"] : ["g-ica1", "g-ica2"]);
    if(CAMP.k >= CAMP.n) return []; return K.concat(["g-ipN1", "g-itN1", voceNome(primo()[0].d.n)], ultima() ? ["g-iu1", "g-iu2", "g-if1"] : ["g-ih" + (CAMP.k + 1)]).filter(Boolean);
  }
  /* in sala, dopo le immagini del podio (che comprendono le stesse auto): due file alla volta, solo quelli di questa partita */
  function sospendi(){ for(var u in imm) if(!imm[u].ok){ imm[u].onload = imm[u].onerror = null; imm[u].src = ""; delete imm[u]; } } // comincia una sessione: quello che non è arrivato si richiede dopo
  function carica(u){ var m = imm[u] = new Image(); m.decoding = "async"; m.onload = function(){ m.ok = 1; }; m.onerror = function(){ m.ok = -1; m.da = Date.now(); }; m.src = u; }
  function musiche(q){ return breveS() && q !== "gara" ? [T[q].f, T.breve.f] : [T[q].f]; }
  var senzaM = false; // la musica non è arrivata: la barra non la aspetta più
  function resta(){ if(campOn && CAMP.k >= CAMP.n) return 0; var U = lista(quale()); return U.filter(function(u){ return !imm[u] || !imm[u].ok; }).length / U.length + (plaK !== chiaveP() ? .05 : 0) + (!senzaM && window.fetch && musiche(quale()).some(function(f){ return !mus[f]; }) ? .05 : 0); }
  function scarica(tanti){
    if(corre || campOn && CAMP.k >= CAMP.n) return; var q = quale(), M = musiche(q), f = M.filter(function(x){ return !mus[x]; })[0], U = lista(q), n = 0, k; for(k in imm) if(U.indexOf(k) < 0) delete imm[k];
    if(f && window.fetch && Date.now() - chiesto > 15000){ chiesto = Date.now(); fetch("lib/musiche/" + f + ".mp3" + V).then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(function(b){ for(k in mus) if(M.indexOf(k) < 0) delete mus[k]; mus[f] = b; chiesto = 0; senzaM = false; }).catch(function(){ senzaM = true; }); return; }
    if(prepara()) return;
    U.some(function(u){ var m = imm[u]; if(!m || m.ok === -1 && Date.now() - m.da > 15000){ carica(u); n++; } return n >= (tanti || 2); });
  }

  /* ---------- le schermate ---------- */
  function img(u, c, st){ return '<img src="' + u + '" alt="" class="' + (c || "f") + '"' + (st ? ' style="' + st + '"' : "") + ">"; }
  function nm(t, col){ return '<span class="nm" data-l="' + esc(t) + '"><b style="color:' + col + '"><i>' + esc(t) + "</i></b><b><i>" + esc(t) + "</i></b></span>"; }
  function circuito(q){
    var r = recDi(pista, vel, diff), lv = PISTE[pista].lv, u = "", i, cu = q === "gara" ? "Il circuito" : ultima() ? "Ultima gara" : "Gara " + (CAMP.k + 1) + " di " + CAMP.n; for(i = 0; i < 5; i++) u += '<u class="' + (i < lv ? "p" : "") + '"></u>';
    return '<div class="sc ci"><div class="pi"><canvas></canvas></div><div class="velo"></div>' + (q === "gara" ? '<div class="te t0"><span class="cu">Benvenuti al</span>' + nm("Gran Premio", "#7f93ff") + "<br>" + nm("di·vano", "#ffb524") + "</div>" : "") +
      '<div class="te t1"><span class="cu">' + cu + "</span>" + nm(PISTE[pista].n, q === "gara" ? "#7f93ff" : "#ffb524") + '<span class="da"><span><small>Giri</small>' + GIRI + "</span><span><small>Si corre</small>" + (giorno ? "Di giorno" : "Di notte") + '</span><span><small>Difficoltà</small>' + u + "</span>" + (r ? "<span><small>Record di " + esc(r[2]) + "</small>" + recTesto(r) + "</span>" : "") + "</span></div></div>";
  }
  function vicino(k, m, c, testo, sec){ return '<div class="sc vi ' + k + '">' + img(D + "sb.jpg" + V, "f spe") + img(D + "s" + c + ".jpg" + V, "f acc") + '<div class="au">' + img(auto(m, c, "o"), "spe") + img(auto(m, c, "v"), "acc") + ruote(m, sec || 1.05) + '</div><div class="velo acc"></div><div class="te">' + testo + "</div></div>"; }
  function schiera(q, breve){ // file di auto sotto il portale, le persone davanti. Terra = dove toccano, in rem; col campionato al centro davanti c'è la coppa
    var L = corrono(), camp = q !== "gara", F = camp ? [[2, 27, 50.4, [28]], [4, 19, 46.4, [18, 38]], [6, 14.8, 43, [13, 27.5, 42]]] : [[3, 28, 50.4, 29], [4, 20, 46, 21.5], [5, 15.2, 43.2, 16.4]], righe = [], i = 0, h = "", se = {prove:["Si comincia con le", "Prove libere"], quali:["Si comincia con la", "Qualifica"], gara:["Tutto pronto per la", "Gara"]}[FORMATI[formato][0]], g = camp ? "c" : "g";
    if(breve) se = ["Adesso tocca alla", "Qualifica"];
    F.forEach(function(f){ var a = L.slice(i, i + f[0]); i += f[0]; if(a.length) righe.unshift([f, a]); });
    righe.forEach(function(r){ var k = r[0][1], n = r[1].length; r[1].forEach(function(p, j){ var x = 50 + (camp ? (j % 2 ? 1 : -1) * r[0][3][j >> 1] : (j - (n - 1) / 2) * r[0][3]); h += img(auto(p.m, p.c, "p"), "", "left:" + (x - k * .502).toFixed(2) + "rem;top:" + (r[0][2] - k * .373).toFixed(2) + "rem;width:" + k + "rem;height:" + (k * .418).toFixed(2) + "rem"); }); });
    if(camp){ h += img(D + "coppa.webp" + V, "", "left:42.6rem;top:32.2rem;width:14.8rem;height:18.5rem"); [9, 27, 73, 91].forEach(function(x, i){ h += '<div class="fo" style="left:' + (x - 5.3) + "rem;top:" + (i % 3 ? 20 : 22) + 'rem;transform:scale(.8)">' + img(AU + "scintille.webp" + VA, "") + "</div>"; }); }
    return '<div class="sc gr"><div class="f zo">' + img(D + g + "0.jpg" + V, "f spe") + '<div class="f acc">' + img(D + g + "1.jpg" + V) + h + '</div></div><div class="so acc"><span class="cu">' + se[0] + "</span><b>" + se[1] + '</b></div><div class="f lampo"></div></div>';
  }
  function calendario(){
    var n = CAMP.n, cinque = n === 5, h = '<div class="sc ca"><h2>Il calendario</h2>', i, x, y, L = cinque ? 28.4 : 17.6, H = cinque ? 20 : 20.4, m = cinque ? 12.6 : 11.6; // cinque: tre sopra e due sotto; dieci: due file
    for(i = 0; i < n; i++){ x = cinque ? (i < 3 ? 6 + i * 29.8 : 20.9 + (i - 3) * 29.8) : 4 + i % 5 * 18.6; y = (cinque ? i < 3 : i < 5) ? 11.4 : 11.4 + H + 1.4;
      h += '<div class="ta" style="left:' + x + "rem;top:" + y + "rem;width:" + L + "rem;height:" + H + 'rem"><b>' + (i + 1) + '</b><canvas width="' + (cinque ? 520 : 320) + '" height="' + (cinque ? 275 : 250) + '" style="height:' + m + 'rem"></canvas><span>' + esc(CAMP.L[i]) + "</span></div>"; }
    return h + "</div>";
  }
  function sagoma(c, nome){ // il giro della pista, d'oro
    var k = -1, x = c.getContext("2d"), a = 1e9, b = 1e9, A = 0, B = 0, R, f, i; PISTE.forEach(function(p, j){ if(p.n === nome) k = j; }); if(k < 0) return; R = CORSE.geo(k).R;
    for(i = 0; i < R.length; i++){ a = Math.min(a, R[i].x); A = Math.max(A, R[i].x); b = Math.min(b, R[i].y); B = Math.max(B, R[i].y); }
    f = Math.min((c.width - 34) / (A - a), (c.height - 34) / (B - b)); x.translate(c.width / 2 - (a + A) / 2 * f, c.height / 2 - (b + B) / 2 * f); x.beginPath(); for(i = 0; i < R.length; i += 2) x[i ? "lineTo" : "moveTo"](R[i].x * f, R[i].y * f); x.closePath(); x.lineJoin = "round";
    x.strokeStyle = "rgba(255,181,36,.25)"; x.lineWidth = 20; x.stroke(); x.strokeStyle = "#ffc14a"; x.lineWidth = 8; x.stroke(); x.strokeStyle = "#fff3d6"; x.lineWidth = 2.5; x.stroke();
  }
  /* la pista vera, copiata dal fondo della gara, coi bordi che sfumano nel buio. Si prepara in sala appena #fondo è pronto: così all'inizio della presentazione non c'è niente da disegnare */
  var pla = null, plaK = "";
  function chiaveP(){ return pista + "," + fondo.width + "," + giorno; }
  function prepara(){ // misure in rem x 16: la pista (84 x 52,07) ridotta a 0,9 e girata di 6 gradi, poi inclinata di 50 una riga alla volta, vista da 120 rem
    var c, a, x, q = chiaveP(), k = fondo.width / CORSE.W, U = 16, g6 = -Math.PI / 30, sn = Math.sin(50 * Math.PI / 180), cs = Math.cos(50 * Math.PI / 180), l = 81 * U, h = 56 * U, j, d, y, y1, z; if(plaK === q || pulita !== q) return false;
    a = document.createElement("canvas"); a.width = l; a.height = h; x = a.getContext("2d"); x.translate(l / 2, h / 2); x.rotate(g6); x.scale(.9 * U, .9 * U); x.translate(-42, -26.035); x.drawImage(fondo, CORSE.SX * k, 0, fondo.width - CORSE.SX * k, fondo.height, 0, 0, 84, 52.07);
    function sfuma(g, m){ g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(m, "#000"); g.addColorStop(1 - m, "#000"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 84, 52.07); }
    x.globalCompositeOperation = "destination-in"; sfuma(x.createLinearGradient(0, 0, 84, 0), .05); sfuma(x.createLinearGradient(0, 0, 0, 52.07), .08);
    function riga(j){ d = j / U + 4 - 28.125; return 120 * (d + 4.59) / (120 * cs + d * sn); }
    c = pla = pla || document.createElement("canvas"); c.width = 100 * U; c.height = 42 * U; x = c.getContext("2d");
    for(j = 0; j < c.height; j++){ y = riga(j); y1 = riga(j + 1); if(y * U < -h / 2 || y1 * U > h / 2) continue; z = 120 / (120 - (y + y1) / 2 * sn); x.drawImage(a, 0, y * U + h / 2, l, (y1 - y) * U, (50 + 4 * z) * U - l / 2 * z, j, l * z, 1); }
    plaK = q; return true;
  }
  function plastico(e){ var c = e.querySelector(".pi canvas"); if(plaK !== chiaveP()){ disegnaPista(); prepara(); } if(c && pla) c.parentNode.replaceChild(pla, c); }
  function stringi(e){ [].forEach.call(e.querySelectorAll(".nm"), function(n){ n.style.fontSize = ""; var w = n.offsetWidth, l = (n.parentNode.parentNode.className.indexOf("vi") >= 0 ? 34 : 56) * parseFloat(getComputedStyle(document.documentElement).fontSize); if(w > l) n.style.fontSize = (8.6 * l / w * .985).toFixed(2) + "rem"; }); [].forEach.call(e.querySelectorAll(".ta span"), function(n){ n.style.fontSize = Math.min(1.7, 1.7 * 16.4 / larghezza(n.textContent, 1.7)).toFixed(2) + "rem"; }); }

  /* ---------- lo svolgimento ---------- */
  function qui(id){ return id === N && corre && fase === "sigla"; }
  function zittaM(sec){ if(!sorg) return; var n = AC.currentTime; try{ vol.gain.cancelScheduledValues(n); vol.gain.setValueAtTime(vol.gain.value, n); vol.gain.linearRampToValueAtTime(0, n + sec); sorg.stop(n + sec + .05); }catch(e){} sorg = null; }
  /* via tutto. La TV torna libera prima dei semafori */
  function ferma(){ N++; tim.forEach(clearTimeout); tim = []; if(!corre) return; corre = false; zittaM(.35); azzittisci(); if(window.ROMBI && AC) ROMBI.zitto(AC); buf = null; poi = null; if(el && el.parentNode) el.parentNode.removeChild(el); el = null; $("#indietro").hidden = false; }
  function chiudi(saltata){ if(!corre) return; var f = poi; if(!saltata) sorg = null; ferma(); if(!umani().length){ aSala(); return; } f(); musica(); }
  function salta(){ if(!corre) return false; chiudi(true); return true; }
  /* mostra la presentazione, poi chiama fatto(). Se le immagini non sono arrivate, fatto() subito */
  function mostra(fatto, breve){
    var q = quale(), t = breve ? T.breve : T[q], F = breve ? sfondi(q).filter(function(u){ return !/\/(sb|k0|k1)\.jpg/.test(u); }) : sfondi(q), id, da = Date.now(), I, chiuse = 0, h = "";
    if(corre) return; if(!corrono().length || F.some(function(u){ return !imm[u] || imm[u].ok !== 1; })) return fatto();
    ferma(); id = N; corre = true; poi = fatto; fase = "sigla"; sceglie = false; pausa = null;
    el = document.createElement("div"); el.id = "sigla"; el.className = q === "gara" ? "" : "camp"; $("#stage").insertBefore(el, $("#griglia"));
    if(breve) h = ""; else if(t.coppa != null) h += '<div class="sc cp"><div class="f zo">' + img(D + "k0.jpg" + V, "f spe") + img(D + "k1.jpg" + V, "f acc") + '</div><div class="velo acc"></div><div class="te"><span class="cu">Campionato</span>' + nm(CAMP.n + " gare", "#ffb524") + '<span class="pu">Una sola coppa</span></div></div>' + calendario();
    if(!breve){ h += circuito(q); inPrimo(q).forEach(function(p, i){ h += vicino("v" + i, p.m, p.c, nm(p.name, COL[p.c])); });
    if(q === "dopo"){ var C = primo(), a = C[0], b = C[1], x = b ? a.t - b.t : 0; h += vicino("v0", a.d.m, a.d.c, '<span class="cu">In testa al campionato</span>' + nm(a.d.n, "#ffb524") + '<span class="pu">' + a.t + (a.t === 1 ? " punto" : " punti") + (b ? x ? ", " + x + " più di " + esc(b.d.n) : ", come " + esc(b.d.n) : "") + "</span>", 2.1); } }
    el.innerHTML = h + schiera(q, breve) + LOGO; $("#pan").hidden = true; $("#indietro").hidden = true; stringi(el); avvisa(); musica(); preparaVoci();
    I = [].slice.call(el.querySelectorAll("img")); I.forEach(function(m){ function ok(){ chiuse++; } if(m.decode) m.decode().then(ok, ok); else if(m.complete) ok(); else m.onload = m.onerror = ok; });
    if(mus[t.f] && AC && !muto) try{ var z = AC.decodeAudioData(mus[t.f].slice(0), function(b){ if(id === N) buf = b; }, function(){}); if(z && z.catch) z.catch(function(){}); }catch(x){}
    // prima si vede il nero col logo, poi si mette la pista, di solito già pronta dalla sala
    vista(function(){ if(!qui(id)) return; if(povera) corrono().forEach(vestita); if(breve) disegnaPista(); else plastico(el); [].forEach.call(el.querySelectorAll(".ta canvas"), function(c, i){ sagoma(c, CAMP.L[i]); }); el.querySelector(".sc").className += " pre";
      (function aspetta(){ if(!qui(id)) return; var pronto = chiuse >= I.length && (buf || muto || !AC || AC.state !== "running" || !mus[t.f]) && Date.now() - da > (breve ? 450 : 900);
        if(!pronto && Date.now() - da < 4000) return setTimeout(aspetta, 60); vista(function(){ if(qui(id)) via(breve ? "breve" : q, t, id); }); })(); });
  }
  /* se la TV resta indietro (due volte di fila oltre 28 ms a fotogramma) gli sfondi si fermano dove sono: tutto il resto va avanti a tempo */
  function sorveglia(id){ var u = 0, n = 0, z = 0, male = 0; requestAnimationFrame(function giro(x){ if(!qui(id)) return; if(u){ n++; z += Math.min(200, x - u); } u = x; if(n === 40){ male = z / n > 28 ? male + 1 : 0; n = z = 0; if(male === 2){ el.className += " calma"; return; } } requestAnimationFrame(giro); }); }
  function via(q, t, id){
    var e = el, w0 = Date.now() + 50, suona = !muto && AC && AC.state === "running", S = function(c){ return e.querySelector(c); }, ora = null, ci = S(".ci"), gr = S(".gr"), kS = kSess(), n10 = campOn && CAMP.n === 10;
    function a(s, f){ tim.push(setTimeout(function(){ if(qui(id)) f(); }, Math.max(0, w0 + s * 1000 - Date.now()))); }
    function cl(x, c){ x.className = x.className.replace(/ (pre|on|vai|lunga|breve|luce|z\d|fuoco)\b/g, "") + (c ? " " + c : ""); }
    function va(s, x, c){ if(s > .7) a(s - .6, function(){ cl(x, "pre" + (/^z/.test(c) ? " " + c : "")); }); a(s, function(){ var p = ora; ora = x; cl(x, "on" + (c ? " " + c : "")); if(p && p !== x) cl(p, ""); }); }
    function voce(s, k){ if(/^g-i[pc]N1$/.test(k) && !VOCI.ha(kPista(pista))) return; /* «Si corre sul circuito» senza il nome registrato resterebbe a metà */ if(k && VOCI.ha(k)) a(Math.max(0, s - .35), function(){ if(!muto) speaker([k], Math.max(0, w0 / 1000 + s - Date.now() / 1000)); }); }
    function rombo(s, m, g){ a(s, function(){ if(!muto && AC && AC.state === "running" && window.ROMBI) ROMBI.senti(AC, USC, m, g); }); }
    function lampo(){ var x = S(".lampo"); if(povera) return; x.className = "f lampo"; void x.offsetWidth; x.className = "f lampo si"; }
    if(!povera) corrono().forEach(function(p, i){ a(1.6 + i * .25, function(){ vestita(p); }); }); // le auto per la pista, una alla volta: tutte insieme al via bloccavano il passaggio ai semafori
    if(suona && buf){ sorg = AC.createBufferSource(); vol = AC.createGain(); vol.gain.value = VOL; sorg.buffer = buf; sorg.connect(vol); vol.connect(USC); sorg.start(AC.currentTime + .05, t.da || 0); if(t.da){ vol.gain.setValueAtTime(0, AC.currentTime); vol.gain.linearRampToValueAtTime(VOL, AC.currentTime + .12); vol.gain.setTargetAtTime(VOL * .45, AC.currentTime + 2.4, .05); vol.gain.setTargetAtTime(VOL, AC.currentTime + 3.3, .04); } /* la frase è più lunga di quella per cui la musica è montata */ }
    azzittisci(); musica(); if(!povera) sorveglia(id);
    if(q === "gara"){ voce(.5, "g-ip1"); voce(4.1, "g-ipN1"); voce(8.1, "g-ig1"); voce(9.9, "g-ig2"); voce(12.6, kS); a(1.2, function(){ S(".t0").className += " si"; }); a(5.3, function(){ S(".t0").className = "te t0 no"; }); }
    if(q === "primo"){
      var cp = S(".cp"), ca = S(".ca"), Q = e.querySelectorAll(".ta"); va(0, cp, "vai"); a(t.l, function(){ cl(cp, "on vai luce"); }); voce(.5, "g-ic1"); voce(4.2, n10 ? "g-icb1" : "g-ica1"); voce(5.35, n10 ? "g-icb2" : "g-ica2"); va(t.cal, ca);
      [].forEach.call(Q, function(c, i){ a(t.cal + i * (n10 ? .5 : 1), function(){ c.className = "ta v"; suono("luce"); }); }); a(13, function(){ Q[0].className = "ta v ora"; }); voce(12.2, "g-icN1"); voce(18.5, "g-if1"); voce(20.4, kS);
    }
    if(q === "dopo"){ if(ultima()){ voce(.8, "g-iu1"); voce(5.2, "g-iu2"); } else voce(.8, "g-ih" + (CAMP.k + 1)); voce(2.4, "g-ipN1"); voce(8.3, "g-itN1"); var d = primo()[0].d, v0 = S(".v0"); voce(t.tl + .05, voceNome(d.n)); if(!povera) va(t.testa, v0, "z1"); else va(t.testa, v0); if(!povera) a(t.testa + 1, function(){ cl(v0, "on z2"); }); a(t.tl, function(){ cl(v0, "on lunga luce"); }); rombo(t.tl + .5, d.m, .3); voce(12.4, ultima() ? "g-if1" : kS); }
    if(q === "breve") voce(.75, "g-ibq1");
    if(ci){ va(t.pista, ci, q === "primo" ? "breve" : ""); voce(t.n + .05, kPista(pista)); a(t.n, function(){ S(".t1").className += " si"; }); }
    if(t.auto){ // tanti stacchi quanti i battiti: se le auto sono meno, prima i dettagli al buio
      var A = inPrimo(q), m = t.auto.length, vuoti = m - A.length; t.auto.forEach(function(s, i){ var j = Math.max(0, i - vuoti), x = S(".v" + j); if(i < vuoti){ va(s, x, povera ? "" : "z" + i % 3); return; } va(s, x); a(s + t.passo * .8, function(){ cl(x, "on luce"); }); rombo(s + .02, A[j].m, .26); });
    }
    va(t.griglia, gr, "vai"); a(t.griglia + .5, function(){ cl(gr, "on vai luce"); lampo(); }); a(t.h, function(){ if(gr.querySelector(".fo")) gr.className += " fuoco"; lampo(); });
    a(t.fine, function(){ chiudi(false); });
  }
  return {mostra:mostra, scarica:scarica, resta:resta, sospendi:sospendi, salta:salta, ferma:ferma, tempi:T, voci:voci, attivo:function(){ return corre; }};
})();
