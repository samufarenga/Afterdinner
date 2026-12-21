/* Apertura di AfterDinner per chi entra da QR o link: uguale in tutti i giochi e identica a quella della home (22/12, richiesta di Samu).
   Prima nasce lo sfondo (luce, faro, sfere), poi si disegna il logo, che alla fine sale al suo posto nella schermata d'ingresso.
   Le stesse regole stanno in index.html (#splash, splashRun, splashExit): se si cambia una cosa lì, cambiarla anche qui.
   Il gioco chiama adSplash() dopo aver disegnato la schermata d'ingresso. */
(function(){
  const css = `#adsplash{position:fixed;inset:0;z-index:200;overflow:hidden;display:grid;place-items:center;cursor:pointer;animation:adSplashOut .67s ease-in 7.2s forwards}
#adsplash{--paper:#fff6e6;--mango:#ffa41b;--pink:#ff3d72;--mint:#14d494;--display:"Fredoka",system-ui,sans-serif;--luce:radial-gradient(75% 52% at 8% -8%,rgba(143,99,255,0.1200) 0%,rgba(143,99,255,0.1163) 8%,rgba(143,99,255,0.1057) 17%,rgba(143,99,255,0.0903) 25%,rgba(143,99,255,0.0723) 33%,rgba(143,99,255,0.0542) 42%,rgba(143,99,255,0.0380) 50%,rgba(143,99,255,0.0249) 58%,rgba(143,99,255,0.0151) 67%,rgba(143,99,255,0.0083) 75%,rgba(143,99,255,0.0040) 83%,rgba(143,99,255,0.0014) 92%,rgba(143,99,255,0.0000) 100%),
  radial-gradient(75% 52% at 92% -8%,rgba(143,99,255,0.1200) 0%,rgba(143,99,255,0.1163) 8%,rgba(143,99,255,0.1057) 17%,rgba(143,99,255,0.0903) 25%,rgba(143,99,255,0.0723) 33%,rgba(143,99,255,0.0542) 42%,rgba(143,99,255,0.0380) 50%,rgba(143,99,255,0.0249) 58%,rgba(143,99,255,0.0151) 67%,rgba(143,99,255,0.0083) 75%,rgba(143,99,255,0.0040) 83%,rgba(143,99,255,0.0014) 92%,rgba(143,99,255,0.0000) 100%),
  radial-gradient(100% 36% at 50% 108%,rgba(255,61,114,0.2400) 0%,rgba(255,61,114,0.2325) 8%,rgba(255,61,114,0.2115) 17%,rgba(255,61,114,0.1805) 25%,rgba(255,61,114,0.1445) 33%,rgba(255,61,114,0.1084) 42%,rgba(255,61,114,0.0761) 50%,rgba(255,61,114,0.0498) 58%,rgba(255,61,114,0.0301) 67%,rgba(255,61,114,0.0166) 75%,rgba(255,61,114,0.0080) 83%,rgba(255,61,114,0.0028) 92%,rgba(255,61,114,0.0000) 100%),
  radial-gradient(150% 95% at 50% -10%,#23266c 0%,#22256a 8%,#202363 17%,#1c1f5a 25%,#181b4e 33%,#141642 42%,#101237 50%,#0d0f2e 58%,#0a0c27 67%,#090a21 75%,#07081e 83%,#06081b 92%,#06071a 100%);
  --faro:radial-gradient(48% 78% at 50% -12%,rgba(255,240,205,0.1050) 0%,rgba(255,240,205,0.1017) 8%,rgba(255,240,205,0.0925) 17%,rgba(255,240,205,0.0790) 25%,rgba(255,240,205,0.0632) 33%,rgba(255,240,205,0.0474) 42%,rgba(255,240,205,0.0333) 50%,rgba(255,240,205,0.0218) 58%,rgba(255,240,205,0.0132) 67%,rgba(255,240,205,0.0073) 75%,rgba(255,240,205,0.0035) 83%,rgba(255,240,205,0.0012) 92%,rgba(255,240,205,0.0000) 100%),radial-gradient(100% 92% at 50% -14%,rgba(255,240,205,0.0600) 0%,rgba(255,240,205,0.0581) 8%,rgba(255,240,205,0.0529) 17%,rgba(255,240,205,0.0451) 25%,rgba(255,240,205,0.0361) 33%,rgba(255,240,205,0.0271) 42%,rgba(255,240,205,0.0190) 50%,rgba(255,240,205,0.0124) 58%,rgba(255,240,205,0.0075) 67%,rgba(255,240,205,0.0042) 75%,rgba(255,240,205,0.0020) 83%,rgba(255,240,205,0.0007) 92%,rgba(255,240,205,0.0000) 100%)}
#adsplash .adsfondo{position:absolute;inset:0;z-index:-1;overflow:hidden;background:#06071a}
html.adsplashing .ing-logo{visibility:hidden}
#adsplash .adballs.giu{inset:0;height:auto}
#adsplash .adsfondo::before,#adsplash .adsfondo::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none}
#adsplash .adsfondo::before{background:var(--luce);animation:adLuceSu 1.2s cubic-bezier(.4,0,.3,1) 0s backwards}
#adsplash .adsfondo::after{background:var(--faro);transform-origin:50% 0;animation:adFaroSu 1.2s cubic-bezier(.3,0,.2,1) .2s backwards}
#adsplash .adballs{position:absolute;left:0;right:0;top:env(safe-area-inset-top,0px);height:262px;z-index:-1;overflow:hidden;pointer-events:none;animation:adLuceSu 1s ease-out .4s backwards}
@keyframes adLuceSu{from{opacity:0}}
@keyframes adFaroSu{from{opacity:0}}
@media (prefers-reduced-motion:reduce){#adsplash .adsfondo::before,#adsplash .adsfondo::after{animation:none}}
#adsplash .wrap{display:flex;flex-direction:column;align-items:center;gap:22px}
#adsplash .addots{display:flex;gap:14px}
#adsplash .addots i{width:26px;height:26px;border-radius:50%;display:block;transform:translateY(-60px) scale(0);animation:adDrop .89s cubic-bezier(.3,1.6,.5,1) forwards, adHop .74s ease-in-out 3.54s 1}
#adsplash .addots i:nth-child(1){background:var(--mango);animation-delay:1.4s,3.54s}
#adsplash .addots i:nth-child(2){background:var(--pink);animation-delay:1.62s,3.69s}
#adsplash .addots i:nth-child(3){background:var(--mint);animation-delay:1.84s,3.84s}
#adsplash .name{font:700 clamp(2.4rem,12vw,3.4rem)/1 var(--display);margin:.105em 0;color:var(--paper);display:flex;letter-spacing:.01em}
#adsplash .name span{display:inline-block;opacity:0;transform:translateY(14px);animation:adLetter .52s ease-out forwards}
#adsplash .name span.d{color:var(--mango)}
#adsplash .sign{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 34px);display:flex;flex-direction:column;justify-content:center;align-items:center;gap:6px;opacity:0;animation:adSignIn .89s ease-out 3.03s forwards}
#adsplash .sign small{font:500 .6rem var(--display);letter-spacing:.22em;text-transform:uppercase;color:rgba(255,246,230,.5);padding-left:.22em}
#adsplash .sign b{font:600 .95rem var(--display);letter-spacing:.08em;color:var(--paper);position:relative;padding-bottom:6px}
#adsplash .sign b::after{content:"";position:absolute;left:50%;bottom:0;height:2px;width:0;transform:translateX(-50%);border-radius:2px;background:linear-gradient(90deg,var(--mango),var(--pink),var(--mint));animation:adSignLine .9s ease-out 3.2s forwards}
@keyframes adSignIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes adSignLine{to{width:100%}}
@keyframes adDrop{to{transform:none}}
@keyframes adHop{50%{transform:translateY(-14px)}}
@keyframes adLetter{to{opacity:1;transform:none}}
@keyframes adSplashOut{to{opacity:0;visibility:hidden}}
@media (prefers-reduced-motion:reduce){#adsplash{animation:adSplashOut .3s ease-in 1s forwards!important}#adsplash .wrap *,#adsplash .sign{opacity:1!important;transform:none!important}}
#adsplash .adballs i{position:absolute;left:var(--x);top:var(--y);width:var(--d);height:var(--d);margin:calc(var(--d)/-2) 0 0 calc(var(--d)/-2);border-radius:50%;background:radial-gradient(closest-side,var(--b) 78%,transparent);opacity:var(--o);animation:adBallx calc(var(--t)*1.15) cubic-bezier(.45,.05,.55,.95) var(--w) infinite alternate,adBally calc(var(--t)*.85) cubic-bezier(.45,.05,.55,.95) var(--w) infinite alternate;will-change:transform,translate}
@keyframes adBallx{from{transform:translateX(calc(var(--mx)*-1))}to{transform:translateX(var(--mx))}}
@keyframes adBally{from{translate:0 calc(var(--my)*-1)}to{translate:0 var(--my)}}`;
  const html = `<div class="adsfondo"><div class="adballs" aria-hidden="true"><i style="--x:4%;--y:172px;--d:62px;--b:var(--mango);--o:0.23;--t:9s;--w:-0.0s;--mx:13px;--my:-19px"></i><i style="--x:93%;--y:126px;--d:36px;--b:var(--pink);--o:0.23;--t:7s;--w:-1.7s;--mx:-12px;--my:17px"></i><i style="--x:22%;--y:34px;--d:20px;--b:var(--mint);--o:0.22;--t:8s;--w:-3.4s;--mx:10px;--my:13px"></i><i style="--x:99%;--y:212px;--d:46px;--b:var(--mint);--o:0.16;--t:11s;--w:-5.1s;--mx:-13px;--my:-18px"></i><i style="--x:73%;--y:30px;--d:15px;--b:var(--mango);--o:0.22;--t:6.5s;--w:-6.8s;--mx:9px;--my:-11px"></i><i style="--x:3.5%;--y:66px;--d:26px;--b:var(--pink);--o:0.19;--t:10s;--w:-8.5s;--mx:10px;--my:15px"></i><i style="--x:17%;--y:212px;--d:14px;--b:var(--mint);--o:0.20;--t:7.5s;--w:-10.2s;--mx:-9px;--my:-11px"></i><i style="--x:87%;--y:212px;--d:12px;--b:var(--pink);--o:0.20;--t:8.5s;--w:-11.9s;--mx:9px;--my:10px"></i></div><div class="adballs giu" aria-hidden="true"><i style="--x:12%;--y:63%;--d:30px;--b:var(--mint);--o:0.14;--t:9s;--w:-2.6s;--mx:11px;--my:-15px"></i><i style="--x:90%;--y:71%;--d:50px;--b:var(--mango);--o:0.15;--t:11s;--w:-6.1s;--mx:-10px;--my:14px"></i><i style="--x:70%;--y:60%;--d:13px;--b:var(--pink);--o:0.17;--t:7.5s;--w:-4.2s;--mx:8px;--my:12px"></i><i style="--x:27%;--y:80%;--d:16px;--b:var(--mango);--o:0.15;--t:8.5s;--w:-7.7s;--mx:-9px;--my:-12px"></i><i style="--x:4%;--y:90%;--d:42px;--b:var(--pink);--o:0.13;--t:10s;--w:-1.3s;--mx:9px;--my:-14px"></i><i style="--x:78%;--y:87%;--d:11px;--b:var(--mint);--o:0.17;--t:7s;--w:-9.4s;--mx:-8px;--my:10px"></i></div><div class="sign"><b>Farenga Games</b><small>production</small></div></div><div class="wrap"><div class="addots"><i></i><i></i><i></i></div><div class="name"></div></div>`;
  const box = e => e.getBoundingClientRect(), calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

  function exit(sp, done){
    const logo = document.querySelector(".ing-logo"), txt = logo && logo.querySelector(".ldots ~ span"), to = txt ? box(txt) : null;
    if(!to || !to.width || to.bottom <= 0 || calm()){ sp.animate({opacity:[1,0]}, {duration:350, fill:"forwards"}).finished.then(done, () => {}); return; }
    const nm = sp.querySelector(".name"), ds = sp.querySelector(".addots"), T = {duration:1000, easing:"cubic-bezier(.6,0,.15,1)", fill:"forwards"};
    const mv = (el, a, b) => el.animate({transform:`translate(${b.x + b.width/2 - a.x - a.width/2}px,${b.y + b.height/2 - a.y - a.height/2}px) scale(${b.width / a.width})`}, T);
    mv(nm, box(nm), to);
    /* le lettere prendono il colore che il logo ha in quel gioco (es. scuro su Senza dire) */
    const ld = txt.querySelector(".ld") || txt;
    [...nm.children].forEach((s, i) => s.animate({color:getComputedStyle(i === 5 ? ld : txt).color}, {delay:500, duration:500, easing:"ease-in", fill:"forwards"}));
    const d = box(ds), els = [...ds.children], out = [...logo.querySelectorAll(".ldots i")].map(box), w = els[0].offsetWidth, step = (d.width - w) / 2;
    els.forEach((e, i) => out[i] && out[i].width && mv(e, {x:d.x + i*step, y:d.y, width:w, height:w}, out[i]));
    sp.querySelectorAll(".sign,.adballs.giu").forEach(e => e.animate({opacity:0}, {duration:530, easing:"ease-out", fill:"forwards"}));
    sp.querySelector(".adsfondo").animate({opacity:[1,0]}, {delay:590, duration:620, easing:"ease-in-out", fill:"forwards"});
    /* arrivato: compare il logo vero e quello in volo sfuma */
    sp.querySelector(".wrap").animate({opacity:[1,0]}, {delay:1000, duration:210, fill:"forwards"}).finished.then(done, () => {});
    setTimeout(() => document.documentElement.classList.remove("adsplashing"), 1000);
  }

  window.adSplash = function(){
    try{ if(sessionStorage.getItem("ad.splash." + location.pathname)) return; sessionStorage.setItem("ad.splash." + location.pathname, "1"); }catch(_){}
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    const sp = document.createElement("div"); sp.id = "adsplash"; sp.setAttribute("role", "img"); sp.setAttribute("aria-label", "AfterDinner"); sp.innerHTML = html;
    sp.querySelector(".name").innerHTML = [..."AfterDinner"].map((ch, i) => `<span class="${i === 5 ? "d" : ""}" style="animation-delay:${(2.29 + i * .09).toFixed(2)}s">${ch}</span>`).join("");
    const kill = () => { sp.remove(); document.documentElement.classList.remove("adsplashing"); };
    document.documentElement.classList.add("adsplashing"); document.body.appendChild(sp);
    sp.addEventListener("click", kill);
    setTimeout(() => sp.isConnected && exit(sp, kill), calm() ? 1000 : 4210);
    setTimeout(() => sp.isConnected && kill(), 7200); // sicurezza
  };
})();
