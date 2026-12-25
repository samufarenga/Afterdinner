/* Riserva per aprire le stanze: parla come il server di PeerJS (0.peerjs.com), quindi l'app usa la stessa libreria.
   Passa solo i messaggi con cui TV e telefoni si trovano; la partita poi va diretta tra loro. Delle stanze non salva e non registra niente.
   Accetta solo le pagine di ORIGINI (wrangler.jsonc, separate da virgola) e solo i nomi che usa AfterDinner.
   Tiene anche l'elenco dei tester cambiati da Samu (/tester): per ogni posto toccato l'impronta del nuovo codice, o "" se eliminato.
   Leggerlo è libero, cambiarlo vuole la chiave CHIAVE_TESTER, un segreto scritto da Samu su Cloudflare e mai nel repo. */
import { DurableObject } from "cloudflare:workers";

const NOME = /^(afterdinner-[A-Za-z0-9-]{1,60}|ad[0-9a-f]{32})$/, PASSA = {OFFER:1, ANSWER:1, CANDIDATE:1}, MAX = 65536, MUTO = 20000;
const BATTITO = '{"type":"HEARTBEAT"}';

export default {
  async fetch(q, env){
    const u = new URL(q.url);
    if(u.pathname === "/tester") return tester(q, env);
    if(u.pathname !== "/peerjs") return new Response("AfterDinner: servizio stanze acceso", {status: u.pathname === "/" ? 200 : 404});
    if(q.headers.get("Upgrade") !== "websocket") return new Response("serve un WebSocket", {status:426});
    if(!env.ORIGINI.split(",").includes(q.headers.get("Origin"))) return new Response("no", {status:403});
    if(!NOME.test(u.searchParams.get("id") || "")) return new Response("no", {status:400});
    return env.INCONTRO.get(env.INCONTRO.idFromName("tutti"), {locationHint:"weur"}).fetch(q);
  }
};

const pulita = s => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); // spazi, trattini e minuscole non contano
async function uguali(a, b){
  const [x, y] = await Promise.all([a, b].map(async s => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))));
  let d = 0; for(let i = 0; i < 32; i++) d |= x[i] ^ y[i]; return d === 0;
}
async function tester(q, env){
  const o = q.headers.get("Origin"), mio = env.ORIGINI.split(",").includes(o);
  const dai = (corpo, status = 200) => new Response(JSON.stringify(corpo), {status, headers:{"Content-Type":"application/json", "Cache-Control":"no-store", "Vary":"Origin", ...(mio ? {"Access-Control-Allow-Origin":o} : {})}});
  if(!mio) return dai({errore:"origine"}, 403);
  const elenco = env.INCONTRO.get(env.INCONTRO.idFromName("tester"), {locationHint:"weur"});
  if(q.method === "GET") return dai({tester:await elenco.testerLeggi()});
  if(q.method !== "POST") return dai({errore:"metodo"}, 405);
  const testo = await q.text(); let m = null; try{ if(testo.length < 500) m = JSON.parse(testo); }catch(e){}
  if(!m || typeof m !== "object") return dai({errore:"richiesta"}, 400);
  const chiave = pulita(env.CHIAVE_TESTER);
  if(chiave.length < 16) return dai({errore:"manca"}, 503); // il segreto non c'è ancora su Cloudflare
  if(!(await uguali(chiave, pulita(m.chiave)))) return dai({errore:"chiave"}, 401);
  if(m.prova) return dai({tester:await elenco.testerLeggi()});
  if(!Number.isInteger(m.n) || m.n < 1 || m.n > 10 || typeof m.h !== "string" || !/^([0-9a-f]{64})?$/.test(m.h)) return dai({errore:"richiesta"}, 400);
  return dai({tester:await elenco.testerScrivi(m.n, m.h)});
}

export class Incontro extends DurableObject {
  constructor(stato, env){
    super(stato, env);
    stato.setWebSocketAutoResponse(new WebSocketRequestResponsePair(BATTITO, BATTITO)); // il battito dei telefoni non sveglia il servizio
  }
  async fetch(q){
    const p = new URL(q.url).searchParams, id = p.get("id"), token = String(p.get("token") || "").slice(0, 60), [fuori, qui] = Object.values(new WebSocketPair());
    let preso = false;
    for(const w of this.vivi(id)){
      const a = w.deserializeAttachment(), b = this.ctx.getWebSocketAutoResponseTimestamp(w), visto = Math.max(a.t, b ? b.getTime() : 0);
      if(a.token !== token && Date.now() - visto < MUTO) preso = true; else this.chiudi(w); // stessa pagina che torna, o collegamento morto: il posto è libero
    }
    this.ctx.acceptWebSocket(qui, preso ? [] : [id]);
    qui.serializeAttachment({id: preso ? "" : id, token, t:Date.now()});
    qui.send(JSON.stringify(preso ? {type:"ID-TAKEN", payload:{msg:"ID is taken"}} : {type:"OPEN"}));
    if(preso) this.chiudi(qui);
    return new Response(null, {status:101, webSocket:fuori});
  }
  /* elenco dei tester: {numero: {h: impronta o "", t: quando}} */
  async testerLeggi(){ return await this.ctx.storage.get("tester") || {}; }
  async testerScrivi(n, h){ const e = await this.testerLeggi(); e[n] = {h, t:Date.now()}; await this.ctx.storage.put("tester", e); return e; }
  vivi(id){ return this.ctx.getWebSockets(id).filter(w => w.readyState === 1); }
  chiudi(w){ try{ w.close(1000, "fine"); }catch(e){} }
  webSocketMessage(w, testo){
    const io = w.deserializeAttachment(); if(!io || !io.id || typeof testo !== "string" || testo.length > MAX) return this.chiudi(w);
    let m; try{ m = JSON.parse(testo); }catch(e){ return; }
    if(!m || !PASSA[m.type] || !NOME.test(m.dst || "")) return;
    const a = this.vivi(m.dst)[0];
    if(a) try{ a.send(JSON.stringify({type:m.type, src:io.id, dst:m.dst, payload:m.payload})); return; }catch(e){}
    if(m.type === "OFFER") try{ w.send(JSON.stringify({type:"EXPIRE", src:m.dst, dst:io.id})); }catch(e){} // qui non c'è: il telefono prova dall'altra parte
  }
  webSocketClose(w){ this.chiudi(w); }
  webSocketError(w){ this.chiudi(w); }
}
