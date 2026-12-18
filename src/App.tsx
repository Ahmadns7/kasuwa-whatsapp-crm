import {useEffect,useMemo,useRef,useState} from 'react'
import type {Contact,Product,Order,Task,Stage,KasuwaData} from './lib'
import {APP_VERSION,LIMITS,STAGES,DEFAULT_TEMPLATES,uid,money,waLink,fill,orderTotal,download,stamp,
 sanitizeData,makeBackup,parseBackup,mergeData,counts,toCSV,parseContactsCSV,parseProductsCSV,
 SAMPLE_CUSTOMERS_CSV,SAMPLE_PRODUCTS_CSV,isValidPhone,cleanPhone,makeTestData,STORAGE_KEYS} from './lib'

const sampleData=():KasuwaData=>sanitizeData({settings:{business:'Kano Fresh Mart (Sample)',ownerPhone:'',lang:'en',sample:true},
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
 tasks:[{id:'t1',contactId:'c2',title:'Send wholesale quote',due:new Date().toISOString().slice(0,10),done:false}],
 templates:DEFAULT_TEMPLATES})
function loadMode(testMode:boolean):KasuwaData{
 try{
  if(testMode){const raw=localStorage.getItem(STORAGE_KEYS.test);return raw?sanitizeData(JSON.parse(raw)):makeTestData()}
  const v2=localStorage.getItem(STORAGE_KEYS.real);if(v2)return sanitizeData(JSON.parse(v2))
  const v1=localStorage.getItem(STORAGE_KEYS.realLegacy);if(v1)return sanitizeData(JSON.parse(v1))
 }catch(e){
  try{const raw=localStorage.getItem(testMode?STORAGE_KEYS.test:STORAGE_KEYS.real)||(!testMode?localStorage.getItem(STORAGE_KEYS.realLegacy):null)
   if(raw)localStorage.setItem(testMode?'kasuwa-test-corrupt-backup':'kasuwa-corrupt-backup',raw)}catch{/* storage unavailable */}
  console.warn('Kasuwa: saved data was unreadable, kept a copy',e)
 }
 return testMode?makeTestData():sampleData()
}
function initialTestMode(){try{return localStorage.getItem(STORAGE_KEYS.testMode)==='1'}catch{return false}}
const inp='w-full min-h-11 rounded-xl border border-emerald-950/15 bg-white px-3.5 py-2.5 text-base md:text-sm outline-none focus-visible:ring-2 ring-emerald-500 placeholder:text-slate-400'
const btn='min-h-11 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-500 focus-visible:ring-2 ring-emerald-300 active:scale-[.98] disabled:opacity-50'
const ghost='min-h-11 rounded-xl border border-emerald-950/15 bg-white px-3.5 py-2 text-sm font-semibold transition hover:bg-emerald-50 focus-visible:ring-2 ring-emerald-400 active:scale-[.98]'
const card='rounded-3xl border border-emerald-950/[.07] bg-white p-4 sm:p-5 shadow-[0_10px_35px_-18px_rgba(6,60,40,.35)]'
const h2='text-2xl sm:text-3xl font-black tracking-tight'
const rel={target:'_blank',rel:'noopener noreferrer'} as const

