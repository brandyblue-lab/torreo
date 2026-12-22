#!/usr/bin/env python3
"""Turn the Torréo artifact page (rayon/index.html) into the standalone site in site/.
Run again after any change to the app: python3 build_site.py"""
import os, re, shutil, json
from PIL import Image

SRC = '/home/claude/rayon/index.html'
OUT = '/home/claude/site'
VER = '40'

h = open(SRC, encoding='utf-8').read()

def rep(old, new, count=1):
    global h
    n = h.count(old)
    assert n == count, f'{n}x: {old[:70]!r}'
    h = h.replace(old, new)

# ---- test hook out
rep('window.__t=f=>eval(f);\n', '')

# ---- head: PWA, MapLibre, social
rep('<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
    '<meta name="description" content="Torréo : les cafés en grains en vente en ce moment dans les coffee shops et torréfacteurs de Paris, près de chez toi.">\n'
    '<meta name="theme-color" content="#3B2418">\n'
    '<meta name="apple-mobile-web-app-capable" content="yes">\n'
    '<meta name="mobile-web-app-capable" content="yes">\n'
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
    '<meta name="apple-mobile-web-app-title" content="Torréo">\n'
    '<meta property="og:title" content="Torréo">\n'
    '<meta property="og:description" content="Les cafés en grains en rayon dans les coffee shops de Paris.">\n'
    '<meta property="og:image" content="https://torreo.fr/icons/og.png">\n'
    '<meta property="og:url" content="https://torreo.fr/">\n'
    '<link rel="manifest" href="manifest.webmanifest">\n'
    '<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">\n'
    '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n'
    '<link rel="stylesheet" href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css">\n'
    '<script async src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js" onload="window.__glReady&&window.__glReady()"></script>')

# ---- drop the artifact-only description
h=re.sub(r'<meta name="claude:search"[^>]*>\n?','',h)

# ---- data from JSON files instead of the artifact database
rep('LOADING=!!(window.claude&&window.claude.use)', 'LOADING=true')
old_loader = h[h.index('(async()=>{\n if(!LOADING)return;'):h.index('})();', h.index('(async()=>{\n if(!LOADING)return;'))+5]
h = h.replace(old_loader, '''(async()=>{
 const timer=setTimeout(demoMode,12000);
 const docs=o=>Object.entries(o||{}).map(([id,x])=>({id,data:()=>x}));
 try{
  const get=p=>fetch(p,{cache:'no-cache'}).then(r=>{if(!r.ok)throw r.status;return r.json()});
  const [ss,cs,ms]=await Promise.all([get('data/shops.json'),get('data/coffees.json'),get('data/meta.json').catch(()=>({}))]);
  clearTimeout(timer);
  const sd=docs(ss);if(!sd.length)return demoMode();
  applyLive(sd,docs(cs),ms||{});LOADING=false;renderStatic();render();loadShopLive().then(authReturn);
 }catch(e){clearTimeout(timer);demoMode()}
})();''')

# ---- address search: national address base (BAN / Géoplateforme)
rep('function locRes(q){', '''let BAN={q:'',r:[]},BANP=0,BANT=0;
function banQ(q){
 clearTimeout(BANT);q=String(q||'').slice(0,80);
 if(q.trim().length<3){BANP=0;return}
 BANP=1;
 BANT=setTimeout(async()=>{
  const h=here(),qq=q;
  const qs='q='+encodeURIComponent(qq)+'&limit=10&autocomplete=1&lat='+h[0].toFixed(4)+'&lon='+h[1].toFixed(4);
  let j=null;
  for(const u of ['https://data.geopf.fr/geocodage/search?index=address&','https://api-adresse.data.gouv.fr/search/?']){
   try{const r=await fetch(u+qs);if(r.ok){j=await r.json();break}}catch(e){}
  }
  BANP=0;
  const out=((j&&j.features)||[]).filter(f=>/^(75|92|93|94|69)\\d{3}$/.test(f.properties&&f.properties.postcode||'')&&f.geometry).slice(0,6).map(f=>{const p=f.properties,ar=/^75/.test(p.postcode)?+p.postcode.slice(3):0;
   return {k:'B',n:String(p.name||p.label),sub:(ar?ar+(ar===1?'er':'e')+' '+t('arrondissement','arrondissement'):String(p.city||'Paris'))+(p.type==='housenumber'?' · '+t('adresse exacte','exact address'):''),lat:f.geometry.coordinates[1],lng:f.geometry.coordinates[0],s:nrm(String(p.name||''))}});
  BAN={q,r:out};
  const el=$('#locq');if(el&&el.value.slice(0,80)===q){const r2=$('#locres');if(r2)r2.innerHTML=locRes(q)}
 },200);
}
function locRes(q){''')
rep(" if(!LRES.length)return `<div class=\"lnone\">${STREETS_ST===1?",
    " if(BAN.q===q&&BAN.r.length){const b=BAN.r.filter(x=>!LRES.some(p=>Math.abs(p.lat-x.lat)<2e-4&&Math.abs(p.lng-x.lng)<2e-4)).map(x=>Object.assign({},x,{label:x.n}));LRES=(num||!LRES.length||LRES[0].k==='R'?b.concat(LRES):LRES.concat(b)).slice(0,8)}\n"
    " if(!LRES.length)return `<div class=\"lnone\">${STREETS_ST===1||BANP?")
