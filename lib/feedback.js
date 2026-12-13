/* Feedback dei tester (13/12).
   Il tester (PIN tester, adIsTester in lib/pin.js) tocca la pillola «Tester dell'applicazione» in home,
   scrive e invia. I messaggi finiscono in un Modulo Google di Samu: chiunque può solo inviare,
   le risposte le vede solo il suo account Google. L'host le apre da Impostazioni › «Feedback dei tester».
   Se l'invio non riesce (offline) il messaggio resta in coda sul telefono e riparte da solo. */
const FB_FORM = { id: "1FAIpQLSdw0QqsiwU6psB1zBHiQ7hjrfZd_ZIjn67nnmOvSrf1KqfQLw", entry: "entry.2127123744", risposte: "https://docs.google.com/forms/u/0/" }; // id = parte dopo /forms/d/e/ ; entry = "entry.123…" ; risposte = link /edit#responses
const FB_MAX = 1000;

function fbOn(){ return !!(FB_FORM.id && FB_FORM.entry); }
function fbEsc(s){ return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function fbGet(k, d){ try{ return JSON.parse(localStorage.getItem(k)) ?? d; }catch(e){ return d; } }
function fbSet(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }

/* un solo campo nel modulo: nome, versione e schermo vanno in testa al testo */
function fbBody(it){ return `${it.nome || "Anonimo"} · versione ${it.versione || "?"} · schermo ${it.schermo} · ${it.quando}\n\n${it.testo}`; }
async function fbPost(it){
  const b = new URLSearchParams(); b.append(FB_FORM.entry, fbBody(it)); b.append("emailAddress", "tester@afterdinner.app"); // il modulo chiede un'email: ne mettiamo una fissa
  await fetch(`https://docs.google.com/forms/d/e/${FB_FORM.id}/formResponse`, { method: "POST", mode: "no-cors", body: b });
}
async function fbFlush(){
  if(!fbOn() || !navigator.onLine) return;
  const q = fbGet("ad.fbcoda", []);
  while(q.length){ try{ await fbPost(q[0]); q.shift(); fbSet("ad.fbcoda", q); }catch(e){ return; } }
}
window.addEventListener("online", fbFlush);
setTimeout(fbFlush, 3000);

function fbCss(){
  if(document.getElementById("fb-css")) return;
  const s = document.createElement("style"); s.id = "fb-css";
  s.textContent = `
.modal.fbmodal{justify-content:flex-start}
.fbsheet{gap:10px!important}
.fbsheet h2{margin:0}
.fbsheet textarea{width:100%;box-sizing:border-box;height:min(28vh,200px);min-height:96px;resize:none;font:500 1.05rem var(--body);line-height:1.35;padding:12px 14px;border-radius:16px;border:2px solid var(--night-3);background:var(--night);color:var(--paper)}
.fbsheet input{width:100%;box-sizing:border-box;font:500 1rem var(--body);padding:10px 14px;border-radius:14px;border:2px solid var(--night-3);background:var(--night);color:var(--paper)}
.fbsheet textarea:focus,.fbsheet input:focus{outline:none;border-color:var(--mint)}
.fbsheet textarea::placeholder,.fbsheet input::placeholder{color:var(--muted)}
.fbcount{font-size:.75rem;color:var(--muted);text-align:right;margin:-4px 2px 0}
.fbsheet .row{display:flex;gap:10px}
.fbsheet .row .btn{flex:1;padding:13px 14px}
.fbmsg{text-align:center;font-size:.9rem;margin:0;min-height:1.2em}
.fbmsg.ok{color:var(--mint)} .fbmsg.ko{color:var(--pink,#ff6b9a)}`;
  document.head.appendChild(s);
}

/* tester: scrivi e invia */
function adFeedbackOpen(){
  if(document.getElementById("fb-send")) return;
  fbCss();
  const nome = (() => { try{ return localStorage.getItem("ad.name") || ""; }catch(e){ return ""; } })();
  const m = document.createElement("div"); m.id = "fb-send"; m.className = "modal fbmodal";
  m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", "Il tuo feedback");
  m.innerHTML = `<div class="sheet fbsheet"><h2>Il tuo feedback</h2>
    <p class="hint" style="margin:0">Cosa non funziona, cosa ti piace, cosa cambieresti. Lo legge solo chi crea AfterDinner.</p>
    <textarea id="fb-text" maxlength="${FB_MAX}" placeholder="Scrivi qui…" aria-label="Il tuo feedback"></textarea>
    <p class="fbcount"><span id="fb-n">0</span>/${FB_MAX}</p>
    <input id="fb-name" maxlength="40" placeholder="Il tuo nome (facoltativo)" value="${fbEsc(nome)}" aria-label="Il tuo nome" autocomplete="nickname">
    <p class="fbmsg" id="fb-msg" aria-live="polite"></p>
    <div class="row"><button class="btn ghost" data-fbclose>Annulla</button><button class="btn mint" id="fb-go">Invia</button></div></div>`;
  document.body.appendChild(m);
  m.addEventListener("click", e => { if(e.target === m || e.target.closest("[data-fbclose]")) m.remove(); });
  const ta = m.querySelector("#fb-text"), msg = m.querySelector("#fb-msg"), go = m.querySelector("#fb-go");
  ta.addEventListener("input", () => { m.querySelector("#fb-n").textContent = ta.value.length; msg.textContent = ""; msg.className = "fbmsg"; });
  setTimeout(() => ta.focus(), 60);
  go.addEventListener("click", async () => {
    const testo = ta.value.trim().slice(0, FB_MAX);
    if(!testo){ msg.textContent = "Scrivi qualcosa prima di inviare"; msg.className = "fbmsg ko"; ta.focus(); return; }
    const it = { testo, nome: m.querySelector("#fb-name").value.trim().slice(0, 40), versione: (typeof APP_VERSION !== "undefined" ? APP_VERSION : ""),
      schermo: `${innerWidth}×${innerHeight}`, quando: new Date().toLocaleString("it-IT") };
    go.disabled = true; go.textContent = "Invio…";
    let ok = false;
    try{ if(!fbOn() || !navigator.onLine) throw 0; await fbPost(it); ok = true; }
    catch(e){ const q = fbGet("ad.fbcoda", []); q.push(it); fbSet("ad.fbcoda", q); }
    ta.value = ""; ta.disabled = true; go.textContent = "Inviato";
    msg.textContent = ok ? "Grazie! Feedback inviato" : "Niente rete: lo inviamo appena torna";
    msg.className = "fbmsg ok";
    setTimeout(() => m.remove(), 1600);
  });
}

/* host: apre le risposte del modulo (visibili solo col suo account Google) */
function adFeedbackInbox(){ if(FB_FORM.risposte) window.open(FB_FORM.risposte, "_blank", "noopener"); }
