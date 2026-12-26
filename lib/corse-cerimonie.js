/* GRAN PREMIO DI·VANO, le parti da vedere: presentazione della griglia (piloti, foto, voce), semaforo, bandiera, podio e classifiche.
   Usa le variabili di tv.html, si carica prima. Solo sintassi vecchia e animazioni di transform/opacity (browser delle TV). */
(function(){ var s = document.createElement("style"); s.textContent = [
/* bollino con foto o iniziale */
".av{display:inline-block;border-radius:50%;background-size:cover;background-position:center;text-align:center;color:#120d2b;font-weight:700;overflow:hidden}",
/* presentazione della griglia */
/* il colore pieno sotto le sfumature non si vede, ma dice alla TV che lo sfondo copre tutto: senza, a ogni fotogramma mescolava anche il cielo e le sfere nascosti sotto (24/12) */
"#griglia{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;background:linear-gradient(#1b1e5c,#0d0f2e 70%) #0d0f2e}#griglia .logo{position:absolute;left:0;width:100%;top:2rem;z-index:2}",
"#griglia .rag{position:absolute;left:0;top:0;width:100%;height:100%;background:radial-gradient(ellipse at 50% 35%,#1b1e5c,#07081c 70%)}",
"#griglia .sc{position:absolute;left:0;top:0;width:100%;height:42.5rem;overflow:hidden;background:#07060c}",
"@font-face{font-family:GrigliaNome;src:url(lib/griglia-nome.woff2) format('woff2');font-display:swap}@font-face{font-family:GrigliaCorsivo;src:url(lib/griglia-corsivo.woff2) format('woff2');font-display:swap}",
/* un pilota: filmato (o immagine ferma) a tutta larghezza, a sinistra nome e posto. Il nome prima si colora, poi diventa bianco. Solo transform e opacity */
"#griglia .ca{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden}#griglia .via .ca{opacity:0;transition:opacity .22s}#griglia .att .ca{opacity:.01}.povera #griglia .ferma.si,.povera #griglia .insieme{animation:entraP .4s ease-out}.povera #griglia .insieme .ferma.si,.povera #griglia .gn span{animation:none}#stage .att,#stage .att *,#stage .att :after{animation-play-state:paused!important}#griglia .ferma{position:absolute;left:0;top:0;width:100rem;height:42.5rem;background-size:100% 100%;opacity:0}#griglia .ferma.si{opacity:1;animation:entraP .5s ease-out,vicino 7s linear both;transform-origin:69% 40%}#griglia .ferma.inizio{opacity:1;animation:none}#griglia video{position:absolute;left:0;top:0;width:100rem;height:42.5rem;object-fit:cover;opacity:0;transition:opacity .35s}#griglia video.si{opacity:1}#griglia .insieme{position:absolute;left:0;top:0;width:100rem;height:42.5rem;animation:entraP .5s ease-out,vicino 7s linear both;transform-origin:69% 40%}#griglia .insieme .ferma.si{animation:none}#griglia .viso{position:absolute}#griglia .due .insieme{left:-43rem}#griglia .due .insieme .ferma{left:43rem}",
"@keyframes entraP{from{opacity:0}to{opacity:1}}@keyframes vicino{from{transform:scale(1)}to{transform:scale(1.06)}}@keyframes scopre{from{transform:translateX(-101%)}to{transform:none}}@keyframes ricopre{from{transform:translateX(101%)}to{transform:none}}@keyframes scorre{from{transform:translateX(3rem)}to{transform:translateX(-3rem)}}",
"#griglia .gn{position:absolute;left:0;top:8rem;width:56rem;height:27rem;overflow:hidden}#griglia .gn span{position:absolute;left:3rem;top:0;font:900 27rem/27rem GrigliaNome,Arial Black,sans-serif;white-space:nowrap;text-transform:uppercase;background:linear-gradient(90deg,rgba(255,255,255,.1) 31.7rem,rgba(255,255,255,0) 48.5rem);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:scorre 7s linear both}", // la sfumatura sta nel colore delle lettere: con mask-image la TV rifaceva la scritta gigante a ogni fotogramma, due terzi di tutto il lavoro grafico della presentazione (23/12)
"#griglia .te{position:absolute;left:6rem;bottom:6rem;width:41rem;text-align:left;white-space:nowrap}#griglia .te .av{animation:entraP .5s .25s ease-out both;border:.25rem solid #fff;box-sizing:border-box}#griglia .cu{display:block;font:400 4.6rem/5rem GrigliaCorsivo,Georgia,serif;margin:.7rem 0 -.2rem .2rem;animation:entraP .5s .3s ease-out both}",
"#griglia .no{position:relative;display:inline-block;font:900 8rem/1.12 GrigliaNome,Arial Black,sans-serif;text-transform:uppercase;overflow:hidden;vertical-align:top}#griglia .no b{display:block;overflow:hidden;font-weight:900;animation:scopre .5s .15s cubic-bezier(.2,.8,.3,1) both}#griglia .no b i{display:block;font-style:normal;animation:ricopre .5s .15s cubic-bezier(.2,.8,.3,1) both}#griglia .no b+b{position:absolute;left:0;top:0;width:100%;color:#fff;animation-delay:.6s}#griglia .no b+b i{animation-delay:.6s}",
"#griglia .po{display:block;min-height:3.6rem;margin-top:.5rem;font:600 3rem/3.6rem 'Saira Semi Condensed',Fredoka,sans-serif;font-variant-numeric:tabular-nums;color:#fff;animation:entraP .5s .7s ease-out both}",
/* a coppie (tante auto): due immagini ferme affiancate. Ognuna è larga solo la sua metà: a tutta larghezza la TV preparava il doppio dei punti, metà mai visti */
"#griglia .due .ca{width:50rem}#griglia .due .ca.b{left:50rem}#griglia .due .ferma{left:0;width:50rem;object-fit:cover;object-position:86% 50%;background-size:100rem 42.5rem;background-position:-43rem 0;transform-origin:26rem 17rem}#griglia .due .te{left:2.6rem;bottom:1.8rem;width:44.8rem}#griglia .due .ombra{position:absolute;left:0;bottom:0;width:100%;height:24rem;background:linear-gradient(rgba(5,4,10,0),rgba(5,4,10,.92))}#griglia .due .no{font-size:5.4rem}#griglia .due .cu{font-size:3.6rem;line-height:4rem;margin-top:.4rem}",
/* sotto, la griglia vera che scorre dall'ultimo al primo. Ogni posto è una tela sola con dentro numero, auto e piazzola (pezzoG): prima erano tre pezzi sotto un'unica trasparenza, e la TV li ridisegnava a parte a ogni fotogramma, uno per auto. Con 12 auto non ce la faceva (Samu, 24/12) */
"#griglia .st{position:absolute;left:0;top:42.5rem;width:100%;height:13.75rem;background:#0a0b1e}#griglia .fi{position:absolute;left:45rem;top:0;height:100%;white-space:nowrap;transition:transform .55s cubic-bezier(.3,.8,.3,1)}",
"#griglia .pz{position:absolute;top:1.1rem;width:9.4rem;height:5rem;transition:transform .3s}#griglia .pz.gi{top:6.6rem}#griglia .pz.ora{transform:scale(1.14)}#stage #griglia .pz canvas{left:-1.6rem;top:-.2rem;width:11.8rem;height:5.4rem;opacity:.35;transition:opacity .3s}#stage #griglia .pz.on canvas{opacity:1}",
/* semaforo (Samu, 23/12: «si spengono come in verità», poi «mettiamo i droni»): cinque droni, ognuno col suo pannello. Arrivano uno dopo l'altro, restano in volo e, appena le luci si spengono, se ne vanno.
   Immagini già pronte (lib/droni/); si muovono solo transform e opacity. Le pale sono due immagini che si alternano. Vengono e vanno dalla parte opposta alla griglia: le auto non sono mai coperte */
"#luci .dr{position:absolute;top:0;width:17.708rem;height:29.6875rem;animation:drarriva .7s cubic-bezier(.2,.75,.3,1) both;will-change:transform}#luci .dr p{position:absolute;left:0;top:0;width:100%;height:100%;margin:0;background:url(lib/droni/drone.webp?v=1) 0 0/100% 100% no-repeat;animation:drvola 1.1s ease-in-out infinite alternate;will-change:transform}",
"#luci .dr b,#luci .dr u{position:absolute;left:0;top:4.678%;width:100%;height:21.404%;background:url(lib/droni/pale-a.webp?v=1) 0 0/100% 100% no-repeat;animation:drpale .11s linear infinite alternate;will-change:opacity}#luci .dr u{background-image:url(lib/droni/pale-b.webp?v=1);animation-delay:-.11s}",
"#luci .dr i{position:absolute;left:0;top:37.895%;width:100%;height:62.105%;opacity:0;background:url(lib/droni/acceso.webp?v=1) 0 0/100% 100% no-repeat}#luci .dr i.si{opacity:1;transition:opacity .07s linear}#luci .sem.spento i{opacity:0;transition:none}#luci .sem.spento .dr{animation:drvia .9s cubic-bezier(.45,0,.8,.6) both}",
"@keyframes drarriva{from{transform:translate(var(--x),var(--y))}to{transform:translate(0,0)}}@keyframes drvia{from{transform:translate(0,0)}to{transform:translate(var(--x),var(--y))}}@keyframes drvola{from{transform:translateY(-.3rem)}to{transform:translateY(.3rem)}}@keyframes drpale{from{opacity:1}to{opacity:.15}}",
"#luci .lieve .dr p,#luci .lieve b{animation:none}#luci .lieve u{display:none}",
/* se le immagini non arrivano: lo stesso semaforo con cerchi semplici, senza droni */
"#luci .povero .dr p{top:9rem;height:11rem;left:1.35rem;width:15rem;background:#08090f;border-radius:2rem}#luci .povero b,#luci .povero u{display:none}#luci .povero .dr i{left:4rem;top:2rem;width:7rem;height:7rem;border-radius:50%;background:#ff2318}",
/* arrivo (Samu, 22/12): mai sopra la pista, c'è chi sta ancora correndo. La bandiera a scacchi sventola nella riga della classifica e lì resta */
".row s.ba{position:absolute;right:.05rem;top:.1em;width:.42em;height:.26em;font-size:1em;border-radius:.12em;background-color:#fff;background-image:linear-gradient(45deg,#14163f 25%,transparent 25%,transparent 75%,#14163f 75%),linear-gradient(45deg,#14163f 25%,transparent 25%,transparent 75%,#14163f 75%);background-size:.13em .13em;background-position:0 0,.065em .065em;transform-origin:0 50%;animation:sventola .3s ease-in-out 8 alternate}",
"@keyframes sventola{from{transform:skewY(-9deg) scaleX(1)}to{transform:skewY(9deg) scaleX(.88)}}",
".row:after{content:'';position:absolute;left:0;top:0;width:100%;height:100%;background:#a96bff;opacity:0;will-change:opacity}.row.vel:after{animation:lampo 1.3s ease-out}.row.sale:after{background:#14d494;animation:lampo .8s ease-out}.row.arrivo:after{background:#ffa41b;animation:lampo 1.3s ease-out}.row.bis:after{animation-name:lampo2}@keyframes lampo{0%{opacity:.75}100%{opacity:0}}@keyframes lampo2{0%{opacity:.75}100%{opacity:0}}",
/* classifica finale «Notturna» (scelta di Samu, 22/12): fondo buio coi riflettori, podio al centro con le tre auto in 3D, gli altri sotto; si scopre dall'ultimo al primo.
   Posti in rem assoluti, così sta uguale su ogni TV. Tutto fermo dopo l'ingresso: si animano solo transform e opacity */
".notte{position:absolute;left:0;top:0;width:100%;height:100%;background:radial-gradient(60rem 26rem at 50% 32rem,#27348f 0,#141b52 45%,rgba(8,11,34,0) 100%),linear-gradient(#070a22,#0b1036 60%,#060819) #070a22}.notte i{position:absolute;left:0;top:0;width:100%;height:36rem;background:conic-gradient(from 180deg at 50% -6rem,rgba(150,175,255,.3) 0,rgba(150,175,255,.16) 9deg,rgba(150,175,255,0) 17deg,rgba(150,175,255,0) 24deg,rgba(150,175,255,.13) 31deg,rgba(150,175,255,0) 40deg,rgba(150,175,255,0) 320deg,rgba(150,175,255,.13) 329deg,rgba(150,175,255,0) 336deg,rgba(150,175,255,0) 343deg,rgba(150,175,255,.16) 351deg,rgba(150,175,255,.3) 360deg);-webkit-mask-image:linear-gradient(#000 40%,transparent)}.notte~*{position:relative}",
".pan .notte+.logo{padding-top:1.1rem;font-size:1.6rem}.pan #esito.gara{position:absolute;left:0;top:0;width:100%;height:100%}.pan #esito.gara h1{position:absolute;left:0;top:5.2rem;width:100%;margin:0;font-size:4.2rem;line-height:4.3rem;white-space:nowrap}#esito h1 small{display:block;font-size:1.5rem;line-height:1.8rem;letter-spacing:.35em;padding-left:.35em;color:#ffb84a;text-transform:uppercase}",
"#podio{position:absolute;left:0;top:0;width:100%;height:100%}#podio .g{position:absolute;width:29rem}#podio .g1{left:35.5rem}#podio .g2{left:6rem}#podio .g3{left:65rem}",
"#podio .n{position:absolute;left:0;top:0;width:100%;height:100%;white-space:nowrap}#podio .n>b{position:absolute;left:1.3rem;bottom:.4rem;font-size:6.6rem;line-height:6.6rem;font-weight:700}#podio .g1 .n>b{font-size:8.6rem;line-height:8.4rem;color:#ffb84a}#podio .n div{position:absolute;right:1.4rem;bottom:.6rem;text-align:right}#podio u{display:block;text-decoration:none}#podio .n u{font-size:1.75rem;line-height:1.9rem;font-weight:600}#podio .n strong{display:block;font-size:3rem;line-height:3rem;font-weight:700}#podio .g1 .n u{font-size:2.2rem;line-height:2.5rem}#podio .g1 .n strong{font-size:4rem;line-height:4rem}#podio .n .kmh{display:block;font-size:1.45rem;line-height:1.8rem;min-height:1.8rem}",
/* velocità di punta: chi ha la più alta ce l'ha in azzurro */
"#podio .kmh{font-weight:700;color:#fff}#podio .kmh i{font-style:normal;font-size:.68em;font-weight:600;color:#aab6f5}#podio .kmh.top{color:#5cd0ff}",
"#podio .r{position:absolute;width:29rem;height:3.5rem;line-height:3.5rem;background:rgba(125,145,255,.13);text-align:left;white-space:nowrap;overflow:hidden;}#podio .r>*{position:absolute;top:0}#podio .r>b{left:0;width:2.8rem;text-align:center;font-size:1.7rem;font-weight:700}#podio .r>i{left:2.9rem;width:.3rem;height:100%}#stage #podio .r canvas{left:3.7rem;top:.6rem;width:3.4rem;height:2.34rem}#podio .r u{left:7.6rem;font-size:1.4rem;font-weight:600;max-width:6.4rem;overflow:hidden;text-overflow:ellipsis}#podio .r .kmh{right:8.2rem;font-size:1.25rem}#podio .r strong{right:.9rem;font-size:2.15rem;font-weight:700}",
"#podio .fa{position:absolute;top:48.4rem;width:29rem;height:3rem;line-height:3rem;padding:0 1.1rem;background:rgba(125,145,255,.13);text-align:left;font-size:1.35rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#podio .fa small{font-size:1.05rem;font-weight:600;color:#aab6f5;margin-right:.6rem}#podio .fa.o small{display:inline-block;vertical-align:top;padding-top:.3rem;font-size:.95rem;line-height:1.2rem}#podio .fa em{float:right;font-style:normal;font-size:2rem;margin-left:.6rem}#podio .fa em i{font-style:normal;font-size:.55em}#podio .fa.v{background:linear-gradient(90deg,#7a2bf0,#9c4dff)}#podio .fa.v small{color:#fff}#podio .fa.k em{color:#5cd0ff}#podio .fa.o em{color:#ffd21f}",
".fin .posto{animation:riga .4s cubic-bezier(.2,.9,.3,1) both;border-radius:0;background:rgba(125,145,255,.13)}",
/* la griglia vista dall'alto, prima dei semafori (Samu, 23/12), in metallo col carattere «Cruscotto» (24/12): pista, auto e targhe sono una tela sola, piena e opaca, che scende dall'ultimo alla pole.
   Si muove soltanto il nastro, con un'unica transizione di transform; niente testi o riquadri da ridisegnare mentre scorre */
"@font-face{font-family:Oxanium;font-weight:400 700;font-display:swap;src:url(lib/acciaio/oxanium-700.woff2?v=1) format('woff2')}@font-face{font-family:Oxanium;font-weight:800;font-display:swap;src:url(lib/acciaio/oxanium-800.woff2?v=1) format('woff2')}",
"#griglia .nas{position:absolute;left:0;top:0;width:100%;will-change:transform}#stage #griglia .nas canvas{left:0;top:0;width:100rem;height:100%}",
"#griglia .tes{position:absolute;left:0;top:0;width:100%;height:12rem;background:linear-gradient(90deg,#3a4259,#aab4cc 22%,#fff 50%,#aab4cc 78%,#3a4259) 0 10.4rem/100% .16rem no-repeat,linear-gradient(rgba(3,4,12,.75),rgba(3,4,12,0)) 0 10.56rem/100% 1.44rem no-repeat,linear-gradient(rgba(120,136,184,.34),rgba(60,70,104,.12) 48%,rgba(0,0,0,.3) 52%,rgba(40,48,78,.2)) 0 0/100% 10.4rem no-repeat,linear-gradient(#0b0d18,#0b0d18) 0 0/100% 10.4rem no-repeat}",
"#griglia .tes~.logo{top:.9rem;font-size:1.6rem}#griglia .tes h2{position:absolute;left:0;top:4.7rem;width:100%;text-align:center;font:800 4.3rem/4.8rem Oxanium,'Saira Semi Condensed',Fredoka,sans-serif;letter-spacing:.06em;text-indent:.06em;text-transform:uppercase;white-space:nowrap;background:linear-gradient(#fff 18%,#c3cbdd 46%,#7f8aa6 53%,#dfe5f2 82%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}",
"#griglia .lam{position:absolute;left:3rem;width:29.4rem;height:7.4rem;overflow:hidden;border-radius:1rem}#griglia .lam i{position:absolute;left:0;top:0;width:9rem;height:100%;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.7),rgba(255,255,255,0));animation:lamina 1.3s ease-in-out both}@keyframes lamina{from{transform:translateX(-9rem)}to{transform:translateX(30rem)}}",
"@keyframes sfuma{from{opacity:0}to{opacity:1}}@keyframes riga{from{opacity:0;transform:translateX(5rem)}to{opacity:1;transform:none}}"
].join("\n"); document.head.appendChild(s); })();
var SEMI = ["drone", "acceso", "pale-a", "pale-b"].map(function(n){ var m = new Image(); m.src = "lib/droni/" + n + ".webp?v=1"; return m; }); // caricate subito: al via sono già pronte
function SEMAFORO(){
  var h = "", su = inGara().some(function(p){ return p.y < 300; }), i; // griglia in alto: i droni vengono dal basso
  for(i = 0; i < 5; i++) h += '<div class="dr" style="left:' + (i * 15.885).toFixed(3) + "rem;--x:" + (i - 2) * 3 + "rem;--y:" + (su ? 46 : -46) + "rem;animation-delay:" + (i * .22).toFixed(2) + 's"><p style="animation-delay:-' + (i * .73 % 2.2).toFixed(2) + 's"><b></b><u></u><i></i></p></div>';
  h = h.split(/(?=<div class="dr")/); SEMAFORO.resto = h.slice(1); SEMAFORO.n = 0; h = h[0]; // gli altri quattro entrano uno alla volta (aggiungiDrone): preparare cinque droni nello stesso istante bloccava la TV
  return '<div class="sem' + (SEMI.every(function(m){ return m.naturalWidth; }) ? "" : " povero") + (leggero ? " lieve" : "") + '">' + h + "</div>"; // sulle TV lente: niente dondolio e pale ferme, restano arrivo e partenza
}
function aggiungiDrone(){ if(!SEMAFORO.resto || !SEMAFORO.resto.length || tempo < (SEMAFORO.n + 1) * .13) return; var e = $("#luci .sem"), i = ++SEMAFORO.n, h = SEMAFORO.resto.shift(); if(!e) return; e.insertAdjacentHTML("beforeend", h); e.lastChild.style.animationDelay = Math.max(0, i * .22 - tempo).toFixed(2) + "s"; } // arrivano negli stessi istanti di prima
/* luci spente: prima quello al centro, poi gli altri verso l'esterno. In 1,3 s non c'è più niente sullo schermo */
function droniVia(){ var e = $("#luci .sem"), i, d; if(!e) return; d = e.querySelectorAll(".dr"); for(i = 0; i < d.length; i++) d[i].style.animationDelay = (.16 + Math.abs(i - 2) * .06).toFixed(2) + "s"; e.className += " spento"; setTimeout(function via(){ if(fase === "luci" || $("#luci .sem") !== e) return; if(e.lastChild){ e.removeChild(e.lastChild); setTimeout(via, 50); } else { $("#luci").hidden = true; $("#luci").innerHTML = ""; } }, 1350); } // uno alla volta: cinque insieme erano un fotogramma perso
/* il ronzio dei droni (Samu, 23/12): registrazione VERA di un drone in volo (DroneAudioSet, Augmented Human Lab, licenza MIT: lib/droni/LICENZA.txt), sovrapposta cinque volte ad altezze diverse e addolcita.
   Sta sotto ai motori e alla voce, sale di tono e si allontana quando partono. Chiamata da motori() ogni 70 ms */
