import test from 'node:test';import assert from 'node:assert'
import {cleanPhone,isValidPhone,waLink,orderTotal,makeBackup,parseBackup,mergeData,sanitizeData,
 toCSV,parseContactsCSV,parseProductsCSV,parseCSVRows,makeTestData,STORAGE_KEYS} from '../src/lib.ts'

const data=()=>sanitizeData({settings:{business:'Test Shop',ownerPhone:'08030000009',lang:'ha',sample:false},
 contacts:[{id:'c1',name:'Aisha, Bello',phone:'0803 000 0001',tag:'Retail',stage:'Paid',note:'=2+5',createdAt:'2026-01-01'}],
 products:[{id:'p1',name:'Rice',price:100,stock:3,desc:''}],
 orders:[{id:'o1',contactId:'c1',items:[{productId:'p1',qty:2,price:100,name:'Rice'}],status:'Paid',createdAt:'2026-01-01',note:''}],
 tasks:[{id:'t1',contactId:'c1',title:'Call',due:'2026-01-02',done:false}],
 templates:[{id:'welcome',name:'W',en:'Hi {name}',ha:'Sannu {name}'}]})

test('phone normalization + validation',()=>{
 assert.equal(cleanPhone('0803 123 4567'),'2348031234567')
 assert.equal(isValidPhone('+2348031234567'),true);assert.equal(isValidPhone('123'),false)
 assert.equal(waLink('not-a-phone','x'),'#')})
test('order total',()=>assert.equal(orderTotal(data().orders[0]),200))
test('backup round-trip preserves everything',()=>{
 const restored=parseBackup(JSON.stringify(makeBackup(data())))
 assert.equal(restored.contacts[0].name,'Aisha, Bello');assert.equal(restored.orders.length,1)
 assert.equal(restored.templates[0].ha,'Sannu {name}');assert.equal(restored.settings.lang,'ha')})
test('v1 raw-state backup still imports',()=>{
 const v1=JSON.stringify({business:'Old',lang:'en',sample:false,contacts:data().contacts,products:[],orders:[],tasks:[]})
 assert.equal(parseBackup(v1).settings.business,'Old')})
test('malicious import: prototype pollution + XSS payloads are neutralized',()=>{
 const evil=JSON.stringify({app:'kasuwa',data:{contacts:[{id:'__proto__',name:'<script>alert(1)</script>',phone:'08030000001',tag:'x',stage:'Hacked',__proto__:{polluted:1}}],
  products:[{id:'p',name:'x',price:'NaN',stock:-5}],orders:[{id:'o',contactId:'ghost',items:[{name:'x',qty:1,price:1}]}],
  settings:{business:'B',lang:'xx'}},__proto__:{polluted:1}})
 const d=parseBackup(evil)
 assert.equal({}.polluted,undefined);assert.equal(d.contacts[0].stage,'New')
 assert.notEqual(d.contacts[0].id,'__proto__');assert.equal(d.orders.length,0)
 assert.equal(d.products[0].price,0);assert.equal(d.products[0].stock,0);assert.equal(d.settings.lang,'en')})
test('corrupt / wrong / oversized backups rejected',()=>{
 assert.throws(()=>parseBackup('not json'),/not valid JSON/)
 assert.throws(()=>parseBackup('{"app":"other","data":{}}'),/different app/)
 assert.throws(()=>parseBackup('{"hello":1}'),/No Kasuwa data/)
 assert.throws(()=>parseBackup('x'.repeat(5*1024*1024+1)),/too large/)})
test('merge dedupes by phone and remaps orders',()=>{
 const cur=data();const inc=data();inc.contacts[0].id='other'
 inc.contacts.push({id:'c9',name:'New Person',phone:'08030000077',tag:'VIP',stage:'New',note:'',createdAt:'2026-01-01'})
 const{data:merged,added,skipped}=mergeData(cur,inc)
 assert.equal(merged.contacts.length,2);assert.equal(added.customers,1);assert.ok(skipped>=1)
 assert.equal(merged.orders.length,1);assert.ok(merged.orders.every(o=>merged.contacts.some(c=>c.id===o.contactId)))})
test('CSV export escapes formula injection',()=>{
 const csv=toCSV([{name:'=HYPERLINK("http://evil")',phone:'+234',tag:'@cmd',note:'-2+5'}])
 assert.ok(csv.includes(`"'=HYPERLINK`));assert.ok(csv.includes(`"'+234"`));assert.ok(csv.includes(`"'@cmd"`))})
test('CSV parser handles quotes, commas, newlines',()=>{
 const rows=parseCSVRows('name,phone,tag\n"Aisha, B","08030000001","VIP\nGold"\nMusa,08030000002,Retail')
 assert.equal(rows[1][0],'Aisha, B');assert.equal(rows[1][2],'VIP\nGold');assert.equal(rows.length,3)})
test('contacts CSV import validates + dedupes',()=>{
 const{contacts,skipped}=parseContactsCSV('name,phone,tag\nA,08030000001,Retail\nB,bad,Retail\nC,+2348030000001,VIP')
 assert.equal(contacts.length,1);assert.equal(skipped,2)
 assert.throws(()=>parseContactsCSV('name,tag\nA,Retail'),/phone column/)})
test('products CSV import',()=>{
 const{products}=parseProductsCSV('name,price,stock,desc\nRice,"68,500",12,Long grain')
 assert.equal(products[0].price,68500);assert.equal(products[0].stock,12)})

test('test mode dummy data: 100 customers, isolated keys, labelled',()=>{
 const d=makeTestData(new Date('2026-12-18T00:00:00Z'))
 assert.equal(d.contacts.length,100);assert.equal(d.products.length,24)
 assert.equal(d.orders.length,60);assert.equal(d.tasks.length,24);assert.ok(d.templates.length>=6)
 assert.ok(d.contacts.every(c=>c.name.includes('(test')));assert.ok(d.products.every(p=>p.name.includes('(test)')))
 assert.equal(new Set(d.contacts.map(c=>c.phone)).size,100)
 assert.ok(d.orders.every(o=>d.contacts.some(c=>c.id===o.contactId)))
 assert.notEqual(STORAGE_KEYS.test,STORAGE_KEYS.real)
 assert.equal(makeTestData(new Date('2026-12-18T00:00:00Z')).contacts[0].id,d.contacts[0].id)})
