# Il cancello

Gira su Cloudflare (piano gratuito) davanti ai file del sito: controlla chi entra e poi consegna i giochi. GitHub Pages lo ignora.

- `worker.js` controllo e consegna · `pagine.js` schermate di ingresso e TV · `../wrangler.jsonc` configurazione · `../.assetsignore` file da non pubblicare.
- Unica cosa da impostare nel pannello Cloudflare: il segreto `PIN_SVILUPPATORE`, da 6 a 12 cifre, di tipo **Secret**. Senza, il sito resta chiuso. Mai scriverlo nel codice.
- Codici tester: li crea il server, si leggono nella schermata Tester. Per toglierne uno: `""` al suo posto in `lib/pin.js`.
- Nuovo gioco col QR: basta la riga in GIOCHI di `lib/entra.js`.
- Se cambi la funzione `adatta`, alza `VERSIONE`.
- App della TV (`tv.apk`): apre solo l'indirizzo scritto in `app-tv/src/it/afterdinner/tv/Tv.java`. Al cambio: `SITO` = nuovo indirizzo, `CARTELLA` = `"/"`, versione 2 con la stessa firma, e reinstallarla sulla TV sopra la vecchia.
- Prima di rendere privato il repo: verificare che Cloudflare pubblichi ancora dopo un push.
