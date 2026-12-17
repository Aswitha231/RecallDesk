
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

function cleanText(value: string) {
  return value
    .replace(/&#x20;/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\\([*_.`#-])/g, '$1');
}

function MemoryCards({data}: {data: unknown}) {
  const source = data as any;
  const items = Array.isArray(source)
    ? source
    : source?.results || [];

  const memories = [...new Set<string>(
    items.map((item: any) =>
      typeof item === 'string'
        ? item
        : item.text || item.body || item.content || ''
    ).filter(Boolean)
  )];

  return (
    <div style={{display:'grid',gap:12,margin:'20px 0'}}>
      <h3>Retrieved customer memories</h3>
      {!memories.length &&
        <p>No readable memory records found.</p>}
      {memories.map((memory,index)=>(
        <div key={index} style={{
          padding:16,
          background:'#f0f7f5',
          border:'1px solid #d5e7e2',
          borderLeft:'4px solid #087f75',
          borderRadius:10,
          color:'#173d35'
        }}>
          <small style={{fontWeight:700}}>
            MEMORY {index+1}
          </small>
          <p>{memory}</p>
        </div>
      ))}
      <small>{memories.length} unique memories retrieved</small>
    </div>
  );
}

import {useState} from 'react';import {api,State,Reply,Customer} from './api';
export function Dashboard({state:s,refresh,logout}:{state:State;refresh:()=>Promise<void>;logout:()=>void}){const customer=s.me.role==='customer',admin=s.me.role==='admin';const [page,setPage]=useState('Overview'),[selected,setSelected]=useState(0),[reply,setReply]=useState<Reply>(),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[edit,setEdit]=useState<Customer>();const uid=customer?s.me.id:selected||s.customers[0]?.id;const name=(id:number)=>s.customers.find(c=>c.id===id)?.name||String(id);async function act(path:string,data:unknown){setBusy(true);setNotice('');try{const r=await api<Reply>(path,data);if(path==='chat')setReply(r);await refresh();setNotice('Saved successfully.');return true}catch(e){setNotice(String(e));return false}finally{setBusy(false)}}const pages=customer?['Overview','Conversations','Tickets','Account','Knowledge base']:['Overview','Customers','Conversations','Tickets','Memory insights','Knowledge base'];return <div className="shell"><aside><h2>◈ RecallDesk</h2><small>SUPPORT WORKSPACE</small>{pages.map(p=><button className={page===p?'active':'ghost'} key={p} onClick={()=>{setPage(p);setNotice('')}}>{p}</button>)}<div className="bottom"><b>{s.me.name}</b><small>{s.me.role}</small><button className="ghost" onClick={logout}>Sign out</button></div></aside><main className="workspace"><div className="top"><div><span className="eyebrow">SERVICE OPERATIONS / {s.me.role.toUpperCase()}</span><h1>{page}</h1></div><button className="ghost" onClick={()=>refresh().catch(e=>setNotice(String(e)))}>Refresh ↻</button></div>{notice&&<p role="status">{notice}</p>}{page==='Overview'&&<><div className="banner"><h2>Welcome, {s.me.name}</h2><p>{customer?'Your connection and support history, together.':'Monitor service requests and customer support activity.'}</p></div><div className="stats">{[['Customers',s.customers.length],['Open requests',s.tickets.filter(t=>t.status!=='Resolved').length],['Resolved',s.tickets.filter(t=>t.status==='Resolved').length],['Memory records',s.memories.length]].filter(x=>!customer||x[0]!=='Customers').map(([k,v])=><section className="panel" key={k}><small>{k}</small><h2>{v}</h2></section>)}</div><section className="panel"><h2>Recent service requests</h2>{s.tickets.slice(-6).reverse().map(t=><article className="feature" key={t.id}>{t.subject} <span className="pill">{t.status}</span></article>)}</section></>}{page==='Customers'&&<section className="panel"><h2>Customer directory</h2>{admin&&<button onClick={()=>setEdit({id:0,name:'',email:'',area:''})}>Add customer</button>}{edit&&<form onSubmit={e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));void act('customer',{...d,id:edit.id}).then(ok=>{if(ok)setEdit(undefined)})}}><input name="name" defaultValue={edit.name} placeholder="Name" required/><input name="email" type="email" defaultValue={edit.email} placeholder="Email" required/><input name="area" defaultValue={edit.area} placeholder="Area" required/>{!edit.id&&<input name="password" type="password" minLength={8} placeholder="Initial password" required/>}<button disabled={busy}>Save</button><button type="button" className="ghost" onClick={()=>setEdit(undefined)}>Cancel</button></form>}<div className="scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Area</th><th></th></tr></thead><tbody>{s.customers.map(c=><tr key={c.id}><td>{c.name}</td><td>{c.email}</td><td>{c.area}</td><td>{admin&&<button className="ghost" onClick={()=>setEdit(c)}>Edit</button>}</td></tr>)}</tbody></table></div></section>}{(page==='Conversations'||page==='Memory insights')&&<>{!customer&&<select value={uid} onChange={e=>setSelected(Number(e.target.value))}>{s.customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>}<section className="panel"><h2>{page==='Conversations'?'Conversation history':'Customer memory'}</h2>{(page==='Conversations'?s.messages:s.memories).filter(m=>m.uid===uid).map(m=><div className={'message '+(m.role==='customer'?'mine':'')} key={m.id}><small>{m.role==='agent'?'Human Support Agent':m.role==='assistant'?'RecallDesk AI':m.role||'Memory'} · {m.created}</small><ReactMarkdown remarkPlugins={[remarkGfm]}>{cleanText(m.body)}</ReactMarkdown></div>)}{!customer&&page==='Conversations'&&uid&&
<form onSubmit={e=>{
    e.preventDefault();
    const f=e.currentTarget;
    const body=new FormData(f).get('body');
    void act('agent-reply',{uid,body}).then(ok=>{
        if(ok)f.reset()
    })
}}>
    <h3>Human support reply</h3>
    <textarea
        name="body"
        placeholder="Write a personal response to this customer..."
        required
    />
    <button disabled={busy}>
        {busy?'Sending...':'Send agent reply'}
    </button>
