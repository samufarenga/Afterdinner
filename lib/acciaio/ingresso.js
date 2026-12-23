/* GP DI·VANO: stile «Acciaio» delle schermate prima della sala (Samu, 23/12): «Hai una smart TV», «Entra in una partita» aperta da GP DI·VANO (index.html + lib/entra.js),
   codice della TV, nome e foto, avvisi in verticale (volante.html). Vale solo dentro .gpa e con la classe acc su html: gli altri giochi non cambiano.
   Solo immagini già usate in sala, ferme: niente sfocature né animazioni. */
(function(){
  const N = ["targa", "targa-ambra", "cornice", "cornice-scelta", "anello"];
  const css = `
@font-face{font-family:"Oxanium";font-weight:400 700;font-display:swap;src:url(lib/acciaio/oxanium-700.woff2?v=1) format("woff2")}
@font-face{font-family:"Oxanium";font-weight:800;font-display:swap;src:url(lib/acciaio/oxanium-800.woff2?v=1) format("woff2")}
.gpa{--foglio:linear-gradient(rgba(28,30,42,.5),rgba(28,30,42,.5)),var(--a-righe) 0 0/256px 64px,linear-gradient(180deg,#4a4e60,#2d303e 46%,#1f212d);--filo:inset 0 0 0 1.5px rgba(214,224,245,.45),inset 0 2px 0 rgba(255,255,255,.35),0 14px 30px -10px rgba(3,4,18,.75)}
.acc .gpa{--display:"Oxanium","Fredoka",system-ui,sans-serif;font-family:var(--display)}
.acc .gpa .logo{--display:"Fredoka",system-ui,sans-serif}
.acc .gpa p,.acc .gpa li{font-family:var(--display);font-weight:600;color:#e3e6f1}
.acc .gpa h1,.acc .gpa h2{font-family:var(--display);font-weight:800;color:#e9ecf4}
.acc .gpa h1,.acc .gpa.screen h2{--riga:1.1em;background:linear-gradient(180deg,#fff 18%,#c9cfdd 48%,#8f97ab 56%,#e4e8f1 84%) 0 0/100% var(--riga);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.acc .gpa h1.ing-name{--riga:.94em}
.acc .gpa .btn{border:0 solid transparent;border-image:var(--a-targa-ambra) 72 fill/24px/6px 8px 10px 8px stretch;background:none!important;box-shadow:none;color:#17120a;font-family:var(--display);font-weight:700;text-shadow:0 1px 0 rgba(255,255,255,.4)}
.acc .gpa .btn.g,.acc .gpa .btn.ghost{border-image-source:var(--a-targa);color:#fff;text-shadow:0 2px 2px rgba(0,0,0,.7)}
.acc .gpa .ing-card,.acc .gpa .foglio{background:var(--foglio);box-shadow:var(--filo)}
.acc .gpa .ing-lbl{color:#ffc04a;opacity:1}.acc .gpa .ing-room{opacity:1;color:#e3e6f1}.acc .gpa .ing-note,.acc .gpa .ing-tag,.acc .gpa .ing-ey{opacity:1}.acc .gpa .ing-ey{color:#ffc04a}
.acc .gpa .field{font:700 1.1rem var(--display);border-radius:12px;background:linear-gradient(180deg,#0c0d15,#191b27);box-shadow:inset 0 3px 7px rgba(0,0,0,.7),0 0 0 1.5px rgba(214,224,245,.4),0 2.5px 0 rgba(255,255,255,.16);color:#fff}
.acc .gpa .field::placeholder{color:#a9afc2}
.acc .gpa .fbtn:not(.has){border:0;background:var(--a-anello) 50% 60%/125% 125% no-repeat;box-shadow:0 4px 8px rgba(3,4,18,.5);opacity:1}
.gpa .ing-em .ruo{width:100%;height:100%;display:block;object-fit:contain}
@media (min-height:760px){.gpa .ing-em{width:clamp(120px,17vh,170px)}}
/* nome e foto: titolo su due righe larghe uguali, quanto la targa sotto (le misure dei caratteri sono i rapporti misurati di Oxanium) */
.nomi{--lar:calc(min(100vmin,480px) - 36px)}
.nomi .ing-hero{justify-content:space-evenly;gap:4px;padding:clamp(4px,1.2vh,14px) 0}
.nomi .ing-em{width:clamp(92px,23vh,230px);margin:0;flex:0 1 auto}
.gpa h1.tit{width:100%;font-size:1rem!important;letter-spacing:0!important;padding:0;line-height:1!important;background:none!important}
.tit>span{display:block;width:max-content;margin:0 auto;padding:0 0 0 .02em;white-space:nowrap;letter-spacing:.02em;font-size:calc(var(--lar)*.13);line-height:.92}
.tit>.gp{font-size:calc(var(--lar)*.2);line-height:.9;margin-top:.06em}
.acc .tit>span{font-size:calc(var(--lar)*var(--r,.137));background:linear-gradient(180deg,#fff 18%,#c9cfdd 48%,#8f97ab 56%,#e4e8f1 84%);-webkit-background-clip:text;background-clip:text}
.acc .tit>.gp{--r:.233}.acc .tit>.gp i{margin:0 .062em 0 calc(.098em - var(--gs))}
.nomi .ing-tag,.nomi .ing-note{text-wrap:balance;text-align:center}
@media (min-height:1000px){.nomi .ing-hero{justify-content:center;gap:24px}.nomi .ing-em{width:min(36vh,400px)}}
.nomi .ing-note{font-size:.74rem}.nomi .fbtn{width:54px;height:54px}.nomi .field{min-height:54px}
.foglio{width:100%;margin-top:clamp(12px,2.4vh,24px);padding:18px 16px;border-radius:22px}
/* le quattro caselle del codice: il campo vero sta sopra, trasparente; le lettere si vedono nelle caselle */
.cas{position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,72px));gap:14px;justify-content:center;width:100%}
.cas>i{height:clamp(58px,10vh,76px);display:grid;place-items:center;font:800 2.2rem/1 var(--display);color:#fff;border-radius:12px;background:linear-gradient(180deg,#0a0b12,#1b1d29);box-shadow:inset 0 3px 8px rgba(0,0,0,.7)}
.acc .cas>i{border:0 solid transparent;border-image:var(--a-cornice) 72/24px/9px 10px 11px 10px stretch}
.acc .cas>i.qui{border-image-source:var(--a-cornice-scelta)}
.gpa .cas>input,.gpa .cas>input:focus{position:absolute;inset:0;z-index:1;width:100%;height:100%;min-height:0;margin:0;padding:0;border:0;outline:0;background:none!important;box-shadow:none!important;color:transparent;-webkit-text-fill-color:transparent;caret-color:transparent;letter-spacing:0;text-indent:0;font-size:2rem}
.gpa .cas>input::placeholder{color:transparent;-webkit-text-fill-color:transparent}
@media (max-width:360px){.acc .gpa .ing-ey{letter-spacing:.05em}}
/* pannelli della home */
.gpa h2 .gp{display:inline-block}
.acc .gpa .tvurl{background:linear-gradient(180deg,#0c0d15,#191b27);box-shadow:inset 0 3px 7px rgba(0,0,0,.7),0 0 0 1.5px rgba(214,224,245,.4);color:#ffc04a}
.acc .modal.gpa .sheet{background:var(--foglio);border-top:2px solid #aab1c4;box-shadow:inset 0 2px 0 rgba(255,255,255,.3),0 -14px 40px rgba(3,4,18,.6)}
.acc .modal.gpa .xclose,.acc .modal.gpa .tvpassi li::before{background:var(--a-anello) 50% 60%/125% 125% no-repeat;font-family:var(--display);color:#fff}
.acc .modal.gpa .cam::after{border-color:#ffc04a}.acc .modal.gpa .cam{box-shadow:0 0 0 2px #aab1c4}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const agg = i => { const c = i.parentNode, v = i.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4), f = document.activeElement === i; if(i.value !== v) i.value = v; // solo lettere: un numero battuto per sbaglio non occupa una casella
    c.querySelectorAll("i").forEach((x, k) => { x.textContent = v[k] || ""; x.className = f && k === Math.min(v.length, 3) ? "qui" : ""; }); };
  ["input", "focusin", "focusout"].forEach(n => document.addEventListener(n, e => { const i = e.target; if(i.matches && i.matches(".cas>input")) n === "focusout" ? setTimeout(() => i.isConnected && agg(i)) : agg(i); }));
  let via = null;
  window.GPA = {
    /* mette il campo del codice dentro le quattro caselle */
    caselle(i){ const c = document.createElement("span"); c.className = "cas"; i.replaceWith(c); c.appendChild(i); for(let k = 0; k < 4; k++){ const x = document.createElement("i"); x.setAttribute("aria-hidden", "true"); c.appendChild(x); } agg(i); },
    /* solo per la home: volante.html carica già da sé le stesse immagini. Si accendono tutte insieme; senza, resta lo stile normale */
    accendi(){
      const h = document.documentElement, U = [...N.map(n => [n, `lib/acciaio/${n}.webp?v=2`]), ["righe", "lib/comandi/righe.webp?v=2"]];
      return via || (via = Promise.all([...U.map(([, u]) => { const i = new Image(); i.src = u; return i.decode(); }), document.fonts.load('700 20px "Oxanium"'), document.fonts.load('800 20px "Oxanium"')])
        .then(() => { U.forEach(([n, u]) => h.style.setProperty("--a-" + n, `url(${u})`)); h.classList.add("acc"); }).catch(() => { via = null; }));
    }
  };
})();
