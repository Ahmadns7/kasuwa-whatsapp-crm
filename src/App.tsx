import {useEffect,useRef,useState} from 'react'
import type {Contact,Product,Order,Task,Stage} from './lib'
import {uid,money,waLink,fill,orderTotal,parseCSV,toCSV,download} from './lib'

const STAGES:Stage[]=['New','Interested','Quoted','Paid','Delivered','Lost']
const TEMPLATES=[
 {id:'welcome',name:'Welcome / Gaisuwa',en:'Hello {name}, welcome to {business}. How can we help you today?',ha:'Sannu {name}, barka da zuwa {business}. Ta yaya za mu taimaka maka yau?'},
 {id:'quote',name:'Price quote / Farashi',en:'Hello {name}, {product} is {price}. Reply YES and we will reserve it for you.',ha:'Sannu {name}, farashin {product} shi ne {price}. Ka amsa YES za mu ajiye maka.'},
 {id:'follow',name:'Follow-up / Tunatarwa',en:'Hello {name}, just checking in from {business}. Are you still interested?',ha:'Sannu {name}, muna tunatar da kai daga {business}. Har yanzu kana bukata?'},
 {id:'paid',name:'Payment received / An karbi kudi',en:'Thank you {name}. We received your payment for {product}. Your order is being prepared.',ha:'Na gode {name}. Mun karbi kudin {product}. Ana shirya odarka.'},
 {id:'delivered',name:'Delivered / An kai',en:'Hello {name}, your order from {business} has been delivered. Thank you for buying from us!',ha:'Sannu {name}, an kai odarka daga {business}. Na gode da sayayya a wajenmu!'},
 {id:'promo',name:'Promo / Tallace-tallace',en:'Hello {name}! Special offer at {business}: {product} now {price}. Reply to order.',ha:'Sannu {name}! Akwai rangwame a {business}: {product} yanzu {price}. Ka amsa don oda.'},
]
interface State{contacts:Contact[];products:Product[];orders:Order[];tasks:Task[];business:string;ownerPhone:string;lang:'en'|'ha';sample:boolean}
const sample:State={business:'Kano Fresh Mart (Sample)',ownerPhone:'',lang:'en',sample:true,
 contacts:[
  {id:'c1',name:'Aisha Bello (sample)',phone:'08030000001',tag:'Retail',stage:'Interested',note:'Likes rice promos',createdAt:new Date().toISOString()},
  {id:'c2',name:'Musa Ibrahim (sample)',phone:'08030000002',tag:'Wholesale',stage:'Quoted',note:'Asked bulk price',createdAt:new Date().toISOString()},
  {id:'c3',name:'Fatima Yusuf (sample)',phone:'08030000003',tag:'Retail',stage:'Paid',note:'',createdAt:new Date().toISOString()},
  {id:'c4',name:'John Okeke (sample)',phone:'08030000004',tag:'New lead',stage:'New',note:'From Instagram',createdAt:new Date().toISOString()}],
 products:[
  {id:'p1',name:'Rice 25kg (sample)',price:68500,stock:12,desc:'Premium long grain'},
  {id:'p2',name:'Groundnut oil 5L (sample)',price:18500,stock:20,desc:''},
  {id:'p3',name:'Sugar 1kg (sample)',price:1800,stock:80,desc:''}],
 orders:[{id:'o1',contactId:'c3',items:[{productId:'p2',qty:2,price:18500,name:'Groundnut oil 5L (sample)'}],status:'Paid',createdAt:new Date().toISOString(),note:''}],
 tasks:[{id:'t1',contactId:'c2',title:'Send wholesale quote',due:new Date().toISOString().slice(0,10),done:false}]}
const load=():State=>{try{const s=localStorage.getItem('kasuwa-v1');if(s)return JSON.parse(s)}catch{}return sample}
const inp='w-full rounded-xl border border-emerald-900/15 bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 ring-emerald-500'
const btn='rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white active:scale-[.98]'
const ghost='rounded-xl border border-emerald-900/15 bg-white px-3 py-2 text-sm font-semibold'

