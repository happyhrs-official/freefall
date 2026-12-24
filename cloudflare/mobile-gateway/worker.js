// Freefall Mobile text gateway. Provider credentials stay in Worker secrets.
// This is a text-chat bridge, NOT the desktop screen-control executor.
const ALLOWED_ORIGINS = new Set([
  "https://happyhrs-official.github.io"
]);
const json = (body, status=200, origin="") => new Response(JSON.stringify(body), {
  status, headers: {"content-type":"application/json; charset=utf-8","cache-control":"no-store",
  "access-control-allow-origin":origin,"vary":"Origin"}
});
function corsHeaders(origin) {
  return {"access-control-allow-origin":origin,"access-control-allow-methods":"GET,POST,OPTIONS",
    "access-control-allow-headers":"authorization,content-type","access-control-max-age":"86400","vary":"Origin"};
}
export default {
  async fetch(request, env) {
    const origin=request.headers.get("Origin") || "";
    if (!ALLOWED_ORIGINS.has(origin)) return new Response("Origin not allowed",{status:403});
    if (request.method==="OPTIONS") return new Response(null,{status:204,headers:corsHeaders(origin)});
    const url=new URL(request.url);
    if (request.headers.get("Authorization") !== `Bearer ${env.APP_PASSWORD || ""}` || !env.APP_PASSWORD)
      return json({error:"Unauthorized"},401,origin);
    if (request.method==="GET" && url.pathname==="/health")
      return new Response(JSON.stringify({ok:true,service:"freefall-mobile-gateway"}),{headers:{...corsHeaders(origin),"content-type":"application/json","cache-control":"no-store"}});
    if (request.method!=="POST" || url.pathname!=="/v1/chat") return json({error:"Not found"},404,origin);
    if (!env.AI_API_KEY || !env.AI_BASE_URL || !env.AI_MODEL)
      return json({error:"Gateway is missing AI_API_KEY, AI_BASE_URL or AI_MODEL configuration."},503,origin);
    let body;
    try { body=await request.json(); } catch { return json({error:"Invalid JSON"},400,origin); }
    if (!Array.isArray(body.messages) || body.messages.length<1 || body.messages.length>30)
      return json({error:"Send between 1 and 30 messages."},400,origin);
    const messages=[];
    let total=0;
    for (const item of body.messages) {
      if (!item || !["user","assistant"].includes(item.role) || typeof item.content!=="string")
        return json({error:"Invalid message format."},400,origin);
      total+=item.content.length;
      if (item.content.length>12000 || total>40000) return json({error:"Message history is too long."},413,origin);
      messages.push({role:item.role,content:item.content});
    }
    let base;
    try { base=new URL(env.AI_BASE_URL); } catch { return json({error:"AI_BASE_URL is invalid."},500,origin); }
    if (base.protocol!=="https:" || base.username || base.password)
      return json({error:"AI_BASE_URL must be an HTTPS URL without embedded credentials."},500,origin);
    const endpoint=base.toString().replace(/\/$/,"")+"/chat/completions";
    let upstream;
    try {
      upstream=await fetch(endpoint,{method:"POST",headers:{"authorization":`Bearer ${env.AI_API_KEY}`,"content-type":"application/json"},
        body:JSON.stringify({model:env.AI_MODEL,messages,stream:false}),signal:AbortSignal.timeout(60000)});
    } catch { return json({error:"AI provider could not be reached."},502,origin); }
    const raw=await upstream.text();
    if (!upstream.ok) return json({error:`AI provider returned HTTP ${upstream.status}.`},502,origin);
    let result;
    try { result=JSON.parse(raw); } catch { return json({error:"AI provider returned an unreadable response."},502,origin); }
    const answer=result?.choices?.[0]?.message?.content;
    if (typeof answer!=="string" || !answer.trim()) return json({error:"AI provider returned no text."},502,origin);
    return json({reply:answer.trim()},200,origin);
  }
};