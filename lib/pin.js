/* PIN di AfterDinner: quello di Samu (sviluppatore) sta in ogni pagina (PIN_HASH); qui ci sono i 10 PIN «tester» (22/12),
   uno per persona. Il tester apre home e creazione partite. La posizione nella lista è il numero del tester.
   Dal 25/12 Samu li elimina o ne cambia il codice da statistiche.html?tester: le sue modifiche stanno nel servizio delle stanze
   (stanze/worker.js, /tester) e qui sotto coprono, posto per posto, i codici di partenza. Ogni telefono tiene l'ultima copia (ad.tester):
   se il servizio non risponde vale quella, e senza copia valgono i codici di partenza. Per spegnerli tutti: TESTER_ATTIVO = false.
   Si salva solo lo SHA-256. */
const TESTER_ATTIVO = true;
const TESTER_HASHES = [
  "0a4e3e70597a358b9447fa8a647aadf5b76dde95c8e4ab02e5f8cee6caa1cd28",
  "307fbf6a9dce8cfea50a88c7636ba44021ddb8a75b478b561890eae635a46b92",
  "0a6ac7af764df6ddd78b15dcc676dd10865d942e576b2c3b3cf88581e31d2c23",
  "716f129dc3414142805c606e71e6f3e08227b428f0b87fe386f8ec95d65f2201",
  "97f2f9fe286a15e921dcd596f1e5dbdbbaf83fb31e7e4d7708e114454153985e",
  "0b8c4c7c81ac3255024f978a24c4c63bb034cc40ed2fe51dec83cb28c8785a87",
  "6cc6eefb674286f7d1a0e4adaa840670dafa7870f77c7d6d73d5924c44ce3bff",
  "3a1e774a8ea4f3f402fb14450653c20d4643489b3bd77e8cc22690b879a41635",
  "33d1b80a149c66dd3e9b6f9d98a73b0181d5edf36771800847064d0afa5f7a71",
  "207c5a6165832f17b94c979da5b0ad45af259cfd24013749fe228bde6e0cd759"
];
const TESTER_BASE = TESTER_HASHES.slice(), TESTER_DATE = {}; // TESTER_DATE: numero -> quando Samu ha toccato quel posto
let adTesterServizio = "https://afterdinner-stanze.samu-farenga.workers.dev/tester", adTesterT = 0, adTesterP = null;
const adTesterProva = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
if(adTesterProva) adTesterServizio = window.ADRISERVA ? "http://" + window.ADRISERVA + "/tester" : ""; // in locale solo per le prove
function adTesterApplica(o){
  if(!o || typeof o !== "object") return false;
  for(let i = 0; i < TESTER_BASE.length; i++){ const x = o[i + 1], ok = x && typeof x.h === "string"; TESTER_HASHES[i] = ok ? x.h : TESTER_BASE[i]; if(ok) TESTER_DATE[i + 1] = Number(x.t) || 0; else delete TESTER_DATE[i + 1]; }
  return true;
}
function adTesterSalva(o){ if(!adTesterApplica(o)) return false; try{ localStorage.setItem("ad.tester", JSON.stringify(o)); }catch(e){} if(typeof window.adTesterNuovo === "function") window.adTesterNuovo(); return true; }
try{ adTesterApplica(JSON.parse(localStorage.getItem("ad.tester"))); }catch(e){}
/* rilegge l'elenco; dà true se il servizio ha risposto. pausa = millisecondi minimi dall'ultima lettura */
function adTesterLeggi(pausa){
  if(!adTesterServizio || !window.fetch) return Promise.resolve(false);
  if(adTesterP) return adTesterP;
  if(pausa && Date.now() - adTesterT < pausa) return Promise.resolve(false);
  adTesterT = Date.now();
  const p = Promise.race([
    fetch(adTesterServizio, {cache:"no-store"}).then(function(r){ return r.ok ? r.json() : null; }),
    new Promise(function(ok){ setTimeout(ok, 5000, null); })
  ]).then(function(j){ return !!j && adTesterSalva(j.tester); }).catch(function(){ return false; });
  adTesterP = p; p.then(function(){ adTesterP = null; });
  return p;
}
function adTesterN(h){ if(h === undefined){ try{ h = localStorage.getItem("ad.host"); }catch(e){} } return TESTER_ATTIVO && h ? TESTER_HASHES.indexOf(h) + 1 : 0; } // 1-10, 0 = non è un tester
function adPinOk(h, hostHash){ return !!h && (h === hostHash || adTesterN(h) > 0); }
function adIsTester(){ return adTesterN() > 0; }
/* chi controlla: i telefoni entrati con un codice tester (all'apertura, quando tornano sull'app, ogni 5 minuti) e le TV, solo all'apertura.
   Chi è già in una partita la finisce: il codice conta alla home e all'apertura di un gioco. */
(function(){
  const ADHOST = "318aee3fed8c9d040d35a7fc1fa776fb31303833aa2de885354ddf3d44d8fb69"; // come PIN_HASH in index.html
  const tv = /\/tv(-[a-z]+)?\.html$/.test(location.pathname);
  const mio = function(){ try{ const h = localStorage.getItem("ad.host"); return !!h && h !== ADHOST; }catch(e){ return false; } };
  if(tv){ adTesterLeggi(); return; }
  const guarda = function(){ if(document.visibilityState === "visible" && mio()) adTesterLeggi(6e4); };
  guarda(); document.addEventListener("visibilitychange", guarda); setInterval(guarda, 3e5);
})();
