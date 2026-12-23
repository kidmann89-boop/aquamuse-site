const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const sharp = require('sharp');

const base = 'https://aquamuse.store/';
const raw = 'https://raw.githubusercontent.com/kidmann89-boop/aquamuse-site/main/';
const uploads = 'https://admin.aquamuse.store/site-assets/admin-uploaded/';
const hash = buf => createHash('sha256').update(buf).digest('hex').slice(0,16);

// Only read known public product assets. Never follow inventory URLs to other hosts.
async function original(src, dir) {
  const local = src.startsWith(raw) ? src.slice(raw.length) : src.startsWith(base) ? src.slice(base.length) : '';
  if (/^assets\/(?:admin-uploaded\/)?[\w.-]+\.(?:webp|jpe?g|png)$/i.test(local)) {
    return {bytes:fs.readFileSync(path.join(dir,local)), url:base+local};
  }
  if (!src.startsWith(uploads) || !/^[\w.-]+\.(webp|jpe?g|png)$/i.test(src.slice(uploads.length))) {
    throw Error('Unsupported photo path');
  }
  const res = await fetch(src, {redirect:'error',signal:AbortSignal.timeout(12000)});
  if (!res.ok || !res.headers.get('content-type')?.startsWith('image/') ||
      Number(res.headers.get('content-length')) > 12000000) throw Error('Invalid photo response '+res.status);
  const bytes = Buffer.from(await res.arrayBuffer());
  if (bytes.length > 12000000) throw Error('Oversized upload');
  return {bytes};
}

async function preparePhotos(models, dir) {
  const sources = [...new Set(models.flatMap(i=>i.images))];
  const covers = new Set(models.map(i=>i.images[0]));
  const photos = new Map();
  let failures = 0, before = 0, after = 0;
  fs.mkdirSync(path.join(dir,'photos'));
  function save(filename, bytes) {
    const file = 'photos/'+filename;
    fs.writeFileSync(path.join(dir,file),bytes);
    return base+file;
  }
  async function convert(src) {
    const {bytes,url} = await original(src,dir);
    const img = sharp(bytes,{limitInputPixels:40000000}).rotate();
    const id = hash(bytes);
    const info = await img.metadata();
    if (!['jpeg','webp','png'].includes(info.format)) throw Error('Unexpected format');
    const full = url || save(id+'.'+info.format,bytes);
    const small = await img.clone().resize({width:480, height:720, fit:'inside', withoutEnlargement:true})
      .webp({quality:80}).toBuffer();
    const thumb = small.length < bytes.length ? save(id+'-480.webp',small) : full;
    const photo = {full,thumb};
    if (covers.has(src)) {
      before += bytes.length;
      after += Math.min(small.length,bytes.length);
      const preview = await img.clone().resize(900,900,{fit:'contain',background:'#fffaf7'})
        .flatten({background:'#fffaf7'}).jpeg({quality:83,mozjpeg:true}).toBuffer();
      photo.preview = save(id+'-share.jpg',preview);
    }
    photos.set(src,photo);
  }
  await Promise.all(Array.from({length:4},async()=>{
    while(sources.length) {
      const src=sources.pop();
      try { await convert(src); }
      catch(error) {
        failures++;
        console.warn('Using original image:',error.message);
      }
    }
  }));
  console.log('Optimized photos:',photos.size,'fallbacks:',failures,'cover bytes:',before,'=>',after);
  return {photos, failures};
}
module.exports = {preparePhotos};
