/* GP DI·VANO: canzoni e basi rap in tutte le schermate, tranne semaforo, gara e griglia. Quando suonare lo decide musica() in tv.html.
   Una canzone e una base rap a turno. Un solo lettore che legge il file mentre suona: niente brani interi in memoria.
   Prima della gara sfuma e stacca il file, così in pista non c'è né lettura né rete. Se i file non arrivano, ATTESA.ok diventa false e torna la base di sempre.
   Autori e licenze: crediti.html. Un brano nuovo va aggiunto anche lì. */
(function(){
  var C = [["c1", "Give Me Your Love", "David Ryan"], ["c4", "Guts and Bourbon", "Kevin MacLeod"], ["c2", "I'm Gonna' Work", "HoliznaCC0"], ["c3", "Second Fiddle To A Steel Guitar", "The Sensational Country Blues Wonders!"], ["c6", "Small Town", "Mr Smith"], ["c7", "Don't Say A Word", "Neil Fernandes"], ["c8", "You Can't Shrug Your Way To Valhalla", "Lemon Knife"], ["c9", "I Can Hear The Music Play", "The Sensational Country Blues Wonders!"], ["c10", "Americana", "Mr Smith"]],
      R = [["r1", "Funky Delirious", "Ketsa.uk"], ["r2", "Kimura", "1000 Handz"], ["r4", "Movement", "HoliznaCC0"], ["r3", "Recess", "1000 Handz"], ["r6", "On Dat Road", "Ketsa.uk"], ["r5", "Contra", "1000 Handz"], ["r8", "Sovereignty", "Ketsa.uk"], ["r7", "Future", "1000 Handz"], ["r10", "Bap Boom", "Ketsa.uk"], ["r9", "Nectar", "1000 Handz"]],
      L = [], VOL = .4, a = null, g = null, d = null, ac = null, on = false, da = 0, male = 0, giu = 0, t0 = 0, sta = null, coperta = false, k;
  for(k = 0; k < C.length * R.length; k++) L.push(C[k % C.length], R[k % R.length]); // sempre una e una, anche se non sono in numero uguale
  var i = Math.floor(Math.random() * C.length * R.length) * 2; // si comincia sempre da una canzone, ogni volta diversa
  function scritta(){ var e = document.getElementById("brano"); if(e){ e.hidden = !on || coperta; if(on) e.textContent = "♪ " + L[i][1] + " · " + L[i][2]; } }
  function apri(){ t0 = Date.now(); a.src = "lib/musiche/" + L[i][0] + ".mp3"; var p = a.play(); if(p && p.catch) p.catch(function(e){ if(on && e && e.name === "NotAllowedError") guasto(true); }); scritta(); }
  function avanti(){ i = (i + 1) % L.length; da = 0; if(on) apri(); }
  function guasto(tutto){ if(!on) return; if(tutto === true || ++male > 2){ A.ok = false; ferma(); } else avanti(); }
  function prepara(x, dove){
    ac = x; a = new Audio(); a.preload = "auto"; g = x.createGain(); d = x.createGain(); g.gain.value = 0;
    x.createMediaElementSource(a).connect(g); g.connect(d); d.connect(dove);
    a.addEventListener("loadedmetadata", function(){ if(da) try{ a.currentTime = da; }catch(e){} da = 0; });
    a.addEventListener("playing", function(){ male = 0; t0 = 0; });
    a.addEventListener("ended", avanti);
    a.addEventListener("error", function(){ if(a.getAttribute("src")) guasto(); });
  }
  function sfuma(v, s){ var n = ac.currentTime; g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.linearRampToValueAtTime(v, n + s); }
  function ferma(){ if(!on) return; on = false; scritta(); sfuma(0, .8); clearTimeout(sta);
    sta = setTimeout(function(){ sta = null; if(a.currentTime > 60){ i = (i + 1) % L.length; da = 0; } else da = a.currentTime || 0; a.pause(); a.removeAttribute("src"); a.load(); }, 900); } // attesa breve: si riprende da lì; lunga: brano dopo
  function suona(x, dove, senza){ // senza = non scrivere il titolo (sopra la moviola)
    if(!A.ok) return; if(coperta !== !!senza){ coperta = !!senza; scritta(); }
    if(on){ if(t0 && Date.now() - t0 > 12000) guasto(); return; } // il file non parte: si prova il prossimo
    try{ if(!a) prepara(x, dove); }catch(e){ A.ok = false; return; }
    on = true; sfuma(VOL, 1.2);
    if(sta){ clearTimeout(sta); sta = null; scritta(); if(a.ended) avanti(); } else apri();
  }
  /* sotto la voce la musica scende e poi risale */
  function duck(s){ if(!on) return; var n = ac.currentTime; if(giu > n + s) return; giu = n + s; d.gain.cancelScheduledValues(n); d.gain.setTargetAtTime(.25, n, .06); d.gain.setTargetAtTime(1, n + s, .35); }
  var A = window.ATTESA = {ok:true, suona:suona, ferma:ferma, duck:duck, avanti:avanti, lista:L, get brano(){ return on ? L[i][0] : null; }, get lettore(){ return a; }, get volume(){ return g ? g.gain.value * d.gain.value : 0; }};
})();
