/* «Entra in una partita» (22/12, richiesta di Samu): chi ha l'app installata entra in una stanza senza passare dal browser.
   Serve su iPhone, dove la fotocamera apre sempre Safari. Si inquadra il QR oppure si scrive il codice di 4 lettere.
   Il codice da solo non dice il gioco: si bussa a tutti i giochi e si apre quello che risponde.
   Nuovi giochi multi-telefono: aggiungere la riga in GIOCHI (stesso PEER_PREFIX della pagina).
   Uso: ENTRA.open(url => location.href = url). */
(function(){
  if(window.ENTRA) return;
  const GIOCHI = [["", "afterdinner-v1-"], ["miccia.html", "afterdinner-bomba-v1-"], ["termometro.html", "afterdinner-term-v1-"], ["porcellino.html", "afterdinner-porc-v2-"],
    ["quiz.html", "afterdinner-qz-v1-"], ["senzadire.html", "afterdinner-sd-v1-"], ["stima.html", "afterdinner-st-v1-"], ["intruso.html", "afterdinner-in-v1-"], ["catena.html", "afterdinner-ca-v1-"], ["volante.html", "afterdinner-corse-v1-"], ["disegna.html", "afterdinner-od-v1-"]];
  const css = `.entra .corpo{display:flex;flex-direction:column;align-items:stretch;text-align:center;gap:14px}
.entra h2{padding:0 44px}
.entra .or{color:var(--muted);font-size:.9rem;margin:2px 0}
.entra input{box-sizing:border-box;width:100%;min-height:64px;border:0;border-radius:18px;background:var(--paper);color:var(--ink);text-align:center;font:700 2rem var(--display);letter-spacing:.34em;text-indent:.34em;text-transform:uppercase}
.entra input::placeholder{color:rgba(42,33,64,.25)}
.entra .msg{min-height:2.7em;margin:0;display:grid;place-items:center;font-size:.92rem;line-height:1.35;color:var(--muted)}
.entra .cam{position:relative;width:min(100%,46dvh,340px);aspect-ratio:1;margin:0 auto;border-radius:24px;overflow:hidden;background:#000}
.entra video{width:100%;height:100%;object-fit:cover;display:block}
.entra .cam::after{content:"";position:absolute;inset:13%;border:3px solid var(--mango);border-radius:20px}
.entra.tasti [data-cam],.entra.tasti .or{display:none}.entra.tasti .msg{min-height:1.4em}.entra.tasti .sheet{padding-bottom:14px}
.entra .dots3{display:flex;gap:8px;justify-content:center}
.entra .dots3 i{width:11px;height:11px;border-radius:50%;background:var(--mango);animation:hop 1.1s ease-in-out infinite}
.entra .dots3 i:nth-child(2){background:var(--pink);animation-delay:.15s}.entra .dots3 i:nth-child(3){background:var(--mint);animation-delay:.3s}`;
  const libs = {};
  const load = (src, name) => window[name] ? Promise.resolve() : libs[src] || (libs[src] = new Promise((ok, no) => {
    const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { delete libs[src]; s.remove(); no(new Error("rete")); }; document.head.appendChild(s); }));
  const clean = v => String(v || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  const link = (page, code, g) => (page || "./") + "?room=" + code + (g ? "&g=" + g : "");

  /* dal QR prendo solo il nome della pagina e il codice, e solo se è un nostro gioco: l'indirizzo lo ricostruisco io */
  function leggi(testo){
    let u; try{ u = new URL(testo); }catch(_){ return null; }
    if(u.origin !== location.origin || u.pathname.replace(/[^/]*$/, "").toLowerCase() !== location.pathname.replace(/[^/]*$/, "").toLowerCase()) return null;
    let page = u.pathname.split("/").pop().toLowerCase(); if(page === "index.html") page = ""; if(page === "bomba.html") page = "miccia.html";
    const code = clean(u.searchParams.get("room")), g = u.searchParams.get("g");
    return code.length === 4 && GIOCHI.some(x => x[0] === page) ? link(page, code, /^(gruppo|coppia)$/.test(g || "") ? g : "") : null;
  }

  /* bussa a tutti i giochi con quel codice: vince il primo che apre; chi non esiste risponde «peer-unavailable» */
  async function cerca(code, vivo){
    await load("lib/peerjs.min.js", "Peer");
    return new Promise((ok, no) => {
      const peer = new Peer(), manca = new Set(), chi = {}; let fatto = false;
      const fine = (f, v) => { if(fatto) return; fatto = true; clearInterval(tick); clearTimeout(limite); setTimeout(() => { try{ peer.destroy(); }catch(_){} }, 50); f(v); };
      const resta = () => GIOCHI.filter(x => !manca.has(x[1] + code));
      const tick = setInterval(() => { if(!vivo()) fine(no, new Error("chiuso")); }, 200);
      // dopo 9 s i giochi inesistenti hanno risposto: se ne resta uno solo la stanza c'è ma la rete è lenta, ci riprova la pagina del gioco
      const limite = setTimeout(() => { const r = resta(); manca.size && r.length === 1 ? fine(ok, r[0][0]) : fine(no, new Error("rete")); }, 9000);
      peer.on("open", () => GIOCHI.forEach(([page, pre]) => { const c = chi[pre + code] = peer.connect(pre + code, {reliable:true}); if(c) c.on("open", () => fine(ok, page)); }));
      peer.on("error", e => {
        if(e.type !== "peer-unavailable") return fine(no, new Error("rete"));
        const id = Object.keys(chi).find(k => String(e.message).endsWith(k)); if(id) manca.add(id);
        if(!resta().length) fine(no, new Error("assente"));
      });
    });
  }

  function open(vai, gp){ // gp: aperta da GP DI·VANO, stile «Acciaio» (lib/acciaio/ingresso.js)
    if(document.getElementById("entra")) return;
    if(!document.getElementById("entra-css")){ const s = document.createElement("style"); s.id = "entra-css"; s.textContent = css; document.head.appendChild(s); }
    const m = document.createElement("div"); m.id = "entra"; m.className = "modal entra" + (gp ? " gpa" : ""); m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", "Entra in una partita");
    m.innerHTML = `<div class="sheet"><div class="corpo"></div></div>`; // la X la mette la home a ogni finestra (.xclose), quindi il pannello resta e cambia solo il contenuto
    document.body.appendChild(m);
    const corpo = m.querySelector(".corpo");
    let stream = null, giro = 0; // ogni cambio di vista aumenta «giro» e ferma quello che era in corso
    const q = s => m.querySelector(s);
    const stop = () => { giro++; if(stream){ stream.getTracks().forEach(t => t.stop()); stream = null; } };
    const close = () => { stop(); m.remove(); if(VV){ VV.removeEventListener("resize", spazio); VV.removeEventListener("scroll", spazio); } document.removeEventListener("visibilitychange", nascosta); };
    /* tastiera aperta: il pannello sale sopra la tastiera, così codice e OK restano visibili */
    const VV = window.visualViewport, spazio = () => { if(!VV) return; const su = document.activeElement === q("input") && document.documentElement.clientHeight - VV.height > 120;
      m.classList.toggle("tasti", su); m.style.top = su ? VV.offsetTop + "px" : ""; m.style.bottom = su ? "auto" : ""; m.style.height = su ? VV.height + "px" : ""; m.style.boxSizing = su ? "border-box" : ""; };
    if(VV){ VV.addEventListener("resize", spazio); VV.addEventListener("scroll", spazio); }
    const nascosta = () => { if(document.hidden && stream) scrivi(); };
    const parti = url => { stop(); document.removeEventListener("visibilitychange", nascosta); vai(url); };
    document.addEventListener("visibilitychange", nascosta);
    const testa = `<h2>Entra in una partita</h2>`;

    function scrivi(msg, val){
      stop();
      corpo.innerHTML = `${testa}
        <button class="btn" data-cam>Inquadra il QR</button><p class="or">oppure scrivi il codice della stanza</p>
        <form autocomplete="off" style="display:flex;flex-direction:column;gap:12px"><input maxlength="4" placeholder="ABCD" aria-label="Codice della stanza, 4 lettere" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" value="${clean(val)}">
        <p class="msg" aria-live="polite">${msg || "Lo trovi sotto il QR, sul telefono di chi ospita o sulla TV"}</p>
        <button class="btn mint" type="submit" aria-label="OK, entra" ${clean(val).length === 4 ? "" : "disabled"}>OK</button></form>`;
      const i = q("input"); if(gp) GPA.caselle(i);
      i.addEventListener("input", () => { const v = clean(i.value); if(v !== i.value) i.value = v; q("[type=submit]").disabled = v.length !== 4; });
      q("form").addEventListener("submit", async e => {
        e.preventDefault(); const code = clean(i.value); if(code.length !== 4 || q("[type=submit]").disabled) return;
        i.blur(); i.readOnly = true; q("[type=submit]").disabled = q("[data-cam]").disabled = true;
        q(".msg").innerHTML = `<span class="dots3" role="img" aria-label="Cerco la stanza"><i></i><i></i><i></i></span>`;
        const mio = ++giro, vivo = () => mio === giro && m.isConnected;
        try{ const page = await cerca(code, vivo); if(vivo()) parti(link(page, code)); }
        catch(err){ if(vivo()) scrivi(err.message === "assente" ? "Nessuna stanza con questo codice. Controlla le lettere." : "Non riesco a collegarmi. Controlla la rete e riprova.", code); }
      });
    }

    async function inquadra(){
      stop(); const mio = giro, vivo = () => mio === giro && m.isConnected;
      corpo.innerHTML = `${testa}<div class="cam"><video playsinline muted autoplay></video></div><p class="msg" aria-live="polite">Inquadra il QR della stanza e tienilo al centro</p><button class="btn ghost" data-code style="background:var(--night-3)">Scrivi il codice</button>`;
      try{
        const s = await navigator.mediaDevices.getUserMedia({audio:false, video:{facingMode:"environment", width:{ideal:1920}, height:{ideal:1080}}});
        if(!vivo()){ s.getTracks().forEach(t => t.stop()); return; }
        stream = s; const v = q("video"); v.muted = true; v.srcObject = s; await v.play().catch(() => {});
        await load("lib/jsqr.js", "jsQR"); if(!vivo()) return;
        const c = document.createElement("canvas"), x = c.getContext("2d", {willReadFrequently:true}); c.width = c.height = 480;
        /* un QR sulla TV, visto dal divano, occupa pochissimo dell'inquadratura: si guarda a turno tutto il quadro e il centro ingrandito */
        const PARTI = [1, .5, .28]; let giroP = 0;
        const guarda = () => {
          if(!vivo()) return;
          const l = Math.min(v.videoWidth, v.videoHeight);
          if(l){
            const p = l * PARTI[giroP++ % PARTI.length]; x.drawImage(v, (v.videoWidth - p) / 2, (v.videoHeight - p) / 2, p, p, 0, 0, 480, 480);
            const r = jsQR(x.getImageData(0, 0, 480, 480).data, 480, 480, {inversionAttempts:"dontInvert"});
            if(r && r.data){ const url = leggi(r.data); if(url) return parti(url); q(".msg").textContent = "Questo QR non è di una stanza di AfterDinner"; }
          }
          setTimeout(guarda, 70);
        };
        guarda();
      }catch(e){ if(vivo()) scrivi(e && e.name === "NotAllowedError" ? "Fotocamera non autorizzata: puoi scrivere il codice." : "Fotocamera non disponibile: puoi scrivere il codice."); }
    }

    m.addEventListener("click", e => {
      if(e.target === m) close();
      else if(e.target.closest("[data-cam]")) inquadra();
      else if(e.target.closest("[data-code]")) scrivi();
    });
    scrivi();
  }
  window.ENTRA = {open, leggi};
})();
