import express from 'express';
import client from 'prom-client';
import { startTelemetry } from './otel.js';

(async () => { try { await startTelemetry(); } catch(e){ console.error(e);} })();

const app = express();
app.use(express.json());

const register = new client.Registry();
client.collectDefaultMetrics({ register });
const httpReqs = new client.Counter({ name:'orders_http_requests_total', help:'total', labelNames:['route','method','status']});
register.registerMetric(httpReqs);
const wrap = (route, handler)=> async (req,res)=>{
  try{ await handler(req,res); httpReqs.inc({route,method:req.method,status:res.statusCode||200});}
  catch(e){ const c=e?.status||500; res.status(c).json({error:e.message||'error'}); httpReqs.inc({route,method:req.method,status:c});}
};

let seq=1; const orders=[];
app.get('/health', (req,res)=> res.json({ok:true, service:'orders'}));
app.get('/metrics', async (req,res)=>{ res.set('Content-Type', register.contentType); res.end(await register.metrics()); });

app.get('/orders', wrap('/orders', async (req,res)=>{ res.json(orders); }));
app.post('/orders', wrap('/orders', async (req,res)=>{
  const userId = Number(req.body?.userId||1);
  const amount = Number(req.body?.amount||0);
  const o = { id: seq++, userId, amount };
  orders.push(o);
  res.status(201).json(o);
}));

const PORT = Number(process.env.PORT || 3002);
app.listen(PORT, ()=> console.log(`[orders] up on :${PORT}`));
