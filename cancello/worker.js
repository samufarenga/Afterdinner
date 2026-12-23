/* Il «cancello» di AfterDinner (22/12, richiesta di Samu): gira su Cloudflare, davanti ai file del sito.
   Chi non ha il permesso non scarica niente, nemmeno le domande. I giochi restano come sono: le poche cose che
   cambiano col nuovo indirizzo le sistema qui, mentre consegna le pagine (funzione adatta).
   Chi entra:
   - sviluppatore: PIN lungo, nel segreto PIN_SVILUPPATORE (mai nel codice). Cambiandolo escono tutti i suoi telefoni e le TV.
   - tester: 10 codici di 4 cifre, creati dal server; si leggono solo nella schermata Tester. Si tolgono come prima, con "" in lib/pin.js.
   - amici: ?room=CODICE di una stanza davvero aperta → permesso di 12 ore, solo per quel gioco.
   - TV: mostra un QR, un telefono già entrato la approva.
   Un gioco nuovo col QR funziona da solo se ha la sua riga in GIOCHI di lib/entra.js. */
import {DurableObject} from "cloudflare:workers";
import {paginaIngresso, paginaTv, paginaApprova, paginaErrore} from "./pagine.js";

const ORA = 36e5, GIORNO = 24 * ORA;
const DURATA = {h: 180 * GIORNO, t: 60 * GIORNO, v: 180 * GIORNO, g: 12 * ORA};
const LIBERI = new Set(["icon-180.png", "icon-192.png", "icon-512.png", "icon.svg", "og.jpg", "manifest.webmanifest", "sw.js",
  "lib/entra.js", "lib/jsqr.js", "lib/peerjs.min.js", "lib/qrcode.js", // servono alla schermata d'ingresso: niente contenuti
  "tv.apk"]); // l'app della TV: si scarica dalla TV, che non ha ancora il permesso; dentro c'è solo l'indirizzo del sito
const VERSIONE = "1"; // alzare se cambia «adatta»: i telefoni riscaricano le pagine
const enc = new TextEncoder();

