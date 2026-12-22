/* GRAN PREMIO DI·VANO, le parti da vedere: presentazione della griglia (piloti, foto, voce), semaforo, bandiera, podio e classifiche.
   Usa le variabili di tv.html, si carica prima. Solo sintassi vecchia e animazioni di transform/opacity (browser delle TV). */
(function(){ var s = document.createElement("style"); s.textContent = [
/* pilota: tuta e casco del colore dell'auto; dove starebbe il viso c'è la foto, o l'iniziale del nome. Mai volti disegnati (Samu, 22/12) */
".pil{position:relative;width:20rem;height:25rem;margin:0 auto}.pil svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}",
".pil .testa{position:absolute;left:0;top:0;width:100%;height:100%;animation:testa 2.6s ease-in-out infinite alternate;transform-origin:50% 42%}",
".pil .te{position:absolute;left:29%;top:9.6%;width:42%;height:33.6%;border-radius:50%;background-size:cover;background-position:center;box-sizing:border-box;text-align:center;font-weight:700;color:#fff;overflow:hidden}.pil .te b{display:block;font-size:5.6rem;line-height:8.2rem}",
".pil .cor{animation:respira 2.2s ease-in-out infinite alternate;transform-origin:100px 250px}.pil.p1 .su,.pil.p2 .su{animation:alza .62s ease-in-out infinite alternate;transform-origin:100px 150px}",
"@keyframes testa{from{transform:translateY(0)}to{transform:translateY(.18rem)}}@keyframes respira{to{transform:scaleY(1.014)}}@keyframes alza{from{transform:translateY(0)}to{transform:translateY(-7px)}}",
/* bollino con foto o iniziale */
".av{display:inline-block;border-radius:50%;background-size:cover;background-position:center;text-align:center;color:#120d2b;font-weight:700;overflow:hidden}",
/* presentazione della griglia */
"#griglia{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;background:linear-gradient(#1b1e5c,#0d0f2e 70%)}#griglia .logo{position:absolute;left:0;width:100%;top:2rem;z-index:2}",
"#griglia .rag{position:absolute;left:0;top:0;width:100%;height:100%;background:repeating-linear-gradient(100deg,rgba(255,255,255,0) 0,rgba(255,255,255,0) 11rem,rgba(150,160,255,.05) 11rem,rgba(150,160,255,.05) 16rem)}",
"#griglia .sc{position:absolute;left:0;top:5.6rem;width:100%;height:35.4rem;text-align:center;white-space:nowrap}",
"#griglia .ca{display:inline-block;position:relative;width:46rem;height:35.4rem;vertical-align:top;opacity:0;transform:translateX(16rem);animation:entraC .42s cubic-bezier(.2,.9,.3,1) forwards}#griglia .ca.b{animation-delay:.16s}#griglia .via .ca{animation:esceC .26s ease-in forwards}",
"#griglia .nu{position:absolute;left:0;top:-.5rem;width:20rem;text-align:right;font-size:21rem;line-height:22rem;font-weight:700;color:#fff;opacity:.16}#griglia .ca .pil{position:absolute;left:17rem;top:1rem}",
"#griglia .no{position:absolute;left:0;width:100%;top:26.4rem;font-size:3.6rem;line-height:4.2rem;font-weight:700;text-shadow:0 .2rem .8rem rgba(5,6,30,.7)}#griglia .po{position:absolute;left:0;width:100%;top:30.8rem;font-size:1.9rem;line-height:3.4rem;color:#cfc6ff}#griglia .po strong{font-size:3rem;color:#fff;margin-left:.8rem;letter-spacing:0}",
"#griglia .pole .ca{width:70rem}#griglia .pole .nu{width:30rem;opacity:.3;color:#ffa41b}#griglia .pole .pil{left:25rem}#griglia .pole .no{color:#ffa41b;font-size:4.2rem}#griglia .pole .po{color:#fff;letter-spacing:.3rem}",
"#griglia .luce{position:absolute;left:20rem;top:-4rem;width:60rem;height:44rem;opacity:0;background:radial-gradient(closest-side,rgba(255,190,90,.34),rgba(255,190,90,0));transition:opacity .6s}#griglia .luce.si{opacity:1}",
"@keyframes entraC{to{opacity:1;transform:none}}@keyframes esceC{from{opacity:1;transform:none}to{opacity:0;transform:translateX(-14rem)}}",
/* sotto, la griglia vera che scorre dall'ultimo al primo */
"#griglia .st{position:absolute;left:0;top:42.5rem;width:100%;height:13.75rem;background:#15173f;border-top:.35rem solid #dfe3ff}#griglia .fi{position:absolute;left:45rem;top:0;height:100%;white-space:nowrap;transition:transform .55s cubic-bezier(.3,.8,.3,1)}",
"#griglia .pz{position:absolute;top:1.1rem;width:9.4rem;height:5rem;opacity:.35;transition:opacity .3s,transform .3s}#griglia .pz.gi{top:6.6rem}#griglia .pz:after{content:'';position:absolute;right:-.5rem;top:.3rem;width:.9rem;height:4.4rem;border:.22rem solid rgba(223,227,255,.6);border-left:0;box-sizing:border-box}#griglia .pz.on{opacity:1}#griglia .pz.ora{transform:scale(1.14)}#stage #griglia .pz canvas{left:.8rem;top:-.2rem;width:7.6rem;height:5.2rem}#griglia .pz b{position:absolute;left:-1.2rem;top:1.6rem;width:1.8rem;text-align:right;font-size:1.3rem;color:#cfc6ff}",
/* semaforo */
"#luci .sem{display:inline-block;background:#0a0b2a;border-radius:2.4rem;padding:1.4rem 1.6rem}#luci .sem i{display:inline-block;position:relative;width:7rem;height:7rem;border-radius:50%;margin:0 .7rem;background:#23265f;vertical-align:middle}#luci .sem i.si:after{content:'';position:absolute;left:0;top:0;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 40% 35%,#ff9db8,#ff3d72 45%,#e01e55);animation:accendi .22s ease-out}",
"#luci .vvv{display:inline-block;font-size:15rem;line-height:16rem;font-weight:700;color:#fff;text-shadow:0 .5rem 0 #ff3d72,0 1rem 3rem rgba(5,6,30,.8);animation:vvv .95s cubic-bezier(.2,1.5,.4,1) forwards}",
"@keyframes accendi{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}@keyframes vvv{0%{transform:scale(.3);opacity:0}25%{transform:scale(1.06);opacity:1}40%,72%{transform:none;opacity:1}100%{transform:scale(1.5);opacity:0}}",
/* arrivo (Samu, 22/12): mai sopra la pista, c'è chi sta ancora correndo. La bandiera a scacchi sventola nella riga della classifica e lì resta */
".row em.ba{right:.15em;bottom:.12em;width:1.95em;height:1.2em;border-radius:.12em;background-color:#fff;background-image:linear-gradient(45deg,#14163f 25%,transparent 25%,transparent 75%,#14163f 75%),linear-gradient(45deg,#14163f 25%,transparent 25%,transparent 75%,#14163f 75%);background-size:.6em .6em;background-position:0 0,.3em .3em;transform-origin:0 50%;animation:sventola .3s ease-in-out 8 alternate}",
"@keyframes sventola{from{transform:skewY(-9deg) scaleX(1)}to{transform:skewY(9deg) scaleX(.88)}}",
".row:after{content:'';position:absolute;left:0;top:0;width:100%;height:100%;background:#a96bff;opacity:0}.row.vel:after{animation:lampo 1.3s ease-out}.row.sale:after{background:#14d494;animation:lampo .8s ease-out}.row.arrivo:after{background:#ffa41b;animation:lampo 1.3s ease-out}@keyframes lampo{0%{opacity:.75}100%{opacity:0}}.row span{z-index:1}",
/* podio: al centro e simmetrico, gli altri sotto; si scopre dall'ultimo al primo */
"#podio{position:relative;width:96rem;margin:0 auto}#podio .pal{position:relative;height:29.4rem}#podio .g{position:absolute;bottom:0;width:21rem}#podio .g1{left:37.5rem}#podio .g2{left:16rem}#podio .g3{left:59rem}#podio .bl{position:absolute;left:0;bottom:0;width:100%;border-radius:1.4rem 1.4rem 0 0;background:linear-gradient(#6a75e2,#2b3190 85%);text-align:center;font-weight:700;font-size:4.6rem;transform-origin:50% 100%;animation:cresce .5s cubic-bezier(.3,1.2,.5,1) both}#podio .bl:before{content:'';position:absolute;left:0;top:0;width:100%;height:.7rem;border-radius:1.4rem 1.4rem 0 0;background:rgba(255,255,255,.35)}#podio .g1 .bl{background:linear-gradient(#ffc45e,#c26a12 90%);color:#14103a}#podio .g3 .bl{background:linear-gradient(#d0814f,#6d3a2c 90%)}",
"#podio .pil{position:absolute;left:4.5rem;width:12rem;height:15rem;animation:salePi .55s cubic-bezier(.3,1.3,.5,1) both}#podio .pil .te b{font-size:3.4rem;line-height:4.95rem}#podio .n{position:absolute;left:0;width:100%;text-align:center;font-size:1.7rem;line-height:2rem;font-weight:700;white-space:nowrap;animation:sfuma .4s ease-out both}#podio .n small{display:block;font-size:2.1rem;line-height:2.2rem;font-weight:700}",
"#podio .luce{position:absolute;left:28rem;top:-6rem;width:40rem;height:40rem;background:radial-gradient(closest-side,rgba(255,200,110,.34),rgba(255,200,110,0));animation:sfuma .8s ease-out both}",
"#podio .al{margin-top:1.1rem;font-size:0}#podio .al .posto,.fin .posto{animation:riga .4s cubic-bezier(.2,.9,.3,1) both}#podio .al .posto{float:none;display:inline-block;vertical-align:top;width:31.2rem;height:3rem;line-height:3rem;margin:0 .3rem .45rem;font-size:1.3rem;padding-left:9.7rem;border-radius:1rem}#podio .al .posto b{position:absolute;left:.2rem;width:2.6rem;text-align:center;font-size:1.6rem}#stage #podio .al .posto canvas{left:3.2rem;top:.35rem;width:3.35rem;height:2.3rem}#podio .al .posto em{font-size:1.9rem;font-weight:700;color:#fff}#podio .al .posto .av{position:absolute;left:7rem;top:.5rem}",
/* velocità di punta: chi ha la più alta ce l'ha in giallo */
"#podio .al .posto u{display:inline-block;max-width:8.1rem;overflow:hidden;text-overflow:ellipsis;text-decoration:none;vertical-align:top}#podio .kmh{display:inline-block;font-weight:600;color:#cfc6ff;white-space:nowrap}#podio .kmh i{font-style:normal;font-size:.76em}#podio .kmh.top{background:#ffd21f;color:#14103a;border-radius:.45em;padding:0 .4em}#podio .n .kmh{font-size:1.45rem;line-height:1.9rem;margin-left:.7rem;vertical-align:.12em}#podio .al .posto .kmh{position:absolute;right:7.6rem;top:.6rem;font-size:1.15rem;line-height:1.8rem}#podio .al .posto .kmh.top{right:7.2rem}",
"#podio .al.tre{margin-top:.8rem}#podio .al.tre .posto{height:2.8rem;line-height:2.8rem;margin-bottom:.35rem}#stage #podio .al.tre .posto canvas{top:.25rem}#podio .al.tre .posto .av{top:.4rem}#podio .al.tre .posto .kmh{top:.5rem}",
"#vinc{transition:opacity .35s,transform .35s}#vinc.no{opacity:0;transform:scale(.8)}",
/* riepilogo della griglia, prima dei semafori */
"#griglia .rie{position:absolute;left:13rem;top:7.4rem;width:74rem}#griglia .rie h2{font-size:3.4rem;line-height:4rem;text-align:center;margin-bottom:1rem}#griglia .rie .ri{position:absolute;width:35.6rem;height:5.1rem;line-height:5.1rem;border-radius:1.2rem;background:#23265f;font-size:1.8rem;font-weight:700;text-align:left;white-space:nowrap;overflow:hidden;animation:riga .4s cubic-bezier(.2,.9,.3,1) both}#griglia .rie .ri b{display:inline-block;width:4.4rem;text-align:center;font-size:2.7rem}#griglia .rie .ri i{display:inline-block;width:.6rem;height:5.1rem;vertical-align:top;margin-right:1rem}#griglia .rie .ri .av{vertical-align:top;margin:.8rem 1rem 0 0}#stage #griglia .rie .ri canvas{left:auto;right:.8rem;top:1rem;width:4.5rem;height:3.1rem}#griglia .rie .ri u{display:inline-block;vertical-align:top;text-decoration:none}#griglia .rie .ri em{position:absolute;right:6rem;top:0;font-style:normal;font-size:2.4rem}#griglia .rie .ri.uno{background:#ffa41b;color:#14103a}",
"@keyframes cresce{from{transform:scaleY(0)}to{transform:none}}@keyframes salePi{from{opacity:0;transform:translateY(9rem) scale(.7)}to{opacity:1;transform:none}}@keyframes sfuma{from{opacity:0}to{opacity:1}}@keyframes riga{from{opacity:0;transform:translateX(5rem)}to{opacity:1;transform:none}}"
].join("\n"); document.head.appendChild(s); })();

