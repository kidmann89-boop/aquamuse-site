// Identical membership and size filtering at build time and after live catalog refresh.
(() => {
  const server = typeof document === 'undefined';
  const {escape:e, products, money, page} = server ? require('./model.js') : window.aquamuseModels;
  const brandKey = name => name.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('ru');
  const isBottom = i => /трус|стринг|slip|brief|bikini/i.test(i.name);
  const fullCup = v => /^\d+\s*\/?\s*[FGH]$/i.test(v.size);
  const large = v => /^(?:[2-9]X|X+)L$/i.test(v.size);
  const description = i => i.name+' '+i.fit;
  const bra = i => !isBottom(i);
  const categories = [
    ['byustgaltery','Бюстгальтеры','Подберите лифчик по размеру, форме чашки и цене. Если сомневаетесь между двумя размерами, сравните посадку на примерке в Aquamuse.', i=>!isBottom(i)],
    ['trusy','Женские трусы','Сравните слипы, стринги и модели с высокой посадкой. Выберите размер, чтобы увидеть доступные модели и цены. Заказ в WhatsApp.', isBottom],
    ['dlya-kormleniya','Бюстгальтеры для кормления','Выберите лифчик для кормления по размеру и цене. В шоуруме Aquamuse можно проверить, удобно ли открыть чашку одной рукой.',
      i=>!isBottom(i) && /для (?:беременных и )?корм(?:ления|ящих)/i.test(i.name+' '+i.fit)],
    ['bez-kostochek','Бюстгальтеры без косточек','Ищете лифчик без косточек? Сравните ширину пояса, форму чашек и цены. Примерить модели можно на Медерова, 44/1 в Бишкеке.',
      i=>!isBottom(i) && /без косточек/i.test(i.name+' '+i.fit)],
    ['chashki-f-g-h','Бюстгальтеры с чашками F, G и H','Как подобрать лифчик для большой груди? У 70F и 75F разный объём чашки. Выберите обхват и чашку, чтобы сравнить модели и цены в Бишкеке.',bra,fullCup],
    ['byustgaltery-bolshih-razmerov','Бюстгальтеры больших размеров','Лифчики больших размеров с маркировкой XL и выше. Сравните цены и посадку. Для размеров с обхватом и буквой чашки есть подборка F, G и H.',bra,large],
    ['kruzhevnoe-bele','Кружевное бельё','Бюстгальтеры и трусы с кружевом в Бишкеке. В описании модели можно уточнить, где расположено кружево — на чашках, поясе или боковых вставках.',
      i=>/кружев/i.test(description(i)) && !/без кружева|без кружевных/i.test(description(i))],
    ['myagkaya-chashka','Бюстгальтеры с мягкой чашкой','Сравните лифчики с мягкой чашкой из сетки и кружева. У мягкой чашки тоже могут быть косточки. Проверьте конструкцию в карточке модели.',
      i=>bra(i) && /мягк(?:ая|ой|ую|ие|ими) (?:(?:кружевн|сетчат|прозрачн)[а-яё]+ )?чашк/i.test(description(i))],
    ['besshovnye-byustgaltery','Бесшовные бюстгальтеры','Бесшовные бюстгальтеры для ношения под облегающей одеждой. Сравните доступные размеры и проверьте на примерке, как прилегают края чашек.',
      i=>bra(i) && /бесшовн(?:ый|ые|ое|ая) (?:бра|топ|бюстгальтер|бель[её])|(?:бра|топ|бюстгальтер) бесшовный/i.test(description(i))],
    ['skidki','Женское бельё со скидкой','Скидки на бельё в Бишкеке зависят от размера. Выберите свой размер, чтобы увидеть модели в наличии и цену с учётом скидки.',
      ()=>true,(v,i)=>i.discountedSizes.includes(v.size)],
    ['novinki','Новинки нижнего белья','Новые поступления Aquamuse в Бишкеке. Выберите размер, чтобы сравнить модели в наличии и узнать цену перед примеркой.',i=>i.isNew]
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
    const groups = categories.map(([slug,name,copy,match,variant])=>({
      slug,name,copy,items:sorted.filter(match).map(i=>variant
        ? {...i,variants:i.variants.filter(v=>variant(v,i))} : i).filter(i=>i.variants.length)
    })).filter(g=>g.items.length);
    const sets = sorted.filter(bra).map(i=>({...i,
      bottoms:sorted.filter(b=>isBottom(b) && i.related.includes(b.code))
    })).filter(i=>i.bottoms.length);
    if (sets.length) groups.push({slug:'komplekty-belya',name:'Комплекты нижнего белья',
      copy:'Подберите трусы к бюстгальтеру и выберите размер каждой вещи отдельно. Верх и низ продаются по отдельности, цены указаны для каждой модели.',items:sets});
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

  // Stable, curated URLs. Reuse the bra category so matching bottoms never enter a size page.
  const sizeNotes = {
    '70B':'Примеряя лифчик 70B, проверьте верхний край чашки. Если он отходит, сравните форму чашек у разных моделей.',
    '70C':'У бюстгальтеров 70B и 70C одинаковая маркировка пояса. Если в 70B тесно только в чашке, примерьте 70C.',
    '70D':'Если пояс 70D сидит ровно, а край чашки врезается, сравните эту же модель в 70E. В подборке указаны цены за 70D.',
    '70E':'Если лифчик 70E удобен в чашках, но пояс тесный, на примерке можно сравнить его с 75D. Объём чашек будет близким.',
    '75D':'Подбираете лифчик 75D? Поднимите руки на примерке. Если пояс сдвигается вверх, сравните посадку с 70E.',
    '75E':'В бюстгальтере 75E проверьте, помещается ли грудь в чашке сбоку. Если пояс впору, а чашка тесная, сравните с 75F.',
    '75F':'У 70F и 75F разный объём чашек. При выборе лифчика 75F проверьте глубину чашки и поддержку пояса без сильного натяжения бретелей.',
    S:'У разных брендов размер S может отличаться. На примерке проверьте, прилегает ли пояс и хватает ли глубины чашки.',
    M:'Если выбираете между S и M, сравните посадку одной модели в обоих размерах. Убедитесь, что пояс не смещается при движении.'
  };
  function sizeCollections(groups) {
    const bras=groups.find(g=>g.slug==='byustgaltery')?.items || [];
    return Object.entries(sizeNotes).map(([size,copy])=>({
      slug:'byustgaltery-'+size.toLowerCase(), name:'Бюстгальтеры '+size, size, copy,
      items:bras.flatMap(item=>{
        const variants=item.variants.filter(v=>v.size===size);
        return variants.length ? [{...item,variants}] : [];
      })
    }));
  }

  function cards(items, thumb, size='', published=null) {
    return items.map((item,index)=>{
      const variants=item.variants.filter(v=>!size || v.size===size);
      if (!variants.length) return '';
      const prices=variants.map(v=>v.price);
      const min=Math.min(...prices), max=Math.max(...prices);
      const range=(min===max?'':'от ')+money(min);
      const original=item.images[0] || 'assets/logo-aquamuse.svg';
      const link=(code,selected='')=>selected || (published && !published.has(code))
        ? 'catalog.html#product='+code+(selected?'&size='+encodeURIComponent(selected):'')
        : page(code);
      const href=link(item.code,size);
      const matches=(item.bottoms || []).map(b=>{
        const prices=b.variants.map(v=>v.price);
        return '<a class="set-bottom" href="'+e(link(b.code))+'">'+e(b.name)+
          '<small>'+e(b.variants.map(v=>v.size).join(' · '))+' — '+
          (new Set(prices).size>1?'от ':'')+money(Math.min(...prices))+'</small></a>';
      }).join('');
      return '<li><a href="'+e(href)+'"><img src="'+e(thumb(original) || original)+
        '" data-original="'+e(original)+'" alt="'+e(item.brand+' · '+item.name)+
        '" loading="'+(index<4?'eager':'lazy')+'" decoding="async"><span>'+e(item.brand)+
        '</span><h2>'+e(item.name)+'</h2><strong>'+range+'</strong><small>'+
        e(variants.map(v=>v.size).join(' · '))+'</small></a>'+matches+'</li>';
    }).join('\n');
  }
  function collectionSummary(group) {
    // A set card lists the two pieces separately. Its top price is not a set price.
    if (group.slug==='komplekty-belya') return group.copy;
    const prices=group.items.flatMap(i=>i.variants.map(v=>v.price));
    if (!prices.length) return group.copy;
    const low=Math.min(...prices);
    const prefix=prices.some(p=>p!==low)?'Цены от ':'Цена ';
    return prefix+money(low)+'. '+group.copy;
  }
  if (server) { module.exports={collections,sizeCollections,cards,collectionSummary}; return; }
  const main=document.querySelector('[data-collection]');
  const grid=main.querySelector('ul');
  const select=main.querySelector('select');
  const status=main.querySelector('[role=status]');
  function fallback(img) {
    if (img.dataset.original && img.getAttribute('src')!==img.dataset.original) img.src=img.dataset.original;
  }
  grid.addEventListener('error',event=>fallback(event.target),true);
  grid.querySelectorAll('img').forEach(img=>{if(img.complete && !img.naturalWidth) fallback(img);});
  const intro=main.querySelector('[data-summary]');
  function updateSummary(summary) {
    intro.textContent=summary;
    document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]')
      .forEach(meta=>meta.content=summary);
    const schema=document.querySelector('#collection-schema');
    if(schema) schema.textContent=window.aquamuseModels.json({...JSON.parse(schema.textContent),description:summary});
  }
  getCatalogSyncPayload().then(payload=>{
    const groups=collections(products(payload),payload.catalogOrder);
    const group=(select ? groups : sizeCollections(groups)).find(g=>g.slug===main.dataset.collection);
    const items=group?.items || [];
    updateSummary(group?collectionSummary(group):intro.dataset.summary);
    if (select) {
      const sizes=[...new Set(items.flatMap(i=>i.variants.map(v=>v.size)))].sort((a,b)=>a.localeCompare(b,'ru',{numeric:true}));
      for(const size of sizes) select.add(new Option(size,size));
      select.disabled=!sizes.length;
    }
    const update=()=>{
      grid.innerHTML=cards(items,src=>window.aquamusePhotos?.get(src),group?.size || select?.value,window.aquamusePages);
      status.textContent=items.length?'Найдено моделей — '+grid.childElementCount:'Сейчас нет моделей в наличии. Откройте весь каталог.';
    };
    select?.addEventListener('change',update);
    update();
    if(!items.length) {
      const robots=document.createElement('meta');
      robots.name='robots';
      robots.content='noindex';
      document.head.append(robots);
      document.querySelector('#collection-schema')?.remove();
    }
  }).catch(()=>{
    updateSummary(intro.dataset.summary);
    status.textContent='Не удалось обновить данные. Уточните цены и наличие в каталоге.';
    grid.querySelectorAll('strong,small').forEach(el=>el.hidden=true);
  });
})();
