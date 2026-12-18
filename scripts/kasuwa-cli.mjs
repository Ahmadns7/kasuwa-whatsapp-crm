#!/usr/bin/env node
// Analyze a Kasuwa backup JSON (v1 or v2): node scripts/kasuwa-cli.mjs backup.json [search]
import {readFileSync,statSync} from 'node:fs'
const [file,q='']=process.argv.slice(2); if(!file){console.error('Usage: kasuwa-cli.mjs <backup.json> [search]');process.exit(1)}
if(statSync(file).size>5*1024*1024){console.error('Backup too large (max 5 MB)');process.exit(1)}
const parsed=JSON.parse(readFileSync(file,'utf8'))
const s=parsed.data??parsed
const contacts=s.contacts??[],products=s.products??[],orders=s.orders??[],tasks=s.tasks??[]
const total=o=>(o.items??[]).reduce((a,i)=>a+i.qty*i.price,0)
const revenue=orders.filter(o=>['Paid','Delivered'].includes(o.status)).reduce((a,o)=>a+total(o),0)
console.log(`${s.settings?.business??s.business??'Kasuwa'}\nCustomers: ${contacts.length}  Products: ${products.length}  Orders: ${orders.length}\nRevenue (paid): ₦${revenue.toLocaleString()}\nOpen follow-ups: ${tasks.filter(t=>!t.done).length}`)
if(q) contacts.filter(c=>(c.name+c.phone+c.tag).toLowerCase().includes(q.toLowerCase())).forEach(c=>console.log(`- ${c.name} ${c.phone} [${c.tag}/${c.stage}]`))
