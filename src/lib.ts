export type Stage='New'|'Interested'|'Quoted'|'Paid'|'Delivered'|'Lost'
export type OrderStatus='Pending'|'Paid'|'Delivered'|'Cancelled'
export interface Contact{id:string;name:string;phone:string;tag:string;stage:Stage;note:string;createdAt:string;lastContact?:string}
export interface Product{id:string;name:string;price:number;stock:number;desc:string}
export interface OrderItem{productId:string;qty:number;price:number;name:string}
export interface Order{id:string;contactId:string;items:OrderItem[];status:OrderStatus;createdAt:string;note:string}
export interface Task{id:string;contactId:string;title:string;due:string;done:boolean}
export interface Template{id:string;name:string;en:string;ha:string}
export interface Settings{business:string;ownerPhone:string;lang:'en'|'ha';sample:boolean}
export interface KasuwaData{contacts:Contact[];products:Product[];orders:Order[];tasks:Task[];templates:Template[];settings:Settings}
export interface BackupFile{app:'kasuwa';schemaVersion:2;version:string;exportedAt:string;data:KasuwaData}
export const APP_VERSION='2.1.0'
export const STORAGE_KEYS={real:'kasuwa-v2',realLegacy:'kasuwa-v1',test:'kasuwa-test-v1',testMode:'kasuwa-test-mode'} as const
export const LIMITS={backupBytes:5*1024*1024,csvBytes:2*1024*1024,contacts:10000,products:5000,orders:10000,tasks:10000,templates:100}
export const STAGES:Stage[]=['New','Interested','Quoted','Paid','Delivered','Lost']
export const ORDER_STATUSES:OrderStatus[]=['Pending','Paid','Delivered','Cancelled']
export const DEFAULT_TEMPLATES:Template[]=[
 {id:'welcome',name:'Welcome / Gaisuwa',en:'Hello {name}, welcome to {business}. How can we help you today?',ha:'Sannu {name}, barka da zuwa {business}. Ta yaya za mu taimaka maka yau?'},
 {id:'quote',name:'Price quote / Farashi',en:'Hello {name}, {product} is {price}. Reply YES and we will reserve it for you.',ha:'Sannu {name}, farashin {product} shi ne {price}. Ka amsa YES za mu ajiye maka.'},
 {id:'follow',name:'Follow-up / Tunatarwa',en:'Hello {name}, just checking in from {business}. Are you still interested?',ha:'Sannu {name}, muna tunatar da kai daga {business}. Har yanzu kana bukata?'},
 {id:'paid',name:'Payment received / An karbi kudi',en:'Thank you {name}. We received your payment for {product}. Your order is being prepared.',ha:'Na gode {name}. Mun karbi kudin {product}. Ana shirya odarka.'},
 {id:'delivered',name:'Delivered / An kai',en:'Hello {name}, your order from {business} has been delivered. Thank you for buying from us!',ha:'Sannu {name}, an kai odarka daga {business}. Na gode da sayayya a wajenmu!'},
 {id:'promo',name:'Promo / Tallace-tallace',en:'Hello {name}! Special offer at {business}: {product} now {price}. Reply to order.',ha:'Sannu {name}! Akwai rangwame a {business}: {product} yanzu {price}. Ka amsa don oda.'},
]
export const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36)
export const money=(n:number,c='NGN')=>new Intl.NumberFormat('en-NG',{style:'currency',currency:c,maximumFractionDigits:0}).format(Number.isFinite(n)?n:0)
export function cleanPhone(p:string){let d=String(p??'').replace(/\D/g,'');if(d.startsWith('00'))d=d.slice(2);if(d.startsWith('0'))d='234'+d.slice(1);return d.slice(0,15)}
export const isValidPhone=(p:string)=>{const d=cleanPhone(p);return d.length>=7&&d.length<=15}
export const waLink=(phone:string,text:string)=>isValidPhone(phone)?`https://wa.me/${cleanPhone(phone)}?text=${encodeURIComponent(String(text).slice(0,4000))}`:'#'
export const fill=(t:string,v:Record<string,string>)=>String(t).replace(/\{(\w+)\}/g,(_,k)=>v[k]??`{${k}}`)
export const orderTotal=(o:Order)=>o.items.reduce((s,i)=>s+i.qty*i.price,0)

