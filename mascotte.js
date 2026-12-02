/* =====================================================================
   MASCOTTE di AfterDinner: i tre puntini del logo che prendono vita.
   Pepe (arancio, il caciarone) · Lola (rosa, la furba) · Mimmo (menta, il tranquillo)

   Uso (basta <script src="mascotte.js"></script>, CSS e sfumature si aggiungono da soli):
     mascotSVG(nome, umore, opzioni)   -> stringa <svg> di una mascotte
     mascotTrio(umore, opzioni)        -> le tre insieme in un <div class="masc-trio">
     mascotDots(px)                    -> i tre pallini senza faccia (come nel logo)

   nome:   "pepe" | "lola" | "mimmo"
   umore:  un numero 0-6 (punti del turno: 0 triste ... 6 euforica)
           oppure: "ciao", "evviva", "wow", "uffa", "arrabbiata", "titubante", "attesa"
   opzioni: { detail: 1 solo occhi | 2 faccia | 3 corpo intero (predefinito),
              anim: true/false (predefinito true), idx: 0-2 per sfasare le animazioni }
   Dimensione: l'svg prende la larghezza del contenitore (imposta width via CSS).
   ===================================================================== */
(function(){
const INK = "#2a1040";
const CHARS = {
  pepe:  {name:"Pepe",  col:"#ffa41b", feet:"#e2860a", blush:"#ff5a3d", bo:.45, idle:"hop"},
  lola:  {name:"Lola",  col:"#ff3d72", feet:"#d81f55", blush:"#a3003a", bo:.35, idle:"sway"},
  mimmo: {name:"Mimmo", col:"#14d494", feet:"#0aa874", blush:"#ff8fb0", bo:.55, idle:"bob"}
};
const ORDER = ["pepe", "lola", "mimmo"];

const s = (d, w = 3.2) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const f = (d, c = INK) => `<path d="${d}" fill="${c}"/>`;
const tongue = d => f(d, "#ff6f91");
const ovalEyes = (rx, ry, y = 48, hl = true, dx = 0) => `<g class="masc-eyes"><ellipse cx="${36 + dx}" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK}"/><ellipse cx="${64 + dx}" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK}"/>${hl ? `<circle cx="${37.6 + dx}" cy="${y - 2.2}" r="1.6" fill="#fff"/><circle cx="${65.6 + dx}" cy="${y - 2.2}" r="1.6" fill="#fff"/>` : ""}</g>`;
const happyEyes = (y = 50) => s(`M29 ${y}q7-9 14 0M57 ${y}q7-9 14 0`, 3.4);
const lidEyes = (y = 47, r = 6) => `<g class="masc-eyes">${f(`M${36 - r} ${y}a${r} ${r} 0 0 0 ${2 * r} 0z`)}${f(`M${64 - r} ${y}a${r} ${r} 0 0 0 ${2 * r} 0z`)}</g>${s(`M${35 - r} ${y}h${2 * r + 2}M${63 - r} ${y}h${2 * r + 2}`, 3)}`;
const tear = (x = 68, y = 55) => `<path class="masc-tear" d="M${x} ${y}q3 5 0 7q-3-2 0-7z" fill="#7fd0ff"/>`;
const sweat = `<path d="M80 30q4 7 0 10q-4-3 0-10z" fill="#7fd0ff"/>`;
const vein = `<g class="masc-vein" stroke="#b8001f" stroke-width="3.4" stroke-linecap="round" fill="none"><path d="M76 16q4 4 0 8M84 16q-4 4 0 8M76 16q4 4 8 0M76 24q4-4 8 0"/></g>`;
const stars = `<g class="masc-stars" fill="#ffd21f"><path d="M6 20l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M94 12l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/><path d="M92 46l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z"/></g>`;
const bigGrin = f("M34 60q16 0 32 0q-2 17-16 17t-16-17z") + tongue("M41 70q9 6 18 0q-3 7-9 7t-9-7z");
const midGrin = f("M38 61q12 0 24 0q-2 12-12 12t-12-12z") + tongue("M43 68q7 4 14 0q-2 5-7 5t-7-5z");
const angryBrows = s("M28 36l13 6M72 36l-13 6", 3.4);
const gritted = `<rect x="38" y="62" width="24" height="10" rx="4" fill="#fff" stroke="${INK}" stroke-width="2.6"/>${s("M46 62v10M54 62v10", 2)}`;

/* eyes "normali" di ciascuno, usate dove l'umore non ne chiede di speciali */
const baseEyes = {
  pepe:  (big = 0) => ovalEyes(4.6 + big * .5, 5.8 + big * .6),
  lola:  () => lidEyes(),
  mimmo: () => ovalEyes(3.6, 4.2, 48, true)
};

/* volti: {eyes, mouth, brows, extra, arms} */
function face(who, mood){
  const E = baseEyes[who];
  const F = {
    pepe: {
      ciao:   {eyes:E(1), mouth:f("M36 61q14 0 28 0q-2 13-14 13t-14-13z") + tongue("M42 69q8 5 16 0q-2 5-8 5t-8-5z"), brows:s("M29 36q6-4 12-1M59 35q6-3 12 1", 2.8)},
      evviva: {eyes:happyEyes(), mouth:bigGrin, arms:"up"},
      wow:    {eyes:ovalEyes(6, 7, 46), mouth:`<ellipse cx="50" cy="67" rx="7" ry="9" fill="${INK}"/>`, brows:s("M28 31q7-5 13-2M59 29q6-3 13 2", 2.8), arms:"wide"},
      uffa:   {eyes:ovalEyes(4.5, 5.5, 50, false), mouth:s("M38 70q12-9 24 0"), brows:s("M29 40l11 3M71 40l-11 3", 2.8), arms:"down"}
    },
    lola: {
      ciao:   {eyes:lidEyes(), mouth:s("M41 64q10 7 19-3"), brows:s("M58 36q7-5 13-1", 2.8)},
      evviva: {eyes:s("M29 50q7-9 14 0", 3.4) + s("M57 48q7 4 14 0", 3.4), mouth:f("M37 60q16-2 28-3q-3 16-15 16t-13-13z") + tongue("M44 69q8 4 15-1q-3 6-8 6t-7-5z"), brows:s("M57 37q7-4 14 0", 2.8), arms:"up"},
      wow:    {eyes:ovalEyes(4, 5, 47), mouth:`<ellipse cx="51" cy="67" rx="4.5" ry="5.5" fill="${INK}"/>`, brows:s("M29 33q6-4 12-1M58 33q6-4 12 0", 2.8), arms:"wide"},
      uffa:   {eyes:lidEyes(49, 5), mouth:s("M41 67q4.5-4 9 0t9 0", 3), arms:"down"}
    },
    mimmo: {
      ciao:   {eyes:`<g class="masc-eyes">${s("M30 47q6 5 12 0M58 47q6 5 12 0", 3.4)}</g>`, mouth:s("M44 62q6 5 12 0")},
      evviva: {eyes:happyEyes(49), mouth:f("M40 60q10 0 20 0q-1 11-10 11t-10-11z") + tongue("M44 66q6 4 12 0q-2 5-6 5t-6-5z"), arms:"up"},
      wow:    {eyes:ovalEyes(3.4, 4, 47), mouth:`<ellipse cx="50" cy="65" rx="3.5" ry="4" fill="${INK}"/>`, brows:s("M30 37q6-3 11 0M59 37q6-3 11 0", 2.6), extra:sweat, arms:"wide"},
      uffa:   {eyes:`<g class="masc-eyes">${s("M30 49h11M59 49h11", 3.4)}</g>`, mouth:s("M44 66q6-4 12 0"), arms:"down"}
    }
  }[who];
  if(F[mood]) return F[mood];
  const shift = who === "lola" ? -3 : who === "mimmo" ? 0 : 3; // titubanti guardano in direzioni diverse
  return {
    /* punteggi intermedi */
    triste:  {...F.uffa, extra:(F.uffa.extra || "") + tear(), brows:s("M29 39l11-3M71 39l-11-3", 2.8)},
    meh:     {eyes:who === "mimmo" ? `<g class="masc-eyes">${s("M30 48h11M59 48h11", 3.4)}</g>` : E(), mouth:s("M42 66h16"), arms:"rest"},
    ok:      {eyes:E(), mouth:s("M43 63q7 4 14 0"), arms:"rest"},
    bene:    {eyes:who === "mimmo" ? F.ciao.eyes : E(1), mouth:midGrin, arms:"rest"},
    festa:   {...F.evviva, extra:stars},
    /* situazioni */
    arrabbiata: {eyes:ovalEyes(4, 4.6, 50, false), mouth:gritted, brows:angryBrows, extra:vein, arms:"fists"},
    titubante:  {eyes:ovalEyes(3.8, 5, 48, true, shift), mouth:s("M41 67q4.5-4 9 0t9 0", 3), brows:s(who === "lola" ? "M29 35q6-4 12 0M59 40h11" : "M29 40h11M59 35q6-4 12 0", 2.8), extra:who === "pepe" ? sweat : "", arms:"rest"},
    attesa:     {eyes:ovalEyes(3.6, 4.6, 45, true, 2), mouth:`<ellipse cx="54" cy="66" rx="3" ry="3.5" fill="${INK}"/>`, brows:s("M30 36q6-3 11 0M59 36q6-3 11 0", 2.6), arms:"rest"}
  }[mood] || F.ciao;
}

/* punti 0-6 -> umore, e animazione per ogni umore */
const BY_PTS = ["triste", "meh", "ok", "ciao", "bene", "evviva", "festa"];
const ANIM = {triste:"slump", uffa:"slump", meh:"idle", ok:"idle", ciao:"idle", bene:"hop", evviva:"jump", festa:"party",
              wow:"pop", arrabbiata:"shake", titubante:"lean", attesa:"bob"};

const ARMS = {
  rest:  ["M13 60q-9 4-10 14", "M87 60q9 4 10 14"],
  up:    ["M14 46q-10-6-11-20", "M86 46q10-6 11-20"],
  wide:  ["M12 52q-9-2-13-10", "M88 52q9-2 13-10"],
  down:  ["M14 66q-5 7-5 16", "M86 66q5 7 5 16"],
  fists: ["M13 58q-8-2-9-10", "M87 58q8-2 9-10"]
};

function mascotSVG(who, mood = "ciao", o = {}){
  const c = CHARS[who] || CHARS.pepe;
  if(typeof mood === "number") mood = BY_PTS[Math.max(0, Math.min(6, Math.round(mood)))];
  const detail = o.detail || 3, idx = o.idx || 0, F = face(who in CHARS ? who : "pepe", mood);
  let fc;
  if(detail === 1){
    fc = who === "mimmo" ? `<g class="masc-eyes">${s("M29 47q7 6 14 0M57 47q7 6 14 0", 5)}</g>`
       : who === "lola" ? `<g class="masc-eyes">${f("M28 46a8 8 0 0 0 16 0z")}${f("M56 46a8 8 0 0 0 16 0z")}</g>`
       : `<g class="masc-eyes"><ellipse cx="36" cy="47" rx="7" ry="9" fill="${INK}"/><ellipse cx="64" cy="47" rx="7" ry="9" fill="${INK}"/></g>`;
  } else {
    fc = `<ellipse cx="24" cy="61" rx="7" ry="4" fill="${c.blush}" opacity="${mood === "arrabbiata" ? .7 : c.bo}"/><ellipse cx="76" cy="61" rx="7" ry="4" fill="${c.blush}" opacity="${mood === "arrabbiata" ? .7 : c.bo}"/>`
       + F.eyes + F.mouth + (F.brows || "") + (F.extra || "");
  }
  const a = ARMS[F.arms || "rest"], wave = F.arms === "up" ? " masc-wave" : "";
  const arms = detail === 3 ? `<g fill="none" stroke="${c.col}" stroke-width="6.5" stroke-linecap="round"><path class="masc-arm l${wave}" d="${a[0]}"/><path class="masc-arm r${wave}" d="${a[1]}"/>${F.arms === "fists" ? `<circle cx="4" cy="48" r="5" fill="${c.col}" stroke="none"/><circle cx="96" cy="48" r="5" fill="${c.col}" stroke="none"/>` : ""}</g>` : "";
  const feet = detail === 3 ? `<ellipse cx="37" cy="92" rx="9" ry="5" fill="${c.feet}"/><ellipse cx="63" cy="92" rx="9" ry="5" fill="${c.feet}"/>` : "";
  const deco = detail >= 2;
  const anim = o.anim === false ? "" : ` masc-a-${ANIM[mood] === "idle" ? c.idle : (ANIM[mood] || c.idle)}`;
  return `<svg class="masc masc-${who} masc-s${idx % 3}${anim}" viewBox="0 0 100 100" role="img" aria-label="${c.name}">`
    + (deco ? `<ellipse class="masc-shadow" cx="50" cy="98" rx="26" ry="3.5" fill="rgba(5,0,30,.4)"/>` : "")
    + `<g class="masc-body">${arms}${feet}<circle cx="50" cy="52" r="40" fill="${c.col}"/>`
    + (deco ? `<circle cx="50" cy="52" r="40" fill="url(#mascShade)"/><path d="M23 38q4-14 18-20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>` : "")
    + `<g class="masc-face">${fc}</g></g></svg>`;
}
const mascotTrio = (mood, o = {}) => `<div class="masc-trio">${ORDER.map((w, i) => mascotSVG(w, mood, {...o, idx:i})).join("")}</div>`;
const mascotDots = (px = 11) => `<span class="masc-dots" aria-hidden="true">${ORDER.map(w => `<i style="width:${px}px;height:${px}px;background:${CHARS[w].col}"></i>`).join("")}</span>`;

/* CSS + sfumatura, inseriti una volta sola */
function inject(){
  if(document.getElementById("masc-css")) return;
  const st = document.createElement("style"); st.id = "masc-css";
  st.textContent = `
.masc{display:block;width:100%;height:auto;overflow:visible}
.masc-trio{display:flex;justify-content:center;align-items:flex-end;gap:6%}
.masc-trio .masc{width:30%}
.masc-dots{display:inline-flex;gap:.45em}.masc-dots i{display:block;border-radius:50%}
.masc .masc-body{transform-origin:50% 92%;transform-box:view-box}
.masc .masc-eyes{transform-box:fill-box;transform-origin:center;animation:masc-blink 4s infinite}
.masc-arm{transform-box:view-box}.masc-arm.l{transform-origin:14px 50px}.masc-arm.r{transform-origin:86px 50px}
.masc-wave{animation:masc-wave .35s ease-in-out infinite alternate}.masc-wave.r{animation-delay:-.17s}
.masc-stars{animation:masc-twinkle .9s ease-in-out infinite alternate}
.masc-tear{animation:masc-tear 1.6s ease-in infinite}
.masc-vein{transform-box:fill-box;transform-origin:center;animation:masc-pulse .5s ease-in-out infinite alternate}
.masc-a-hop .masc-body{animation:masc-hop 1.4s ease-in-out infinite}
.masc-a-sway .masc-body{animation:masc-sway 2.6s ease-in-out infinite}
.masc-a-bob .masc-body{animation:masc-bob 2s ease-in-out infinite}
.masc-a-slump .masc-body{animation:masc-slump 2.4s ease-in-out infinite}
.masc-a-jump .masc-body{animation:masc-jump .8s cubic-bezier(.3,0,.4,1) infinite}
.masc-a-party .masc-body{animation:masc-party 1.4s cubic-bezier(.3,0,.4,1) infinite}
.masc-a-pop .masc-body{animation:masc-pop .5s cubic-bezier(.3,1.6,.5,1) both}
.masc-a-shake .masc-body{animation:masc-shake .45s ease-in-out infinite}
.masc-a-lean .masc-body{animation:masc-lean 2.2s ease-in-out infinite}
.masc-s1 .masc-eyes,.masc-s1 .masc-body{animation-delay:-.4s}
.masc-s2 .masc-eyes,.masc-s2 .masc-body{animation-delay:-.9s}
.masc-a-lean.masc-s1 .masc-body{animation-delay:-.7s}.masc-a-lean.masc-s2 .masc-body{animation-delay:-1.5s}
@keyframes masc-blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
@keyframes masc-wave{from{transform:rotate(-8deg)}to{transform:rotate(8deg)}}
@keyframes masc-twinkle{from{opacity:.4;transform:scale(.9)}to{opacity:1;transform:scale(1.05)}}
@keyframes masc-tear{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(14px);opacity:0}}
@keyframes masc-pulse{from{transform:scale(.85)}to{transform:scale(1.1)}}
@keyframes masc-hop{0%,100%{transform:translateY(0) scale(1,1)}10%{transform:scale(1.06,.92)}35%{transform:translateY(-12px) scale(.96,1.05)}60%{transform:translateY(0) scale(1.04,.95)}75%{transform:none}}
@keyframes masc-sway{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
@keyframes masc-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes masc-slump{0%,100%{transform:scale(1.03,.95)}50%{transform:scale(1.05,.92) translateY(2px)}}
@keyframes masc-jump{0%,100%{transform:translateY(0) scale(1.08,.9)}40%{transform:translateY(-22px) scale(.94,1.07)}70%{transform:translateY(0) scale(1.05,.94)}}
@keyframes masc-party{0%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-20px) rotate(-10deg)}50%{transform:translateY(0) rotate(0)}75%{transform:translateY(-20px) rotate(10deg)}}
@keyframes masc-pop{from{transform:scale(.6)}to{transform:none}}
@keyframes masc-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px) rotate(-2deg)}75%{transform:translateX(3px) rotate(2deg)}}
@keyframes masc-lean{0%,100%{transform:rotate(0) translateX(0)}30%{transform:rotate(-7deg) translateX(-3px)}60%{transform:rotate(5deg) translateX(2px)}}
@media (prefers-reduced-motion:reduce){.masc *{animation:none!important}}`;
  document.head.appendChild(st);
  const defs = document.createElement("div");
  defs.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="mascShade" cx="35%" cy="30%" r="80%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1060" stop-opacity=".25"/></radialGradient></defs></svg>`;
  document.body ? document.body.appendChild(defs.firstChild) : document.addEventListener("DOMContentLoaded", () => document.body.appendChild(defs.firstChild));
}
inject();
window.MASCOTTE = CHARS;
window.mascotSVG = mascotSVG;
window.mascotTrio = mascotTrio;
window.mascotDots = mascotDots;
})();
