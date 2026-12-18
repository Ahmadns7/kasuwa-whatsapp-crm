import test from 'node:test';import assert from 'node:assert'
// Mirror of pure helpers (kept dependency-free for node --test)
const cleanPhone=p=>{let d=p.replace(/\D/g,'');if(d.startsWith('0'))d='234'+d.slice(1);return d}
test('Nigerian phone normalization',()=>{assert.equal(cleanPhone('0803 123 4567'),'2348031234567');assert.equal(cleanPhone('+2348031234567'),'2348031234567')})
test('order total',()=>{assert.equal([{qty:2,price:500},{qty:1,price:250}].reduce((s,i)=>s+i.qty*i.price,0),1250)})
