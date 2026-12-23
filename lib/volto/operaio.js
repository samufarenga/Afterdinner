/* il viso del pilota fuori dalla pagina: volante.html lo apre, manda la foto, riceve il disegno e lo chiude (così si libera anche la memoria).
   Worker classico e non «module»: MediaPipe carica il suo wasm con importScripts */
onmessage = e => import("./volto.mjs?v=2").then(M => M.volto(e.data)).then(r => postMessage(r), x => postMessage({guasto:String(x && x.message || x)}));
