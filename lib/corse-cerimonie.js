/* GRAN PREMIO DI·VANO, le parti da vedere: presentazione della griglia (piloti, foto, voce), semaforo, bandiera, podio e classifiche.
   Usa le variabili di tv.html, si carica prima. Solo sintassi vecchia e animazioni di transform/opacity (browser delle TV). */
(function(){ var s = document.createElement("style"); s.textContent = [
/* pilota: tuta del colore dell'auto, casco aperto con la foto (o un volto disegnato) */
".pil{position:relative;width:20rem;height:25rem;margin:0 auto}.pil svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}",
".pil .te{position:absolute;left:5.3rem;top:.6rem;width:9.4rem;height:9.4rem;border-radius:50%;background-size:cover;background-position:center;border:.75rem solid;box-shadow:0 0 0 .22rem #fff;animation:testa 1.5s ease-in-out infinite alternate;transform-origin:50% 100%;overflow:hidden;box-sizing:border-box}",
".pil .te svg{overflow:hidden}.pil .br{transform-origin:46px 122px;animation:saluta .5s ease-in-out infinite alternate}.pil .bl{transform-origin:154px 122px}.pil.p1 .bl{animation:saluta2 .5s ease-in-out infinite alternate}.pil.p2 .br{animation:pugno .42s ease-in-out infinite alternate}",
".pil .cor{animation:respira 1.5s ease-in-out infinite alternate;transform-origin:100px 250px}",
"@keyframes testa{from{transform:rotate(-3deg)}to{transform:rotate(3deg) translateY(.25rem)}}@keyframes respira{to{transform:scaleY(1.018)}}@keyframes saluta{from{transform:rotate(-8deg)}to{transform:rotate(16deg)}}@keyframes saluta2{from{transform:rotate(8deg)}to{transform:rotate(-16deg)}}@keyframes pugno{from{transform:translateY(8px)}to{transform:translateY(-10px)}}",
/* bollino con foto o iniziale */
".av{display:inline-block;border-radius:50%;background-size:cover;background-position:center;text-align:center;color:#120d2b;font-weight:700;overflow:hidden}",
/* presentazione della griglia */
"#griglia{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;background:linear-gradient(#1b1e5c,#0d0f2e 70%)}#griglia .logo{position:absolute;left:0;width:100%;top:2rem;z-index:2}",
"#griglia .rag{position:absolute;left:0;top:0;width:100%;height:100%;background:repeating-linear-gradient(100deg,rgba(255,255,255,0) 0,rgba(255,255,255,0) 11rem,rgba(150,160,255,.05) 11rem,rgba(150,160,255,.05) 16rem)}",
"#griglia .sc{position:absolute;left:0;top:5.6rem;width:100%;height:35.4rem;text-align:center;white-space:nowrap}",
"#griglia .ca{display:inline-block;position:relative;width:46rem;height:35.4rem;vertical-align:top;opacity:0;transform:translateX(16rem);animation:entraC .42s cubic-bezier(.2,.9,.3,1) forwards}#griglia .ca.b{animation-delay:.16s}#griglia .via .ca{animation:esceC .26s ease-in forwards}",
"#griglia .nu{position:absolute;left:0;top:-.5rem;width:20rem;text-align:right;font-size:21rem;line-height:22rem;font-weight:700;color:#fff;opacity:.16}#griglia .ca .pil{position:absolute;left:17rem;top:1rem}",
"#griglia .no{position:absolute;left:0;width:100%;top:26.4rem;font-size:4.2rem;line-height:4.8rem;font-weight:700;text-shadow:0 .2rem .8rem rgba(5,6,30,.7)}#griglia .po{position:absolute;left:0;width:100%;top:31.4rem;font-size:1.9rem;line-height:2.6rem;color:#cfc6ff}",
"#griglia .pole .ca{width:70rem}#griglia .pole .nu{width:30rem;opacity:.3;color:#ffa41b}#griglia .pole .pil{left:25rem}#griglia .pole .no{color:#ffa41b;font-size:5.2rem}#griglia .pole .po{color:#fff;letter-spacing:.3rem}",
"#griglia .luce{position:absolute;left:20rem;top:-4rem;width:60rem;height:44rem;opacity:0;background:radial-gradient(closest-side,rgba(255,190,90,.34),rgba(255,190,90,0));transition:opacity .6s}#griglia .luce.si{opacity:1}",
"@keyframes entraC{to{opacity:1;transform:none}}@keyframes esceC{from{opacity:1;transform:none}to{opacity:0;transform:translateX(-14rem)}}",
/* sotto, la griglia vera che scorre dall'ultimo al primo */
"#griglia .st{position:absolute;left:0;top:42.5rem;width:100%;height:13.75rem;background:#15173f;border-top:.35rem solid #dfe3ff}#griglia .fi{position:absolute;left:45rem;top:0;height:100%;white-space:nowrap;transition:transform .55s cubic-bezier(.3,.8,.3,1)}",
"#griglia .pz{position:absolute;top:1.1rem;width:9.4rem;height:5rem;opacity:.35;transition:opacity .3s,transform .3s}#griglia .pz.gi{top:6.6rem}#griglia .pz:after{content:'';position:absolute;right:-.5rem;top:.3rem;width:.9rem;height:4.4rem;border:.22rem solid rgba(223,227,255,.6);border-left:0;box-sizing:border-box}#griglia .pz.on{opacity:1}#griglia .pz.ora{transform:scale(1.14)}#stage #griglia .pz canvas{left:.8rem;top:-.2rem;width:7.6rem;height:5.2rem}#griglia .pz b{position:absolute;left:-1.2rem;top:1.6rem;width:1.8rem;text-align:right;font-size:1.3rem;color:#cfc6ff}",
/* semaforo */
"#luci .sem{display:inline-block;background:#0a0b2a;border-radius:2.4rem;padding:1.4rem 1.6rem}#luci .sem i{display:inline-block;position:relative;width:7rem;height:7rem;border-radius:50%;margin:0 .7rem;background:#23265f;vertical-align:middle}#luci .sem i.si:after{content:'';position:absolute;left:0;top:0;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 40% 35%,#ff9db8,#ff3d72 45%,#e01e55);animation:accendi .22s ease-out}",
"#luci .vvv{display:inline-block;font-size:15rem;line-height:16rem;font-weight:700;color:#fff;text-shadow:0 .5rem 0 #ff3d72,0 1rem 3rem rgba(5,6,30,.8);animation:vvv .95s cubic-bezier(.2,1.5,.4,1) forwards}",
"@keyframes accendi{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}@keyframes vvv{0%{transform:scale(.3);opacity:0}25%{transform:scale(1.06);opacity:1}40%,72%{transform:none;opacity:1}100%{transform:scale(1.5);opacity:0}}",
/* arrivo: la bandiera a scacchi sventola sul traguardo col nome di chi passa */
".arr{position:absolute;white-space:nowrap;height:3.4rem;line-height:3.4rem;border-radius:1.7rem;background:rgba(10,11,42,.92);font-size:1.7rem;font-weight:700;padding:0 1.4rem 0 4.6rem;animation:arr 2.6s ease-out forwards}.arr em{font-style:normal;color:#ffa41b;margin-right:.6rem}",
".arr span{position:absolute;left:1.1rem;top:.7rem;width:2.8rem;height:2rem;border-radius:.2rem;background-color:#fff;background-image:linear-gradient(45deg,#14163f 25%,transparent 25%,transparent 75%,#14163f 75%),linear-gradient(45deg,#14163f 25%,transparent 25%,transparent 75%,#14163f 75%);background-size:1rem 1rem;background-position:0 0,.5rem .5rem;transform-origin:0 50%;animation:sventola .3s ease-in-out infinite alternate}",
"@keyframes arr{0%{opacity:0;transform:translateY(1.6rem) scale(.7)}12%{opacity:1;transform:none}82%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-1.4rem)}}@keyframes sventola{from{transform:skewY(-9deg) scaleX(1)}to{transform:skewY(9deg) scaleX(.88)}}",
".row:after{content:'';position:absolute;left:0;top:0;width:100%;height:100%;background:#a96bff;opacity:0}.row.vel:after{animation:lampo 1.3s ease-out}.row.sale:after{background:#14d494;animation:lampo .8s ease-out}.row.arrivo:after{background:#ffa41b;animation:lampo 1.3s ease-out}@keyframes lampo{0%{opacity:.75}100%{opacity:0}}.row span{z-index:1}",
/* podio */
"#podio{position:relative;width:92rem;height:36rem;margin:0 auto}#podio .g{position:absolute;bottom:0;width:17rem}#podio .bl{position:absolute;left:0;bottom:0;width:100%;border-radius:1.2rem 1.2rem 0 0;background:linear-gradient(#5661d0,#2a2f86);text-align:center;font-weight:700;font-size:5rem;transform-origin:50% 100%;animation:cresce .5s cubic-bezier(.3,1.3,.5,1) both}#podio .g1 .bl{background:linear-gradient(#ffb84d,#c9741a)}",
"#podio .pil{position:absolute;left:1.5rem;width:14rem;height:17.5rem;animation:salePi .55s cubic-bezier(.3,1.4,.5,1) both}#podio .pil .te{left:3.71rem;top:.42rem;width:6.58rem;height:6.58rem;border-width:.5rem}#podio .n{position:absolute;left:-2rem;width:21rem;text-align:center;font-size:1.9rem;line-height:2.4rem;font-weight:700;white-space:nowrap;animation:sfuma .4s ease-out both}#podio .n small{display:block;font-size:1.25rem;line-height:1.6rem;color:#cfc6ff;font-weight:500}",
"#podio .al{position:absolute;top:1rem;right:0;width:32rem}#podio .al .posto,.fin .posto{animation:riga .4s cubic-bezier(.2,.9,.3,1) both}#podio .al .posto{float:none;width:100%;height:3.3rem;line-height:3.3rem;margin:0 0 .45rem;font-size:1.5rem;padding-left:10.3rem;border-radius:1rem}#podio .al .posto b{position:absolute;left:.4rem;width:2.6rem;text-align:center;font-size:1.7rem}#stage #podio .al .posto canvas{left:2.9rem;top:0;width:4.4rem;height:3.3rem}#podio .al .posto .av{position:absolute;left:7.7rem;top:.65rem}",
"@keyframes cresce{from{transform:scaleY(0)}to{transform:none}}@keyframes salePi{from{opacity:0;transform:translateY(9rem) scale(.7)}to{opacity:1;transform:none}}@keyframes sfuma{from{opacity:0}to{opacity:1}}@keyframes riga{from{opacity:0;transform:translateX(5rem)}to{opacity:1;transform:none}}"
].join("\n"); document.head.appendChild(s); })();

