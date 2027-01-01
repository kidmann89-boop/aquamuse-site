const {createHash} = require('node:crypto');
const assert = require('node:assert/strict');

const base = 'https://aquamuse.store/';

function fingerprint(html) {
  // Shared asset versions change even when this page's content stays the same.
  const content = html.replace(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g, '')
    .replace(/<link rel="stylesheet"[^>]*>/g, '');
  return createHash('sha256').update(content).digest('hex');
}

function updateSitemap(xml, previous, loadPage, previousHome = '', today = new Date().toISOString().slice(0,10)) {
  const history = new Map();
  for (const [, url, body] of previous.matchAll(/<url><loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g)) {
    history.set(url, {
      hash: body.match(/<!-- content ([a-f0-9]{64}) -->/)?.[1],
      date: body.match(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/)?.[1]
    });
  }

  const catalog = loadPage('catalog.html');
  const home = loadPage('index.html');
  const seen = new Set();
  return xml.replace(/<url><loc>([^<]+)<\/loc>/g, (entry, url) => {
    assert(url.startsWith(base) && !seen.has(url), 'Invalid or duplicate sitemap URL: ' + url);
    seen.add(url);
    const file = url.slice(base.length) || 'index.html';
    assert.match(file, /^[a-z0-9-]+\.html$/);
    const html = loadPage(file);
    assert(!/name="robots"[^>]*noindex/i.test(html), 'Excluded page: ' + file);
    if (html.includes('id="model-schema"') || html.includes('id="collection-schema"')) {
      assert(html.includes('<link rel="canonical" href="' + url + '">'), 'Missing canonical: ' + file);
      const soldOut = html.includes('<div data-purchase hidden>');
      assert.equal(catalog.includes('href="' + url + '"'), !soldOut, 'Incorrect catalog link: ' + file);
      if (soldOut) {
        const model = JSON.parse(html.match(/id="model-schema">(.+?)<\/script>/)[1]);
        assert((model.offers?.availability==='https://schema.org/OutOfStock' ||
          (model['@type']==='ItemPage' && !model.offers && model.description.includes('Временно нет в наличии'))) &&
          !html.includes('catalog.html?product='), file);
      }
      if (html.includes('id="collection-schema"')) {
        assert(home.includes('href="' + url + '"'), 'Missing home link: ' + file);
      }
    }

    // Keep history in the deployed XML so scheduled runs need no repository writes.
    const hash = fingerprint(html);
    const old = history.get(url);
    let date = old?.date;
    const previousHash = old?.hash || (url === base && previousHome && fingerprint(previousHome));
    const isNew = !old && history.size > 0;
    if (isNew || (previousHash && previousHash !== hash)) date = today;
    return entry + (date ? '<lastmod>' + date + '</lastmod>' : '') + '<!-- content ' + hash + ' -->';
  });
}

module.exports = {updateSitemap};
