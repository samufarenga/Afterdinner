/* telecronaca della gara: commenta quello che succede davvero in pista con le frasi registrate (lib/corse-voci).
   Una voce alla volta, mai due volte la stessa frase finché non le ha dette tutte, e pause lunghe per lasciar sentire la gara. */
var CRONACA = (function(){
  // quante frasi ha ogni argomento; quelle con la N finale restano sospese e vogliono un nome subito dopo
  var Q = {via:4, viaq:2, testaN:3, testa:3, sorN:4, sor:5, muroN:3, muro:5, urto:4, velN:2, vel:2, duello:5, fuga:3, gruppo:3, meta:2, contro:2, coda:2, due:2, misto:4, fine:3};
  // ogni quanti secondi si può tornare sullo stesso argomento
  var OGNI = {testa:5, sor:11, muro:16, urto:22, vel:8, duello:20, fuga:45, gruppo:45, contro:14, coda:60, misto:24};
  var sacco = {}, C = {};
  function tutte(){ var k = [], a, i; for(a in Q) for(i = 1; i <= Q[a]; i++) k.push("g-" + a + i); return k; }
  function pesca(a){ // come un mazzo: si rimescola quando è finito, senza ripartire dall'ultima detta
    var s = sacco[a], i, u; if(!s || !s.length){ u = s && s.u; s = []; for(i = 1; i <= Q[a]; i++) s.splice(Math.floor(Math.random() * (s.length + 1)), 0, i); if(s.length > 1 && s[s.length - 1] === u) s.unshift(s.pop()); sacco[a] = s; }
    i = s.pop(); s.u = i; return "g-" + a + i;
  }
  function zero(){ C = {libera:0, detto:{}, attesa:null, ordine:null, visto:"", vicini:0, t:0, uno:{}}; }
  function parla(k){ var d = speaker(k); if(d) C.libera = tempo + d; return d; }
  /* a = argomento, p = di chi si parla; forte = importante: se la voce è occupata aspetta il suo turno (al massimo 3 secondi) */
  function di(a, p, forte, fissa){
    if(fase !== "gara" || pausa) return false;
    if(!forte && OGNI[a] && tempo - (C.detto[a] === undefined ? -99 : C.detto[a]) < OGNI[a]) return false;
    if(tempo < C.libera + (forte ? .25 : 2.2) || C.attesa && !forte){ if(forte) C.attesa = {a:a, p:p, x:fissa, t:tempo + 3}; return false; }
    var n = p && Q[a + "N"] ? VOCI.nome(p.name) : "", k = fissa ? [fissa] : n && VOCI.pezzo(n) && Math.random() < .75 ? [pesca(a + "N"), n] : [pesca(a)];
    if(!parla(k)) return false; C.detto[a] = tempo; return true;
  }
  function unaVolta(a, forte, fissa){ if(C.uno[a]) return; if(di(a, null, forte, fissa) || forte) C.uno[a] = 1; }
  /* chi interessa di più: le persone, poi chi è davanti */
  function conta(p, pos){ return !p.bot || pos < 3; }
  function guarda(dt){ // chiamata a ogni passo, ragiona due volte al secondo
    if(C.attesa && tempo >= C.libera + .25){ var q = C.attesa; C.attesa = null; if(tempo < q.t) di(q.a, q.p, true, q.x); }
    C.t += dt; if(C.t < .5) return; C.t = 0;
    var cl = classifica(), gara = sess === "gara", i, k, a, b, n = cl.length; if(!n) return;
    if(tempo > 1) unaVolta(gara ? "via" : "viaq", true);
    for(i = 0; i < n; i++) if(!cl[i].bot && !cl[i].fin && cl[i].contro > .45) di("contro");
    if(gara && n > 1 && tempo > 7 && !cl[0].fin){
      // un sorpasso conta solo se regge mezzo secondo: due auto affiancate non fanno dire sciocchezze
      k = cl.map(function(p){ return p.id; }).join();
      if(k === C.visto){ if(C.ordine && C.ordine.join() !== k){
          if(C.ordine[0] !== cl[0].id) di("testa", cl[0], true);
          else for(i = 1; i < n; i++){ a = C.ordine.indexOf(cl[i].id); if(a > i && conta(cl[i], i)){ di("sor", cl[i]); break; } }
        } C.ordine = k.split(","); }
      C.visto = k;
      var g = cl[0].giri; if(GIRI > 3 && GIRI - g === 2) unaVolta("due", true); else if(GIRI > 3 && g === Math.ceil(GIRI / 2) && GIRI - g > 1) unaVolta("meta", true);
      a = 0; for(i = 1; i < n; i++) if(conta(cl[i], i) && cl[i - 1].prog - cl[i].prog < 7){ a = 1; break; } // meno di 70 punti: due lunghezze
      C.vicini = a ? C.vicini + .5 : 0; if(C.vicini >= 3 && di("duello")) C.vicini = 0;
      if(tempo > 20){ a = cl[0].prog - cl[1].prog; b = cl[0].prog - cl[n - 1].prog; if(a > 75) di("fuga"); else if(n > 3 && b < 70) di("gruppo"); if(n > 2 && cl[n - 2].prog - cl[n - 1].prog > 90) di("coda"); }
    }
    if(tempo > C.libera + 13 && tempo > 15 && !cl[0].fin) di("misto");
  }
  zero();
  return {tutte:tutte, zero:zero, di:di, guarda:guarda,
    muro:function(p, vn){ if(!p.bot && vn > 110) di("muro", p); },
    urto:function(a, b, u){ if((!a.bot || !b.bot) && u > 90) di("urto"); },
    veloce:function(p){ di("vel", p); },
    ultimo:function(){ di("ultimo", null, true, "ultimo"); },
    arrivo:function(p){ var cl = classifica(), i = cl.indexOf(p); if(sess !== "gara") return; if(!i) di("fine", null, true, cl[1] && !cl[1].fin && p.prog - cl[1].prog < 9 ? "g-fine3" : "g-fine1"); else if(!p.bot && !inGara().some(function(q){ return !q.bot && !q.off && !q.fin; }) && tempo - cl[0].fin > 3) di("fine", null, false, "g-fine2"); }};
})();
