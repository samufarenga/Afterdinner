/* telecronaca della gara (Samu, 22/12): tono serio, ogni sorpasso segnalato, botta e risposta sul giro veloce, mai cose già superate.
   Parla SOLO quando succede qualcosa: via, sorpassi, giro veloce, botte forti e contromano delle persone, ultimo giro, arrivo. Niente frasi di riempimento: tra un fatto e l'altro si sentono i motori.
   Le frasi sono registrate (lib/corse-voci) e divise per argomento; quelle con la N finale restano sospese e vogliono un nome subito dopo.
   I nomi della telecronaca (t-samu) e i tempi (s24 = «con ventiquattro secondi», c23 = «e ventitré centesimi») hanno la stessa recitazione delle frasi: il nome sta sempre in fondo.
   Un argomento senza registrazioni si salta da solo, così se ne possono aggiungere senza toccare la logica. */
var CRONACA = (function(){
  var ARG = ["via", "viaq", "testaN", "testa", "sorN", "sor", "dueN", "suN", "e", "ripN", "rip", "velN", "vel", "velRN", "velR", "recN", "rec", "muroN", "muro", "urto", "controN", "contro", "ultN", "ult", "ultV", "curN", "fineN", "fine", "fineVN", "fineU", "uscN"];
  // ogni quanti secondi si può tornare sullo stesso argomento (quelli di contorno)
  var OGNI = {muro:30, urto:30, contro:20};
  var F = null, sacco = {}, C = {};
  /* g-via3 («Via. La griglia si scioglie…») non si usa più: la partenza la dà il semaforo che si spegne, nessuno dice «via» (Samu, 23/12) */
  function frasi(){ if(!F){ F = {}; ARG.forEach(function(a){ F[a] = VOCI.frasi(a).filter(function(k){ return k !== "g-via3"; }); }); } return F; }
  function tutte(){ var f = frasi(), k = [], a; for(a in f) k = k.concat(f[a]); return k.concat(P.map(function(p){ return nome0(p); }).filter(Boolean), numeri()); }
  /* i tempi sul giro che su questa pista possono capitare (s24, c23), aperti prima della gara come le frasi: aprirli al momento cadeva proprio sull'accensione della luce viola (Samu, 26/12: niente si apre mentre si guida) */
  function numeri(){ var k = [], t = 0, i, v = VEL[vel]; for(i = 0; i < N; i++) t += 10 / Math.min(v, R[i].v); for(i = Math.max(1, Math.floor(t * .7)); i <= Math.min(59, Math.ceil(t * 2.2)); i++) if(VOCI.ha("s" + i)) k.push("s" + i); if(k.length) for(i = 0; i < 100; i++) if(VOCI.ha("c" + i)) k.push("c" + i); return k; }
  function pesca(a){ // come un mazzo: si rimescola quando è finito, senza ripartire dall'ultima detta
    var s = sacco[a], T = frasi()[a], u; if(!T || !T.length) return "";
    if(!s || !s.length){ u = s && s.u; s = []; T.forEach(function(x){ s.splice(Math.floor(Math.random() * (s.length + 1)), 0, x); }); if(s.length > 1 && s[s.length - 1] === u) s.unshift(s.pop()); sacco[a] = s; }
    u = s.pop(); s.u = u; return VOCI.pezzo(u) ? u : "";
  }
  function zero(){ C = {libera:0, detto:{}, attesa:null, vel:null, rec:null, velT:-99, sor:[], esce:[], scambi:{}, ordine:null, t:0, uno:{}}; }
  function parla(k, at){ k = k.filter(Boolean); if(!k.length) return 0; var d = speaker(k, at); if(d){ C.libera = tempo + d; C.box = false; } return d; }
  function nome0(p){ var n = VOCI.nome(p.name), t = "t-" + n.slice(2); return n && VOCI.ha(t) ? t : n; } // chi non ha ancora il nome registrato per la telecronaca usa quello della griglia
  function nome(p){ var n = p ? nome0(p) : ""; return n && VOCI.pezzo(n) ? n : ""; }
  /* il tempo sul giro, in centesimi: [] se non è registrato, o se non si è aperto in tempo prima della gara */
  function cifre(c){ var k = ["s" + Math.floor(c / 100), "c" + c % 100]; if(!VOCI.ha(k[0]) || !VOCI.ha(k[1])) return []; if(VOCI.pezzo(k[0]) && VOCI.pezzo(k[1])) return k; return []; }
  /* una frase dell'argomento, con il nome se c'è: sospesa + nome, altrimenti quella che sta in piedi da sola */
  var DI = {"g-sorN1":1, "g-sorN5":1, "g-ripN3":1, "g-recN2":1, "g-muroN2":1, "g-fineN2":1}; // finiscono con «di»: coi soprannomi verrebbe «di Il Folle»
  function componi(a, p, quota){ var n = nome(p), s = n && frasi()[a + "N"] && frasi()[a + "N"].length && Math.random() < quota ? pesca(a + "N") : "", i; for(i = 0; i < 9 && DI[s] && n.indexOf("t-s_") === 0; i++) s = pesca(a + "N"); if(s) return [s, n]; s = pesca(a); return s ? [s] : []; }
  /* episodi: si raccontano solo se la voce è libera da un po' e non c'è niente di più importante in coda */
  function di(a, p){
    if(fase !== "gara" || pausa || C.attesa || C.vel || C.rec || C.sor.length) return false;
    if(tempo - (C.detto[a] === undefined ? -99 : C.detto[a]) < (OGNI[a] || 0) || tempo < C.libera + 3) return false;
    if(!parla(componi(a, p, .7))) return false; C.detto[a] = tempo; return true;
  }
  /* avvisi che non si possono perdere (via, ultimo giro, arrivo): aspettano il loro turno, al massimo 3 secondi */
  function forte(k, s){ C.attesa = {k:k, t:s ? tempo + s : Math.max(tempo, C.libera) + 3}; } // k può essere una funzione: così il nome è quello giusto nel momento in cui si parla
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
      if(gia){ gia.su = a; gia.t = tempo; gia.rip = rip; gia.due = true; gia.primo = gia.primo || !i; } else C.sor.push({chi:b, su:a, t:tempo, rip:rip, primo:!i});
    } }
  }
  function posto(p){ return C.ordine.indexOf(p) + 1; }
  function direSorpasso(){
    C.sor = C.sor.filter(function(e){ return tempo - e.t < 6 && !e.chi.fin && posto(e.chi) < posto(e.su); });
    if(!C.sor.length) return false;
    // prima chi va in testa, poi le persone, poi le posizioni alte
    function peso(e){ var x = posto(e.chi); return (e.primo && x === 1 ? 100 : 0) + (e.chi.bot ? 0 : 30) + (e.su.bot ? 0 : 20) - x; }
    C.sor.sort(function(a, b){ return peso(b) - peso(a); });
    var e = C.sor[0], x = posto(e.chi);
    if(tempo - C.libera < (e.primo && x === 1 ? .3 : e.chi.bot && e.su.bot ? 3 : 1.2)) return true; // un respiro tra un sorpasso e l'altro, più lungo se riguarda solo i bot
    C.sor.shift(); var n = nome(e.chi), s = nome(e.su), k, u, q = "g-e" + x, z = Math.random();
    if(e.primo && x === 1) k = componi("testa", e.chi, 1);
    else if(e.rip && (k = componi("rip", e.chi, .8)).length) z = 1;
    else if(e.due && n && (u = pesca("dueN"))){ k = [u, n]; z = .7; }
    else k = componi("sor", e.chi, 1);
    if(n && s && z < .4 && (u = pesca("suN"))) k.push(u, s); // chi è passato, e chi ha perso il posto
    else if(z < .75 && x > 1 && VOCI.pezzo(q)) k.push(q);
    if(!parla(k)) return false; C.detto.sor = tempo; return true;
  }
  function direVeloce(){ // se il primato è appena passato di mano è una risposta, e lo si deve capire. Sempre col tempo (Samu, 22/12)
    var v = C.vel, k, c; if(tempo - v.t > 6 || (sess === "gara" ? primato() !== v.p : false)){ C.vel = null; return false; }
    v.da = v.da || tempo; c = cifre(v.c); if(!c && tempo - v.da < 1.2) return true; C.vel = null;
    k = v.risposta ? componi("velR", v.p, 1) : []; if(!k.length) k = componi("vel", v.p, 1);
    k = parla(k.concat(c || [])); if(k) luce("veloce"); return !!k;
  }
  function direRecord(){ var v = C.rec, c; if(tempo - v.t > 9){ C.rec = null; return false; } if(tempo - v.t < 1.7) return true; // prima finisce il suono del record
    v.da = v.da || tempo; c = cifre(v.c); if(!c && tempo - v.da < 1.2) return true; C.rec = null;
    var k, j = 0; do k = componi("rec", v.p, 1); while(!v.tutti && /^g-recN?2$/.test(k[0]) && ++j < 6); // «mai nessuno così veloce» e «record assoluto» solo se è vero anche contro le altre velocità e difficoltà
    k = parla(k.concat(c || [])); if(k) luce("record"); return !!k; }
  /* una persona lascia i box in qualifica (Samu, 26/12: «esce per il giro di qualifica» e il nome, col suono della radio prima). Si dice solo finché è nel giro di lancio. Chi esce insieme sta nella stessa frase, un nome dietro l'altro */
  function direUscita(){
    C.esce = C.esce.filter(function(e){ return tempo - e.t < 8 && !e.p.off && (e.p.bx === 2 || !e.p.bx && e.p.prog < 0); }); if(!C.esce.length) return false; if(tempo - C.esce[0].t < .5) return true; // un attimo, se esce anche qualcun altro
    var k = []; C.esce.splice(0, 5).forEach(function(e){ var n = nome(e.p); if(n) k.push(n); }); var u = k.length ? pesca("uscN") : ""; return !!u && !!parla([u].concat(k), RADIO.apri());
  }
  /* da dove si può dire «ultima curva»: l'inizio dell'ultima curva prima del traguardo, un po' prima se è vicinissima, così la frase finisce in tempo */
  function ultimaCurva(){ if(C.uc && C.uc[0] === R) return C.uc[1]; var i = N - 1, f = 0; while(i > 0 && Math.abs(R[i].c) < .002) i--; while(i > 0 && f < 4){ f = Math.abs(R[i].c) < .002 ? f + 1 : 0; i--; } C.uc = [R, Math.max(i - 60, Math.min(i - 5, N - 95))]; return C.uc[1]; }
  function guarda(dt){ // chiamata a ogni passo, ragiona cinque volte al secondo
    C.t += dt; if(C.t < .2) return; C.t = 0;
    var cl = classifica(), gara = sess === "gara", i, n = cl.length; if(!n) return;
    if(tempo > .8) unaVolta(gara ? "via" : "viaq");
    if(gara && n > 1) sorpassi(cl);
    if(gara && !C.uno.cur && !cl[0].fin && cl[0].prog > 0 && cl[0].giri === GIRI - 1 && mod(cl[0].prog, N) >= ultimaCurva()){ C.uno.cur = 1; C.vel = null; forte(function(){ var c = classifica()[0]; return c.fin ? [] : componi("cur", c, 1); }, 1.2); }
    if(C.uno.cur) C.sor = C.sor.filter(function(e){ return posto(e.chi) === 1; }); // sul finale si guarda solo chi vince
    if(tempo < 5) C.sor = []; // al via le posizioni cambiano tutte insieme: si comincia a raccontarle quando il gruppo si è formato
    var tace = tempo - C.libera;
    if(C.attesa){ if(tace < .2) return; var q = C.attesa; C.attesa = null; if(tempo < q.t && parla(typeof q.k === "function" ? q.k() : q.k)) return; }
    if(C.rec){ if(tace < .15) return; if(direRecord()) return; }
    // il tasto BOX dei telefoni passa davanti a sorpassi e giri veloci, ma dopo un messaggio la telecronaca ha il suo turno
    if(BOX.attende() && !(C.box && (C.vel || C.sor.length))){ if(tace < .3) return; var bd = BOX.parla(); if(bd){ C.libera = tempo + bd; C.box = true; return; } }
    if(C.vel){ if(tace < .15) return; if(direVeloce()) return; }
    if(C.esce.length){ if(tace < .3) return; if(direUscita()) return; }
    if(tace < .3) return; if(C.sor.length && direSorpasso()) return;
    for(i = 0; i < n; i++) if(!cl[i].bot && !cl[i].fin && cl[i].contro > .45) di("contro");
  }
  zero();
  return {tutte:tutte, nome:nome, zero:zero, guarda:guarda,
    muro:function(p, vn){ if(!p.bot && vn > 170) di("muro", p); },
    urto:function(a, b, u){ if((!a.bot || !b.bot) && u > 140) di("urto"); },
    veloce:function(p){ C.vel = {p:p, t:tempo, c:Math.round(p.best * 100), risposta:C.velP && C.velP !== p && tempo - C.velT < 25}; C.velP = p; C.velT = tempo; cifre(C.vel.c); },
    record:function(p){ C.vel = null; C.rec = {p:p, t:tempo, c:recDi(pista, vel, diff)[1], tutti:VEL.every(function(x, v){ return DIFF.every(function(y, d){ var r = recDi(pista, v, d); return !r || r[1] >= recDi(pista, vel, diff)[1]; }); })}; cifre(C.rec.c); }, // il record vale più del giro veloce: si dice solo quello
    uscita:function(p){ if(!p.bot) C.esce.push({p:p, t:tempo}); },
    ultimo:function(){ forte(function(){ var c = classifica(), k = componi("ult", c[0], .7), u = pesca("ultV"); if(k.length > 1 && u && c[1] && c[0].prog - c[1].prog < 12) k.push(u); luce("ultimo"); return k; }); },
    finisce:function(){ return !!(C.attesa || C.rec || AC && VOCE.fino > AC.currentTime); }, // la gara non si chiude mentre si racconta l'arrivo
    arrivo:function(p){ if(sess !== "gara") return; var cl = classifica(), i = cl.indexOf(p); C.sor = []; C.vel = null;
      if(!i){ var filo = cl[1] && !cl[1].fin && p.prog - cl[1].prog < 9; forte(function(){ var k = filo && nome(p) ? componi("fineV", p, 1) : []; return k.length ? k : componi("fine", p, 1); }, 4); }
      else if(!p.bot && !inGara().some(function(q){ return !q.bot && !q.off && !q.fin; }) && tempo - cl[0].fin > 5) forte([pesca("fineU")]); }};
})();
