/* GP DI·VANO: i piloti della presentazione in griglia, solo sulla TV (tv.html). Filmati brevi già pronti, uno per colore (lib/piloti/N.mp4, N = indice in AUTO.col), con l'ultima immagine a parte (N.jpg).
   Regola: devono pesare zero sulla gara. Si scaricano uno alla volta mentre si aspetta in sala, c'è un solo <video> riusato, prima del via si libera tutto.
   Se il filmato non parte entro un attimo, o la TV perde troppi fotogrammi, resta l'immagine ferma che si avvicina piano. Solo sintassi vecchia. */
window.PILOTI = (function(){
  var V = "?v=1", foto = {}, film = {}, coda = [], corre = false, video = null, lento = false, posso = function(){ return true; };
  function via(c, t){ return "lib/piloti/" + c + "." + t + V; }
  function prossimo(){
    if(corre || !coda.length) return;
    if(!posso()){ corre = true; setTimeout(function(){ corre = false; prossimo(); }, 2000); return; }
    var x = coda.shift(), c = x[0], t = x[1], m = t === "jpg" ? foto : film; if(m[c] || (t === "mp4" && lento)){ prossimo(); return; }
    corre = true; function poi(){ corre = false; prossimo(); }
    if(t === "jpg"){ var i = new Image(); i.onload = function(){ foto[c] = i; poi(); }; i.onerror = poi; i.src = via(c, t); return; }
    var giro = libere; fetch(via(c, t)).then(function(r){ if(!r.ok) throw 0; return r.blob(); }).then(function(b){ if(giro === libere) film[c] = URL.createObjectURL(b); }).catch(function(){}).then(poi);
  }
  var libere = 0, car = false;
  /* colori in gioco: prima tutte le immagini, poi i filmati */
  function prepara(colori, quando){
    if(!car && document.fonts && document.fonts.load){ car = true; document.fonts.load("900 20px GrigliaNome"); document.fonts.load("20px GrigliaCorsivo"); } // i caratteri servono già pronti: il nome si misura appena compare
    if(quando) posso = quando; coda = [];
    colori.forEach(function(c){ if(!foto[c]) coda.push([c, "jpg"]); }); if(!lento) colori.forEach(function(c){ if(!film[c]) coda.push([c, "mp4"]); });
    prossimo();
  }
  function pronti(colori){ return colori.every(function(c){ return foto[c]; }); }
  function giudica(){ // com'è andato il filmato precedente
    if(!video || lento || !video.getVideoPlaybackQuality) return; var q = video.getVideoPlaybackQuality(); if(q.totalVideoFrames > 24 && q.droppedVideoFrames / q.totalVideoFrames > .3) lento = true;
  }
  /* mette il pilota di colore c dentro e; il filmato solo se è già scaricato e se mosso */
  function mostra(e, c, mosso){
    giudica(); var f = document.createElement("div"); f.className = "ferma"; if(foto[c]) f.style.backgroundImage = "url(" + via(c, "jpg") + ")"; e.appendChild(f);
    if(!mosso || lento || !film[c]){ f.className = "ferma si"; return false; }
    if(!video){ video = document.createElement("video"); video.muted = true; video.setAttribute("muted", ""); video.setAttribute("playsinline", ""); video.preload = "auto"; video.disablePictureInPicture = true; }
    var v = video, fatto = false; v.className = ""; e.appendChild(v);
    function ferma(){ if(fatto) return; fatto = true; lento = true; f.className = "ferma si"; try{ v.pause(); }catch(x){} if(v.parentNode === e) e.removeChild(v); }
    v.onplaying = function(){ if(fatto) return; fatto = true; v.className = "si"; }; v.onerror = ferma; v.src = film[c];
    var p = v.play(); if(p && p.catch) p.catch(function(){ if(v.parentNode === e) ferma(); });
    setTimeout(function(){ if(v.parentNode === e) ferma(); }, 1200);
    return true;
  }
  function libera(){
    giudica(); libere++; coda = [];
    if(video){ video.onplaying = video.onerror = null; try{ video.pause(); video.removeAttribute("src"); video.load(); }catch(e){} if(video.parentNode) video.parentNode.removeChild(video); video = null; }
    for(var c in film) URL.revokeObjectURL(film[c]); film = {}; foto = {};
  }
  return {prepara:prepara, pronti:pronti, mostra:mostra, libera:libera, stato:function(){ return {lento:lento, film:Object.keys(film).length, foto:Object.keys(foto).length, coda:coda.length}; }};
})();
