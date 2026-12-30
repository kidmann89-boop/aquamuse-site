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
          images: photos(data.images), variants: []});
      }
      const item = items.get(code);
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
    }
    if (payload.catalogOrder.some(code => !seen.has(code)) || (!rows.length && !payload.catalogOrder.length)) throw Error('Incomplete catalog');
    return items;
  }

  function details(item) {
    const {code, name, brand, color, images, variants} = item;
    const title = [brand, name].filter(Boolean).join(' · ');
    const prices = variants.map(v => v.price);
    const low = Math.min(...prices), high = Math.max(...prices);
    const range = low === high ? money(low) : money(low) + ' – ' + money(high);
    const summary = title + '. ' + range + '. Размеры в наличии — ' + variants.map(v => v.size).join(', ') +
      '. Примерка в Бишкеке, ул. Медерова, 44/1. Заказ в WhatsApp.';
    const url = page(code);
    const schema = {
      '@context': 'https://schema.org', '@type': 'Product', '@id': url + '#product',
      url, name, sku: code, image: images, description: item.fit || summary,
      brand: brand ? {'@type':'Brand', name: brand} : undefined, color: color || undefined,
      size: variants.map(v => v.size),
      offers: variants.map(({size, price}) => ({
        '@type':'Offer', name: name + ' — размер ' + size, price, priceCurrency:'KGS',
        availability:'https://schema.org/InStock', url: url + '#size-' + encodeURIComponent(size),
        seller:{'@type':'ClothingStore','@id':base + '#store', name:'Aquamuse'}
      }))
    };
    return {title, range, summary, schema};
  }
  const api = {escape, json, page, products, details, money, sizeLinks};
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
    const item = products(payload).get(code);
    if (!item) {
      disable('Этой модели сейчас нет в продаже. Посмотрите другие модели в каталоге.');
      const robots = document.createElement('meta');
      robots.name = 'robots';
      robots.content = 'noindex';
      document.head.append(robots);
      return;
    }
    const current = details(item);
    // Keep the published local originals until the image list actually changes.
    if (main.dataset.sources === json(item.images)) {
      current.schema.image = JSON.parse(schema.textContent).image;
    }
    document.title = current.title + ' — купить в Бишкеке | Aquamuse ' + code;
    document.querySelector('meta[name="description"]').content = current.summary;
    if (schema.textContent === json(current.schema)) return;
    schema.textContent = json(current.schema);
    main.querySelector('h1').textContent = item.name;
    main.querySelector('[data-brand]').textContent = item.brand;
    main.querySelector('[data-fit]').textContent = item.fit;
    main.querySelector('[data-color]').textContent = item.color;
    main.querySelector('[data-price]').textContent = current.range;
    main.querySelector('[data-sizes]').innerHTML = sizeLinks(item);
    const image = main.querySelector('[data-photo]');
    image.src = current.schema.image[0] || 'assets/logo-aquamuse.svg';
    image.alt = current.title;
  }).catch(() => disable('Не удалось уточнить цены и размеры. Проверьте наличие в каталоге.'));

  function sizeLinks({code, variants}) {
    return variants.map(({size, price}) => {
      const key = encodeURIComponent(size);
      return '<a id="size-' + escape(size) + '" href="catalog.html?product=' + code + '&amp;size=' + key +
        '"><strong>' + escape(size) + '</strong> · ' + money(price) + '</a>';
    }).join('\n');
  }
})();