var RONZIO = {buf:null, chiesto:0, v:null};
function ronzio(on, t, parla){
  var R = RONZIO, v = R.v, via = fase === "gara" && tempo < 1.2, c;
  if(!R.buf && Date.now() - R.chiesto > 15000 && window.fetch){ R.chiesto = Date.now(); fetch("lib/droni/droni.mp3?v=1").then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(function(b){ AC.decodeAudioData(b, function(x){ R.buf = x; }, function(){}); }).catch(function(){}); }
  if(!on || !(fase === "luci" || via)){ if(v){ R.v = null; v.g.gain.setTargetAtTime(0, t, .08); v.s.stop(t + .5); } return; }
  if(!v){ if(!R.buf || via) return; v = R.v = {s:AC.createBufferSource(), f:AC.createBiquadFilter(), g:AC.createGain()}; v.s.buffer = R.buf; v.s.loop = true; v.s.loopStart = .09; v.s.loopEnd = 2.29; v.s.playbackRate.value = 1.2; v.f.type = "lowpass"; v.f.frequency.value = 1100; v.g.gain.value = 0; v.s.connect(v.f); v.f.connect(v.g); v.g.connect(USC); v.s.start(t, .09 + Math.random() * 2); }
  c = via ? (tempo < .4 ? VOLD * 1.25 : 0) : VOLD; v.g.gain.setTargetAtTime(c * parla, t, via ? .22 : .35); v.s.playbackRate.setTargetAtTime(via ? 1.4 : 1, t, .4); v.f.frequency.setTargetAtTime(via && tempo > .4 ? 900 : 2600, t, .3);
}
var VOLD = .12;