</form>}
{customer&&<form onSubmit={e=>{e.preventDefault();const f=e.currentTarget;void act('chat',{body:new FormData(f).get('body')});f.reset()}}><textarea name="body" placeholder="How can we help?" required/><button disabled={busy}>{busy?'Working…':'Send message'}</button></form>}</section>{customer&&reply&&<section className="panel"><h2>Memory trace</h2><div style={{padding:12,borderRadius:8,background:"#edf6f3",color:"#173d35",fontWeight:600}}>{reply.mode}</div>{reply.warning&&<p>{reply.warning}</p>}<MemoryCards data={reply.retrieved}/><details><summary>View technical memory trace</summary><pre style={{maxHeight:300,overflow:"auto"}}>{JSON.stringify(reply.retrieved,null,2)}</pre></details><div className="stats"><article><h3>Without memory (illustrative)</h3><ReactMarkdown remarkPlugins={[remarkGfm]}>{cleanText(reply.baseline)}</ReactMarkdown></article><article><h3>With memory</h3><ReactMarkdown remarkPlugins={[remarkGfm]}>{cleanText(reply.reply)}</ReactMarkdown></article></div><form onSubmit={e=>{e.preventDefault();const f=e.currentTarget;void act('feedback',{body:new FormData(f).get('body')});f.reset()}}><input name="body" placeholder="Did the solution work?" required/><button disabled={busy}>Save feedback</button></form></section>}</>}{page==='Tickets'&&<section className="panel"><h2>Service requests</h2>{customer&&<form onSubmit={e=>{e.preventDefault();const f=e.currentTarget;void act('ticket',{subject:new FormData(f).get('subject')});f.reset()}}><input name="subject" placeholder="Describe your issue" required/><button disabled={busy}>Create request</button></form>}<div className="scroll"><table><thead><tr><th>Request</th><th>Customer</th><th>Status</th></tr></thead><tbody>{s.tickets.map(t=><tr key={t.id}><td>#{t.id} · {t.subject}</td><td>{name(t.uid)}</td><td>{customer?<span className="pill">{t.status}</span>:<select value={t.status} disabled={busy} onChange={e=>void act('status',{id:t.id,status:e.target.value})}>{['Open','In progress','Escalated','Resolved'].map(x=><option key={x}>{x}</option>)}</select>}</td></tr>)}</tbody></table></div></section>}{page==='Account'&&<section className="panel"><h2>{s.me.name}</h2><p>{s.customers[0]?.email}</p><p>{s.me.area}</p></section>}{page==='Knowledge base'&&<section className="panel"><h2>Troubleshooting guides</h2>{s.kb.map(k=><article className="feature" key={k.id}>{k.body}</article>)}{admin&&<form onSubmit={e=>{e.preventDefault();const f=e.currentTarget;void act('kb',{body:new FormData(f).get('body')});f.reset()}}><textarea name="body" required placeholder="New guide"/><button disabled={busy}>Add guide</button></form>}</section>}</main></div>}
