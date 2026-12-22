/* PIN di AfterDinner: quello di Samu (sviluppatore) sta in ogni pagina (PIN_HASH); qui ci sono i 10 PIN «tester» (22/12),
   uno per persona. Il tester apre home e creazione partite. La posizione nella lista è il numero del tester.
   Per togliere un tester: mettere "" al posto del suo codice (non cancellare la riga, o cambiano i numeri degli altri);
   torna alla schermata «Per giocare serve un invito». Per spegnerli tutti: TESTER_ATTIVO = false.
   Si salva solo lo SHA-256. I PIN e i nomi si vedono in statistiche.html?tester. */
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
function adTesterN(h){ if(h === undefined){ try{ h = localStorage.getItem("ad.host"); }catch(e){} } return TESTER_ATTIVO && h ? TESTER_HASHES.indexOf(h) + 1 : 0; } // 1-10, 0 = non è un tester
function adPinOk(h, hostHash){ return !!h && (h === hostHash || adTesterN(h) > 0); }
function adIsTester(){ return adTesterN() > 0; }
