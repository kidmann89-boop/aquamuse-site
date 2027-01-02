const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {marker,changes,submit,key}=require('./indexnow.cjs');
const base='https://aquamuse.store/';
const row=(file,digit='a')=>'<url><loc>'+base+file+'</loc><!-- content '+digit.repeat(64)+' --></url>';
test('IndexNow compares public pages and skips unchanged, missing or malformed input',()=>{
  const old=row('')+row('aq1.html')+row('aq2.html')+row('aq3.html');
  const now=marker+row('')+row('aq1.html','b')+row('aq3.html')+row('aq4.html');
  assert.equal(changes(old,now).length,4);
  assert.deepEqual(changes(marker+old,now),['aq1.html','aq4.html','aq2.html'].map(f=>base+f));
  assert.deepEqual(changes(now,now),[]);
  assert.deepEqual(changes('',now),[]);
  assert.throws(()=>changes(now,now+row('catalog.html?product=AQ7')));
  assert.throws(()=>changes(now,now.replace(base,'https://other.test/')));
});
test('Check live proof before submitting and accept pending verification',async t=>{
  const calls=[];
  t.mock.method(globalThis,'fetch',async(url,config)=>{
    calls.push(url);
    if(url===base+key+'.txt')return new Response(key);
    const data=JSON.parse(config.body);
    assert.equal(data.host,'aquamuse.store');
    assert.deepEqual(data.urlList,[base]);
    return new Response(null,{status:202});
  });
  await submit([]);
  assert.equal(calls.length,0);
  await submit([base]);
  assert.deepEqual(calls,[base+key+'.txt','https://api.indexnow.org/indexnow']);
});
function visit(referrer,search=''){
  const window={},listeners={};
  const location={origin:base.slice(0,-1),hostname:'aquamuse.store',pathname:'/catalog.html',search};
  const document={referrer,createElement:()=>({}),head:{append(){}},addEventListener:(k,v)=>listeners[k]=v};
  vm.runInNewContext(fs.readFileSync('analytics.js','utf8'),{window,document,location,URL,URLSearchParams});
  return {window,listeners,events:()=>window.dataLayer.filter(e=>e[0]==='event')};
}
test('Only known sources are labelled and external conversation URLs are omitted',()=>{
  for(const [domain,name] of [['chatgpt.com','chatgpt'],['www.perplexity.ai','perplexity'],['gemini.google.com','gemini'],['copilot.microsoft.com','copilot']]){
    const {window,events}=visit('https://'+domain+'/private?query=text','?size=70F');
    assert.equal(events()[0][2].ai_source,name);
    assert(window.ym.a.some(e=>e[1]==='params'&&e[2].ai_source===name));
    assert.doesNotMatch(JSON.stringify([window.dataLayer,window.ym.a]),/private|70F/);
  }
  assert.equal(visit('','?utm_source=chatgpt.com').events()[0][2].ai_source,'chatgpt');
  for(const ref of ['https://fakechatgpt.com','https://www.google.com/','bad url',''])assert.equal(visit(ref).events().length,0);
});
test('Cart and contact events reach both counters without measuring a sale',()=>{
  const {window,listeners,events}=visit('');
  window.aquamuseAnalytics.addToCart({productCode:'AQ1',title:'Item',size:'SECRET'});
  listeners.click({target:{closest:()=>({href:'https://wa.me/123?text=SECRET'})}});
  window.aquamuseAnalytics.goal('size_calc_complete');
  assert.equal(events().map(e=>e[1]).join(','),'add_to_cart,whatsapp_click,size_calc_complete');
  assert.equal(window.aquamuseMetricaData.length,1);
  assert.equal(window.ym.a.filter(e=>e[1]==='reachGoal').length,2);
  assert(!JSON.stringify(window).includes('SECRET'));
});
test('Store profiles, visitor links and map analytics agree',()=>{
  const read=file=>fs.readFileSync(file,'utf8');
  const schema=file=>JSON.parse(read(file).split('<script type="application/ld+json">')[1].split('</script>')[0]);
  const store=schema('index.html');
  const contacts=schema('kontakty.html');
  const contact=contacts['@graph'].find(item=>item['@type']==='ClothingStore');
  assert.deepEqual({'@context':contacts['@context'],...contact},store);
  const [gis,google]=store.hasMap;
  assert.equal(gis.split('?')[0],'https://2gis.kg/bishkek/firm/70000001120928403');
  assert(google.includes('/maps/place/Aquamuse/') && google.includes('0x2eccec577a2c8f54'));
  const {window,listeners,events}=visit('');
  for(const href of [gis,google]){
    for(const file of ['index.html','kontakty.html','script.js']) assert(read(file).includes('href="'+href+'"'),file);
    assert(store.sameAs.includes(href.split('?')[0]));
    listeners.click({target:{closest:()=>({href})}});
  }
  assert.deepEqual(Array.from(events(),e=>[e[1],e[2].channel,e[2].map_provider]),
    [['contact_click','map','2gis'],['contact_click','map','google']]);
  assert.equal(window.ym.a.filter(e=>e[1]==='reachGoal'&&e[2]==='contact_click').length,2);
});
