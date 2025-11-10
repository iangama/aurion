import express from 'express';
import client from 'prom-client';
import axios from 'axios';
import { startTelemetry } from './otel.js';

(async () => { try { await startTelemetry(); } catch(e){ console.error(e);} })();

const app = express();
app.use(express.json());

// CORS simples p/ web
app.use((req,res,next)=>{
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type,Authorization');
  if (req.method==='OPTIONS') return res.sendStatus(204);
  next();
});

// métricas
const register = new client.Registry();
client.collectDefaultMetrics({ register });
const httpReqs = new client.Counter({ name:'gateway_http_requests_total', help:'total', labelNames:['route','method','status']});
const httpDur = new client.Histogram({ name:'gateway_http_request_duration_seconds', help:'latency', labelNames:['route','method','status'], buckets:[0.01,0.05,0.1,0.3,0.5,1,2,3]});
register.registerMetric(httpReqs);
register.registerMetric(httpDur);
const wrap = (route, handler) => async (req,res)=>{
  const end = httpDur.startTimer({route, method:req.method});
  try{
    await handler(req,res);
    httpReqs.inc({route, method:req.method, status: res.statusCode||200});
  }catch(err){
    const code = err?.status||500;
    res.status(code).json({error: err.message||'error'});
    httpReqs.inc({route, method:req.method, status: code});
  }finally{
    end({route, method:req.method, status: res.statusCode});
  }
};

// backends
const USERS_URL = process.env.USERS_URL || 'http://users:3001';
const ORDERS_URL = process.env.ORDERS_URL || 'http://orders:3002';
const JAEGER_API = process.env.JAEGER_API || 'http://jaeger:16686/api';
const PROM_BASE = process.env.PROM_BASE || 'http://prometheus:9090';

// health & metrics
app.get('/health', (req,res)=> res.json({ok:true, service:'gateway'}));
app.get('/metrics', async (req,res)=>{
  res.set('Content-Type', register.contentType); res.end(await register.metrics());
});

// API proxy simples
app.get('/api/users', wrap('/api/users', async (req,res)=>{
  const r = await axios.get(`${USERS_URL}/users`);
  res.json(r.data);
}));
app.post('/api/users', wrap('/api/users', async (req,res)=>{
  const r = await axios.post(`${USERS_URL}/users`, req.body);
  res.status(201).json(r.data);
}));

app.get('/api/orders', wrap('/api/orders', async (req,res)=>{
  const r = await axios.get(`${ORDERS_URL}/orders`);
  res.json(r.data);
}));
app.post('/api/orders', wrap('/api/orders', async (req,res)=>{
  const r = await axios.post(`${ORDERS_URL}/orders`, req.body);
  res.status(201).json(r.data);
}));

// composições para carga
app.get('/api/mix', wrap('/api/mix', async (req,res)=>{
  const [u1,u2] = await Promise.all([
    axios.get(`${USERS_URL}/users`),
    axios.get(`${ORDERS_URL}/orders`)
  ]);
  res.json({users:u1.data.length, orders:u2.data.length});
}));
app.get('/api/chain', wrap('/api/chain', async (req,res)=>{
  const u = await axios.post(`${USERS_URL}/users`, {name:'Temp '+Date.now()});
  const o = await axios.post(`${ORDERS_URL}/orders`, {userId:u.data.id, amount: 99.9});
  res.json({u:u.data, o:o.data});
}));

// observability helpers (via gateway p/ evitar CORS no front)
app.get('/obs/services', wrap('/obs/services', async (req,res)=>{
  const r = await axios.get(`${JAEGER_API}/services`);
  res.json(r.data);
}));
app.get('/obs/traces', wrap('/obs/traces', async (req,res)=>{
  const {service='gateway', last=120000} = req.query;
  const end = Date.now(); const start = end - Number(last);
  const r = await axios.get(`${JAEGER_API}/traces`, { params: { service, start, end, limit: 5 }});
  res.json(r.data);
}));
app.get('/obs/promql', wrap('/obs/promql', async (req,res)=>{
  const { q='up' } = req.query;
  const r = await axios.get(`${PROM_BASE}/api/v1/query`, { params: { query: q }});
  res.json(r.data);
}));

const PORT = Number(process.env.PORT || 8080);
app.listen(PORT, ()=> console.log(`[gateway] up on :${PORT}`));
