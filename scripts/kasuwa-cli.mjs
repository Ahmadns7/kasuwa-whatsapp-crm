#!/usr/bin/env node
// Analyze a Kasuwa backup JSON: node scripts/kasuwa-cli.mjs backup.json [search]
import {readFileSync} from 'node:fs'
const [file,q='']=process.argv.slice(2); if(!file){console.error('Usage: kasuwa-cli.mjs <backup.json> [search]');process.exit(1)}
const s=JSON.parse(readFileSync(file,'utf8'))
const total=o=>o.items.reduce((a,i)=>a+i.qty*i.price,0)
const revenue=s.orders.filter(o=>['Paid','Delivered'].includes(o.status)).reduce((a,o)=>a+total(o),0)
console.log(`${s.business}\nCustomers: ${s.contacts.length}  Products: ${s.products.length}  Orders: ${s.orders.length}\nRevenue (paid): ₦${revenue.toLocaleString()}\nOpen follow-ups: ${s.tasks.filter(t=>!t.done).length}`)
if(q) s.contacts.filter(c=>(c.name+c.phone+c.tag).toLowerCase().includes(q.toLowerCase())).forEach(c=>console.log(`- ${c.name} ${c.phone} [${c.tag}/${c.stage}]`))
