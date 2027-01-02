// Shared by the static build and the live refresh of individual product pages.
(() => {
  const base = 'https://aquamuse.store/';
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
  const text = value => String(value ?? '').trim().replace(/\s+/g, ' ');
  const json = value => JSON.stringify(value).replaceAll('<', '\\u003c');
  const page = code => base + code.toLowerCase() + '.html';
  const money = amount => amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' сом';
  function percent(value) {
    const n = parseFloat(text(value).replace(',', '.'));
    return n > 0 ? Math.min(95, Math.round(n < 1 ? n * 100 : n)) : 0;
  }
  function photos(images) {
    return (Array.isArray(images) ? images : []).flatMap(image => {
      const src = text(image?.src || image);
      if (!src) return [];
      try {
        const url = new URL(src, base);
        return url.protocol === 'https:' && !url.username && !url.password ? [url.href] : [];
      } catch { return []; }
    });
  }
  const marked = value => !['', 'false', '0', 'no', 'net', 'нет'].includes(text(value).toLowerCase());
  function products(payload) {
    const {cols, rows} = payload.table || {};
    if (payload.status !== 'ok' || !Array.isArray(rows) || !Array.isArray(cols) ||
        !Array.isArray(payload.catalogOrder)) throw Error('Invalid catalog response');
    const keys = cols.map(c => c.label);
    for (const key of ['product_id', 'available_sizes', 'price', '_json', 'stock']) {
      if (!keys.includes(key)) throw Error('Missing column ' + key);
    }
    const items = new Map(), seen = new Set();
    for (const {c} of rows) {
      const get = key => c[keys.indexOf(key)]?.v;
      const code = text(get('product_id')).toUpperCase();
      const data = JSON.parse(get('_json'));
      if (!/^AQ\d+$/.test(code) || !data || get('stock') == null ||
          !Number.isFinite(Number(get('stock')))) throw Error('Malformed row');
      seen.add(code);
      if ((data.is_visible != null && !marked(data.is_visible)) || Number(get('stock')) <= 0 ||
          marked(data.coming_soon)) continue;
      if (!items.has(code)) {
        items.set(code, {code, name: text(data.name || get('name')), brand: text(data.brend || data.brand),
          color: text(data.color), fit: String(data.fit || data.fit_description || data.note || "").trim(),
          images: photos(data.images), variants: [], discountedSizes: [], isNew:false,
          related: Array.isArray(data.related_product_ids) ? data.related_product_ids : []});
      }
      const item = items.get(code);
      item.isNew ||= data.product_new_arrival !== undefined ? marked(data.product_new_arrival) :
        marked(get('novoe_postuplenie')) || marked(data.has_new_arrival || data.novoe_postuplenie || data.new_arrival);
      const size = text(get('available_sizes'));
      if (!item.name || !size || size.includes(',')) throw Error('Unexpected variant ' + code);
      const amount = text(data.size_prices?.[size] ?? get('price')).replace(/\s|сом|KGS/gi, '');
      const discount = percent(data.size_discounts?.[size]) || Math.max(percent(get('skidki')),
        percent(data.skidki || data.discount || data.sale));
      const price = /^\d+([.,]\d+)?$/.test(amount) ? Math.round(Number(amount.replace(',', '.')) * (100-discount)/100) : 0;
      if (!Number.isSafeInteger(price) || price <= 0) throw Error('Invalid price for ' + code);
      const existing = item.variants.find(v => v.size === size);
      if (existing && price !== existing.price) throw Error('Conflicting prices for ' + code);
      if (!existing) item.variants.push({size, price});
      if (discount && !item.discountedSizes.includes(size)) item.discountedSizes.push(size);
    }
    if (payload.catalogOrder.some(code => !seen.has(code)) || (!rows.length && !payload.catalogOrder.length && !payload.soldOut?.length)) throw Error('Incomplete catalog');
    return items;
  }

  function soldOutProducts(payload) {
    const result = new Map();
    for (const row of payload.soldOut || []) {
      if (!/^AQ\d+$/.test(row.code) || !text(row.name) || result.has(row.code) ||
          payload.catalogOrder.includes(row.code)) throw Error('Invalid sold-out model');
      result.set(row.code, {...row, images:photos(row.images), soldOut:true, variants:[]});
    }
    return result;
  }

  function storeRange(items) {
    const prices = [...items.values()].flatMap(i=>i.variants.map(v=>v.price));
    if (!prices.length) return undefined;
    const low=Math.min(...prices), high=Math.max(...prices);
    return (low===high ? low : low+'–'+high)+' KGS';
  }
  function details(item, seller={'@type':'ClothingStore','@id':base+'#store',name:'Aquamuse'}) {
    const {code, name, brand, color, images, variants} = item;
    const title = [brand, name].filter(Boolean).join(' · ');
    if (item.soldOut) {
      const url = page(code);
      const summary = title + '. Временно нет в наличии. Посмотрите другие модели Aquamuse в Бишкеке.';
      const schema = {
        '@context':'https://schema.org', '@type':'Product', '@id':url+'#product',
        url, name, sku:code, image:images, description:item.fit || summary,
        brand:brand ? {'@type':'Brand',name:brand} : undefined, color:color || undefined,
        offers:{'@type':'Offer', availability:'https://schema.org/OutOfStock', url, seller,
          price:item.price || undefined, priceCurrency:item.price ? 'KGS' : undefined}
      };
      if (!item.price) {
        // A discontinued size list can leave no verified price for a Google offer.
        return {title,summary,schema:{'@context':'https://schema.org','@type':'ItemPage',
          url,name:title,image:images,description:summary}};
      }
      return {title, summary, schema};
    }
    const prices = variants.map(v => v.price);
    const low = Math.min(...prices), high = Math.max(...prices);
    const range = low === high ? money(low) : money(low) + ' – ' + money(high);
    const summary = title + '. ' + range + '. Размеры в наличии — ' + variants.map(v => v.size).join(', ') +
      '. Примерка в Бишкеке, ул. Медерова, 44/1. Заказ в WhatsApp.';
    const url = page(code);
    const shared = {
      name, image: images, description: item.fit || summary,
      brand: brand ? {'@type':'Brand', name: brand} : undefined, color: color || undefined,
    };
    const options = variants.map(({size, price}) => {
      const target = url + '?size=' + encodeURIComponent(size);
      return {'@type':'Product', ...shared, name:name+' — размер '+size, size,
        sku:code+'-'+size, url:target,
        offers:{'@type':'Offer', price, priceCurrency:'KGS', url:target,
          availability:'https://schema.org/InStock',
          seller}};
    });
    const schema = {'@context':'https://schema.org','@id':url+'#product',
      ...(options.length===1 ? options[0] : {
        '@type':'ProductGroup',...shared,productGroupID:code,
        variesBy:['https://schema.org/size'],hasVariant:options
      }), url};
    return {title, range, summary, schema};
  }
  function purchase(item, range, requestedSize) {
    if (item.soldOut) return '';
    const selected = item.variants.find(v => v.size === requestedSize);
    const suffix = selected ? '&amp;size=' + encodeURIComponent(selected.size) : '';
    return `<p data-price>${selected ? money(selected.price) : range}</p>
          <h2>Выберите размер</h2>
          <p>Откроется карточка с фотографиями и выбранным размером.</p>
          <div data-sizes>${sizeLinks(item, selected?.size)}</div>
          <a class="button primary" href="catalog.html#product=${item.code}${suffix}">Все фото и заказ</a>
          <a class="size-help" href="razmery.html">Как узнать свой размер?</a>`;
  }
  const unavailable = 'Временно нет в наличии';
  const api = {escape, json, page, products, soldOutProducts, details, storeRange, money, sizeLinks, purchase, unavailable};
  if (typeof document === 'undefined') { module.exports = api; return; }
  if (document.currentScript?.hasAttribute('data-collections')) { window.aquamuseModels = api; return; }

  const main = document.querySelector('[data-model]');
  const code = main.dataset.model;
  const schema = document.querySelector('#model-schema');
  const notice = document.querySelector('#model-status');
  function disable(message) {
    schema.remove();
    main.querySelector('[data-purchase]').hidden = true;
    notice.textContent = message;
  }
  getCatalogSyncPayload().then(payload => {
    const inventory = products(payload);
    const item = inventory.get(code) || soldOutProducts(payload).get(code);
    if (!item) {
      disable('Этой модели сейчас нет в продаже. Посмотрите другие модели в каталоге.');
      const robots = document.createElement('meta');
      robots.name = 'robots';
      robots.content = 'noindex';
      document.head.append(robots);
      return;
    }
    // Reuse the reviewed copy only while the admin source still matches.
    if (main.dataset.fitSource === json([item.name,item.fit])) {
      item.fit = main.querySelector('[data-fit]').textContent;
    }
    // Keep the published local originals until the image list actually changes.
    if (main.dataset.sources === json(item.images)) {
      item.images = JSON.parse(schema.textContent).image;
    }
    const seller = main.dataset.seller ? JSON.parse(main.dataset.seller) : undefined;
    if (seller) seller.priceRange=storeRange(inventory);
    const current = details(item,seller);
    document.title = current.title + (item.soldOut ? ' — Бишкек' : ' — купить в Бишкеке') + ' | Aquamuse ' + code;
    document.querySelector('meta[name="description"]').content = current.summary;
    const size = new URL(document.URL).searchParams.get('size');
    if (schema.textContent === json(current.schema) && !size) return;
    schema.textContent = json(current.schema);
    main.querySelector('h1').textContent = item.name;
    main.querySelector('[data-brand]').textContent = item.brand;
    main.querySelector('[data-fit]').textContent = item.fit;
    main.querySelector('[data-color]').textContent = item.color;
    const controls = main.querySelector('[data-purchase]');
    controls.hidden = !!item.soldOut;
    controls.innerHTML = purchase(item, current.range, size);
    notice.textContent = item.soldOut ? unavailable : '';
    const image = main.querySelector('[data-photo]');
    image.src = current.schema.image[0] || 'assets/logo-aquamuse.svg';
    image.alt = current.title;
  }).catch(() => disable('Не удалось уточнить цены и размеры. Проверьте наличие в каталоге.'));

  function sizeLinks({code, variants}, selected) {
    return variants.map(({size, price}) => {
      const key = encodeURIComponent(size);
      const current = size === selected ? ' aria-current="true"' : '';
      return '<a' + current + ' id="size-' + escape(size) + '" href="catalog.html#product=' + code + '&amp;size=' + key +
        '"><strong>' + escape(size) + '</strong> · ' + money(price) + '</a>';
    }).join('\n');
  }
})();
