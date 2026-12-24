/* Le piste di Racing: forma, linea ideale e velocità giuste. Usate dalla TV (tv.html) e dal telefono (volante.html, per la miniatura).
   Solo sintassi vecchia: gira anche sui browser delle TV.
   Ogni pista è un poligono di spigoli [x, y, raggio] in un campo 1600x900: tratti dritti e curve ad arco, come un circuito vero. Il primo punto è il traguardo.
   Al via si va SEMPRE da sinistra verso destra (Samu, 23/12): il secondo punto sta a destra del primo.
   La colonna a sinistra è della classifica; la pista riempie tutto il resto, senza zone vuote (Samu, 22/12). Le piste sono disegnate per una colonna di 384:
   da quando è più stretta (SX) vengono allargate da sole verso sinistra; in altezza riempivano già lo schermo.
   Regole per disegnarne una nuova (le controlla /mnt/project-files/corse/strumenti/piste.cjs): corsie su una griglia di 153x150 da (455,75) a (1525,825),
   raggio almeno 75, 148 tra due tratti vicini, 520 di rettilineo prima del traguardo. ponti: una cifra per ogni incrocio, nell'ordine in cui lo si incontra dal via:
   1 = sta sopra il primo passaggio, 2 = il secondo. Chi sta sopra deve essere dritto; lo stesso tratto non può stare sopra e poi sotto a meno di 300.
   lv: quanto è difficile il tracciato, da 1 a 5 (Samu, 23/12). Non c'entra con la «difficoltà» della partita. Valore fisso, misurato con /mnt/project-files/corse/difficolta-piste/:
   curve per chilometro, cambi di direzione, curve strette, raggio, quanto perde e quanto tocca i muri un bot scarso. Da rimisurare se il tracciato cambia.
   Ordine: due nuove e una vecchia, coi ponti sparsi (Samu, 22/12). La prima è quella proposta all'inizio.
   Monza (Samu, 24/12) è l'ultima: ricalca il circuito vero, percorso al contrario per rispettare il verso di tutte. È lunga la metà delle altre e lascia vuoto l'angolo in alto a destra: è voluto. */