export default function App(){
 const [testMode,setTestMode]=useState<boolean>(initialTestMode);const [s,setS]=useState<KasuwaData>(()=>loadMode(initialTestMode()));const [tab,setTab]=useState('home');const [q,setQ]=useState('');const [toast,setToast]=useState('')
 const [saveError,setSaveError]=useState('')
 const [nc,setNc]=useState({name:'',phone:'',tag:'Retail'});const [np,setNp]=useState({name:'',price:'',stock:'',desc:''})
 const [tpl,setTpl]=useState('welcome');const [selContact,setSelContact]=useState('');const [selProduct,setSelProduct]=useState('')
 const [orderContact,setOrderContact]=useState('');const [orderProduct,setOrderProduct]=useState('');const [qty,setQty]=useState(1)
 const [taskTitle,setTaskTitle]=useState('');const [taskContact,setTaskContact]=useState('');const [broadcastTag,setBroadcastTag]=useState('All')
 const [installEvt,setInstallEvt]=useState<any>(null)
 const [pendingImport,setPendingImport]=useState<KasuwaData|null>(null)
 const fileRef=useRef<HTMLInputElement>(null);const backupRef=useRef<HTMLInputElement>(null);const prodCsvRef=useRef<HTMLInputElement>(null)
 const lang=s.settings.lang,business=s.settings.business
 useEffect(()=>{try{localStorage.setItem(testMode?STORAGE_KEYS.test:STORAGE_KEYS.real,JSON.stringify(s));setSaveError('')}
  catch{setSaveError('⚠️ Device storage is full — your latest changes could not be saved. Download a backup now (More → Your data).')}},[s,testMode])
 useEffect(()=>{const h=(e:any)=>{e.preventDefault();setInstallEvt(e)};window.addEventListener('beforeinstallprompt',h);return()=>window.removeEventListener('beforeinstallprompt',h)},[])
 useEffect(()=>{const h=(e:KeyboardEvent)=>{if(e.key==='Escape')setPendingImport(null)};window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h)},[])
 const say=(m:string)=>{setToast(m);window.setTimeout(()=>setToast(''),3400)}
 const switchMode=(next:boolean)=>{try{localStorage.setItem(STORAGE_KEYS.testMode,next?'1':'0')}catch{/* ignore */}
  setS(loadMode(next));setTestMode(next);setTab('home');setQ('');setPendingImport(null)
  say(next?'🧪 TEST MODE ON — dummy data only. Your real data is untouched.':'✅ Test mode OFF — back to your real data.')}
 const resetTestData=()=>{if(!testMode)return;if(confirm('Reset dummy data? Test changes will be replaced with fresh dummy data. Real data will not be touched.')){setS(makeTestData());setTab('home');say('Dummy data reset 🧪')}}
 const setSettings=(patch:Partial<KasuwaData['settings']>)=>setS({...s,settings:{...s.settings,...patch}})
 const revenue=useMemo(()=>s.orders.filter(o=>o.status==='Paid'||o.status==='Delivered').reduce((a,o)=>a+orderTotal(o),0),[s.orders])
 const today=new Date().toISOString().slice(0,10)
 const due=s.tasks.filter(t=>!t.done&&t.due<=today)
 const contactById=(id:string)=>s.contacts.find(c=>c.id===id)
 const filtered=s.contacts.filter(c=>(c.name+c.phone+c.tag).toLowerCase().includes(q.toLowerCase()))
 const template=s.templates.find(t=>t.id===tpl)||s.templates[0]
 const tc=contactById(selContact)||s.contacts[0];const tp=s.products.find(p=>p.id===selProduct)||s.products[0]
 const msg=tc&&template?fill(lang==='ha'?template.ha:template.en,{name:tc.name.split(' ')[0],business,product:tp?.name||'our product',price:tp?money(tp.price):''}):''
 const catalogText=`🛍️ ${business}\n`+s.products.map(p=>`• ${p.name} — ${money(p.price)}${p.stock<=0?' (sold out)':''}`).join('\n')+'\nReply with the item name to order.'
 const storageKB=Math.max(1,Math.round(JSON.stringify(s).length/1024))
 const tabs=[['home','🏠','Home'],['contacts','👥','Customers'],['pipeline','📊','Pipeline'],['catalog','🛍️','Catalog'],['orders','🧾','Orders'],['messages','💬','Messages'],['more','🔐','More']]

 async function readFile(f:File,max:number){if(f.size>max)throw new Error(`File is too large (max ${Math.round(max/1024/1024)} MB).`);return f.text()}
 async function onBackupFile(f:File){try{setPendingImport(parseBackup(await readFile(f,LIMITS.backupBytes)))}
  catch(e){say(e instanceof Error?e.message:'Could not read that backup file.')}}
 async function onCustomersCSV(f:File){try{const{contacts,skipped}=parseContactsCSV(await readFile(f,LIMITS.csvBytes))
   const existing=new Set(s.contacts.map(c=>cleanPhone(c.phone)));const fresh=contacts.filter(c=>!existing.has(cleanPhone(c.phone)))
   setS({...s,contacts:[...fresh,...s.contacts],settings:{...s.settings,sample:false}})
   say(`Imported ${fresh.length} customers ✅${skipped+contacts.length-fresh.length?` (${skipped+contacts.length-fresh.length} skipped: invalid/duplicate)`:''}`)}
  catch(e){say(e instanceof Error?e.message:'Could not import that CSV.')}}
 async function onProductsCSV(f:File){try{const{products,skipped}=parseProductsCSV(await readFile(f,LIMITS.csvBytes))
   const existing=new Set(s.products.map(p=>p.name.toLowerCase()));const fresh=products.filter(p=>!existing.has(p.name.toLowerCase()))
   setS({...s,products:[...fresh,...s.products],settings:{...s.settings,sample:false}})
   say(`Imported ${fresh.length} products ✅${skipped+products.length-fresh.length?` (${skipped+products.length-fresh.length} skipped)`:''}`)}
  catch(e){say(e instanceof Error?e.message:'Could not import that CSV.')}}
 const exportBackup=()=>{download(testMode?`kasuwa-TEST-backup-${stamp()}.json`:`kasuwa-backup-${stamp()}.json`,JSON.stringify(makeBackup(s),null,2),'application/json');say(testMode?'Dummy test backup downloaded 🧪':'Full backup downloaded ⬇ Keep it safe — it contains all your data.')}
 const applyImport=(mode:'merge'|'replace')=>{if(!pendingImport)return
  if(mode==='replace'){setS({...pendingImport,settings:{...pendingImport.settings,sample:false}});say('Backup restored — all data replaced ✅')}
  else{const{data,added,skipped}=mergeData(s,pendingImport);setS(data)
   say(`Merged ✅ +${added.customers} customers, +${added.products} products, +${added.orders} orders${skipped?` (${skipped} duplicates skipped)`:''}`)}
  setPendingImport(null);setTab('home')}

 return <div className="min-h-dvh w-full overflow-x-clip bg-[#eef5f0] text-emerald-950 pb-24 md:pb-10">
  <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
  <header className="sticky top-0 left-0 right-0 z-30 w-full bg-[#04231a] text-white shadow-lg shadow-emerald-950/25 pt-[env(safe-area-inset-top)]">
   <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-3 py-3 sm:px-4">
    <div aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-2xl shadow-inner">🧺</div>
    <div className="flex-1 min-w-0"><h1 className="font-black text-xl leading-none tracking-tight">Kasuwa</h1>
     <p className="text-emerald-200/90 text-xs truncate mt-0.5">{business} · WhatsApp CRM · offline · v{APP_VERSION}</p></div>
    <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold">🔒 Data on this device</span>
    <button type="button" role="switch" aria-checked={testMode} aria-label="Toggle test mode" onClick={()=>switchMode(!testMode)}
     className={`inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-xs font-black focus-visible:ring-2 ring-amber-300 ${testMode?'bg-amber-400 text-emerald-950':'bg-white/10 text-white hover:bg-white/20'}`}>
     <span aria-hidden className={`relative h-6 w-11 shrink-0 rounded-full ${testMode?'bg-emerald-950/80':'bg-white/25'}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${testMode?'left-[22px]':'left-0.5'}`}/></span>
     🧪 Test {testMode?'ON':'OFF'}</button>
    <button className="min-h-11 rounded-full bg-white/10 px-3 sm:px-4 text-sm font-bold hover:bg-white/20 focus-visible:ring-2 ring-emerald-300" onClick={()=>setSettings({lang:lang==='en'?'ha':'en'})}>{lang==='en'?'Hausa':'English'}</button>
    {installEvt&&<button className="min-h-11 rounded-full bg-amber-400 text-emerald-950 px-4 text-sm font-black hover:bg-amber-300" onClick={async()=>{installEvt.prompt();setInstallEvt(null)}}>Install app</button>}
   </div>
   <nav aria-label="Main" className="mx-auto hidden w-full max-w-6xl flex-wrap gap-2 px-4 pb-3 md:flex">{tabs.map(([id,icon,label])=>
    <button key={id} onClick={()=>setTab(id)} aria-current={tab===id?'page':undefined} className={`min-h-11 rounded-full px-4 text-sm font-bold transition ${tab===id?'bg-white text-emerald-900 shadow':'bg-white/10 hover:bg-white/20'}`}>{icon} {label}</button>)}</nav>
  </header>
  <main id="main" className="mx-auto w-full min-w-0 max-w-6xl scroll-mt-36 px-3 py-4 animate-fade-up sm:px-4 sm:py-5">
   {testMode&&<div role="alert" className="mb-4 rounded-3xl border-2 border-dashed border-amber-500 bg-amber-100 p-4 text-amber-950 shadow-sm">
    <div className="flex flex-wrap items-center gap-3"><span aria-hidden className="text-3xl">🧪</span>
     <p className="min-w-0 flex-1 text-sm"><b className="block text-base tracking-wide">TEST MODE — DUMMY DATA</b>
     100 test customers, products, orders & follow-ups. Play freely: your real data is separate and untouched. WhatsApp buttons use dummy numbers.</p>
     <div className="flex w-full flex-wrap gap-2 sm:w-auto">
      <button className={ghost+' flex-1 sm:flex-none'} onClick={resetTestData}>↺ Reset dummy data</button>
      <button className="min-h-11 flex-1 rounded-xl bg-emerald-950 px-4 py-2 text-sm font-black text-white sm:flex-none" onClick={()=>switchMode(false)}>Exit test mode</button>
     </div></div></div>}
   {saveError&&<div role="alert" className="mb-4 rounded-2xl bg-red-50 border border-red-300 text-red-900 p-4 text-sm font-semibold">{saveError}</div>}
   {!testMode&&s.settings.sample&&<div className="mb-4 rounded-3xl bg-amber-50 border border-amber-300/70 p-4 text-sm flex flex-wrap gap-3 items-center shadow-sm">
    <span className="flex-1 min-w-56">👋 <b>Sample data</b> is labelled “(sample)” so you can explore safely. Clear it and add your real customers when ready.</span>
    <button className={ghost} onClick={()=>setS({...s,contacts:[],products:[],orders:[],tasks:[],settings:{...s.settings,business:'My Business',sample:false}})}>Start fresh</button></div>}

   {tab==='home'&&<Home s={s} revenue={revenue} due={due} go={setTab} contactById={contactById} exportBackup={exportBackup} testMode={testMode} switchMode={switchMode}/>}
   {tab==='contacts'&&<section><h2 className={h2}>Customers</h2><p className="text-sm text-slate-500 mb-4">{s.contacts.length} saved on this device · tap WhatsApp to message</p>
    <div className="grid min-w-0 gap-4 md:grid-cols-[minmax(0,1fr)_360px] items-start"><div>
     <label className="sr-only" htmlFor="search">Search customers</label>
     <input id="search" className={inp} placeholder="🔎 Search name, phone or tag…" value={q} onChange={e=>setQ(e.target.value)}/>
     <div className="mt-3 space-y-2">{filtered.map(c=><div key={c.id} className={card+' !p-3.5 flex flex-wrap gap-2 sm:gap-3 items-center'}>
      <div aria-hidden className="w-11 h-11 shrink-0 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 grid place-items-center font-black text-emerald-800">{c.name[0]?.toUpperCase()}</div>
      <div className="min-w-[9rem] flex-1"><b className="block truncate">{c.name}</b><span className="text-xs text-slate-500">{c.phone} · {c.tag} · {c.stage}</span></div>
      <a className="min-h-11 inline-flex items-center rounded-full bg-[#1eb85a] px-4 text-sm font-black text-white shadow-sm hover:bg-[#25D366] focus-visible:ring-2 ring-emerald-400" {...rel} href={waLink(c.phone,fill(lang==='ha'?s.templates[0].ha:s.templates[0].en,{name:c.name.split(' ')[0],business,product:'',price:''}))}>WhatsApp</a>
      <button aria-label={`Delete ${c.name}`} className="min-h-11 min-w-11 rounded-full hover:bg-red-50" onClick={()=>{if(confirm(`Delete ${c.name}?`))setS({...s,contacts:s.contacts.filter(x=>x.id!==c.id)})}}>🗑️</button></div>)}
      {!filtered.length&&<p className={card+' text-slate-500 text-center py-10'}>No customers found. Add your first one {window.innerWidth<768?'below':'on the right'} →</p>}</div></div>
     <form className={card+' space-y-2.5'} onSubmit={e=>{e.preventDefault()
       if(!nc.name.trim())return say('Enter the customer name.')
       if(!isValidPhone(nc.phone))return say('Enter a valid phone number, e.g. 0803 123 4567.')
       if(s.contacts.some(c=>cleanPhone(c.phone)===cleanPhone(nc.phone)))return say('That phone number is already saved.')
       setS({...s,contacts:[{id:uid(),name:nc.name.trim().slice(0,120),phone:nc.phone.trim(),tag:nc.tag.trim().slice(0,60)||'General',stage:'New',note:'',createdAt:new Date().toISOString()},...s.contacts],settings:{...s.settings,sample:false}})
       setNc({name:'',phone:'',tag:'Retail'});say('Customer added ✅')}}>
      <h3 className="font-black text-lg">Add customer</h3>
      <label className="block text-sm font-semibold">Name<input className={inp+' mt-1'} maxLength={120} placeholder="e.g. Aisha Bello" value={nc.name} onChange={e=>setNc({...nc,name:e.target.value})}/></label>
      <label className="block text-sm font-semibold">WhatsApp phone<input className={inp+' mt-1'} maxLength={32} placeholder="0803…" inputMode="tel" autoComplete="tel" value={nc.phone} onChange={e=>setNc({...nc,phone:e.target.value})}/></label>
      <label className="block text-sm font-semibold">Tag<input className={inp+' mt-1'} maxLength={60} placeholder="Retail, Wholesale, VIP…" value={nc.tag} onChange={e=>setNc({...nc,tag:e.target.value})}/></label>
      <button className={btn+' w-full'}>Add customer</button>
      <div className="grid grid-cols-2 gap-2">
       <button type="button" className={ghost} onClick={()=>fileRef.current?.click()}>⬆ Import CSV</button>
       <button type="button" className={ghost} onClick={()=>download(`kasuwa-customers-${stamp()}.csv`,toCSV(s.contacts.map(c=>({name:c.name,phone:c.phone,tag:c.tag,stage:c.stage,note:c.note})),['name','phone','tag','stage','note']),'text/csv')}>⬇ Export CSV</button>
       <button type="button" className={ghost+' col-span-2'} onClick={()=>download('kasuwa-sample-customers.csv',SAMPLE_CUSTOMERS_CSV,'text/csv')}>⬇ Sample CSV template</button></div>
      <input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void onCustomersCSV(f)}}/>
      <p className="text-xs text-slate-500">CSV columns: <code>name,phone,tag</code> · max 2 MB · duplicates & invalid numbers are skipped.</p></form></div></section>}

   {tab==='pipeline'&&<section><h2 className={h2}>Sales pipeline</h2><p className="text-sm text-slate-500 mb-4">Move each customer from enquiry to delivery.</p>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{STAGES.map(stage=><div key={stage} className="rounded-3xl bg-white/60 border border-emerald-950/[.06] p-3 min-h-32">
     <h3 className="font-black mb-2 px-1">{stage} <span className="ml-1 rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-xs">{s.contacts.filter(c=>c.stage===stage).length}</span></h3>
     {s.contacts.filter(c=>c.stage===stage).map(c=><div key={c.id} className="bg-white rounded-2xl p-3 shadow-sm mb-2"><b className="block text-sm truncate">{c.name}</b><span className="text-xs text-slate-500">{c.tag} · {c.phone}</span>
      <label className="sr-only" htmlFor={`stage-${c.id}`}>Stage for {c.name}</label>
      <select id={`stage-${c.id}`} className="mt-2 w-full min-h-11 rounded-xl border border-emerald-950/15 bg-white px-2 text-base md:text-sm" value={c.stage}
       onChange={e=>setS({...s,contacts:s.contacts.map(x=>x.id===c.id?{...x,stage:e.target.value as Stage}:x)})}>{STAGES.map(x=><option key={x}>{x}</option>)}</select></div>)}
    </div>)}</div></section>}

   {tab==='catalog'&&<section><h2 className={h2}>Catalog</h2><p className="text-sm text-slate-500 mb-4">{s.products.length} products · share the whole catalog on WhatsApp</p>
    <div className="grid min-w-0 gap-4 md:grid-cols-[minmax(0,1fr)_340px] items-start"><div className="grid sm:grid-cols-2 gap-3">
    {s.products.map(p=><div key={p.id} className={card}><div className="flex justify-between gap-2"><b className="min-w-0 break-words">{p.name}</b>
     <button aria-label={`Delete ${p.name}`} className="min-h-11 min-w-11 -m-2 rounded-full hover:bg-red-50" onClick={()=>{if(confirm(`Delete ${p.name}?`))setS({...s,products:s.products.filter(x=>x.id!==p.id)})}}>🗑️</button></div>
     <p className="text-2xl font-black text-emerald-700 mt-1">{money(p.price)}</p>
     <p className="text-sm text-slate-500">{p.desc}{p.desc?' · ':''}Stock: <b className={p.stock<=3?'text-red-600':''}>{p.stock}</b></p>
     <div className="flex gap-2 mt-3"><button className={ghost+' flex-1'} aria-label={`Reduce stock of ${p.name}`} onClick={()=>setS({...s,products:s.products.map(x=>x.id===p.id?{...x,stock:Math.max(0,x.stock-1)}:x)})}>− stock</button>
     <button className={ghost+' flex-1'} aria-label={`Increase stock of ${p.name}`} onClick={()=>setS({...s,products:s.products.map(x=>x.id===p.id?{...x,stock:x.stock+1}:x)})}>+ stock</button></div></div>)}
    {!s.products.length&&<p className={card+' text-slate-500'}>No products yet. Add your first product.</p>}</div>
    <div className="space-y-4"><form className={card+' space-y-2.5'} onSubmit={e=>{e.preventDefault()
       const price=Number(np.price),stock=np.stock===''?0:Number(np.stock)
       if(!np.name.trim())return say('Enter the product name.')
       if(!Number.isFinite(price)||price<0)return say('Enter a valid price.')
       if(!Number.isFinite(stock)||stock<0)return say('Enter a valid stock quantity.')
       if(s.products.some(p=>p.name.toLowerCase()===np.name.trim().toLowerCase()))return say('A product with that name already exists.')
       setS({...s,products:[{id:uid(),name:np.name.trim().slice(0,160),price,stock:Math.round(stock),desc:np.desc.trim().slice(0,500)},...s.products],settings:{...s.settings,sample:false}})
       setNp({name:'',price:'',stock:'',desc:''});say('Product added ✅')}}>
     <h3 className="font-black text-lg">Add product</h3>
     <label className="block text-sm font-semibold">Name<input className={inp+' mt-1'} maxLength={160} placeholder="e.g. Rice 25kg" value={np.name} onChange={e=>setNp({...np,name:e.target.value})}/></label>
     <label className="block text-sm font-semibold">Price ₦<input className={inp+' mt-1'} placeholder="68500" inputMode="numeric" value={np.price} onChange={e=>setNp({...np,price:e.target.value})}/></label>
     <label className="block text-sm font-semibold">Stock<input className={inp+' mt-1'} placeholder="12" inputMode="numeric" value={np.stock} onChange={e=>setNp({...np,stock:e.target.value})}/></label>
     <label className="block text-sm font-semibold">Description<input className={inp+' mt-1'} maxLength={500} placeholder="Short description (optional)" value={np.desc} onChange={e=>setNp({...np,desc:e.target.value})}/></label>
     <button className={btn+' w-full'}>Add product</button>
     <div className="grid grid-cols-2 gap-2">
      <button type="button" className={ghost} onClick={()=>prodCsvRef.current?.click()}>⬆ Import CSV</button>
      <button type="button" className={ghost} onClick={()=>download(`kasuwa-products-${stamp()}.csv`,toCSV(s.products.map(p=>({name:p.name,price:p.price,stock:p.stock,desc:p.desc})),['name','price','stock','desc']),'text/csv')}>⬇ Export CSV</button>
      <button type="button" className={ghost+' col-span-2'} onClick={()=>download('kasuwa-sample-products.csv',SAMPLE_PRODUCTS_CSV,'text/csv')}>⬇ Sample CSV template</button></div>
     <input ref={prodCsvRef} type="file" accept=".csv,text/csv" hidden onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void onProductsCSV(f)}}/>
     <p className="text-xs text-slate-500">CSV columns: <code>name,price,stock,desc</code></p></form>
     <div className="rounded-3xl bg-gradient-to-br from-emerald-900 to-teal-800 text-white p-5 shadow-lg"><h3 className="font-black mb-2">Share catalog on WhatsApp</h3>
     <pre className="whitespace-pre-wrap break-words text-sm bg-white/10 rounded-2xl p-3 max-h-56 overflow-auto">{catalogText}</pre>
     <div className="flex gap-2 mt-3"><a {...rel} href={`https://wa.me/?text=${encodeURIComponent(catalogText.slice(0,4000))}`} className="flex-1 min-h-11 inline-flex items-center justify-center rounded-xl bg-[#25D366] font-black text-emerald-950">Share</a>
     <button className="flex-1 min-h-11 rounded-xl bg-white text-emerald-900 font-black" onClick={()=>{navigator.clipboard?.writeText(catalogText);say('Catalog copied ✅')}}>Copy</button></div></div></div></div></section>}

   {tab==='orders'&&<section><h2 className={h2}>Orders & receipts</h2><p className="text-sm text-slate-500 mb-4">{s.orders.length} orders · revenue {money(revenue)}</p>
    <div className="grid min-w-0 gap-4 md:grid-cols-[minmax(0,1fr)_340px] items-start"><div className="space-y-2">
    {s.orders.map(o=>{const c=contactById(o.contactId)
     const receipt=`🧾 ${business}\nReceipt ${o.id.slice(0,6).toUpperCase()}\nCustomer: ${c?.name||''}\n`+o.items.map(i=>`${i.qty} × ${i.name} — ${money(i.qty*i.price)}`).join('\n')+`\nTotal: ${money(orderTotal(o))}\nStatus: ${o.status}\nNa gode! Thank you.`
     return <div key={o.id} className={card+' !p-4'}>
     <div className="flex flex-wrap gap-2 items-center"><b className="flex-1 min-w-40 break-words">{c?.name||'Customer'} · {money(orderTotal(o))}</b>
     <label className="sr-only" htmlFor={`os-${o.id}`}>Order status</label>
     <select id={`os-${o.id}`} className="min-h-11 rounded-xl border border-emerald-950/15 bg-white px-2 text-base md:text-sm" value={o.status}
      onChange={e=>setS({...s,orders:s.orders.map(x=>x.id===o.id?{...x,status:e.target.value as Order['status']}:x)})}>{['Pending','Paid','Delivered','Cancelled'].map(x=><option key={x}>{x}</option>)}</select></div>
     <p className="mt-1 break-words text-sm text-slate-500">{o.items.map(i=>`${i.qty} × ${i.name}`).join(', ')} · {new Date(o.createdAt).toLocaleDateString()}</p>
     <div className="flex flex-wrap gap-2 mt-3">{c&&<a {...rel} className="min-h-11 inline-flex items-center rounded-xl bg-[#1eb85a] text-white px-4 text-sm font-black" href={waLink(c.phone,receipt)}>Send receipt</a>}
     <button className={ghost} onClick={()=>{navigator.clipboard?.writeText(receipt);say('Receipt copied ✅')}}>Copy receipt</button>
     <button className={ghost} aria-label="Delete order" onClick={()=>{if(confirm('Delete this order?'))setS({...s,orders:s.orders.filter(x=>x.id!==o.id)})}}>🗑️</button></div></div>})}
    {!s.orders.length&&<p className={card+' text-slate-500'}>No orders yet.</p>}
    {s.orders.length>0&&<button className={ghost+' w-full'} onClick={()=>download(`kasuwa-orders-${stamp()}.csv`,
      toCSV(s.orders.map(o=>({id:o.id,date:o.createdAt.slice(0,10),customer:contactById(o.contactId)?.name||'',phone:contactById(o.contactId)?.phone||'',
       items:o.items.map(i=>`${i.qty} x ${i.name}`).join('; '),total:orderTotal(o),status:o.status})),
       ['id','date','customer','phone','items','total','status']),'text/csv')}>⬇ Export orders CSV</button>}</div>
    <form className={card+' space-y-2.5'} onSubmit={e=>{e.preventDefault();const c=contactById(orderContact)||s.contacts[0];const p=s.products.find(x=>x.id===orderProduct)||s.products[0]
      if(!c||!p)return say('Add a customer and a product first.')
      if(p.stock<qty)return say(`Only ${p.stock} in stock for ${p.name}.`)
      setS({...s,orders:[{id:uid(),contactId:c.id,items:[{productId:p.id,qty,price:p.price,name:p.name}],status:'Pending',createdAt:new Date().toISOString(),note:''},...s.orders],
       products:s.products.map(x=>x.id===p.id?{...x,stock:Math.max(0,x.stock-qty)}:x),
       contacts:s.contacts.map(x=>x.id===c.id?{...x,stage:'Quoted' as Stage}:x),settings:{...s.settings,sample:false}});say('Order created ✅')}}>
     <h3 className="font-black text-lg">New order</h3>
     <label className="block text-sm font-semibold">Customer<select className={inp+' mt-1'} value={orderContact} onChange={e=>setOrderContact(e.target.value)}><option value="">Choose customer</option>{s.contacts.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
     <label className="block text-sm font-semibold">Product<select className={inp+' mt-1'} value={orderProduct} onChange={e=>setOrderProduct(e.target.value)}><option value="">Choose product</option>{s.products.map(p=><option key={p.id} value={p.id}>{p.name} — {money(p.price)} (stock {p.stock})</option>)}</select></label>
     <label className="block text-sm font-semibold">Quantity<input className={inp+' mt-1'} type="number" min={1} max={100000} value={qty} onChange={e=>setQty(Math.min(100000,Math.max(1,Number(e.target.value)||1)))}/></label>
     <button className={btn+' w-full'}>Create order</button></form></div></section>}

   {tab==='messages'&&template&&<section><h2 className={h2}>Messages</h2><p className="text-sm text-slate-500 mb-4">{lang==='ha'?'Hausa templates':'English templates'} · you always press send in WhatsApp</p>
    <div className="grid md:grid-cols-2 gap-4 items-start">
    <div className={card+' space-y-2.5'}><h3 className="font-black text-lg">Template message</h3>
     <label className="block text-sm font-semibold">Template<select className={inp+' mt-1'} value={template.id} onChange={e=>setTpl(e.target.value)}>{s.templates.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
     <label className="block text-sm font-semibold">Customer<select className={inp+' mt-1'} value={selContact} onChange={e=>setSelContact(e.target.value)}><option value="">Choose customer</option>{s.contacts.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
     <label className="block text-sm font-semibold">Product<select className={inp+' mt-1'} value={selProduct} onChange={e=>setSelProduct(e.target.value)}><option value="">Choose product</option>{s.products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
     <div className="bg-[#dcf8c6] rounded-3xl rounded-tl-md p-4 text-sm shadow-sm break-words" aria-label="Message preview">{msg||'Add a customer first.'}</div>
     {tc&&<a {...rel} className="min-h-12 flex items-center justify-center rounded-xl bg-[#1eb85a] text-white font-black shadow-sm" href={waLink(tc.phone,msg)}>Send on WhatsApp</a>}
     <details className="rounded-2xl bg-emerald-50 p-3"><summary className="cursor-pointer font-bold text-sm min-h-11 flex items-center">✏️ Edit this template</summary>
      <label className="block text-sm font-semibold mt-2">English<textarea className={inp+' mt-1'} rows={3} maxLength={2000} value={template.en}
       onChange={e=>setS({...s,templates:s.templates.map(t=>t.id===template.id?{...t,en:e.target.value}:t)})}/></label>
      <label className="block text-sm font-semibold mt-2">Hausa<textarea className={inp+' mt-1'} rows={3} maxLength={2000} value={template.ha}
       onChange={e=>setS({...s,templates:s.templates.map(t=>t.id===template.id?{...t,ha:e.target.value}:t)})}/></label>
      <p className="text-xs text-slate-500 mt-1">Placeholders: {'{name} {business} {product} {price}'} · saved automatically & included in backups.</p></details>
     <p className="text-xs text-slate-500">Kasuwa opens WhatsApp with the message ready — you press send. No WhatsApp API fees, no ban-risk automation.</p></div>
    <div className={card}><h3 className="font-black text-lg">Broadcast queue</h3><p className="text-sm text-slate-500 mb-3">Pick a tag, then tap each customer to send. Safe, manual, free.</p>
     <label className="block text-sm font-semibold">Tag<select className={inp+' mt-1'} value={broadcastTag} onChange={e=>setBroadcastTag(e.target.value)}><option>All</option>{[...new Set(s.contacts.map(c=>c.tag))].map(t=><option key={t}>{t}</option>)}</select></label>
     <div className="mt-3 space-y-2 max-h-96 overflow-auto pr-1">{s.contacts.filter(c=>broadcastTag==='All'||c.tag===broadcastTag).map(c=>{
      const m=fill(lang==='ha'?template.ha:template.en,{name:c.name.split(' ')[0],business,product:tp?.name||'',price:tp?money(tp.price):''})
      return <a key={c.id} {...rel} href={waLink(c.phone,m)} className="flex min-h-11 items-center justify-between gap-2 bg-emerald-50 hover:bg-emerald-100 rounded-2xl px-3.5 py-2.5 text-sm"><span className="min-w-0 truncate"><b>{c.name}</b> · {c.tag}</span><span className="font-black text-emerald-700 shrink-0">Send →</span></a>})}
      {!s.contacts.length&&<p className="text-sm text-slate-500">No customers yet.</p>}</div></div>
   </div></section>}

   {tab==='more'&&<section><h2 className={h2}>More</h2><p className="text-sm text-slate-500 mb-4">Follow-ups, business settings and your data</p>
    <div className="grid md:grid-cols-2 gap-4 items-start">
    <div className={card+' space-y-3 md:col-span-2 '+(testMode?'!border-amber-400 !bg-amber-50':'')}>
     <div className="flex flex-wrap items-center gap-3"><div className="min-w-0 flex-1">
      <h3 className="font-black text-lg">🧪 Test mode {testMode&&<span className="ml-1 rounded-full bg-amber-400 px-2 py-0.5 text-xs">ON</span>}</h3>
      <p className="mt-1 text-sm text-slate-600">Test the whole app with dummy data: 100 customers, 24 products, 60 orders, follow-ups & templates. Dummy data lives in separate storage — switching off brings your real data back untouched.</p></div>
      <button type="button" role="switch" aria-checked={testMode} aria-label="Toggle test mode" onClick={()=>switchMode(!testMode)}
       className={`inline-flex min-h-12 items-center gap-2 rounded-full px-4 text-sm font-black ${testMode?'bg-amber-400 text-emerald-950':'bg-emerald-950 text-white'}`}>
       <span aria-hidden className={`relative h-6 w-11 shrink-0 rounded-full ${testMode?'bg-emerald-950/80':'bg-white/25'}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${testMode?'left-[22px]':'left-0.5'}`}/></span>
       {testMode?'ON — tap to exit':'OFF — tap to test'}</button></div>
     {testMode&&<div className="flex flex-wrap gap-2">
      <button className={ghost+' flex-1 sm:flex-none'} onClick={resetTestData}>↺ Reset dummy data</button>
      <button className={btn+' flex-1 sm:flex-none'} onClick={()=>switchMode(false)}>Exit to real data</button></div>}
    </div>
    <div className={card+' space-y-2.5'}><h3 className="font-black text-lg">⏰ Follow-ups</h3>
     <form className="flex flex-col gap-2 min-[420px]:flex-row" onSubmit={e=>{e.preventDefault();const c=contactById(taskContact)||s.contacts[0]
       if(!c)return say('Add a customer first.');if(!taskTitle.trim())return say('Write the follow-up.')
       setS({...s,tasks:[{id:uid(),contactId:c.id,title:taskTitle.trim().slice(0,240),due:today,done:false},...s.tasks]});setTaskTitle('')}}>
      <label className="sr-only" htmlFor="task">Follow-up</label>
      <input id="task" className={inp} maxLength={240} placeholder="e.g. Call about delivery" value={taskTitle} onChange={e=>setTaskTitle(e.target.value)}/><button className={btn}>Add</button></form>
     <label className="block text-sm font-semibold">Customer<select className={inp+' mt-1'} value={taskContact} onChange={e=>setTaskContact(e.target.value)}><option value="">Choose customer</option>{s.contacts.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
     {s.tasks.map(t=><label key={t.id} className="flex min-h-11 items-center gap-2.5 bg-emerald-50 rounded-2xl px-3.5 py-2.5 text-sm cursor-pointer">
      <input type="checkbox" className="h-5 w-5 accent-emerald-600" checked={t.done} onChange={()=>setS({...s,tasks:s.tasks.map(x=>x.id===t.id?{...x,done:!x.done}:x)})}/>
      <span className={(t.done?'line-through ':'')+'flex-1 break-words'}>{t.title} — {contactById(t.contactId)?.name}</span><span className="text-xs text-slate-500">{t.due}</span></label>)}
     {!s.tasks.length&&<p className="text-sm text-slate-500">No follow-ups yet.</p>}
    </div>
    <div className={card+' space-y-2.5'}><h3 className="font-black text-lg">🏪 Business</h3>
     <label className="block text-sm font-semibold">Business name<input className={inp+' mt-1'} maxLength={120} value={business} onChange={e=>setSettings({business:e.target.value,sample:false})}/></label>
     <label className="block text-sm font-semibold">Your WhatsApp number<input className={inp+' mt-1'} maxLength={32} inputMode="tel" value={s.settings.ownerPhone} onChange={e=>setSettings({ownerPhone:e.target.value})} placeholder="0803…"/></label>
     <p className="text-xs text-slate-500">Shown in messages & receipts. Saved only on this device.</p>
    </div>
    <div className={card+' space-y-3 md:col-span-2 !bg-gradient-to-br from-white to-emerald-50'}>
     <div className="flex flex-wrap items-start gap-3"><div className="flex-1 min-w-60">
      <h3 className="font-black text-lg">🔐 Your data — download & upload</h3>
      <p className="text-sm text-slate-600 mt-1">Download your <b>entire</b> Kasuwa data (customers, products, orders, follow-ups, templates & settings) as one backup file, and upload it on any phone to restore or merge. Nothing is sent to a server — files go straight between Kasuwa and your device.{testMode&&<> <b>You are in TEST MODE:</b> downloads/uploads here affect dummy data only.</>}</p></div>
      <span className="rounded-full bg-emerald-100 text-emerald-900 px-3 py-1.5 text-xs font-black">{storageKB} KB on this device</span></div>
     <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-center text-sm">
      {[['👥 Customers',s.contacts.length],['🛍️ Products',s.products.length],['🧾 Orders',s.orders.length],['⏰ Follow-ups',s.tasks.length]].map(([l,v])=>
       <div key={l as string} className="rounded-2xl bg-white border border-emerald-950/[.07] py-3"><p className="text-xs text-slate-500 font-bold">{l}</p><p className="text-xl font-black">{v}</p></div>)}
     </div>
     <div className="grid sm:grid-cols-2 gap-2">
      <button className={btn+' !py-3.5 text-base'} onClick={exportBackup}>⬇ Download full backup</button>
      <button className={ghost+' !py-3.5 text-base !border-emerald-600 text-emerald-800 font-black'} onClick={()=>backupRef.current?.click()}>⬆ Upload / restore backup</button>
     </div>
     <input ref={backupRef} type="file" accept=".json,application/json" hidden onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void onBackupFile(f)}}/>
     <p className="text-xs text-slate-500">Before restoring you will see exactly what is inside the file and choose <b>Merge</b> (keep current data, add new) or <b>Replace all</b>. Invalid, oversized (over 5 MB) or wrong-app files are rejected safely. Tip: download a backup before changing phones, and keep a copy in your files/WhatsApp.</p>
     <div className="flex flex-wrap gap-2">
      <button className={ghost} onClick={()=>download(`kasuwa-customers-${stamp()}.csv`,toCSV(s.contacts.map(c=>({name:c.name,phone:c.phone,tag:c.tag,stage:c.stage,note:c.note})),['name','phone','tag','stage','note']),'text/csv')}>Customers CSV</button>
      <button className={ghost} onClick={()=>download(`kasuwa-products-${stamp()}.csv`,toCSV(s.products.map(p=>({name:p.name,price:p.price,stock:p.stock,desc:p.desc})),['name','price','stock','desc']),'text/csv')}>Products CSV</button>
      <button className={ghost} onClick={()=>download(`kasuwa-orders-${stamp()}.csv`,toCSV(s.orders.map(o=>({id:o.id,date:o.createdAt.slice(0,10),customer:contactById(o.contactId)?.name||'',phone:contactById(o.contactId)?.phone||'',items:o.items.map(i=>`${i.qty} x ${i.name}`).join('; '),total:orderTotal(o),status:o.status})),['id','date','customer','phone','items','total','status']),'text/csv')}>Orders CSV</button>
     </div>
     <button className="min-h-11 text-red-600 text-sm font-bold hover:underline" onClick={()=>{if(confirm(testMode?'Delete dummy test data? Real data will not be touched.':'Delete ALL Kasuwa data on this device? Download a backup first if unsure.'))setS({...s,contacts:[],products:[],orders:[],tasks:[],settings:{...s.settings,business:'My Business',sample:false}})}}>{testMode?'Delete dummy test data':'Delete all data on this device'}</button>
    </div>
    <div className="rounded-3xl bg-gradient-to-br from-emerald-900 to-teal-800 text-white p-6 md:col-span-2 shadow-lg">
     <h3 className="font-black text-lg">Built by MercuReal Tech Solutions · Kano, Nigeria</h3>
     <p className="text-emerald-100 text-sm mt-1 max-w-2xl">Kasuwa is free & open source (MIT). No account, no tracking, no server — your customer list belongs to you. Need a custom shop, website or automation for your business?</p>
     <div className="flex flex-wrap gap-2 mt-4">
      <a className="min-h-11 inline-flex items-center rounded-xl bg-amber-400 text-emerald-950 px-4 font-black" {...rel} href="https://mercurealtechsolutions.gt.tc">mercurealtechsolutions.gt.tc</a>
      <a className="min-h-11 inline-flex items-center rounded-xl bg-white/15 px-4 font-black" {...rel} href="https://github.com/Ahmadns7/kasuwa-whatsapp-crm">View source on GitHub</a></div></div>
   </div></section>}
  </main>
  <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid w-full grid-cols-7 border-t border-emerald-950/10 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_-18px_rgba(6,60,40,.5)] md:hidden">
   {tabs.map(([id,icon,label])=><button key={id} onClick={()=>setTab(id)} aria-current={tab===id?'page':undefined}
    className={`min-h-14 min-w-0 px-0.5 py-2 text-[10px] font-bold leading-tight ${tab===id?'text-emerald-700 bg-emerald-50':'text-slate-500'}`}>
    <span aria-hidden className="mb-0.5 block text-lg leading-none">{icon}</span><span className="block truncate">{label}</span></button>)}</nav>
  {pendingImport&&<div className="fixed inset-0 z-50 bg-emerald-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3" role="dialog" aria-modal="true" aria-labelledby="import-title"
    onClick={e=>{if(e.target===e.currentTarget)setPendingImport(null)}}>
   <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl animate-fade-up max-h-[92dvh] overflow-auto">
    <h3 id="import-title" className="text-xl font-black">Restore backup?</h3>
    <p className="text-sm text-slate-600 mt-1">This file contains:</p>
    <ul className="mt-3 space-y-1.5 text-sm font-semibold">
     <li>👥 {counts(pendingImport).customers} customers</li><li>🛍️ {counts(pendingImport).products} products</li>
     <li>🧾 {counts(pendingImport).orders} orders</li><li>⏰ {counts(pendingImport).tasks} follow-ups</li>
     <li>💬 {counts(pendingImport).templates} message templates</li>
     <li>🏪 Business: {pendingImport.settings.business}</li></ul>
    <p className="text-sm text-slate-600 mt-3"><b>Merge</b> keeps your current data and adds what's new (duplicates skipped). <b>Replace all</b> deletes current data first — download a backup before replacing if unsure.</p>
    <div className="grid gap-2 mt-5">
     <button className={btn+' !py-3.5'} autoFocus onClick={()=>applyImport('merge')}>Merge with my data (recommended)</button>
     <button className="min-h-12 rounded-xl bg-red-600 px-4 font-black text-white hover:bg-red-500" onClick={()=>{if(confirm('Replace ALL current Kasuwa data with this backup?'))applyImport('replace')}}>Replace all data</button>
     <button className={ghost} onClick={()=>setPendingImport(null)}>Cancel</button>
    </div></div></div>}
  {toast&&<div role="status" className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] md:bottom-6 left-1/2 -translate-x-1/2 z-[60] w-max max-w-[92vw] bg-emerald-950 text-white px-5 py-3 rounded-2xl shadow-xl text-sm font-bold text-center">{toast}</div>}
 </div>
}
function Home({s,revenue,due,go,contactById,exportBackup,testMode,switchMode}:any){
 const lang=s.settings.lang
 const cards=[['💰 Revenue (paid)',money(revenue),'orders'],['👥 Customers',s.contacts.length,'contacts'],['🧾 Orders',s.orders.length,'orders'],['⏰ Follow-ups due',due.length,'more']]
 const trust=[['📴','Works offline','No data needed after install'],['🔒','Data stays on your phone','No account, no server, no tracking'],['💬','No WhatsApp API fees','You press send — number stays safe'],['🧾','Free & open source','MIT license, built by MercuReal']]
 return <section>
  <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#04231a] via-emerald-900 to-teal-700 text-white p-5 sm:p-9 mb-4 shadow-xl shadow-emerald-950/25">
   <div aria-hidden className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-emerald-400/20 blur-2xl"/>
   <div aria-hidden className="absolute -left-10 -bottom-24 h-56 w-56 rounded-full bg-amber-400/20 blur-2xl"/>
   <div className="relative">
    <span className="inline-flex rounded-full bg-white/10 px-3 py-1.5 text-xs font-black tracking-wide">🧺 KASUWA · {lang==='ha'?'KASUWANCI MAI SAUƘI':'SELL SMARTER ON WHATSAPP'}</span>
    <h2 className="text-3xl sm:text-5xl font-black tracking-tight mt-4 max-w-2xl">{lang==='ha'?'Barka da zuwa Kasuwa':'Your whole shop, in your pocket.'}</h2>
    <p className="text-emerald-100 mt-3 max-w-2xl sm:text-lg">{lang==='ha'
     ?'Sarrafa kwastomomi, kaya, oda, rasit da saƙonnin WhatsApp — kyauta, ba tare da intanet ba, bayanka na hannunka.'
     :'Customers, catalog, orders, receipts and Hausa/English WhatsApp messages — free, offline, and your data never leaves your phone.'}</p>
    <div className="mt-6 grid grid-cols-1 gap-2.5 min-[420px]:flex min-[420px]:flex-wrap">
     <button className="min-h-12 rounded-2xl bg-amber-400 text-emerald-950 px-5 font-black shadow hover:bg-amber-300 active:scale-[.98]" onClick={()=>go('contacts')}>＋ Add customer</button>
     <button className="min-h-12 rounded-2xl bg-white text-emerald-900 px-5 font-black shadow hover:bg-emerald-50 active:scale-[.98]" onClick={()=>go('catalog')}>Share catalog</button>
     <button className="min-h-12 rounded-2xl bg-white/15 px-5 font-black hover:bg-white/25 active:scale-[.98]" onClick={exportBackup}>⬇ Backup my data</button>
     {!testMode&&<button className="min-h-12 rounded-2xl border-2 border-dashed border-amber-300/80 px-5 font-black text-amber-200 hover:bg-amber-400/10 active:scale-[.98]" onClick={()=>switchMode(true)}>🧪 Try test mode</button>}
    </div>
   </div></div>
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">{cards.map(([l,v,t]:any)=>
   <button key={l} onClick={()=>go(t)} className={card+' text-left hover:-translate-y-0.5 transition focus-visible:ring-2 ring-emerald-400'}>
    <p className="text-xs text-slate-500 font-bold">{l}</p><p className="text-2xl sm:text-3xl font-black mt-1 break-words">{v}</p></button>)}</div>
  <div className="grid md:grid-cols-2 gap-4 mb-4">
   <div className={card}><h3 className="font-black text-lg mb-3">Sales pipeline</h3>
    {STAGES.map(st=>{const n=s.contacts.filter((c:Contact)=>c.stage===st).length;const max=Math.max(1,s.contacts.length)
     return <button key={st} onClick={()=>go('pipeline')} className="flex w-full min-h-11 items-center gap-2 text-sm rounded-xl px-1 hover:bg-emerald-50">
      <span className="w-24 text-left font-semibold">{st}</span>
      <span className="flex-1 bg-emerald-50 rounded-full h-3 overflow-hidden"><span className="block bg-gradient-to-r from-emerald-500 to-teal-400 h-3 rounded-full" style={{width:`${n/max*100}%`}}/></span><b>{n}</b></button>})}
   </div>
   <div className={card}><h3 className="font-black text-lg mb-2">Needs attention</h3>
    {due.length?due.map((t:Task)=><p key={t.id} className="text-sm bg-amber-50 border border-amber-200 rounded-2xl p-3 mb-2">⏰ {t.title} — {contactById(t.contactId)?.name}</p>)
     :<p className="text-sm text-slate-500">No follow-ups due. 🎉</p>}
    <h4 className="font-black mt-4 mb-1.5">Low stock</h4>
    {s.products.filter((p:Product)=>p.stock<=3).map((p:Product)=><p key={p.id} className="text-sm">⚠️ {p.name}: <b>{p.stock}</b> left</p>)}
    {!s.products.some((p:Product)=>p.stock<=3)&&<p className="text-sm text-slate-500">Stock looks healthy.</p>}
   </div></div>
  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
   {trust.map(([icon,title,sub])=><div key={title} className={card+' !p-4'}>
    <p aria-hidden className="text-2xl">{icon}</p><p className="font-black mt-1.5">{title}</p><p className="text-sm text-slate-500 mt-0.5">{sub}</p></div>)}
  </div>
  <p className="text-center text-xs text-slate-500 mt-5">Kasuwa v{APP_VERSION} · by MercuReal Tech Solutions, Kano · Free & open source (MIT) · Your data is yours — download a full backup anytime in More → Your data.</p>
 </section>
}
