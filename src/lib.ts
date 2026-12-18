export type Stage='New'|'Interested'|'Quoted'|'Paid'|'Delivered'|'Lost'
export interface Contact{id:string;name:string;phone:string;tag:string;stage:Stage;note:string;createdAt:string;lastContact?:string}
export interface Product{id:string;name:string;price:number;stock:number;desc:string}
export interface Order{id:string;contactId:string;items:{productId:string;qty:number;price:number;name:string}[];status:'Pending'|'Paid'|'Delivered'|'Cancelled';createdAt:string;note:string}
export interface Task{id:string;contactId:string;title:string;due:string;done:boolean}
export const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36)
export const money=(n:number,c='NGN')=>new Intl.NumberFormat('en-NG',{style:'currency',currency:c,maximumFractionDigits:0}).format(n||0)
export const cleanPhone=(p:string)=>{let d=p.replace(/\D/g,'');if(d.startsWith('0'))d='234'+d.slice(1);return d}
export const waLink=(phone:string,text:string)=>`https://wa.me/${cleanPhone(phone)}?text=${encodeURIComponent(text)}`
export const fill=(t:string,v:Record<string,string>)=>t.replace(/\{(\w+)\}/g,(_,k)=>v[k]??`{${k}}`)
export const orderTotal=(o:Order)=>o.items.reduce((s,i)=>s+i.qty*i.price,0)
export function parseCSV(text:string):Contact[]{const lines=text.trim().split(/\r?\n/);if(lines.length<2)return[];const head=lines[0].toLowerCase().split(',').map(s=>s.trim());const ni=Math.max(0,head.indexOf('name')),pi=Math.max(1,head.findIndex(h=>h.includes('phone'))),ti=head.indexOf('tag');return lines.slice(1).map(l=>{const c=l.split(',').map(s=>s.trim().replace(/^"|"$/g,''));return{id:uid(),name:c[ni]||'Customer',phone:c[pi]||'',tag:ti>=0?c[ti]||'General':'General',stage:'New' as Stage,note:'Imported',createdAt:new Date().toISOString()}}).filter(c=>c.phone)}
export function toCSV(rows:Record<string,string|number>[]){if(!rows.length)return'';const h=Object.keys(rows[0]);const esc=(v:string|number)=>`"${String(v).replace(/"/g,'""')}"`;return[h.join(','),...rows.map(r=>h.map(k=>esc(r[k]??'')).join(','))].join('\n')}
export function download(name:string,content:string,type='text/plain'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