/* ---------- memoria comune: stanze aperte, tentativi sbagliati, TV in attesa ---------- */
export class Stato extends DurableObject {
  constructor(ctx, env){
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS fisso(k TEXT PRIMARY KEY, v TEXT);
      CREATE TABLE IF NOT EXISTS stanze(id TEXT PRIMARY KEY, fine INTEGER);
      CREATE TABLE IF NOT EXISTS errori(chi TEXT, cosa TEXT, t INTEGER);
      CREATE INDEX IF NOT EXISTS errori_chi ON errori(chi, t);
      CREATE TABLE IF NOT EXISTS tv(codice TEXT PRIMARY KEY, segreto TEXT, fine INTEGER, ok INTEGER);`);
  }
  pulisci(){
    const t = Date.now();
    this.sql.exec("DELETE FROM stanze WHERE fine < ?", t); this.sql.exec("DELETE FROM errori WHERE t < ?", t - GIORNO); this.sql.exec("DELETE FROM tv WHERE fine < ?", t);
  }
  chiave(){
    let r = this.sql.exec("SELECT v FROM fisso WHERE k = 'chiave'").toArray()[0];
    if(!r){ r = {v: hex(crypto.getRandomValues(new Uint8Array(32)))}; this.sql.exec("INSERT INTO fisso VALUES('chiave', ?)", r.v); }
    return r.v;
  }
  conta(chi, da){ return this.sql.exec("SELECT COUNT(DISTINCT cosa) n FROM errori WHERE chi = ? AND t > ?", chi, Date.now() - da).one().n; }
  sbaglio(chi, cosa){ this.sql.exec("INSERT INTO errori VALUES(?, ?, ?)", chi, cosa, Date.now()); }

  apri(id){ this.pulisci(); this.sql.exec("INSERT OR REPLACE INTO stanze VALUES(?, ?)", id, Date.now() + 12 * ORA); }
  /* stanza aperta? I codici inventati si contano: 20 diversi in un quarto d'ora e quella rete aspetta */
  stanza(id, ip){
    if(this.conta("s:" + ip, ORA / 4) >= 20) return "troppi";
    if(this.sql.exec("SELECT 1 FROM stanze WHERE id = ? AND fine > ?", id, Date.now()).toArray().length) return "ok";
    this.sbaglio("s:" + ip, id); return "assente";
  }
  /* prenota il tentativo PRIMA di controllare il PIN, così chi ne manda tanti insieme non scavalca il limite */
  prova(ip, corto){
    this.pulisci();
    if(this.conta("p:" + ip, ORA / 4) >= 5 || this.conta("p:" + ip, GIORNO) >= 12) return null;
    // i codici corti dei tester hanno anche un tetto per tutto il mondo; il PIN lungo no, così nessuno può chiudere fuori lo sviluppatore
    if(corto && this.conta("corti", GIORNO) >= 60) return null;
    const id = crypto.randomUUID(); this.sbaglio("p:" + ip, id); if(corto) this.sbaglio("corti", id);
    return id;
  }
  giusto(id, ip, sviluppatore){
    this.sql.exec("DELETE FROM errori WHERE cosa = ?", id);
    if(sviluppatore) this.sql.exec("DELETE FROM errori WHERE chi = ?", "p:" + ip);
  }
  tvNuova(ip){
    this.pulisci(); if(this.conta("t:" + ip, ORA) >= 40) return null;
    const L = "ABCDEFGHJKLMNPRSTUVZ", codice = [...crypto.getRandomValues(new Uint8Array(6))].map(b => L[b % 20]).join(""), segreto = hex(crypto.getRandomValues(new Uint8Array(24)));
    this.sbaglio("t:" + ip, codice); this.sql.exec("INSERT OR REPLACE INTO tv VALUES(?, ?, ?, 0)", codice, segreto, Date.now() + ORA / 4);
    return {codice, segreto};
  }
  tvApprova(codice){ return this.sql.exec("UPDATE tv SET ok = 1 WHERE codice = ? AND fine > ?", codice, Date.now()).rowsWritten > 0; }
  tvPronta(segreto){
    const r = this.sql.exec("SELECT ok FROM tv WHERE segreto = ? AND fine > ?", segreto, Date.now()).toArray()[0];
    if(!r) return "scaduta"; if(!r.ok) return "attesa";
    this.sql.exec("DELETE FROM tv WHERE segreto = ?", segreto); return "ok";
  }
}

/* ---------- firme ---------- */
function hex(b){ return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
let CH = null; // chiave di firma, letta una volta per processo
async function firma(env, testo){
  if(!CH) CH = await crypto.subtle.importKey("raw", enc.encode(await stato(env).chiave()), {name: "HMAC", hash: "SHA-256"}, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", CH, enc.encode(testo)));
}
const stato = env => env.STATO.get(env.STATO.idFromName("unico"));
function uguali(a, b){ if(a.length !== b.length) return false; let d = 0; for(let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }

async function biscotto(env, dati){
  const p = btoa(JSON.stringify(dati)).replace(/=+$/, "");
  return `ad_pass=${p}.${await firma(env, "pass:" + p)}; Path=/; Max-Age=${Math.floor((dati.x - Date.now()) / 1000)}; HttpOnly; Secure; SameSite=Lax`;
}
/* chi è: {r:"h"|"t"|"v"|"g", n, x:scadenza, k:impronta del PIN, p:{pagina:scadenza}} oppure null */
async function chi(req, env){
  const m = /(?:^|;\s*)ad_pass=([\w+/]+)\.([0-9a-f]{64})/.exec(req.headers.get("cookie") || ""); if(!m) return null;
  if(!uguali(await firma(env, "pass:" + m[1]), m[2])) return null;
  let d; try{ d = JSON.parse(atob(m[1])); }catch(_){ return null; }
  if(!(d.x > Date.now())) return null;
  if((d.r === "h" || d.r === "v") && d.k !== await marca(env)) return null;
  if(d.r === "t" && !(await testerAttivi(env))[d.n - 1]) return null;
  return d;
}
const marca = async env => (await firma(env, "pin:" + env.PIN_SVILUPPATORE)).slice(0, 16);
const etichetta = (env, chi) => firma(env, "etichetta:" + chi); // prende il posto delle impronte dei PIN dentro le pagine: da qui il PIN non si ricava

/* ---------- file del sito ---------- */
const MEMO = new Map(); // testi già letti (per etag): una pagina si rilegge solo se è cambiata
async function testo(env, nome){
  const r = await env.ASSETS.fetch(new Request("https://sito/" + nome)); if(!r.ok) return null;
  const tag = r.headers.get("etag") || "", v = MEMO.get(nome); if(v && tag && v.tag === tag){ if(r.body) r.body.cancel(); return v; }
  const n = {tag, t: await r.text()}; MEMO.set(nome, n); return n;
}
async function testerAttivi(env){
  const f = await testo(env, "lib/pin.js"); if(!f || !/TESTER_ATTIVO = true/.test(f.t)) return [];
  const m = /TESTER_HASHES = \[([\s\S]*?)\]/.exec(f.t); return m ? [...m[1].matchAll(/"([^"]*)"/g)].map(x => !!x[1]) : [];
}
async function codiciTester(env){
  const attivi = await testerAttivi(env), usati = new Set(), out = [];
  for(let n = 1; n <= attivi.length; n++) for(let g = 0; ; g++){
    const c = String(parseInt((await firma(env, `tester:${n}:${g}`)).slice(0, 8), 16) % 1e4).padStart(4, "0");
    if(!usati.has(c)){ usati.add(c); out.push(attivi[n - 1] ? c : ""); break; }
  }
  return out;
}
/* prefisso della stanza → pagina, letto da GIOCHI in lib/entra.js */
async function giochi(env){
  const f = await testo(env, "lib/entra.js"), out = {};
  for(const m of (f ? f.t : "").matchAll(/\["([\w.]*)", "(afterdinner-[\w-]+-)"\]/g)) out[m[2]] = m[1] || "index.html";
  return out;
}

/* le uniche differenze tra il file del sito e quello consegnato */
async function adatta(env, nome, t, io, origine){
  if(nome === "lib/pin.js"){
    let n = 0; const et = await Promise.all(Array.from({length: 30}, (_, i) => etichetta(env, "t" + (i + 1))));
    return t.replace(/(TESTER_HASHES = \[)([\s\S]*?)(\])/, (_, a, b, c) => a + b.replace(/"([^"]*)"/g, (_, h) => { n++; return h && (io.r === "h" || io.r === "v" || (io.r === "t" && io.n === n)) ? `"${et[n - 1]}"` : '""'; }) + c);
  }
  const eh = await etichetta(env, io.r === "h" || io.r === "v" ? "h" : "nessuno");
  t = t.replace(/((?:PIN|HOST)_HASH = ")[0-9a-f]{64}"/g, (_, a) => a + eh + '"');
  t = t.replaceAll("!/\\.github\\.io$/.test(location.hostname)", "false"); // le statistiche valgono anche a questo indirizzo
  if(!nome.endsWith(".html")) return t;
  t = t.replaceAll("https://samufarenga.github.io/Afterdinner/", origine + "/")
       .replace(/, con la <b>A maiuscola<\/b>:<span class="tvurl">[\s\S]*?<\/span>/, `:<span class="tvurl">${new URL(origine).host.replace(/\./g, "<wbr>.")}<wbr>/tv</span>`);
  let js = "";
  if(io.r === "h" || io.r === "t") js += `try{localStorage.setItem("ad.host","${await etichetta(env, io.r === "h" ? "h" : "t" + io.n)}")}catch(e){}`;
  if(io.r === "g") js += `try{localStorage.removeItem("ad.host")}catch(e){}`;
  // chi ospita annuncia la stanza al server appena la apre: è così che il QR degli amici diventa valido
  if(io.r !== "g") js += `(function(){var P,ok=function(id,n){fetch("/_cancello/stanza",{method:"POST",body:id}).then(function(r){if(!r.ok)throw 0}).catch(function(){if(n<6)setTimeout(function(){ok(id,n+1)},1500)})};
Object.defineProperty(window,"Peer",{configurable:true,get:function(){return P},set:function(v){P=typeof v!=="function"?v:new Proxy(v,{construct:function(t,a,nt){if(typeof a[0]==="string")ok(a[0],0);return Reflect.construct(t,a)}})}})})();`;
  t = t.replace(/<head[^>]*>/i, m => m + (js ? `<script>${js}</script>` : ""));
  if(nome === "statistiche.html") t = t.replace(/<\/body>(?![\s\S]*<\/body>)/i, `<script>findPins=async()=>(${JSON.stringify(Object.fromEntries((await codiciTester(env)).map((c, i) => [i + 1, c])))})</script></body>`);
  return t;
}
const VARIA = n => n.endsWith(".html") || n === "lib/pin.js" || n === "lib/stats.js";
const TIPO = n => n.endsWith(".html") ? "text/html; charset=utf-8" : "text/javascript; charset=utf-8";

const BASE = {"X-Robots-Tag": "noindex, nofollow", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "SAMEORIGIN", "Referrer-Policy": "same-origin"};
const html = (t, status = 200, h = {}) => new Response(t, {status, headers: {...BASE, "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", ...h}});
const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), {status, headers: {...BASE, "Content-Type": "application/json", "Cache-Control": "no-store", ...h}});

async function consegna(req, env, nome, io, extra = {}){
  if(!VARIA(nome)){
    const r = await env.ASSETS.fetch(new Request("https://sito/" + nome, {method: req.method, headers: req.headers})); if(r.status === 404) return new Response("Non trovato", {status: 404, headers: BASE});
    const h = new Headers(r.headers); for(const k in BASE) h.set(k, BASE[k]); h.set("Cache-Control", LIBERI.has(nome) ? "public, max-age=600" : "private, max-age=600");
    for(const k in extra) h.set(k, extra[k]); return new Response(r.body, {status: r.status, headers: h});
  }
  const f = await testo(env, nome); if(!f) return new Response("Non trovato", {status: 404, headers: BASE});
  const tag = `"${f.tag.replace(/[^\w-]/g, "")}-${VERSIONE}${io.r}${io.n || ""}"`;
  const h = {...BASE, "Content-Type": TIPO(nome), "Cache-Control": "private, no-cache", ETag: tag, ...extra};
  if((req.headers.get("if-none-match") || "").replace(/W\//g, "").includes(tag)) return new Response(null, {status: 304, headers: h});
  return new Response(req.method === "HEAD" ? null : await adatta(env, nome, f.t, io, new URL(req.url).origin), {headers: h});
}
/* il codice in lib/ che una pagina usa davvero, seguendo i richiami da una libreria all'altra: chi gioca a Stima non riceve il codice delle corse */
const USA = new Map();
async function librerie(env, pagina){
  if(USA.has(pagina)) return USA.get(pagina);
  const viste = new Set(), coda = [pagina];
  while(coda.length){
    const da = coda.pop(), f = await testo(env, da); if(!f) continue;
    const trova = n => { if(!viste.has(n)){ viste.add(n); coda.push(n); } };
    for(const m of f.t.matchAll(/lib\/[\w./-]+?\.m?js\b/g)) trova(m[0]);
    if(da.startsWith("lib/")) for(const m of f.t.matchAll(/["'](?:\.\/)?([\w.-]+\.m?js)\b/g)) trova(da.replace(/[^/]*$/, "") + m[1]);
  }
  USA.set(pagina, viste); return viste;
}
/* cosa può scaricare un amico: la pagina del suo gioco, i mazzi e le librerie che quella pagina usa */
async function ospitePuo(env, nome, io){
  const vive = Object.keys(io.p || {}).filter(p => io.p[p] > Date.now());
  if(nome.endsWith(".html")) return vive.includes(nome);
  if(/^lib\/.*\.m?js$/.test(nome)){ for(const p of vive) if((await librerie(env, p)).has(nome)) return true; return false; }
  if(nome.startsWith("lib/")) return vive.length > 0; // immagini, suoni, caratteri
  for(const p of vive){ const f = await testo(env, p); if(f && f.t.includes(nome)) return true; }
  return false;
}
/* cosa serve a una TV: le pagine tv*.html, i loro mazzi, le librerie */
async function tvPuo(env, nome){
  if(TV.test(nome) || nome.startsWith("lib/")) return true; if(nome.endsWith(".html")) return false;
  for(const p of ["tv.html", "tv-disegno.html"]){ const f = await testo(env, p); if(f && f.t.includes(`"${nome}`)) return true; }
  return false;
}
const TV = /^tv(-[\w-]+)?\.html$/;
const rete = req => { const ip = req.headers.get("cf-connecting-ip") || "?"; return ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip; };

async function comandi(req, env, u, io){
  const via = u.pathname.slice("/_cancello/".length), S = stato(env), staff = io && (io.r === "h" || io.r === "t");
  if(req.method === "GET" && via === "tv") return !staff ? html(paginaIngresso({tv: true}), 401) : html(paginaApprova((u.searchParams.get("c") || "").replace(/[^A-Z]/g, "").slice(0, 6)));
  if(req.method !== "POST") return json({}, 405);
  if(req.headers.get("origin") !== u.origin) return json({}, 403); // solo dalle nostre pagine
  const corpo = (await req.text()).slice(0, 200), ip = await firma(env, "ip:" + rete(req)).then(x => x.slice(0, 20)); // l'indirizzo non si salva mai in chiaro
  if(via === "entra"){
    const pin = corpo.replace(/\D/g, ""); if(pin.length < 4) return json({errore: "PIN sbagliato."}, 403);
    const id = await S.prova(ip, pin.length === 4); if(!id) return json({errore: "Troppi tentativi. Riprova più tardi."}, 429);
    let d = null;
    if(uguali(await firma(env, "pin:" + pin), await firma(env, "pin:" + env.PIN_SVILUPPATORE))) d = {r: "h", k: await marca(env)};
    else { const n = (await codiciTester(env)).indexOf(pin) + 1; if(n) d = {r: "t", n}; }
    if(!d) return json({errore: "PIN sbagliato."}, 403);
    await S.giusto(id, ip, d.r === "h"); d.x = Date.now() + DURATA[d.r];
    return json({ok: 1}, 200, {"Set-Cookie": await biscotto(env, d)});
  }
  if(via === "stanza"){
    if(!io || io.r === "g") return json({}, 403);
    const m = /^(afterdinner-[\w-]+-)([A-Z]{4})$/.exec(corpo), pag = m && (await giochi(env))[m[1]]; if(!pag) return json({ignorata: 1});
    await S.apri(pag + ":" + m[2]); return json({ok: 1});
  }
  if(via === "tv-nuova"){ const r = await S.tvNuova(ip); return r ? json(r) : json({}, 429); }
  if(via === "tv-approva") return staff ? json({ok: await S.tvApprova(corpo)}) : json({}, 403);
  if(via === "tv-pronta"){
    const r = await S.tvPronta(corpo); if(r !== "ok") return json({stato: r});
    return json({stato: r}, 200, {"Set-Cookie": await biscotto(env, {r: "v", k: await marca(env), x: Date.now() + DURATA.v})});
  }
  return json({}, 404);
}

export default {
  async fetch(req, env){
    if(!/^\d{6,12}$/.test(env.PIN_SVILUPPATORE || "")) return html(paginaErrore("Manca il PIN sviluppatore", "Va impostato su Cloudflare, con almeno 6 cifre."), 503);
    const u = new URL(req.url); let io = await chi(req, env);
    if(u.pathname.startsWith("/_cancello/")) return comandi(req, env, u, io);
    if(req.method !== "GET" && req.method !== "HEAD") return json({}, 405);
    let nome; try{ nome = decodeURIComponent(u.pathname.slice(1)); }catch(_){ nome = "?"; }
    if(nome === "") nome = "index.html"; if(nome === "tv" || nome === "TV") nome = "tv.html"; if(nome === "bomba.html" && !(io && /[ht]/.test(io.r))) nome = "miccia.html";
    if(LIBERI.has(nome)) return consegna(req, env, nome, io || {r: "g"});
    // pagina aperta davvero, non letta da uno script. Non basta sec-fetch-mode: sw.js rifà la richiesta e lo cambia, «accept» resta
    const naviga = nome.endsWith(".html") && (req.headers.get("accept") || "").includes("text/html");

    if(io && io.r === "h") return consegna(req, env, nome, io);
    if(io && io.r === "t") return nome === "statistiche.html" ? Response.redirect(u.origin + "/", 302) : consegna(req, env, nome, io);
    if(io && io.r === "v" && await tvPuo(env, nome)) return consegna(req, env, nome, io);

    const cod = (u.searchParams.get("room") || "").toUpperCase(), conStanza = /^[A-Z]{4}$/.test(cod);
    // un amico apre le pagine solo dentro una stanza: senza codice torna alla schermata dell'invito, come nel vecchio sito
    if(io && io.r === "g" && (!naviga || conStanza) && await ospitePuo(env, nome, io)) return consegna(req, env, nome, io);
    // l'avviso «nuova versione» legge index.html: a un amico basta il numero della versione
    if(io && io.r === "g" && nome === "index.html" && !naviga){
      const f = await testo(env, nome), v = (/APP_VERSION = "([^"]+)"/.exec(f.t) || [])[1] || "";
      return new Response(req.method === "HEAD" ? null : `APP_VERSION = "${v}"`, {headers: {...BASE, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", ETag: `"v-${f.tag.replace(/[^\w-]/g, "")}"`}});
    }
    if(nome.endsWith(".html") && conStanza && Object.values(await giochi(env)).includes(nome)){
      const r = await stato(env).stanza(nome + ":" + cod, (await firma(env, "ip:" + rete(req))).slice(0, 20));
      if(r === "ok"){
        const p = {}; if(io && io.r === "g") for(const k in io.p) if(io.p[k] > Date.now()) p[k] = io.p[k];
        p[nome] = Date.now() + DURATA.g; const d = {r: "g", p, x: p[nome]};
        return consegna(req, env, nome, d, {"Set-Cookie": await biscotto(env, d)});
      }
      if(naviga) return html(paginaIngresso({stanza: r}), r === "troppi" ? 429 : 404);
    }
    if(naviga && TV.test(nome)) return html(paginaTv()); // 200 e non 401: l'app della TV scambia un errore per un guasto e copre il QR
    if(naviga) return html(paginaIngresso({}), 401);
    return new Response("Serve un invito", {status: 403, headers: {...BASE, "Cache-Control": "no-store"}});
  }
};
