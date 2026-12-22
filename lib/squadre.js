/* AfterDinner · tendina dei componenti di una squadra (13/12, richiesta Samu)
   Si tocca il riquadro di una squadra (data-team="i"): sotto scende una tendina scura, larga quanto
   il riquadro, con foto/iniziale e nome di chi ne fa parte. Si chiude toccando fuori o di nuovo.
   Ogni gioco passa il suo stile: ADSquadre.toggle(el, [{name, dot}], {c, bg, bd, sh, r, f}).
   Dopo ogni render: ADSquadre.sync(root). */
window.ADSquadre = (() => {
  let box = null, key = null;
  const st = document.createElement("style");
  st.textContent = `[data-team]{cursor:pointer;-webkit-tap-highlight-color:transparent}
.adsq{position:fixed;z-index:55;box-sizing:border-box;pointer-events:none;filter:drop-shadow(0 16px 24px rgba(0,0,0,.35))}
.adsq .cr{position:absolute;top:-6px;width:14px;height:14px;margin-left:-7px;background:var(--sqcrbg,var(--sqbg));transform:rotate(45deg);border-radius:3px 0 0 0;box-shadow:var(--sqcr,none)}
.adsq .bx{position:relative;background:var(--sqbg);color:#fff;border-radius:var(--sqr,16px);border:var(--sqbd,0);box-shadow:var(--sqsh,none);overflow:hidden;font-family:var(--sqf,inherit);animation:adsqDrop .32s cubic-bezier(.2,.9,.25,1.15) both;transform-origin:top center}
.adsq .bx::before{content:"";display:block;height:4px;background:var(--c)}
.adsq .hd{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px 12px 4px;font-size:.66rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--c)}
.adsq .hd b{color:rgba(255,255,255,.55);font-weight:700}
.adsq .r{display:flex;align-items:center;gap:9px;min-width:0;padding:6px 12px;font-weight:700;font-size:.98rem;opacity:0;animation:adsqRow .28s ease-out forwards}
.adsq .r + .r{border-top:1px solid rgba(255,255,255,.09)}
.adsq .r:last-child{padding-bottom:10px}
.adsq .r > span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.adsq .ini,.adsq .fdot{width:28px!important;height:28px!important;border-radius:50%;flex:none;box-shadow:0 0 0 2px var(--c)}
.adsq .ini{display:grid;place-items:center;background:var(--c);color:#fff;font-size:.8rem;font-weight:800}
.adsq .fdot{background-size:cover;background-position:center}
@keyframes adsqDrop{from{clip-path:inset(0 0 100% 0 round var(--sqr,16px));transform:translateY(-6px)}to{clip-path:inset(0 0 0 0 round var(--sqr,16px));transform:none}}
@keyframes adsqRow{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}`;
  document.head.appendChild(st);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function place(el){ const r = el.getBoundingClientRect(); box.style.left = r.left + "px"; box.style.top = (r.bottom + 9) + "px"; box.style.width = r.width + "px"; const cr = box.querySelector(".cr"); if(cr) cr.style.left = (r.width / 2) + "px"; }
  function close(){ if(box){ box.remove(); box = null; key = null; } }
  function toggle(el, rows, o){
    const k = el.dataset.team; if(box && key === k){ close(); return; } close();
    o = o || {}; key = k; box = document.createElement("div"); box.className = "adsq";
    const set = (v, x) => { if(x) box.style.setProperty(v, x); };
    set("--c", o.c || getComputedStyle(el).getPropertyValue("--c") || "#fff"); set("--sqbg", o.bg || "#1b1530");
    set("--sqbd", o.bd); set("--sqsh", o.sh); set("--sqr", o.r); set("--sqf", o.f); set("--sqcr", o.cr); set("--sqcrbg", o.crbg);
    const n = rows.length;
    box.innerHTML = `<span class="cr"></span><div class="bx"><div class="hd"><span>In squadra</span><b>${n}</b></div>${n ? rows.map((p, i) => `<div class="r" style="animation-delay:${.1 + i * .05}s">${p.dot || `<span class="ini">${esc((p.name || "?").trim().charAt(0).toUpperCase() || "?")}</span>`}<span>${esc(p.name || "?")}</span></div>`).join("") : `<div class="r">Nessuno</div>`}</div>`;
    document.body.appendChild(box); place(el);
  }
  function sync(root){ if(!box) return; const el = (root || document).querySelector(`[data-team="${key}"]`); if(el) place(el); else close(); }
  document.addEventListener("pointerdown", e => { if(box && !(e.target.closest && e.target.closest(`[data-team="${key}"]`))) close(); }, true);
  addEventListener("resize", close);
  /* schermata «Le squadre»: spostando un giocatore cambia solo il suo posto, il resto non si muove (22/12, richiesta Samu).
     Prima di ridisegnare: s = ADSquadre.snap(root, [blocchi], limite); dopo: ADSquadre.hold(root, s), con limite = primo elemento
     sotto i blocchi. Tiene anche la forma dei posti di prima; se così non ci sta, resta l'impaginazione normale. */
  const top = el => el.getBoundingClientRect().top;
  let heldH = 0;
  function snap(root, sels, limit){
    const t = root.querySelector(".teams"), end = root.querySelector(limit); if(!t || !end || heldH !== innerHeight) return null;
    if(root.getAnimations && root.getAnimations({subtree:true}).some(a => a.animationName === "enter")) return null; // sta ancora entrando
    return {sels, limit, end:top(end), cls:t.className, n:t.children.length, tops:sels.map(x => { const e = root.querySelector(x); return e ? top(e) : null; })};
  }
  function hold(root, s){
    heldH = innerHeight; const t = root.querySelector(".teams"); if(!s || !t || t.children.length !== s.n) return;
    const els = s.sels.map(x => root.querySelector(x)), end = root.querySelector(s.limit), own = t.className;
    if(!end || els.some((e, i) => !e || s.tops[i] == null)) return;
    for(const cls of new Set([s.cls, own])){
      t.className = cls; els.forEach(e => { e.style.position = "relative"; e.style.top = "0"; });
      els.map((e, i) => s.tops[i] - top(e)).forEach((d, i) => { els[i].style.top = d + "px"; });
      const fits = Math.abs(top(end) - s.end) < 1 && els.every((e, i) => e.getBoundingClientRect().bottom <= top(els[i + 1] || end) + .5) && [...t.children].every(c => c.scrollHeight <= c.clientHeight + 1);
      if(fits) return;
    }
    els.forEach(e => { e.style.position = e.style.top = ""; });
  }
  return {toggle, close, sync, snap, hold};
})();
