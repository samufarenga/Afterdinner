/* «Occhio alle regole!»: schermata breve tra la stanza d'attesa e il trailer «Come si gioca».
   Uguale in tutti i giochi multi-telefono. Parte su ogni telefono appena la partita entra nella fase
   delle regole (lo stesso istante per tutti), dura OCCHIO_MS e poi lascia il posto al trailer.
   Niente mascotte, niente coriandoli: logo verticale, occhio, titolo, tre tacche che si riempiono. */
(function(){
  const MS = 3800, STEP = 1000, LEAD = 450;
  let el = null, timers = [];
  const css = `
.occhio{position:fixed;inset:0 0 auto;height:100vh;z-index:9000;display:flex;align-items:center;justify-content:center;
  padding:max(28px,env(safe-area-inset-top)) 24px max(28px,env(safe-area-inset-bottom));
  background:radial-gradient(120% 75% at 50% 38%,var(--bg1,var(--night-2,#21266a)),var(--bg0,var(--night,#14173f)) 70%);
  color:var(--paper,#fff6e6);font-family:var(--body,system-ui,sans-serif);text-align:center;
  animation:ocIn .45s cubic-bezier(.2,.9,.3,1) both;touch-action:none;-webkit-user-select:none;user-select:none}
.occhio.light{background:radial-gradient(120% 75% at 50% 38%,#F6EEE5,var(--bg,#EADFD3) 70%);color:var(--ink,#221A15)}
/* su iPhone lo strato può finire prima del bordo: sotto continua lo stesso colore */
.occhio::after{content:"";position:absolute;left:0;right:0;top:calc(100% - 1px);height:140px;background:var(--bg0,var(--night,#14173f));pointer-events:none}
.occhio.light::after{background:var(--bg,#EADFD3)}
html.homebg .occhio{--bg0:#06071a;--bg1:#1c1f5a}
.occhio.out{animation:ocOut .4s ease-in both}
.occhio .oc-in{width:min(100%,380px);height:min(100%,640px);display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:20px}
.occhio .oc-logo{display:flex;flex-direction:column;align-items:center;gap:5px;line-height:1;font:700 1.3rem var(--display,system-ui)}
.occhio .oc-dots{display:flex;gap:6px}
.occhio .oc-dots i{width:10px;height:10px;border-radius:50%;display:block}
.occhio .oc-dots i:nth-child(1){background:#ffa41b}.occhio .oc-dots i:nth-child(2){background:#ff3d72}.occhio .oc-dots i:nth-child(3){background:#14d494}
.occhio .oc-mid{display:flex;flex-direction:column;align-items:center;gap:14px}
.occhio .oc-eye{position:relative;width:min(46vw,190px);aspect-ratio:1;display:grid;place-items:center;margin-bottom:6px}
.occhio .oc-eye::before,.occhio .oc-eye::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid currentColor;opacity:0;animation:ocRing 1.9s ease-out infinite}
.occhio .oc-eye::after{animation-delay:.95s}
.occhio .oc-eye .disc{position:absolute;inset:9%;border-radius:50%;background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 2px rgba(255,255,255,.14)}
.occhio.light .oc-eye .disc{background:rgba(34,26,21,.05);box-shadow:inset 0 0 0 2px rgba(34,26,21,.12)}
.occhio .oc-eye svg{position:relative;width:70%;overflow:visible}
.occhio .oc-eye .lid{transform-origin:50% 50%;animation:ocBlink 3.8s ease-in-out .9s both}
.occhio .oc-eye .pup{animation:ocLook 3.8s ease-in-out .5s both}
.occhio .oc-ey{font:700 .78rem var(--body,system-ui);letter-spacing:.16em;text-transform:uppercase;opacity:.72}
.occhio h1.oc-t{margin:0;font:700 clamp(2.1rem,10.5vw,2.9rem)/1.02 var(--display,system-ui);letter-spacing:-.01em;text-wrap:balance;animation:ocPop .55s cubic-bezier(.3,1.5,.5,1) .15s both}
.occhio .oc-l{margin:0;max-width:26ch;font-size:1.08rem;line-height:1.4;opacity:.86;text-wrap:balance}
.occhio .oc-count{display:flex;gap:10px;width:min(100%,260px)}
.occhio .oc-count i{flex:1;height:8px;border-radius:8px;background:rgba(255,255,255,.16);overflow:hidden;display:block}
.occhio.light .oc-count i{background:rgba(34,26,21,.12)}
.occhio .oc-count i::after{content:"";display:block;height:100%;transform:translateX(-101%);border-radius:inherit;background:var(--c);animation:ocFill ${STEP}ms linear both;animation-delay:calc(${LEAD}ms + var(--k) * ${STEP}ms)}
@keyframes ocIn{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:none}}
@keyframes ocOut{to{opacity:0;transform:scale(.97)}}
@keyframes ocPop{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}
@keyframes ocRing{0%{transform:scale(.82);opacity:.45}100%{transform:scale(1.18);opacity:0}}
@keyframes ocBlink{0%,40%,52%,100%{transform:scaleY(1)}46%{transform:scaleY(.08)}}
@keyframes ocLook{0%,20%{transform:translateX(0)}32%,44%{transform:translateX(-7px)}58%,70%{transform:translateX(7px)}84%,100%{transform:translateX(0)}}
@keyframes ocFill{to{transform:none}}
@media (max-height:600px){.occhio .oc-eye{width:min(34vw,130px)}.occhio .oc-in{gap:12px}}
@media (prefers-reduced-motion:reduce){.occhio,.occhio *,.occhio *::before,.occhio *::after{animation-duration:.01ms!important;animation-iteration-count:1!important}}`;
  function addCss(){ if(document.getElementById("occhio-css")) return; const s = document.createElement("style"); s.id = "occhio-css"; s.textContent = css; document.head.appendChild(s); }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const EYE = `<svg viewBox="0 0 100 60" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g class="lid"><path d="M4 30C18 8 36 2 50 2s32 6 46 28C82 52 64 58 50 58S18 52 4 30Z"/>
    <g class="pup"><circle cx="50" cy="30" r="15" fill="#ff3d72" stroke="none"/><circle cx="50" cy="30" r="6.5" fill="currentColor" stroke="none"/><circle cx="55" cy="25" r="3" fill="#fff" stroke="none"/></g></g></svg>`;
  function clear(){ timers.forEach(clearTimeout); timers = []; }
  function hide(){ clear(); if(el){ el.remove(); el = null; } }
  /* opts: game (nome del gioco), light (tema chiaro), sound(step) step 0 = annuncio, 1..3 = tacche, onDone() */
  function show(opts = {}){
    if(el) return;
    addCss();
    el = document.createElement("div");
    el.className = "occhio" + (opts.light ? " light" : "");
    el.setAttribute("role", "alertdialog"); el.setAttribute("aria-live", "assertive"); el.setAttribute("aria-label", "Occhio alle regole");
    const cols = ["#ffa41b", "#ff3d72", "#14d494"];
    el.innerHTML = `<div class="oc-in">
      <div class="oc-logo" role="img" aria-label="AfterDinner"><span class="oc-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>AfterDinner</span></div>
      <div class="oc-mid">
        <div class="oc-eye"><span class="disc"></span>${EYE}</div>
        ${opts.game ? `<span class="oc-ey">${esc(opts.game)}</span>` : ""}
        <h1 class="oc-t">Occhio<br>alle regole!</h1>
        <p class="oc-l">Tra un attimo scorrono le regole del gioco: guardate tutti lo schermo.</p>
      </div>
      <div class="oc-count" aria-hidden="true">${cols.map((c, k) => `<i style="--c:${c};--k:${k}"></i>`).join("")}</div>
    </div>`;
    el.addEventListener("pointerdown", e => e.stopPropagation());
    el.addEventListener("click", e => { e.stopPropagation(); e.preventDefault(); });
    document.body.appendChild(el);
    const snd = k => { try{ opts.sound && opts.sound(k); }catch(e){} };
    snd(0);
    [1, 2, 3].forEach(k => timers.push(setTimeout(() => snd(k), LEAD + (k - 1) * STEP)));
    timers.push(setTimeout(() => { if(el) el.classList.add("out"); }, MS - 400));
    timers.push(setTimeout(() => { hide(); try{ opts.onDone && opts.onDone(); }catch(e){} }, MS));
  }
  window.ADOcchio = {show, hide, MS, get on(){ return !!el; }};
})();