rep("p.k==='R'||p.k==='Q'||p.k==='P'?ic(I.pin,16)", "p.k==='R'||p.k==='Q'||p.k==='P'||p.k==='B'?ic(I.pin,16)")
rep("const sub=p.k==='H'?p.sub:", "const sub=p.k==='H'||p.k==='B'?p.sub:")
rep("(STREETS_ST===2||!window.claude?'':", "(STREETS_ST===2||!window.claude?'':")  # unchanged, sanity
rep("if(el.id==='locq'){const r=$('#locres');if(r)r.innerHTML=locRes(el.value)}",
    "if(el.id==='locq'){const r=$('#locres');if(r)r.innerHTML=locRes(el.value);banQ(el.value)}")
rep("t('Rues, stations et quartiers : © contributeurs OpenStreetMap.','Streets, stations and areas: © OpenStreetMap contributors.')",
    "t('Adresses : Base Adresse Nationale. Stations et quartiers : © contributeurs OpenStreetMap.','Addresses: Base Adresse Nationale. Stations and areas: © OpenStreetMap contributors.')")

rep("${curCity()!=='paris'?`<div class=\"mnt\">${t('Fond de carte de cette ville : sur torreo.fr','Street map for this city: on torreo.fr')}</div>`:''}", "")
# ---- vector map (MapLibre + OpenFreeMap, Torréo style); the raster map stays as fallback
rep('function mountMap(){\n const el=$(\'#map\');if(!el)return;\n if(MAP)MAP.destroy();',
    'function mountRaster(){\n const el=$(\'#map\');if(!el)return;\n if(MAP)MAP.destroy();')
