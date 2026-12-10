/* Senza dire: le carte. Ogni carta = parola da far indovinare + 5 parole vietate.
   Tre mazzi: f = Facili, m = Medie, t = Toste. Formato compatto: "PAROLA|vietata1,vietata2,vietata3,vietata4,vietata5" */
(function(){
const F = `SPIAGGIA|sabbia,mare,ombrellone,estate,asciugamano
GIRAFFA|collo,alta,macchie,africa,zoo
PIZZA|forno,margherita,napoli,mozzarella,pomodoro
SEMAFORO|rosso,verde,giallo,strada,incrocio
DENTISTA|denti,trapano,carie,studio,bocca
SCUOLA|maestra,banco,lezione,studenti,compiti
OMBRELLO|pioggia,aprire,bagnato,manico,riparo
GATTO|miagola,topo,felino,baffi,micio
PANETTIERE|pane,forno,mattina,farina,negozio
NEVE|bianca,fredda,inverno,fiocchi,sciare
CHITARRA|corde,suonare,strumento,musica,elettrica
TORTA|compleanno,candeline,dolce,fetta,crema
AEREO|volare,pilota,aeroporto,ali,viaggio
FRIGORIFERO|freddo,cucina,cibo,freezer,elettrodomestico
CALCIO|pallone,gol,squadra,partita,porta
LEONE|re,foresta,criniera,ruggito,felino
OSPEDALE|medico,malato,infermiera,letto,pronto soccorso
GELATO|cono,coppetta,freddo,gusti,estate
TRENO|binari,stazione,vagone,biglietto,viaggio
ALBERO|foglie,rami,tronco,radici,legno
CUSCINO|letto,dormire,testa,morbido,piume
SPAZZOLINO|denti,dentifricio,lavare,bagno,setole
POMPIERE|fuoco,incendio,spegnere,acqua,camion
LUNA|notte,cielo,piena,stelle,satellite
BICICLETTA|pedali,ruote,sella,catena,pedalare
CANE|abbaia,cuccia,osso,fedele,guinzaglio
MARE|acqua,onde,spiaggia,sale,pesci
CAFFÈ|tazzina,bar,espresso,moka,mattina
NATALE|babbo,regali,albero,dicembre,presepe
CINEMA|film,schermo,popcorn,biglietto,sala
FARFALLA|ali,colori,bruco,volare,insetto
MONTAGNA|neve,vetta,alta,scalare,sciare
LIBRO|pagine,leggere,storia,scrittore,biblioteca
PINGUINO|ghiaccio,polo,uccello,bianco,nero
MAESTRA|scuola,bambini,classe,insegnare,lavagna
SUPERMERCATO|spesa,carrello,cassa,scaffali,comprare
TELEFONO|chiamare,cellulare,squillare,numero,pronto
SOLE|caldo,giallo,luce,cielo,estate
CAMPANELLO|porta,suonare,casa,din don,citofono
OROLOGIO|ore,tempo,polso,lancette,minuti
PIRATA|nave,tesoro,benda,uncino,pappagallo
PANINO|pane,prosciutto,mangiare,imbottito,pranzo
CASTELLO|re,principessa,torre,mura,medievale
SCARPA|piede,camminare,laccio,tacco,paio
BANANA|gialla,frutto,scimmia,buccia,tropicale
ELEFANTE|proboscide,grande,africa,zanne,orecchie
VAMPIRO|sangue,denti,dracula,notte,aglio
OCCHIALI|vedere,lenti,naso,vista,sole
PARRUCCHIERE|capelli,taglio,forbici,piega,phon
SEDIA|sedersi,gambe,tavolo,schienale,legno
FANTASMA|lenzuolo,paura,spirito,castello,bu
COCCODRILLO|denti,palude,rettile,lacrime,verde
ZAINO|spalle,scuola,borsa,montagna,portare
BAGNO|doccia,water,vasca,lavandino,casa
CANDELA|cera,fiamma,luce,accendere,stoppino
RE|corona,regina,trono,castello,regno
MATITA|scrivere,gomma,punta,disegnare,temperino
UOVO|gallina,guscio,tuorlo,frittata,pasqua
SERPENTE|veleno,strisciare,lungo,sibilo,rettile
DOCCIA|acqua,lavarsi,bagno,sapone,box`;

const M = `ASTRONAUTA|spazio,luna,razzo,tuta,pianeta
MATRIMONIO|sposi,anello,chiesa,abito,invitati
MOKA|caffè,fornello,mattina,tazzina,bialetti
FARO|luce,mare,navi,torre,costa
NONNA|nipoti,anziana,mamma,cucina,vecchia
CAMPEGGIO|tenda,sacco a pelo,natura,fuoco,roulotte
PALESTRA|pesi,allenamento,muscoli,abbonamento,sport
DISCOTECA|ballare,musica,notte,dj,locale
VENEZIA|gondola,canali,laguna,carnevale,piazza san marco
POSTINO|lettere,posta,consegna,pacco,francobollo
SUOCERA|marito,moglie,mamma,parenti,matrimonio
TATUAGGIO|pelle,inchiostro,ago,disegno,tatuatore
ASCENSORE|piani,salire,scendere,bottone,palazzo
KARAOKE|cantare,microfono,canzone,testo,stonato
SUSHI|pesce,crudo,giappone,riso,bacchette
MAGO|trucco,cilindro,coniglio,bacchetta,magia
PARCHEGGIO|auto,posto,macchina,sosta,strisce
DIETA|dimagrire,chili,mangiare,peso,bilancia
SPOSA|matrimonio,abito,bianco,velo,marito
DOGANA|confine,passaporto,controllo,valigia,frontiera
AUTOSTRADA|casello,corsie,macchine,veloce,pedaggio
SCIOPERO|lavoro,sindacato,protesta,treni,fermi
COLOSSEO|roma,gladiatori,antico,anfiteatro,monumento
ZANZARA|puntura,estate,prurito,insetto,sangue
BARBIERE|barba,capelli,rasoio,taglio,uomo
CALENDARIO|giorni,mesi,anno,data,appeso
SVEGLIA|mattina,suonare,orario,dormire,alzarsi
CRUCIVERBA|parole,caselle,orizzontali,verticali,settimana enigmistica
OROSCOPO|segno,stelle,zodiaco,previsioni,ariete
VULCANO|lava,eruzione,etna,vesuvio,cratere
TELECOMANDO|televisione,canali,tasti,divano,cambiare
PRESEPE|natale,gesù,bue,asinello,statuine
CARNEVALE|maschere,coriandoli,costume,febbraio,festa
LAVATRICE|panni,lavare,bucato,detersivo,centrifuga
ARBITRO|fischietto,partita,cartellino,calcio,fallo
FORMICA|piccola,insetto,colonia,lavoro,cicala
BOWLING|birilli,palla,strike,pista,scarpe
NAVIGATORE|strada,gps,mappa,voce,svoltare
RISTORANTE|mangiare,cameriere,menu,conto,tavolo
PATENTE|guidare,esame,auto,scuola guida,punti
INFLUENCER|social,instagram,follower,post,sponsor
SELFIE|foto,telefono,faccia,scattare,sorridere
TERREMOTO|scosse,scala,crollo,tremare,magnitudo
PICNIC|prato,cestino,tovaglia,panini,pranzo
SOMMELIER|vino,degustare,bicchiere,cantina,annata
BIBLIOTECA|libri,silenzio,prestito,leggere,scaffali
MONOPATTINO|ruote,elettrico,città,manubrio,spingere
CAMERIERE|ristorante,servire,piatti,ordinazione,mancia
DINOSAURO|estinto,giurassico,fossili,preistoria,t-rex
PIGIAMA|dormire,notte,letto,vestito,pantaloni
FRECCIA|arco,bersaglio,punta,lanciare,cupido
TELEVENDITA|televisione,comprare,prodotto,offerta,telefonare
COMMERCIALISTA|tasse,conti,soldi,dichiarazione,partita iva
ACQUARIO|pesci,vasca,acqua,vetro,segno
SCALA|gradini,salire,scendere,pioli,piano
MUSEO|quadri,arte,mostra,opere,visita
BOLLETTA|pagare,luce,gas,conto,scadenza
FUNERALE|morto,chiesa,lutto,bara,nero
BRINDISI|bicchieri,cin cin,festa,alzare,spumante
CONDOMINIO|palazzo,vicini,riunione,amministratore,appartamenti`;

const T = `NOSTALGIA|passato,ricordi,mancare,tristezza,casa
GELOSIA|fidanzato,possessivo,invidia,amore,tradimento
PROCRASTINARE|rimandare,dopo,domani,pigrizia,fare
DÉJÀ VU|già visto,sensazione,francese,memoria,ripetere
KARMA|destino,azioni,tornare,buddhismo,giustizia
IMBARAZZO|vergogna,rosso,situazione,disagio,figuraccia
SARCASMO|ironia,battuta,contrario,tono,cattivo
LUNEDÌ|settimana,giorno,lavoro,inizio,domenica
GHOSTING|sparire,chat,rispondere,fantasma,frequentarsi
FRIENDZONE|amici,amore,ricambiato,rifiuto,zona
SPOILER|finale,film,serie,rovinare,anticipare
INSONNIA|dormire,notte,sveglio,letto,pecore
BUROCRAZIA|documenti,uffici,moduli,lento,fila
APERITIVO|spritz,stuzzichini,sera,bere,happy hour
OTTIMISMO|positivo,bicchiere,pieno,speranza,pessimismo
CRISI DI MEZZA ETÀ|quarant'anni,cambiare,macchina,età,giovane
ALIBI|delitto,prova,innocente,dove eri,polizia
ECO|montagna,ripetere,voce,rimbombo,suono
SCARAMANZIA|portafortuna,corna,sfortuna,gatto nero,superstizione
PAPARAZZO|foto,vip,giornale,gossip,fotografo
NEPOTISMO|parenti,raccomandazione,figli,lavoro,favorire
SOLITUDINE|soli,nessuno,compagnia,isolato,triste
ADRENALINA|paura,brivido,cuore,estremo,ormone
EQUILIBRIO|cadere,bilancia,stabile,funambolo,pari
TRAFFICO|macchine,coda,clacson,strada,ora di punta
NOIA|annoiarsi,niente,fare,sbadiglio,tempo
RIMORSO|pentirsi,colpa,coscienza,errore,rimpianto
VERTIGINI|altezza,giramento,testa,cadere,paura
TOMBOLA|numeri,cartella,natale,ambo,cinquina
SCARABEO|parole,lettere,tabellone,gioco,punti
CANDID CAMERA|scherzo,telecamera,nascosta,televisione,vittima
TELEPATIA|mente,pensiero,leggere,comunicare,poteri
TIMIDEZZA|vergogna,arrossire,parlare,introverso,paura
QUARANTENA|isolamento,virus,casa,giorni,chiusi
FORMICOLIO|piede,addormentato,braccio,pizzicare,gamba
SOPRAMMOBILE|mensola,polvere,regalo,inutile,statuina
SINGHIOZZO|hic,spavento,acqua,diaframma,respirare
TORCICOLLO|collo,dolore,girare,dormire,cuscino
MAL DI MARE|nausea,barca,onde,vomitare,traghetto
AUTOGOL|porta,propria,calcio,sbagliare,gol
BLACKOUT|luce,corrente,buio,elettricità,saltare
COPIONE|attore,battute,teatro,film,recitare
FIGURACCIA|vergogna,brutta,errore,imbarazzo,fare
BRUNCH|colazione,pranzo,domenica,uova,tardi
STAGISTA|stage,lavoro,giovane,gratis,ufficio
OROLOGIO BIOLOGICO|figli,età,donna,tempo,ticchettio
PASSAPAROLA|dire,voce,amici,pubblicità,bocca
TELENOVELA|puntate,soap,amore,episodi,brasile
CALCETTO|calcio,cinque,amici,campo,giovedì
PENNICHELLA|dormire,pomeriggio,pranzo,riposino,divano`;

const parse = (src, lv) => src.trim().split("\n").map(r => { const [w, b] = r.split("|"); return {w:w.trim(), b:b.split(",").map(x => x.trim()), lv}; });
window.SD_CARTE = [...parse(F, "f"), ...parse(M, "m"), ...parse(T, "t")];
})();