function sfondoFoto(p){ return p.foto ? "background-image:url(" + p.foto + ")" : ""; } // la foto è già stata controllata in ricevi(): solo data:image in base64
function iniziale(p){ return p.name.charAt(0).toUpperCase(); }
function bollo(p, d){ return '<span class="av" style="width:' + d + "rem;height:" + d + "rem;line-height:" + d + "rem;font-size:" + (d * .56).toFixed(2) + "rem;background-color:" + COL[p.c] + ";" + sfondoFoto(p) + '">' + (p.foto ? "" : esc(iniziale(p))) + "</span>"; }
/* posa: 0 braccia conserte, 1 coppa alzata, 2 pugno alzato */
function pilota(p, posa){
  var c = COL[p.c], k = "p" + String(p.id).replace(/\W/g, "") + posa, O = "rgba(10,11,42,", G = "#e9ecff";
  function braccio(d){ return '<path d="' + d + '" stroke="#0d0f2e" stroke-opacity=".28" stroke-width="35"/><path d="' + d + '" stroke="' + c + '" stroke-width="30"/><path d="' + d + '" stroke="#fff" stroke-opacity=".2" stroke-width="7" transform="translate(-6,-5)"/>'; }
  function guanto(x, y){ return '<circle cx="' + x + '" cy="' + y + '" r="16" fill="' + G + '"/><path d="M' + (x - 9) + " " + (y + 2) + 'q9 6 18 0" stroke="' + O + '.3)" stroke-width="3" fill="none"/>'; }
  var giu = '<g fill="none" stroke-linecap="round" stroke-linejoin="round">', conserte = giu + braccio("M50 146L36 190L104 206") + "</g>" + guanto(116, 204) + giu + braccio("M150 146L164 194L96 186") + "</g>" + guanto(84, 184),
    fianco = giu + braccio("M50 146L26 188L58 218") + "</g>", alzato = '<g class="su">' + giu + braccio("M150 144L176 112L168 66") + "</g>" + guanto(167, 54),
    coppa = '<g transform="translate(167,14)"><path d="M-19-26h38v13a19 21 0 0 1-38 0z" fill="#ffc845"/><path d="M-19-22h-9q0 19 13 21M19-22h9q0 19-13 21" fill="none" stroke="#ffc845" stroke-width="5"/><path d="M-4 6h8v14h-8zM-13 19h26v8h-26z" fill="#e29a1c"/><path d="M-12-22v9q0 9 5 13" stroke="#fff" stroke-opacity=".7" stroke-width="4" fill="none" stroke-linecap="round"/></g>';
  return '<div class="pil p' + posa + '"><svg viewBox="0 0 200 250"><defs><linearGradient id="' + k + '" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0a0b2a" stop-opacity=".42"/></linearGradient></defs>' +
    (posa ? alzato + (posa === 1 ? coppa : "") + "</g>" : "") +
    '<g class="cor"><path id="t' + k + '" d="M72 112h56q32 4 38 34l-10 34q-4 40 0 70H44q4-30 0-70l-10-34q6-30 38-34z" fill="' + c + '"/><path d="M34 146q6-30 38-34h12L70 250H44q4-30 0-70zM166 146q-6-30-38-34h-12l14 138h26q-4-30 0-70z" fill="' + O + '.2)"/><path d="M72 112h56q32 4 38 34l-10 34q-4 40 0 70H44q4-30 0-70l-10-34q6-30 38-34z" fill="url(#' + k + ')"/>' +
    '<path d="M100 126v124" stroke="' + O + '.35)" stroke-width="3"/><path d="M76 112q24 26 48 0l4 8q-28 30-56 0z" fill="#fff"/><g transform="translate(72,152)"><rect x="-15" y="-8" width="34" height="16" rx="4" fill="#fff"/><circle cx="-6" r="3.6" fill="#ffa41b"/><circle cx="2" r="3.6" fill="#ff3d72"/><circle cx="10" r="3.6" fill="#14d494"/></g><path d="M116 146h26M116 155h18" stroke="#fff" stroke-opacity=".85" stroke-width="5"/><path d="M45 226h110l1 14H44z" fill="' + O + '.5)"/><rect x="90" y="225" width="20" height="16" rx="3" fill="#dfe3ff"/></g>' +
    (posa ? fianco : conserte) + '</svg><div class="testa"><svg viewBox="0 0 200 250"><ellipse cx="100" cy="122" rx="34" ry="9" fill="' + O + '.4)"/><path d="M100 2C62 2 44 30 44 64q0 26 12 42 12 14 44 14t44-14q12-16 12-42C156 30 138 2 100 2z" fill="' + c + '"/><path d="M90 3h20v24H90z" fill="#fff"/><path d="M58 106q14 14 42 14t42-14l-6-10H64z" fill="' + O + '.3)"/><path d="M100 2C62 2 44 30 44 64q0 26 12 42 12 14 44 14t44-14q12-16 12-42C156 30 138 2 100 2z" fill="url(#' + k + ')"/><path d="M60 40q10-24 32-29" stroke="#fff" stroke-opacity=".65" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="100" cy="66" r="46" fill="#0d0f2e"/><path d="M47 60Q52 10 100 8t53 52l-6-2Q142 24 100 22T53 58z" fill="#14163f"/><path d="M58 44q8-22 32-28" stroke="#7f8cff" stroke-opacity=".8" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M82 113h12M106 113h12" stroke="rgba(10,11,42,.6)" stroke-width="4" stroke-linecap="round"/><circle cx="47" cy="70" r="7" fill="#dfe3ff"/><circle cx="153" cy="70" r="7" fill="#dfe3ff"/></svg>' +
    '<div class="te" style="background-color:#23265f;' + sfondoFoto(p) + '">' + (p.foto ? "" : "<b>" + esc(iniziale(p)) + "</b>") + "</div></div></div>";
}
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
  preparaVoci();
  sess = "gara"; fissaOrdine(); fase = "griglia"; sceglie = false; pausa = null;
  var f = ordine.map(byId).filter(function(p){ return p && !p.wait; }), n = f.length, B = [], i = n;
  // con tante auto i posti dietro passano a coppie: la presentazione non supera mai la mezz'oretta di secondi
  while(i > 0){ if(n > 6 && i > 4 && i - 1 > 3){ B.push([{pos:i, p:f[i - 1]}, {pos:i - 1, p:f[i - 2]}]); i -= 2; } else { B.push([{pos:i, p:f[i - 1]}]); i--; } }
  var e = $("#griglia"), h = '<div class="rag"></div><div class="luce"></div>' + LOGO + '<div class="sc"></div><div class="st"><div class="fi">';
  for(i = 1; i <= n; i++) h += '<div class="pz' + (i % 2 ? "" : " gi") + '" data-n="' + i + '" style="left:' + -(i - 1) * 7 + 'rem"><b>' + i + '</b><canvas data-p="' + esc(f[i - 1].id) + '" width="128" height="88"></canvas></div>';
  e.innerHTML = h + "</div></div>"; autoSu(e.querySelectorAll("canvas")); e.hidden = false; $("#pan").hidden = true; $("#indietro").hidden = true;
  GRI = {B:B, i:-1, n:n, id:GRI.id + 1 || 1}; e.querySelector(".fi").style.transform = "translateX(" + (n - 1) * 7 + "rem)"; avvisa(); var io = GRI.id, da = Date.now();
  // se le voci stanno ancora arrivando le si aspetta un attimo, così nessun nome resta muto
  (function pronte(){ if(io !== GRI.id) return; var ok = muto || !AC || AC.state !== "running" || (VOCI.pezzo("p1") && f.every(function(p){ var v = VOCI.nome(p.name); return !v || VOCI.pezzo(v); })); if(!ok && Date.now() - da < 4000) setTimeout(pronte, 150); else setTimeout(function(){ avantiG(io); }, 350); })();
}
function avantiG(io){
  if(fase !== "griglia" || io !== GRI.id) return;
  GRI.i++; var b = GRI.B[GRI.i], e = $("#griglia"), sc = e.querySelector(".sc");
  if(!b){ if(GRI.n > 1) riepilogo(io); else chiudiG(); return; }
  function mostra(){
    if(fase !== "griglia" || io !== GRI.id) return;
    var pole = b[0].pos === 1, q = b.map(function(x, j){ return '<div class="ca' + (j ? " b" : "") + '"><div class="nu">' + x.pos + "</div>" + pilota(x.p, pole || x.pos % 2 ? 2 : 0) + '<div class="no">' + esc(x.p.name) + '</div><div class="po">' + (pole ? "POLE POSITION" : x.pos + "° posto") + (x.p.q ? "<strong>" + crono(x.p.q) + "</strong>" : "") + "</div></div>"; }).join("");
    sc.className = "sc" + (pole ? " pole" : ""); sc.innerHTML = q; e.querySelector(".luce").className = "luce" + (pole ? " si" : "");
    var pz = e.querySelectorAll(".pz"), ult = b[b.length - 1].pos; for(var i = 0; i < pz.length; i++){ var n = +pz[i].getAttribute("data-n"), ora = b.some(function(x){ return x.pos === n; }); pz[i].className = "pz" + (n % 2 ? "" : " gi") + (n >= ult ? " on" : "") + (ora ? " ora" : ""); }
    e.querySelector(".fi").style.transform = "translateX(" + (ult - 1) * 7 + "rem)"; suono(pole ? "pole" : "posto", GRI.i / Math.max(1, GRI.B.length - 1));
    var minimo = false, voce = false, da = Date.now(); function forse(){ if(minimo && voce) avantiG(io); }
    var dura = parla(detto(b, GRI.n), function(){ voce = true; forse(); }, pezzi(b));
    setTimeout(function(){ minimo = true; forse(); }, pole ? 2600 : 1500);
    setTimeout(function(){ if(!voce){ voce = true; forse(); } }, dura ? dura * 1000 + 600 : pole ? 4200 : b.length > 1 ? 4200 : 3000); // se la voce non c'è o si inceppa si va avanti
  }
  if(GRI.i){ sc.className += " via"; setTimeout(mostra, 230); } else mostra();
}
/* tutta la griglia in un colpo d'occhio, due file sfalsate come in pista, poi i semafori */
function riepilogo(io){
  var e = $("#griglia"), f = ordine.map(byId).filter(function(p){ return p && !p.wait; }), n = f.length, h = "", passo = n > 10 ? 5.9 : 6.5, su = Math.max(0, 6 - Math.ceil(n / 2)) * 2.4;
  f.forEach(function(p, i){ h += '<div class="ri' + (i ? "" : " uno") + '" style="left:' + (i % 2 ? 38.4 : 0) + "rem;top:" + (5.2 + Math.floor(i / 2) * passo + (i % 2 ? 1.4 : 0)).toFixed(1) + "rem;animation-delay:" + (.15 + i * .1).toFixed(2) + 's"><b>' + (i + 1) + '</b><i style="background:' + COL[p.c] + '"></i>' + bollo(p, 3.5) + "<u>" + esc(p.name) + "</u>" + (p.q ? "<em>" + crono(p.q) + "</em>" : "") + '<canvas data-p="' + esc(p.id) + '" width="128" height="88"></canvas></div>'; });
  e.innerHTML = '<div class="rag"></div>' + LOGO + '<div class="rie" style="margin-top:' + su + 'rem"><h2>Griglia di partenza</h2>' + h + "</div>"; autoSu(e.querySelectorAll("canvas")); suono("griglia"); speaker(["griglia"], .5);
  setTimeout(function(){ if(fase === "griglia" && io === GRI.id) chiudiG(); }, 2600 + n * 220);
}
function chiudiG(){ if(fase !== "griglia") return; GRI.id++; zitti(); spegniG(); parti(); }
function spegniG(){ $("#griglia").hidden = true; $("#griglia").innerHTML = ""; $("#indietro").hidden = false; }

