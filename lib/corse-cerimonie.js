/* GRAN PREMIO DI·VANO, le parti da vedere: presentazione della griglia (piloti, foto, voce), semaforo, bandiera, podio e classifiche.
   Usa le variabili di tv.html, si carica prima. Solo sintassi vecchia e animazioni di transform/opacity (browser delle TV). */
(function(){ var s = document.createElement("style"); s.textContent = [
/* bollino con foto o iniziale */
".av{display:inline-block;border-radius:50%;background-size:cover;background-position:center;text-align:center;color:#120d2b;font-weight:700;overflow:hidden}",
/* presentazione della griglia */
"#griglia{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;background:linear-gradient(#1b1e5c,#0d0f2e 70%)}#griglia .logo{position:absolute;left:0;width:100%;top:2rem;z-index:2}",
"#griglia .rag{position:absolute;left:0;top:0;width:100%;height:100%;background:radial-gradient(ellipse at 50% 35%,#1b1e5c,#07081c 70%)}",
"#griglia .sc{position:absolute;left:0;top:0;width:100%;height:42.5rem;overflow:hidden;background:#07060c}",
"@font-face{font-family:GrigliaNome;src:url(lib/griglia-nome.woff2) format('woff2');font-display:swap}@font-face{font-family:GrigliaCorsivo;src:url(lib/griglia-corsivo.woff2) format('woff2');font-display:swap}",
/* un pilota: filmato (o immagine ferma) a tutta larghezza, a sinistra nome e posto. Il nome prima si colora, poi diventa bianco. Solo transform e opacity */
"#griglia .ca{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;transition:opacity .22s}#griglia .via .ca{opacity:0}#griglia .ferma{position:absolute;left:0;top:0;width:100rem;height:42.5rem;background-size:100% 100%;opacity:0}#griglia .ferma.si{opacity:1;animation:entraP .5s ease-out,vicino 7s linear both;transform-origin:69% 40%}#griglia video{position:absolute;left:0;top:0;width:100rem;height:42.5rem;object-fit:cover;opacity:0;transition:opacity .35s}#griglia video.si{opacity:1}",
"@keyframes entraP{from{opacity:0}to{opacity:1}}@keyframes vicino{from{transform:scale(1)}to{transform:scale(1.06)}}@keyframes scopre{from{transform:translateX(-101%)}to{transform:none}}@keyframes ricopre{from{transform:translateX(101%)}to{transform:none}}@keyframes scorre{from{transform:translateX(3rem)}to{transform:translateX(-3rem)}}",
"#griglia .gn{position:absolute;left:0;top:8rem;width:56rem;height:27rem;overflow:hidden;opacity:.1;-webkit-mask-image:linear-gradient(90deg,#000 62%,transparent 92%);mask-image:linear-gradient(90deg,#000 62%,transparent 92%)}#griglia .gn span{position:absolute;left:3rem;top:0;font:900 27rem/27rem GrigliaNome,Arial Black,sans-serif;white-space:nowrap;text-transform:uppercase;animation:scorre 7s linear both}",
"#griglia .te{position:absolute;left:6rem;bottom:6rem;width:41rem;text-align:left;white-space:nowrap}#griglia .te .av{animation:entraP .5s .25s ease-out both;border:.25rem solid #fff;box-sizing:border-box}#griglia .cu{display:block;font:400 4.6rem/5rem GrigliaCorsivo,Georgia,serif;margin:.7rem 0 -.2rem .2rem;animation:entraP .5s .3s ease-out both}",
"#griglia .no{position:relative;display:inline-block;font:900 8rem/1.12 GrigliaNome,Arial Black,sans-serif;text-transform:uppercase;overflow:hidden;vertical-align:top}#griglia .no b{display:block;overflow:hidden;font-weight:900;animation:scopre .5s .15s cubic-bezier(.2,.8,.3,1) both}#griglia .no b i{display:block;font-style:normal;animation:ricopre .5s .15s cubic-bezier(.2,.8,.3,1) both}#griglia .no b+b{position:absolute;left:0;top:0;width:100%;color:#fff;animation-delay:.6s}#griglia .no b+b i{animation-delay:.6s}",
"#griglia .po{display:block;min-height:3.6rem;margin-top:.5rem;font:600 3rem/3.6rem 'Saira Semi Condensed',Fredoka,sans-serif;font-variant-numeric:tabular-nums;color:#fff;animation:entraP .5s .7s ease-out both}",
/* a coppie (tante auto): due immagini ferme affiancate */
"#griglia .due .ca{width:50rem}#griglia .due .ca.b{left:50rem}#griglia .due .ferma{left:-43rem}#griglia .due .te{left:2.6rem;bottom:1.8rem;width:44.8rem}#griglia .due .ombra{position:absolute;left:0;bottom:0;width:100%;height:24rem;background:linear-gradient(rgba(5,4,10,0),rgba(5,4,10,.92))}#griglia .due .no{font-size:5.4rem}#griglia .due .cu{font-size:3.6rem;line-height:4rem;margin-top:.4rem}",
/* sotto, la griglia vera che scorre dall'ultimo al primo */
"#griglia .st{position:absolute;left:0;top:42.5rem;width:100%;height:13.75rem;background:#0a0b1e}#griglia .fi{position:absolute;left:45rem;top:0;height:100%;white-space:nowrap;transition:transform .55s cubic-bezier(.3,.8,.3,1)}",
"#griglia .pz{position:absolute;top:1.1rem;width:9.4rem;height:5rem;opacity:.35;transition:opacity .3s,transform .3s}#griglia .pz.gi{top:6.6rem}#griglia .pz:after{content:'';position:absolute;right:-.5rem;top:.3rem;width:.9rem;height:4.4rem;border:.22rem solid rgba(223,227,255,.6);border-left:0;box-sizing:border-box}#griglia .pz.on{opacity:1}#griglia .pz.ora{transform:scale(1.14)}#stage #griglia .pz canvas{left:.8rem;top:-.2rem;width:7.6rem;height:5.2rem}#griglia .pz b{position:absolute;left:-1.2rem;top:1.6rem;width:1.8rem;text-align:right;font-size:1.3rem;color:#cfc6ff}",
/* semaforo */
"#luci .sem{display:inline-block;background:#0a0b2a;border-radius:2.4rem;padding:1.4rem 1.6rem}#luci .sem i{display:inline-block;position:relative;width:7rem;height:7rem;border-radius:50%;margin:0 .7rem;background:#23265f;vertical-align:middle}#luci .sem i.si:after{content:'';position:absolute;left:0;top:0;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 40% 35%,#ff9db8,#ff3d72 45%,#e01e55);animation:accendi .22s ease-out}",
"#luci .vvv{display:inline-block;font-size:15rem;line-height:16rem;font-weight:700;color:#fff;text-shadow:0 .5rem 0 #ff3d72,0 1rem 3rem rgba(5,6,30,.8);animation:vvv .95s cubic-bezier(.2,1.5,.4,1) forwards}",
"@keyframes accendi{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}@keyframes vvv{0%{transform:scale(.3);opacity:0}25%{transform:scale(1.06);opacity:1}40%,72%{transform:none;opacity:1}100%{transform:scale(1.5);opacity:0}}",
/* arrivo (Samu, 22/12): mai sopra la pista, c'è chi sta ancora correndo. La bandiera a scacchi sventola nella riga della classifica e lì resta */
".row s.ba{position:absolute;right:.05rem;top:.1em;width:.42em;height:.26em;font-size:1em;border-radius:.12em;background-color:#fff;background-image:linear-gradient(45deg,#14163f 25%,transparent 25%,transparent 75%,#14163f 75%),linear-gradient(45deg,#14163f 25%,transparent 25%,transparent 75%,#14163f 75%);background-size:.13em .13em;background-position:0 0,.065em .065em;transform-origin:0 50%;animation:sventola .3s ease-in-out 8 alternate}",
"@keyframes sventola{from{transform:skewY(-9deg) scaleX(1)}to{transform:skewY(9deg) scaleX(.88)}}",
".row:after{content:'';position:absolute;left:0;top:0;width:100%;height:100%;background:#a96bff;opacity:0}.row.vel:after{animation:lampo 1.3s ease-out}.row.sale:after{background:#14d494;animation:lampo .8s ease-out}.row.arrivo:after{background:#ffa41b;animation:lampo 1.3s ease-out}@keyframes lampo{0%{opacity:.75}100%{opacity:0}}",
/* classifica finale «Notturna» (scelta di Samu, 22/12): fondo buio coi riflettori, podio al centro con le tre auto in 3D, gli altri sotto; si scopre dall'ultimo al primo.
   Posti in rem assoluti, così sta uguale su ogni TV. Tutto fermo dopo l'ingresso: si animano solo transform e opacity */
".notte{position:absolute;left:0;top:0;width:100%;height:100%;background:radial-gradient(60rem 26rem at 50% 32rem,#27348f 0,#141b52 45%,rgba(8,11,34,0) 100%),linear-gradient(#070a22,#0b1036 60%,#060819)}.notte i{position:absolute;left:0;top:0;width:100%;height:36rem;background:conic-gradient(from 180deg at 50% -6rem,rgba(150,175,255,.3) 0,rgba(150,175,255,.16) 9deg,rgba(150,175,255,0) 17deg,rgba(150,175,255,0) 24deg,rgba(150,175,255,.13) 31deg,rgba(150,175,255,0) 40deg,rgba(150,175,255,0) 320deg,rgba(150,175,255,.13) 329deg,rgba(150,175,255,0) 336deg,rgba(150,175,255,0) 343deg,rgba(150,175,255,.16) 351deg,rgba(150,175,255,.3) 360deg);-webkit-mask-image:linear-gradient(#000 40%,transparent)}.notte~*{position:relative}",
".pan .notte+.logo{padding-top:1.1rem;font-size:1.6rem}.pan #esito.gara{position:absolute;left:0;top:0;width:100%;height:100%}.pan #esito.gara h1{position:absolute;left:0;top:5.2rem;width:100%;margin:0;font-size:4.2rem;line-height:4.3rem;white-space:nowrap}#esito h1 small{display:block;font-size:1.5rem;line-height:1.8rem;letter-spacing:.35em;padding-left:.35em;color:#ffb84a;text-transform:uppercase}",
"#podio{position:absolute;left:0;top:0;width:100%;height:100%}#podio .g{position:absolute;width:29rem}#podio .g1{left:35.5rem}#podio .g2{left:6rem}#podio .g3{left:65rem}#podio .bl{position:absolute;left:0;top:0;width:100%;height:100%;border-top:.22rem solid;background:linear-gradient(#3a4ab2,#141c54 40%,#0c1138);transform-origin:50% 100%;animation:cresce .5s cubic-bezier(.3,1.2,.5,1) both}",
"#podio .fo3{position:absolute;left:50%;bottom:100%;width:26rem;height:15.6rem;margin:0 0 -2.9rem -13rem;animation:salePi .55s cubic-bezier(.3,1.3,.5,1) both}#podio .g1 .fo3{width:27.4rem;height:16.44rem;margin:0 0 -3.05rem -13.7rem}#stage #podio .fo3 canvas{left:0;top:0;width:100%;height:100%}#stage #podio .fo3 canvas.piatta{left:20%;top:34%;width:60%;height:auto}",
"#podio .n{position:absolute;left:0;top:0;width:100%;height:100%;white-space:nowrap;animation:sfuma .4s ease-out both}#podio .n>b{position:absolute;left:1.3rem;bottom:.4rem;font-size:6.6rem;line-height:6.6rem;font-weight:700}#podio .g1 .n>b{font-size:8.6rem;line-height:8.4rem;color:#ffb84a}#podio .n div{position:absolute;right:1.4rem;bottom:.6rem;text-align:right}#podio u{display:block;text-decoration:none}#podio .n u{font-size:1.75rem;line-height:1.9rem;font-weight:600}#podio .n strong{display:block;font-size:3rem;line-height:3rem;font-weight:700}#podio .g1 .n u{font-size:2.2rem;line-height:2.5rem}#podio .g1 .n strong{font-size:4rem;line-height:4rem}#podio .n .kmh{display:block;font-size:1.45rem;line-height:1.8rem;min-height:1.8rem}",
/* velocità di punta: chi ha la più alta ce l'ha in azzurro */
"#podio .kmh{font-weight:700;color:#fff}#podio .kmh i{font-style:normal;font-size:.68em;font-weight:600;color:#aab6f5}#podio .kmh.top{color:#5cd0ff}",
"#podio .r{position:absolute;width:29rem;height:3.5rem;line-height:3.5rem;background:rgba(125,145,255,.13);text-align:left;white-space:nowrap;overflow:hidden;animation:riga .4s cubic-bezier(.2,.9,.3,1) both}#podio .r>*{position:absolute;top:0}#podio .r>b{left:0;width:2.8rem;text-align:center;font-size:1.7rem;font-weight:700}#podio .r>i{left:2.9rem;width:.3rem;height:100%}#stage #podio .r canvas{left:3.7rem;top:.6rem;width:3.4rem;height:2.34rem}#podio .r u{left:7.6rem;font-size:1.4rem;font-weight:600;max-width:6.4rem;overflow:hidden;text-overflow:ellipsis}#podio .r .kmh{right:8.2rem;font-size:1.25rem}#podio .r strong{right:.9rem;font-size:2.15rem;font-weight:700}",
"#podio .fa{position:absolute;top:48.4rem;width:29rem;height:3rem;line-height:3rem;padding:0 1.1rem;background:rgba(125,145,255,.13);text-align:left;font-size:1.35rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#podio .fa small{font-size:1.05rem;font-weight:600;color:#aab6f5;margin-right:.6rem}#podio .fa em{float:right;font-style:normal;font-size:2rem;margin-left:.6rem}#podio .fa em i{font-style:normal;font-size:.55em}#podio .fa.v{background:linear-gradient(90deg,#7a2bf0,#9c4dff)}#podio .fa.v small{color:#fff}#podio .fa.k em{color:#5cd0ff}#podio .fa.o em{color:#ffd21f}",
".fin .posto{animation:riga .4s cubic-bezier(.2,.9,.3,1) both;border-radius:0;background:rgba(125,145,255,.13)}",
"#vinc{transition:opacity .35s,transform .35s}#vinc.no{opacity:0;transform:scale(.8)}",
/* riepilogo della griglia, prima dei semafori */
"#griglia .rie{position:absolute;left:13rem;top:7.4rem;width:74rem}#griglia .rie h2{font-size:3.4rem;line-height:4rem;text-align:center;margin-bottom:1rem}#griglia .rie .ri{position:absolute;width:35.6rem;height:5.1rem;line-height:5.1rem;border-radius:1.2rem;background:#23265f;font-size:1.8rem;font-weight:700;text-align:left;white-space:nowrap;overflow:hidden;animation:riga .4s cubic-bezier(.2,.9,.3,1) both}#griglia .rie .ri b{display:inline-block;width:4.4rem;text-align:center;font-size:2.7rem}#griglia .rie .ri i{display:inline-block;width:.6rem;height:5.1rem;vertical-align:top;margin-right:1rem}#griglia .rie .ri .av{vertical-align:top;margin:.8rem 1rem 0 0}#stage #griglia .rie .ri canvas{left:auto;right:.8rem;top:1rem;width:4.5rem;height:3.1rem}#griglia .rie .ri u{display:inline-block;vertical-align:top;text-decoration:none}#griglia .rie .ri em{position:absolute;right:6rem;top:0;font-style:normal;font-size:2.4rem}#griglia .rie .ri.uno{background:#ffa41b;color:#14103a}",
"@keyframes cresce{from{transform:scaleY(0)}to{transform:none}}@keyframes salePi{from{opacity:0;transform:translateY(9rem) scale(.7)}to{opacity:1;transform:none}}@keyframes sfuma{from{opacity:0}to{opacity:1}}@keyframes riga{from{opacity:0;transform:translateX(5rem)}to{opacity:1;transform:none}}"
].join("\n"); document.head.appendChild(s); })();