// --- sanitization helpers (whitelist-only: prototype-pollution safe) ---
// oxlint-disable-next-line no-control-regex -- intentionally stripping control chars from imported data
const str=(v:unknown,max=200)=>typeof v==='string'?v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'').trim().slice(0,max):''
const num=(v:unknown,min=0,max=1e12)=>{const n=typeof v==='number'?v:Number(v);return Number.isFinite(n)?Math.min(max,Math.max(min,n)):min}
const int=(v:unknown,min=0,max=1e9)=>Math.round(num(v,min,max))
const safeId=(v:unknown,seen:Set<string>)=>{let id=str(v,64).replace(/[^A-Za-z0-9_-]/g,'');if(!id||seen.has(id)||['__proto__','constructor','prototype'].includes(id))id=uid();seen.add(id);return id}
const dateStr=(v:unknown)=>{const s=str(v,40);const d=new Date(s);return s&&!Number.isNaN(d.getTime())?d.toISOString():new Date().toISOString()}
const arr=(v:unknown,max:number)=>Array.isArray(v)?v.slice(0,max):[]

export function sanitizeData(raw:unknown):KasuwaData{
 const r=(raw&&typeof raw==='object'&&!Array.isArray(raw))?raw as Record<string,unknown>:{}
 const cIds=new Set<string>(),pIds=new Set<string>(),oIds=new Set<string>(),tIds=new Set<string>(),tplIds=new Set<string>()
 const contacts:Contact[]=[]
 for(const c of arr(r.contacts,LIMITS.contacts)){if(!c||typeof c!=='object')continue;const o=c as Record<string,unknown>;const phone=str(o.phone,32);if(!isValidPhone(phone))continue
  contacts.push({id:safeId(o.id,cIds),name:str(o.name,120)||'Customer',phone,tag:str(o.tag,60)||'General',stage:STAGES.includes(o.stage as Stage)?o.stage as Stage:'New',note:str(o.note,1000),createdAt:dateStr(o.createdAt),...(o.lastContact?{lastContact:dateStr(o.lastContact)}:{})})}
 const products:Product[]=[]
 for(const p of arr(r.products,LIMITS.products)){if(!p||typeof p!=='object')continue;const o=p as Record<string,unknown>;const name=str(o.name,160);if(!name)continue
  products.push({id:safeId(o.id,pIds),name,price:num(o.price),stock:int(o.stock,0,1e7),desc:str(o.desc,500)})}
 const contactIds=new Set(contacts.map(c=>c.id))
 const orders:Order[]=[]
 for(const od of arr(r.orders,LIMITS.orders)){if(!od||typeof od!=='object')continue;const o=od as Record<string,unknown>;const contactId=str(o.contactId,64);if(!contactIds.has(contactId))continue
  const items:OrderItem[]=[]
  for(const it of arr(o.items,100)){if(!it||typeof it!=='object')continue;const i=it as Record<string,unknown>;const name=str(i.name,160);if(!name)continue
   items.push({productId:str(i.productId,64),qty:int(i.qty,1,100000),price:num(i.price),name})}
  if(!items.length)continue
  orders.push({id:safeId(o.id,oIds),contactId,items,status:ORDER_STATUSES.includes(o.status as OrderStatus)?o.status as OrderStatus:'Pending',createdAt:dateStr(o.createdAt),note:str(o.note,1000)})}
 const tasks:Task[]=[]
 for(const t of arr(r.tasks,LIMITS.tasks)){if(!t||typeof t!=='object')continue;const o=t as Record<string,unknown>;const contactId=str(o.contactId,64);const title=str(o.title,240);if(!contactIds.has(contactId)||!title)continue
  const due=str(o.due,10);tasks.push({id:safeId(o.id,tIds),contactId,title,due:/^\d{4}-\d{2}-\d{2}$/.test(due)?due:new Date().toISOString().slice(0,10),done:o.done===true})}
 const templates:Template[]=[]
 for(const t of arr(r.templates,LIMITS.templates)){if(!t||typeof t!=='object')continue;const o=t as Record<string,unknown>;const en=str(o.en,2000),ha=str(o.ha,2000);if(!en&&!ha)continue
  templates.push({id:safeId(o.id,tplIds),name:str(o.name,120)||'Template',en:en||ha,ha:ha||en})}
 const sRaw=(r.settings&&typeof r.settings==='object')?r.settings as Record<string,unknown>:r
 const settings:Settings={business:str(sRaw.business,120)||'My Business',ownerPhone:isValidPhone(str(sRaw.ownerPhone,32))?str(sRaw.ownerPhone,32):'',lang:sRaw.lang==='ha'?'ha':'en',sample:sRaw.sample===true}
 return{contacts,products,orders,tasks,templates:templates.length?templates:structuredClone(DEFAULT_TEMPLATES),settings}
}
export function makeBackup(data:KasuwaData):BackupFile{return{app:'kasuwa',schemaVersion:2,version:APP_VERSION,exportedAt:new Date().toISOString(),data:sanitizeData(data)}}
export function parseBackup(text:string):KasuwaData{
 if(new TextEncoder().encode(text).length>LIMITS.backupBytes)throw new Error('Backup file is too large (max 5 MB).')
 let parsed:unknown;try{parsed=JSON.parse(text)}catch{throw new Error('That file is not valid JSON. Choose a Kasuwa backup (.json) file.')}
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw new Error('That file is not a Kasuwa backup.')
 const p=parsed as Record<string,unknown>
 if(p.app!==undefined&&p.app!=='kasuwa')throw new Error('That backup belongs to a different app.')
 const raw=(p.data&&typeof p.data==='object')?p.data:p
 const r=raw as Record<string,unknown>
 if(!Array.isArray(r.contacts)&&!Array.isArray(r.products)&&!Array.isArray(r.orders))throw new Error('No Kasuwa data found in that file.')
 return sanitizeData(raw)
}
export function counts(d:KasuwaData){return{customers:d.contacts.length,products:d.products.length,orders:d.orders.length,tasks:d.tasks.length,templates:d.templates.length}}
export function mergeData(current:KasuwaData,incoming:KasuwaData):{data:KasuwaData;added:ReturnType<typeof counts>;skipped:number}{
 const cur=sanitizeData(current),inc=sanitizeData(incoming);let skipped=0
 const phoneSet=new Set(cur.contacts.map(c=>cleanPhone(c.phone)));const idMap=new Map<string,string>();const contacts=[...cur.contacts]
 for(const c of inc.contacts){if(phoneSet.has(cleanPhone(c.phone))){skipped++;const existing=contacts.find(x=>cleanPhone(x.phone)===cleanPhone(c.phone));if(existing)idMap.set(c.id,existing.id);continue}
  const nc={...c,id:contacts.some(x=>x.id===c.id)?uid():c.id};idMap.set(c.id,nc.id);phoneSet.add(cleanPhone(c.phone));contacts.push(nc)}
 const nameSet=new Set(cur.products.map(p=>p.name.toLowerCase()));const pMap=new Map<string,string>();const products=[...cur.products]
 for(const p of inc.products){if(nameSet.has(p.name.toLowerCase())){skipped++;const ex=products.find(x=>x.name.toLowerCase()===p.name.toLowerCase());if(ex)pMap.set(p.id,ex.id);continue}
  const np={...p,id:products.some(x=>x.id===p.id)?uid():p.id};pMap.set(p.id,np.id);nameSet.add(p.name.toLowerCase());products.push(np)}
 const orders=[...cur.orders];let addedOrders=0
 for(const o of inc.orders){const cid=idMap.get(o.contactId);if(!cid||cur.orders.some(x=>x.id===o.id)){skipped++;continue}
  orders.push({...o,id:orders.some(x=>x.id===o.id)?uid():o.id,contactId:cid,items:o.items.map(i=>({...i,productId:pMap.get(i.productId)??i.productId}))});addedOrders++}
 const tasks=[...cur.tasks];let addedTasks=0
 for(const t of inc.tasks){const cid=idMap.get(t.contactId);if(!cid){skipped++;continue}
  if(tasks.some(x=>x.contactId===cid&&x.title===t.title&&x.due===t.due)){skipped++;continue}
  tasks.push({...t,id:tasks.some(x=>x.id===t.id)?uid():t.id,contactId:cid});addedTasks++}
 const templates=[...cur.templates];let addedTpl=0
 for(const t of inc.templates){const ix=templates.findIndex(x=>x.id===t.id);if(ix>=0)templates[ix]=t;else{templates.push(t);addedTpl++}}
 const data=sanitizeData({contacts,products,orders,tasks,templates,settings:{...cur.settings,sample:false}})
 return{data,added:{customers:contacts.length-cur.contacts.length,products:products.length-cur.products.length,orders:addedOrders,tasks:addedTasks,templates:addedTpl},skipped}
}

