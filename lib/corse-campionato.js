/* GP DI·VANO, campionato (regole approvate da Samu, 23/12): 5 o 10 gare, punti come in Formula 1, piste estratte a sorte e mai ripetute.
   Si salva solo a gara finita: se si interrompe una gara, quella gara si rifà sulla stessa pista. Lo tiene la TV (ad.tv.camp) e il telefono di chi ospita ne ha una copia
   (ad.co.camp), che riporta a una TV che non ce l'ha. Quando si chiude resta un segno (z), così una copia vecchia non lo fa tornare.
   CAMP = {id, t: ultima modifica, n: quante gare, k: gare fatte, L: nomi delle piste, o: giorno, S: impostazioni ferme per tutte le gare, D: piloti, z: chiuso}
   pilota = {i: id del telefono o del bot, n: nome, b: bot, c: colore, m: modello, p: posizione in ogni gara fatta, 0 = assente}. Punti, vittorie e posti si ricavano da p */
var CAMP = null, campOn = false, campV = "podio", campFatta = false, campFuori = []; // campOn: si sta giocando adesso; campV: cosa mostra la TV a gara finita (podio, classifica, campione)
var PUNTI = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
function campAttivo(){ return !!CAMP && !CAMP.z && CAMP.k < CAMP.n; }
function campSalva(){ CAMP.t = Math.max(Date.now(), CAMP.t + 1); try{ localStorage.setItem("ad.tv.camp", JSON.stringify(CAMP)); }catch(e){} }
function campValido(x){ // può arrivare da un telefono: si prende solo se è tutto a posto
  function num(v, a, b){ return typeof v === "number" && v % 1 === 0 && v >= a && v <= b; }
  function nome(v, q){ return typeof v === "string" && v.length > 0 && v.length <= q; }
  if(!x || typeof x !== "object" || !nome(x.id, 16) || !num(x.t, 1, 1e14) || (x.n !== 5 && x.n !== 10) || !num(x.k, 0, x.n) || !Array.isArray(x.L) || x.L.length !== x.n || !Array.isArray(x.D) || x.D.length > 40) return null;
  var S = x.S || {}; if(!x.L.every(function(n){ return nome(n, 40); }) || !num(S.g, 1, 15) || !num(S.f, 0, FORMATI.length - 1) || !num(S.v, 0, VEL.length - 1) || !num(S.d, 0, DIFF.length - 1) || !num(S.b, 1, BRAVI)) return null;
  if(!x.D.every(function(d){ return d && nome(d.i, 48) && nome(d.n, 14) && num(d.c, 0, COL.length - 1) && num(d.m, 0, AUTO.modelli.length - 1) && Array.isArray(d.p) && d.p.length === x.k && d.p.every(function(v){ return num(v, 0, MAX); }); })) return null;
  return {id:x.id, t:x.t, n:x.n, k:x.k, L:x.L.slice(), o:x.o ? 1 : 0, S:{g:S.g, f:S.f, v:S.v, d:S.d, s:S.s ? 1 : 0, b:S.b, w:S.w ? 1 : 0}, D:x.D.map(function(d){ return {i:d.i, n:pulisci(d.n), b:d.b ? 1 : 0, c:d.c, m:d.m, p:d.p.slice()}; }), z:x.z ? 1 : 0};
}
function campCopia(p, x){ // la copia del telefono di chi ospita. Se qui c'è un altro campionato aperto lo sostituisce solo quella, più recente, di Samu: mai quella di un tester
  x = campValido(x); if(!x || campOn || (CAMP && x.t <= CAMP.t)) return;
  if(campAttivo() && CAMP.id !== x.id && (p.pro !== 2 || x.z || x.k >= x.n)) return;
  CAMP = x; try{ localStorage.setItem("ad.tv.camp", JSON.stringify(CAMP)); }catch(e){}
}
/* classifica dopo le prime g gare: punti, poi più vittorie, più secondi posti e così via, poi chi è arrivato davanti nell'ultima gara */
function campClassifica(g){
  var L = CAMP.D.map(function(d, i){ var p = d.p.slice(0, g), q = [], t = 0, j; for(j = 0; j <= MAX; j++) q.push(0); p.forEach(function(v){ q[v]++; t += v ? PUNTI[v - 1] || 0 : 0; }); return {d:d, t:t, q:q, u:p[g - 1] || 0, i:i}; });
  return L.sort(function(a, b){ if(b.t !== a.t) return b.t - a.t; for(var j = 1; j <= MAX; j++) if(b.q[j] !== a.q[j]) return b.q[j] - a.q[j]; return (a.u || 99) - (b.u || 99) || a.i - b.i; });
}
function campTrova(p){ // il pilota di prima: stesso telefono, altrimenti stesso nome (se quel telefono non è qui)
  var D = CAMP.D, i, n = p.name.toLowerCase(); for(i = 0; i < D.length; i++) if(D[i].i === p.id) return D[i]; if(p.bot) return null;
  for(i = 0; i < D.length; i++) if(!D[i].b && D[i].n.toLowerCase() === n && !byId(D[i].i)) return D[i]; return null;
}
function campEstrai(no, quante){ // prima quelle che non c'erano nemmeno nel campionato di prima
  var A = PISTE.map(function(p){ return p.n; }).filter(function(n){ return no.indexOf(n) < 0; }), v = CAMP ? CAMP.L : [], c = {}; A.forEach(function(n){ c[n] = Math.random() + (v.indexOf(n) < 0 ? 0 : 1); });
  return A.sort(function(a, b){ return c[a] - c[b]; }).slice(0, quante);
}
function campNuovo(n){
  if(campAttivo() || !ferma()) return; if(campOn) campSpegni(); applica(true); dopo = null; if(!ricordo) ricorda();
  CAMP = {id:Date.now().toString(36), t:CAMP ? CAMP.t : 0, n:n === 10 ? 10 : 5, k:0, L:campEstrai([], n === 10 ? 10 : 5), o:giorno ? 1 : 0, S:{g:GIRI, f:formato, v:vel, d:diff, s:scontri ? 1 : 0, b:bravi, w:scia ? 1 : 0}, D:[], z:0};
  P.slice().sort(function(){ return Math.random() - .5; }).forEach(function(p){ if(p.bot) CAMP.D.push({i:p.id, n:p.name, b:1, c:p.c, m:p.m, p:[]}); }); // le persone si iscrivono correndo
  campSalva(); campOn = true; campV = "podio"; aSala();
}
function campRiprendi(){ if(!campAttivo() || !ferma()) return; if(!ricordo) ricorda(); campOn = true; campV = "podio"; aSala(); }
function campSpegni(){ // torna la gara singola, con le sue impostazioni
  campOn = false; campV = "podio"; if(ricordo){ riprendiScelte(ricordo); usaPista(pista); } daCapo();
}
function campSingola(){ if(!campOn || !ferma()) return; campSpegni(); aSala(); }
function campChiudi(){ if(!campAttivo() || !ferma()) return; CAMP.z = 1; CAMP.D = []; CAMP.k = 0; campSalva(); if(campOn) campSingola(); else cambia(); }
function campPronto(){ // impostazioni e pista della prossima gara. Le piste si cercano per nome: se una non c'è più se ne estrae un'altra
  var S = CAMP.S, k = -1; GIRI = S.g; formato = S.f; vel = S.v; VMAX = VEL[vel]; diff = S.d; scontri = !!S.s; bravi = S.b; scia = !!S.w; giorno = !!CAMP.o;
  function cerca(){ PISTE.forEach(function(q, i){ if(q.n === CAMP.L[CAMP.k]) k = i; }); }
  cerca(); if(k < 0){ CAMP.L[CAMP.k] = campEstrai(CAMP.L, 1)[0]; campSalva(); cerca(); } usaPista(k); daCapo();
}
function campSala(){ if(!campOn) return; if(CAMP.k >= CAMP.n) campSpegni(); else { campV = "podio"; campPronto(); } }
/* i bot sono sempre gli stessi. Se le persone occupano i posti restano fuori quelli messi peggio, e tornano quando un posto si libera */
function campBot(){
  if(!campOn || CAMP.k >= CAMP.n) return; var B = campClassifica(CAMP.k).filter(function(x){ return x.d.b; }).map(function(x){ return x.d; }).slice(0, Math.max(0, MAX - umani().length));
  P = P.filter(function(p){ return !p.bot || B.some(function(d){ return d.i === p.id; }); });
  B.forEach(function(d){ if(byId(d.i)) return; var libero = !P.some(function(q){ return q.c === d.c; }), p = nuovo(d.i, P.some(function(q){ return q.name.toLowerCase() === d.n.toLowerCase(); }) && botLibero() || d.n, true); if(libero) p.c = d.c; p.m = d.m; });
}
function campRango(B){ // chi sono i bot più bravi: a sorte all'inizio (l'ordine in D), poi gli stessi per tutto il campionato
  var n = 0; CAMP.D.forEach(function(d){ B.forEach(function(p){ if(p.id === d.i) p.rango = n++; }); }); B.forEach(function(p){ if(p.rango == null) p.rango = n++; });
}
function campCede(){ // chi lascia il posto a una persona appena arrivata
  var L = campClassifica(CAMP.k), i, p; for(i = L.length - 1; i >= 0; i--) if(L[i].d.b && (p = byId(L[i].d.i))){ P.splice(P.indexOf(p), 1); return; }
}
function campVia(){ campFatta = false; campFuori = []; } // parte una sessione
function campEsce(p){ if(campOn && fase === "gara" && sess === "gara" && p.fin && !p.wait) campFuori.push(p); } // ha tagliato il traguardo ed è uscito prima degli altri: i suoi punti restano
function campArrivo(){ // gara finita davvero: si danno i punti e si salva subito, anche se poi si spegne tutto
  if(!campOn || campFatta || CAMP.k >= CAMP.n) return; campFatta = true;
  var A = classifica().concat(campFuori.filter(function(p){ return !byId(p.id); })).map(function(p, i){ return {p:p, i:i}; }).sort(function(a, b){ return a.p.fin && b.p.fin ? a.p.fin - b.p.fin || a.i - b.i : a.p.fin ? -1 : b.p.fin ? 1 : a.i - b.i; }).slice(0, MAX), k = CAMP.k, j;
  A.forEach(function(a, i){ var p = a.p, d = campTrova(p); if(!d){ d = {p:[]}; for(j = 0; j < k; j++) d.p.push(0); CAMP.D.push(d); } d.i = p.id; d.n = p.name; d.b = p.bot ? 1 : 0; d.c = p.c; d.m = p.m; d.p[k] = i + 1; });
  CAMP.D.forEach(function(d){ if(!d.p[k]) d.p[k] = 0; }); CAMP.k++; campSalva();
}
function campAvanti(){ // dal podio alla classifica, o al campione dopo l'ultima gara
  if(!campOn || fase !== "fine" || sess !== "gara" || campV !== "podio") return;
  if(CAMP.k < CAMP.n){ campPronto(); campV = "classifica"; fineT = Date.now(); /* la moviola della gara dopo si prepara a classifica ferma: prima partiva mentre le righe si spostavano, e scattava */ } else campV = "campione";
  cambia();
}
function campMostra(){ return campOn && fase === "fine" && sess === "gara" && campV !== "podio"; }
function campStato(p){ // quello che serve ai telefoni
  if(!CAMP) return null; if(CAMP.z) return {id:CAMP.id, t:CAMP.t, z:1};
  var L = campClassifica(CAMP.k), io = 0, d = campTrova(p); L.forEach(function(x, i){ if(x.d === d) io = i; });
  return {id:CAMP.id, t:CAMP.t, n:CAMP.n, k:CAMP.k, on:campOn, a:campAttivo(), v:campV, pn:CAMP.L[CAMP.k] || "", s:L.slice(0, 4).map(function(x){ return [x.d.n, x.t]; }), io:d ? [io + 1, L[io].t] : null};
}
/* ---------- schermate della TV: classifica e campione. Ferme, tranne le righe che si spostano una volta sola e la coppa che entra ---------- */
function campAuto(d){ return '<canvas data-a="' + d.m + "," + d.c + '" width="128" height="88"></canvas>'; }
function campTarga(d, n){ return '<div class="pi" style="background-color:' + COL[d.c] + '">' + n + "</div>"; }
function campNome(n, max, f){ return ' style="font-size:' + Math.min(f, f * max / larghezza(n, f)).toFixed(2) + 'rem"'; }
function campPannello(giu){
  function quando(f){ var q = finN + campV; vista(function(){ if(campMostra() && finN + campV === q && $("#cam")) f(); }); } // suoni e movimenti quando la schermata si vede davvero
  var pan = $("#pan"), ult = campV === "campione", k = [finN, campV, pista, giorno, CAMP.t].join(), gia = campPannello.f === finN + campV, L = campClassifica(CAMP.k), n = L.length, h = "", e;
  if(!$("#cam") || campPannello.k !== k){ campPannello.k = k; campPannello.f = finN + campV; pannello.k = "";
    if(!ult){
      var prima = {}, sc = Math.min(1.5, 12 / n), mosse = CAMP.k > 1; campClassifica(CAMP.k - 1).forEach(function(x, i){ prima[x.d.i] = i; });
      h = '<h1 class="ti"><small>Campionato</small>Classifica dopo ' + (CAMP.k === 1 ? "una gara" : CAMP.k + " gare") + '</h1><div class="cl" style="width:' + (52 / sc).toFixed(2) + "rem;height:" + (n * 3.27).toFixed(2) + "rem;top:" + (12.6 + (39.24 - n * 3.27 * sc) / 2).toFixed(2) + "rem;transform:scale(" + sc.toFixed(3) + ')">' + L.map(function(x, i){
        var m = mosse && x.d.p.length > 1 ? prima[x.d.i] - i : 0, pt = x.u ? PUNTI[x.u - 1] || 0 : 0;
        return '<div class="cr' + (i ? "" : " p1") + '" data-y="' + (i * 3.27).toFixed(2) + '" style="transform:translateY(' + ((gia ? i : i + m) * 3.27).toFixed(2) + 'rem)">' + campTarga(x.d, i + 1) + '<span class="fr ' + (m > 0 ? "su" : m < 0 ? "gi" : "") + '">' + (m > 0 ? "▲ " + m : m < 0 ? "▼ " + -m : mosse ? "=" : "") + "</span>" + campAuto(x.d) + '<span class="no"' + campNome(x.d.n, 11, 1.65) + ">" + esc(x.d.n) + '</span><span class="pu' + (pt ? "" : " z") + '">' + (x.u ? (pt ? "+" : "") + pt : "assente") + '</span><span class="to">' + x.t + "</span></div>"; }).join("") +
        '</div><div class="dx"><small>Prossima gara, ' + (CAMP.k + 1) + " di " + CAMP.n + "</small><b>" + esc(PISTE[pista].n) + '</b><small>Difficoltà pista ' + PISTE[pista].lv + ' su 5</small><div class="mm"><canvas id="mappa" class="cambia" width="1000" height="620"></canvas></div><div class="st n' + CAMP.n + '">';
      for(e = 0; e < CAMP.n; e++) h += '<i class="' + (e < CAMP.k ? "f" : e === CAMP.k ? "o" : "") + '">' + (e + 1) + "</i>"; h += "</div><p>" + (GIRI === 1 ? "Un giro" : GIRI + " giri") + ", " + (giorno ? "di giorno" : "di notte") + "</p></div>";
    } else {
      var c = L[0], v = c.q[1], R = L.slice(3, 12);
      h = '<h1 class="ti ca"><small>Campione del mondo</small>' + esc(c.d.n) + '</h1><img class="cup" src="lib/coppa.webp?v=1" alt="">' + [0, 1, 2].filter(function(i){ return L[i]; }).map(function(i){ var x = L[i]; return (i ? '<div class="fo3 a' + (i + 1) + '" data-m="' + x.d.m + '" data-c="' + x.d.c + '" data-i="' + i + '"></div>' : "") + '<div class="tr t' + (i + 1) + '">' + campTarga(x.d, i + 1) + "<b>" + esc(x.d.n) + "</b><em>" + x.t + " punti" + (i || !v ? "" : v === 1 ? ", una vittoria" : ", " + v + " vittorie") + "</em></div>"; }).join("") +
        '<div class="re">' + R.map(function(x, i){ return '<div class="cr">' + campTarga(x.d, i + 4) + campAuto(x.d) + '<span class="no"' + campNome(x.d.n, 14, 1.4) + ">" + esc(x.d.n) + '</span><span class="to">' + x.t + "</span></div>"; }).join("") + "</div>";
    }
    pan.innerHTML = '<div class="notte"><i></i></div>' + LOGO + '<div id="esito" class="gara gia"><div id="cam"' + (gia ? "" : ' class="att"') + ">" + h + '</div></div><p class="giu"></p>';
    [].forEach.call(pan.querySelectorAll("#cam canvas[data-a]"), function(q){ var a = q.getAttribute("data-a").split(","); q.getContext("2d").drawImage(AUTO.fa(+a[0], +a[1], 4), 0, 0, 128, 88); });
    if(ult){ fotoPodio(); if(!gia) quando(function(){ $("#cam").className = "nu"; suono("podio"); speaker([VOCI.nome(L[0].d.n)].filter(Boolean), .35); }); }
    else { mostraMappa(); if(!gia) quando(function(){ suono("vince"); setTimeout(function(){ var r = document.querySelectorAll("#cam .cl .cr"); for(var i = 0; i < r.length; i++) r[i].style.transform = "translateY(" + r[i].getAttribute("data-y") + "rem)"; }, 900); }); }
  }
  pan.querySelector(".giu").innerHTML = giu;
}
