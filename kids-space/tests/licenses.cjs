const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
assert(read('index.html').includes('href="licenses.html"'));
assert(read('worlds/ar/index.html').includes('href="../licenses.html"'));
const page=read('licenses.html'), notices=read('THIRD_PARTY_NOTICES.txt');
for(const x of ['Face Landmarker','Pose Landmarker Lite','Hand Landmarker','Hair Segmenter','0.10.21'])assert(page.includes(x)&&notices.includes(x));
assert(read('licenses/Apache-2.0.txt').includes('END OF TERMS AND CONDITIONS'));
assert(page.includes('href="licenses/Apache-2.0.txt"')&&page.includes('href="THIRD_PARTY_NOTICES.txt"'));
assert(!fs.existsSync(path.join(root,'worlds/ar/ar-hunt/assets/demo.mp4')));
assert(!/"(mickey|minnie|stitch|rumi)"/.test(read('worlds/ar/makeup/core/app.js')));
const inv=read('ASSET_INVENTORY.csv').trim().split(/\r?\n/).slice(1);
const imagePaths=fs.readdirSync(root,{recursive:true}).filter(f=>/\.(png|webp|svg|jpg|jpeg|gif)$/i.test(f));
assert.equal(inv.length,imagePaths.length);
for(const row of inv){const [f,hash]=row.split(',');assert(imagePaths.includes(f));assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex'),hash)}
console.log('PASS: license links, complete license text, model notices, artwork inventory and removal of unused demo video.');