function sfondoFoto(p){ return p.foto ? "background-image:url(" + p.foto + ")" : ""; } // la foto è già stata controllata in ricevi(): solo data:image in base64
function iniziale(p){ return p.name.charAt(0).toUpperCase(); }
function bollo(p, d){ return '<span class="av" style="width:' + d + "rem;height:" + d + "rem;line-height:" + d + "rem;font-size:" + (d * .56).toFixed(2) + "rem;background-color:" + COL[p.c] + ";color:" + SCRITTE[p.c] + ";" + sfondoFoto(p) + '">' + (p.foto ? "" : esc(iniziale(p))) + "</span>"; }
function autoSu(cs, piano, da){ // piano: un'auto per fotogramma, le righe della classifica entrano comunque una dopo l'altra
  for(var i = da || 0; i < cs.length; i++){ if(piano && i > (da || 0)){ requestAnimationFrame(function(){ autoSu(cs, true, i); }); return; } var c = cs[i], p = byId(c.getAttribute("data-p")); if(!p) continue; var x = c.getContext("2d"); x.drawImage(AUTO.fa(p.m, p.c, 3), 0, 0, c.width, c.height); } }

/* ---------- voce: le registrazioni (lib/corse-voci); se mancano parla la TV, altrimenti il telefono di chi ospita; se non parla nessuno si vede tutto lo stesso ---------- */
var VOCE = {tv:null, id:0, fatto:null, on:[], usc:null}, FRASI = ["griglia", "vincitore"];
for(var iv = 1; iv <= 12; iv++) FRASI.push("p" + iv);
function preparaVoci(){ if(AC) VOCI.carica(AC, function(){ return FRASI.concat(P.map(function(p){ return VOCI.nome(p.name); }).filter(Boolean), CRONACA.tutte(), BOX.tutte(), PREMIO.tutte(), SVELA.voci, SIGLA.voci()); }); }
/* dice i pezzi uno dietro l'altro e restituisce quanto dura (0 = non può); i nomi senza registrazione si saltano */
function speaker(k, at){ if(finto) return 0; // giro di riscaldamento
  if(ferma() || fase === "griglia") preparaVoci(); if(muto || !AC || AC.state !== "running" || !k.length || !VOCI.pezzo(k[0])) return 0;
  tocca("voce"); if(!VOCE.usc){ VOCE.usc = AC.createGain(); VOCE.usc.gain.value = 1.15; VOCE.usc.connect(USC); }
  var t = AC.currentTime + (at || 0), da = t;
  k.forEach(function(n, i){ var b = n && VOCI.pezzo(n), s; if(!b) return; s = AC.createBufferSource(); s.buffer = b; s.connect(VOCE.usc); s.start(t); t += b.duration + (/^(p|s)\d/.test(n) ? .02 : /^g-[a-z]+[A-Z]*N\d/.test(n) ? .06 : /^t-/.test(n) && /^s\d/.test(k[i + 1] || "") ? .12 : .22); VOCE.on.push(s); s.onended = function(){ var i = VOCE.on.indexOf(s); if(i >= 0) VOCE.on.splice(i, 1); }; });
  if(window.ADMusica) ADMusica.duck(t - AC.currentTime); if(window.ATTESA) ATTESA.duck(t - AC.currentTime); if(window.MGRI) MGRI.duck(t - AC.currentTime); VOCE.fino = t; // finché parla, musica e motori restano sotto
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

/* voci, suoni e animazioni partono solo quando la schermata nuova si vede davvero. Sulla Fire TV la voce cominciava con ancora la schermata di prima (Samu, 23/12): i suoni vanno per conto loro, mentre la TV
   stava ancora aprendo le immagini. Qui si aspetta che la pagina abbia ripreso a girare: tre fotogrammi di fila senza intoppi. Finché aspetta, la classe .att tiene ferme le animazioni.
   Su una TV veloce sono 50 millesimi. Dopo max si parte comunque */
function vista(poi, max){
  var fatto = false, u = 0, ok = 0; function via(){ if(fatto) return; fatto = true; clearTimeout(o); poi(); }
  var o = setTimeout(via, max || 2500);
  requestAnimationFrame(function giro(t){ if(fatto) return; ok = u && t - u < 90 ? ok + 1 : 0; u = t; if(ok >= 2) via(); else requestAnimationFrame(giro); });
}

/* ---------- presentazione della griglia ---------- */
try{ document.fonts.load('700 20px Oxanium'); document.fonts.load('800 20px Oxanium'); }catch(e){} // pronti prima della griglia dall'alto: lì le scritte stanno in una tela
var METALLI = ["carbonio.png", "spazzolato.webp"].map(function(n){ var m = new Image(); m.src = "lib/colonna/" + n; return m; });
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
/* quale filmato: casco in testa (colore) o, per chi ha mandato il viso, casco sotto il braccio ("v" + colore) */
function pilota(p){ return (p.volto ? "v" : "") + p.c; }
/* la griglia dall'alto si disegna già durante il caricamento: vero quando è pronta. vivo() falso = si smette */
var PREG = null;
function schierati(){ return ordine.map(byId).filter(function(p){ return p && !p.wait; }); }
function preparaG(vivo){
  if(!PREG || !ordine || PREG.chi !== chiG(schierati())){ var s = sess; sess = "gara"; fissaOrdine(); sess = s; var f = schierati(), n = f.length, io = PREG = {chi:chiG(f), asf:null}; asfalto(f, giuG(n), POLE + giuG(n) + (n - 1) * FILA + 58, function(){ return PREG === io && vivo(); }, function(tela){ io.asf = tela; }); }
  return !!PREG.asf;
}
// con tante auto i posti dietro passano a coppie: la presentazione non supera mai la mezz'oretta di secondi
function gruppiG(f){ var n = f.length, B = [], i = n; while(i > 0){ if(n > 6 && i > 4 && i - 1 > 3){ B.push([{pos:i, p:f[i - 1]}, {pos:i - 1, p:f[i - 2]}]); i -= 2; } else { B.push([{pos:i, p:f[i - 1]}]); i--; } } return B; }
function pezzoG(c, p, n){ // un posto del nastro in basso, tutto in una tela: 11,8 x 5,4 rem, il riquadro comincia 1,6 più a destra e ,2 più giù
  var k = Math.min(24, (parseFloat(getComputedStyle(document.documentElement).fontSize) || 12.8) * 1.14), x; c.width = Math.ceil(11.8 * k); c.height = Math.ceil(5.4 * k); x = c.getContext("2d"); x.scale(c.width / 11.8, c.height / 5.4); x.translate(1.6, .2);
  x.strokeStyle = "rgba(223,227,255,.6)"; x.lineWidth = .22; x.beginPath(); x.moveTo(9, .41); x.lineTo(9.79, .41); x.lineTo(9.79, 4.59); x.lineTo(9, 4.59); x.stroke();
  x.drawImage(AUTO.fa(p.m, p.c, 3), .8, -.2, 7.6, 5.2); x.font = "700 1.3px " + getComputedStyle($("#griglia")).fontFamily; x.textAlign = "right"; x.fillStyle = "#cfc6ff"; x.fillText(String(n), .6, 2.83);
}
function nastroG(f){
  var i, n = f.length, e = $("#griglia"), h = '<div class="rag"></div><div class="sc"></div>' + LOGO + '<div class="st"><div class="fi">';
  for(i = 1; i <= n; i++) h += '<div class="pz' + (i % 2 ? "" : " gi") + '" data-n="' + i + '" style="left:' + -(i - 1) * 7 + 'rem"><canvas></canvas></div>';
  e.innerHTML = h + "</div></div>"; [].forEach.call(e.querySelectorAll(".pz canvas"), function(c, j){ pezzoG(c, f[j], j + 1); });
  return e;
}
function scenaG(b){ var pole = b[0].pos === 1, due = b.length > 1;
  return b.map(function(x, j){ var t = "<i>" + esc(x.p.name) + "</i>"; return '<div class="ca' + (j ? " b" : "") + '"><div class="fi3"></div>' + (due ? '<div class="ombra"></div>' : '<div class="gn"><span>' + esc(x.p.name) + "</span></div>") + '<div class="te">' + bollo(x.p, due ? 4.6 : 6.4) + '<span class="cu">' + (pole ? "Pole position" : maiu(ORD[x.pos]) + " posto") + '</span><div><div class="no"><b style="color:' + COL[x.p.c] + '">' + t + "</b><b>" + t + '</b></div></div><span class="po">' + (x.p.q ? crono(x.p.q) : "") + "</span></div></div>"; }).join("");
}
/* la presentazione provata sotto la barra di caricamento: ogni pilota si vede una volta, coperto, col suo nome. Immagini, caratteri e scritte sono così già aperti quando tocca a loro. k = quale gruppo; falso = finiti */
function provaG(k){
  var e = $("#griglia"), f, B, b, sc; if(k < 0 || fase === "griglia"){ if(fase !== "griglia"){ e.hidden = true; e.innerHTML = ""; } return false; }
  f = schierati(); B = gruppiG(f); b = B[k]; if(!b) return false; if(!k) nastroG(f); e.hidden = false; sc = e.querySelector(".sc"); sc.className = "sc" + (b.length > 1 ? " due" : ""); sc.innerHTML = scenaG(b);
  b.forEach(function(x, j){ PILOTI.prova(sc.querySelectorAll(".fi3")[j], pilota(x.p), x.p.volto && x.p.volto.im, COL[x.p.c]); }); return true;
}
function presenta(){
  preparaVoci();
  sess = "gara"; fissaOrdine(); fase = "griglia"; sceglie = false; pausa = null;
  if(window.MGRI){ MGRI.prepara(muto ? null : AC, window.ATTESA && ATTESA.brano ? .8 : 0); musica(); } // le canzoni della sala si spengono subito, la musica della griglia comincia dopo
  var f = schierati(), n = f.length, B = gruppiG(f), e = nastroG(f);
  e.hidden = false; $("#pan").hidden = true; $("#indietro").hidden = true;
  GRI = {B:B, i:-1, n:n, id:GRI.id + 1 || 1}; e.querySelector(".fi").style.transform = "translateX(" + (n - 1) * 7 + "rem)"; avvisa(); var io = GRI.id, da = Date.now(), colG = f.map(function(p){ return p.pil = pilota(p); }); var mossi = B.filter(function(b){ return b.length < 2; }).map(function(b){ return b[0].p.pil; }); PILOTI.prepara(colG, function(){ return ferma() || fase === "griglia"; }, mossi);
  f.forEach(function(p, i){ setTimeout(function(){ if(fase === "griglia" && io === GRI.id) vestita(p); }, 1200 + i * 250); }); // le auto per la gara, una alla volta: farle tutte al via bloccava il passaggio dalla griglia ai semafori (23/12)
  // se le voci stanno ancora arrivando le si aspetta un attimo, così nessun nome resta muto
  function pronte(){ if(io !== GRI.id) return; if(f.some(function(p){ return p.volto && PILOTI.viso(p.volto.im, COL[p.c]); })){ setTimeout(pronte, 30); return; } var ok = PILOTI.pronti(colG) && (PILOTI.filmati(mossi) || Date.now() - da > 4500) && (muto || !AC || AC.state !== "running" || (VOCI.pezzo("p1") && f.every(function(p){ var v = VOCI.nome(p.name); return !v || VOCI.pezzo(v); }))); if(!ok && Date.now() - da < 7000) setTimeout(pronte, 150); else setTimeout(function(){ avantiG(io); }, 350); }
  // prima si vede la griglia, poi si disegna la pista: a schermo fermo, così tra la griglia e i semafori non c'è l'attesa
  vista(function(){ if(io !== GRI.id) return; disegnaPista(); GRI.asf = null; GRI.chi = chiG(f); var gia = PREG && PREG.chi === GRI.chi && PREG.asf; PREG = null; if(gia) messa(gia); else asfalto(f, giuG(n), POLE + giuG(n) + (n - 1) * FILA + 58, function(){ return fase === "griglia" && io === GRI.id; }, messa); function messa(tela){ GRI.asf = tela; /* anche la striscia vista dall'alto si disegna qui, a schermo fermo: farla nel passaggio dopo la pole dava uno scatto */ var L = povera ? f.slice() : []; (function una(){ if(io !== GRI.id) return; var p = L.shift(); if(!p) return pronte(); vestita(p); setTimeout(una, 20); })(); } }); // TV lenta: anche le auto prima della voce, non durante
}
function avantiG(io){
  if(fase !== "griglia" || io !== GRI.id) return;
  GRI.i++; var b = GRI.B[GRI.i], e = $("#griglia"), sc = e.querySelector(".sc");
  if(!b){ riepilogo(io); return; }
  function mostra(){
    if(fase !== "griglia" || io !== GRI.id) return; GRI.cambio = Date.now();
    var pole = b[0].pos === 1, due = b.length > 1;
    var mancano = b.length; sc.className = "sc att" + (due ? " due" : ""); sc.innerHTML = scenaG(b);
    b.forEach(function(x, j){ var ca = sc.querySelectorAll(".ca")[j], n = ca.querySelector(".no"), l = ca.querySelector(".te").clientWidth, w = n.offsetWidth; if(w > l) n.style.fontSize = ((due ? 5.4 : 8) * l / w * .985).toFixed(2) + "rem"; PILOTI.mostra(ca.querySelector(".fi3"), x.p.pil, !due, /^v/.test(x.p.pil) && x.p.volto ? x.p.volto.im : null, COL[x.p.c], function(){ if(!--mancano) vista(eccolo); }); });
    var visto = false; setTimeout(eccolo, 4000);
    function eccolo(){ if(visto || fase !== "griglia" || io !== GRI.id) return; visto = true; sc.className = "sc" + (due ? " due" : ""); if(window.MGRI) MGRI.suona(AC, USC);
    var pz = e.querySelectorAll(".pz"), ult = b[b.length - 1].pos; for(var i = 0; i < pz.length; i++){ var n = +pz[i].getAttribute("data-n"), ora = b.some(function(x){ return x.pos === n; }); pz[i].className = "pz" + (n % 2 ? "" : " gi") + (n >= ult ? " on" : "") + (ora ? " ora" : ""); }
    e.querySelector(".fi").style.transform = "translateX(" + (ult - 1) * 7 + "rem)"; suono(pole ? "pole" : "posto", GRI.i / Math.max(1, GRI.B.length - 1));
    var minimo = false, voce = false, da = Date.now(); function forse(){ if(minimo && voce) avantiG(io); }
    var dura = parla(detto(b, GRI.n), function(){ voce = true; forse(); }, pezzi(b));
    setTimeout(function basta(){ var m = PILOTI.manca(pole ? 4.6 : 3.3); if(m > 30) return setTimeout(basta, m); minimo = true; forse(); }, pole ? 5000 : due ? 2600 : 3500); // il tempo di vedere le braccia che si incrociano
    setTimeout(function(){ if(!voce){ voce = true; forse(); } }, dura ? dura * 1000 + 600 : pole ? 5000 : due ? 4200 : 3500); // se la voce non c'è o si inceppa si va avanti
    (GRI.B[GRI.i + 1] || []).forEach(function(x){ PILOTI.scalda(x.p.pil); }); }
  }
  if(GRI.i){ sc.className += " via"; setTimeout(mostra, 230); } else mostra();
}
/* la griglia di partenza vista dall'alto: asfalto, piazzole sfalsate e auto scendono dall'alto verso il basso, dall'ultimo posto alla pole; poi i semafori.
   Misure in rem: la prima piazzola sta a POLE dal bordo alto, ogni posto FILA più giù. A nastro fermo si vedono i primi sei */
var POLE = 13.6, FILA = 6.2, LUNGA = 10;
function asfalto(f, giu, alto, vivo, poi){ // il nastro intero, 100 rem: fondo in carbonio, pista, auto e targhe. Si prepara fuori vista, un posto per fotogramma, e si mostra finito: in vista ogni ritocco rimanderebbe alla TV tutta la tela
  var k = Math.min(povera ? 12.8 : 19.2, (parseFloat(getComputedStyle(document.documentElement).fontSize) || 12.8) * Math.min(2, window.devicePixelRatio || 1)), t = document.createElement("canvas"), x, i, y, g, fatti = f.length, attese = 0, FOTOG = {}; f.forEach(function(p){ if(p.foto){ FOTOG[p.id] = new Image(); FOTOG[p.id].src = p.foto; } });
  t.width = Math.round(100 * k); t.height = Math.round(alto * k); x = t.getContext("2d", {alpha:false}); x.scale(k, k);
  function r(c, l, a, w, h){ x.fillStyle = c; x.fillRect(l, a, w, h); }
  function sfuma(a, b, c, oriz){ var g = oriz ? x.createLinearGradient(a, 0, b, 0) : x.createLinearGradient(0, a, 0, b); for(var j = 0; j < c.length; j += 2) g.addColorStop(c[j], c[j + 1]); return g; }
  function tondo(l, a, w, h, q){ x.beginPath(); x.moveTo(l + q, a); x.arcTo(l + w, a, l + w, a + h, q); x.arcTo(l + w, a + h, l, a + h, q); x.arcTo(l, a + h, l, a, q); x.arcTo(l, a, l + w, a, q); x.closePath(); }
  function trama(m, l, a, w, h, mw, mh){ if(!m.complete || !m.naturalWidth) return; x.save(); x.beginPath(); x.rect(l, a, w, h); x.clip(); x.translate(l, a); x.scale(mw / m.naturalWidth, mh / m.naturalHeight); x.fillStyle = x.createPattern(m, "repeat"); x.fillRect(0, 0, w * m.naturalWidth / mw, h * m.naturalHeight / mh); x.restore(); }
  function scritta(s, peso, dim, max, px, py, lato, colori, ombra){ // in pixel veri, così le lettere restano nitide
    var F = "px Oxanium,'Saira Semi Condensed',Fredoka,sans-serif", w, y, g; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.font = peso + " " + dim * k + F; w = x.measureText(s).width; if(w > max * k){ dim *= max * k / w; x.font = peso + " " + dim * k + F; }
    x.textAlign = lato; x.textBaseline = "alphabetic"; y = (py + dim * .35) * k; if(ombra){ x.fillStyle = ombra; x.fillText(s, px * k, y + .1 * k); }
    if(colori.push){ g = x.createLinearGradient(0, y - dim * .7 * k, 0, y); colori.forEach(function(c, j){ g.addColorStop(j < 2 ? j * .48 : j === 2 ? .54 : 1, c); }); x.fillStyle = g; } else x.fillStyle = colori; x.fillText(s, px * k, y); x.restore(); }
  var fondo = [function(){ r("#0b0d18", 0, 0, 100, alto); trama(METALLI[0], 0, 0, 100, alto, 1, 1);
  [[0, 33], [100, 67]].forEach(function(l){ r(sfuma(l[0], l[1], [0, "rgba(10,12,28,.1)", 1, "rgba(66,86,190,.42)"], true), Math.min(l[0], l[1]), 0, 33, alto); }); // il riflesso della pista sul carbonio
  }, function(){
  r("#1f2341", 33, 0, 34, alto);
  for(i = 0; i < alto * 26; i++) r(i % 2 ? "rgba(190,200,255,.07)" : "rgba(0,0,14,.2)", 33 + Math.random() * 34, Math.random() * alto, .12, .12 + Math.random() * .3); // la grana
  }, function(){
  [42.5, 57.5].forEach(function(c){ [-2.2, 2.2].forEach(function(d){ r(sfuma(c + d - 1, c + d + 1, [0, "rgba(5,6,20,0)", .5, "rgba(5,6,20,.38)", 1, "rgba(5,6,20,0)"], true), c + d - 1, 0, 2, alto); }); }); // gomma lasciata in partenza
  for(y = 0, i = 0; y < alto; y += 2.2, i++){ r(i % 2 ? "#eef1ff" : "#d81f3c", 33, y, 1.3, 2.2); r(i % 2 ? "#eef1ff" : "#d81f3c", 65.7, y, 1.3, 2.2); }
  [33, 65.7].forEach(function(l){ r(sfuma(l, l + 1.3, [0, "rgba(0,0,10,.5)", .35, "rgba(255,255,255,.22)", .6, "rgba(255,255,255,0)", 1, "rgba(0,0,10,.45)"], true), l, 0, 1.3, alto); }); // cordoli bombati
  r("#eef2ff", 34.3, 0, .3, alto); r("#eef2ff", 65.4, 0, .3, alto);
  [32.6, 67].forEach(function(l){ r(sfuma(l, l + .4, [0, "#1a1e2d", .3, "#8a95b0", .55, "#ffffff", 1, "#3a4259"], true), l, 0, .4, alto); }); // filo cromato
  for(i = 0; i < 88; i++) r((i + Math.floor(i / 44)) % 2 ? "#f3f5ff" : "#0b0d22", 34.6 + i % 44 * .7, POLE + giu - 2.5 + Math.floor(i / 44) * .7, .7, .7); // il traguardo
  }];
  function posto(i){
    var p = f[i], d = i % 2, c = d ? 57.5 : 42.5, a = POLE + giu + i * FILA, m = AUTO.fa(p.m, p.c, 3), w = LUNGA * 64 / 58, h = w * 44 / 64;
    r("#f3f5ff", c - 4.7, a - .65, 9.4, .36); r("#f3f5ff", c - 4.7, a - .65, .36, 4.2); r("#f3f5ff", c + 4.34, a - .65, .36, 4.2); // la piazzola
    x.save(); x.translate(c, a + LUNGA / 2); x.rotate(-Math.PI / 2); x.fillStyle = "rgba(3,4,18,.5)"; x.fillRect(-LUNGA / 2 + .1, -2.4, LUNGA - .5, 5.6); x.drawImage(m, -w / 2, -h / 2, w, h); x.restore();
    // la targa: cornice cromata, acciaio spazzolato (oro per la pole), il posto sul metallo del colore dell'auto
    var l = d ? 67.6 : 3, u = a + 1.3, T = AUTO.tinte(p.c === undefined ? "#747d90" : COL[p.c]), uno = !i, nl = d ? l : l + 22.6, fx = d ? l + 10 : l + 19.4, fy = u + 3.7, tx = d ? l + 13.4 : l + 16, lato = d ? "left" : "right", foto = p.foto && FOTOG[p.id];
    x.fillStyle = "rgba(2,3,10,.55)"; tondo(l + .1, u + .35, 29.2, 7.4, 1); x.fill();
    x.fillStyle = sfuma(u, u + 7.4, uno ? [0, "#fff6d0", .2, "#e9b23c", .5, "#8a5806", .62, "#ffe08a", 1, "#7a4c04"] : [0, "#ffffff", .2, "#a4aec6", .5, "#4b556e", .62, "#c9d1e2", 1, "#4a536a"]); tondo(l, u, 29.4, 7.4, 1); x.fill();
    x.save(); tondo(l + .24, u + .24, 28.92, 6.92, .8); x.clip();
    r(sfuma(u, u + 7.4, uno ? [0, "#8a631c", .48, "#5e3f0c", .52, "#3a2505", 1, "#6b4a12"] : [0, "#565f7d", .48, "#343b54", .52, "#1d2234", 1, "#3a4260"]), l, u, 29.4, 7.4);
    r(sfuma(u, u + 7.4, [0, T.a, .34, T.c, .5, T.c, .54, T.m, 1, T.m]), nl, u, 6.8, 7.4);
    trama(METALLI[1], l, u, 29.4, 7.4, 16, 6.4);
    r("rgba(255,255,255,.35)", l, u + .24, 29.4, .1);
    r(sfuma(0, 1, [0, "#000", 1, "#000"]), d ? nl + 6.8 : nl - .16, u, .16, 7.4); r("rgba(255,255,255,.45)", d ? nl + 6.96 : nl, u, .08, 7.4);
    x.restore();
    scritta(String(i + 1), 800, 5, 5.6, nl + 3.4, fy, "center", T.t, T.t === "#ffffff" ? "rgba(0,0,0,.45)" : "rgba(255,255,255,.35)");
    // foto o iniziale, in un anello cromato
    x.fillStyle = sfuma(fy - 2.6, fy + 2.6, [0, "#ffffff", .45, "#8a95b0", .55, "#3f4860", 1, "#c9d1e2"]); x.beginPath(); x.arc(fx, fy, 2.6, 0, 7); x.fill();
    x.save(); x.beginPath(); x.arc(fx, fy, 2.32, 0, 7); x.clip(); r(sfuma(fy - 2.4, fy + 2.4, [0, T.a, .4, T.c, 1, T.m]), fx - 2.4, fy - 2.4, 4.8, 4.8);
    if(foto && foto.naturalWidth){ g = Math.min(foto.naturalWidth, foto.naturalHeight); x.drawImage(foto, (foto.naturalWidth - g) / 2, (foto.naturalHeight - g) / 2, g, g, fx - 2.35, fy - 2.35, 4.7, 4.7); } else foto = null;
    x.restore(); if(!foto) scritta(iniziale(p), 800, 2.9, 4, fx, fy, "center", T.t);
    var ferro = uno ? ["#fffbe6", "#ffe9a8", "#ffc53d", "#ffe08a"] : ["#ffffff", "#eef1f8", "#b9c2d6", "#e6eaf5"], om = "rgba(3,4,10,.8)";
    if(p.q){ scritta(p.name, 700, 2.5, 15.2, tx, u + 2.15, lato, "#ffffff", om); scritta(crono(p.q), 800, 3.3, 15.2, tx, u + 5.1, lato, ferro, om); } else scritta(p.name, 800, 3.3, 15.2, tx, fy, lato, ferro, om);
  }
  requestAnimationFrame(function passo(){ if(!vivo()) return; if(fondo.length){ fondo.shift()(); return requestAnimationFrame(passo); } if(!fatti) return fissata(t, function(c){ if(vivo()) poi(c); });
    if(attese < 40 && f.some(function(p){ return p.foto && !FOTOG[p.id].complete; })) attese++; else posto(--fatti); // le foto si aprono in un attimo; al massimo si aspettano 40 fotogrammi
    requestAnimationFrame(passo); });
}
function fissata(t, poi){ // la tela finita diventa un'immagine ferma: una tela normale il browser la ricontrolla a ogni fotogramma, anche se non cambia
  var c = document.createElement("canvas"), x = window.createImageBitmap && c.getContext("bitmaprenderer", {alpha:false}); if(!x) return poi(t); c.width = t.width; c.height = t.height;
  createImageBitmap(t).then(function(b){ x.transferFromImageBitmap(b); t.width = t.height = 1; return c; }).catch(function(){ return t; }).then(poi);
}
function chiG(f){ return f.map(function(p){ return [p.id, p.m, p.c, p.name, p.q, (p.foto || "").length].join(); }).join(";"); }
function giuG(n){ return Math.max(0, 6 - n) * FILA / 2; }
function riepilogo(io){
  GRI.alto = true;
  var e = $("#griglia"), f = ordine.map(byId).filter(function(p){ return p && !p.wait; }), n = f.length, giu = giuG(n), corsa = POLE + giu + (n - 1) * FILA + 1, alto = corsa + 57, nas, d, da, dura = Math.max(3, corsa / 10), pronta = GRI.chi === chiG(f) && GRI.asf /* se intanto qualcuno è uscito si rifà */;
  function vivo(){ return fase === "griglia" && io === GRI.id; }
  GRI.asf = null; if(pronta) scorri(pronta); else asfalto(f, giu, alto, vivo, scorri); // se va rifatta, intanto resta l'ultimo pilota
  function scorri(tela){
  PILOTI.libera(); // prima del via non resta niente in memoria
  e.innerHTML = '<div class="nas" style="height:' + alto + "rem;transform:translateY(-" + corsa + 'rem)"></div><div class="tes"><h2>Griglia di partenza</h2></div>' + LOGO;
  nas = e.querySelector(".nas"); nas.appendChild(tela);
  vista(function(){ if(!vivo()) return; suono("griglia"); d = speaker(["griglia"], .5);
  da = Math.max(.6, d - 1); // l'ultima fila spunta mentre la voce finisce la frase
  if(window.MGRI) dura += MGRI.chiudi(da + dura + 2.2, dura); // il colpo della musica cade sul semaforo
  function dopo(s, g){ setTimeout(function(){ if(vivo()) g(); }, s * 1000); }
  dopo(da, function(){ nas.style.transition = "transform " + dura.toFixed(2) + "s cubic-bezier(.3,.25,.5,1)"; nas.style.transform = "translateY(0)"; });
  dopo(da + dura, function(){ nas.className += " ferme"; if(n) nas.insertAdjacentHTML("beforeend", '<div class="lam" style="top:' + (POLE + giu + 1.3) + 'rem"><i></i></div>'); }); // un riflesso sulla targa della pole
  dopo(da + dura + 2.2, chiudiG); });
  }
}
function chiudiG(){ if(fase !== "griglia") return; GRI.id++; zitti(); spegniG(); if(window.MGRI) MGRI.finita(); parti(); }
function spegniG(){ GRI.asf = null; PILOTI.libera(); $("#griglia").hidden = true; $("#griglia").innerHTML = ""; $("#indietro").hidden = false; }

/* ---------- arrivo e classifiche ---------- */
function lampeggia(p, cl){ var e = RIGHE[p.id]; if(!e) return; var b = "row" + (e._t.p1 ? " p1" : "") + (e._t.pv ? " pv" : ""); e._bis = !e._bis; e.className = b + " " + cl + (e._bis ? " bis" : ""); } // bis: stessa animazione con un altro nome, così riparte senza obbligare il browser a ricalcolare la pagina in piena gara
/* i dati del podio: tempi sui tre gradini, gli altri sotto, giro veloce, punta e record. Lo spettacolo coi primi tre sta in lib/corse-podio.js */
function podio(cl){
  var h = "", altri = cl.slice(3), n = Math.min(3, cl.length), i, p, righeA = Math.ceil(altri.length / 3), giu = (3 - righeA) * 1.9, A = [10.6, 9.2, 8.2], re = primato(), r = recDi(pista, vel, diff), pv = piuVeloci(cl), top = pv.v;
  function tempo1(p){ return p.fin ? orario(p.fin) : "giro " + Math.min(GIRI, p.giri + 1); }
  function punta(p){ var v = punta1(p); return '<span class="kmh' + (v && v === top ? " top" : "") + '">' + (v ? kmh1(v) + "<i> km/h</i>" : "") + "</span>"; }
  function sta(p, max, f){ return ' style="font-size:' + Math.min(f, f * max / larghezza(p.name, f)).toFixed(2) + 'rem"'; } // i nomi lunghi si stringono, non si tagliano
  for(i = 0; i < n; i++){ p = cl[i]; h += '<div class="g g' + (i + 1) + '" style="top:' + (34.6 + giu - A[i]) + "rem;height:" + A[i] + 'rem"><div class="n"><div><u' + sta(p, i ? 15 : 17, i ? 1.75 : 2.2) + ">" + esc(p.name) + "</u><strong>" + tempo1(p) + "</strong>" + punta(p) + "</div></div></div>"; }
  var col = righeA ? Math.ceil(altri.length / righeA) : 0;
  altri.forEach(function(p, i){ var c = Math.floor(i / righeA); h += '<div class="r" style="left:' + (6 + (3 - col) * 14.75 + c * 29.5) + "rem;top:" + (35.9 + giu + (i % righeA) * 3.85) + 'rem"><b>' + (i + 4) + '</b><i style="background:' + COL[p.c] + '"></i><canvas data-p="' + esc(p.id) + '" width="128" height="88"></canvas><u' + sta(p, 6.3, 1.4) + ">" + esc(p.name) + "</u>" + punta(p) + "<strong>" + tempo1(p) + "</strong></div>"; });
  function fa(k, x, cls, et, nome, v){ return '<div class="fa ' + cls + '" style="left:' + x + 'rem">' + (v ? "<em>" + v + "</em>" : "") + "<small>" + et + "</small>" + esc(nome) + "</div>"; }
  h += fa(0, 6, re ? "v" : "", "Giro veloce", re ? re.name : "nessuno", re ? crono(re.best) : "") + fa(1, 35.5, "k", "Punta", pv.chi.length ? (pv.chi.length > 1 ? pv.chi.length + " alla pari" : pv.chi[0].name) : "nessuna", top ? kmh1(top) + " <i>km/h</i>" : "") + fa(2, 65, "o", (r && r.nuovo ? "Nuovo record" : "Record") + "<br>" + DNOME[diff] + ", vel. " + VNOME[vel], r ? r[2] : "ancora nessuno", r ? recTesto(r) : "");
  podio.giu = giu; podio.tempo = tempo1;
  return '<div id="podio">' + h + "</div>";
}
/* il 3D sulla TV serve solo alla moviola: si carica in sala */
var no3 = false;
function carica3(poi){ if(window.PEDANA || no3) return poi(); var s = document.createElement("script"); s.src = "lib/corse-3d.js?v=" + V3D; s.onload = poi; s.onerror = function(){ no3 = true; poi(); }; document.head.appendChild(s); }
