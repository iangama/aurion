import express from 'express';
import client from 'prom-client';
import { startTelemetry } from './otel.js';

(async () => { try { await startTelemetry(); } catch(e){ console.error(e);} })();

const app = express();
app.use(express.json());

const register = new client.Registry();
client.collectDefaultMetrics({ register });
const httpReqs = new client.Counter({ name:'users_http_requests_total', help:'total', labelNames:['route','method','status']});
register.registerMetric(httpReqs);
const wrap = (route, handler)=> async (req,res)=>{
  try{ await handler(req,res); httpReqs.inc({route,method:req.method,status:res.statusCode||200});}
  catch(e){ const c=e?.status||500; res.status(c).json({error:e.message||'error'}); httpReqs.inc({route,method:req.method,status:c});}
};

let seq=1; const users=[];
app.get('/health', (req,res)=> res.json({ok:true, service:'users'}));
app.get('/metrics', async (req,res)=>{ res.set('Content-Type', register.contentType); res.end(await register.metrics()); });

app.get('/users', wrap('/users', async (req,res)=>{ res.json(users); }));
app.post('/users', wrap('/users', async (req,res)=>{
  const name = req.body?.name || `User ${seq}`;
  const u = { id: seq++, name };
  users.push(u);
  res.status(201).json(u);
}));

const PORT = Number(process.env.PORT || 3001);
app.listen(PORT, ()=> console.log(`[users] up on :${PORT}`));
