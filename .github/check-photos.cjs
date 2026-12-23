const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');

async function check(dir) {
  const read = file => fs.readFileSync(path.join(dir,file),'utf8');
  const map = read('sitemap.xml');
  const pages = [...map.matchAll(/<loc>https:\/\/aquamuse\.store\/(aq\d+\.html)<\/loc>/g)];
  const images = [...map.matchAll(/<image:loc>https:\/\/aquamuse\.store\/([^<]+)<\/image:loc>/g)];
  assert(pages.length > 0);
  for (const [,file] of images) assert(fs.existsSync(path.join(dir,file)),file);
  const manifest = read('photos.js').match(/new Map\((.*)\);/)[1];
  const thumbs = JSON.parse(manifest);
  for (const [,file] of thumbs) assert(fs.existsSync(path.join(dir,file)),file);
  let previews = 0;
  for (const [,file] of pages) {
    const html = read(file);
    const schema = JSON.parse(html.match(/id="model-schema">(.+?)<\/script>/)[1]);
    assert(html.includes('property="og:url" content="'+schema.url+'"'));
    const image = html.match(/property="og:image" content="([^"]+)"/)[1];
    assert(html.includes('name="twitter:image" content="'+image+'"'));
    assert.match(html,/property="og:image:alt" content="[^"]+"/);
    if (!image.startsWith('https://aquamuse.store/photos/')) continue;
    const meta = await sharp(path.join(dir,new URL(image).pathname.slice(1))).metadata();
    assert.equal(meta.format,'jpeg');
    assert.equal(meta.width,900);
    assert.equal(meta.height,900);
    previews++;
  }
  console.log('Verified',pages.length,'product pages,',images.length,'sitemap photos,',thumbs.length,'thumbnails and',previews,'JPEG previews');
}
check(process.argv[2] || '_site').catch(error=>{console.error(error);process.exitCode=1});