rep("MAP={destroy(){ro.disconnect();", "MAP={gl:false,destroy(){ro.disconnect();")
rep('/* ---------- views ---------- */', r'''let GLM=null,GLEL=null,GLMK=[],GLME=null,GLSTY='',GLBAD=false;
function glOK(){
 if(GLBAD||!window.maplibregl)return false;
 try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}
}
const isDark=()=>{const d=document.documentElement.dataset.theme;return d?d==='dark':matchMedia('(prefers-color-scheme: dark)').matches};
function circ(c,km){const pts=[];for(let i=0;i<=72;i++){const a=i/72*2*Math.PI;pts.push([c[1]+km/111.32*Math.sin(a)/Math.cos(c[0]*Math.PI/180),c[0]+km/110.57*Math.cos(a)])}return {type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[pts]}}}
function glRad(){
 if(!GLM||!GLM.isStyleLoaded())return;
 const d=circ(here(),S.f.radius),src=GLM.getSource('rad');
 if(src){src.setData(d);return}
 GLM.addSource('rad',{type:'geojson',data:d});
 GLM.addLayer({id:'rad-f',type:'fill',source:'rad',paint:{'fill-color':isDark()?'#D9A877':'#6B3F24','fill-opacity':.05}});
 GLM.addLayer({id:'rad-l',type:'line',source:'rad',paint:{'line-color':isDark()?'#D9A877':'#3B2418','line-opacity':.5,'line-width':1.5,'line-dasharray':[3,2]}});
}
const glB=()=>{const b=CITIES[curCity()].bb;return [[b[1]-.2,b[0]-.08],[b[3]+.2,b[2]+.08]]};
function mountMap(){if(glOK()&&mountMapGL())return;mountRaster()}
window.__glReady=()=>{if($('#map')&&!(MAP&&MAP.gl))mountMap()};
function mountMapGL(){
 const el=$('#map');if(!el)return false;
 if(MAP&&!MAP.gl)MAP.destroy();
 const sty='map/torreo-'+(isDark()?'dark':'light')+'.json?v=VER',h=here(),c0=S.mc||h,recenter=!S.mc;
 el.innerHTML='';el.style.cursor='auto';
 if(!GLM){
  GLEL=document.createElement('div');GLEL.className='glw';el.appendChild(GLEL);
  try{
   GLM=new maplibregl.Map({container:GLEL,style:sty,center:[c0[1],c0[0]],zoom:S.mz||14.6,minZoom:11,maxZoom:18.5,
    maxBounds:glB(),attributionControl:false,dragRotate:false,pitchWithRotate:false,touchPitch:false,cooperativeGestures:false});
  }catch(e){GLBAD=true;GLM=null;GLEL.remove();GLEL=null;return false}
  GLSTY=sty;
  GLM.touchZoomRotate.disableRotation();GLM.keyboard.disableRotation();
  GLM.addControl(new maplibregl.AttributionControl({compact:true}),'bottom-right');
  GLM.on('style.load',glRad);
  GLM.on('error',e=>{if(e&&e.error&&/webgl|context/i.test(String(e.error.message||''))){GLBAD=true}});
  GLM.on('moveend',()=>{const c=GLM.getCenter();S.mc=[c.lat,c.lng];S.mz=Math.round(GLM.getZoom()*100)/100});
  const zc=()=>{const z=GLM.getZoom();GLEL.classList.toggle('zl',z>=14.6);GLEL.classList.toggle('zl2',z>=15.6)};
  GLM.on('zoom',zc);zc();
  GLM.on('click',e=>{if(!S.pick)return;const c=GLM.getCenter();S.mc=[c.lat,c.lng];S.locSet=true;S.loc={n:t('Repère sur la carte','Pin on the map'),lat:e.lngLat.lat,lng:e.lngLat.lng};S.pick=false;render();toast(t('Repère placé','Pin dropped'))});
 }else{
  el.appendChild(GLEL);
  if(recenter){GLM.setMaxBounds(null);GLM.jumpTo({center:[h[1],h[0]],zoom:S.mz||Math.max(GLM.getZoom(),14.6)})}
  GLM.setMaxBounds(glB());GLM.resize();
  if(sty!==GLSTY){GLSTY=sty;GLM.setStyle(sty)}
  if(recenter){const c=GLM.getCenter();S.mc=[c.lat,c.lng];S.mz=Math.round(GLM.getZoom()*100)/100}
 }
 GLM.getCanvas().style.cursor=S.pick?'crosshair':'';
 GLMK.forEach(m=>m.remove());GLMK=[];
 SHOPS.forEach(s0=>{
  const s=shop(s0.id);if(!isFinite(s.lat)||!isFinite(s.lng))return;
  const n=all().filter(c=>c.s===s.id&&match(c,Object.assign({},S.f,{radius:99}),'')).length,f=fr(s.h);
  const b=document.createElement('button');b.className='mk gm '+(n&&f.c!=='f-old'?f.c:'z')+(hasD(s.id)?'':' nd');b.dataset.a='rshop';b.dataset.id=s.id;
  b.setAttribute('aria-label',s.name+', '+km(s.dist)+', '+(hasD(s.id)?pl(n,'café','coffee'):NOD()));
  b.innerHTML=`<b>${n&&f.c!=='f-old'?n:''}</b><span>${esc(s.name)}</span>`;
  const m=new maplibregl.Marker({element:b,anchor:'top-left'}).setLngLat([s.lng,s.lat]).addTo(GLM);
  m.getElement().style.zIndex=n&&f.c!=='f-old'?2:1;GLMK.push(m);
 });
 if(!GLME){
  const d=document.createElement('div');d.className='me gm';d.setAttribute('role','img');d.setAttribute('aria-label',t('Ton repère','Your pin'));
  GLME=new maplibregl.Marker({element:d,anchor:'top-left',draggable:true});
  GLME.on('dragstart',()=>d.classList.add('drag'));
  GLME.on('dragend',()=>{d.classList.remove('drag');const p=GLME.getLngLat(),c=GLM.getCenter();S.mc=[c.lat,c.lng];S.locSet=true;S.loc={n:t('Repère sur la carte','Pin on the map'),lat:p.lat,lng:p.lng};S.pick=false;render();toast(t('Repère déplacé','Pin moved'))});
 }
 GLME.setLngLat([h[1],h[0]]).addTo(GLM);GLME.getElement().style.zIndex=3;
 glRad();
 MAP={gl:true,destroy(){MAP=null},zoom(d){GLM.easeTo({zoom:GLM.getZoom()+d,duration:250})},center(){const h=here();GLM.easeTo({center:[h[1],h[0]],zoom:Math.max(15,GLM.getZoom())})}};
 return true;
}

/* ---------- views ---------- */'''.replace('VER', VER))