function sfondoFoto(p){ return p.foto ? "background-image:url(" + p.foto + ")" : ""; } // la foto è già stata controllata in ricevi(): solo data:image in base64
function iniziale(p){ return p.name.charAt(0).toUpperCase(); }
function bollo(p, d){ return '<span class="av" style="width:' + d + "rem;height:" + d + "rem;line-height:" + d + "rem;font-size:" + (d * .56).toFixed(2) + "rem;background-color:" + COL[p.c] + ";color:" + SCRITTE[p.c] + ";" + sfondoFoto(p) + '">' + (p.foto ? "" : esc(iniziale(p))) + "</span>"; }
function autoSu(cs){ for(var i = 0; i < cs.length; i++){ var c = cs[i], p = byId(c.getAttribute("data-p")); if(!p) continue; var x = c.getContext("2d"); x.drawImage(AUTO.fa(p.m, p.c, 3), 0, 0, c.width, c.height); } }

/* ---------- voce: le registrazioni (lib/corse-voci); se mancano parla la TV, altrimenti il telefono di chi ospita; se non parla nessuno si vede tutto lo stesso ---------- */
var VOCE = {tv:null, id:0, fatto:null, on:[], usc:null}, FRASI = ["griglia", "vincitore", "ultimo"];
for(var iv = 1; iv <= 12; iv++) FRASI.push("p" + iv);
function preparaVoci(){ if(AC) VOCI.carica(AC, function(){ return FRASI.concat(P.map(function(p){ return VOCI.nome(p.name); }).filter(Boolean), CRONACA.tutte()); }); }
/* dice i pezzi uno dietro l'altro e restituisce quanto dura (0 = non può); i nomi senza registrazione si saltano */
function speaker(k, at){
  preparaVoci(); if(muto || !AC || AC.state !== "running" || !k.length || !VOCI.pezzo(k[0])) return 0;
  if(!VOCE.usc){ VOCE.usc = AC.createGain(); VOCE.usc.gain.value = 1.15; VOCE.usc.connect(USC); }
  var t = AC.currentTime + (at || 0), da = t;
  k.forEach(function(n){ var b = n && VOCI.pezzo(n), s; if(!b) return; s = AC.createBufferSource(); s.buffer = b; s.connect(VOCE.usc); s.start(t); t += b.duration + (n.charAt(0) === "p" ? .03 : .22); VOCE.on.push(s); s.onended = function(){ var i = VOCE.on.indexOf(s); if(i >= 0) VOCE.on.splice(i, 1); }; });
  if(window.ADMusica) ADMusica.duck(t - AC.currentTime); VOCE.fino = t; // finché parla, musica e motori restano sotto
  return t - da + (at || 0);
}
function azzittisci(){ VOCE.on.splice(0).forEach(function(s){ try{ s.onended = null; s.stop(); }catch(e){} }); VOCE.fino = 0; }
function vociTv(){ try{ return window.speechSynthesis && window.SpeechSynthesisUtterance ? speechSynthesis.getVoices().filter(function(v){ return /^it/i.test(v.lang); }) : []; }catch(e){ return []; } }
vociTv(); // la prima chiamata le fa caricare
function parla(testo, poi, pezzi){ // restituisce la durata se usa le registrazioni
  var id = ++VOCE.id, chiuso = false; function fine(){ if(chiuso || id !== VOCE.id) return; chiuso = true; poi(); }
  VOCE.fatto = fine; if(muto) return 0;
  azzittisci(); var d = speaker(pezzi || [], .35); if(d){ setTimeout(fine, d * 1000); return d; }
  function daTelefono(){ var h = capo(); if(h) manda(h.id, {t:"voce", x:testo, k:id}); }
  var v = vociTv(); if(!v.length || VOCE.tv === false){ daTelefono(); return 0; }
  try{ var u = new SpeechSynthesisUtterance(testo), partita = false; u.lang = "it-IT"; u.voice = v[0]; u.rate = 1.08; u.onstart = function(){ partita = true; }; u.onend = fine; speechSynthesis.cancel(); speechSynthesis.speak(u);
    setTimeout(function(){ if(!partita && id === VOCE.id){ VOCE.tv = false; speechSynthesis.cancel(); daTelefono(); } }, 900); }catch(e){ VOCE.tv = false; daTelefono(); }
  return 0;
}
function zitti(){ VOCE.id++; VOCE.fatto = null; azzittisci(); try{ if(window.speechSynthesis) speechSynthesis.cancel(); }catch(e){} var h = capo(); if(h) manda(h.id, {t:"voce", x:"", k:0}); }

