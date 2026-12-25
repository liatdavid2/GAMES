/* Versioned public files only. Never touch localStorage or IndexedDB. */
const SCOPE=self.registration.scope,CACHE='kids-space-static-v37:'+SCOPE;
const ASSETS=["./motion.js?v=37","./finger.js?v=35",'./assets/robot-accessories/cap.webp','./assets/robot-accessories/crown.webp','./assets/robot-accessories/wizard-hat.webp','./assets/robot-accessories/goggles.webp','./assets/robot-accessories/visor.webp','./assets/robot-accessories/cat-ears.webp','./assets/robot-accessories/helmet.webp','./assets/robot-accessories/pirate-hat.webp','./assets/robot-accessories/blue-wings.webp','./assets/robot-accessories/pink-wings.webp','./assets/robot-accessories/gold-wings.webp','./assets/robot-accessories/bat-wings.webp','./assets/robot-accessories/jetpack.webp','./assets/robot-accessories/wing-engines.webp','./assets/robot-accessories/thrusters.webp','./assets/robot-accessories/propeller.webp','./assets/robot-accessories/magnet.webp','./assets/robot-accessories/flashlight.webp','./assets/robot-accessories/claw.webp','./assets/robot-accessories/drill.webp','./assets/robot-accessories/scoop.webp','./assets/robot-accessories/hook.webp','./assets/robot-accessories/saw.webp','./assets/robot-accessories/gripper.webp','./assets/robot-accessories/antenna.webp','./assets/robot-accessories/dish.webp','./assets/robot-accessories/camera.webp','./assets/robot-accessories/amber-beacon.webp','./assets/robot-accessories/blue-beacon.webp','./assets/robot-accessories/solar-panel.webp','./assets/robot-accessories/flag.webp','./assets/robot-accessories/star-wand.webp','./assets/robot-accessories/backpack.webp','./assets/robot-accessories/air-tanks.webp','./assets/robot-accessories/shield.webp','./assets/robot-accessories/heart.webp','./assets/robot-accessories/star.webp','./assets/robot-accessories/lightning.webp','./assets/robot-accessories/rainbow.webp','./assets/robot-accessories/planet.webp','./assets/robot-accessories/flame.webp','./robot.js?v=33','./assets/robot-lab.webp','./assets/worlds/ar.webp','./assets/worlds/art.webp','./assets/worlds/diy.webp','./assets/worlds/building.webp','./assets/worlds/science.webp','./assets/worlds/adventure.webp','./','./index.html','./index.html?v=24','./style.css?v=37','./app.js?v=37','./gallery-store.js?v=24','./games.js?v=37','./creative-worlds.js?v=36','./adventure-games.js?v=37','./learning.js?v=24','./version.json','./licenses.html','./licenses/Apache-2.0.txt','./THIRD_PARTY_NOTICES.txt','./refresh.html?v=24','./manifest.webmanifest','./assets/icon.png','./assets/icon512.png','./ar_world/assets/worlds/neon-galaxy.svg','./ar_world/assets/worlds/heroes.webp','./ar_world/assets/worlds/forest.webp','./ar_world/assets/worlds/animals.webp','./ar_world/assets/worlds/ocean.webp','./ar_world/assets/worlds/space.webp','./ar_world/assets/worlds/pop.webp','./draw_world/index.html','./draw_world/draw.css?v=24','./draw_world/templates.js?v=24','./draw_world/draw.js?v=24','./ar_world/kids-space-bridge.js?v=24','./ar_world/kids-space-controls.css?v=24'];
const url=a=>new URL(a,SCOPE).href, cachedUrls=new Set(ASSETS.map(url));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(a=>new Request(url(a),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('kids-space-static-')&&k.endsWith(':'+SCOPE)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||new URL(req.url).origin!==location.origin||!req.url.startsWith(SCOPE))return;
 const isStatic=cachedUrls.has(req.url);
 const fresh=req.mode==='navigate'||isStatic||/\.(?:js|css|json|html)$/.test(new URL(req.url).pathname);
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const r=await fetch(req,fresh?{cache:'no-store'}:{});
   if(r.ok&&isStatic){try{await cache.put(req,r.clone())}catch{}}
   return r;
  }catch{
   const hit=await cache.match(req);if(hit)return hit;
   const path=new URL(req.url).pathname,root=new URL(SCOPE).pathname;
   if(req.mode==='navigate'&&(path===root||path===root+'index.html'))return (await cache.match(url('./index.html')))||Response.error();
   return Response.error();
  }
 })());
});
