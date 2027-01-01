const fs = require('node:fs');
const host = 'aquamuse.store';
const base = 'https://' + host + '/';
// Public ownership proof, served from the root of GitHub Pages.
const key = '2175d111ff704f9291c862bfe450456a';
const marker = '<!-- IndexNow enabled -->';
function entries(xml) {
  const result = new Map();
  for (const [, url, hash] of xml.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>[^<]+<\/lastmod>)?<!-- content ([a-f0-9]{64}) -->/g)) {
    if (!url.startsWith(base) || !/^(?:[a-z0-9-]+\.html)?$/.test(url.slice(base.length))) throw Error('Unexpected public URL');
    result.set(url,hash);
  }
  if (!result.has(base) || result.size !== (xml.match(/<url>/g)||[]).length) throw Error('Incomplete sitemap');
  return result;
}
function changes(previous,current) {
  const after = entries(current);
  if (!previous) return [];
  const before = entries(previous);
  if (!previous.includes(marker)) return [...after.keys()];
  return [...new Set([...after.keys(),...before.keys()])].filter(url=>before.get(url)!==after.get(url));
}
async function submit(urlList) {
  if (!urlList.length) return console.log('No URL changes to submit');
  const keyLocation = base+key+'.txt';
  for (let attempt=0;attempt<5;attempt++) {
    const proof = await fetch(keyLocation,{redirect:'error',signal:AbortSignal.timeout(10000)});
    if (proof.ok && (await proof.text()).trim()===key) break;
    if (attempt===4) throw Error('IndexNow key not yet published');
    await new Promise(resolve=>setTimeout(resolve,6000));
  }
  for(let start=0;start<urlList.length;start+=10000) {
    const urls=urlList.slice(start,start+10000);
    const response=await fetch('https://api.indexnow.org/indexnow',{
      method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},
      body:JSON.stringify({host,key,keyLocation,urlList:urls}),signal:AbortSignal.timeout(30000)
    });
    console.log('IndexNow HTTP',response.status,'URLs',urls.length);
    if (![200,202].includes(response.status)) throw Error('IndexNow rejected batch: '+response.status);
  }
}
if(require.main===module) submit(JSON.parse(fs.readFileSync('indexnow-urls.json','utf8')))
  .catch(error=>{console.error(error.message);process.exitCode=1});
module.exports={key,marker,changes,submit};
