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
.ing-em{width:clamp(70px,13vh,128px);aspect-ratio:1;display:grid;place-items:center;margin-bottom:clamp(0px,1vh,10px)}
.ing-em > *{margin:0!important}
.ing-em > .emblem{width:100%!important;height:100%!important}
.ing-em .ing-disc{width:100%;height:100%;border-radius:50%;display:grid;place-items:center;background:var(--ing-c,#ffd21f);color:#14173f;box-shadow:0 12px 44px color-mix(in srgb,var(--ing-c,#ffd21f) 45%,transparent),inset 0 -6px 0 rgba(0,0,0,.14)}
.ing-em .ing-disc svg{width:54%;height:54%}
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
    scribble: w('<rect x="7" y="2.5" width="10" height="5" rx="1.5"/><path d="M4 20c2-4 4-5 5-3s-1 3 1 3 3-6 5-5-1 4 1 4 3-2 4-3"/><path d="M12 7.5v3"/>'),
    duo: w('<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M20 20l-1-4L8 5 5 8l11 11z"/><path d="M14 7l3 3"/>'),
    nosay: w('<path d="M4 5h16v11H9l-5 4z"/><path d="m9 8 6 5M15 8l-6 5"/>'),
    target: w('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'),
    chain: w('<path d="M10 13.5a4.2 4.2 0 0 0 6 0l3-3a4.2 4.2 0 0 0-6-6l-1.2 1.2"/><path d="M14 10.5a4.2 4.2 0 0 0-6 0l-3 3a4.2 4.2 0 0 0 6 6l1.2-1.2"/>'),
    mask: w('<path d="M3 7c3-2 15-2 18 0 0 6-3 10-9 10S3 13 3 7z"/><circle cx="8.5" cy="10.5" r="1.5" fill="currentColor"/><circle cx="15.5" cy="10.5" r="1.5" fill="currentColor"/>'),
    trophy: w('<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8"/>')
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