var VOLTI = ['<path d="M34 44q6-7 12 0M58 44q6-7 12 0" /><path d="M36 62q16 17 32 0" />', '<circle cx="40" cy="45" r="4.5" fill="#14163f" stroke="none"/><circle cx="64" cy="45" r="4.5" fill="#14163f" stroke="none"/><path d="M40 63q12 10 24 0" />', '<path d="M34 45h12" /><circle cx="64" cy="45" r="4.5" fill="#14163f" stroke="none"/><path d="M42 64q14 6 24-5" />', '<circle cx="40" cy="45" r="4.5" fill="#14163f" stroke="none"/><circle cx="64" cy="45" r="4.5" fill="#14163f" stroke="none"/><ellipse cx="52" cy="66" rx="7" ry="8" fill="#14163f" stroke="none"/>'];
function hash(s){ var h = 0; for(var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; }
function sfondoFoto(p){ return p.foto ? "background-image:url(" + p.foto + ")" : ""; } // la foto è già stata controllata in ricevi(): solo data:image in base64
function bollo(p, d){ return '<span class="av" style="width:' + d + "rem;height:" + d + "rem;line-height:" + d + "rem;font-size:" + (d * .56).toFixed(2) + "rem;background-color:" + COL[p.c] + ";" + sfondoFoto(p) + '">' + (p.foto ? "" : esc(p.name.replace(/^Bot /, "").charAt(0).toUpperCase())) + "</span>"; }
function pilota(p, posa){
  var c = COL[p.c], u = "#dfe3ff", h = hash(p.name);
  return '<div class="pil p' + posa + '"><svg viewBox="0 0 200 250"><g class="cor"><g class="bl"><path d="' + (posa === 1 ? "M150 118L178 66" : "M150 122L170 168L132 178") + '" stroke="' + c + '" stroke-width="25" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="' + (posa === 1 ? 181 : 128) + '" cy="' + (posa === 1 ? 58 : 179) + '" r="13" fill="' + u + '"/></g>' +
    '<path d="M44 130q4-28 36-30h40q32 2 36 30l-8 120H52z" fill="' + c + '"/><path d="M100 100v150" stroke="rgba(10,11,42,.28)" stroke-width="3"/><path d="M80 100q20 20 40 0" fill="none" stroke="#fff" stroke-width="7"/><path d="M58 150h28v14H58z" fill="rgba(255,255,255,.85)"/><path d="M52 214h96l-1 14H53z" fill="rgba(10,11,42,.35)"/></g>' +
    '<g class="br"><path d="' + (posa === 2 ? "M50 122L24 84L40 52" : "M50 118L20 70") + '" stroke="' + c + '" stroke-width="25" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="' + (posa === 2 ? 43 : 17) + '" cy="' + (posa === 2 ? 46 : 62) + '" r="13" fill="' + u + '"/></g></svg>' +
    '<div class="te" style="border-color:' + c + ";background-color:#ffd49a;" + sfondoFoto(p) + '">' + (p.foto ? "" : '<svg viewBox="0 0 104 104" fill="none" stroke="#14163f" stroke-width="5" stroke-linecap="round">' + VOLTI[h % 4] + "</svg>") + "</div></div>";
}
function autoSu(cs){ for(var i = 0; i < cs.length; i++){ var c = cs[i], p = byId(c.getAttribute("data-p")); if(!p) continue; var x = c.getContext("2d"); x.drawImage(AUTO.fa(p.m, p.c, 3), 0, 0, c.width, c.height); } }

/* ---------- voce: la TV se sa parlare italiano, altrimenti il telefono di chi ospita; se non parla nessuno si vede tutto lo stesso ---------- */
var VOCE = {tv:null, id:0, fatto:null};
function vociTv(){ try{ return window.speechSynthesis && window.SpeechSynthesisUtterance ? speechSynthesis.getVoices().filter(function(v){ return /^it/i.test(v.lang); }) : []; }catch(e){ return []; } }
vociTv(); // la prima chiamata le fa caricare
function parla(testo, poi){
  var id = ++VOCE.id, chiuso = false; function fine(){ if(chiuso || id !== VOCE.id) return; chiuso = true; poi(); }
  VOCE.fatto = fine; if(muto) return;
  function daTelefono(){ var h = capo(); if(h) manda(h.id, {t:"voce", x:testo, k:id}); }
  var v = vociTv(); if(!v.length || VOCE.tv === false){ daTelefono(); return; }
  try{ var u = new SpeechSynthesisUtterance(testo), partita = false; u.lang = "it-IT"; u.voice = v[0]; u.rate = 1.08; u.onstart = function(){ partita = true; }; u.onend = fine; speechSynthesis.cancel(); speechSynthesis.speak(u);
    setTimeout(function(){ if(!partita && id === VOCE.id){ VOCE.tv = false; speechSynthesis.cancel(); daTelefono(); } }, 900); }catch(e){ VOCE.tv = false; daTelefono(); }
}
function zitti(){ VOCE.id++; VOCE.fatto = null; try{ if(window.speechSynthesis) speechSynthesis.cancel(); }catch(e){} var h = capo(); if(h) manda(h.id, {t:"voce", x:"", k:0}); }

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
function presenta(){
  sess = "gara"; fissaOrdine(); fase = "griglia"; sceglie = false; pausa = null;
  var f = ordine.map(byId).filter(function(p){ return p && !p.wait; }), n = f.length, B = [], i = n;
  // con tante auto i posti dietro passano a coppie: la presentazione non supera mai la mezz'oretta di secondi
  while(i > 0){ if(n > 6 && i > 4 && i - 1 > 3){ B.push([{pos:i, p:f[i - 1]}, {pos:i - 1, p:f[i - 2]}]); i -= 2; } else { B.push([{pos:i, p:f[i - 1]}]); i--; } }
  var e = $("#griglia"), h = '<div class="rag"></div><div class="luce"></div>' + LOGO + '<div class="sc"></div><div class="st"><div class="fi">';
  for(i = 1; i <= n; i++) h += '<div class="pz' + (i % 2 ? "" : " gi") + '" data-n="' + i + '" style="left:' + -(i - 1) * 7 + 'rem"><b>' + i + '</b><canvas data-p="' + esc(f[i - 1].id) + '" width="128" height="88"></canvas></div>';
  e.innerHTML = h + "</div></div>"; autoSu(e.querySelectorAll("canvas")); e.hidden = false; $("#pan").hidden = true; $("#indietro").hidden = true;
  GRI = {B:B, i:-1, n:n, id:GRI.id + 1 || 1}; e.querySelector(".fi").style.transform = "translateX(" + (n - 1) * 7 + "rem)"; avvisa(); var io = GRI.id; setTimeout(function(){ avantiG(io); }, 350);
}
function avantiG(io){
  if(fase !== "griglia" || io !== GRI.id) return;
  GRI.i++; var b = GRI.B[GRI.i], e = $("#griglia"), sc = e.querySelector(".sc");
  if(!b){ chiudiG(); return; }
  function mostra(){
    if(fase !== "griglia" || io !== GRI.id) return;
    var pole = b[0].pos === 1, q = b.map(function(x, j){ return '<div class="ca' + (j ? " b" : "") + '"><div class="nu">' + x.pos + "</div>" + pilota(x.p, pole ? 1 : (x.pos + hash(x.p.name)) % 3 === 0 ? 1 : (x.pos % 2 ? 2 : 0)) + '<div class="no">' + esc(x.p.name) + '</div><div class="po">' + (pole ? "POLE POSITION" : x.pos + "° posto") + (x.p.q ? " · " + crono(x.p.q) : "") + "</div></div>"; }).join("");
    sc.className = "sc" + (pole ? " pole" : ""); sc.innerHTML = q; e.querySelector(".luce").className = "luce" + (pole ? " si" : "");
    var pz = e.querySelectorAll(".pz"), ult = b[b.length - 1].pos; for(var i = 0; i < pz.length; i++){ var n = +pz[i].getAttribute("data-n"), ora = b.some(function(x){ return x.pos === n; }); pz[i].className = "pz" + (n % 2 ? "" : " gi") + (n >= ult ? " on" : "") + (ora ? " ora" : ""); }
    e.querySelector(".fi").style.transform = "translateX(" + (ult - 1) * 7 + "rem)"; suono(pole ? "pole" : "posto");
    var minimo = false, voce = false, da = Date.now(); function forse(){ if(minimo && voce) avantiG(io); }
    parla(detto(b, GRI.n), function(){ voce = true; forse(); });
    setTimeout(function(){ minimo = true; forse(); }, pole ? 2600 : 1500);
    setTimeout(function(){ if(!voce){ voce = true; forse(); } }, pole ? 4200 : b.length > 1 ? 4200 : 3000); // se la voce non c'è o si inceppa si va avanti
  }
  if(GRI.i){ sc.className += " via"; setTimeout(mostra, 230); } else mostra();
}
function chiudiG(){ if(fase !== "griglia") return; GRI.id++; zitti(); spegniG(); parti(); }
function spegniG(){ $("#griglia").hidden = true; $("#griglia").innerHTML = ""; $("#indietro").hidden = false; }

/* ---------- arrivo e classifiche ---------- */
function bandiera(p, pos){
  var r = R[1], d = document.createElement("div"), y = r.y / 16 - 9 - (bandiera.n = ((bandiera.n || 0) + 1) % 3) * 3.7; d.className = "arr"; d.innerHTML = "<span></span><em>" + pos + "°</em>" + esc(p.name);
  d.style.left = Math.max(24, Math.min(76, r.x / 16 - 9)) + "rem"; d.style.top = y + "rem"; $("#stage").appendChild(d); setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 2700);
}
function lampeggia(p, cl){ var e = RIGHE[p.id]; if(!e) return; e.className = "row"; e.offsetWidth; e.className = "row " + cl; }
function podio(cl){ // i primi tre salgono dal terzo al primo, poi scorrono gli altri
  var h = "", X = cl.length > 3 ? [22, 2, 42] : [37.5, 17, 58], A = [13, 9.5, 7], g = [cl[0], cl[1], cl[2]];
  g.forEach(function(p, i){ if(!p) return; var t = (2 - i) * .6 + .1; h += '<div class="g g' + (i + 1) + '" style="left:' + X[i] + "rem;height:" + (A[i] + 22) + 'rem"><div class="n" style="top:0;animation-delay:' + (t + .35) + 's">' + esc(p.name) + "<small>" + (p.fin ? orario(p.fin) : "giro " + Math.min(GIRI, p.giri + 1)) + '</small></div><div style="position:absolute;left:0;bottom:' + (A[i] - 1.2) + 'rem;width:17rem;height:17.5rem">' + pilota(p, i === 0 ? 1 : i === 1 ? 2 : 0).replace('class="pil', 'style="animation-delay:' + (t + .2) + 's" class="pil') + '</div><div class="bl" style="height:' + A[i] + "rem;line-height:" + (A[i] - .6) + "rem;animation-delay:" + t + 's">' + (i + 1) + "</div></div>"; });
  if(cl.length > 3){ h += '<div class="al" style="top:' + (9 - Math.min(9, cl.length - 3)) * 1.87 + 'rem">'; cl.slice(3).forEach(function(p, i){ h += '<div class="posto" style="animation-delay:' + (1.9 + i * .08).toFixed(2) + 's"><b>' + (i + 4) + '</b><canvas data-p="' + esc(p.id) + '" width="128" height="88"></canvas>' + bollo(p, 2) + esc(p.name) + "<em>" + (p.fin ? orario(p.fin) : "giro " + Math.min(GIRI, p.giri + 1)) + "</em></div>"; }); h += "</div>"; }
  return '<div id="podio">' + h + "</div>";
}
