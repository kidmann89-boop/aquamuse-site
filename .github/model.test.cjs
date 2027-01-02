const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
test('canonical follows published products, filters and back navigation', () => {
  const location = {search:'?category=discounts&size=M&sort=price'};
  const links = [];
  let back;
  const source = fs.readFileSync('catalog-canonical.js','utf8').replace('new Set([])','new Set(["AQ49"])');
  vm.runInNewContext(source, {URL, URLSearchParams, location,
    document:{createElement:()=>({}),head:{append:link=>links.push(link)}},
    window:{addEventListener:(event,fn)=>{assert.equal(event,'popstate');back=fn;}}});
  const base = 'https://aquamuse.store/';
  assert.equal(links[0].href, base+'catalog.html');
  for (const [query, page] of [['?product=aq49&size=M','aq49.html'],['?product=AQ9999','catalog.html'],['','catalog.html']]) {
    location.search = query;
    back();
    assert.equal(links[0].href, base+page);
  }
  assert.equal(links.length,1);
});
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
  assert.equal(schema['@type'],'ProductGroup');
  assert.equal(schema.productGroupID,'AQ6');
  assert.equal(require('../model.js').storeRange(items),'500–7490 KGS');
  assert.equal(require('../model.js').storeRange(new Map()),undefined);
  assert.deepEqual(schema.hasVariant.map(v=>v.offers.price),[7490,6650]);
  assert.equal(schema.hasVariant[0].offers.priceCurrency,'KGS');
  assert.deepEqual(schema.hasVariant.map(v=>v.sku),['AQ6-70D','AQ6-70C']);
  assert.equal(schema.hasVariant[0].offers.url,'https://aquamuse.store/aq6.html?size=70D');
  const single=details(items.get('AQ999')).schema;
  assert.equal(single['@type'],'Product');
  assert.equal(single.size,'S');
  assert.equal(single.offers.price,500);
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
test('Size offers keep one model canonical and open the matching catalog selection',()=>{
  const {purchase}=require('../model.js');
  const item=products(feed(row('70D',7490),row('70C',6650))).get('AQ6');
  const {schema,range}=details(item);
  for (const v of schema.hasVariant) {
    const url=new URL(v.offers.url);
    assert.equal(url.origin+url.pathname,schema.url);
    assert.equal(url.searchParams.get('size'),v.size);
    const html=purchase(item,range,v.size);
    assert(html.includes('aria-current="true" id="size-'+v.size+'"'));
    assert(html.includes('class="button primary" href="catalog.html#product=AQ6&amp;size='+v.size+'"'));
    assert(!html.includes('catalog.html?product='));
  }
  const stale=purchase(item,range,'85F');
  assert(!stale.includes('aria-current') && !stale.includes('85F'));
  assert.equal(purchase({...item,soldOut:true},range,'70D'),'');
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
    const document={URL:'https://aquamuse.store/aq6.html',querySelector:find,createElement:()=>({}),head:{append:n=>nodes.robots=n}};
    vm.runInNewContext(fs.readFileSync('model.js','utf8'),{URL, document,
      getCatalogSyncPayload:async()=>{if(!data)throw Error('offline');return data}});
    await new Promise(resolve=>setImmediate(resolve));
    return nodes;
  }
  const live=await render(feed(row('M',1200)));
  assert.match(live['[data-purchase]'].innerHTML,/data-price>1 200 сом/);
  const soldOut = [{code:'AQ6',name:'Бра',images:[],price:1200}];
  const empty = {...feed(),soldOut};
  assert.equal(products(empty).size,0);
  const archived = await render(empty);
  assert.equal(archived.robots,undefined);
  assert.equal(archived['[data-purchase]'].hidden,true);
  assert.equal(archived['[data-purchase]'].innerHTML,'');
  assert.match(archived['#model-status'].textContent,/нет в наличии/);
  assert.equal(JSON.parse(archived['#model-schema'].textContent).offers.availability,'https://schema.org/OutOfStock');
  assert.equal(live['[data-purchase]'].hidden,false);
  const removed=await render(feed(row('S',700,{},1,'AQ7')));
  assert.equal(removed.robots.content,'noindex');
  for(const nodes of [removed,await render(null)]) {
    assert(nodes['[data-purchase]'].hidden);
    assert(nodes['#model-schema'].removed);
  }
});

