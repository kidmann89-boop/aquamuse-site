const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {escape: e, json, page, products, details, sizeLinks} = require('../model.js');
const read = name => fs.readFileSync(name,'utf8').replaceAll('\r\n','\n');
const digest = value => createHash('sha256').update(value).digest('hex');
const site = 'https://aquamuse.store/';
const template = read('catalog.html');
const header = template.match(/<header class="site-header">[\s\S]*?<\/header>/)[0];
const footer = template.match(/<footer class="site-footer">[\s\S]*?<\/footer>/)[0];
const scripts = template.match(/<script defer[^>]+src="(?:script|analytics)\.js[^"]*"><\/script>/g);
if (scripts?.length !== 2) throw Error('Check storefront template');
const version = digest(read('model.js') + read('model.css')).slice(0,12);

function render(item) {
  const {code, name, brand, color, fit, images} = item;
  const {title, range, summary, schema} = details(item);
  const image = images[0] || site+'assets/logo-aquamuse.svg';
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e(title)} — купить в Бишкеке | Aquamuse ${code}</title>
  <meta name="description" content="${e(summary)}">
  <link rel="canonical" href="${page(code)}">
  <meta property="og:type" content="product">
  <meta property="og:title" content="${e(title)} · Aquamuse">
  <meta property="og:description" content="${e(summary)}">
  <meta property="og:url" content="${page(code)}">
  <meta property="og:image" content="${e(image)}">
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  ${template.match(/<link rel="stylesheet" href="styles\.css[^"]*">/)[0]}
  <link rel="stylesheet" href="model.css?v=${version}">
  <script type="application/ld+json" id="model-schema">${json(schema)}</script>
  ${scripts.join('\n  ')}
  <script defer src="model.js?v=${version}"></script>
</head>
<body>
  ${header}
  <main class="model" data-model="${code}">
    <nav aria-label="Навигация по каталогу"><a href="catalog.html">← Каталог белья</a> / ${code}</nav>
    <article>
      <img data-photo src="${e(image)}" alt="${e(title)}" fetchpriority="high">
      <div>
        <span data-brand>${e(brand)}</span>
        <h1>${e(name)}</h1>
        <p data-color>${e(color)}</p>
        <p data-fit>${e(fit)}</p>
        <div data-purchase>
          <p data-price>${range}</p>
          <h2>Выберите размер</h2>
          <p>Откроется карточка с фотографиями и выбранным размером.</p>
          <div data-sizes>${sizeLinks(item)}</div>
          <a class="button primary" href="catalog.html?product=${code}">Все фото и заказ</a>
          <a class="size-help" href="razmery.html">Как узнать свой размер?</a>
        </div>
        <p id="model-status" role="status"></p>
        <aside><strong>Примерка в Бишкеке</strong>
          <p>Craft Shop, ул. Медерова, 44/1 · 10:00–20:00</p>
          <a href="kontakty.html">Контакты и запись на примерку</a>
        </aside>
      </div>
    </article>
  </main>
  ${footer}
</body>
</html>\n`;
}

async function download(url) {
  const response = await fetch(url, {signal: AbortSignal.timeout(30000), redirect:'error'});
  if (!response.ok) throw Error('HTTP ' + response.status);
  return response.text();
}

async function build() {
  const source = process.argv[2] ? read(process.argv[2]) :
    await download('https://admin.aquamuse.store/api/catalog-sync');
  const items = products(JSON.parse(source));
  if (!items.size) throw Error('Empty catalog, retain previous deployment');
  const models = [...items.values()].sort((a,b)=>a.code.localeCompare(b.code,'en',{numeric:true}));
  const hash = digest(JSON.stringify(models));
  const marker = '<!-- catalog ' + hash + ' -->';
  if (process.env.GITHUB_EVENT_NAME === 'schedule') {
    const live = await download(site + 'sitemap.xml');
    if (live.includes(marker)) {
      fs.appendFileSync(process.env.GITHUB_OUTPUT,'unchanged=true\n');
      console.log('Catalog unchanged');
      return;
    }
  }
  const dir = process.argv[3] || '_site';
  fs.mkdirSync(dir); // Never mix output from two snapshots.
  const write = (file,contents) => fs.writeFileSync(path.join(dir,file),contents);
  for (const file of fs.readdirSync('.').filter(f => /\.(html|css|js)$/.test(f))) {
    fs.copyFileSync(file,path.join(dir,file));
  }
  for (const file of ['assets','CNAME','.nojekyll','robots.txt']) {
    fs.cpSync(file,path.join(dir,file),{recursive:true});
  }
  for (const item of models) write(item.code.toLowerCase()+'.html',render(item));
  const urls = models.map(i=>'  <url><loc>'+page(i.code)+'</loc></url>').join('\n');
  const map = read('sitemap.xml');
  if (!map.includes('</urlset>')) throw Error('Invalid sitemap template');
  write('sitemap.xml',map.replace('</urlset>',urls+'\n'+marker+'\n</urlset>'));
  const codes = models.map(i=>i.code);
  const canonical = read('catalog-canonical.js').replace('new Set([])', 'new Set('+json(codes)+')');
  if (!canonical.includes(json(codes))) throw Error('Missing canonical manifest');
  write('catalog-canonical.js',canonical);
  const links = models.map(i=>'<li><a href="'+page(i.code)+'">'+e(i.brand+' · '+i.name)+' ('+i.code+')</a></li>').join('\n');
  const directory = '<details class="models-index"><summary>Все модели по артикулам</summary><ul>'+links+'</ul></details>';
  if (!template.includes('<div class="catalog-help">')) throw Error('Missing directory anchor');
  write('catalog.html',template.replace('catalog-canonical.js','catalog-canonical.js?v='+hash.slice(0,12))
    .replace('</head>','  <link rel="stylesheet" href="model.css?v='+version+'">\n</head>')
    .replace('<div class="catalog-help">',()=>directory+'\n      <div class="catalog-help">'));
  console.log('Built',items.size,'models and',models.reduce((n,i)=>n+i.variants.length,0),'offers');
}
build().catch(error => {console.error(error);process.exitCode=1;});