# CSS for the vector map
rep('.mrad{', '.glw{position:absolute;inset:0}.glw .maplibregl-ctrl-attrib{font-size:10.5px}.mk.gm,.me.gm{position:absolute}.maplibregl-marker.mk{will-change:transform}\n.mrad{')

# ---- register the service worker (offline + home-screen app)
rep('H?.ready?H.ready(start):start(H?.data);',
    "H?.ready?H.ready(start):start(H?.data);\nif('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));")

assert 'claude.use(\'db\')' not in h.replace("window.claude&&await window.claude.use('db')", '')
os.makedirs(OUT, exist_ok=True)
open(f'{OUT}/index.html', 'w', encoding='utf-8').write(h)

# ---- static assets
if os.path.exists(f'{OUT}/tiles'): shutil.rmtree(f'{OUT}/tiles')
shutil.copytree('/home/claude/rayon/dist/tiles', f'{OUT}/tiles')
os.makedirs(f'{OUT}/map', exist_ok=True)
for n in ('torreo-light.json', 'torreo-dark.json'):
    shutil.copy(f'/home/claude/torreo-map/{n}', f'{OUT}/map/{n}')

os.makedirs(f'{OUT}/icons', exist_ok=True)
ico = Image.open('/home/claude/Torreo-icone.png').convert('RGB')
for s, n in ((180, 'apple-touch-icon.png'), (192, 'icon-192.png'), (512, 'icon-512.png')):
    ico.resize((s, s), Image.LANCZOS).save(f'{OUT}/icons/{n}')
# maskable: logo shrunk into the safe zone on the brand green
bg = ico.getpixel((4, 4))
m = Image.new('RGB', (512, 512), bg); m.paste(ico.resize((410, 410), Image.LANCZOS), (51, 51)); m.save(f'{OUT}/icons/maskable-512.png')
og = Image.new('RGB', (1200, 630), bg); og.paste(ico.resize((420, 420), Image.LANCZOS), (390, 105)); og.save(f'{OUT}/icons/og.png')

json.dump({
    'name': 'Torréo', 'short_name': 'Torréo', 'lang': 'fr',
    'description': 'Les cafés en grains en vente en ce moment dans les coffee shops de Paris.',
    'start_url': './', 'scope': './', 'display': 'standalone',
    'background_color': '#3B2418', 'theme_color': '#3B2418',
    'icons': [
        {'src': 'icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
        {'src': 'icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
        {'src': 'icons/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}],
}, open(f'{OUT}/manifest.webmanifest', 'w'), ensure_ascii=False, indent=1)

open(f'{OUT}/sw.js', 'w').write('''// Torréo service worker: fresh page and data when online, cached copy when offline.
const V='torreo-%s';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icons/icon-192.png'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const fresh=u.pathname.endsWith('/')||/\\.(html|json|webmanifest)$/.test(u.pathname);
 if(fresh){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(k=>k.put(e.request,c));return r}).catch(()=>caches.match(e.request)));return}
 e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(k=>k.put(e.request,c))}return r})));
});
''' % VER)

open(f'{OUT}/CNAME', 'w').write('torreo.fr\n')
open(f'{OUT}/.nojekyll', 'w').write('')
open(f'{OUT}/404.html', 'w', encoding='utf-8').write('<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/"><title>Torréo</title>')
open(f'{OUT}/robots.txt', 'w').write('User-agent: *\nAllow: /\n')
print('ok', len(h))
