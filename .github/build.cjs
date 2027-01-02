const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {escape: e, json, page, products, soldOutProducts, details, purchase, unavailable} = require('../model.js');
const analyticsVersion = createHash('sha256').update(fs.readFileSync('analytics.js')).digest('hex').slice(0,12);
const read = name => fs.readFileSync(name,'utf8').replaceAll('\r\n','\n')
  .replace(/analytics\.js\?v=[a-z0-9-]+/gi,'analytics.js?v='+analyticsVersion);
const digest = value => createHash('sha256').update(value).digest('hex');
const site = 'https://aquamuse.store/';
const template = read('catalog.html');
const header = template.match(/<header class="site-header">[\s\S]*?<\/header>/)[0];
const withGuideLink = html=>html.replace(/(<footer class="site-footer">[\s\S]*?<nav[^>]*>)/,
  '$1<a href="o-nas.html">О нас</a><a href="sovety.html">Советы по выбору белья</a>');
const footer = withGuideLink(template.match(/<footer class="site-footer">[\s\S]*?<\/footer>/)[0]);
const scripts = template.match(/<script defer[^>]+src="(?:script|analytics)\.js[^"]*"><\/script>/g);
if (scripts?.length !== 2) throw Error('Check storefront template');
const version = digest(read('model.js') + read('model.css')).slice(0,12);
const modelScripts = scripts.join('\n  ').replace(/script\.js\?v=[^"]+/, 'script.js?v='+digest(read('script.js')).slice(0,12));

function meta({title,summary,image,alt,product=false,square=false}) {
  return [
    '<meta property="og:site_name" content="Aquamuse">',
    '<meta property="og:locale" content="ru_KG">',
    '<meta property="og:image:alt" content="'+e(alt)+'">',
    ...(square ? ['<meta property="og:image:type" content="image/jpeg">',
      '<meta property="og:image:width" content="900">',
      '<meta property="og:image:height" content="900">'] : []),
    '<meta name="twitter:card" content="'+(product?'summary':'summary_large_image')+'">',
    '<meta name="twitter:title" content="'+e(title)+'">',
    '<meta name="twitter:description" content="'+e(summary)+'">',
    '<meta name="twitter:image" content="'+e(image)+'">',
    '<meta name="twitter:image:alt" content="'+e(alt)+'">'
  ].join('\n  ');
}

function pageMeta(html,file) {
  const title = html.match(/<title>(.*?)<\/title>/)[1];
  const summary = html.match(/<meta name="description" content="([^"]+)"/)[1];
  const cover = {'index.html':'aquamuse-hero-poster','catalog.html':'hero-catalog',
    'razmery.html':'hero-razmery','kontakty.html':'hero-kontakty','o-nas.html':'hero-podbor',
    'podbor-byustgaltera-bishkek.html':'hero-podbor'}[file];
  const image = site+'assets/'+cover+'.jpg';
  const og = file==='index.html' ? '' : [
    '<meta property="og:type" content="website">',
    '<meta property="og:url" content="'+site+file+'">',
    '<meta property="og:title" content="'+title+'">',
    '<meta property="og:description" content="'+summary+'">',
    '<meta property="og:image" content="'+image+'">',''
  ].join('\n  ');
  return html.replace('</head>',()=> '  '+og+meta({title,summary,image,alt:title})+'\n</head>');
}

const {collections,sizeCollections,cards,collectionSummary} = require('../collections.js');
const {homeLinks,related} = require('./home.cjs');
const {publicFit} = require('./fit.cjs');
const collectionVersion = digest(read('collections.js')+read('collections.css')).slice(0,12);
const groupUrl = g=>site+g.slug+'.html';

function sizeLinks(sizes,current) {
  const links=sizes.filter(g=>g.items.length).map(g=>g===current
    ? '<span aria-current="page">'+g.size+'</span>'
    : '<a href="'+groupUrl(g)+'" aria-label="'+g.name+'">'+g.size+'</a>');
  return links.length ? '<nav class="bra-sizes" aria-label="Размеры бюстгальтеров"><strong>Бюстгальтеры по размеру</strong>'+links.join('')+'</nav>' : '';
}

function groupLinks(groups, current) {
  const similar=related(groups,current);
  const anchors = list => list
    .map(g=>'<a href="'+groupUrl(g)+'">'+e(g.name)+'</a>').join(' ');
  const links = brands => anchors(groups.filter(g=>!!g.brand===brands && g!==current && !similar.includes(g)));
  const row = (label,html)=>html?'<div><strong>'+label+'</strong>'+html+'</div>':'';
  return '<nav class="group-links" aria-label="Разделы каталога">'+
    row('Похожие подборки',anchors(similar))+row('Категории',links(false))+row('Бренды',links(true))+'</nav>';
}

function showroom(store) {
  const maps=store.hasMap.map((url,i)=>'<a href="'+e(url)+'" target="_blank" rel="noopener">'+(i===0?'2ГИС':'Google Карты')+'</a>');
  return '<p>Бишкек, ул. Медерова, 44/1 · внутри Craft Shop, 1-й этаж · 10:00–20:00<br>'+maps.join(' · ')+'</p>';
}

function renderCollection(group, groups, photos, mediaVersion, store, sizes) {
  const url = groupUrl(group);
  const summary = collectionSummary(group);
  const name = (group.brand?'Бельё ':'')+group.name;
  const title = name+(group.size?' в Бишкеке — цены и примерка':' в Бишкеке — цены и размеры')+' | Aquamuse';
  const image = photos.get(group.items[0]?.images[0])?.preview || site+'assets/hero-catalog.jpg';
  const schema = {
    '@context':'https://schema.org','@type':'CollectionPage',url,name,description:summary,
    inLanguage:'ru',image,about:group.brand?{'@type':'Brand',name:group.name}:undefined,
    breadcrumb:{'@type':'BreadcrumbList',itemListElement:[
      ['Aquamuse',site],['Каталог белья',site+'catalog.html'],
      ...(group.size && group.items.length ? [['Бюстгальтеры',site+'byustgaltery.html']] : []),[name,url]
    ].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))},
    mainEntity:{'@type':'ItemList',numberOfItems:group.items.length,
      itemListElement:group.items.map((item,i)=>({'@type':'ListItem',position:i+1,url:page(item.code),name:item.name}))}
  };
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e(title)}</title>
  <meta name="description" content="${e(summary)}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${e(title)}">
  <meta property="og:description" content="${e(summary)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${e(image)}">
  ${meta({title,summary,image,alt:group.items[0]?.name || name,square:image.endsWith('-share.jpg')})}
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  ${template.match(/<link rel="stylesheet" href="styles\.css[^"]*">/)[0]}
  <link rel="stylesheet" href="collections.css?v=${collectionVersion}">
  ${group.items.length ? '<script type="application/ld+json" id="collection-schema">'+json(schema)+'</script>' : '<meta name="robots" content="noindex">'}
  <script defer src="photos.js?v=${mediaVersion}"></script>
  ${scripts.join('\n  ')}
  <script defer data-collections src="model.js?v=${version}"></script>
  <script defer src="collections.js?v=${collectionVersion}"></script>
</head>
<body>
  ${header}
  <main class="collection" data-collection="${group.slug}">
    <nav aria-label="Навигация"><a href="catalog.html">← Весь каталог</a></nav>
    <h1>${e(name)} в Бишкеке</h1>
    <p data-summary="${e(group.copy)}">${e(summary)}</p>
    ${group.size || group.slug==='byustgaltery' ? sizeLinks(sizes,group) : ''}
    <div class="collection-tools">
      ${group.size ? (groups.some(g=>g.slug==='byustgaltery') ? '<a href="byustgaltery.html">Все бюстгальтеры</a>' : '') :
        '<label>'+(group.slug==='komplekty-belya'?'Размер бюстгальтера':'Размер')+' <select disabled><option value="">Все размеры</option></select></label>'}
      <a href="razmery.html">Узнать свой размер</a>
      <span role="status">${group.items.length ? 'Найдено моделей — '+group.items.length : 'Временно нет в наличии'}</span>
    </div>
    <ul>${cards(group.items,src=>photos.get(src)?.thumb,group.size)}</ul>
    <aside><strong>Примерка в Aquamuse</strong>
      ${showroom(store)}
      <a href="kontakty.html">Контакты и запись</a> · <a href="podbor-byustgaltera-bishkek.html">Как проходит подбор</a>
    </aside>
    ${groupLinks(groups,group)}
  </main>
  ${footer}
</body>
</html>\n`;
}

function render(item, photos, groups, seller) {
  const parents = groups.filter(g=>(g.brand || ['byustgaltery','trusy'].includes(g.slug)) && g.items.includes(item));
  const {code, name, brand, color, images} = item;
  const fit = publicFit(item);
  const {title, range, summary, schema} = details({...item,fit,images:images.map(src=>photos.get(src)?.full || src)},seller);
  const trail = [['Aquamuse',site],['Каталог белья',site+'catalog.html'],
    ...parents.filter(g=>!g.brand).map(g=>[g.name,groupUrl(g)]),[name,page(code)]];
  const crumbs = {'@context':'https://schema.org','@type':'BreadcrumbList',
    itemListElement:trail.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))};
  const cover = photos.get(images[0]);
  const image = cover?.full || images[0] || site+'assets/logo-aquamuse.svg';
  const preview = cover?.preview || images[0] || site+'assets/hero-catalog.jpg';
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e(title)} — ${item.soldOut ? 'Бишкек' : 'купить в Бишкеке'} | Aquamuse ${code}</title>
  <meta name="description" content="${e(summary)}">
  <link rel="canonical" href="${page(code)}">
  <meta property="og:type" content="product">
  <meta property="og:title" content="${e(title)} · Aquamuse">
  <meta property="og:description" content="${e(summary)}">
  <meta property="og:url" content="${page(code)}">
  <meta property="og:image" content="${e(preview)}">
  ${meta({title,summary,image:preview,alt:title,product:true,square:!!cover?.preview})}
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  ${template.match(/<link rel="stylesheet" href="styles\.css[^"]*">/)[0]}
  <link rel="stylesheet" href="model.css?v=${version}">
  <script type="application/ld+json" id="model-schema">${json(schema)}</script>
  <script type="application/ld+json" id="model-breadcrumbs">${json(crumbs)}</script>
  ${modelScripts}
  <script defer src="model.js?v=${version}"></script>
</head>
<body>
  ${header}
  <main class="model" data-model="${code}" data-seller="${e(json(seller))}" data-sources="${e(json(images))}" data-fit-source="${e(json([name,item.fit]))}">
    <nav aria-label="Навигация по каталогу">${trail.slice(0,-1).map(([label,url])=>'<a href="'+url+'">'+e(label)+'</a>').join(' / ')} / <span aria-current="page">${code}</span></nav>
    <article>
      <img data-photo src="${e(image)}" alt="${e(title)}" fetchpriority="high">
      <div>
        ${parents.some(g=>g.brand)?'<a href="'+groupUrl(parents.find(g=>g.brand))+'"><span data-brand>'+e(brand)+'</span></a>':'<span data-brand>'+e(brand)+'</span>'}
        <h1>${e(name)}</h1>
        <p data-color>${e(color)}</p>
        <p data-fit>${e(fit)}</p>
        <div data-purchase${item.soldOut ? ' hidden' : ''}>
          ${purchase(item,range)}
        </div>
        <p id="model-status" role="status">${item.soldOut ? unavailable : ''}</p>
        <aside><strong>Примерка в Бишкеке</strong>
          ${showroom(seller)}
          <a href="kontakty.html">Контакты и запись на примерку</a>
          <p><a href="o-nas.html#zakaz">Доставка и оплата в Бишкеке</a></p>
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
    await download('https://admin.aquamuse.store/api/catalog-sync?seo=1');
  const payload = JSON.parse(source);
  if (!process.argv[2] && !Array.isArray(payload.soldOut)) throw Error('Missing sold-out feed');
  const items = products(payload);
  const groups = collections(items,payload.catalogOrder);
  const models = [...items.values()].sort((a,b)=>a.code.localeCompare(b.code,'en',{numeric:true}));
  const pages = [...models, ...soldOutProducts(payload).values()];
  if (!pages.length) throw Error('Empty catalog, retain previous deployment');
  const hash = digest(JSON.stringify([pages,payload.catalogOrder]));
  const marker = '<!-- catalog ' + hash + ' -->';
  let live = '';
  if (process.env.GITHUB_ACTIONS) {
    try {
      live = await download(site + 'sitemap.xml');
    } catch (error) {
      if (process.env.GITHUB_EVENT_NAME === 'schedule') throw error;
      console.warn('No previous sitemap, omitting unknown dates:', error.message);
    }
  }
  if (process.env.GITHUB_EVENT_NAME === 'schedule') {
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
  const {preparePhotos} = require('./photos.cjs');
  const {photos, failures} = await preparePhotos(pages,dir);
  const thumbs = models.flatMap(i=>i.images).filter(src=>photos.has(src))
    .map(src=>[src,photos.get(src).thumb.slice(site.length)]);
  const manifest = 'window.aquamusePhotos = new Map('+json(thumbs)+');\n' +
    'window.aquamusePages = new Set('+json(models.map(i=>i.code))+');\n';
  const mediaVersion = digest(manifest+read('script.js')).slice(0,12);
  write('photos.js',manifest);
  const notes = models.filter(i=>publicFit(i)!==i.fit).map(i=>[i.code,[i.name,i.fit,publicFit(i)]]);
  const fitScript = 'window.aquamuseFit = new Map('+json(notes)+');\n';
  const fitVersion = digest(fitScript).slice(0,12);
  write('fit.js',fitScript);
  const store=JSON.parse(read('index.html').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  store.priceRange=require('../model.js').storeRange(items);
  const seller=Object.fromEntries(['@type','@id','name','url','telephone','address','image','priceRange','hasMap','geo','openingHours'].map(key=>[key,store[key]]));
  for (const item of pages) write(item.code.toLowerCase()+'.html',render(item,photos,groups,seller));
  const sizes = sizeCollections(groups);
  const allGroups = groups.concat(sizes);
  for (const group of allGroups) write(group.slug+'.html',renderCollection(group,groups,photos,mediaVersion,store,sizes));
  const collectionUrls = allGroups.filter(g=>g.items.length).map(g=>'  <url><loc>'+groupUrl(g)+'</loc></url>').join('\n');
  const guidesXml = require('./guides.cjs').guides({
    write,groups,header,footer,scripts:modelScripts,meta,version:digest(read('guides.css')).slice(0,12),
    style:template.match(/<link rel="stylesheet" href="styles\.css[^"]*">/)[0]
  });
  write('o-nas.html',pageMeta(require('./about.cjs')({
    store,header,footer,scripts:modelScripts,version:digest(read('guides.css')).slice(0,12),
    style:template.match(/<link rel="stylesheet" href="styles\.css[^"]*">/)[0]
  }),'o-nas.html'));
  const urls = pages.map(i=>{
    const images = [...new Set(i.images.map(src=>photos.get(src)?.full).filter(Boolean))];
    return '  <url><loc>'+page(i.code)+'</loc>'+images.map(url=>
      '<image:image><image:loc>'+e(url)+'</image:loc></image:image>').join('')+'</url>';
  }).join('\n');
  const map = read('sitemap.xml').replace('<urlset ', '<urlset xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" ');
  if (!map.includes('</urlset>')) throw Error('Invalid sitemap template');
  const sitemap = map.replace('</urlset>',urls+'\n'+collectionUrls+'\n'+guidesXml+'\n'+(failures ? '<!-- retry photos -->' : marker)+'\n</urlset>');
  const codes = pages.map(i=>i.code);
  const canonical = read('catalog-canonical.js').replace('new Set([])', 'new Set('+json(codes)+')');
  if (!canonical.includes(json(codes))) throw Error('Missing canonical manifest');
  write('catalog-canonical.js',canonical);
  const links = models.map(i=>'<li><a href="'+page(i.code)+'">'+e(i.brand+' · '+i.name)+' ('+i.code+')</a></li>').join('\n');
  const directory = '<details class="models-index"><summary>Все модели по артикулам</summary><ul>'+links+'</ul></details>';
  if (!template.includes('<div class="catalog-help">')) throw Error('Missing directory anchor');
  write('catalog.html',template.replace('catalog-canonical.js','catalog-canonical.js?v='+digest(canonical).slice(0,12))
    .replace('</head>','  <link rel="stylesheet" href="collections.css?v='+collectionVersion+'">\n  <link rel="stylesheet" href="model.css?v='+version+'">\n</head>')
    .replace('<div class="catalog-help">',()=>sizeLinks(sizes)+groupLinks(groups)+directory+'\n      <div class="catalog-help">'));
  for (const file of ['index.html','catalog.html','kontakty.html','razmery.html','podbor-byustgaltera-bishkek.html','korzina.html','izbrannoe.html']) {
    let html = withGuideLink(read(path.join(dir,file)));
    if (!['korzina.html','izbrannoe.html'].includes(file)) html = pageMeta(html,file);
    if (['index.html','catalog.html','korzina.html','izbrannoe.html'].includes(file)) {
      html = html.replace(/<script defer[^>]*src="script\.js\?v=[^"]+"/,tag =>
        '<script defer src="photos.js?v='+mediaVersion+'"></script>\n  '+
        (file==='index.html'?'':'<script defer src="fit.js?v='+fitVersion+'"></script>\n  ')+
        tag.replace(/\?v=[^"]+/, '?v='+mediaVersion));
    }
    if (file === 'index.html') {
      html = homeLinks(html,groups,items,photos).replace('</head>', '<link rel="stylesheet" href="collections.css?v='+collectionVersion+'">\n</head>')
        .replace('</main>', () => '<div class="collection">'+sizeLinks(sizes)+groupLinks(groups)+'</div>\n  </main>');
    }
    write(file,html);
  }
  const {updateSitemap} = require('./sitemap.cjs');
  const loadPage = file => read(path.join(dir,file));
  // The first migration adds category links to the home page.
  const previousHome = live && !live.includes('<!-- content ')
    ? await download(site).catch(() => '') : '';
  const indexNow = require('./indexnow.cjs');
  const published = updateSitemap(sitemap,live,loadPage,previousHome)
    .replace('</urlset>',indexNow.marker+'\n</urlset>');
  write('sitemap.xml',published);
  write(indexNow.key+'.txt',indexNow.key);
  if (process.env.GITHUB_ACTIONS) {
    try {
      const batch=indexNow.changes(live,published);
      if (!live) console.warn('::warning::No baseline sitemap for IndexNow');
      fs.writeFileSync('indexnow-urls.json',JSON.stringify(batch));
      console.log('IndexNow batch:',batch.length);
    } catch (error) {
      console.warn('::warning::IndexNow skipped: '+error.message);
    }
  }
  console.log('Built',items.size,'models and',models.reduce((n,i)=>n+i.variants.length,0),'offers');
}
build().catch(error => {console.error(error);process.exitCode=1;});
