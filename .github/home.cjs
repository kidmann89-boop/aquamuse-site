const {escape:e,page}=require('../model.js');

// Editorial selection from net sales in the 90 days preceding 2026-12-31.
// Keep only public product IDs here. Recheck availability on every build.
const picks=['AQ29','AQ115','AQ110','AQ62','AQ55','AQ88'];
function homeLinks(html,groups,items,photos) {
  const priority=['byustgaltery','komplekty-belya','bez-kostochek','chashki-f-g-h','dlya-kormleniya','skidki'];
  const links=priority.map(slug=>groups.find(g=>g.slug===slug)).filter(Boolean)
    .map(g=>'<a href="https://aquamuse.store/'+g.slug+'.html">'+e(g.name)+'</a>');
  const nav='<nav aria-label="Выбрать бельё">'+links.join('')+'<a href="catalog.html">Весь каталог →</a></nav>';
  const tiles=picks.map(code=>items.get(code)).filter(i=>i && photos.has(i.images[0])).slice(0,4)
    .map(i=>'<a data-pick="'+i.code+'" href="'+page(i.code)+'"><img loading="lazy" decoding="async" alt="" src="'+
      e(photos.get(i.images[0]).thumb)+'"><small>'+e(i.brand)+'</small>'+e(i.name)+'</a>');
  const shelf=tiles.length?'<section class="section shop-picks" aria-labelledby="pick-heading">'+
    '<h2 id="pick-heading">Популярные модели</h2><div>'+tiles.join('')+'</div></section>':'';
  return html.replace('<!-- shop-categories -->',()=>nav).replace('<!-- shop-models -->',()=>shelf);
}

function related(groups,current) {
  if (!current) return [];
  const codes=new Set(current.items.map(i=>i.code));
  return groups.filter(g=>g!==current && !g.brand && !['byustgaltery','trusy'].includes(g.slug))
    .map(g=>({g,count:g.items.filter(i=>codes.has(i.code)).length}))
    .filter(x=>x.count).sort((a,b)=>b.count-a.count).slice(0,3).map(x=>x.g);
}
module.exports={homeLinks,related};