/* ---------- arrivo e classifiche ---------- */
function lampeggia(p, cl){ var e = RIGHE[p.id]; if(!e) return; e.className = "row"; e.offsetWidth; e.className = "row " + cl; }
/* si scopre dall'ultimo al primo: scorrono quelli fuori dal podio, poi terzo, secondo, un rullo di tamburi e il vincitore */
function podio(cl){
  var h = "", A = [9.4, 6.8, 4.6], altri = cl.slice(3), n = Math.min(3, cl.length), T0 = altri.length ? .5 + altri.length * .16 : .3, T = [];
  for(var i = 0; i < n; i++) T[i] = T0 + (n - 1 - i) * 1.1 + (i ? 0 : 1.2);
  var tempo1 = function(p){ return p.fin ? orario(p.fin) : "giro " + Math.min(GIRI, p.giri + 1); }, top = piuVeloci(cl).v, punta = function(p){ var v = punta1(p); return v ? '<span class="kmh' + (v === top ? " top" : "") + '">' + kmh1(v) + "<i> km/h</i></span>" : ""; };
  h += '<div class="luce" style="animation-delay:' + T[0] + 's"></div>';
  for(i = 0; i < n; i++){ var p = cl[i], t = T[i]; h += '<div class="g g' + (i + 1) + '" style="height:100%"><div class="n" style="bottom:' + (A[i] + (i ? 14.6 : 15.9)) + "rem;animation-delay:" + (t + .3) + 's">' + esc(p.name) + "<small>" + tempo1(p) + punta(p) + "</small></div>" + pilota(p, i === 0 ? 1 : i === 1 ? 2 : 0).replace('class="pil', 'style="bottom:' + (A[i] - .6) + "rem;animation-delay:" + (t + .15) + 's" class="pil') + '<div class="bl" style="height:' + A[i] + "rem;line-height:" + (A[i] + .4) + "rem;animation-delay:" + t + 's">' + (i + 1) + "</div></div>"; }
  h = '<div class="pal">' + h + "</div>";
  if(altri.length){ h += '<div class="al' + (altri.length > 6 ? " tre" : "") + '">'; altri.forEach(function(p, i){ h += '<div class="posto" style="animation-delay:' + (.3 + (altri.length - 1 - i) * .16).toFixed(2) + 's"><b>' + (i + 4) + '</b><canvas data-p="' + esc(p.id) + '" width="128" height="88"></canvas>' + bollo(p, 2) + "<u>" + esc(p.name) + "</u>" + punta(p) + "<em>" + tempo1(p) + "</em></div>"; }); h += "</div>"; }
  podio.T = T; podio.primo = cl[0]; podio.altri = altri.length;
  return '<div id="podio"' + (altri.length ? "" : ' style="padding-top:5.5rem"') + ">" + h + "</div>";
}
/* i suoni del podio, e il nome di chi vince solo quando sale */
function suonaPodio(){
  var T = podio.T, n = finN, i, cl0 = podio.primo; function a(s, f){ setTimeout(function(){ if(finN === n && fase === "fine") f(); }, s * 1000); }
  for(i = 0; i < podio.altri; i++) a(.3 + i * .16, function(){ suono("riga"); });
  for(i = T.length - 1; i > 0; i--) a(T[i], function(){ suono("gradino"); });
  a(T[0] - 1.25, function(){ suono("rullo"); }); a(Math.max(0, T[0] - 1.5), function(){ speaker(["vincitore"]); }); a(T[0], function(){ suono("podio"); speaker([cl0 && VOCI.nome(cl0.name)].filter(Boolean), .35); var v = $("#vinc"); if(v) v.className = ""; });
}