export default function App(){
 const [s,setS]=useState<State>(load);const [tab,setTab]=useState('home');const [q,setQ]=useState('');const [toast,setToast]=useState('')
 const [nc,setNc]=useState({name:'',phone:'',tag:'Retail'});const [np,setNp]=useState({name:'',price:'',stock:'',desc:''})
 const [tpl,setTpl]=useState(TEMPLATES[0].id);const [selContact,setSelContact]=useState('');const [selProduct,setSelProduct]=useState('')
 const [orderContact,setOrderContact]=useState('');const [orderProduct,setOrderProduct]=useState('');const [qty,setQty]=useState(1)
 const [taskTitle,setTaskTitle]=useState('');const [taskContact,setTaskContact]=useState('');const [broadcastTag,setBroadcastTag]=useState('All')
 const [installEvt,setInstallEvt]=useState<any>(null);const fileRef=useRef<HTMLInputElement>(null);const backupRef=useRef<HTMLInputElement>(null)
 useEffect(()=>{localStorage.setItem('kasuwa-v1',JSON.stringify(s))},[s])
 useEffect(()=>{const h=(e:any)=>{e.preventDefault();setInstallEvt(e)};window.addEventListener('beforeinstallprompt',h);return()=>window.removeEventListener('beforeinstallprompt',h)},[])
 const say=(m:string)=>{setToast(m);setTimeout(()=>setToast(''),2600)}
 const revenue=s.orders.filter(o=>o.status==='Paid'||o.status==='Delivered').reduce((a,o)=>a+orderTotal(o),0)
 const due=s.tasks.filter(t=>!t.done&&t.due<=new Date().toISOString().slice(0,10))
 const contactById=(id:string)=>s.contacts.find(c=>c.id===id)
 const filtered=s.contacts.filter(c=>(c.name+c.phone+c.tag).toLowerCase().includes(q.toLowerCase()))
 const template=TEMPLATES.find(t=>t.id===tpl)!;const tc=contactById(selContact)||s.contacts[0];const tp=s.products.find(p=>p.id===selProduct)||s.products[0]
 const msg=tc?fill(s.lang==='ha'?template.ha:template.en,{name:tc.name.split(' ')[0],business:s.business,product:tp?.name||'our product',price:tp?money(tp.price):''}):''
 const catalogText=`🛍️ ${s.business}\n`+s.products.map(p=>`• ${p.name} — ${money(p.price)}${p.stock<=0?' (sold out)':''}`).join('\n')+'\nReply with the item name to order.'
 const tabs=[['home','🏠 Home'],['contacts','👥 Customers'],['pipeline','📊 Pipeline'],['catalog','🛍️ Catalog'],['orders','🧾 Orders'],['messages','💬 Messages'],['more','⚙️ More']]
 return <div className="min-h-screen bg-[#f2f7f3] text-emerald-950 pb-24 md:pb-8">
  <header className="sticky top-0 z-20 bg-[#052e22] text-white shadow"><div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-3">
   <div className="text-3xl">🧺</div><div className="flex-1 min-w-0"><h1 className="font-black text-xl leading-none">Kasuwa</h1><p className="text-emerald-200 text-xs truncate">{s.business} · WhatsApp CRM · offline</p></div>
   <button className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-bold" onClick={()=>setS({...s,lang:s.lang==='en'?'ha':'en'})}>{s.lang==='en'?'Hausa':'English'}</button>
   {installEvt&&<button className="rounded-full bg-yellow-400 text-emerald-950 px-3 py-1.5 text-sm font-black" onClick={async()=>{installEvt.prompt();setInstallEvt(null)}}>Install</button>}
  </div><nav className="hidden md:flex mx-auto max-w-6xl px-4 pb-3 gap-2">{tabs.map(([id,label])=><button key={id} onClick={()=>setTab(id)} className={`rounded-full px-3 py-1.5 text-sm font-bold ${tab===id?'bg-white text-emerald-900':'bg-white/10'}`}>{label}</button>)}</nav></header>
  <main className="mx-auto max-w-6xl px-4 py-5 animate-fade-up">
   {s.sample&&<div className="mb-4 rounded-2xl bg-yellow-100 border border-yellow-300 p-3 text-sm flex gap-3 items-center"><span className="flex-1">👋 Sample data is labelled “(sample)”. Clear it and add your real customers when ready.</span><button className={ghost} onClick={()=>setS({contacts:[],products:[],orders:[],tasks:[],business:'My Business',ownerPhone:'',lang:s.lang,sample:false})}>Start fresh</button></div>}
   {tab==='home'&&<Home s={s} revenue={revenue} due={due} go={setTab} contactById={contactById}/>}
   {tab==='contacts'&&<section><h2 className="text-2xl font-black mb-3">Customers</h2>
    <div className="grid md:grid-cols-[1fr_360px] gap-4"><div>
     <input className={inp} placeholder="Search name, phone or tag…" value={q} onChange={e=>setQ(e.target.value)}/>
     <div className="mt-3 space-y-2">{filtered.map(c=><div key={c.id} className="bg-white rounded-2xl p-3 shadow-sm flex gap-3 items-center">
      <div className="w-11 h-11 rounded-full bg-emerald-100 grid place-items-center font-black">{c.name[0]}</div>
      <div className="flex-1 min-w-0"><b className="block truncate">{c.name}</b><span className="text-xs text-slate-500">{c.phone} · {c.tag} · {c.stage}</span></div>
      <a className="rounded-full bg-[#25D366] text-white px-3 py-2 text-sm font-black" target="_blank" href={waLink(c.phone,fill(s.lang==='ha'?TEMPLATES[0].ha:TEMPLATES[0].en,{name:c.name.split(' ')[0],business:s.business,product:'',price:''}))}>WhatsApp</a>
      <button aria-label="Delete" onClick={()=>setS({...s,contacts:s.contacts.filter(x=>x.id!==c.id)})}>🗑️</button></div>)}
      {!filtered.length&&<p className="text-slate-500 bg-white rounded-2xl p-6 text-center">No customers yet. Add your first one →</p>}</div></div>
     <form className="bg-white rounded-2xl p-4 shadow-sm h-fit space-y-2" onSubmit={e=>{e.preventDefault();if(!nc.name||!nc.phone)return;setS({...s,contacts:[{id:uid(),...nc,stage:'New',note:'',createdAt:new Date().toISOString()},...s.contacts],sample:false});setNc({name:'',phone:'',tag:'Retail'});say('Customer added ✅')}}>
      <h3 className="font-black">Add customer</h3><input className={inp} placeholder="Name" value={nc.name} onChange={e=>setNc({...nc,name:e.target.value})}/>
      <input className={inp} placeholder="Phone e.g. 0803…" inputMode="tel" value={nc.phone} onChange={e=>setNc({...nc,phone:e.target.value})}/>
      <input className={inp} placeholder="Tag e.g. Retail, Wholesale, VIP" value={nc.tag} onChange={e=>setNc({...nc,tag:e.target.value})}/>
      <button className={btn+' w-full'}>Add customer</button>
      <div className="flex gap-2"><button type="button" className={ghost+' flex-1'} onClick={()=>fileRef.current?.click()}>Import CSV</button>
      <button type="button" className={ghost+' flex-1'} onClick={()=>download('kasuwa-customers.csv',toCSV(s.contacts.map(c=>({name:c.name,phone:c.phone,tag:c.tag,stage:c.stage}))),'text/csv')}>Export CSV</button></div>
      <input ref={fileRef} type="file" accept=".csv" hidden onChange={async e=>{const f=e.target.files?.[0];if(!f)return;const rows=parseCSV(await f.text());setS({...s,contacts:[...rows,...s.contacts]});say(`Imported ${rows.length} customers ✅`)}}/>
      <p className="text-xs text-slate-500">CSV columns: name,phone,tag</p></form></div></section>}
   {tab==='pipeline'&&<section><h2 className="text-2xl font-black mb-1">Sales pipeline</h2><p className="text-sm text-slate-500 mb-3">Move each customer as they go from enquiry to delivery.</p>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{STAGES.map(stage=><div key={stage} className="bg-white/70 rounded-2xl p-3 min-h-32"><h3 className="font-black mb-2">{stage} <span className="text-emerald-600">{s.contacts.filter(c=>c.stage===stage).length}</span></h3>
     {s.contacts.filter(c=>c.stage===stage).map(c=><div key={c.id} className="bg-white rounded-xl p-3 shadow-sm mb-2"><b className="block text-sm">{c.name}</b><span className="text-xs text-slate-500">{c.tag}</span>
      <select className="mt-2 w-full rounded-lg border p-1.5 text-sm" value={c.stage} onChange={e=>setS({...s,contacts:s.contacts.map(x=>x.id===c.id?{...x,stage:e.target.value as Stage}:x)})}>{STAGES.map(x=><option key={x}>{x}</option>)}</select></div>)}
    </div>)}</div></section>}
   {tab==='catalog'&&<section><h2 className="text-2xl font-black mb-3">Catalog</h2><div className="grid md:grid-cols-[1fr_340px] gap-4"><div className="grid sm:grid-cols-2 gap-3">
    {s.products.map(p=><div key={p.id} className="bg-white rounded-2xl p-4 shadow-sm"><div className="flex justify-between"><b>{p.name}</b><button onClick={()=>setS({...s,products:s.products.filter(x=>x.id!==p.id)})}>🗑️</button></div>
     <p className="text-2xl font-black text-emerald-700">{money(p.price)}</p><p className="text-sm text-slate-500">{p.desc} · Stock: {p.stock}</p>
     <div className="flex gap-2 mt-3"><button className={ghost} onClick={()=>setS({...s,products:s.products.map(x=>x.id===p.id?{...x,stock:Math.max(0,x.stock-1)}:x)})}>− stock</button>
     <button className={ghost} onClick={()=>setS({...s,products:s.products.map(x=>x.id===p.id?{...x,stock:x.stock+1}:x)})}>+ stock</button></div></div>)}
    {!s.products.length&&<p className="bg-white rounded-2xl p-6 text-slate-500">No products yet.</p>}</div>
    <div className="space-y-4"><form className="bg-white rounded-2xl p-4 shadow-sm space-y-2" onSubmit={e=>{e.preventDefault();if(!np.name||!np.price)return;setS({...s,products:[{id:uid(),name:np.name,price:+np.price,stock:+np.stock||0,desc:np.desc},...s.products],sample:false});setNp({name:'',price:'',stock:'',desc:''});say('Product added ✅')}}>
     <h3 className="font-black">Add product</h3><input className={inp} placeholder="Product name" value={np.name} onChange={e=>setNp({...np,name:e.target.value})}/>
     <input className={inp} placeholder="Price ₦" inputMode="numeric" value={np.price} onChange={e=>setNp({...np,price:e.target.value})}/>
     <input className={inp} placeholder="Stock quantity" inputMode="numeric" value={np.stock} onChange={e=>setNp({...np,stock:e.target.value})}/>
     <input className={inp} placeholder="Short description" value={np.desc} onChange={e=>setNp({...np,desc:e.target.value})}/><button className={btn+' w-full'}>Add product</button></form>
     <div className="bg-emerald-900 text-white rounded-2xl p-4"><h3 className="font-black mb-2">Share catalog on WhatsApp</h3><pre className="whitespace-pre-wrap text-sm bg-white/10 rounded-xl p-3">{catalogText}</pre>
     <div className="flex gap-2 mt-3"><button className="flex-1 rounded-xl bg-[#25D366] py-2.5 font-black" onClick={()=>window.open(`https://wa.me/?text=${encodeURIComponent(catalogText)}`)}>Share</button>
     <button className="flex-1 rounded-xl bg-white text-emerald-900 py-2.5 font-black" onClick={()=>{navigator.clipboard?.writeText(catalogText);say('Catalog copied ✅')}}>Copy</button></div></div></div></div></section>}
   {tab==='orders'&&<section><h2 className="text-2xl font-black mb-3">Orders & receipts</h2><div className="grid md:grid-cols-[1fr_340px] gap-4"><div className="space-y-2">
    {s.orders.map(o=>{const c=contactById(o.contactId);const receipt=`🧾 ${s.business}\nReceipt ${o.id.slice(0,6).toUpperCase()}\nCustomer: ${c?.name||''}\n`+o.items.map(i=>`${i.qty} × ${i.name} — ${money(i.qty*i.price)}`).join('\n')+`\nTotal: ${money(orderTotal(o))}\nStatus: ${o.status}\nNa gode! Thank you.`;return <div key={o.id} className="bg-white rounded-2xl p-4 shadow-sm">
     <div className="flex flex-wrap gap-2 items-center"><b className="flex-1">{c?.name||'Customer'} · {money(orderTotal(o))}</b>
     <select className="rounded-lg border p-1.5 text-sm" value={o.status} onChange={e=>setS({...s,orders:s.orders.map(x=>x.id===o.id?{...x,status:e.target.value as Order['status']}:x)})}>{['Pending','Paid','Delivered','Cancelled'].map(x=><option key={x}>{x}</option>)}</select></div>
     <p className="text-sm text-slate-500">{o.items.map(i=>`${i.qty} × ${i.name}`).join(', ')} · {new Date(o.createdAt).toLocaleDateString()}</p>
     <div className="flex gap-2 mt-2">{c&&<a target="_blank" className="rounded-xl bg-[#25D366] text-white px-3 py-2 text-sm font-black" href={waLink(c.phone,receipt)}>Send receipt</a>}
     <button className={ghost} onClick={()=>{navigator.clipboard?.writeText(receipt);say('Receipt copied ✅')}}>Copy receipt</button>
     <button className={ghost} onClick={()=>setS({...s,orders:s.orders.filter(x=>x.id!==o.id)})}>🗑️</button></div></div>})}
    {!s.orders.length&&<p className="bg-white rounded-2xl p-6 text-slate-500">No orders yet.</p>}</div>
    <form className="bg-white rounded-2xl p-4 shadow-sm h-fit space-y-2" onSubmit={e=>{e.preventDefault();const c=contactById(orderContact)||s.contacts[0];const p=s.products.find(x=>x.id===orderProduct)||s.products[0];if(!c||!p)return say('Add a customer and product first');setS({...s,orders:[{id:uid(),contactId:c.id,items:[{productId:p.id,qty,price:p.price,name:p.name}],status:'Pending',createdAt:new Date().toISOString(),note:''}],products:s.products.map(x=>x.id===p.id?{...x,stock:Math.max(0,x.stock-qty)}:x),contacts:s.contacts.map(x=>x.id===c.id?{...x,stage:'Quoted'}:x)});say('Order created ✅')}}>
     <h3 className="font-black">New order</h3><select className={inp} value={orderContact} onChange={e=>setOrderContact(e.target.value)}><option value="">Choose customer</option>{s.contacts.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
     <select className={inp} value={orderProduct} onChange={e=>setOrderProduct(e.target.value)}><option value="">Choose product</option>{s.products.map(p=><option key={p.id} value={p.id}>{p.name} — {money(p.price)}</option>)}</select>
     <label className="text-sm">Quantity<input className={inp} type="number" min={1} value={qty} onChange={e=>setQty(Math.max(1,+e.target.value))}/></label>
     <button className={btn+' w-full'}>Create order</button></form></div></section>}
   {tab==='messages'&&<section><h2 className="text-2xl font-black mb-3">Messages {s.lang==='ha'?'· Hausa':'· English'}</h2><div className="grid md:grid-cols-2 gap-4">
    <div className="bg-white rounded-2xl p-4 shadow-sm space-y-2"><h3 className="font-black">Template message</h3>
     <select className={inp} value={tpl} onChange={e=>setTpl(e.target.value)}>{TEMPLATES.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select>
     <select className={inp} value={selContact} onChange={e=>setSelContact(e.target.value)}><option value="">Choose customer</option>{s.contacts.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
     <select className={inp} value={selProduct} onChange={e=>setSelProduct(e.target.value)}><option value="">Choose product</option>{s.products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
     <div className="bg-[#dcf8c6] rounded-2xl rounded-tl-sm p-3 text-sm">{msg||'Add a customer first.'}</div>
     {tc&&<a target="_blank" className="block text-center rounded-xl bg-[#25D366] text-white py-3 font-black" href={waLink(tc.phone,msg)}>Send on WhatsApp</a>}
     <p className="text-xs text-slate-500">Kasuwa opens WhatsApp with the message ready — you press send. No WhatsApp API fees, no ban-risk automation.</p></div>
    <div className="bg-white rounded-2xl p-4 shadow-sm"><h3 className="font-black">Broadcast queue</h3><p className="text-sm text-slate-500 mb-2">Pick a tag, then tap each customer to send. Safe, manual, free.</p>
     <select className={inp} value={broadcastTag} onChange={e=>setBroadcastTag(e.target.value)}><option>All</option>{[...new Set(s.contacts.map(c=>c.tag))].map(t=><option key={t}>{t}</option>)}</select>
     <div className="mt-3 space-y-2 max-h-80 overflow-auto">{s.contacts.filter(c=>broadcastTag==='All'||c.tag===broadcastTag).map(c=>{const m=fill(s.lang==='ha'?template.ha:template.en,{name:c.name.split(' ')[0],business:s.business,product:tp?.name||'',price:tp?money(tp.price):''});return <a key={c.id} target="_blank" href={waLink(c.phone,m)} className="flex justify-between bg-emerald-50 rounded-xl p-3 text-sm"><span><b>{c.name}</b> · {c.tag}</span><span>Send →</span></a>})}</div></div>
   </div></section>}
   {tab==='more'&&<section className="grid md:grid-cols-2 gap-4">
    <div className="bg-white rounded-2xl p-4 shadow-sm space-y-2"><h3 className="font-black text-lg">Follow-ups</h3>
     <form className="flex gap-2" onSubmit={e=>{e.preventDefault();const c=contactById(taskContact)||s.contacts[0];if(!c||!taskTitle)return;setS({...s,tasks:[{id:uid(),contactId:c.id,title:taskTitle,due:new Date().toISOString().slice(0,10),done:false},...s.tasks]});setTaskTitle('')}}>
      <input className={inp} placeholder="e.g. Call about delivery" value={taskTitle} onChange={e=>setTaskTitle(e.target.value)}/><button className={btn}>Add</button></form>
     <select className={inp} value={taskContact} onChange={e=>setTaskContact(e.target.value)}><option value="">Customer</option>{s.contacts.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
     {s.tasks.map(t=><label key={t.id} className="flex gap-2 bg-emerald-50 rounded-xl p-3 text-sm"><input type="checkbox" checked={t.done} onChange={()=>setS({...s,tasks:s.tasks.map(x=>x.id===t.id?{...x,done:!x.done}:x)})}/><span className={t.done?'line-through flex-1':'flex-1'}>{t.title} — {contactById(t.contactId)?.name}</span><span>{t.due}</span></label>)}
    </div>
    <div className="bg-white rounded-2xl p-4 shadow-sm space-y-2"><h3 className="font-black text-lg">Business & backup</h3>
     <label className="text-sm">Business name<input className={inp} value={s.business} onChange={e=>setS({...s,business:e.target.value,sample:false})}/></label>
     <label className="text-sm">Your WhatsApp number<input className={inp} value={s.ownerPhone} onChange={e=>setS({...s,ownerPhone:e.target.value})} placeholder="0803…"/></label>
     <div className="flex gap-2"><button className={ghost+' flex-1'} onClick={()=>download('kasuwa-backup.json',JSON.stringify(s,null,2),'application/json')}>⬇ Backup</button>
     <button className={ghost+' flex-1'} onClick={()=>backupRef.current?.click()}>⬆ Restore</button></div>
     <input ref={backupRef} type="file" accept=".json" hidden onChange={async e=>{const f=e.target.files?.[0];if(!f)return;try{setS(JSON.parse(await f.text()));say('Backup restored ✅')}catch{say('Invalid backup file')}}}/>
     <p className="text-xs text-slate-500">All data stays on this device. No account, no server, no tracking. Back up before changing phones.</p>
     <button className="text-red-600 text-sm font-bold" onClick={()=>{if(confirm('Delete all Kasuwa data on this device?'))setS({contacts:[],products:[],orders:[],tasks:[],business:'My Business',ownerPhone:'',lang:s.lang,sample:false})}}>Delete all data</button>
    </div>
    <div className="bg-emerald-900 text-white rounded-2xl p-5 md:col-span-2"><h3 className="font-black text-lg">Built by MercuReal Tech Solutions</h3>
     <p className="text-emerald-100 text-sm mt-1">Free & open source (MIT). Kasuwa means “market” in Hausa. Need a custom shop, website or automation for your business?</p>
     <a className="inline-block mt-3 rounded-xl bg-yellow-400 text-emerald-950 px-4 py-2 font-black" target="_blank" href="https://mercurealtechsolutions.gt.tc">mercurealtechsolutions.gt.tc</a></div>
   </section>}
  </main>
  <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-white border-t flex overflow-x-auto">{tabs.map(([id,label])=><button key={id} onClick={()=>setTab(id)} className={`flex-1 min-w-[72px] py-2.5 text-[11px] font-bold ${tab===id?'text-emerald-700 bg-emerald-50':'text-slate-500'}`}>{label}</button>)}</nav>
  {toast&&<div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-30 bg-emerald-950 text-white px-4 py-2.5 rounded-full shadow-lg text-sm font-bold">{toast}</div>}
 </div>
}
function Home({s,revenue,due,go,contactById}:any){
 const cards=[['💰 Revenue (paid)',money(revenue)],['👥 Customers',s.contacts.length],['🧾 Orders',s.orders.length],['⏰ Follow-ups due',due.length]]
 return <section><div className="rounded-3xl bg-gradient-to-br from-emerald-800 to-teal-600 text-white p-6 mb-4">
  <h2 className="text-3xl font-black">{s.lang==='ha'?'Barka da zuwa Kasuwa 🧺':'Welcome to Kasuwa 🧺'}</h2>
  <p className="text-emerald-100 mt-1 max-w-2xl">{s.lang==='ha'?'Sarrafa kwastomomi, kaya, oda da saƙonnin WhatsApp — kyauta, ba tare da intanet ba.':'Run your WhatsApp shop like a pro: customers, catalog, orders, receipts and follow-ups — free, offline, no API fees.'}</p>
  <div className="flex flex-wrap gap-2 mt-4"><button className="rounded-xl bg-yellow-400 text-emerald-950 px-4 py-2.5 font-black" onClick={()=>go('contacts')}>Add customer</button>
  <button className="rounded-xl bg-white/15 px-4 py-2.5 font-black" onClick={()=>go('catalog')}>Share catalog</button>
  <button className="rounded-xl bg-white/15 px-4 py-2.5 font-black" onClick={()=>go('messages')}>Send message</button></div></div>
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">{cards.map(([l,v])=><div key={l} className="bg-white rounded-2xl p-4 shadow-sm"><p className="text-xs text-slate-500 font-bold">{l}</p><p className="text-2xl font-black mt-1">{v}</p></div>)}</div>
  <div className="grid md:grid-cols-2 gap-4"><div className="bg-white rounded-2xl p-4 shadow-sm"><h3 className="font-black mb-2">Pipeline</h3>
   {STAGES.map(st=>{const n=s.contacts.filter((c:Contact)=>c.stage===st).length;const max=Math.max(1,s.contacts.length);return <div key={st} className="flex items-center gap-2 text-sm mb-1.5"><span className="w-24">{st}</span><div className="flex-1 bg-emerald-50 rounded-full h-3"><div className="bg-emerald-500 h-3 rounded-full" style={{width:`${n/max*100}%`}}/></div><b>{n}</b></div>})}</div>
   <div className="bg-white rounded-2xl p-4 shadow-sm"><h3 className="font-black mb-2">Follow-ups due</h3>
   {due.length?due.map((t:Task)=><p key={t.id} className="text-sm bg-yellow-50 rounded-xl p-3 mb-2">⏰ {t.title} — {contactById(t.contactId)?.name}</p>):<p className="text-sm text-slate-500">Nothing due. 🎉 Add follow-ups in More.</p>}
   <h3 className="font-black mt-4 mb-2">Low stock</h3>{s.products.filter((p:Product)=>p.stock<=3).map((p:Product)=><p key={p.id} className="text-sm">⚠️ {p.name}: {p.stock} left</p>)||null}
   {!s.products.some((p:Product)=>p.stock<=3)&&<p className="text-sm text-slate-500">Stock looks healthy.</p>}</div></div></section>
}
