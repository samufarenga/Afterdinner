/* Riserva per aprire le stanze: parla come il server di PeerJS (0.peerjs.com), quindi l'app usa la stessa libreria.
   Passa solo i messaggi con cui TV e telefoni si trovano; la partita poi va diretta tra loro. Non salva e non registra niente.
   Accetta solo le pagine di ORIGINI (wrangler.jsonc, separate da virgola) e solo i nomi che usa AfterDinner. */
import { DurableObject } from "cloudflare:workers";

const NOME = /^(afterdinner-[A-Za-z0-9-]{1,60}|ad[0-9a-f]{32})$/, PASSA = {OFFER:1, ANSWER:1, CANDIDATE:1}, MAX = 65536, MUTO = 20000;
const BATTITO = '{"type":"HEARTBEAT"}';

export default {
  async fetch(q, env){
    const u = new URL(q.url);
    if(u.pathname !== "/peerjs") return new Response("AfterDinner: servizio stanze acceso", {status: u.pathname === "/" ? 200 : 404});
    if(q.headers.get("Upgrade") !== "websocket") return new Response("serve un WebSocket", {status:426});
    if(!env.ORIGINI.split(",").includes(q.headers.get("Origin"))) return new Response("no", {status:403});
    if(!NOME.test(u.searchParams.get("id") || "")) return new Response("no", {status:400});
    return env.INCONTRO.get(env.INCONTRO.idFromName("tutti"), {locationHint:"weur"}).fetch(q);
  }
};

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
