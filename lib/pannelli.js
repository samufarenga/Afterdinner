/* Fondo dello schermo su iPhone, uguale per tutte le pagine (22/12).
   Difetto di iOS (WebKit 313800): nell'app sulla Home la pagina è più corta dello schermo di quanto è alta la barra di stato (iPhone 16 Pro: 812 su 874).
   «position:fixed;bottom:0» si ferma lì; quello che sporge si vede ancora, ma viene tagliato di netto se html ha overflow:hidden.
   Perciò: pagine, pannelli e tasti stanno sempre nella parte sicura (inset:0), i colori proseguono sotto, e sotto resta comunque il colore del pannello.
   --corto  = quanto manca al fondo (0 su tutti gli altri telefoni); <html> prende la classe «corta»
   --alto   = altezza sicura della pagina, da usare al posto di 100dvh
   --fondo  = spazio da lasciare in basso per la barra home, da usare al posto di env(safe-area-inset-bottom)
   --pan    = colore del pannello, da definire in ogni pagina (--panw: larghezza massima)
   Nei giochi nuovi: <script src="lib/pannelli.js"> alla fine di <head>, --pan, e pannelli .sheetbg > .sheet con --fondo. */
(function(){
  const st = document.createElement("style");
  st.textContent = `
:root{--alto:100vh;--corto:0px;--fondo:env(safe-area-inset-bottom,0px)}
@supports (height:100dvh){:root{--alto:100dvh}}
html.corta{--fondo:max(0px,calc(env(safe-area-inset-bottom,0px) - var(--corto)))}
.modal::after,.sheetbg::after{content:"";position:absolute;left:50%;top:calc(100% - 1px);width:100%;max-width:var(--panw,520px);height:140px;transform:translateX(-50%);background:var(--pan);pointer-events:none}
.modal::before,.sheetbg::before{content:"";position:absolute;left:0;right:0;top:100%;height:140px;background:inherit;pointer-events:none}
.fs-dim{box-shadow:0 140px 0 rgba(8,10,30,.78)}
html.corta:has(.sheetbg){background:var(--pan)}`;
  document.head.appendChild(st);
  if(navigator.standalone !== true) return;
  const R = document.documentElement, s = document.createElement("div");
  s.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px)";
  R.appendChild(s);
  function misura(){
    const dritto = innerHeight > innerWidth, d = dritto && s.offsetHeight > 0 ? Math.max(screen.height, screen.width) - innerHeight : 0;
    if(d > 120) return; // tastiera aperta: resta la misura di prima
    R.style.setProperty("--corto", (d > 0 ? d : 0) + "px"); R.classList.toggle("corta", d > 0);
    if(d > 0) R.style.setProperty("--alto", innerHeight + "px"); else R.style.removeProperty("--alto");
  }
  misura(); addEventListener("resize", misura); addEventListener("load", misura); addEventListener("pageshow", misura);
  addEventListener("orientationchange", () => setTimeout(misura, 200)); document.addEventListener("visibilitychange", misura);
})();
