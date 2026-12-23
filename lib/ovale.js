/* GP DI·VANO: la foto appena fatta sotto un ovale, come per i documenti (Samu, 23/12). Si sposta con un dito, si ingrandisce con due, poi Conferma.
   Se il telefono trova il viso da solo (trova) la foto arriva già centrata. Nessun permesso in più: si lavora sulla foto già scattata, che resta su questo telefono.
   L'area scelta fa sia la foto piccola sia quella da cui nasce il volto del pilota. */
(function(){
  const css = `
#ovale{position:fixed;left:0;top:0;z-index:90;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none;background:radial-gradient(120% 80% at 50% 0,#343a63,#171a3a 55%,#0b0c30);padding:calc(14px + env(safe-area-inset-top,0px)) 18px calc(18px + var(--fondo,env(safe-area-inset-bottom,0px)))}
#ovale::after{content:"";position:absolute;left:0;right:0;top:100%;height:140px;background:#0b0c30;pointer-events:none}
#ovale h2{font-size:1.5rem}
#ovale .ov-palco{position:relative;flex:1;min-height:0;width:100%;max-width:480px;overflow:hidden;border-radius:18px;background:#0a0b12;touch-action:none;cursor:grab;box-shadow:inset 0 0 0 1.5px rgba(214,224,245,.45)}
#ovale .ov-palco img{position:absolute;left:0;top:0;max-width:none;transform-origin:0 0;pointer-events:none;-webkit-user-drag:none}
#ovale .ov-anello{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border-radius:50%;box-shadow:0 0 0 3px #dfe4f0,0 0 0 5px rgba(9,10,28,.55),0 0 0 2000px rgba(9,10,28,.62);pointer-events:none}
#ovale .ov-anello.ok{box-shadow:0 0 0 3px #ffb43a,0 0 0 5px rgba(9,10,28,.55),0 0 0 2000px rgba(9,10,28,.62)}
#ovale p{min-height:2.6em;display:grid;place-items:center;font-size:1rem;line-height:1.3;max-width:340px}
#ovale .ov-tasti{display:grid;gap:14px;width:100%;max-width:480px}
#ovale .btn{min-height:50px;font-size:1.05rem;white-space:nowrap}
#ovale.largo{display:grid;grid-template:auto auto 1fr auto/minmax(0,1.25fr) minmax(210px,1fr);gap:8px 20px;padding:var(--sv,12px) var(--sb,12px)}
#ovale.largo::after{display:none}
#ovale.largo .ov-palco{grid-area:1/1/5/2;height:100%;max-width:none}
#ovale.largo .logo{grid-area:1/2}#ovale.largo h2{grid-area:2/2;font-size:1.3rem}#ovale.largo p{grid-area:3/2;align-self:center;justify-self:center}#ovale.largo .ov-tasti{grid-area:4/2}
#ovale.largo .btn{min-height:46px}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const FORMA = .76, TESTO = "Un dito per spostare, due per ingrandire", cl = (x, a, b) => Math.min(b, Math.max(a, x));
  let S = null; // {d, im, w, h, x, y, a: il punto della foto al centro dell'ovale e quanto è alto l'ovale, in punti della foto}
  let giro = () => 0;

  function posa(){ // dalla scelta allo schermo
    if(!S) return; const p = S.palco, W = p.clientWidth, H = p.clientHeight, o = Math.min(H * .84, W * .84 / FORMA), k = o / S.a, s = S.anello.style;
    S.k = k; s.height = o + "px"; s.width = o * FORMA + "px"; S.im.style.transform = `translate(${W / 2 - S.x * k}px,${H / 2 - S.y * k}px) scale(${k})`;
    const tagliata = S.trovato && S.y - S.a / 2 < -S.a * .05 && S.cima < 0;
    scrivi(S.cerco ? "Cerco il tuo viso" : tagliata ? "La testa è tagliata: meglio rifare la foto" : S.trovato && !S.mosso ? "Se il viso è nell'ovale, conferma" : TESTO); S.anello.classList.toggle("ok", !S.cerco && !tagliata && S.trovato);
  }
  function scrivi(t){ if(S.p.textContent !== t) S.p.textContent = t; }
  function limiti(){ S.a = cl(S.a, Math.min(S.w, S.h) * .12, Math.max(S.w, S.h) * 1.5); S.x = cl(S.x, 0, S.w); S.y = cl(S.y, 0, S.h); }
  function misura(){ // grande e girato come la pagina sotto
    if(!S) return; const a = document.getElementById("app").style, d = S.d.style; ["width", "height", "transform", "transformOrigin"].forEach(k => { d[k] = a[k]; }); ["--sb", "--sv"].forEach(k => d.setProperty(k, a.getPropertyValue(k)));
    S.d.classList.toggle("largo", parseFloat(a.width) > parseFloat(a.height)); posa();
  }
  function chiudi(){ if(!S) return; if(S.ferma) S.ferma(); S.d.remove(); S = null; }

  /* ritagli: fuori dalla foto c'è il fondo scuro solo in quella piccola; in quella grande mai, così il controllo «testa tagliata» vede i bordi veri */
  function ritaglia(){
    const c = document.createElement("canvas"), x = c.getContext("2d"), l = S.a * 1.16, N = 96; c.width = c.height = N; x.fillStyle = "#171a3a"; x.fillRect(0, 0, N, N); x.imageSmoothingQuality = "high";
    x.drawImage(S.im, (l / 2 - S.x) * N / l, (l / 2 - S.y) * N / l, S.w * N / l, S.h * N / l);
    let q = .8, p = c.toDataURL("image/jpeg", q); while(p.length > 14000 && q > .25) p = c.toDataURL("image/jpeg", q -= .15);
    const m = S.a * 1.1, x0 = Math.max(0, S.x - m), y0 = Math.max(0, S.y - m), w = Math.min(S.w, S.x + m) - x0, h = Math.min(S.h, S.y + m) - y0, k = Math.min(1, 900 / Math.max(w, h));
    c.width = Math.round(w * k); c.height = Math.round(h * k); x.imageSmoothingQuality = "high"; x.drawImage(S.im, x0, y0, w, h, 0, 0, c.width, c.height);
    return {p, g:c.toDataURL("image/jpeg", .85)};
  }
  function conferma(){ if(!S) return; const fatto = S.fatto, r = ritaglia(); chiudi(); fatto(r.p, r.g); }

  /* dita: contate come le vede chi guarda, anche con la pagina girata */
  const dita = new Map(), punto = e => { const b = S.palco.getBoundingClientRect(), X = e.clientX - b.left - b.width / 2, Y = e.clientY - b.top - b.height / 2, g = giro(); return g === 90 ? [Y, -X] : g === 270 ? [-Y, X] : g === 180 ? [-X, -Y] : [X, Y]; };
  const stato = () => { const v = [...dita.values()], n = v.length; return {x:v.reduce((s, p) => s + p[0], 0) / n, y:v.reduce((s, p) => s + p[1], 0) / n, d:n > 1 ? Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]) : 0}; };
  function zoom(f, px, py){ const k0 = S.k, a0 = S.a; S.a /= f; S.a = cl(S.a, Math.min(S.w, S.h) * .12, Math.max(S.w, S.h) * 1.5); const k1 = k0 * a0 / S.a; S.x += px / k0 - px / k1; S.y += py / k0 - py / k1; S.k = k1; }
  function tocca(){ S.mosso = true; S.cerco = false; }
  function dito(p){
    p.addEventListener("pointerdown", e => { if(dita.size > 1) return; e.preventDefault(); try{ p.setPointerCapture(e.pointerId); }catch(_){} dita.set(e.pointerId, punto(e)); });
    p.addEventListener("pointermove", e => { if(!S || !dita.has(e.pointerId)) return; const a = stato(); dita.set(e.pointerId, punto(e)); const b = stato(); tocca(); S.x -= (b.x - a.x) / S.k; S.y -= (b.y - a.y) / S.k; if(a.d > 8 && b.d > 8) zoom(b.d / a.d, b.x, b.y); limiti(); posa(); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(n => p.addEventListener(n, e => dita.delete(e.pointerId)));
    p.addEventListener("wheel", e => { e.preventDefault(); tocca(); zoom(Math.exp(-e.deltaY * .0015), ...punto(e)); limiti(); posa(); }, {passive:false});
  }

  window.OVALE = {
    aperto: () => !!S, conferma, misura, chiudi,
    /* o: {giro: di quanto è girata la pagina, logo, trova(foto) → {via: promessa di {ex,ey,mx,my} tra 0 e 1, ferma}} */
    prepara(o){ giro = o.giro; this.o = o; },
    async apri(src, fatto, rifai){
      const im = new Image(); im.alt = ""; im.draggable = false; im.src = src; await im.decode(); chiudi(); dita.clear();
      const d = document.createElement("div"); d.id = "ovale"; d.className = "gpa"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Sistema la foto");
      d.innerHTML = `${this.o.logo()}<h2>Il viso nell'ovale</h2><div class="ov-palco"><div class="ov-anello"></div></div><p role="status"></p><div class="ov-tasti"><button type="button" class="btn" data-ov="si">Conferma</button><button type="button" class="btn g" data-ov="no">Rifai la foto</button></div>`;
      const palco = d.querySelector(".ov-palco"), w = im.naturalWidth, h = im.naturalHeight; palco.prepend(im); document.body.appendChild(d);
      const io = S = {d, im, palco, anello:d.querySelector(".ov-anello"), p:d.querySelector("p"), w, h, x:w / 2, y:h * .47, a:Math.min(h * .72, w * .9), fatto, cerco:true};
      dito(palco); d.addEventListener("click", e => { e.stopPropagation(); const b = e.target.closest("[data-ov]"); if(!b) return; b.dataset.ov === "si" ? conferma() : rifai(); }); // la foto di prima resta finché non arriva l'altra
      misura();
      try{ const t = this.o.trova(src); io.ferma = t.ferma; const v = await t.via; if(S !== io) return; if(v){ io.trovato = true; const ex = v.ex * w, ey = v.ey * h, mx = v.mx * w, my = v.my * h, D = Math.hypot(mx - ex, my - ey); io.cima = my - D * 2.2;
        if(!io.mosso){ io.a = D * 2.4; io.x = mx + (ex - mx) * 1.12; io.y = my + (ey - my) * 1.12; limiti(); im.style.transition = "transform .3s ease-out"; setTimeout(() => { im.style.transition = ""; }, 320); } } }catch(e){ console.warn("ovale", e); }
      if(S === io){ io.cerco = false; posa(); }
    }
  };
})();
