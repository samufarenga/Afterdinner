/* Tutto in uno schermo (23/12): quando una schermata è più alta dello spazio che c'è, quello che sta sotto la barra in alto
   si rimpicciolisce in proporzione, quanto basta. Se ci sta già, non cambia nulla.
   Uso, alla fine di render(): ADUnoSchermo.adatta(attivo, primo). «primo» (facoltativo) prova prima una versione più compatta.
   Solo per schermate senza campi da scrivere e senza QR (il QR non si rimpicciolisce mai). */
(function(){
  const MIN = .7, st = document.createElement("style");
  st.textContent = ".screen.ridotta > :not(.top){zoom:var(--ridotta,1)}";
  document.head.appendChild(st);
  let on = false, primo = null;
  const oltre = () => document.documentElement.scrollHeight - innerHeight;
  function misura(){
    const s = document.querySelector("#app .screen"); if(!s) return;
    s.classList.remove("ridotta"); if(primo) primo(false);
    if(!on || oltre() <= 0) return;
    if(primo){ primo(true); if(oltre() <= 0) return; }
    let z = 1; s.classList.add("ridotta");
    for(let k = 0, o; k < 8 && z > MIN && (o = oltre()) > 0; k++){
      const alto = [...s.children].reduce((a, e) => a + (e.classList.contains("top") || getComputedStyle(e).position === "fixed" ? 0 : e.getBoundingClientRect().height), 0) || innerHeight;
      z = Math.max(MIN, z * (1 - Math.max(o, 2) / alto)); s.style.setProperty("--ridotta", z.toFixed(3));
    }
  }
  window.ADUnoSchermo = {adatta(attivo, f){ on = !!attivo; primo = f || null; misura(); }, misura}; // misura(): da richiamare se il testo cambia senza ridisegnare
  addEventListener("resize", misura);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(misura);
})();
