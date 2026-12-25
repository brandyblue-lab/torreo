#!/usr/bin/env python3
"""Build the site (repo root) from src/app.html.
Run after any change to the app, once VER is raised: python3 src/build_site.py
tiles/, map/ and icons/ are kept as they are in the repo."""
import os, re, json

OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = f'{OUT}/src/app.html'
VER='104'

h = open(SRC, encoding='utf-8').read()
for mark, name in (('/*@ART*/', 'art.js'), ('/*@PLUS*/', 'plus.js'), ('/*@PLUSCSS*/', 'plus.css'), ('/*@UX*/', 'ux.js'), ('/*@GOUTS*/', 'gouts.js'), ('/*@COMPTE*/', 'compte.js'), ('/*@UXCSS*/', 'ux.css'), ('/*@CONTRIB*/', 'contrib.js'), ('/*@CONTRIBCSS*/', 'contrib.css')):
    h = h.replace(mark, open(f'{OUT}/src/{name}', encoding='utf-8').read())
h = h.replace('/*@HTILES*/', ' '.join(sorted(f"{x}/{y.split('.')[0]}" for x in os.listdir(f'{OUT}/tiles/12') for y in os.listdir(f'{OUT}/tiles/12/{x}'))))

def rep(old, new, count=1):
    global h
    n = h.count(old)
    assert n == count, f'{n}x: {old[:70]!r}'
    h = h.replace(old, new)

# ---- head: PWA, MapLibre, social
rep('<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
    '<meta name="description" content="Torréo : tout le café de spécialité en France sur une carte. Coffee shops où déguster, brûleries, boutiques, cafés en grains en vente, balades et recettes.">\n'
    '<meta name="theme-color" content="#3B2418">\n'
    '<meta name="apple-mobile-web-app-capable" content="yes">\n'
    '<meta name="mobile-web-app-capable" content="yes">\n'
    '<meta name="apple-mobile-web-app-title" content="Torréo">\n'
    '<meta property="og:title" content="Torréo : coffee shops, brûleries et cafés de spécialité en France">\n'
    '<meta property="og:type" content="website">\n<meta property="og:locale" content="fr_FR">\n<meta property="og:site_name" content="Torréo">\n'
    '<meta name="twitter:card" content="summary_large_image">\n<link rel="canonical" href="https://torreo.fr/">\n'
    '<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"Torréo","url":"https://torreo.fr/","inLanguage":["fr","en"],"description":"Coffee shops, brûleries, boutiques et cafés en grains de spécialité en France."}</script>\n'
    '<meta property="og:description" content="Où boire, acheter et préparer du café de spécialité, partout en France.">\n'
    '<meta property="og:image" content="https://torreo.fr/icons/og.png?v=france">\n'
    '<meta property="og:url" content="https://torreo.fr/">\n'
    '<link rel="manifest" href="manifest.webmanifest">\n'
    '<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png?v=france">\n'
    '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png?v=france">\n'
    '<link rel="preload" href="vendor/inter-latin.woff2" as="font" type="font/woff2" crossorigin>\n'
    '<link rel="preload" href="vendor/unbounded-latin.woff2" as="font" type="font/woff2" crossorigin>\n'
    '<link rel="stylesheet" href="vendor/maplibre-gl-4.7.1.css">\n'
    '<script async src="vendor/maplibre-gl-4.7.1.js" onload="window.__glReady&&window.__glReady()"></script>')

rep('<title>Torréo</title>','<title>Torréo : coffee shops, brûleries et cafés de spécialité en France</title>')

# ---- drop the artifact-only description
h=re.sub(r'<meta name="claude:search"[^>]*>\n?','',h)

