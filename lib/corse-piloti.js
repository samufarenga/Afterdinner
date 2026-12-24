/* GP DI·VANO: i piloti della presentazione in griglia, solo sulla TV (tv.html). Filmati brevi già pronti, uno per colore (lib/piloti/N.mp4, N = indice in AUTO.col), con l'ultima immagine a parte (N.jpg).
   Regola: devono pesare zero sulla gara. Si scaricano uno alla volta mentre si aspetta in sala, c'è un solo <video> riusato, prima del via si libera tutto.
   Chi ha mandato il viso (lib/volto, fatto sul suo telefono) ha un'immagine ferma col casco sotto il braccio (vN.jpg) e la testa disegnata sopra: niente filmato, perché il viso non può girare col corpo (Samu 23/12).
   Mentre la TV apre il filmato si vede il suo primo fotogramma (iN.jpg): così una partenza lenta non si nota. Se proprio non parte, arriva l'immagine finale che si avvicina piano.
   Un filmato andato male non toglie gli altri: prima bastava un solo ritardo e i piloti restavano fermi fino alla chiusura del gioco (Samu, 24/12). Dopo due di fila ci si ferma, ma solo per quella griglia. Solo sintassi vecchia. */
window.PILOTI = (function(){
  var V = "?v=3", foto = {}, inizi = {}, film = {}, coda = [], corre = false, video = null, lento = false, male = 0, turno = 0, parte = 0, q1 = null, diario = [], posso = function(){ return true; };
  function via(c, t){ return "lib/piloti/" + c + "." + t + V; }
  function prossimo(){
    if(corre || !coda.length) return;
    if(!posso()){ corre = true; setTimeout(function(){ corre = false; prossimo(); }, 2000); return; }
    var x = coda.shift(), c = x[0], t = x[1], m = t === "jpg" ? foto : t === "mp4" ? film : inizi; if(m[c] || (t !== "jpg" && lento)){ prossimo(); return; }
    corre = true; function poi(){ corre = false; prossimo(); }
    if(t !== "mp4"){ var i = new Image(); i.className = "ferma"; i.decoding = "sync"; i.alt = ""; i.onload = function(){ m[c] = i; poi(); }; i.onerror = poi; i.src = via(t === "jpg" ? c : "i" + c, "jpg"); return; }
    var giro = libere; fetch(via(c, t)).then(function(r){ if(!r.ok) throw 0; return r.blob(); }).then(function(b){ if(giro === libere) film[c] = URL.createObjectURL(b); }).catch(function(){}).then(poi);
  }
  var libere = 0, car = false;
  /* colori in gioco: prima tutte le immagini, poi i filmati. mossi = chi si vedrà davvero in movimento, se già si sa */
  function prepara(colori, quando, mossi){
    if(!car && document.fonts && document.fonts.load){ car = true; document.fonts.load("900 20px GrigliaNome"); document.fonts.load("20px GrigliaCorsivo"); } // i caratteri servono già pronti: il nome si misura appena compare
    if(quando) posso = quando; coda = []; for(var x in film) if(colori.map(String).indexOf(x) < 0){ URL.revokeObjectURL(film[x]); delete film[x]; } // chi cambia colore dieci volte non riempie la memoria della TV
    colori.forEach(function(c){ if(!foto[c]) coda.push([c, "jpg"]); }); if(!lento) (mossi || colori).forEach(function(c){ if(/^v/.test(c)) return; if(!inizi[c]) coda.push([c, "inizio"]); if(!film[c]) coda.push([c, "mp4"]); });
    prossimo();
  }
  function pronti(colori){ return colori.every(function(c){ return foto[c]; }); }
  /* quanto manca ai piloti della prossima griglia: immagini e filmati ancora in coda */
  function resta(){ return coda.length + corre ? (coda.length + 1) / 20 : 0; }
  function filmati(colori){ return lento || colori.every(function(c){ return /^v/.test(c) || film[c]; }); }
  function giudica(){ // com'è andato il filmato precedente, contando da un secondo dopo la partenza: all'inizio qualche fotogramma si perde sempre
    if(!q1 || !video || !video.getVideoPlaybackQuality) return; var q = video.getVideoPlaybackQuality(), n = q.totalVideoFrames - q1[0], k = q.droppedVideoFrames - q1[1]; q1 = null;
    if(n < 24) return; male = k / n > .4 ? male + 1 : 0; diario[diario.length - 1] += ", persi " + k + " su " + n;
  }
  /* il viso: tre riquadri affiancati (colori, trasparenza, controluce). Il controluce prende il colore dell'auto. ZONA uguale in lib/volto/volto.mjs, in misure del filmato 1280x544 */
  var ZONA = {x:729, y:0, w:300, h:260};
  function tinta(h){ var l = [1, 3, 5].map(function(i){ var v = parseInt(h.substr(i, 2), 16) / 255; return Math.pow(v, 2.2); }), m = Math.max(l[0], l[1], l[2], .01); return l.map(function(v){ return Math.max(v / m, .02) * .8; }); }
  function testa(im, h){ if(im._t && im._h === h) return im._t; // già pronta (viso): farla mentre si passa da un pilota all'altro dava uno scatto
    var w = im.naturalWidth / 3 | 0, a = im.naturalHeight, t = document.createElement("canvas"), x, d, o, i, y, n, c = tinta(h), W = w * 3; t.width = W; t.height = a; x = t.getContext("2d"); x.drawImage(im, 0, 0); d = x.getImageData(0, 0, W, a).data;
    t.width = w; t.height = a; o = x.createImageData(w, a);
    for(y = 0; y < a; y++) for(n = 0; n < w; n++){ i = (y * w + n) * 4; var j = (y * W + n) * 4, k = d[j + w * 8] / 255, e, q; k *= k; for(e = 0; e < 3; e++){ q = d[j + e] / 255; o.data[i + e] = 255 * Math.min(1, Math.sqrt(q * q + k * c[e])); } o.data[i + 3] = Math.max(0, Math.min(255, (d[j + w * 4] - 8) * 1.066)); }
    x.putImageData(o, 0, 0); t.className = "viso"; t.style.cssText = "left:" + ZONA.x / 12.8 + "rem;top:" + ZONA.y / 12.8 + "rem;width:" + ZONA.w / 12.8 + "rem;height:" + ZONA.h / 12.8 + "rem"; im._t = t; im._h = h; return t;
  }
  /* apre in anticipo l'immagine del prossimo pilota, mentre si vede quello prima */
  function scalda(c){ apri(foto[c], function(){}); if(film[c]) apri(inizi[c], function(){}); }
  function apri(im, poi){ if(!im || !im.decode) return poi(); im.decode().then(poi, poi); }
  /* mette il pilota c (colore, o "v" + colore se ha il viso) dentro e; il filmato solo se è già scaricato e se mosso.
     vista() quando è davvero pronto: immagine aperta, oppure filmato partito (o fallito, e allora c'è l'immagine) */
  function mostra(e, c, mosso, viso, h, vista){
    var z = null; if(viso && foto[c]) try{ z = testa(viso, h); }catch(x){} // senza il suo pilota sotto, la testa da sola non si mostra
    if(!z && /^v/.test(c)){ c = c.slice(1); foto[c] = foto[c] || 1; } // il viso non si apre: meglio il casco in testa che un corpo senza testa
    if(z){ mosso = false; var s = document.createElement("div"); s.className = "insieme"; e.appendChild(s); e = s; }
    var va = metti(e, c, mosso, vista || function(){}); if(z){ e.appendChild(z); z.className = "viso si"; } return va;
  }
  function metti(e, c, mosso, vista){
    giudica(); var im = foto[c] && foto[c].src ? foto[c] : null, f = im || document.createElement("div"); f.className = "ferma"; if(!im && foto[c]) f.style.backgroundImage = "url(" + via(c, "jpg") + ")"; e.appendChild(f);
    var mio = ++turno, v, pi = inizi[c], detto = false, chiuso = false, t0 = Date.now(); parte = 0;
    if(!mosso || lento || male > 1 || !film[c]){ if(mosso) diario.push(film[c] ? "fermo" : "non scaricato"); f.className = "ferma si"; apri(im, vista); return false; }
    if(!video){ video = document.createElement("video"); video.muted = true; video.setAttribute("muted", ""); video.setAttribute("playsinline", ""); video.preload = "auto"; video.disablePictureInPicture = true; }
    v = video; v.className = ""; if(pi){ pi.className = "ferma inizio"; e.appendChild(pi); } e.appendChild(v);
    function mostrato(){ if(!detto){ detto = true; vista(); } }
    function qui(){ return !chiuso && mio === turno && v.parentNode === e; }
    function ferma(){ if(!qui()) return; chiuso = true; male++; diario.push("non partito"); f.className = "ferma si"; e.appendChild(f); try{ v.pause(); }catch(x){} e.removeChild(v); if(detto) return; apri(im, mostrato); }
    function partito(){ if(!qui()) return; chiuso = true; parte = Date.now(); diario.push("partito in " + (parte - t0) + " ms"); v.className = "si"; mostrato(); setTimeout(function(){ if(mio === turno && video === v && v.getVideoPlaybackQuality){ var q = v.getVideoPlaybackQuality(); q1 = [q.totalVideoFrames, q.droppedVideoFrames]; } }, 1000); }
    v.onplaying = partito; v.onerror = ferma; v.src = film[c];
    var p = v.play(); if(p && p.catch) p.catch(ferma);
    if(pi) setTimeout(function(){ if(qui()) apri(pi, mostrato); }, 700); // la scena non aspetta il filmato: comincia dal primo fotogramma, fermo
    setTimeout(ferma, pi ? 3000 : 1200);
    return true;
  }
  /* sotto la barra di caricamento: immagini aperte e disegnate una volta, senza filmato */
  function prova(e, c, viso, h){
    var im = foto[c], z = null, s; if(!im || !im.src) return; if(viso) try{ z = testa(viso, h); }catch(x){}
    if(z){ s = document.createElement("div"); s.className = "insieme"; e.appendChild(s); e = s; } im.className = "ferma si"; e.appendChild(im); if(z){ z.className = "viso si"; e.appendChild(z); } if(film[c] && inizi[c]){ inizi[c].className = "ferma inizio"; e.appendChild(inizi[c]); }
  }
  /* quanti millesimi mancano perché il filmato in scena sia andato avanti di s secondi: se è partito tardi il pilota resta un po' di più */
  function manca(s){ return parte ? Math.max(0, Math.min(2500, parte + s * 1000 - Date.now())) : 0; }
  function nota(){ return diario.length ? "Piloti: " + diario.slice(-4).join(" · ") : ""; }
  function libera(){
    giudica(); libere++; coda = []; male = parte = 0; turno++; q1 = null;
    if(video){ video.onplaying = video.onerror = null; try{ video.pause(); video.removeAttribute("src"); video.load(); }catch(e){} if(video.parentNode) video.parentNode.removeChild(video); video = null; }
    for(var c in film) URL.revokeObjectURL(film[c]); film = {}; foto = {}; inizi = {};
  }
  function viso(im, h){ if(im._t && im._h === h) return false; try{ testa(im, h); }catch(x){ return false; } return true; } // vero se ha lavorato: una testa per volta
  return {resta:resta, prova:prova, viso:viso, scalda:scalda, fermi:function(){ lento = true; }, /* TV lenta: solo immagini ferme */  prepara:prepara, pronti:pronti, filmati:filmati, manca:manca, nota:nota, mostra:mostra, libera:libera, stato:function(){ return {lento:lento, film:Object.keys(film).length, foto:Object.keys(foto).length, coda:coda.length}; }};
})();
