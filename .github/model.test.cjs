const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {products, details, sizeLinks, escape, json} = require('../model.js');
function row(size, price, options = {}, stock = 1, code = 'AQ6') {
  return {c:[code,size,price+' сом',JSON.stringify({name:'Бра',brend:'Test',...options}),stock].map(v=>({v}))};
}
function feed(...rows) {
  return {status:'ok', catalogOrder:[...new Set(rows.map(r=>r.c[0].v))], table:{
    cols:['product_id','available_sizes','price','_json','stock'].map(label=>({label})), rows}};
}

test('Regroup by assigned AQ after a sort and add new models without config',()=>{
  const data=feed(row('70D',7490),row('S',500,{},1,'AQ999'),row('70C',6650));
  const items=products(data);
  assert.equal(items.size,2);
  const item=items.get('AQ6');
  const {schema}=details(item);
  assert.deepEqual(schema.offers.map(v=>v.price),[7490,6650]);
  assert.equal(schema.offers[0].priceCurrency,'KGS');
  assert.match(sizeLinks(item),/product=AQ6&amp;size=70D/);
  assert.equal(details(items.get('AQ999')).schema.url,'https://aquamuse.store/aq999.html');
});
test('Update only the discounted size and drop hidden, unavailable or upcoming rows',()=>{
  const options={size_discounts:{'70D':15}};
  const data=feed(row('70D',7490,options),row('75F',7200,options),row('M',40,{},0),
    row('S',99,{is_visible:false},1,'AQ77'),row('S',50,{coming_soon:'true'},1,'AQ80'));
  const items=products(data);
  assert.equal(items.size,1);
  assert.deepEqual(items.get('AQ6').variants,[{size:'70D',price:6367},{size:'75F',price:7200}]);
});
test('Reject partial or unparseable data before deployment',()=>{
  for(const data of [{status:'error'},feed(),feed(row('S','?')),feed(row('M',50),row('M',60)),
    {...feed(row('S',100)), catalogOrder:['AQ6','AQ7']}]) assert.throws(()=>products(data));
});
test('Treat inventory values as text in HTML, links and JSON-LD',()=>{
  const name='</script><img src=x>';
  const item=products(feed(row('S" onclick="',100,{name,images:[{src:'javascript:bad'}]}))).get('AQ6');
  assert.deepEqual(item.images,[]);
  assert(!escape(name).includes('<'));
  assert(!json(details(item).schema).includes('<'));
  assert(!sizeLinks(item).includes(' onclick="'));
});
test('Refresh live prices, remove sold offers and handle outages without accepting orders',async()=>{
  async function render(data) {
    const nodes={};
    const find=k=>nodes[k]??={dataset:{model:'AQ6'},remove(){this.removed=true},querySelector:find};
    const document={querySelector:find,createElement:()=>({}),head:{append:n=>nodes.robots=n}};
    vm.runInNewContext(fs.readFileSync('model.js','utf8'),{URL, document,
      getCatalogSyncPayload:async()=>{if(!data)throw Error('offline');return data}});
    await new Promise(resolve=>setImmediate(resolve));
    return nodes;
  }
  const live=await render(feed(row('M',1200)));
  assert.equal(live['[data-price]'].textContent,'1 200 сом');
  const removed=await render(feed(row('S',700,{},1,'AQ7')));
  assert.equal(removed.robots.content,'noindex');
  for(const nodes of [removed,await render(null)]) {
    assert(nodes['[data-purchase]'].hidden);
    assert(nodes['#model-schema'].removed);
  }
});