const {collections,cards} = require('../collections.js');
const {homeLinks,related}=require('./home.cjs');
test('Guide pages are linked, canonical and usable even without inventory',()=>{
  const articles=require('./articles.cjs');
  const {guides}=require('./guides.cjs');
  const files=new Map();
  const xml=guides({groups:[],header:'',footer:'',scripts:'',style:'',version:'v',meta:()=>'',write:(name,html)=>files.set(name,html)});
  assert.equal(files.size,9);
  const hub=files.get('sovety.html');
  for(const a of articles) {
    const file=a.slug+'.html',url='https://aquamuse.store/'+file;
    const html=files.get(file);
    assert(hub.includes('href="'+file+'"'));
    assert(xml.includes('<loc>'+url+'</loc>'));
    assert(html.includes('rel="canonical" href="'+url+'"'));
    const schema=JSON.parse(html.match(/id="guide-schema">(.+?)<\/script>/s)[1]);
    assert.equal(schema['@type'],'Article');
    assert.equal(schema.headline,a.title);
    assert.equal(schema.url,url);
    assert(!html.includes('undefined') && !html.includes('<aside>'));
    for(const id of a.more)assert(html.includes('href="'+articles[id].slug+'.html"'));
  }
});
test('Fit notes match reviewed descriptions only, including after live admin edits',()=>{
  const notes=require('./fit-notes.json');
  const {publicFit}=require('./fit.cjs');
  const source=fs.readFileSync('script.js','utf8');
  const modal=source.slice(source.indexOf('const note = window.aquamuseFit'),source.indexOf('renderProductSizes(product);',source.indexOf('const note = window.aquamuseFit')));
  const tips=new Set();
  for (const [code,note] of Object.entries(notes)) {
    const item={code,name:note.name,fit:note.original};
    const copy=publicFit(item);
    assert(copy.endsWith(note.tip) && note.tip.length>40 && !tips.has(note.tip),code);
    tips.add(note.tip);
    assert.equal(publicFit({...item,fit:'edited'}),'edited');
    assert.equal(publicFit({...item,name:'new model'}),item.fit);
    const window={aquamuseFit:new Map([[code,[item.name,item.fit,copy]]])};
    for (const fit of [item.fit,'edited']) {
      let shown;
      vm.runInNewContext(modal,{window,pageCode:code,productFit:{},product:{title:item.name.replace(' ','  '),fit},
        setText:(_,value)=>{shown=value}});
      assert.equal(shown,fit===item.fit?copy:fit);
    }
  }
  assert.equal(publicFit({code:'AQ999999',name:'new',fit:'original'}),'original');
});
test('Home links require available models and actual categories',()=>{
  const data=feed(row('M',900,{name:'Бра <модель>',images:['cover.jpg']},1,'AQ29'),
    row('S',700,{images:['cover.jpg']},0,'AQ115'));
  const items=products(data);
  const render=()=>homeLinks(fs.readFileSync('index.html','utf8'),collections(items,data.catalogOrder),
    items,new Map([['https://aquamuse.store/cover.jpg',{thumb:'thumb.jpg'}]]));
  const html=render();
  assert.match(html,/data-pick="AQ29" href="https:\/\/aquamuse.store\/aq29.html"/);
  assert.match(html,/&lt;модель&gt;/);
  assert.match(html,/byustgaltery\.html/);
  assert.doesNotMatch(html,/aq115\.html|skidki\.html/);
  items.clear();
  assert.doesNotMatch(render(),/shop-picks|byustgaltery\.html/);
});
test('Related navigation requires shared models and excludes the current collection',()=>{
  const data=feed(row('70F',900,{fit:'Мягкая чашка без косточек'}),row('S',500,{name:'Трусы кружевные'},1,'AQ9'));
  const groups=collections(products(data),data.catalogOrder);
  assert.deepEqual(related(groups,groups.find(g=>g.slug==='chashki-f-g-h')).map(g=>g.slug),
    ['bez-kostochek','myagkaya-chashka']);
});
test('Commercial collections show only eligible sizes and published inventory',()=>{
  const options={name:'Бесшовный бюстгальтер',fit:'Мягкая чашка, кружевной пояс',
    product_new_arrival:true,size_discounts:{M:20}};
  const data=feed(row('M',1000,options),row('XL',1500,options),
    row('XL',500,{name:'Трусы',product_new_arrival:false,new_arrival:true},1,'AQ10'),
    row('XL',1000,{...options,coming_soon:true},1,'AQ11'));
  const items=products(data);
  const groups=new Map(collections(items,data.catalogOrder).map(g=>[g.slug,g.items]));
  for (const slug of ['novinki','besshovnye-byustgaltery','kruzhevnoe-bele','myagkaya-chashka']) {
    assert.deepEqual(groups.get(slug).map(i=>i.code),['AQ6']);
  }
  assert.deepEqual(groups.get('skidki').map(i=>i.variants),[[{size:'M',price:800}]]);
  assert.deepEqual(groups.get('byustgaltery-bolshih-razmerov').map(i=>i.variants),[[{size:'XL',price:1500}]]);
  assert.equal(items.get('AQ6').variants.length,2);
});
test('Sets pair bras with available linked bottoms only, keeping individual prices',()=>{
  const data=feed(row('70D',3000,{related_product_ids:['AQ7','AQ8','AQ9']}),
    row('M',900,{name:'Трусы'},1,'AQ7'),row('S',800,{name:'Трусы'},0,'AQ8'),row('75D',4000,{},1,'AQ9'));
  const items=products(data);
  const sets=()=>collections(items,data.catalogOrder).find(g=>g.slug==='komplekty-belya');
  const html=cards(sets().items,()=>'', '70D');
  assert.match(html,/3 000 сом/);
  assert.match(html,/aq7.html/);
  assert.match(html,/M — 900 сом/);
  assert.doesNotMatch(html,/aq[89].html/);
  items.delete('AQ7');
  assert.equal(sets(),undefined);
});
test('Collections follow admin order, group new brands and exclude depleted inventory',()=>{
  const data=feed(row('70D',5000,{brend:'Новый'}),row('S',900,{name:'Стринги',brend:'НОВЫЙ'},1,'AQ85'),
    row('75G',6000,{brend:'Hidden'},0,'AQ99'));
  const groups=collections(products(data),['AQ85','AQ6','AQ99']);
  const brands=groups.filter(g=>g.brand);
  assert.equal(brands.length,1);
  assert.deepEqual(brands[0].items.map(i=>i.code),['AQ85','AQ6']);
  assert.deepEqual(groups.map(g=>g.items.length),[1,1,2]);
  assert.equal(groups.find(g=>g.slug==='trusy').items[0].code,'AQ85');
  assert.match(cards(brands[0].items,()=>'', '', new Set(['AQ6'])),/catalog.html#product=AQ85/);
});

test('Cup selection keeps the matching prices without modifying the catalog',()=>{
  const data=feed(row('70D',5000),row('75F',6500));
  const items=products(data);
  const selection=collections(items,data.catalogOrder).find(g=>g.slug==='chashki-f-g-h');
  assert.deepEqual(selection.items[0].variants.map(v=>v.price),[6500]);
  assert.equal(items.get('AQ6').variants.length,2);
  assert.match(cards(selection.items,()=>'', '75F'),/product=AQ6&amp;size=75F/);
});

test('Admin sends 1 as one percent both in product pages and interactive catalog',()=>{
  const items=products(feed(row('M',1000,{size_discounts:{M:1}})));
  assert.equal(items.get('AQ6').variants[0].price,990);
  const source=fs.readFileSync('script.js','utf8');
  const parser=vm.runInNewContext(source.slice(source.indexOf('const parseDiscountPercent ='),source.indexOf('const normalizeCatalogProductCode ='))+'\nparseDiscountPercent');
  assert.deepEqual([1,'1%',0.15,20,95].map(parser),[1,1,15,20,95]);
});

test('Collection descriptions use only available prices in the selected group',()=>{
  const {collectionSummary}=require('../collections.js');
  const data=feed(row('70D',4000),row('75F',8000,{size_discounts:{'75F':15}}),row('80G',1000,{},0,'AQ7'));
  const groups=collections(products(data),data.catalogOrder);
  const bras=groups.find(g=>g.slug==='byustgaltery');
  assert.equal(bras.name,'Бюстгальтеры');
  assert.match(collectionSummary(bras),/^Цены от 4 000 сом\. Подберите лифчик/);
  for(const slug of ['chashki-f-g-h','skidki']) {
    assert.match(collectionSummary(groups.find(g=>g.slug===slug)),/^Цена 6 800 сом\./);
  }
  assert.equal(collectionSummary({...bras,items:[]}),bras.copy);
  assert.equal(collectionSummary({...bras,slug:'komplekty-belya'}),bras.copy);
});

test('Size pages preserve order, isolate matching prices and cannot sell excluded variants',()=>{
  const {sizeCollections,collectionSummary}=require('../collections.js');
  const data=feed(row('70D',500),row('75D',6000,{size_discounts:{'75D':10}}),
    row('75D',7000,{},1,'AQ7'),row('75D',200,{},0,'AQ8'),
    row('75D',200,{is_visible:false},1,'AQ9'),row('S',200,{name:'Трусы'},1,'AQ10'),
    row('75D',100,{coming_soon:true},1,'AQ11'));
  const items=products(data);
  const pages=sizeCollections(collections(items,['AQ7','AQ6']));
  const chosen=pages.find(g=>g.size==='75D');
  assert.equal(chosen.slug,'byustgaltery-75d');
  assert.deepEqual(chosen.items.map(i=>i.code),['AQ7','AQ6']);
  assert.deepEqual(chosen.items[1].variants,[{size:'75D',price:5400}]);
  assert.equal(items.get('AQ6').variants.length,2);
  assert.match(collectionSummary(chosen),/^Цены от 5 400 сом/);
  const html=cards(chosen.items,()=>'',chosen.size);
  assert.match(html,/catalog.html#product=AQ6&amp;size=75D/);
  assert.doesNotMatch(html,/70D|AQ8|AQ9|AQ11/);
  assert.equal(pages.find(g=>g.size==='S').items.length,0);
  assert.equal(new Set(pages.map(g=>g.slug)).size,pages.length);
  assert(sizeCollections([]).every(g=>!g.items.length));
});
