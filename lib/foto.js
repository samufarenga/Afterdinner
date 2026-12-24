/* Foto dei giocatori: uguale in tutti i giochi multi-telefono, come in Scarabocchi.
   Facoltativa, piccola (quadrato 96 px, jpeg leggero), mai salvata online: resta solo in memoria
   e, per la propria, su questo telefono per 12 ore (localStorage), così passa da un gioco all'altro
   nella stessa serata e c'è ancora se l'app viene chiusa e riaperta.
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
.fself.mini .fnote{text-align:left;max-width:170px}
.ffile{position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none}
#fmsg{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:96;background:#14173f;color:#fff;border-radius:999px;padding:7px 14px;font:600 .8rem/1.1 system-ui,sans-serif;white-space:nowrap;box-shadow:0 0 0 1.5px rgba(255,255,255,.35);pointer-events:none}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const CAM = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 6.5 10 4h4l1.5 2.5" fill="#ffa41b"/><rect x="2.5" y="6.5" width="19" height="14" rx="4" fill="#ff3d72"/><circle cx="12" cy="13.5" r="4.6" fill="#14173f" stroke="#14d494" stroke-width="2.2"/><circle cx="18" cy="9.6" r="1.1" fill="#ffa41b"/></svg>`;
  const LOCAL = new URLSearchParams(location.search).has("local"), DURA = 12 * 3600e3; // con ?local ogni scheda è un telefono diverso
  /* la stessa foto più grande (lato lungo 900 px), solo su questo telefono: serve al viso del pilota in GP DI·VANO, che a 96 px non si può fare. Vale solo insieme alla sua foto piccola */
  let ult = null; // {p: piccola, g: grande} dell'ultimo scatto
  const impronta = s => { let h = 5381; for(let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length.toString(36); };
  const scrivi = (k, v) => { [sessionStorage].concat(LOCAL ? [] : [localStorage]).forEach(d => { try{ v ? d.setItem(k, v) : d.removeItem(k); }catch(e){} }); };
  function grande(){ const f = mine(); if(!f) return null; if(ult && ult.p === f) return ult.g;
    for(const d of LOCAL ? [sessionStorage] : [localStorage, sessionStorage]) try{ const o = JSON.parse(d.getItem(KEY + ".g") || "null"); if(o && o.k === impronta(f)) return o.img; }catch(e){}
    return null; }
  let mia = null; // se il telefono non fa salvare niente, almeno finché la pagina è aperta
  function mine(){
    try{
      if(!LOCAL){ const o = JSON.parse(localStorage.getItem(KEY) || "null");
        if(o && o.img && Date.now() - o.t < DURA) return o.img;
        if(o){ localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); scrivi(KEY + ".g", null); mia = ult = null; return null; } }
      return sessionStorage.getItem(KEY) || mia;
    }catch(e){ return mia; }
  }
  function keep(img){ mia = img || null;
    if(!img){ ult = null; scrivi(KEY + ".g", null); } else if(ult && ult.p === img) scrivi(KEY + ".g", JSON.stringify({k:impronta(img), img:ult.g}));
    try{ img ? sessionStorage.setItem(KEY, img) : sessionStorage.removeItem(KEY); }catch(e){}
    if(!LOCAL) try{ img ? localStorage.setItem(KEY, JSON.stringify({t:Date.now(), img})) : localStorage.removeItem(KEY); }catch(e){}
  }
  const ok = img => img === null || (typeof img === "string" && img.startsWith("data:image/") && img.length < 30000);
  const get = id => id == null ? null : (id === F.me ? mine() : PH[id] || null);

  /* scatto: fotocamera frontale, ritaglio quadrato 96 px, jpeg leggero.
     Il campo file resta attaccato alla pagina finché non serve più: Safari può buttare via quello staccato mentre
     la fotocamera è aperta, e la foto scattata non arrivava mai. La lettura si riprova in più modi; se proprio non va, lo si dice. */
  const N = 96, MAX = 14000; // un messaggio PeerJS in json oltre i 16 KB viene scartato
  let campo = null;
  const attesa = ms => new Promise(r => setTimeout(r, ms));
  function disegna(im, w, h){
    if(!w || !h) throw new Error("foto vuota");
    const c = document.createElement("canvas"), x = c.getContext("2d"), m = Math.min(w, h); c.width = c.height = N;
    x.drawImage(im, (w - m) / 2, (h - m) / 2, m, m, 0, 0, N, N);
    if(!x.getImageData(N / 2, N / 2, 1, 1).data[3]) throw new Error("foto non disegnata"); // memoria finita: la tela resta vuota
    let q = .7, u = c.toDataURL("image/jpeg", q); while(u.length > MAX && q > .25) u = c.toDataURL("image/jpeg", q -= .15);
    ult = null; try{ const k = Math.min(1, F.lato / Math.max(w, h)); c.width = Math.round(w * k); c.height = Math.round(h * k); x.drawImage(im, 0, 0, c.width, c.height); if(x.getImageData(c.width >> 1, c.height >> 1, 1, 1).data[3]) ult = {p:u, g:c.toDataURL("image/jpeg", .82)}; }catch(e){}
    return u;
  }
  const carica = src => new Promise((si, no) => { const im = new Image(), t = setTimeout(() => no(new Error("tempo scaduto")), 8000);
    im.onload = () => { clearTimeout(t); si(im); }; im.onerror = () => { clearTimeout(t); no(new Error("foto illeggibile")); }; im.src = src; });
  const modi = [
    async f => { const u = URL.createObjectURL(f); try{ const im = await carica(u); return disegna(im, im.naturalWidth, im.naturalHeight); } finally{ URL.revokeObjectURL(u); } },
    async f => { const b = await createImageBitmap(f); try{ return disegna(b, b.width, b.height); } finally{ b.close && b.close(); } },
    async f => { const u = await new Promise((si, no) => { const r = new FileReader(); r.onload = () => si(r.result); r.onerror = () => no(r.error); r.readAsDataURL(f); });
      const im = await carica(u); return disegna(im, im.naturalWidth, im.naturalHeight); }
  ];
  async function leggi(f){ let err; for(const m of modi){ try{ return await m(f); }catch(e){ err = e; console.warn("foto", e); await attesa(250); } } throw err; }
  function avviso(t, ms){
    let d = document.getElementById("fmsg"); if(!d){ d = document.createElement("div"); d.id = "fmsg"; d.setAttribute("role", "status"); (document.querySelector(".oriz") || document.body).appendChild(d); } // .oriz: volante, girato in orizzontale
    d.textContent = t; clearTimeout(avviso.t); avviso.t = setTimeout(() => d.remove(), ms || 3500);
  }
  function shoot(cb){
    if(campo) campo.remove();
    const inp = campo = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.setAttribute("capture", "user");
    inp.className = "ffile"; inp.tabIndex = -1; inp.setAttribute("aria-hidden", "true");
    inp.addEventListener("click", e => e.stopPropagation()); // se il tocco finto arriva alla pagina e quella chiede lo schermo intero, la fotocamera non si apre
    inp.onchange = async () => { const f = inp.files && inp.files[0]; if(!f) return;
      let img = null; try{ img = await leggi(f); }catch(e){}
      if(campo !== inp) return; // nel frattempo ne ha scattata un'altra
      campo = null; inp.remove(); if(!img) return avviso("Foto non riuscita, riprova");
      if(!F.ritocco || cb !== setMine || !ult) return cb(img);
      try{ await F.ritocco(ult.g, (p, g) => { ult = {p, g}; setMine(p); }, () => shoot(setMine)); }catch(e){ console.warn("ritocco", e); cb(img); } };
    document.body.appendChild(inp); inp.click();
  }
  function setMine(img){
    keep(img);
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
    lato: 900, // lato lungo della foto grande
    ritocco: null, // solo GP DI·VANO (lib/ovale.js): (foto grande, fatto(piccola, grande), rifai) prima di tenere la propria foto
    me: null, send: null, PH, CAM, mine, keep, shoot, ok, get, grande, impronta, avviso,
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
