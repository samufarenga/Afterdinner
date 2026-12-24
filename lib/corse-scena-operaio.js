/* Disegna le anteprime delle piste di GP DI·VANO fuori dalla pagina (Worker): sulla TV disegnarle nella pagina bloccava tutto a ogni pista che si scorreva, circa 20 fps sulla TCL (Samu, 23/12).
   Lo stesso disegno della gara: lib/corse-piste.js e lib/corse-scena.js, passati nell'indirizzo con la loro versione. Solo sintassi vecchia */
self.window = self; self.document = {createElement:function(){ return new OffscreenCanvas(1, 1); }};
importScripts.apply(self, decodeURIComponent(self.location.hash.slice(1)).split("|"));
onmessage = function(e){ var m = e.data, G = CORSE.geo(m.pista), c, b;
  if(!m.w){ postMessage({pista:m.pista, geo:G}); return; } // solo la forma, calcolata prima che serva
  if(m.piena){ c = new OffscreenCanvas(m.w, m.h); SCENA(c.getContext("2d", {willReadFrequently:true, alpha:false}), m.w, G, {giorno:m.giorno}); b = c.transferToImageBitmap(); postMessage({pista:m.pista, geo:G, piena:m.piena, img:b}, [b]); return; } // la pista vera della gara, già pronta quando si parte
  c = new OffscreenCanvas(m.w, m.h); SCENA(c.getContext("2d", {willReadFrequently:true}), m.w, G, {solo:true, giorno:m.giorno}); // willReadFrequently: disegna il processore, la scheda grafica resta alla pagina
  b = c.transferToImageBitmap(); postMessage({pista:m.pista, geo:G, k:m.k, img:b}, [b]); };