/* ---------- presentazione della griglia ---------- */
var ORD = ["", "primo", "secondo", "terzo", "quarto", "quinto", "sesto", "settimo", "ottavo", "nono", "decimo", "undicesimo", "dodicesimo"], GRI = {k:0, t:0};
function al(n){ return (n === 8 || n === 11 ? "all'" : "al ") + ORD[n] + " posto"; }
function maiu(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
function detto(b, n){ // cosa dice la voce per un gruppo di posti
  var a = b[0], s;
  if(a.pos === 1) return n < 2 ? "In pista c'è " + a.p.name : "E in pole position: " + a.p.name + "!";
  if(b.length > 1) return maiu(al(a.pos)) + " " + a.p.name + ", " + al(b[1].pos) + " " + b[1].p.name;
  if(a.pos === 2) return "In prima fila, al secondo posto: " + a.p.name;
  s = a.pos % 2 ? " parte " : " troviamo "; return maiu(al(a.pos)) + s + a.p.name;
}
function pezzi(b){ var k = []; b.forEach(function(x){ k.push("p" + x.pos, VOCI.nome(x.p.name)); }); return k; }
function presenta(){
  preparaVoci(); disegnaPista(); // qui, a schermo fermo: così tra la griglia e i semafori non c'è l'attesa
  sess = "gara"; fissaOrdine(); fase = "griglia"; sceglie = false; pausa = null;
  var f = ordine.map(byId).filter(function(p){ return p && !p.wait; }), n = f.length, B = [], i = n;
  // con tante auto i posti dietro passano a coppie: la presentazione non supera mai la mezz'oretta di secondi
  while(i > 0){ if(n > 6 && i > 4 && i - 1 > 3){ B.push([{pos:i, p:f[i - 1]}, {pos:i - 1, p:f[i - 2]}]); i -= 2; } else { B.push([{pos:i, p:f[i - 1]}]); i--; } }
  var e = $("#griglia"), h = '<div class="rag"></div><div class="sc"></div>' + LOGO + '<div class="st"><div class="fi">';
  for(i = 1; i <= n; i++) h += '<div class="pz' + (i % 2 ? "" : " gi") + '" data-n="' + i + '" style="left:' + -(i - 1) * 7 + 'rem"><b>' + i + '</b><canvas data-p="' + esc(f[i - 1].id) + '" width="128" height="88"></canvas></div>';
  e.innerHTML = h + "</div></div>"; autoSu(e.querySelectorAll("canvas")); e.hidden = false; $("#pan").hidden = true; $("#indietro").hidden = true;
  GRI = {B:B, i:-1, n:n, id:GRI.id + 1 || 1}; e.querySelector(".fi").style.transform = "translateX(" + (n - 1) * 7 + "rem)"; avvisa(); var io = GRI.id, da = Date.now(), colG = f.map(function(p){ return p.c; }); PILOTI.prepara(colG, function(){ return ferma() || fase === "griglia"; });
  // se le voci stanno ancora arrivando le si aspetta un attimo, così nessun nome resta muto
  (function pronte(){ if(io !== GRI.id) return; var ok = PILOTI.pronti(colG) && (muto || !AC || AC.state !== "running" || (VOCI.pezzo("p1") && f.every(function(p){ var v = VOCI.nome(p.name); return !v || VOCI.pezzo(v); }))); if(!ok && Date.now() - da < 4000) setTimeout(pronte, 150); else setTimeout(function(){ avantiG(io); }, 350); })();
}
function avantiG(io){
  if(fase !== "griglia" || io !== GRI.id) return;
  GRI.i++; var b = GRI.B[GRI.i], e = $("#griglia"), sc = e.querySelector(".sc");
  if(!b){ if(GRI.n > 1) riepilogo(io); else chiudiG(); return; }
  function mostra(){
    if(fase !== "griglia" || io !== GRI.id) return;
    var pole = b[0].pos === 1, due = b.length > 1;
    sc.className = "sc" + (due ? " due" : ""); sc.innerHTML = b.map(function(x, j){ var t = "<i>" + esc(x.p.name) + "</i>"; return '<div class="ca' + (j ? " b" : "") + '"><div class="fi3"></div>' + (due ? '<div class="ombra"></div>' : '<div class="gn"><span>' + esc(x.p.name) + "</span></div>") + '<div class="te">' + bollo(x.p, due ? 4.6 : 6.4) + '<span class="cu">' + (pole ? "Pole position" : maiu(ORD[x.pos]) + " posto") + '</span><div><div class="no"><b style="color:' + COL[x.p.c] + '">' + t + "</b><b>" + t + '</b></div></div><span class="po">' + (x.p.q ? crono(x.p.q) : "") + "</span></div></div>"; }).join("");
    b.forEach(function(x, j){ var ca = sc.querySelectorAll(".ca")[j], n = ca.querySelector(".no"), l = ca.querySelector(".te").clientWidth, w = n.offsetWidth; if(w > l) n.style.fontSize = ((due ? 5.4 : 8) * l / w * .985).toFixed(2) + "rem"; PILOTI.mostra(ca.querySelector(".fi3"), x.p.c, !due); });
    var pz = e.querySelectorAll(".pz"), ult = b[b.length - 1].pos; for(var i = 0; i < pz.length; i++){ var n = +pz[i].getAttribute("data-n"), ora = b.some(function(x){ return x.pos === n; }); pz[i].className = "pz" + (n % 2 ? "" : " gi") + (n >= ult ? " on" : "") + (ora ? " ora" : ""); }
    e.querySelector(".fi").style.transform = "translateX(" + (ult - 1) * 7 + "rem)"; suono(pole ? "pole" : "posto", GRI.i / Math.max(1, GRI.B.length - 1));
    var minimo = false, voce = false, da = Date.now(); function forse(){ if(minimo && voce) avantiG(io); }
    var dura = parla(detto(b, GRI.n), function(){ voce = true; forse(); }, pezzi(b));
    setTimeout(function(){ minimo = true; forse(); }, pole ? 5000 : due ? 2600 : 3500); // il tempo di vedere le braccia che si incrociano
    setTimeout(function(){ if(!voce){ voce = true; forse(); } }, dura ? dura * 1000 + 600 : pole ? 5000 : due ? 4200 : 3500); // se la voce non c'è o si inceppa si va avanti
  }
  if(GRI.i){ sc.className += " via"; setTimeout(mostra, 230); } else mostra();
}
/* tutta la griglia in un colpo d'occhio, due file sfalsate come in pista, poi i semafori */
function riepilogo(io){
  PILOTI.libera(); // prima del via non resta niente in memoria
  var e = $("#griglia"), f = ordine.map(byId).filter(function(p){ return p && !p.wait; }), n = f.length, h = "", passo = n > 10 ? 5.9 : 6.5, su = Math.max(0, 6 - Math.ceil(n / 2)) * 2.4;
  f.forEach(function(p, i){ h += '<div class="ri' + (i ? "" : " uno") + '" style="left:' + (i % 2 ? 38.4 : 0) + "rem;top:" + (5.2 + Math.floor(i / 2) * passo + (i % 2 ? 1.4 : 0)).toFixed(1) + "rem;animation-delay:" + (.15 + i * .1).toFixed(2) + 's"><b>' + (i + 1) + '</b><i style="background:' + COL[p.c] + '"></i>' + bollo(p, 3.5) + "<u>" + esc(p.name) + "</u>" + (p.q ? "<em>" + crono(p.q) + "</em>" : "") + '<canvas data-p="' + esc(p.id) + '" width="128" height="88"></canvas></div>'; });
  e.innerHTML = '<div class="rag"></div>' + LOGO + '<div class="rie" style="margin-top:' + su + 'rem"><h2>Griglia di partenza</h2>' + h + "</div>"; autoSu(e.querySelectorAll("canvas")); suono("griglia"); speaker(["griglia"], .5);
  setTimeout(function(){ if(fase === "griglia" && io === GRI.id) chiudiG(); }, 2600 + n * 220);
}
function chiudiG(){ if(fase !== "griglia") return; GRI.id++; zitti(); spegniG(); parti(); }
function spegniG(){ PILOTI.libera(); $("#griglia").hidden = true; $("#griglia").innerHTML = ""; $("#indietro").hidden = false; }

/* ---------- arrivo e classifiche ---------- */
function lampeggia(p, cl){ var e = RIGHE[p.id]; if(!e) return; e.className = "row"; e.offsetWidth; e.className = "row " + cl; }
/* si scopre dall'ultimo al primo: scorrono quelli fuori dal podio, poi terzo, secondo, un rullo di tamburi e il vincitore */
function podio(cl){
  var h = "", altri = cl.slice(3), n = Math.min(3, cl.length), T0 = altri.length ? .5 + altri.length * .16 : .3, T = [], i, p, t, righeA = Math.ceil(altri.length / 3), giu = (3 - righeA) * 1.9, A = [10.6, 9.2, 8.2], re = primato(), r = recDi(pista, vel), pv = piuVeloci(cl), top = pv.v;
  for(i = 0; i < n; i++) T[i] = T0 + (n - 1 - i) * 1.1 + (i ? 0 : 1.2);
  function tempo1(p){ return p.fin ? orario(p.fin) : "giro " + Math.min(GIRI, p.giri + 1); }
  function punta(p){ var v = punta1(p); return '<span class="kmh' + (v && v === top ? " top" : "") + '">' + (v ? kmh1(v) + "<i> km/h</i>" : "") + "</span>"; }
  function sta(p, max, f){ return ' style="font-size:' + Math.min(f, f * max / larghezza(p.name, f)).toFixed(2) + 'rem"'; } // i nomi lunghi si stringono, non si tagliano
  for(i = 0; i < n; i++){ p = cl[i]; t = T[i]; h += '<div class="g g' + (i + 1) + '" style="top:' + (34.6 + giu - A[i]) + "rem;height:" + A[i] + 'rem"><div class="bl" style="border-color:' + COL[p.c] + ";animation-delay:" + t + 's"></div><div class="fo3" data-m="' + p.m + '" data-c="' + p.c + '" data-i="' + i + '" style="animation-delay:' + (t + .15) + 's"></div><div class="n" style="animation-delay:' + (t + .3) + 's"><b>' + (i + 1) + "</b><div><u" + sta(p, i ? 15 : 17, i ? 1.75 : 2.2) + ">" + esc(p.name) + "</u><strong>" + tempo1(p) + "</strong>" + punta(p) + "</div></div></div>"; }
  var col = righeA ? Math.ceil(altri.length / righeA) : 0;
  altri.forEach(function(p, i){ var c = Math.floor(i / righeA); h += '<div class="r" style="left:' + (6 + (3 - col) * 14.75 + c * 29.5) + "rem;top:" + (35.9 + giu + (i % righeA) * 3.85) + "rem;animation-delay:" + (.3 + (altri.length - 1 - i) * .16).toFixed(2) + 's"><b>' + (i + 4) + '</b><i style="background:' + COL[p.c] + '"></i><canvas data-p="' + esc(p.id) + '" width="128" height="88"></canvas><u' + sta(p, 6.3, 1.4) + ">" + esc(p.name) + "</u>" + punta(p) + "<strong>" + tempo1(p) + "</strong></div>"; });
  function fa(k, x, cls, et, nome, v){ return '<div class="fa ' + cls + '" style="left:' + x + 'rem">' + (v ? "<em>" + v + "</em>" : "") + "<small>" + et + "</small>" + esc(nome) + "</div>"; }
  h += fa(0, 6, re ? "v" : "", "Giro veloce", re ? re.name : "nessuno", re ? crono(re.best) : "") + fa(1, 35.5, "k", "Punta", pv.chi.length ? (pv.chi.length > 1 ? pv.chi.length + " alla pari" : pv.chi[0].name) : "nessuna", top ? kmh1(top) + " <i>km/h</i>" : "") + fa(2, 65, "o", r && r.nuovo ? "Nuovo record" : "Record", r ? r[2] : "ancora nessuno", r ? recTesto(r) : "");
  podio.T = T; podio.primo = cl[0]; podio.altri = altri.length; podio.giu = giu;
  return '<div id="podio">' + h + "</div>";
}
/* le auto del podio in 3D: tre immagini fatte una volta sola con lib/corse-3d.js (lo stesso della giostra sul telefono), mai un'animazione 3D sulla TV.
   Una alla volta, mentre si scoprono gli altri. Se la TV non sa fare il 3D c'è l'auto vista dall'alto */
var FOTO3 = {}, no3 = false;
function carica3(poi){ if(window.PEDANA || no3) return poi(); var s = document.createElement("script"); s.src = "lib/corse-3d.js?v=" + V3D; s.onload = poi; s.onerror = function(){ no3 = true; poi(); }; document.head.appendChild(s); }
function foto3(m, c, i){
  var k = [m, c, i].join(), d, t, x; if(FOTO3[k]) return FOTO3[k];
  if(window.PEDANA && !no3) try{
    var de = Math.min(2, window.devicePixelRatio || 1); d = document.createElement("div"); d.style.cssText = "position:absolute;left:0;top:0;width:" + 600 / de + "px;height:" + 360 / de + "px;visibility:hidden"; d.innerHTML = "<style>.p3 canvas{width:100%!important;height:100%!important}</style>"; d.className = "p3"; document.body.appendChild(d);
    if(PEDANA.metti(d, m, COL[c], false)){ PEDANA._prova([-.55, -2.39, -.75][i], 0); x = d.querySelector("canvas"); if(x && x.width > 300){ t = document.createElement("canvas"); t.width = x.width; t.height = x.height; t.getContext("2d").drawImage(x, 0, 0); if(!t.getContext("2d").getImageData(t.width / 2, t.height / 2, 1, 1).data[3]) t = null; x.width = 1; /* tela rifatta a ogni foto: nei browser vecchi restava sotto l'auto di prima */ } } else no3 = true;
  }catch(e){ no3 = true; }
  if(d) document.body.removeChild(d);
  if(!t){ t = document.createElement("canvas"); t.width = 256; t.height = 176; t.className = "piatta"; t.getContext("2d").drawImage(AUTO.fa(m, c, 4), 0, 0, 256, 176); }
  return FOTO3[k] = t;
}
function fotoPodio(){ FOTO3 = {}; var L = [].slice.call(document.querySelectorAll("#podio .fo3")).reverse();
  function una(){ var e = L.shift(); if(!e) return; if(e.isConnected !== false && document.body.contains(e)) e.appendChild(foto3(+e.getAttribute("data-m"), +e.getAttribute("data-c"), +e.getAttribute("data-i"))); setTimeout(una, 120); }
  carica3(function(){ setTimeout(una, 60); }); }
/* i suoni del podio, e il nome di chi vince solo quando sale */
function suonaPodio(){
  var T = podio.T, n = finN, i, cl0 = podio.primo; function a(s, f){ setTimeout(function(){ if(finN === n && fase === "fine") f(); }, s * 1000); }
  for(i = 0; i < podio.altri; i++) a(.3 + i * .16, function(){ suono("riga"); });
  for(i = T.length - 1; i > 0; i--) a(T[i], function(){ suono("gradino"); });
  a(T[0] - 1.25, function(){ suono("rullo"); }); a(Math.max(0, T[0] - 1.5), function(){ speaker(["vincitore"]); }); a(T[0], function(){ suono("podio"); speaker([cl0 && VOCI.nome(cl0.name)].filter(Boolean), .35); var v = $("#vinc"); if(v) v.className = ""; });
}
