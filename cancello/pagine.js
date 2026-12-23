/* Le schermate del cancello: ingresso (invito o PIN), TV da collegare, approvazione della TV. Stesso stile della home. */
const TESTA = `<!doctype html><html lang="it"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#14173f"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="AfterDinner">
<link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/icon-180.png">
<meta property="og:site_name" content="AfterDinner"><meta property="og:title" content="AfterDinner"><meta property="og:description" content="Giochi per la serata con gli amici">
<title>AfterDinner</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Figtree:wght@400;500;700&display=swap" media="print" onload="this.media='all'">
<style>
:root{--night:#14173f;--night-2:#21266a;--night-3:#30378c;--mango:#ffa41b;--pink:#ff3d72;--mint:#14d494;--paper:#fff;--ink:#2a2140;--muted:#b9bdea;--display:"Fredoka","Baloo 2","Trebuchet MS",system-ui,sans-serif}
*{box-sizing:border-box}[hidden]{display:none!important}
html,body{margin:0;height:100%;background:var(--night);color:var(--paper);font:500 1rem/1.4 "Figtree",system-ui,-apple-system,"Segoe UI",sans-serif}
body{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:calc(20px + env(safe-area-inset-top,0px)) 22px calc(20px + env(safe-area-inset-bottom,0px))}
main{width:100%;max-width:400px}
.logo{font:700 2.3rem/1 var(--display);margin-bottom:34px}.pp{display:block;margin-bottom:10px}
.pp i{display:inline-block;width:13px;height:13px;border-radius:50%;background:var(--mango);margin:0 4px}.pp i:nth-child(2){background:var(--pink)}.pp i:nth-child(3){background:var(--mint)}
h1,h2{font:700 1.5rem/1.2 var(--display);margin:0}p{margin:12px 0 24px;color:var(--muted)}
.btn{font:600 1.1rem var(--display);width:100%;border:0;border-radius:18px;padding:16px 20px;cursor:pointer;color:var(--ink);background:var(--mango);box-shadow:0 5px 0 #c2740a}
.btn.mint{background:var(--mint);box-shadow:0 5px 0 #0a9468}.btn.ghost{background:var(--night-2);color:var(--paper);box-shadow:0 5px 0 #11152b}.btn[disabled]{opacity:.45}
.piano{background:none;border:0;color:var(--muted);font:500 1rem inherit;text-decoration:underline;padding:16px;margin-top:14px;cursor:pointer}
#pin{width:100%;min-height:60px;border:0;border-radius:18px;background:#fff;color:var(--ink);text-align:center;font:700 1.7rem var(--display);letter-spacing:.2em;margin:24px 0 12px}
#msg{min-height:1.4em;margin:12px 0 0}
.modal{position:fixed;top:0;right:0;bottom:0;left:0;z-index:80;background:rgba(10,12,28,.7);display:flex;flex-direction:column;justify-content:flex-end;align-items:center}
.sheet{width:100%;max-width:520px;background:var(--night-2);border-top:2px solid var(--night-3);border-radius:26px 26px 0 0;padding:22px 18px max(22px,calc(12px + env(safe-area-inset-bottom,0px)))}
.salta i{animation:hop 1.1s ease-in-out infinite}.salta i:nth-child(2){animation-delay:.15s}.salta i:nth-child(3){animation-delay:.3s}
@keyframes hop{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-9px)}}
</style>`;
const LOGO = `<div class="logo"><span class="pp"><i></i><i></i><i></i></span>AfterDinner</div>`;