# ---- data from JSON files instead of the artifact database
rep('LOADING=!!(window.claude&&window.claude.use)', 'LOADING=true')
old_loader = h[h.index('(async()=>{\n if(!LOADING)return;'):h.index('})();', h.index('(async()=>{\n if(!LOADING)return;'))+5]
h = h.replace(old_loader, '''(async()=>{
 const fail=()=>{if(document.getElementById('nonet'))return;const d=document.createElement('div');d.id='nonet';d.setAttribute('role','alert');d.style.cssText='position:fixed;left:16px;right:16px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:9999;max-width:420px;margin:auto;background:var(--sf);color:var(--ink);border:1px solid var(--ln);border-radius:18px;padding:16px;display:grid;gap:12px;box-shadow:0 12px 32px -12px rgb(40 20 8/.5)';d.innerHTML='<b>'+t('La connexion semble trop faible pour charger les adresses.','The connection seems too weak to load the places.')+'</b><button class="btn pri" type="button">'+t('Réessayer','Try again')+'</button>';d.querySelector('button').onclick=()=>location.reload();document.body.appendChild(d)};
 const timer=setTimeout(fail,20000);
 const docs=o=>Object.entries(o||{}).map(([id,x])=>({id,data:()=>x}));
 try{
  const get=p=>fetch(p,{cache:'no-cache'}).then(r=>{if(!r.ok)throw r.status;return r.json()});
  const upd=Promise.race([getUpdates(),new Promise(r=>setTimeout(()=>r([]),3000))]);
  const [ss,cs,ms]=await Promise.all([get('data/shops.json'),get('data/coffees.json'),get('data/meta.json').catch(()=>({}))]);
  clearTimeout(timer);const nn=document.getElementById('nonet');if(nn)nn.remove();
  withUpdates(ss,cs,await upd);
  const sd=docs(ss);if(!sd.length)return fail();
  applyLive(sd,docs(cs),ms||{});LOADING=false;renderStatic();render();loadShopLive().then(authReturn);
 }catch(e){clearTimeout(timer);if(LIVE)throw e;fail()}
})();''')

