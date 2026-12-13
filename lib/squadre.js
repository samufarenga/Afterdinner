/* AfterDinner · tendina dei componenti di una squadra (13/12, richiesta Samu)
   Si tocca il riquadro di una squadra (data-team="i") e sotto scende una tendina larga quanto
   il riquadro con foto/iniziale e nome di chi ne fa parte. Si chiude toccando fuori o di nuovo.
   Uso: ADSquadre.toggle(el, [{name, dot}], {c:"#colore"}); dopo ogni render: ADSquadre.sync(root). */
window.ADSquadre = (() => {
  let box = null, key = null;
  const st = document.createElement("style");
  st.textContent = `.adsq{position:fixed;z-index:55;box-sizing:border-box;border-radius:0 0 14px 14px;padding:8px 10px 10px;display:flex;flex-direction:column;gap:6px;background:var(--sqbg,#1d1440);color:var(--sqfg,#fff);box-shadow:inset 0 0 0 2px var(--c,#fff),0 14px 30px rgba(0,0,0,.35);transform-origin:top center;animation:adsqIn .18s ease-out both;font-weight:600;font-size:.92rem;pointer-events:none}
.adsq .r{display:flex;align-items:center;gap:7px;min-width:0}.adsq .r > span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.adsq .ini{width:22px;height:22px;border-radius:50%;flex:none;display:grid;place-items:center;background:var(--c,#888);color:#fff;font-size:.72rem;font-weight:700}
.adsq .fdot{width:22px!important;height:22px!important;flex:none;border-radius:50%;background-size:cover;background-position:center}
[data-team]{cursor:pointer}
@keyframes adsqIn{from{opacity:0;transform:scaleY(.5)}to{opacity:1;transform:none}}`;
  document.head.appendChild(st);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function place(el){ const r = el.getBoundingClientRect(); box.style.left = r.left + "px"; box.style.top = (r.bottom - 2) + "px"; box.style.width = r.width + "px"; }
  function close(){ if(box){ box.remove(); box = null; key = null; } }
  function toggle(el, rows, o){
    const k = el.dataset.team; if(box && key === k){ close(); return; } close();
    o = o || {}; key = k; box = document.createElement("div"); box.className = "adsq";
    box.style.setProperty("--c", o.c || getComputedStyle(el).getPropertyValue("--c") || "#fff");
    if(o.bg) box.style.setProperty("--sqbg", o.bg); if(o.fg) box.style.setProperty("--sqfg", o.fg);
    box.innerHTML = rows.length ? rows.map(p => `<div class="r">${p.dot || `<span class="ini">${esc((p.name || "?").trim().charAt(0).toUpperCase() || "?")}</span>`}<span>${esc(p.name || "?")}</span></div>`).join("") : `<div class="r"><span>Nessuno</span></div>`;
    document.body.appendChild(box); place(el);
  }
  function sync(root){ if(!box) return; const el = (root || document).querySelector(`[data-team="${key}"]`); if(el) place(el); else close(); }
  document.addEventListener("pointerdown", e => { if(box && !(e.target.closest && e.target.closest(`[data-team="${key}"]`))) close(); }, true);
  addEventListener("resize", close);
  return {toggle, close, sync};
})();
