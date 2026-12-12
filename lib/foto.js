/* Foto dei giocatori: uguale in tutti i giochi multi-telefono, come in Scarabocchi.
   Facoltativa, piccola (quadrato 96 px, jpeg leggero), mai salvata online: resta solo in memoria
   e, per la propria, nella sessione del telefono (sessionStorage), così passa da un gioco all'altro
   nella stessa serata e sparisce quando si chiude l'app.
   Il gioco imposta FOTO.me (il proprio id) e FOTO.send(img) (come mandarla agli altri);
   l'host gira a tutti {t:"photo", id, img}. Gli avatar passano da FOTO.av(html, id). */
(function(){
  const KEY = "ad.foto", PH = {};
  const css = `
.fph{background-size:cover!important;background-position:center!important;color:transparent!important;font-size:0!important}
.fph > *{display:none!important}
.fbtn{position:relative;flex:none;width:48px;height:48px;border-radius:50%;border:2px dashed currentColor;background:rgba(255,255,255,.07);display:grid;place-items:center;cursor:pointer;padding:0;color:inherit;opacity:.95}
.fbtn.has{border:0;background-size:cover;background-position:center;box-shadow:0 0 0 2px currentColor}
.fbtn .fcam{position:absolute;right:-6px;bottom:-5px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:#14173f;box-shadow:0 0 0 1.5px rgba(255,255,255,.35)}
.fbtn .fcam svg{width:15px;height:15px}
.fbtn > svg{width:26px;height:26px}
.fdot{display:inline-block;flex:none;border-radius:50%;background:#888 center/cover;box-shadow:0 0 0 2px currentColor;vertical-align:middle}
.wt .fdot{width:22px;height:22px;margin-right:2px}
.pl .fdot{width:22px;height:22px;margin-right:6px}
.fkey{position:relative;flex:none;border:0;background:none;padding:0;cursor:pointer;display:inline-grid;color:inherit;vertical-align:middle}
.fkey .fcam{position:absolute;right:-6px;bottom:-5px;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;background:#14173f;box-shadow:0 0 0 1.5px rgba(255,255,255,.35)}
.fkey .fcam svg{width:12px;height:12px}
.frow{display:flex;gap:10px;align-items:center}
.frow > input{flex:1;min-width:0}
.fself{display:flex;flex-direction:column;align-items:center;gap:8px}
.fself .fbig{width:96px;height:96px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.08) center/cover;border:2px dashed currentColor;cursor:pointer;padding:0;color:inherit}
.fself .fbig.has{border:0;box-shadow:0 0 0 3px currentColor}
.fself .fbig svg{width:40px;height:40px}
.fself .fcta{display:inline-flex;align-items:center;gap:8px;border:2px solid currentColor;background:none;color:inherit;border-radius:999px;padding:8px 16px;font-family:inherit;font-weight:600;font-size:.95rem;cursor:pointer}
.fself .fcta svg{width:20px;height:20px}
.fself .fdel{background:none;border:0;color:inherit;opacity:.7;text-decoration:underline;font:inherit;font-size:.85rem;cursor:pointer;padding:2px}
.fself .fnote{margin:0;font-size:.8rem;opacity:.65;text-align:center}
.fself.mini{flex-direction:row;justify-content:center;gap:14px}
.fself.mini .fbig{width:64px;height:64px;flex:none}
.fself.mini .fbig svg{width:28px;height:28px}
.fself.mini .fcol{display:flex;flex-direction:column;align-items:flex-start;gap:4px}
.fself.mini .fnote{text-align:left;max-width:170px}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const CAM = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 6.5 10 4h4l1.5 2.5" fill="#ffa41b"/><rect x="2.5" y="6.5" width="19" height="14" rx="4" fill="#ff3d72"/><circle cx="12" cy="13.5" r="4.6" fill="#14173f" stroke="#14d494" stroke-width="2.2"/><circle cx="18" cy="9.6" r="1.1" fill="#ffa41b"/></svg>`;
  const mine = () => { try{ return sessionStorage.getItem(KEY) || null; }catch(e){ return null; } };
  const ok = img => img === null || (typeof img === "string" && img.startsWith("data:image/") && img.length < 30000);
  const get = id => id == null ? null : (id === F.me ? mine() : PH[id] || null);

  /* scatto: fotocamera frontale, ritaglio quadrato 96 px, jpeg leggero */
  function shoot(cb){
    const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.setAttribute("capture", "user");
    inp.onchange = () => { const f = inp.files && inp.files[0]; if(!f) return;
      const url = URL.createObjectURL(f), img = new Image();
      img.onload = () => { const c = document.createElement("canvas"), n = 96, m = Math.min(img.width, img.height); c.width = c.height = n;
        c.getContext("2d").drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, n, n); URL.revokeObjectURL(url);
        cb(c.toDataURL("image/jpeg", .7)); };
      img.onerror = () => URL.revokeObjectURL(url); img.src = url; };
    inp.click();
  }
  function setMine(img){
    try{ img ? sessionStorage.setItem(KEY, img) : sessionStorage.removeItem(KEY); }catch(e){}
    if(F.me != null){ if(img) PH[F.me] = img; else delete PH[F.me]; }
    try{ F.send && F.send(img); }catch(e){ console.warn(e); }
  }
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-foto],[data-foto-key]"); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    if(b.dataset.fotoKey != null){ const k = "k:" + b.dataset.fotoKey; shoot(img => { PH[k] = img; try{ F.redraw && F.redraw(); }catch(e){ console.warn(e); } }); return; }
    if(b.dataset.foto === "del") setMine(null); else shoot(setMine);
  }, true);

  const url = img => `url(${img})`;
  const F = window.FOTO = {
    me: null, send: null, PH, CAM, mine, ok, get,
    /* host: arriva una foto da un giocatore; true se va girata a tutti */
    take(id, img){ if(!id || !ok(img)) return false; if(img) PH[id] = img; else delete PH[id]; return true; },
    /* host: tutte le foto note, una per messaggio, a chi è appena entrato */
    all(sendFn){ const a = {...PH}; if(F.me != null){ const m = mine(); if(m) a[F.me] = m; else delete a[F.me]; } Object.entries(a).forEach(([id, img]) => sendFn({t:"photo", id, img})); },
    move(oldId, newId){ if(PH[oldId]){ PH[newId] = PH[oldId]; delete PH[oldId]; } },
    clear(){ Object.keys(PH).forEach(k => delete PH[k]); },
    /* avatar: aggiunge la foto al cerchietto (con l'iniziale) già fatto dal gioco */
    av(html, id){ const img = get(id); if(!img || typeof html !== "string") return html;
      html = /class="/.test(html) ? html.replace(/class="/, 'class="fph ') : html.replace(/^<(\w+)/, '<$1 class="fph"');
      // la foto va in fondo allo stile: un «background:» del gioco messo dopo la cancellerebbe (bollino vuoto)
      return /style="/.test(html) ? html.replace(/style="([^"]*)"/, (m, st) => `style="${st.replace(/;\s*$/, "")};background-image:${url(img)}"`) : html.replace(/class="fph/, `style="background-image:${url(img)}" class="fph`); },
    /* solo la foto, se c'è (per i giochi senza avatar con l'iniziale) */
    dot(id, px){ const img = get(id); return img ? `<span class="fdot" style="background-image:${url(img)}${px ? `;width:${px}px;height:${px}px` : ""}"></span>` : ""; },
    /* telefono che gira: foto di ognuno prima di cominciare. key = posto o nome; F.bind la lega all'id del giocatore */
    keyBtn(key, avHtml, name){ key = String(key).toLowerCase(); const k = "k:" + key, has = !!PH[k];
      return `<button type="button" class="fkey" data-foto-key="${key.replace(/"/g, "&quot;")}" aria-label="${has ? "Cambia la foto" : "Aggiungi la foto"}${name ? " di " + String(name).replace(/[<>"&]/g, "") : ""}">${F.av(avHtml, k)}<i class="fcam">${CAM}</i></button>`; },
    bind(id, key){ const img = PH["k:" + String(key).toLowerCase()]; if(img) PH[id] = img; },
    /* tasto piccolo accanto al nome (stanza dell'host) */
    btn(){ const img = mine();
      return `<button type="button" class="fbtn ${img ? "has" : ""}" data-foto="1" aria-label="${img ? "Cambia la foto" : "Aggiungi la tua foto"}" ${img ? `style="background-image:${url(img)}"` : ""}>${img ? `<i class="fcam">${CAM}</i>` : CAM}</button>`; },
    /* blocco grande per chi aspetta nella stanza */
    big(mini){ const img = mine();
      return `<div class="fself ${mini ? "mini" : ""}"><button type="button" class="fbig ${img ? "has" : ""}" data-foto="1" aria-label="${img ? "Rifai la foto" : "Aggiungi la tua foto"}" ${img ? `style="background-image:${url(img)}"` : ""}>${img ? "" : CAM}</button>${mini ? `<div class="fcol">` : ""}
        <button type="button" class="fcta" data-foto="1">${CAM} ${img ? "Rifai la foto" : "Aggiungi la tua foto"}</button>
        ${img ? `<button type="button" class="fdel" data-foto="del">Togli la foto</button>` : `<p class="fnote">Facoltativa: la vedono solo i giocatori di stasera.</p>`}${mini ? "</div>" : ""}</div>`; }
  };
})();
