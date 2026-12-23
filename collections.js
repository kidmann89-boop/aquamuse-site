// Identical membership and size filtering at build time and after live catalog refresh.
(() => {
  const server = typeof document === 'undefined';
  const {escape:e, products, money, page} = server ? require('./model.js') : window.aquamuseModels;
  const brandKey = name => name.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('ru');
  const isBottom = i => /трус|стринг|slip|brief|bikini/i.test(i.name);
  const fullCup = v => /^\d+\s*\/?\s*[FGH]$/i.test(v.size);
  const categories = [
    ['byustgaltery','Бюстгальтеры','Сравните бюстгальтеры по размеру и цене. Если выбираете между двумя размерами, их можно примерить в шоуруме Aquamuse в Бишкеке.', i=>!isBottom(i)],
    ['trusy','Женские трусы','Выберите размер, чтобы посмотреть трусы в наличии и цену каждой модели. В коллекции встречаются и буквенные, и числовые размеры.', isBottom],
    ['dlya-kormleniya','Бюстгальтеры для кормления','Модели для кормления с разными формами чашек. На примерке в Бишкеке можно проверить поддержку пояса и удобство застёжек.',
      i=>!isBottom(i) && /для (?:беременных и )?корм(?:ления|ящих)/i.test(i.name+' '+i.fit)],
    ['bez-kostochek','Бюстгальтеры без косточек','Бюстгальтеры и мягкие топы без косточек. Обратите внимание на ширину пояса и форму чашек. Посадку можно сравнить на примерке.',
      i=>!isBottom(i) && /без косточек/i.test(i.name+' '+i.fit)],
    ['chashki-f-g-h','Бюстгальтеры с чашками F, G и H','Здесь показаны только доступные размеры с чашками F, G и H. Выберите обхват и чашку, чтобы увидеть цену именно своего размера.',
      i=>!isBottom(i) && i.variants.some(fullCup)]
  ];
  const brands = new Map([
    ['melle',['melle','Melle','Сравните модели Melle по цвету и посадке. Чтобы подобрать комплект, откройте карточку и посмотрите, какие модели к нему подходят.']],
    ['hot milk',['hot-milk','Hot Milk','В подборке Hot Milk есть бюстгальтеры для кормления и повседневные модели. Сверьте форму чашки и доступные размеры перед примеркой.']],
    ['имса',['imsa','Имса','Выберите бельё Имса по размеру. Если на привычной модели указан буквенный размер, сравните посадку с консультантом в шоуруме.']],
    ['gracija rim',['gracija-rim','Gracija Rim','Подберите бюстгальтер или трусы Gracija Rim. В карточке каждой модели можно уточнить цену по размеру и записаться на примерку в Бишкеке.']],
    ['bramo',['bramo','Bramo','Посмотрите цвета и фасоны белья Bramo. Размеры верха и низа можно выбрать отдельно, а затем примерить комплект в шоуруме.']]
  ]);
  function collections(items, order) {
    const ranks = new Map((Array.isArray(order)?order:[]).map((code, index)=>[code,index]));
    const sorted = [...items.values()].sort((a,b)=>(ranks.get(a.code)??Infinity)-(ranks.get(b.code)??Infinity) ||
      Number(b.code.slice(2))-Number(a.code.slice(2)));
    const groups = categories.map(([slug,name,copy,match])=>({
      slug,name,copy,items:sorted.filter(match).map(i=>slug==='chashki-f-g-h'
        ? {...i,variants:i.variants.filter(fullCup)} : i)
    })).filter(g=>g.items.length);
    const labels = new Map();
    for (const i of sorted) {
      const key = brandKey(i.brand);
      if (!key) continue;
      if (!labels.has(key)) {
        // Stable, collision-free filenames even for future non-Latin brand names.
        const [slug,name,copy] = brands.get(key) || [
          'u-'+Array.from(key,c=>c.codePointAt(0).toString(36)).join('-'),i.brand,
          'Выберите размер для просмотра цен на бельё '+i.brand+'. Наличие и время примерки в Бишкеке можно уточнить в Aquamuse.'
        ];
        if (slug.length > 210) continue;
        labels.set(key,{slug:'brand-'+slug,name,copy,brand:key,items:[]});
      }
      labels.get(key).items.push(i);
    }
    return groups.concat([...labels.values()].sort((a,b)=>a.name.localeCompare(b.name,'ru')));
  }

  function cards(items, thumb, size='', published=null) {
    return items.map((item,index)=>{
      const variants=item.variants.filter(v=>!size || v.size===size);
      if (!variants.length) return '';
      const prices=variants.map(v=>v.price);
      const min=Math.min(...prices), max=Math.max(...prices);
      const range=(min===max?'':'от ')+money(min);
      const original=item.images[0] || 'assets/logo-aquamuse.svg';
      const href=size || (published && !published.has(item.code))
        ? 'catalog.html?product='+item.code+(size?'&size='+encodeURIComponent(size):'')
        : page(item.code);
      return '<li><a href="'+e(href)+'"><img src="'+e(thumb(original) || original)+
        '" data-original="'+e(original)+'" alt="'+e(item.brand+' · '+item.name)+
        '" loading="'+(index<4?'eager':'lazy')+'" decoding="async"><span>'+e(item.brand)+
        '</span><h2>'+e(item.name)+'</h2><strong>'+range+'</strong><small>'+
        e(variants.map(v=>v.size).join(' · '))+'</small></a></li>';
    }).join('\n');
  }
  if (server) { module.exports={collections,cards}; return; }
  const main=document.querySelector('[data-collection]');
  const grid=main.querySelector('ul');
  const select=main.querySelector('select');
  const status=main.querySelector('[role=status]');
  function fallback(img) {
    if (img.dataset.original && img.getAttribute('src')!==img.dataset.original) img.src=img.dataset.original;
  }
  grid.addEventListener('error',event=>fallback(event.target),true);
  grid.querySelectorAll('img').forEach(img=>{if(img.complete && !img.naturalWidth) fallback(img);});
  getCatalogSyncPayload().then(payload=>{
    const group=collections(products(payload),payload.catalogOrder).find(g=>g.slug===main.dataset.collection);
    const items=group?.items || [];
    const sizes=[...new Set(items.flatMap(i=>i.variants.map(v=>v.size)))].sort((a,b)=>a.localeCompare(b,'ru',{numeric:true}));
    for(const size of sizes) select.add(new Option(size,size));
    select.disabled=!sizes.length;
    const update=()=>{
      grid.innerHTML=cards(items,src=>window.aquamusePhotos?.get(src),select.value,window.aquamusePages);
      status.textContent=items.length?'Найдено моделей — '+grid.childElementCount:'Сейчас нет моделей в наличии. Откройте весь каталог.';
    };
    select.addEventListener('change',update);
    update();
    if(!items.length) {
      const robots=document.createElement('meta');
      robots.name='robots';
      robots.content='noindex';
      document.head.append(robots);
      document.querySelector('#collection-schema').remove();
    }
  }).catch(()=>{
    status.textContent='Не удалось обновить данные. Уточните цены и наличие в каталоге.';
    grid.querySelectorAll('strong,small').forEach(el=>el.hidden=true);
  });
})();
