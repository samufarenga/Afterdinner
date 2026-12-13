/* PIN di AfterDinner: quello dell'host sta in ogni pagina (PIN_HASH); qui c'è il PIN «tester».
   Il tester apre home e creazione partite come l'host. Per disattivarlo: TESTER_ATTIVO = false
   (chi l'ha usato torna alla schermata «Per giocare serve un invito"). Si salva solo lo SHA-256. */
const TESTER_ATTIVO = true;
const TESTER_HASH = "0a4e3e70597a358b9447fa8a647aadf5b76dde95c8e4ab02e5f8cee6caa1cd28";
function adPinOk(h, hostHash){ return !!h && (h === hostHash || (TESTER_ATTIVO && h === TESTER_HASH)); }
function adIsTester(){ try{ return TESTER_ATTIVO && localStorage.getItem("ad.host") === TESTER_HASH; }catch(e){ return false; } }
