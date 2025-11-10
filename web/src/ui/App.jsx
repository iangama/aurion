import React, { useEffect, useState } from "react";
import axios from "axios";
const API = import.meta.env.VITE_API_BASE || "http://localhost:8080";

function Box({title,children}) {
  return <div style={{background:"#121a2b",border:"1px solid #253055",borderRadius:14,padding:16,boxShadow:"0 8px 20px rgba(0,0,0,.25)"}}>
    <div style={{color:"#65d1ff",fontWeight:700,marginBottom:10}}>{title}</div>
    <div>{children}</div>
  </div>
}

export default function App(){
  const [services,setServices]=useState([]);
  const [users,setUsers]=useState([]);
  const [orders,setOrders]=useState([]);
  const [status,setStatus]=useState({});

  const fetchServices = async()=> {
    const r = await axios.get(`${API}/obs/services`);
    setServices(r.data.data||[]);
  };
  const fetchUsers = async()=> {
    const r = await axios.get(`${API}/api/users`); setUsers(r.data||[]);
  };
  const fetchOrders = async()=> {
    const r = await axios.get(`${API}/api/orders`); setOrders(r.data||[]);
  };
  const addUser = async()=> {
    const r = await axios.post(`${API}/api/users`, { name: "User "+Date.now() });
    await fetchUsers();
  };
  const addOrder = async()=> {
    if(users.length===0) await addUser();
    const id = (users[0]?.id)||1;
    await axios.post(`${API}/api/orders`, { userId:id, amount: Math.round(Math.random()*1000)/10 });
    await fetchOrders();
  };
  const ping = async()=> {
    const r = await axios.get(`${API}/health`);
    setStatus(r.data);
  };
  const traces = async()=> {
    await axios.get(`${API}/obs/traces?service=gateway&last=120000`);
  };
  const prom = async()=> {
    await axios.get(`${API}/obs/promql?q=up`);
  };

  useEffect(()=>{
    fetchServices(); fetchUsers(); fetchOrders(); ping();
    const id=setInterval(()=>{fetchServices();},5000); return ()=>clearInterval(id);
  },[]);

  return (
    <div style={{maxWidth:1100,margin:"40px auto",display:"grid",gap:16}}>
      <h1 style={{fontSize:28,color:"#65d1ff",fontWeight:800,letterSpacing:.5}}>AURION – Observability Dashboard</h1>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16}}>
        <Box title="Gateway /health">
          <pre style={{whiteSpace:"pre-wrap"}}>{JSON.stringify(status,null,2)}</pre>
          <button onClick={ping} style={btn}>Ping</button>
        </Box>
        <Box title="Jaeger Services (via gateway)">
          <ul style={{margin:0,paddingLeft:18}}>
            {services.map(s=><li key={s}>{s}</li>)}
          </ul>
          <div style={{display:"flex",gap:8,marginTop:8}}>
            <button onClick={traces} style={btn}>Fetch Traces</button>
            <a href="http://localhost:16686" target="_blank" style={linkBtn}>Abrir Jaeger</a>
          </div>
        </Box>
        <Box title="Prometheus (via gateway)">
          <div>Consulta: <code>up</code></div>
          <div style={{display:"flex",gap:8,marginTop:8}}>
            <button onClick={prom} style={btn}>Query</button>
            <a href="http://localhost:9091" target="_blank" style={linkBtn}>Abrir Prometheus</a>
          </div>
        </Box>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <Box title={`Users (${users.length})`}>
          <div style={{display:"flex",gap:8,marginBottom:8}}>
            <button onClick={addUser} style={btn}>+ Add User</button>
            <button onClick={fetchUsers} style={btnGhost}>Recarregar</button>
          </div>
          <table style={table}><thead><tr><th>ID</th><th>Name</th></tr></thead>
          <tbody>{users.map(u=><tr key={u.id}><td>{u.id}</td><td>{u.name}</td></tr>)}</tbody></table>
        </Box>
        <Box title={`Orders (${orders.length})`}>
          <div style={{display:"flex",gap:8,marginBottom:8}}>
            <button onClick={addOrder} style={btn}>+ Add Order</button>
            <button onClick={fetchOrders} style={btnGhost}>Recarregar</button>
          </div>
          <table style={table}><thead><tr><th>ID</th><th>User</th><th>Amount</th></tr></thead>
          <tbody>{orders.map(o=><tr key={o.id}><td>{o.id}</td><td>{o.userId}</td><td>{o.amount}</td></tr>)}</tbody></table>
        </Box>
      </div>
    </div>
  );
}

const btn={background:"#2c8fff",color:"#0b1220",border:"none",padding:"8px 12px",borderRadius:10,fontWeight:700,cursor:"pointer"};
const btnGhost={background:"transparent",color:"#c7d9ff",border:"1px solid #2c8fff88",padding:"8px 12px",borderRadius:10,cursor:"pointer"};
const linkBtn={...btn,display:"inline-block",textDecoration:"none"};
const table={width:"100%",borderCollapse:"collapse",border:"1px solid #253055"};
