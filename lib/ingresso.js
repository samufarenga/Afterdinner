/* Schermata d'ingresso per chi arriva dal QR o dal link: uguale in tutti i giochi multi-telefono (12/12, richiesta di Samu).
   Ordine: logo in alto al centro, NOME DEL GIOCO enorme (la prima cosa che si vede), poi il riquadro
   con il proprio nome (e la foto facoltativa), poi il tasto per entrare. Riempie lo schermo senza vuoti.
   Il gioco chiama INGRESSO.view({...}) e passa i pezzi già fatti con le sue classi (logo, tasto, campo). */
(function(){
  const css = `
.ing{gap:0!important;align-items:stretch!important;text-align:center}
.ing > .ing-logo{display:flex;justify-content:center;margin-top:8px}
.ing-hero{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(6px,1.5vh,14px);padding:clamp(10px,2.5vh,28px) 0;position:relative;isolation:isolate}
.ing-hero::before{content:"";position:absolute;left:50%;top:50%;width:min(130%,100vw,560px);aspect-ratio:1;transform:translate(-50%,-55%);border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--ing-c,#ffd21f) 26%,transparent),transparent 72%);z-index:-1;pointer-events:none}
.ing-em{min-height:0;width:clamp(70px,13vh,128px);aspect-ratio:1;display:grid;place-items:center;margin-bottom:clamp(0px,1vh,10px)}
.ing-em > *{margin:0!important}
.ing-em > .emblem{width:100%!important;height:100%!important}
.ing-em .ing-disc{width:100%;height:100%;border-radius:50%;display:grid;place-items:center;background:var(--ing-c,#ffd21f);color:#14173f;box-shadow:0 12px 44px color-mix(in srgb,var(--ing-c,#ffd21f) 45%,transparent),inset 0 -6px 0 rgba(0,0,0,.14)}
.ing-em .ing-disc svg{width:54%;height:54%}.ing-em .ing-disc svg.auto{width:80%;height:70%;min-height:0}.ing-em .ing-disc{grid-template:100%/100%}.ing-em .ing-disc svg.auto{width:80%;height:70%;min-height:0}.ing-em .ing-disc{grid-template:100%/100%}.ing-em .ing-disc svg.auto{width:80%;height:70%;min-height:0}.ing-em .ing-disc{grid-template:100%/100%}
.ing-ey{font-weight:600;font-size:.74rem;letter-spacing:.14em;text-transform:uppercase;opacity:.72}
.ing-name{margin:0!important;line-height:.94!important;letter-spacing:-.02em;font-size:clamp(2.5rem,min(19vw,9.5vh,calc(138vw / var(--k,8))),5.6rem)!important;max-width:100%;overflow-wrap:anywhere}
.ing-name small{display:block;color:var(--ing-c,inherit);font-size:.42em;letter-spacing:0;line-height:1.1;margin-top:.22em;opacity:.92}
.ing-tag{margin:0;max-width:31ch;font-size:clamp(.95rem,2.1vh,1.12rem);line-height:1.38;opacity:.82}
.ing-card{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:22px;text-align:left;background:color-mix(in srgb,currentColor 6%,transparent);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,currentColor 14%,transparent)}
.ing-top{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.ing-lbl{font-weight:600;font-size:.74rem;letter-spacing:.14em;text-transform:uppercase;opacity:.72;margin:0}
.ing-room{font-size:.78rem;opacity:.6;white-space:nowrap}
.ing-room b{letter-spacing:.12em;opacity:1}
.ing-row{display:flex;gap:12px;align-items:center}
.ing-row > input,.ing-row > .ing-in{flex:1;min-width:0;width:auto!important;margin:0!important}
.ing-note{margin:0;font-size:.8rem;line-height:1.3;opacity:.62}
.ing-go{margin-top:clamp(12px,2vh,20px)}
.ing-go > .btn,.ing-go > button{width:100%}
@media (max-height:780px){.ing-hero{gap:7px;padding:4px 0}.ing-card{padding:12px;gap:8px}.ing-note{font-size:.74rem}}
@media (max-height:600px){.ing-hero{gap:5px;padding:6px 0}.ing-card{padding:11px;gap:8px}.ing-note{display:none}}
@media (orientation:landscape) and (max-height:480px){.ing-em,.ing-ey,.ing-tag{display:none!important}.ing-hero{padding:2px 0}.ing-name{font-size:clamp(1.3rem,8vh,2rem)!important;overflow-wrap:normal}.ing-top{display:none}.ing-go{margin-top:8px}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* il nome scritto resta anche se la schermata si ridisegna (es. dopo la foto) */
  let typed = null;
  document.addEventListener("input", e => { if(e.target && e.target.dataset && e.target.dataset.ing === "name") typed = e.target.value; }, true);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  /* icone dei giochi che non hanno un loro stemma (stesse della vetrina) */
  const w = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICONS = {
    drawtv: `<svg class="auto" viewBox="0 0 420 312" aria-hidden="true"><image href="lib/icone/drawtv.webp?v=2" width="420" height="312"/></svg>`,
    scribble: `<svg class="auto" viewBox="0 0 284 489" aria-hidden="true"><image href="lib/icone/scribble.webp?v=2" width="284" height="489"/></svg>`,
    duo: `<svg class="auto" viewBox="0 0 525 520" aria-hidden="true"><image href="lib/icone/duo.webp?v=2" width="525" height="520"/></svg>`,
    nosay: `<svg class="auto" viewBox="0 0 382 290" aria-hidden="true"><image href="lib/icone/nosay.webp?v=2" width="382" height="290"/></svg>`,
    target: `<svg class="auto" viewBox="0 0 392 360" aria-hidden="true"><image href="lib/icone/target.webp?v=2" width="392" height="360"/></svg>`,
    chain: `<svg class="auto" viewBox="0 0 587 151" aria-hidden="true"><image href="lib/icone/chain.webp?v=2" width="587" height="151"/></svg>`,
    mask: `<svg class="auto" viewBox="0 0 372 270" aria-hidden="true"><image href="lib/icone/mask.webp?v=2" width="372" height="270"/></svg>`,
    trophy: `<svg class="auto" viewBox="0 0 390 356" aria-hidden="true"><image href="lib/icone/trophy.webp?v=2" width="390" height="356"/></svg>`
  };

  window.INGRESSO = {
    ICONS,
    disc: k => `<div class="ing-disc">${ICONS[k] || ""}</div>`,
    /* valore del campo nome: quello già scritto, altrimenti quello proposto */
    val: def => typed != null ? typed : (def || ""),
    reset(){ typed = null; },
    /* o: {cls, color, logo, emblem, game, sub, tag, label, room, foto, input, note, btn, extra} */
    view(o){
      const k = Math.max(6, ...String(o.game).split(/\s+/).map(x => x.length));
      return `<div class="${o.cls || "screen center"} ing" style="--ing-c:${o.color || "#ffd21f"}">
    ${o.logo ? `<div class="ing-logo in">${o.logo}</div>` : ""}
    <div class="ing-hero">
      ${o.emblem ? `<div class="ing-em in">${o.emblem}</div>` : ""}
      <span class="eyebrow ing-ey in" style="--d:1">Stai entrando in un fantastico mondo…</span>
      <h1 class="ing-name in" style="--d:1;--k:${k}">${esc(o.game).replace(/(\S+)·(\S+)/, '<span class="gp">$1<i>·</i>$2</span>')}${o.sub ? `<small>${o.sub}</small>` : ""}</h1>
      ${o.tag ? `<p class="lead ing-tag in" style="--d:2">${o.tag}</p>` : ""}
    </div>
    <div class="ing-card in" style="--d:3">
      <div class="ing-top"><p class="ing-lbl">${o.label || "Il tuo nome"}</p>${o.room ? `<span class="ing-room">Stanza <b>${esc(o.room)}</b></span>` : ""}</div>
      <div class="ing-row">${o.foto || ""}${o.input}</div>
      ${o.note !== undefined ? (o.note ? `<p class="ing-note">${o.note}</p>` : "") : `<p class="ing-note">${window.FOTO && FOTO.mine() ? "Bella foto! Toccala per rifarla." : "La foto è facoltativa: la vedono solo i giocatori di stasera."}</p>`}
    </div>
    ${o.extra || ""}
    <div class="ing-go in" style="--d:4">${o.btn}</div>
  </div>`;
    }
  };
})();
