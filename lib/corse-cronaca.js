/* telecronaca della gara (Samu, 22/12): tono serio, ogni sorpasso segnalato, botta e risposta sul giro veloce, mai cose già superate.
   Le frasi sono registrate (lib/corse-voci) e divise per argomento; quelle con la N finale restano sospese e vogliono un nome subito dopo.
   Un argomento senza registrazioni si salta da solo, così se ne possono aggiungere senza toccare la logica. */
var CRONACA = (function(){
  var ARG = ["via", "viaq", "testaN", "testa", "sorN", "sor", "link", "e", "ripN", "rip", "altri", "velN", "vel", "velRN", "velR", "muroN", "muro", "urto", "duello", "fuga", "gruppo", "meta", "due", "contro", "coda", "misto", "finale", "fine", "fineU", "fineV"];
  // ogni quanti secondi si può tornare sullo stesso argomento (quelli di contorno)
  var OGNI = {muro:16, urto:22, duello:18, fuga:40, gruppo:40, contro:14, coda:60, misto:20, finale:12};
  var F = null, sacco = {}, C = {};
  function frasi(){ if(!F){ F = {}; ARG.forEach(function(a){ F[a] = VOCI.frasi(a); }); } return F; }
  function tutte(){ var f = frasi(), k = [], a; for(a in f) k = k.concat(f[a]); return k; }
  function pesca(a){ // come un mazzo: si rimescola quando è finito, senza ripartire dall'ultima detta
    var s = sacco[a], T = frasi()[a], u; if(!T.length) return "";
    if(!s || !s.length){ u = s && s.u; s = []; T.forEach(function(x){ s.splice(Math.floor(Math.random() * (s.length + 1)), 0, x); }); if(s.length > 1 && s[s.length - 1] === u) s.unshift(s.pop()); sacco[a] = s; }
    u = s.pop(); s.u = u; return VOCI.pezzo(u) ? u : "";
  }
  function zero(){ C = {libera:0, detto:{}, attesa:null, vel:null, velT:-99, sor:[], persi:0, scambi:{}, ordine:null, vicini:0, t:0, uno:{}}; }
  function parla(k){ k = k.filter(Boolean); if(!k.length) return 0; var d = speaker(k); if(d) C.libera = tempo + d; return d; }
  function nome(p){ var n = p ? VOCI.nome(p.name) : ""; return n && VOCI.pezzo(n) ? n : ""; }
  /* una frase dell'argomento, con il nome se c'è: sospesa + nome, altrimenti quella che sta in piedi da sola */
  function componi(a, p, quota){ var n = nome(p), s = n && frasi()[a + "N"] && frasi()[a + "N"].length && Math.random() < quota ? pesca(a + "N") : ""; if(s) return [s, n]; s = pesca(a); return s ? [s] : []; }
  /* contorno: parla solo se la voce è libera da un po' e non c'è niente di più importante in coda */
  function di(a, p){
    if(fase !== "gara" || pausa || C.attesa || C.vel || C.sor.length) return false;
    if(tempo - (C.detto[a] === undefined ? -99 : C.detto[a]) < (OGNI[a] || 0) || tempo < C.libera + 1.6) return false;
    if(!parla(componi(a, p, .7))) return false; C.detto[a] = tempo; return true;
  }
  /* avvisi che non si possono perdere (via, ultimo giro, arrivo): aspettano il loro turno, al massimo 3 secondi */
  function forte(k){ C.attesa = {k:k, t:tempo + 3}; }
  function unaVolta(a){ if(!C.uno[a]){ C.uno[a] = 1; forte([pesca(a)]); } }

  /* sorpassi: si confronta l'ordine di prima con quello di adesso, coppia per coppia; vale quando chi passa è davanti di mezza macchina */
  function sorpassi(cl){
    var i, a, b, m, ch, O = C.ordine, via = {}; cl.forEach(function(p){ via[p.id] = p; });
    if(!O || O.length !== cl.length || O.some(function(p){ return via[p.id] !== p; })){ C.ordine = cl.slice(); C.sor = []; return; }
    for(m = true; m;){ m = false; for(i = 0; i < O.length - 1; i++){ a = O[i]; b = O[i + 1];
      if(a.fin || b.fin || b.prog - a.prog < 2) continue;
      O[i] = b; O[i + 1] = a; m = true; ch = a.id < b.id ? a.id + b.id : b.id + a.id;
      var rip = C.scambi[ch] && C.scambi[ch].chi === a && tempo - C.scambi[ch].t < 12; C.scambi[ch] = {chi:b, t:tempo};
      // se quel sorpasso era ancora da dire ed è già stato restituito non si dice più il vecchio
      C.sor = C.sor.filter(function(e){ return !(e.chi === a && e.su === b); });
      var gia = C.sor.filter(function(e){ return e.chi === b; })[0];
      if(gia){ gia.su = a; gia.t = tempo; gia.rip = rip; gia.primo = gia.primo || !i; } else C.sor.push({chi:b, su:a, t:tempo, rip:rip, primo:!i});
    } }
  }
  function posto(p){ return C.ordine.indexOf(p) + 1; }
  function direSorpasso(){
    var n0 = C.sor.length; C.sor = C.sor.filter(function(e){ return tempo - e.t < 6 && !e.chi.fin && posto(e.chi) < posto(e.su); }); C.persi += n0 - C.sor.length;
    if(!C.sor.length) return false;
    // prima chi va in testa, poi le persone, poi le posizioni alte
    function peso(e){ var x = posto(e.chi); return (e.primo && x === 1 ? 100 : 0) + (e.chi.bot ? 0 : 30) + (e.su.bot ? 0 : 20) - x; }
    C.sor.sort(function(a, b){ return peso(b) - peso(a); });
    var e = C.sor.shift(), x = posto(e.chi), n = nome(e.chi), s = nome(e.su), k, l, q = "g-e" + x, pos = x > 2 && VOCI.pezzo("p" + x) ? "p" + x : "";
    if(e.primo && x === 1) k = componi("testa", e.chi, .85);
    else if(e.rip && Math.random() < .8 && (k = componi("rip", e.chi, .7)).length){ }
    else if(n && s && Math.random() < .55 && (l = pesca("link"))) k = [n, l, s];
    else if(n && VOCI.pezzo(q) && Math.random() < .5) k = [n, q];
    else { k = componi("sor", e.chi, 1); if(pos && (k.length < 2 || Math.random() < .4)) k.push(pos); }
    if(!parla(k)) return false; C.detto.sor = tempo; return true;
  }
  function direVeloce(){ // se il primato è appena passato di mano è una risposta, e lo si deve capire
    var v = C.vel, k; C.vel = null; if(tempo - v.t > 6 || (sess === "gara" ? primato() !== v.p : false)) return false;
    k = v.risposta ? componi("velR", v.p, .8) : []; if(!k.length) k = componi("vel", v.p, v.risposta ? 1 : .85);
    return !!parla(k);
  }
  function guarda(dt){ // chiamata a ogni passo, ragiona cinque volte al secondo
    C.t += dt; if(C.t < .2) return; C.t = 0;
    var cl = classifica(), gara = sess === "gara", i, a, b, n = cl.length; if(!n) return;
    if(tempo > .8) unaVolta(gara ? "via" : "viaq");
    if(gara && n > 1) sorpassi(cl);
    if(tempo < 5) C.sor = []; // al via le posizioni cambiano tutte insieme: si comincia a raccontarle quando il gruppo si è formato
    if(gara && !cl[0].fin){ var g = cl[0].giri; if(GIRI > 3 && GIRI - g === 2) unaVolta("due"); else if(GIRI > 3 && g === Math.ceil(GIRI / 2) && GIRI - g > 1) unaVolta("meta"); }
    var tace = tempo - C.libera;
    if(C.attesa){ if(tace < .2) return; var q = C.attesa; C.attesa = null; if(tempo < q.t && parla(q.k)) return; }
    if(C.vel){ if(tace < .15) return; if(direVeloce()) return; }
    if(tace < .3) return; if(C.sor.length && direSorpasso()) return;
    if(C.persi > 1){ C.persi = 0; if(gara && !cl[0].fin && parla(componi("altri", null, 0))) return; }
    for(i = 0; i < n; i++) if(!cl[i].bot && !cl[i].fin && cl[i].contro > .45) di("contro");
    if(gara && n > 1 && tempo > 7 && !cl[0].fin){
      a = 0; for(i = 1; i < n; i++) if((!cl[i].bot || !cl[i - 1].bot || i < 3) && cl[i - 1].prog - cl[i].prog < 7){ a = 1; break; }
      C.vicini = a ? C.vicini + .2 : 0; if(C.vicini >= 3 && di("duello")) C.vicini = 0;
      if(tempo > 20){ a = cl[0].prog - cl[1].prog; b = cl[0].prog - cl[n - 1].prog; if(a > 75) di("fuga"); else if(n > 3 && b < 70) di("gruppo"); if(n > 2 && cl[n - 2].prog - cl[n - 1].prog > 90) di("coda"); }
    }
    if(tace > 9 && tempo > 12 && !cl[0].fin){ if(!(gara && GIRI > 1 && cl[0].giri === GIRI - 1 && di("finale"))) di("misto"); }
  }
  zero();
  return {tutte:tutte, zero:zero, guarda:guarda,
    muro:function(p, vn){ if(!p.bot && vn > 110) di("muro", p); },
    urto:function(a, b, u){ if((!a.bot || !b.bot) && u > 90) di("urto"); },
    veloce:function(p){ C.vel = {p:p, t:tempo, risposta:C.velP && C.velP !== p && tempo - C.velT < 25}; C.velP = p; C.velT = tempo; },
    ultimo:function(){ forte(["ultimo"]); },
    arrivo:function(p){ if(sess !== "gara") return; var cl = classifica(), i = cl.indexOf(p); C.sor = []; C.vel = null;
      if(!i) forte([pesca(cl[1] && !cl[1].fin && p.prog - cl[1].prog < 9 ? "fineV" : "fine")]); else if(!p.bot && !inGara().some(function(q){ return !q.bot && !q.off && !q.fin; }) && tempo - cl[0].fin > 3) forte([pesca("fineU")]); }};
})();