window.CORSE = (function(){
  var W = 1600, H = 900, SX = 148, LARGA = 49, MURO = 67;
  var PISTE = [
    {n:"Arena", lv:2, d:"Onde a sinistra, ponti gemelli a destra", ponti:"1121", p:[[1079,825,0],[1215,825,91],[1223,83,79],[1070,67,78],[1062,226,79],[912,227,75],[911,70,76],[760,69,75],[759,222,75],[612,222,75],[608,75,75],[452,56,79],[461,368,132],[1528,388,90],[1536,49,77],[1371,119,91],[1363,855,84],[1531,785,77],[1518,535,112],[767,525,83],[756,669,75],[606,681,76],[608,525,75],[454,519,75],[456,825,79]]},
    {n:"Scogliera", lv:4, d:"Onde a sinistra, strapiombo a destra", p:[[1410,825,0],[1540,825,77],[1527,671,75],[1220,668,99],[1276,481,110],[1364,458,101],[1384,445,89],[1506,337,118],[1549,53,86],[1356,83,79],[1376,222,76],[1299,260,164],[1168,389,87],[1045,392,80],[1068,66,79],[458,70,75],[454,228,79],[885,213,83],[924,373,76],[455,374,75],[455,525,75],[917,521,78],[912,675,75],[457,674,75],[482,825,75]]},
    {n:"Baia Blu", lv:3, d:"Varia, per scaldarsi", p:[[1140,825,0],[1525,825,75],[1525,675,75],[1230,675,75],[1230,525,75],[1525,525,85],[1525,75,150],[1330,75,110],[1160,340,130],[960,75,130],[455,75,75],[455,225,75],[880,225,75],[880,375,75],[455,375,75],[455,525,75],[1060,525,75],[1060,675,75],[455,675,75],[455,825,75]]},
    {n:"Acquedotto", lv:4, d:"Cinque arcate, sopra e sotto", ponti:"12111", p:[[1403,825,0],[1521,825,75],[1531,510,76],[1374,514,75],[1381,679,77],[1220,673,76],[1221,520,76],[601,527,77],[549,366,77],[765,379,79],[752,66,77],[452,69,78],[459,224,78],[1539,225,75],[1525,63,80],[1244,76,75],[1210,373,78],[1059,375,78],[1073,69,77],[911,73,76],[917,674,76],[455,675,75],[457,825,75]]},
    {n:"Lido", lv:5, d:"Curve morbide una dopo l'altra", p:[[1398,825,0],[1525,825,84],[1531,517,78],[1374,527,80],[1368,680,78],[1227,674,77],[1202,539,93],[931,531,81],[945,371,78],[1303,385,113],[1443,278,97],[1505,216,167],[1499,57,78],[1249,90,100],[1228,217,81],[1082,249,89],[1057,99,80],[913,72,78],[905,271,76],[755,213,78],[754,77,79],[433,69,75],[496,222,77],[619,232,77],[603,407,84],[807,401,89],[759,677,85],[610,673,77],[606,487,77],[442,531,75],[502,825,82]]},
    {n:"Conchiglia", lv:5, d:"Si entra nel guscio passando dal ponte", ponti:"2", p:[[1404,825,0],[1524,825,75],[1526,675,75],[1373,675,75],[1373,525,75],[1528,526,75],[1534,376,75],[1373,375,75],[1380,227,76],[1523,222,76],[1547,68,78],[461,67,84],[454,226,75],[606,230,81],[614,375,83],[455,417,75],[455,825,75],[610,833,79],[608,521,96],[896,537,84],[926,675,76],[1072,669,81],[1093,534,78],[1224,521,79],[1226,218,75],[1074,222,78],[1071,388,81],[924,374,76],[900,218,77],[758,228,77],[758,825,101]]},
    {n:"Cascata", lv:4, d:"Tre salti sotto lo stesso ponte", ponti:"222", p:[[1308,825,0],[1461,825,75],[1402,665,79],[1215,687,84],[1237,372,86],[1068,373,75],[1065,677,75],[922,676,76],[892,363,129],[655,354,101],[613,530,76],[1519,522,86],[1537,84,88],[1376,70,75],[1368,227,77],[1220,225,75],[1221,75,77],[1067,67,81],[1058,216,75],[919,225,76],[905,81,77],[589,67,77],[547,147,75],[459,178,84],[487,825,97]]},
    {n:"Vulcano", lv:4, d:"Sale, scende e poi ribolle", p:[[1079,825,0],[1176,825,77],[1239,676,79],[1373,674,76],[1370,834,78],[1532,833,79],[1521,531,76],[1220,525,75],[1228,326,98],[1515,402,81],[1513,222,88],[1459,180,112],[1413,80,75],[1221,70,77],[1215,228,77],[1064,246,91],[1079,687,81],[905,668,78],[928,116,88],[479,54,102],[453,368,75],[603,374,75],[617,234,77],[761,235,75],[759,672,76],[609,682,77],[606,521,76],[454,532,77],[456,825,79]]},
    {n:"Tornanti", lv:3, d:"Su e giù per la montagna", p:[[1144,825,0],[1526,825,110],[1526,75,75],[1373,75,75],[1373,675,75],[1220,675,75],[1220,75,75],[1067,75,75],[1067,675,75],[914,675,75],[914,75,75],[761,75,75],[761,675,75],[608,675,75],[608,75,75],[455,75,75],[455,825,110]]},
    {n:"Montagne Russe", lv:2, d:"Su e giù senza prendere fiato", ponti:"1121", p:[[1101,825,0],[1227,825,77],[1212,68,79],[911,67,79],[860,231,81],[1065,224,75],[1068,376,77],[1514,376,88],[1542,96,87],[1371,88,76],[1374,835,75],[1524,832,76],[1535,525,78],[1079,524,88],[1063,673,78],[926,673,89],[832,366,126],[782,322,81],[765,214,75],[628,201,82],[605,65,84],[457,70,77],[455,331,75],[601,393,76],[632,540,77],[461,558,92],[472,825,90]]},
    {n:"Fiordo", lv:5, d:"Un'insenatura dopo l'altra", p:[[1081,825,0],[1215,825,89],[1215,669,77],[1378,645,81],[1381,825,76],[1533,842,77],[1533,549,86],[1376,545,79],[1353,376,93],[1538,369,78],[1522,68,77],[1372,78,75],[1375,255,83],[1211,225,82],[1196,64,85],[918,72,79],[905,220,77],[1075,233,96],[1098,365,78],[1215,386,77],[1220,521,75],[1074,531,79],[1061,674,83],[603,677,76],[608,525,75],[761,524,75],[754,375,75],[602,374,76],[619,59,81],[454,75,75],[459,825,77]]},
    {n:"Drago", lv:1, d:"Curvoni a onde, gas aperto", p:[[1190,825,0],[1525,825,115],[1525,590,115],[1290,530,130],[1070,670,130],[850,530,130],[620,600,110],[620,370,110],[850,280,130],[1070,420,130],[1290,280,130],[1525,380,100],[1525,85,100],[1290,75,130],[1070,195,130],[850,75,130],[455,115,120],[455,825,120]]},
    {n:"Due Torri", lv:3, d:"Due ponti affiancati e un nodo in mezzo", ponti:"12", p:[[1405,825,0],[1525,825,77],[1531,672,75],[1376,669,77],[1371,522,78],[1526,505,94],[1530,77,75],[1361,82,81],[1377,375,80],[1219,374,75],[1213,89,78],[912,78,85],[913,675,76],[1224,673,76],[1213,522,75],[1080,518,84],[1047,375,75],[613,370,78],[605,664,76],[764,674,81],[762,55,96],[563,78,79],[533,180,80],[454,230,78],[460,825,86]]},
    {n:"Faro", lv:5, d:"Zig zag tra gli scogli", p:[[1096,825,0],[1222,825,90],[1239,663,76],[1381,677,75],[1382,831,75],[1534,808,77],[1532,531,75],[1164,516,77],[1229,383,91],[1365,313,154],[1437,288,147],[1608,202,92],[1460,79,150],[907,66,78],[932,223,80],[1103,228,82],[1063,386,104],[911,436,103],[969,636,103],[770,688,77],[772,65,78],[440,71,76],[469,224,78],[617,222,76],[613,374,75],[462,375,75],[468,525,75],[615,525,75],[615,675,75],[462,675,75],[446,825,75]]},
    {n:"Serpentina", lv:1, d:"Rettilinei e inversioni", p:[[1144,825,0],[1526,825,75],[1526,675,75],[608,675,75],[608,525,75],[1526,525,75],[1526,375,75],[608,375,75],[608,225,75],[1526,225,75],[1526,75,75],[455,75,110],[455,825,110]]},
    {n:"Terrazze", lv:2, d:"Su e giù tra due ponti lunghi", ponti:"2222", p:[[1410,825,0],[1524,825,76],[1539,672,75],[1214,679,100],[1217,215,88],[1536,223,75],[1519,67,75],[1019,68,82],[1072,672,89],[758,677,77],[776,521,76],[1527,526,75],[1507,375,76],[728,356,83],[794,167,80],[658,130,76],[576,106,108],[454,57,76],[457,385,84],[548,430,80],[543,825,75]]},
    {n:"Scirocco", lv:4, d:"Curve che arrivano a raffiche", p:[[1399,825,0],[1526,825,76],[1516,672,75],[1385,664,78],[1356,525,78],[1229,532,75],[1190,677,84],[614,677,77],[611,530,75],[742,512,87],[765,379,80],[911,368,79],[921,529,77],[1068,528,78],[1076,351,78],[1548,387,80],[1513,154,79],[1264,185,77],[1230,93,77],[1091,36,86],[1070,219,76],[761,227,76],[751,77,82],[456,63,76],[453,219,76],[640,228,76],[610,373,82],[466,399,85],[462,825,130]]},
    {n:"Fulmine", lv:2, d:"Zig zag da brividi", p:[[1190,825,0],[1525,825,100],[1525,75,90],[1340,75,95],[1340,290,110],[1240,390,110],[1240,670,95],[1040,670,95],[1040,390,110],[1140,290,110],[1140,75,95],[940,75,95],[940,290,110],[840,390,110],[840,670,95],[640,670,95],[640,390,110],[740,290,110],[740,75,95],[455,75,120],[455,825,120]]},
    {n:"Crocevia", lv:3, d:"Tre incroci da prendere al volo", ponti:"221", p:[[1405,825,0],[1537,825,75],[1516,675,75],[914,675,75],[901,520,77],[1082,526,76],[1095,66,106],[456,75,76],[454,375,78],[1370,376,75],[1375,523,79],[1525,527,75],[1532,87,78],[1382,56,77],[1370,220,78],[734,223,96],[745,521,76],[458,544,106],[453,696,75],[540,769,81],[603,825,115]]},
    {n:"Grotta Azzurra", lv:3, d:"Dentro stretta, fuori a tutto gas", p:[[1410,825,0],[1533,825,78],[1534,79,75],[1381,53,76],[1385,376,82],[1236,371,81],[1216,277,88],[1168,232,95],[1150,82,126],[822,54,154],[819,400,75],[1042,346,170],[1139,527,110],[1355,514,80],[1354,678,78],[762,673,85],[760,553,84],[668,474,150],[629,50,76],[449,89,113],[501,825,130]]},
    {n:"Cavalcavia", lv:3, d:"Il rettilineo vola sopra la pista", ponti:"1", p:[[1144,825,0],[1526,825,110],[1526,75,75],[1373,75,75],[1373,675,75],[1220,675,75],[1220,75,75],[914,75,75],[914,675,75],[1067,675,75],[1067,375,75],[608,375,75],[608,225,75],[761,225,75],[761,75,75],[455,75,100],[455,525,75],[761,525,75],[761,675,75],[455,675,75],[455,825,75]]},
    {n:"Laguna", lv:3, d:"Lunga e piena di anse", p:[[1413,825,0],[1537,825,75],[1530,672,78],[763,677,75],[744,526,76],[1336,525,80],[1350,386,100],[1569,318,107],[1471,72,130],[909,69,79],[905,229,79],[1227,225,75],[1209,376,76],[810,378,84],[774,218,79],[648,165,76],[615,72,93],[482,69,88],[413,312,144],[651,327,75],[679,479,111],[397,581,172],[533,825,130]]},
    {n:"Laccio", lv:3, d:"Un giro largo, poi si stringe", ponti:"11", p:[[1388,825,0],[1506,825,78],[1537,373,79],[1370,385,79],[1374,645,78],[1196,671,79],[1174,519,85],[926,518,90],[909,670,76],[757,668,85],[757,223,83],[1529,225,76],[1537,70,80],[1231,66,118],[1221,376,77],[1071,375,75],[1069,75,77],[463,72,78],[454,224,75],[610,228,75],[601,374,82],[472,436,142],[495,825,128]]},
    {n:"Chiocciola", lv:1, d:"Dentro e fuori dal guscio", p:[[1067,825,0],[1526,825,120],[1526,75,120],[455,75,120],[455,525,75],[1220,525,75],[1220,375,75],[608,375,75],[608,225,75],[1373,225,100],[1373,675,100],[455,675,75],[455,825,75]]},
    {n:"Maestrale", lv:3, d:"Onde in cima, poi si distende", p:[[1301,825,0],[1409,825,84],[1438,728,79],[1535,681,80],[1530,366,77],[1373,386,79],[1352,544,81],[761,523,75],[755,675,75],[609,677,76],[603,374,76],[1226,380,80],[1243,238,82],[1523,221,79],[1519,72,75],[1096,67,79],[1063,216,78],[920,238,83],[909,72,76],[762,70,76],[761,225,75],[616,226,75],[603,73,79],[454,76,76],[458,825,93]]},
    {n:"Ragnatela", lv:4, d:"Quattro incroci e nessuna via d'uscita", ponti:"2121", p:[[1408,825,0],[1534,825,79],[1528,384,79],[1392,373,77],[1371,229,76],[1529,220,76],[1540,68,77],[898,67,80],[907,223,76],[1219,224,76],[1220,375,75],[1067,375,75],[1069,675,77],[1366,675,75],[1370,523,75],[460,524,77],[455,825,75],[612,825,77],[610,71,76],[458,74,77],[455,374,77],[912,369,82],[914,675,75],[761,675,75],[761,825,75]]},
    {n:"Costa Alta", lv:3, d:"Veloce sopra, tecnica sotto", p:[[1144,825,0],[1526,825,75],[1526,675,75],[1067,675,75],[1067,525,75],[1526,525,75],[1526,75,170],[1297,75,110],[1144,368,120],[975,75,130],[455,75,150],[455,375,75],[914,375,75],[914,675,75],[761,675,75],[761,525,75],[455,525,75],[455,825,120]]},
    {n:"Cala Luna", lv:3, d:"Uno spigolo vivo da ricordare", p:[[1402,825,0],[1538,825,86],[1523,512,78],[1373,525,75],[1376,687,76],[1209,663,76],[1249,437,87],[1430,331,157],[1453,242,85],[1502,191,104],[1491,67,84],[456,67,76],[501,222,80],[1045,216,80],[1028,595,95],[931,726,86],[855,587,200],[798,517,85],[753,369,175],[458,370,75],[457,519,75],[604,523,77],[608,670,75],[457,674,75],[454,825,78]]},
    {n:"Passo Falso", lv:4, d:"Larga, poi all'improvviso stretta", p:[[1082,825,0],[1193,825,84],[1234,660,76],[1353,709,80],[1380,828,94],[1540,820,76],[1513,566,76],[1372,544,95],[1353,374,87],[1534,373,84],[1532,79,138],[1233,63,96],[1229,394,87],[903,370,158],[927,79,79],[760,86,80],[763,543,121],[1046,504,79],[1042,672,77],[603,678,82],[614,91,76],[462,76,75],[453,825,83]]},
    {n:"Gran Notte", lv:5, d:"La più lunga di tutte", p:[[1144,825,0],[1526,825,75],[1526,675,75],[1220,675,75],[1220,525,75],[1526,525,75],[1526,75,75],[1373,75,75],[1373,375,75],[1220,375,75],[1220,75,75],[914,75,75],[914,225,75],[1067,225,75],[1067,675,75],[914,675,75],[914,375,75],[761,375,75],[761,75,75],[455,75,75],[455,225,75],[608,225,75],[608,375,75],[455,375,75],[455,525,75],[761,525,75],[761,675,75],[455,675,75],[455,825,75]]},
    {n:"Monza", lv:1, d:"Il tempio della velocità", p:[[1402,825,0],[1525,825,110],[1525,632,82],[1083,632,78],[1028,495,78],[919,515,90],[775,325,300],[616,75,95],[455,115,95],[475,345,78],[564,400,78],[575,822,175],[849,690,78],[916,825,78]]}
  ];
  PISTE.forEach(function(p){ var f = (1525 - SX - 71) / (1525 - 384 - 71); p.p = p.p.map(function(q){ return [q[0] < 1525 ? 1525 - (1525 - q[0]) * f : q[0], q[1], q[2]]; }); });
  function giro(a){ while(a > Math.PI) a -= 2 * Math.PI; while(a < -Math.PI) a += 2 * Math.PI; return a; }
  function mod(a, n){ return ((a % n) + n) % n; }
  function filo(p){ // da spigoli a curva: una fila fitta di punti
    var d = [], n = p.length, i, k;
    for(i = 0; i < n; i++){
      var a = p[mod(i - 1, n)], b = p[i], c = p[(i + 1) % n], r = b[2];
      if(!r){ d.push([b[0], b[1]]); continue; }
      var u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]);
      u = [u[0] / lu, u[1] / lu]; v = [v[0] / lv, v[1] / lv];
      var an = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))), t = r / Math.tan(an / 2), m = [u[0] + v[0], u[1] + v[1]], lm = Math.hypot(m[0], m[1]), q = r / Math.sin(an / 2);
      var cx = b[0] + m[0] / lm * q, cy = b[1] + m[1] / lm * q, a0 = Math.atan2(b[1] + u[1] * t - cy, b[0] + u[0] * t - cx), da = giro(Math.atan2(b[1] + v[1] * t - cy, b[0] + v[0] * t - cx) - a0), passi = Math.max(4, Math.ceil(Math.abs(da) * r / 4));
      for(k = 0; k <= passi; k++) d.push([cx + Math.cos(a0 + da * k / passi) * r, cy + Math.sin(a0 + da * k / passi) * r]);
    }
    return d;
  }
  /* R[i] = {x, y, a: direzione, c: curvatura, o: scarto della linea ideale dal centro, v: velocità giusta in quel punto} ogni 10 px */
  var fatte = {};
  function geo(k){
    if(fatte[k]) return fatte[k];
    var d = filo(PISTE[k].p), L = 0, i, j, g, R = [];
    d.push(d[0]); var s = [0]; for(i = 1; i < d.length; i++){ L += Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]); s.push(L); }
    var N = Math.round(L / 10);
    for(i = 0, j = 0; i < N; i++){ var q = i * L / N; while(j < d.length - 2 && s[j + 1] <= q) j++; var f = (q - s[j]) / ((s[j + 1] - s[j]) || 1); R.push({x:d[j][0] + (d[j + 1][0] - d[j][0]) * f, y:d[j][1] + (d[j + 1][1] - d[j][1]) * f}); }
    for(g = 0; g < 3; g++){ var S = R.map(function(r, i){ var a = R[mod(i - 1, N)], b = R[(i + 1) % N], c = R[mod(i - 2, N)], e = R[(i + 2) % N]; return {x:(r.x * 2 + a.x + b.x + (c.x + e.x) * .5) / 5, y:(r.y * 2 + a.y + b.y + (c.y + e.y) * .5) / 5}; }); R = S; } // ingresso in curva graduale
    for(i = 0; i < N; i++){ var p = R[mod(i - 1, N)], z = R[(i + 1) % N]; R[i].a = Math.atan2(z.y - p.y, z.x - p.x); }
    for(i = 0; i < N; i++) R[i].c = giro(R[(i + 2) % N].a - R[mod(i - 2, N)].a) / 40;
    linea(R, N);
    return fatte[k] = {R:R, N:N, L:L, n:PISTE[k].n, d:PISTE[k].d, ponti:ponti(R, N, PISTE[k].ponti)};
  }
  /* la forma di una pista già calcolata altrove (dal Worker delle anteprime): sulla TV calcolarla mentre si scorre fermava la pagina */
  function metti(k, G){ if(!fatte[k]) fatte[k] = G; }
  /* dove la pista passa sopra se stessa. Ogni ponte: da, a = primo e ultimo punto del tratto alto; giu = i punti di quello basso che ci passa sotto (più d'uno se il ponte
     scavalca più strade di fila); x, y, w, h = il rettangolo che lo contiene */
  function ponti(R, N, verso){
    if(!verso) return []; var i, j, k, X = [], B = [];
    for(i = 0; i < N; i++) for(j = i + 30; j < N; j++){ if(N - j + i < 30) continue; var d = Math.hypot(R[i].x - R[j].x, R[i].y - R[j].y); if(d > 9) continue;
      for(k = 0; k < X.length; k++) if(Math.abs(X[k][0] - i) < 9 && Math.abs(X[k][1] - j) < 9) break;
      if(k === X.length) X.push([i, j, d]); else if(d < X[k][2]) X[k] = [i, j, d]; }
    X = X.map(function(q, k){ return verso.charAt(k) === "2" ? [q[1], q[0]] : q; }).sort(function(a, b){ return a[0] - b[0]; });
    X.forEach(function(q){ var u = B[B.length - 1]; if(u && q[0] - u.a < 14){ u.a = q[0] + 10; u.giu.push(q[1]); } else B.push({da:q[0] - 10, a:q[0] + 10, giu:[q[1]]}); });
    B.forEach(function(b){ var x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0, m = MURO + 24; for(var i = b.da; i <= b.a; i++){ var r = R[mod(i, N)]; x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x); y1 = Math.max(y1, r.y); }
      b.x = Math.max(0, x0 - m); b.y = Math.max(0, y0 - m); b.w = Math.min(W, x1 + m) - b.x; b.h = Math.min(H, y1 + m) - b.y; });
    return B;
  }
  /* dove stanno i cordoli, uguali sulla TV e nel disegno del telefono: [da, a, lato], in punti di R (da può essere negativo, a può superare N).
     Dentro la curva, e fuori in uscita; due cordoli che si toccano dallo stesso lato diventano uno solo */
  function cordoli(G){
    if(G.cordoli) return G.cordoli; var R = G.R, N = G.N, S = [], ini = 0, tratti = [], da = -1, l = 0, i, j, v, tutti = [];
    for(i = 0; i < N; i++){ var q = 0; for(j = -2; j <= 2; j++) q += R[mod(i + j, N)].c / 5; S.push(Math.abs(q) > .0036 ? (q > 0 ? 1 : -1) : 0); }
    while(ini < N && S[ini]) ini++;
    for(i = ini; i <= ini + N; i++){ v = i < ini + N ? S[mod(i, N)] : 0; if(v !== l){ if(l && i - da > 4) tratti.push([da, i - 1, l]); da = i; l = v; } }
    [-1, 1].forEach(function(lato){
      var u = []; tratti.forEach(function(t){ if(t[2] === lato) u.push([t[0] - 6, t[1] + 6]); else if(t[1] - t[0] > 9) u.push([t[1] - 2, t[1] + 14]); });
      u.sort(function(a, b){ return a[0] - b[0]; });
      if(u.length > 1 && u[u.length - 1][1] > u[0][0] + N - 9){ u[0][0] = u[u.length - 1][0] - N; u.pop(); }
      for(var i = 0; i < u.length; i++){ while(u[i + 1] && u[i + 1][0] < u[i][1] + 9){ u[i][1] = Math.max(u[i][1], u[i + 1][1]); u.splice(i + 1, 1); } tutti.push([u[i][0], u[i][1], lato]); }
    });
    return G.cordoli = tutti;
  }
  /* linea ideale: la più dritta possibile dentro la strada (si allarga, taglia all'interno, si riallarga), prima a grandi passi e poi fine */
  function linea(R, N){
    var M = LARGA - 16, o = [], nx = [], ny = [], i, g;
    for(i = 0; i < N; i++){ o.push(0); nx.push(-Math.sin(R[i].a)); ny.push(Math.cos(R[i].a)); }
    function X(i){ return R[i].x + nx[i] * o[i]; } function Y(i){ return R[i].y + ny[i] * o[i]; }
    function cu(x1, y1, x2, y2, x3, y3){ var a = x2 - x1, b = y2 - y1, c = x3 - x2, d = y3 - y2, e = x3 - x1, f = y3 - y1; return 2 * (a * d - b * c) / (Math.sqrt((a * a + b * b) * (c * c + d * d) * (e * e + f * f)) || 1); }
    // ogni punto si sposta finché la sua curva è la media di quelle vicine: così la curva si spalma su tutta la strada che c'è
    [[16, 40], [8, 60], [4, 80], [2, 60], [1, 30]].forEach(function(q){ var h = q[0];
      for(g = 0; g < q[1]; g++) for(i = 0; i < N; i++){
        var a = mod(i - h, N), b = (i + h) % N, c = mod(i - 2 * h, N), e = (i + 2 * h) % N, r = R[i];
        var ax = X(a), ay = Y(a), bx = X(b), by = Y(b), m = .5 * (cu(X(c), Y(c), ax, ay, r.x + nx[i] * o[i], r.y + ny[i] * o[i]) + cu(r.x + nx[i] * o[i], r.y + ny[i] * o[i], bx, by, X(e), Y(e)));
        var dx = bx - ax, dy = by - ay, de = nx[i] * dy - ny[i] * dx; if(Math.abs(de) < 1) continue;
        var o0 = ((ax - r.x) * dy - (ay - r.y) * dx) / de, k1 = cu(ax, ay, r.x + nx[i] * (o0 + 1), r.y + ny[i] * (o0 + 1), bx, by);
        if(Math.abs(k1) > 1e-7) o[i] = Math.max(-M, Math.min(M, o0 + m / k1));
      }
    });
    for(i = 0; i < N; i++){ R[i].o = o[i]; R[i].lx = X(i); R[i].ly = Y(i); }
    for(i = 0; i < N; i++){ var A = R[mod(i - 3, N)], B = R[i], C = R[(i + 3) % N], l1 = Math.hypot(B.lx - A.lx, B.ly - A.ly), l2 = Math.hypot(C.lx - B.lx, C.ly - B.ly);
      B.la = Math.atan2(C.ly - A.ly, C.lx - A.lx); B.ls = giro(Math.atan2(C.ly - B.ly, C.lx - B.lx) - Math.atan2(B.ly - A.ly, B.lx - A.lx)) / ((l1 + l2) / 2); B.lc = Math.abs(B.ls); }
  }
  /* impronta del tracciato: se una pista cambia forma o larghezza i vecchi record non valgono più */
  function firma(k){ var t = [SX, LARGA, MURO, PISTE[k].ponti || "", PISTE[k].p.map(function(q){ return q.map(Math.round).join(); }).join(";")].join("|"), h = 5381, i; for(i = 0; i < t.length; i++) h = (h * 33 + t.charCodeAt(i)) % 4294967296; return h.toString(36); }
  return {piste:PISTE, firma:firma, geo:geo, metti:metti, fatta:function(k){ return !!fatte[k]; }, cordoli:cordoli, W:W, H:H, SX:SX, LARGA:LARGA, MURO:MURO};
})();
