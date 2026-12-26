/* il tasto BOX dei telefoni (Samu, 23/12): lo si preme e la TV dice a voce come sta andando la propria gara. «Info dai box per Samu. Sei in terza posizione. Siamo al quarto giro su cinque.»
   I dati si leggono quando la voce comincia, non quando si preme. La TV è una sola: ognuno ha una richiesta alla volta e poi una pausa; tra un messaggio e l'altro la telecronaca ha il suo turno (corse-cronaca.js).
   Finché le frasi non sono registrate il tasto non compare: stato() dà -1. */
var BOX = (function(){
  var RIPOSO = 12, coda = [], ora = null, zitto = 0; // ora: a chi si sta parlando; zitto: quando finisce di parlare
  function c(k){ return VOCI.pezzo("g-bx" + k) ? "g-bx" + k : ""; }
  function serve(){ var k = ["oN1", "q1", "u1", "v1", "v2", "d1", "i1", "n1"], i; for(i = 1; i <= MAX; i++) k.push("p" + i); for(i = 1; i < Math.max(GIRI, 3); i++) k.push("gN" + i, "s" + (i + 1)); return k.map(function(x){ return "g-bx" + x; }); }
  function pronto(){ if(muto || !AC || AC.state !== "running" || !c("q1") || !c("u1") || !c("n1")) return false; for(var i = inGara().length; i; i--) if(!c("p" + i)) return false; return true; }
  function vale(p){ return fase === "gara" && sess !== "quali" && !p.bot && !p.off && !p.wait && !p.fin; }
  /* -1 niente tasto, 0 libero, 1 in attesa, 2 sta parlando a lui, 3 pausa prima di richiedere */
  function stato(p){ return !vale(p) || !pronto() ? -1 : ora === p ? 2 : coda.indexOf(p) >= 0 ? 1 : tempo < (p.boxT || 0) ? 3 : 0; }
  function chiedi(p){ if(pausa || stato(p) !== 0) return; coda.push(p); suono("box"); avvisa(); }
  function frase(p){
    var cl = classifica(), i = cl.indexOf(p), g = Math.min(giriS(), p.giri + 1), n = CRONACA.nome(p), k = n && c("oN1") ? [c("oN1"), n] : [c("q1")], v;
    k.push(sess === "gara" || p.best ? c("p" + (i + 1)) : c("n1"));
    if(giriS() > 1) k = k.concat(g === giriS() ? [c("u1")] : c("gN" + g) && c("s" + giriS()) ? [c("gN" + g), c("s" + giriS())] : []); // il giro si dice da solo appena le sue frasi sono registrate
    if(sess !== "gara" || coda.length > 1) return k; // in tanti ad aspettare: solo posizione e giro
    v = primato() === p ? [c("v1"), c("v2")].filter(Boolean) : [];
    if(v.length) k.push(v[Math.floor(Math.random() * v.length)]); else if(vicini(p, cl[i - 1])) k.push(c("d1")); else if(vicini(cl[i + 1], p)) k.push(c("i1"));
    return k.filter(Boolean);
  }
  /* meno di un secondo tra chi segue e chi è davanti, misurato nello stesso punto di pista */
  function vicini(d, a){ return !!d && !!a && !d.fin && !a.fin && tempo > 5 && d.dietro != null && a.dietro != null && a.prog - d.prog < N / 2 && d.dietro - a.dietro < .95; }
  /* negli ultimi metri di chi è in testa la voce resta libera per l'arrivo */
  function finale(){ var a = sess === "gara" && classifica()[0]; return !!a && !a.fin && a.prog > (GIRI - .4) * N; }
  function passo(){ // toglie chi non può più ascoltare e chiude il messaggio finito
    if(ora && tempo >= zitto){ ora.boxT = tempo + RIPOSO + 3 * Math.max(0, umani().length - 2); ora = null; avvisa(); }
    var n = coda.length; coda = coda.filter(vale); if(n !== coda.length) avvisa();
    P.forEach(function(p){ if(p.boxT && tempo >= p.boxT){ p.boxT = 0; avvisa(); } });
  }
  function parla(){ var p = coda.shift(), d = speaker(frase(p), RADIO.apri()); if(d){ ora = p; zitto = tempo + d; } avvisa(); return d; }
  return {tutte:serve, stato:stato, chiedi:chiedi, passo:passo, parla:parla, frase:frase, attende:function(){ return coda.length > 0 && !finale(); },
    zero:function(){ coda = []; ora = null; zitto = 0; P.forEach(function(p){ p.boxT = 0; }); }};
})();
