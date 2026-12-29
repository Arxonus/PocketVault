import assert from 'node:assert/strict'
import {cost, gain, val, quote, roi, forecast, active, keyFor, member, market, net, total} from '../app/model.js'
const item = {id: 'a', name: 'Test', category: 'Παιχνίδια', pc: 140, tags:['Steelbooks']}
assert.equal(val(item),140)
assert.equal(cost(item),null)
assert.equal(roi(item),null)
assert.equal(gain(item),null)
assert.equal(cost({...item,buy:{currency:'GBP',price:100}}),null)
const held={...item,buy:{currency:'GBP',price:100,fx:1.15,ship:5}}
assert.equal(cost(held),120)
assert.equal(gain(held),20)
assert.equal(roi({...item,buy:{currency:'EUR',price:0}}),null)
const sale={...held,sale:{price:180,fees:15,ship:5}}
assert.equal(net(sale),160)
assert.equal(gain(sale),40)
assert.equal(roi(sale).toFixed(2),'33.33')
assert(!active(sale))
assert(!active({...held,trash:true}))
assert(!active({...held,archived:true}))
assert.equal(keyFor({...held,id:'b'}),keyFor(held))
assert(member(item,'Steelbooks') && member(item,'Παιχνίδια'))
assert.equal(total([item,held,sale].filter(active),val),280)
assert.equal(quote({...item,comps:[{price:100,type:'Sold'},{price:120,type:'Sold'},{price:700,type:'Asking Price'}]},market[10]),110)
assert.equal(val({...held,excluded:true}),null)
assert.equal(val({...item,source:market[9],personal:0}),0)
assert.equal(forecast(item,{scenario:1,rates:[-1,5,8]},new Date().getFullYear()+1),147)
assert.equal(forecast({...item,rates:{1:0}},{scenario:1,rates:[-1,5,8]},new Date().getFullYear()+1),140)
console.log('Portfolio assertions passed')