# ---- address search: national address base (BAN / Géoplateforme)
rep('function locRes(q){', '''let BAN={q:'',r:[]},BANP=0,BANT=0;
function banQ(q){
 clearTimeout(BANT);q=String(q||'').slice(0,80);
 if(q.trim().length<3){BANP=0;return}
 BANP=1;
 BANT=setTimeout(async()=>{
  const h=here(),qq=q;
  const qs='q='+encodeURIComponent(qq)+'&limit=10&autocomplete=1&lat='+h[0].toFixed(2)+'&lon='+h[1].toFixed(2);
  let j=null;
  for(const u of ['https://data.geopf.fr/geocodage/search?index=address&','https://api-adresse.data.gouv.fr/search/?']){
   try{const r=await fetch(u+qs);if(r.ok){j=await r.json();break}}catch(e){}
  }
  BANP=0;
  const out=((j&&j.features)||[]).filter(f=>f.properties&&f.geometry).slice(0,6).map(f=>{const p=f.properties,ar=/^75/.test(p.postcode)?+p.postcode.slice(3):0;
   return {k:'B',n:String(p.name||p.label),sub:(ar?ar+(ar===1?'er':'e')+' '+t('arrondissement','arrondissement'):String(p.city||''))+(p.type==='housenumber'?' · '+t('adresse exacte','exact address'):''),lat:f.geometry.coordinates[1],lng:f.geometry.coordinates[0],s:nrm(String(p.name||''))}});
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
 const d=S.ml==='beans'&&!WK().length?circ(here(),S.f.radius):{type:'FeatureCollection',features:[]},src=GLM.getSource('rad');
 if(src){src.setData(d);return}
 GLM.addSource('rad',{type:'geojson',data:d});
 GLM.addLayer({id:'rad-f',type:'fill',source:'rad',paint:{'fill-color':isDark()?'#D9A877':'#6B3F24','fill-opacity':.05}});
 GLM.addLayer({id:'rad-l',type:'line',source:'rad',paint:{'line-color':isDark()?'#D9A877':'#3B2418','line-opacity':.5,'line-width':1.5,'line-dasharray':[3,2]}});
}
/* limites larges : la vue doit pouvoir glisser même quand toute la France tient à l'écran, et atteindre l'outre-mer */
const glB=()=>[[-179.9,-58],[179.9,72]];
/* toute la France dans la partie visible : sous les filtres, au-dessus du volet, à gauche des boutons */
function glFr(ms){const g=mvGeo();GLM.fitBounds([[-5.1,41.35],[9.6,51.1]],{padding:g?{top:Math.min(128,g.H*.37),bottom:g.pk+14,left:20,right:g.H<480?20:62}:{top:120,bottom:30,left:30,right:80},duration:ms})}
function glWalk(){
 if(!GLM||!GLM.isStyleLoaded())return;
 const w=WK(),h=here(),d={type:'Feature',properties:{},geometry:{type:'LineString',coordinates:w.length?[[h[1],h[0]]].concat(w.map(i=>{const s=shopRaw(i);return s?[s.lng,s.lat]:null}).filter(Boolean)):[]}},src=GLM.getSource('walk');
 if(src){src.setData(d);return}
 GLM.addSource('walk',{type:'geojson',data:d});
 GLM.addLayer({id:'walk-l',type:'line',source:'walk',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':isDark()?'#F1D9A8':'#6B3F24','line-width':3.5,'line-dasharray':[.1,1.9]}});
}
/* marqueurs : seulement ceux de la zone affichée ; de loin, un point par ville */
let GLK=new Map();
function glMarks(){
 if(!GLM)return;
 const z=GLM.getZoom(),b=GLM.getBounds(),px=(b.getEast()-b.getWest())*.15,py=(b.getNorth()-b.getSouth())*.15,want=new Map(),P=mapPl();
 if(z<9.3&&!WK().length){
  /* regroupement en pixels : les grandes villes d'abord, puis tout ce qui tombe trop près rejoint le groupe */
  const g={},r0=z<6?40:46,wp=(la,lo)=>wpx(la,lo,z+1),G=[],by={};P.forEach(s=>{const k=s.ck||'z'+s.id;(by[k]=by[k]||{k,c:s.ck,p:[]}).p.push(s)});
  Object.values(by).sort((a,b)=>b.p.length-a.p.length||(a.k<b.k?-1:1)).forEach(o=>{const c=o.c?CITIES[o.c].c:[o.p[0].lat,o.p[0].lng],q=wp(c[0],c[1]),h=G.find(x=>Math.hypot(x.q[0]-q[0],x.q[1]-q[1])<r0+(x.o.p.length>40?10:0));if(h){h.o.p=h.o.p.concat(o.p);if(h.o.c!==o.c)h.o.m=1}else{G.push({q,o});g[o.k]=o}});
  Object.values(g).forEach(o=>{const n=o.p.length,c=o.c?CITIES[o.c].c:[o.p[0].lat,o.p[0].lng],nm=o.c?CITIES[o.c].n:n===1?mapN(o.p[0]):'';want.set('c'+o.k+n+(z<6?'p':''),{ll:c,z:n,mk(){const e=document.createElement('button'),d=Math.round(z<6?Math.min(42,18+Math.sqrt(n)*2.6):Math.min(56,20+Math.sqrt(n)*4.4));e.className='cty'+(n<9||!o.c?' sm':'');e.innerHTML=`<b style="width:${d}px;height:${d}px;font-size:${d<28?10.5:d<40||n>999?11.5:13}px">${n}</b>${nm?`<span>${esc(nm)}</span>`:''}`;e.setAttribute('aria-label',(nm||'')+' '+pl(n,'adresse','place'));e.style.marginTop=nm&&n>=9?'8px':'0';e.onclick=ev=>{ev.stopPropagation();const la=o.p.map(s=>s.lat),lo=o.p.map(s=>s.lng);if(o.c&&!o.m)GLM.flyTo({center:[c[1],c[0]],zoom:CITIES[o.c].z-1.2,duration:900});else if(n===1)GLM.flyTo({center:[c[1],c[0]],zoom:14,duration:900});else GLM.fitBounds([[Math.min(...lo),Math.min(...la)],[Math.max(...lo),Math.max(...la)]],{padding:90,maxZoom:13,duration:800})};return e},an:'center'})});
 }else{
  const Q=P.filter(s=>s.lng>b.getWest()-px&&s.lng<b.getEast()+px&&s.lat>b.getSouth()-py&&s.lat<b.getNorth()+py);
  Q.forEach(s=>want.set('s'+s.id+GLSIG,{ll:[s.lat,s.lng],mk:()=>mkEl(s,true),an:'top-left'}));
 }
 GLK.forEach((m,k)=>{if(!want.has(k)){m.remove();GLK.delete(k)}});
 want.forEach((o,k)=>{if(GLK.has(k))return;const e=o.mk(),zi=e.style.zIndex,m=new maplibregl.Marker({element:e,anchor:o.an}).setLngLat([o.ll[1],o.ll[0]]).addTo(GLM);if(zi)m.getElement().style.zIndex=zi;else if(o.z)m.getElement().style.zIndex=o.z;GLK.set(k,m)});
 glLab();glCty();
}
/* noms de villes : les plus fournies d'abord, seulement s'ils ne recouvrent ni un autre nom ni une pastille */
function glCty(){
 const A=[],T=[],hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];LCX.font='600 11.5px Inter,sans-serif';
 GLK.forEach(m=>{const e=m.getElement();if(!e.classList.contains('cty'))return;const q=GLM.project(m.getLngLat()),b=e.firstElementChild,s=e.querySelector('span'),r=parseFloat(b.style.width)/2;A.push({e,s,n:+b.textContent,x:q.x,y:q.y,r,w:s?LCX.measureText(s.textContent).width/2+7:0})});
 A.sort((a,b)=>b.n-a.n).forEach(o=>{if(!o.s)return;const q=[o.x-o.w,o.y+o.r,o.x+o.w,o.y+o.r+19],ok=!T.some(z=>hit(q,z))&&!A.some(z=>z!==o&&hit(q,[z.x-z.r,z.y-z.r,z.x+z.r,z.y+z.r]));o.e.classList.toggle('nl',!ok);if(ok&&!(o.e.classList.contains('sm')&&GLM.getZoom()<6.4))T.push(q)});
}
function glLab(){
 if(!GLM||GLM.getZoom()<14.6)return;
 const A=[],h=here();GLK.forEach(m=>{const e=m.getElement();if(e.classList.contains('mk2')){const q=GLM.project(m.getLngLat());A.push({e,x:q.x,y:q.y})}});
 const q=GLM.project([h[1],h[0]]);labels(A,GLEL.clientWidth,GLEL.clientHeight,[q.x,q.y]);
}
let GLSIG='';
/* zoom d'ouverture : assez large pour voir au moins 6 adresses, assez près pour lire les symboles */
function glZ(){const d=places2(S.ml||'all',{}).map(s=>s.dist).sort((a,b)=>a-b)[5]||20,w=Math.min(GLEL&&GLEL.clientWidth||380,520);return Math.max(8,Math.min(13.4,Math.log2(40075*Math.cos(here()[0]*Math.PI/180)*w/(512*2.3*Math.max(.3,d)))))}
function mountMap(){if(glOK()&&mountMapGL())return;mountRaster()}
window.__glReady=()=>{if($('#map')&&!(MAP&&MAP.gl))mountMap();hmSoon()};
function mountMapGL(){
 const el=$('#map');if(!el)return false;
 if(MAP&&!MAP.gl)MAP.destroy();
 const sty='map/torreo-'+(isDark()?'dark':'light')+'.json?v=VER',h=here(),c0=S.mc||h,recenter=!S.mc;
 el.innerHTML='';el.style.cursor='auto';
 if(!GLM){
  GLEL=document.createElement('div');GLEL.className='glw';el.appendChild(GLEL);
  try{
   GLM=new maplibregl.Map({container:GLEL,style:sty,center:[c0[1],c0[0]],zoom:S.mz||glZ(),minZoom:2.6,maxZoom:18.5,
    maxBounds:glB(),attributionControl:false,dragRotate:false,pitchWithRotate:false,touchPitch:false,cooperativeGestures:false});
  }catch(e){GLBAD=true;GLM=null;GLEL.remove();GLEL=null;return false}
  GLSTY=sty;
  GLM.touchZoomRotate.disableRotation();GLM.keyboard.disableRotation();
  GLM.addControl(new maplibregl.AttributionControl({compact:true}),'bottom-right');
  GLM.on('style.load',()=>{glRad();glWalk()});
  GLM.on('error',e=>{if(e&&e.error&&/webgl|context/i.test(String(e.error.message||''))){GLBAD=true}});
  GLM.on('moveend',()=>{const c=GLM.getCenter();S.mc=[c.lat,c.lng];S.mz=Math.round(GLM.getZoom()*100)/100;if(cur().r==='radar'){glMarks();mvSync()}});
  const zc=()=>{const z=GLM.getZoom();GLEL.classList.toggle('zl',z>=14.6);GLEL.classList.toggle('zl2',z>=15.6);GLEL.classList.toggle('zs',z<12.2);GLEL.classList.toggle('zx',z<11);GLEL.classList.toggle('zm',z>=6.4)};
  GLM.on('zoom',zc);zc();
  GLM.on('click',e=>{if(!S.pick)return;const c=GLM.getCenter();S.mc=[c.lat,c.lng];S.locSet=true;S.loc={n:t('Repère sur la carte','Pin on the map'),lat:e.lngLat.lat,lng:e.lngLat.lng};S.pick=false;render();toast(t('Repère placé','Pin dropped'))});
 }else{
  el.appendChild(GLEL);
  if(recenter){GLM.setMaxBounds(null);GLM.jumpTo({center:[h[1],h[0]],zoom:S.mz||glZ()})}
  GLM.setMaxBounds(glB());GLM.resize();
  if(sty!==GLSTY){GLSTY=sty;GLM.setStyle(sty)}
  if(recenter){const c=GLM.getCenter();S.mc=[c.lat,c.lng];S.mz=Math.round(GLM.getZoom()*100)/100}
 }
 GLM.getCanvas().style.cursor=S.pick?'crosshair':'';
 GLSIG='|'+[S.ml,S.lang,WK().join(),S.ml==='beans'?JSON.stringify(S.f):'',C.length].join('|');glMarks();
 if(!GLME){
  const d=document.createElement('div');d.className='me gm';d.setAttribute('role','img');d.setAttribute('aria-label',t('Votre repère','Your pin'));
  GLME=new maplibregl.Marker({element:d,anchor:'top-left',draggable:true});
  GLME.on('dragstart',()=>d.classList.add('drag'));
  GLME.on('dragend',()=>{d.classList.remove('drag');const p=GLME.getLngLat(),c=GLM.getCenter();S.mc=[c.lat,c.lng];S.locSet=true;S.loc={n:t('Repère sur la carte','Pin on the map'),lat:p.lat,lng:p.lng};S.pick=false;render();toast(t('Repère déplacé','Pin moved'))});
 }
 GLME.setLngLat([h[1],h[0]]).addTo(GLM);GLME.getElement().style.zIndex=3;
 glRad();glWalk();
 if(S.fitW&&WK().length){S.fitW=false;const w=WK().map(shopRaw).filter(Boolean),la=w.map(s=>s.lat).concat(h[0]),lo=w.map(s=>s.lng).concat(h[1]);GLM.resize();GLM.fitBounds([[Math.min(...lo),Math.min(...la)],[Math.max(...lo),Math.max(...la)]],{padding:{top:150,bottom:220,left:50,right:70},maxZoom:16,duration:0})}
 /* la barre d'onglets n'a sa place qu'à l'image suivante : on recadre alors sur la vraie hauteur */
 if(S.fitF){S.fitF=false;GLM.resize();glFr(0);requestAnimationFrame(()=>{if(GLM&&cur().r==='radar'){GLM.resize();glFr(0)}})}
 MAP={gl:true,france(){if(S.mup)mvGo('low');glFr(CALM()?0:900)},fly(c,z){GLM.flyTo({center:[c[1],c[0]],zoom:Math.max(z||14,12),duration:900})},destroy(){MAP=null},zoom(d){GLM.easeTo({zoom:GLM.getZoom()+d,duration:250})},center(){const h=here();GLM.easeTo({center:[h[1],h[0]],zoom:Math.max(14.2,GLM.getZoom())})}};
 glLab();mvSync();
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

# ---- manifest, service worker, hosting files
json.dump({
    'name': 'Torréo', 'short_name': 'Torréo', 'lang': 'fr',
    'description': 'Où boire, acheter et préparer du café de spécialité, partout en France.',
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
open(f'{OUT}/robots.txt', 'w').write('User-agent: *\nAllow: /\nSitemap: https://torreo.fr/sitemap.xml\n')
open(f'{OUT}/sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://torreo.fr/</loc><changefreq>daily</changefreq></url></urlset>\n')
print('ok', len(h))
