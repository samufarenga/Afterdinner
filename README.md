# AfterDinner

Giochi da fare in serata con gli amici, da telefono.

- **Lampo**: un telefono da passarsi di mano.
- **Porcellino** (18+): domande piccanti, un telefono o tutti i telefoni. File: `porcellino.html` e `porcellino-domande.js`.
- **Termometro**: in 2 insieme o in 4 a coppie, un telefono o ognuno il suo. Frasi in `termometro-frasi.js` (anche modalità Hot 18+). File: `termometro.html`.
- **Senza dire**: a squadre, da 4 a 12, con più telefoni (ognuno il suo o più persone sullo stesso). Carte in `senzadire-parole.js`. File: `senzadire.html`.
- **Stima** (in arrivo, non ancora avviabile dalla vetrina): una domanda, un numero a testa, punti in proporzione all'errore. File: `stima.html` e `stima-domande.js`.
- **Fronte**: da 3 a 10 con un telefono sulla fronte, inclinazione giù = giusta, su = passo. File: `fronte.html` e `fronte-parole.js` (500 parole, 9 categorie).
- **L'Intruso**: da 4 a 10, un telefono che gira o uno a testa. Tutti leggono la stessa parola tranne uno. File: `intruso.html` e `intruso-parole.js` (500 parole, 10 temi).
- **Quizzami** (beta): cultura generale, 8 argomenti e 3 livelli, a squadre (un telefono per squadra o uno a testa) o ognuno per sé. File: `quiz.html` e `quiz-domande.js`.
- **Scarabocchi**: tutti i telefoni. L'host apre la stanza e mostra il QR; gli amici lo inquadrano ed entrano dal browser, senza account e senza installare niente.

Tutto è in `index.html`. I telefoni si collegano tra loro con PeerJS (`lib/peerjs.min.js`), il QR lo disegna `lib/qrcode.js`.
Per provare più telefoni su un solo computer: apri `index.html?local` in più schede.