/* stanza: "assente" = il codice non risulta (ancora) aperto, "troppi" = troppi codici sbagliati da questa rete; tv: serve il PIN per approvare una TV */
export function paginaIngresso({stanza, tv}){
  const attesa = stanza === "assente";
  return `${TESTA}</head><body><main>${LOGO}
<section id="cerco" ${attesa ? "" : "hidden"}><span class="pp salta" role="img" aria-label="Cerco la stanza"><i></i><i></i><i></i></span></section>
<section id="porta" ${attesa ? "hidden" : ""}>
<h1>${attesa ? "Questa stanza non è aperta" : stanza ? "Troppi codici sbagliati" : tv ? "Serve il tuo PIN" : "Per giocare serve un invito"}</h1>
<p>${attesa ? "Chiedi a chi ospita di mostrarti di nuovo il QR." : stanza ? "Aspetta un quarto d'ora e riprova." : tv ? "Solo chi ha un PIN può collegare la TV." : "Chiedi a chi organizza la serata di mostrarti il QR della partita."}</p>
${tv ? "" : attesa ? `<button class="btn" id="ancora">Riprova</button>` : `<button class="btn" id="entra-btn">Entra in una partita</button>`}
<button class="piano" id="ho" ${tv ? "hidden" : ""}>Ho un PIN</button>
<form id="f" autocomplete="off" ${tv ? "" : "hidden"}><input id="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="12" placeholder="PIN" aria-label="PIN"><button class="btn mint" type="submit">Entra</button><p id="msg" aria-live="polite"></p></form>
</section></main>
${tv || stanza ? "" : `<script src="/lib/entra.js"></script>`}
<script>
const $ = s => document.querySelector(s);
${attesa ? `/* la stanza si annuncia un attimo dopo l'apertura: qualche tentativo da solo, poi il messaggio */
let n = 0; try{ n = +sessionStorage.getItem("ad.cerco" + location.search) || 0; }catch(e){ n = 9; }
const segna = v => { try{ sessionStorage.setItem("ad.cerco" + location.search, v); }catch(e){} };
if(n < 4) setTimeout(() => { segna(n + 1); location.reload(); }, 1800); else { segna(0); $("#cerco").hidden = true; $("#porta").hidden = false; }
$("#ancora").onclick = () => location.reload();` : ""}
if($("#entra-btn")) $("#entra-btn").onclick = () => ENTRA.open(u => { location.href = u; });
$("#ho").onclick = () => { $("#ho").hidden = true; $("#f").hidden = false; $("#pin").focus(); };
$("#f").onsubmit = async e => {
  e.preventDefault(); const b = $("#f button"); b.disabled = true; $("#msg").textContent = "";
  try{
    const r = await fetch("/_cancello/entra", {method: "POST", body: $("#pin").value}), d = await r.json();
    if(d.ok) return location.reload();
    $("#msg").textContent = d.errore || "Qualcosa non va. Riprova."; $("#pin").value = "";
  }catch(_){ $("#msg").textContent = "Controlla la rete e riprova."; }
  b.disabled = false;
};
</script></body></html>`;
}

/* TV: sintassi vecchia, i browser delle TV sono indietro di anni */
export function paginaTv(){
  return `${TESTA}<style>main{max-width:none}.logo{font-size:5vh;margin-bottom:4vh}h1{font-size:4.6vh}p{font-size:2.8vh;margin:2vh 0 4vh}#qr{width:38vh;height:38vh;margin:0 auto;background:#fff;border-radius:3vh;padding:2vh}#qr svg{width:100%;height:100%;display:block}#cod{font:700 5vh/1 var(--display);letter-spacing:.2em;margin-top:3vh}</style></head><body><main>${LOGO}
<h1 id="tit">Collega questa TV</h1><p id="sot">Inquadra il codice col telefono e inserisci il tuo PIN lì. Si fa una volta sola.</p><div id="qr"></div><div id="cod"></div></main>
<script src="/lib/qrcode.js"></script><script>
function manda(via, corpo, fatto, male){ var x = new XMLHttpRequest(); x.open("POST", "/_cancello/" + via); x.onload = function(){ var d; try{ d = JSON.parse(x.responseText); }catch(e){} x.status === 200 && d ? fatto(d) : male(); }; x.onerror = male; x.send(corpo); }
function dopo(f, t){ setTimeout(f, t); }
function nuova(){ manda("tv-nuova", "", function(d){
  var q = qrcode(0, "L"); q.addData(location.origin + "/_cancello/tv?c=" + d.codice); q.make();
  document.getElementById("qr").innerHTML = q.createSvgTag({cellSize: 6, margin: 0, scalable: true}); document.getElementById("cod").textContent = d.codice;
  (function guarda(){ manda("tv-pronta", d.segreto, function(r){ if(r.stato === "ok") location.replace("/tv"); else if(r.stato === "scaduta") nuova(); else dopo(guarda, 3000); }, function(){ dopo(guarda, 6000); }); })();
}, function(){ document.getElementById("sot").textContent = "Non riesco a collegarmi. Riprovo da solo tra poco."; dopo(nuova, 60000); }); }
nuova();
</script></body></html>`;
}

export function paginaApprova(codice){
  return `${TESTA}</head><body><main>${LOGO}<h1 id="t">Colleghi la TV ${codice}?</h1><p id="s">Controlla che sulla TV ci sia scritto lo stesso codice.</p><button class="btn" id="b">Collega</button></main>
<script>document.getElementById("b").onclick = async function(){ this.disabled = true; let ok = false;
  try{ ok = (await (await fetch("/_cancello/tv-approva", {method: "POST", body: "${codice}"})).json()).ok; }catch(_){}
  document.getElementById("t").textContent = ok ? "TV collegata" : "Codice scaduto"; document.getElementById("s").textContent = ok ? "Tra pochi secondi la TV mostra il gioco." : "Guarda il codice nuovo sulla TV e inquadralo di nuovo."; this.hidden = true; };</script></body></html>`;
}
export const paginaErrore = (t, s) => `${TESTA}</head><body><main>${LOGO}<h1>${t}</h1><p>${s}</p></main></body></html>`;