// --- CSV (RFC-4180-ish parser + formula-injection-safe export) ---
export function parseCSVRows(text:string):string[][]{
 const rows:string[][]=[];let row:string[]=[],cell='',quoted=false
 const src=text.replace(/^\uFEFF/,'')
 for(let i=0;i<src.length;i++){const ch=src[i]
  if(quoted){if(ch==='"'){if(src[i+1]==='"'){cell+='"';i++}else quoted=false}else cell+=ch}
  else if(ch==='"'&&cell==='')quoted=true
  else if(ch===','){row.push(cell);cell=''}
  else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&src[i+1]==='\n')i++;row.push(cell);cell='';if(row.some(c=>c.trim()!==''))rows.push(row);row=[]}
  else cell+=ch}
 row.push(cell);if(row.some(c=>c.trim()!==''))rows.push(row)
 return rows
}
const csvCell=(v:string|number)=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return`"${s.replace(/"/g,'""')}"`}
export function toCSV(rows:Record<string,string|number>[],headers?:string[]){
 const h=headers??(rows.length?Object.keys(rows[0]):[]);if(!h.length)return''
 return[h.join(','),...rows.map(r=>h.map(k=>csvCell(r[k]??'')).join(','))].join('\r\n')}
const unformula=(s:string)=>s.startsWith("'")&&/^[=+\-@]/.test(s.slice(1))?s.slice(1):s
export function parseContactsCSV(text:string):{contacts:Contact[];skipped:number}{
 if(new TextEncoder().encode(text).length>LIMITS.csvBytes)throw new Error('CSV file is too large (max 2 MB).')
 const rows=parseCSVRows(text);if(rows.length<2)throw new Error('CSV has no customer rows. Columns: name,phone,tag')
 const head=rows[0].map(h=>h.trim().toLowerCase())
 const ni=head.indexOf('name'),pi=head.findIndex(h=>h.includes('phone')),ti=head.indexOf('tag'),si=head.indexOf('stage'),noi=head.indexOf('note')
 if(pi<0)throw new Error('CSV needs a phone column. Columns: name,phone,tag')
 const contacts:Contact[]=[];let skipped=0;const seen=new Set<string>()
 for(const r of rows.slice(1,LIMITS.contacts+1)){const phone=str(r[pi],32)
  if(!isValidPhone(phone)||seen.has(cleanPhone(phone))){skipped++;continue}seen.add(cleanPhone(phone))
  contacts.push({id:uid(),name:unformula(str(r[ni]??'',120))||'Customer',phone,tag:ti>=0?unformula(str(r[ti],60))||'General':'General',
   stage:si>=0&&STAGES.includes(str(r[si],20) as Stage)?str(r[si],20) as Stage:'New',note:noi>=0?unformula(str(r[noi],1000)):'Imported',createdAt:new Date().toISOString()})}
 return{contacts,skipped}
}
export function parseProductsCSV(text:string):{products:Product[];skipped:number}{
 if(new TextEncoder().encode(text).length>LIMITS.csvBytes)throw new Error('CSV file is too large (max 2 MB).')
 const rows=parseCSVRows(text);if(rows.length<2)throw new Error('CSV has no product rows. Columns: name,price,stock,desc')
 const head=rows[0].map(h=>h.trim().toLowerCase())
 const ni=head.indexOf('name'),pi=head.indexOf('price'),si=head.indexOf('stock'),di=head.findIndex(h=>h.startsWith('desc'))
 if(ni<0||pi<0)throw new Error('CSV needs name and price columns.')
 const products:Product[]=[];let skipped=0
 for(const r of rows.slice(1,LIMITS.products+1)){const name=unformula(str(r[ni],160));const price=num(String(r[pi]??'').replace(/[^0-9.]/g,''))
  if(!name){skipped++;continue}
  products.push({id:uid(),name,price,stock:si>=0?int(String(r[si]??'').replace(/\D/g,''),0,1e7):0,desc:di>=0?unformula(str(r[di],500)):''})}
 return{products,skipped}
}
export const SAMPLE_CUSTOMERS_CSV='name,phone,tag\nAisha Bello,08030000001,Retail\nMusa Ibrahim,08030000002,Wholesale\nFatima Yusuf,08030000003,VIP\n'
export const SAMPLE_PRODUCTS_CSV='name,price,stock,desc\nRice 25kg,68500,12,Premium long grain\nGroundnut oil 5L,18500,20,\nSugar 1kg,1800,80,\n'
export function download(name:string,content:string,type='text/plain'){
 const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a')
 a.href=url;a.download=name.replace(/[^\w.-]+/g,'-');document.body.appendChild(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),1000)}
