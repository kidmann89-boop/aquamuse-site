const articles=require('./articles.cjs');
const {escape:e,json,page}=require('../model.js');
const base='https://aquamuse.store/';
const hub={slug:'sovety',title:'Как выбрать бюстгальтер',intro:'С чего начать примерку, как читать размеры на бирке и что делать, если бельё давит или сползает? Выберите вопрос, который ближе всего к вашей ситуации.'};
const file=a=>a.slug+'.html';
const link=([label,url])=>'<a href="'+e(url)+'">'+e(label)+'</a>';
function table(rows) {
  return '<table>'+rows.map((row,i)=>'<tr>'+row.map(cell=>i?'<td>'+e(cell)+'</td>':'<th scope="col">'+e(cell)+'</th>').join('')+'</tr>').join('')+'</table>';
}
function list(items) {
  return '<div class="guide-list">'+items.map(a=>'<a href="'+file(a)+'"><span>'+e(a.topic)+'</span>'+e(a.title)+'</a>').join('')+'</div>';
}
function guides({write,groups,header,footer,scripts,style,version,meta}) {
  const all=[hub,...articles];
  for(const a of all) {
    const index=a===hub;
    const url=base+file(a);
    const title=a.title+' | Aquamuse';
    const image=base+'assets/hero-podbor.jpg';
    const org={'@type':'Organization',name:'Aquamuse',url:base};
    const crumbs=[['Aquamuse',base],...index?[]:[['Советы',base+file(hub)]],[a.title,url]];
    const schema={'@context':'https://schema.org','@type':index?'CollectionPage':'Article',
      url,name:a.title,description:a.intro,inLanguage:'ru',image,
      breadcrumb:{'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,item],i)=>({'@type':'ListItem',name,item,position:i+1}))},
      ...index?{mainEntity:{'@type':'ItemList',itemListElement:articles.map((item,i)=>({'@type':'ListItem',position:i+1,name:item.title,url:base+file(item)}))}}:
        {headline:a.title,author:org,publisher:org,mainEntityOfPage:url,articleSection:a.topic}};
    const group=groups.find(g=>g.slug===a.group);
    const products=group?'<aside><h2>'+link([group.name,file(group)])+'</h2>'+
      group.items.slice(0,3).map(i=>link([[i.brand,i.name].filter(Boolean).join(' · '),page(i.code)])).join('')+'</aside>':'';
    const body=index?list(articles):'<article><span>Материал Aquamuse</span>'+
      a.sections.map(([heading,copy],i)=>'<h2>'+e(heading)+'</h2><p>'+e(copy)+'</p>'+(i===1&&a.table?table(a.table):'')).join('')+
      (a.source?'<p class="guide-source">Источник · '+link(a.source)+'</p>':'')+
      '<a class="button primary" href="'+a.action[1]+'">'+e(a.action[0])+'</a></article>'+products+
      '<h2>Читайте также</h2>'+list(a.more.map(i=>articles[i]));
    write(file(a),`<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e(title)}</title>
  <meta name="description" content="${e(a.intro)}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="${index?'website':'article'}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${e(title)}">
  <meta property="og:description" content="${e(a.intro)}">
  <meta property="og:image" content="${image}">
  ${meta({title,summary:a.intro,image,alt:'Бра-фиттинг в Aquamuse'})}
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  ${style}
  <link rel="stylesheet" href="guides.css?v=${version}">
  <script type="application/ld+json" id="guide-schema">${json(schema)}</script>
  ${scripts}
</head>
<body>
  ${header}
  <main class="guide">
    <nav aria-label="Хлебные крошки"><a href="/">Главная</a> / ${index?'Советы':'<a href="sovety.html">Советы</a> / '+e(a.topic)}</nav>
    <h1>${e(a.title)}</h1>
    <p class="guide-lead">${e(a.intro)}</p>
    ${body}
    <nav aria-label="Дальше"><a href="catalog.html">Каталог белья</a> · <a href="razmery.html">Калькулятор размера</a> · <a href="kontakty.html">Запись на примерку</a></nav>
  </main>
  ${footer}
</body>
</html>\n`);
  }
  return all.map(a=>'  <url><loc>'+base+file(a)+'</loc></url>').join('\n');
}
module.exports={guides};