export const stamp=()=>new Date().toISOString().slice(0,10)


// --- Test mode dummy data (deterministic, clearly labelled, isolated storage) ---
export function makeTestData(now=new Date()):KasuwaData{
 const first=['Aisha','Musa','Fatima','Ibrahim','Maryam','Yusuf','Zainab','Sani','Halima','Kabiru','Ngozi','Emeka','Funke','Tunde','Blessing','Chiamaka','Segun','Grace','Haruna','Rukayya']
 const last=['Bello','Ibrahim','Yusuf','Garba','Mohammed','Aliyu','Sani','Abdullahi','Haruna','Okafor','Eze','Adeyemi','Balogun','Lawal','Ahmed']
 const tags=['Retail','Wholesale','VIP','New lead','Regular','Online']
 const notes=['Test customer - dummy data','Asked for price list (test)','Prefers WhatsApp messages (test)','Bulk buyer (test)','Follow up this week (test)','']
 const day=(offset:number)=>{const d=new Date(now);d.setDate(d.getDate()+offset);return d.toISOString()}
 const contacts:Contact[]=Array.from({length:100},(_,i)=>({
  id:`test-c-${String(i+1).padStart(3,'0')}`,
  name:`${first[i%first.length]} ${last[(i*7)%last.length]} (test ${String(i+1).padStart(3,'0')})`,
  phone:`0803000${String(1000+i).slice(1)}`,tag:tags[i%tags.length],stage:STAGES[i%STAGES.length],
  note:notes[i%notes.length],createdAt:day(-(i%45))}))
 const catalogue:[string,number,number,string][]=[
  ['Rice 25kg',68500,24,'Premium long grain'],['Groundnut oil 5L',18500,36,''],['Sugar 1kg',1800,120,''],
  ['Beans 10kg',32000,18,'Oloyin'],['Garri 5kg',9500,42,'Ijebu garri'],['Palm oil 5L',16500,15,''],
  ['Spaghetti carton',14500,28,'20 packs'],['Indomie carton',9800,55,'40 packs'],['Milk tin (carton)',24000,12,''],
  ['Tea bags 100s',3500,64,''],['Honey 1L',7500,9,'Pure honey'],['Dried pepper 1kg',6200,21,''],
  ['Onions 10kg',13500,16,''],['Tomatoes basket',18000,7,'Fresh'],['Yam tubers (5)',15000,11,''],
  ['Plantain bunch',4500,19,''],['Eggs crate',5200,33,'30 eggs'],['Chicken whole',12500,8,'Frozen'],
  ['Frozen fish 5kg',21000,6,'Titus'],['Soap carton',8900,26,''],['Detergent 2kg',4800,48,''],
  ['Toothpaste pack',2600,72,''],['Phone charger',5500,39,'Fast charge'],['Solar lamp',11500,14,'Rechargeable']]
 const products:Product[]=catalogue.map(([name,price,stock,desc],i)=>({id:`test-p-${String(i+1).padStart(2,'0')}`,name:`${name} (test)`,price,stock,desc}))
 const statuses:OrderStatus[]=['Pending','Paid','Delivered','Paid','Delivered','Cancelled']
 const orders:Order[]=Array.from({length:60},(_,i)=>{
  const p=products[(i*5)%products.length],p2=products[(i*11+3)%products.length]
  const items=[{productId:p.id,qty:(i%4)+1,price:p.price,name:p.name}]
  if(i%3===0&&p2.id!==p.id)items.push({productId:p2.id,qty:1,price:p2.price,name:p2.name})
  return{id:`test-o-${String(i+1).padStart(3,'0')}`,contactId:contacts[(i*3)%contacts.length].id,items,
   status:statuses[i%statuses.length],createdAt:day(-(i%30)),note:'Dummy test order'}})
 const taskTitles=['Send price list','Confirm delivery address','Ask if payment was sent','Share new catalog','Check stock before replying','Thank customer for order']
 const tasks:Task[]=Array.from({length:24},(_,i)=>({id:`test-t-${String(i+1).padStart(2,'0')}`,
  contactId:contacts[(i*4)%contacts.length].id,title:`${taskTitles[i%taskTitles.length]} (test)`,
  due:day((i%9)-3).slice(0,10),done:i%5===4}))
 return sanitizeData({contacts,products,orders,tasks,templates:structuredClone(DEFAULT_TEMPLATES),
  settings:{business:'Kasuwa Test Shop (Dummy)',ownerPhone:'08030000000',lang:'en',sample:false}})
}
