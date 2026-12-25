/* ================= v2 : l'appli tout-en-un du café de spécialité =================
   Types de lieux, carte de France, accueil par intention, villes, balades, guides, carnet. */
Object.assign(I,{
 cup:'<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h1.500a2.500 2.500 0 0 1 0 5H16M8.500 3v2.500M12.500 3v2.500"/>',
 flame:'<path d="M12 3c.6 3.600 5.500 5.600 5.500 10.500a5.500 5.500 0 0 1-11 0c0-2.200 1-3.700 2.200-4.800.2 1.700.8 2.500 1.700 3C10.200 8.700 10.600 5.300 12 3z"/>',
 bag:'<path d="M6 8.500h12l1 11.500H5z"/><path d="M9 8.500V7a3 3 0 0 1 6 0v1.500"/>',
 bean:'<g transform="rotate(32 12 12)"><ellipse cx="12" cy="12" rx="6" ry="8.500"/><path d="M12 3.500c-3 4.200 3 12.800 0 17"/></g>',
 book:'<path d="M5 4.500h10.500a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10.500"/>',
 star:'<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',
 phone:'<path d="M6 3.500h3l1.500 4.500-2 1.500a12 12 0 0 0 6 6l1.500-2 4.500 1.500v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4 5.700 2 2 0 0 1 6 3.500z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.500V5M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M18.700 5.300L17 7M7 17l-1.700 1.700"/>',
 wifi:'<path d="M3 9.500a13 13 0 0 1 18 0M6.200 13a8.500 8.500 0 0 1 11.600 0M9.300 16.300a4 4 0 0 1 5.400 0"/><path d="M12 19.500v.1"/>',
 acc:'<circle cx="11" cy="4.500" r="1.700"/><path d="M11 8v6h5l2.500 5M11 10.500h4.500M8.500 11.500a5 5 0 1 0 6.300 6.500"/>',
 leaf:'<path d="M5 19c0-9 5-14 15-14 0 10-5 15-13 14M5 21c1-5 4-8 9-10"/>',
 takeaway:'<path d="M7 8h10l-1.200 12.500H8.200zM6 8h12M8 8l.7-3.500h6.600L16 8M7.600 13h8.800"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11M4.500 6v.1M4.500 12v.1M4.500 18v.1"/>',
 walk:'<circle cx="13" cy="4.500" r="1.700"/><path d="M12.500 8.500L9 11v3M12.500 8.500l-1 6 3.500 2.500 1 4M11.500 14.500L10 18l-2.500 3M12.500 8.500l2.500 3 3 1"/>',
 timer:'<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 1.500M9.500 3h5"/>'
});
Object.assign(TYP,{});

/* ---------- types de lieux ---------- */
const TYN={cafe:['Coffee shop','Coffee shop'],both:['Coffee shop & brûlerie','Coffee shop & roastery'],roast:['Brûlerie','Roastery'],store:['Boutique de café','Coffee store']};
const TYI={cafe:'cup',both:'cup',roast:'flame',store:'bag',bean:'bean'};
const tyOf=s=>s.k==='both'?'both':s.k==='roaster'?'roast':s.k==='shop'?'store':'cafe';
const tyTag=s=>{const y=tyOf(s);return `<span class="ty t-${y}"><i>${ic(I[TYI[y]],13,2.2)}</i>${L(TYN[y])}</span>${speTag(s)}`};
/* adresse hors de la sélection café de spécialité (champ spe:'maybe') : mention « Peu d’informations sur Torréo » */
const speTag=s=>s.spe?`<span class="mayb">${t('Peu d’informations sur Torréo','Little info on Torréo')}</span>`:'';
/* k : filtres de la carte et de l'accueil */
const LENS={
 all:{n:['Tout','All'],f:()=>true},
 drink:{n:['Boire un café','Drink a coffee'],s:['Coffee shops','Coffee shops'],i:'cup',c:'cafe',f:s=>/^(cafe|both)$/.test(tyOf(s))},
 roast:{n:['Brûleries','Roasteries'],s:['Brûleries','Roasteries'],i:'flame',c:'roast',f:s=>/^(roast|both)$/.test(tyOf(s))},
 store:{n:['Boutiques','Coffee stores'],s:['Boutiques','Coffee stores'],i:'bag',c:'store',f:s=>tyOf(s)==='store'},
 beans:{n:['Café en grains','Whole beans'],s:['Grains en rayon','Beans in stock'],i:'bean',c:'bean',f:s=>cnt(s.id)>0}
};
let CNT={k:null,m:null};
function cntMap(){const k=C.length+'|'+CREV+'|'+SHOPS.length+'|'+Object.keys(S.pro.stock).length;if(CNT.k!==k||CNT.c!==C){const m={};C.forEach(c=>{if(inRayon(c))m[c.s]=(m[c.s]||0)+1});CNT={k,m,c:C}}return CNT.m}
const cnt=id=>cntMap()[id]||0;
const sunOpen=s=>!!(s.week&&s.week[6]&&s.week[6].length);
const places2=(l='all',mf=S.mf||{})=>SHOPS.map(s=>shop(s.id)).filter(s=>LENS[l].f(s)&&(!mf.open||s.open)&&(!mf.sun||sunOpen(s))&&(!mf.terr||s.svc.includes('T'))&&(!mf.wifi||s.svc.includes('W'))&&(!mf.spe||!s.spe));
const byDist=(a,b)=>a.dist-b.dist;
function nearN(l){const p=places2(l,{});for(const r of [1,2,5,10,25,60]){const n=p.filter(s=>s.dist<=r).length;if(n>=(r<5?3:1))return [n,r]}return [p.length,0]}

/* ---------- marqueurs (communs aux deux cartes) ---------- */
const WK=()=>S.walk&&S.walk.on?S.walk.ids:[];
function mkEl(s,gm){
 const y=tyOf(s),n=S.ml==='beans'?all().filter(c=>c.s===s.id&&match(c,Object.assign({},S.f,{radius:1e5}),'')).length:0,w=WK().indexOf(s.id);
 const b=document.createElement('button');b.className=`mk2 t-${y}${s.open===false?' cl':''}${gm?' gm':''}${s.spe?' mb':''}${w>=0?' st':''}`;b.dataset.a='rshop';b.dataset.id=s.id;
 b.setAttribute('aria-label',`${s.name}, ${L(TYN[y])}${s.spe?', '+t('peu d’informations sur Torréo','little info on Torréo'):''}, ${km(s.dist)}`);
 b.innerHTML=w>=0?`<i>${w+1}</i><span>${esc(s.name)}</span>`:`<i>${ic(I[TYI[y]],17,2.1)}</i>${y==='both'&&!n?`<u>${ic(I.flame,10,2.6)}</u>`:''}${n?`<em>${n}</em>`:''}<span>${esc(mapN(s))}</span>`;
 b.style.zIndex=w>=0?4:y==='cafe'?1:2;return b;
}
/* noms sur la carte : seulement ceux qui tiennent sans se chevaucher (étapes de balade, spécialité, puis du centre vers les bords) */
const LCX=document.createElement('canvas').getContext('2d');
function labels(A,W,H,me){
 A=A.filter(o=>o.x>-220&&o.x<W+20&&o.y>-20&&o.y<H+20||(o.e.classList.remove('lb'),false));
 LCX.font='600 12px Inter,sans-serif';const T=[],hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 A.forEach(o=>{const k=o.e.classList;o.r=(k.contains('st')?0:k.contains('mb')?2e4:1e4)+Math.hypot(o.x-W/2,o.y-H/2)});
 A.sort((a,b)=>a.r-b.r).forEach(o=>{const s=o.e.querySelector('span'),w=Math.min(190,LCX.measureText(s?s.textContent:'').width+16),q=[o.x+20,o.y-12,o.x+24+w,o.y+12],ok=!T.some(z=>hit(q,z))&&!hit(q,[me[0]-12,me[1]-12,me[0]+12,me[1]+12])&&!A.some(z=>z!==o&&hit(q,[z.x-14,z.y-14,z.x+14,z.y+14]));o.e.classList.toggle('lb',ok);if(ok)T.push(q)});
}
let RBB=null;
const mapPl=()=>{const p=places2(S.ml||'all'),w=WK();return w.length?SHOPS.filter(s=>w.includes(s.id)).map(s=>shop(s.id)):p};

/* ---------- carte de lieu ---------- */
const openS=s=>s.open==null&&!s.hol?'':`<small class="${s.open?'op':''}">${openT(s)}</small>`;
const pc=s=>{const n=cnt(s.id);return `<button class="pc" data-a="shop" data-id="${s.id}">${avi(s)}<span class="x"><b>${esc(s.name)}</b>${tyTag(s)}<small>${esc(dj(cityOf(s)||s.area,km(s.dist),n&&pl(n,'café','coffee')))}</small>${openS(s)}</span></button>`};
const secH=(h,a,lab)=>`<div class="sec-h"><h2>${h}</h2>${a?`<button class="lnk" ${a}>${lab||t('Tout voir','See all')}</button>`:''}</div>`;
const sbar=o=>{const n=o.cafe+o.both+o.roast+o.store||1;return `<span class="sbar" aria-hidden="true">${[['cafe',o.cafe+o.both],['roast',o.roast],['store',o.store]].filter(x=>x[1]).map(x=>`<i class="t-${x[0]}" style="flex:${x[1]/n}"></i>`).join('')}</span>`};

/* ---------- villes ---------- */
function cityStats(){
 const k=SHOPS.length+'|'+C.length;if(cityStats.k===k)return cityStats.v;
 const o={};SHOPS.forEach(s=>{const c=s.ck;if(!c)return;const x=o[c]=o[c]||{k:c,n:0,cafe:0,both:0,roast:0,store:0,beans:0};x.n++;x[tyOf(s)]++;x.beans+=cnt(s.id)});
 cityStats.k=k;return cityStats.v=Object.values(o).sort((a,b)=>b.n-a.n);
}
const tyCount=o=>dj((o.cafe+o.both)&&pl(o.cafe+o.both,'coffee shop','coffee shop'),(o.roast+o.both)&&pl(o.roast+o.both,t('brûlerie',''),en()?(o.roast+o.both>1?'roasterie':'roastery'):''),o.store&&pl(o.store,'boutique','store'));

/* ---------- ACCUEIL ---------- */
V.discover=()=>{
 const p=S.prefs,near=all().filter(c=>c.shop.dist<=p.radius&&inRayon(c)),news=near.filter(c=>c.nw);
 const fyA=(S.tasteSet?near.map(c=>[c,score(c)]).filter(x=>x[1]>=70):near.map(c=>[c,0])).sort((a,b)=>b[1]-a[1]||a[0].shop.dist-b[0].shop.dist),fyC={},fyS=[],fyR=[];
 fyA.forEach(x=>{const i=x[0].shop.catalogFrom||x[0].s;fyC[i]=(fyC[i]||0)+1;(fyC[i]<=2?fyS:fyR).push(x)});const fy=fyS.concat(fyR).slice(0,8);
 const prof=tasteName();
 const P=places2('all',{}).sort(byDist),dr=P.filter(s=>LENS.drink.f(s)&&!s.spe),opn=dr.filter(s=>s.open&&s.dist<=30),nxt=dr.filter(s=>s.open===false&&s.nx&&s.dist<=15).sort((a,b)=>a.nx-b.nx||a.dist-b.dist).filter((s,i,x)=>x.findIndex(z=>nrm(mapN(z)).replace(/ /g,'')===nrm(mapN(s)).replace(/ /g,''))===i),drM=opn.length>=3?0:nxt.length>=3?1:2,drS=[opn,nxt,dr][drM].slice(0,10),rec=(S.rec||[]).filter(shopRaw).map(id=>shop(id)),deals=[...new Map(all().filter(c=>c.shop.dist<=15&&inRayon(c)&&dealOf(c)).sort((a,b)=>a.shop.dist-b.shop.dist).map(c=>[c.id.split('@')[0],c])).values()].slice(0,10),ro=P.filter(s=>LENS.roast.f(s)&&!s.spe).slice(0,10),st=P.filter(s=>LENS.store.f(s)).slice(0,10);
 const nb=P.filter(s=>s.dist<=(P[2]?Math.max(2,Math.ceil(P[2].dist)):5)),R=P[2]?Math.max(2,Math.ceil(P[2].dist)):5;
 const beansN=[1,2,3,5,10,25,60].map(r=>[all().filter(c=>c.shop.dist<=r&&inRayon(c)).length,r]).find(x=>x[0]>=10);
 const tile=(l,[n,r])=>`<button class="t-${LENS[l].c}" data-a="intent" data-v="${l}"><b>${({drink:t('Boire un café','Drink a coffee'),beans:t('Acheter des grains','Buy beans'),roast:t('Brûleries','Roasteries'),store:t('Boutiques de café','Coffee stores')})[l]}</b>${LOADING?'':`<small><span>${l==='beans'?pl(n,'café','coffee'):pl(n,'adresse','place')}</span> <span>${r?t(`à moins de ${r}${NB}km`,`within ${r}${NB}km`):t('en France','in France')}</span></small>`}${art(l,108)}</button>`;
 return `<header class="top"><div class="brand">${mark(33)}<b>torréo</b></div><div style="display:flex;gap:8px;align-items:center;min-width:0">${langSw()}<button class="locp" data-a="loc" aria-label="${t('Changer de position','Change location')} : ${esc(locN())}">${ic(I.pin,16)}<span>${esc(locS())}</span></button></div></header>
<section class="hero"><div class="tx"><h1>${LOADING?t('Le café de spécialité, partout en France','Specialty coffee, all over France'):nb.length>=3?t(`${nb.length} adresses café à moins de ${R}${NB}km`,`${nb.length} coffee spots within ${R}${NB}km`):t('Le café de spécialité, partout en France','Specialty coffee, all over France')}</h1><p>${t('Coffee shops, brûleries, boutiques et cafés en grains, réunis sur une seule carte.','Coffee shops, roasteries, stores and whole beans, all on one map.')}</p><button class="go" data-a="intent" data-v="all">${ic(I.pin,16)} ${t('Voir la carte','Open the map')}</button></div>${miniMap()}</section>
<button class="srch" data-a="search">${ic(I.search,20)}<span>${t('Lieu, ville, café, arôme…','Place, city, coffee, flavour…')}</span><kbd aria-hidden="true">/</kbd></button>
<div class="int">${tile('drink',nearN('drink'))}${tile('beans',beansN||[all().filter(inRayon).length,0])}${tile('roast',nearN('roast'))}${places2('store',{}).length?tile('store',nearN('store')):''}</div>
${LOADING?`<section class="sec">${secH(t('Où boire un bon café','Where to drink good coffee'))}${skel(3,108)}</section>`:''}
${drS.length?`<section class="sec">${secH([t('Ouverts en ce moment','Open right now'),t('Les prochains à ouvrir','Next to open'),t('Où boire un bon café','Where to drink good coffee')][drM],`data-a="intent" data-v="drink"${drM?'':' data-o="1"'}`,t('Sur la carte','On the map'))}<div class="hs">${drS.map(pc).join('')}</div></section>`:''}
${LOADING||!P.length?'':duo(dr.filter(s=>s.dist<=3).length>=3,opn.length>=3)}
${rec.length?`<section class="sec">${secH(t('Vus récemment','Recently viewed'))}<div class="hs">${rec.slice(0,8).map(pc).join('')}</div></section>`:''}
${LOADING?'':cdjCard()}
<button class="tbtn${S.tasteSet?'':' new'}" data-a="taste" style="${S.tasteSet?'':'background:var(--brt);color:var(--ink)'}"><span class="ti ta">${art('taste',62)}</span><span class="tt"><b>${S.tasteSet?t('Mes goûts','My taste'):t('Dites-nous ce que vous aimez','Tell us what you like')}</b><small style="${S.tasteSet?'':'color:var(--mu)'}">${S.tasteSet?esc(prof):t('Sept questions en images, une minute','Seven picture questions, one minute')}</small></span><span class="tg2" style="${S.tasteSet?'':'background:var(--brf);color:#fff'}">${S.tasteSet?t('Voir','View'):t('Commencer','Start')}</span></button>
${fy.length?`<section class="sec">${secH(S.tasteSet?t('Grains pour vous','Beans for you'):t('Cafés en grains près de vous','Whole beans near you'),'data-a="tab" data-v="beans"')}<div class="hs">${fy.map(x=>card(x[0],x[1])).join('')}</div></section>`:''}
${ro.length?`<section class="sec">${secH(t('Brûleries autour de vous','Roasteries near you'),'data-a="intent" data-v="roast"',t('Sur la carte','On the map'))}<div class="hs">${ro.map(pc).join('')}</div></section>`:''}
${news.length?`<section class="sec">${secH(t('Arrivages','New arrivals'),'data-a="tab" data-v="beans"')}<div class="rows">${news.slice(0,4).map(row).join('')}</div></section>`:''}
${st.length?`<section class="sec">${secH(t('Boutiques de café','Coffee stores'),'data-a="intent" data-v="store"',t('Sur la carte','On the map'))}<div class="hs">${st.map(pc).join('')}</div></section>`:''}
${deals.length>=3?`<section class="sec">${secH(t('Petits prix près de vous','Good value near you'))}<div class="hs">${deals.map(c=>card(c)).join('')}</div></section>`:''}
${LIVE?`<section class="sec">${secH(t('Explorer la France','Explore France'),'data-a="go" data-v="atlas"',t('Toutes les villes','All cities'))}<div class="hs">${cityStats().slice(0,12).map(o=>`<button class="cyc" data-a="city" data-id="${o.k}"><b>${esc(CITIES[o.k].n)}</b>${sbar(o)}<small>${pl(o.n,'adresse','place')}</small></button>`).join('')}</div></section>`:''}
<section class="sec">${secH(t('Le préparer chez vous','Brew it at home'),'data-a="go" data-v="guide"')}<div class="hs">${BREW.map(gdc).join('')}</div></section>
<button class="ownr" data-a="addplace"><span><b>${t('Il manque une adresse ?','Is a place missing?')}</b><small>${t('Proposez un coffee shop, une brûlerie ou une boutique','Suggest a coffee shop, a roastery or a store')}</small></span>${ic(I.plus,18)}</button>
${dataNote()}`;
};
const walkArt=()=>`<svg viewBox="0 0 74 64" width="74" height="64" aria-hidden="true"><path d="M10 52C24 58 26 34 38 34S50 14 64 12" fill="none" stroke="#C9A97F" stroke-width="2.500" stroke-dasharray="1 6" stroke-linecap="round"/><circle cx="10" cy="52" r="6" fill="#B83C26" stroke="#fff" stroke-width="2"/><circle cx="37" cy="34" r="9" fill="#F1D9A8"/><circle cx="63" cy="12" r="9" fill="#F1D9A8"/><g fill="none" stroke="#3B2418" stroke-width="1.800" stroke-linecap="round"><path d="M33.500 32h6v2.500a3 3 0 0 1-6 0zM39.500 33h1a1.300 1.300 0 0 1 0 2.600"/><path d="M59.500 10h6v2.500a3 3 0 0 1-6 0zM65.500 11h1a1.300 1.300 0 0 1 0 2.600"/></g></svg>`;

/* ---------- CARTE ---------- */
const mapBack=()=>{const h=S.mT;if(!h||S.tab==='radar')return;S.mT=null;S.ml=h.p.ml;S.mf=h.p.mf;refit()};
const lensBtn=l=>{const x=LENS[l],on=(S.ml||'all')===l;return `<button class="lc ${x.c?'t-'+x.c:'pl'}" data-a="lens" data-v="${l}" aria-pressed="${on}">${x.i?`<i>${ic(I[x.i],14,2.3)}</i>`:''}${L(x.n)}</button>`};
const mfBtn=(k,lab,i)=>`<button class="lc pl" data-a="mf" data-k="${k}" aria-pressed="${!!(S.mf&&S.mf[k])}">${ic(I[i],15,2.1)}${lab}</button>`;
V.radar=()=>{
 const has=k=>SHOPS.filter(s=>s.svc&&s.svc.includes(k)).length>=15;
 return `<div class="mv" id="mv"><div class="mapw"><div id="map" tabindex="0" role="region" aria-label="${t('Carte des adresses café','Map of coffee places')}"></div></div>
<div class="mvt"><div class="mvr">${cityBar()}<button class="ibtn" data-a="search" aria-label="${t('Rechercher','Search')}">${ic(I.search)}</button></div>
<div class="mvl" role="group" aria-label="${t('Que cherchez-vous ?','What are you looking for?')}">${Object.keys(LENS).filter(l=>l!=='store'||SHOPS.some(LENS.store.f)).map(lensBtn).join('')}${SHOPS.some(s=>s.spe)?mfBtn('spe',t('Spécialité','Specialty'),'check'):''}${holAt(nowAt('Europe/Paris').t)?'':mfBtn('open',t('Ouvert','Open'),'clock')}${mfBtn('sun',t('Dimanche','Sunday'),'sun')}${has('T')?mfBtn('terr',t('Terrasse','Terrace'),'leaf'):''}${has('W')?mfBtn('wifi','Wi-Fi','wifi'):''}</div></div>
${S.pick?`<div class="maph">${t('Touchez la carte pour placer votre repère','Tap the map to drop your pin')}</div>`:''}
<div class="mapc"><button data-a="legend" aria-label="${t('Lire la carte','Reading the map')}">${ic(I.help,20)}</button><button class="zz" data-a="mzin" aria-label="${t('Zoomer','Zoom in')}">${ic('<path d="M12 5v14M5 12h14"/>',20)}</button><button class="zz" data-a="mzout" aria-label="${t('Dézoomer','Zoom out')}">${ic('<path d="M5 12h14"/>',20)}</button><button data-a="mfr" aria-label="${t('Voir toute la France','See all of France')}">${ic(I.globe,20)}</button><button data-a="mappick" aria-label="${t('Placer mon repère sur la carte','Drop my pin on the map')}" aria-pressed="${!!S.pick}">${ic(I.pin,20)}</button><button data-a="mapme" aria-label="${t('Centrer sur ma position','Center on my location')}">${ic(I.gps,20)}</button></div>
<section class="mvs ${mvSt()}" id="mvs" aria-label="${t('Adresses dans cette zone','Places in this area')}">${mvsHTML()}</section></div>`;
};
let MVP=null,MVL=40;const WIDE=()=>matchMedia('(min-width:1000px)').matches;
function mapBB(){if(MAP&&MAP.gl&&GLMAP()){const b=GLMAP().getBounds();return [b.getSouth(),b.getWest(),b.getNorth(),b.getEast()]}return MAP&&!MAP.gl?RBB:null}
const GLMAP=()=>typeof GLM!=='undefined'?GLM:null;
function mvsHTML(){
 const w=WK(),bb=mapBB(),h=here();let P=mapPl();
 if(w.length)P.sort((a,b)=>w.indexOf(a.id)-w.indexOf(b.id));
 else{
  if(!bb&&P.some(s=>s.dist<=15))P=P.filter(s=>s.dist<=15);
  if(bb)P=P.filter(s=>s.lat>bb[0]&&s.lat<bb[2]&&s.lng>bb[1]&&s.lng<bb[3]);
  const inB=!bb||(h[0]>bb[0]&&h[0]<bb[2]&&h[1]>bb[1]&&h[1]<bb[3]),c=bb?[(bb[0]+bb[2])/2,(bb[1]+bb[3])/2]:h;
  P.sort(inB?byDist:(a,b)=>((a.lat-c[0])**2+(a.lng-c[1])**2*.5)-((b.lat-c[0])**2+(b.lng-c[1])**2*.5));
 }
 MVP=P;const lim=MVL;
 const l=S.ml||'all',lab=w.length?t('Votre balade café','Your coffee walk'):P.length?`${nf(P.length)} ${l==='all'||l==='beans'?t('adresse','place')+(P.length>1?'s':''):l==='drink'?'coffee shop'+(P.length>1?'s':''):l==='roast'?t('brûlerie'+(P.length>1?'s':''),P.length>1?'roasteries':'roastery'):t('boutique','store')+(P.length>1?'s':'')}`:t('Aucune adresse ici','No place here');
 return `<button class="mvh" data-a="mup" aria-expanded="${mvSt()==='up'}"><span><b>${lab}</b><small>${w.length?t('Étape par étape','Stop by stop'):t('dans la zone affichée','in the visible area')}</small></span><span class="go">${w.length?'':`<span class="g1">${ic(I.list,15)}${t('Liste','List')}</span>`}<span class="g2">${ic(I.pin,15)}${t('Carte','Map')}</span></span></button>
<div class="mvb">${P.slice(0,lim).map(pc).join('')||`<div class="nil">${t('Déplacez ou dézoomez la carte, ou changez de filtre.','Move or zoom out the map, or change the filter.')} <button class="lnk" data-a="mnear" style="min-height:0">${t('Aller à l’adresse la plus proche','Go to the nearest place')}</button></div>`}${P.length>lim?`<button class="btn sec2" data-a="mvmore">${t('Afficher plus','Show more')} (${P.length-lim})</button>`:''}</div>`;
}
/* mise à jour de la liste : les adresses déjà affichées gardent leur élément, donc leur logo ne clignote pas */
function mvFill(){
 const e=$('#mvs');if(!e)return;
 const x=document.createElement('template');x.innerHTML=mvsHTML();
 const b=e.querySelector('.mvb'),nb=x.content.querySelector('.mvb'),old=new Map([...b.querySelectorAll('.pc')].map(n=>[n.dataset.id,n]));
 nb.querySelectorAll('.pc').forEach(n=>{const o=old.get(n.dataset.id);if(o){morph(o,n);n.replaceWith(o)}});
 b.replaceChildren(...nb.childNodes);morph(e.querySelector('.mvh'),x.content.querySelector('.mvh'));
}
let mvT;function mvSync(){clearTimeout(mvT);mvT=setTimeout(()=>{if(cur().r!=='radar'||!$('#mvs'))return;if(mvD&&mvD.on)return mvSync();MVL=40;mvFill();$('#mvs .mvb').scrollTop=0},130)}

/* ---------- volet de la carte : ouvert ou fermé. Il suit le doigt, puis termine seul sa course dans le sens du geste ---------- */
const mvSt=()=>S.mup?'up':'low';
/* positions en pixels, comptées depuis la position haute (les mêmes que dans plus.css) */
function mvGeo(){
 const e=$('#mvs'),p=e&&e.parentNode;if(!e||WIDE())return null;
 const H=p.clientHeight,F=e.offsetHeight,pk=parseFloat(getComputedStyle(p).getPropertyValue('--pk'))||200,low=F-pk,at={up:0,low};
 return {e,p,H,F,pk,low,at};
}
const mvY=e=>{const m=getComputedStyle(e).transform;return m&&m!=='none'?new DOMMatrix(m).m42:0};
/* les boutons de la carte montent avec le volet, puis s'effacent quand il couvre la carte */
function mvCtl(g,y,tr){
 const vis=g.F-y,c=g.p.querySelector('.mapc'),a=g.p.querySelector('.maplibregl-ctrl-bottom-right'),up=Math.max(0,vis-g.pk),half=g.H/2,op=Math.max(0,Math.min(1,1-(vis-half)/90));
 [[c,Math.min(up,Math.max(0,g.H-g.pk-c.offsetHeight-137))],[a,up]].forEach(([n,d])=>{if(!n)return;n.style.transition=tr?tr+',opacity .2s':'none';n.style.transform=d?`translateY(${-d}px)`:'';n.style.opacity=op<1?op:'';n.style.pointerEvents=op<.5?'none':''});
}
function mvPlace(){
 const g=mvGeo();
 if(!g){const p=$('#mv');if(p)p.querySelectorAll('.mapc,.maplibregl-ctrl-bottom-right').forEach(n=>n.removeAttribute('style'));return}
 g.e.style.transition=g.e.style.transform='';mvCtl(g,g.at[mvSt()]);
}
let mvE=0;
function mvGo(st,v=0){
 const g=mvGeo();if(!g)return;
 const y0=mvY(g.e),y=g.at[st],d=Math.abs(y-y0),ms=CALM()?0:Math.round(Math.max(220,Math.min(480,d/Math.max(1.1,Math.abs(v))+160))),tr=ms?`transform ${ms}ms cubic-bezier(.22,1,.36,1)`:'';
 S.mup=st==='up';
 if(st!=='up')g.e.querySelector('.mvb').scrollTop=0;
 g.e.style.transition='none';g.e.style.transform=`translateY(${y0}px)`;void g.e.offsetHeight;
 g.e.classList.remove('up','low');g.e.classList.add(st);g.e.querySelector('.mvh').setAttribute('aria-expanded',st==='up');
 g.e.style.transition=tr||'none';g.e.style.transform=`translateY(${y}px)`;mvCtl(g,y,tr);
 clearTimeout(mvE);mvE=setTimeout(()=>{if(!mvD&&g.e.isConnected)g.e.style.transition=g.e.style.transform=''},ms+40);
}
let mvD=null,mvC=0;
function mvDown(tg,x,y){
 const e=tg.closest&&tg.closest('#mvs');if(!e)return;const g=mvGeo();if(!g)return;
 const y0=mvY(e),mov=Math.abs(y0-g.at[mvSt()])>1;
 mvD={g,x,y,y0,on:false,mov,body:!tg.closest('.mvh'),p:[[performance.now(),y]]};
 if(mov){clearTimeout(mvE);e.style.transition='none';e.style.transform=`translateY(${y0}px)`;mvCtl(g,y0)} /* rattrapé en plein mouvement */
}
/* renvoie true quand le volet prend le geste, false quand la liste défile */
function mvMove(x,y){
 const D=mvD;if(!D)return false;const dx=x-D.x,dy=y-D.y;
 if(!D.on){
  if(D.body&&mvSt()==='up'&&!D.mov){if(D.g.e.querySelector('.mvb').scrollTop>0||dy<0||Math.abs(dx)>Math.abs(dy)){mvD=null;return false}}
  if(Math.hypot(dx,dy)<5)return D.body?dy>0||mvSt()!=='up':true;
  D.on=true;D.y=y;D.g.e.style.transition='none';D.g.e.classList.add('drag');
 }
 let t=D.y0+y-D.y;const lo=D.g.low;if(t<0)t*=.18;else if(t>lo)t=lo+(t-lo)*.18;
 D.t=t;D.g.e.style.transform=`translateY(${t}px)`;mvCtl(D.g,t);
 const n=performance.now();D.p.push([n,y]);while(D.p.length>2&&n-D.p[0][0]>90)D.p.shift();
 return true;
}
function mvUp(){
 const D=mvD;if(!D)return;mvD=null;D.g.e.classList.remove('drag');
 if(D.on||D.mov)mvC=performance.now();
 if(!D.on){if(D.mov)mvGo(mvSt());return}
 /* le dernier mouvement du doigt décide ; s'il s'est arrêté avant de lâcher, c'est le sens de tout le geste */
 const a=D.p[0],b=D.p[D.p.length-1],v=performance.now()-b[0]>90||b[0]===a[0]?0:(b[1]-a[1])/(b[0]-a[0]),d=D.t-D.y0,w=Math.abs(v)>.06?v:Math.abs(d)>12?d:0;
 mvGo(w?w>0?'low':'up':mvSt(),v);
}
document.addEventListener('touchstart',e=>{if(e.touches.length>1){mvUp();return}const f=e.touches[0];mvDown(e.target,f.clientX,f.clientY)},{passive:true});
document.addEventListener('touchmove',e=>{if(!mvD)return;const f=e.touches[0];if(mvMove(f.clientX,f.clientY)&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('touchend',mvUp);document.addEventListener('touchcancel',mvUp);
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)mvDown(e.target,e.clientX,e.clientY)});
document.addEventListener('pointermove',e=>{if(mvD&&e.pointerType==='mouse')mvMove(e.clientX,e.clientY)});
document.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')mvUp()});
/* après un glissement, le relâchement ne compte pas comme un clic */
document.addEventListener('click',e=>{if(performance.now()-mvC<60&&e.target.closest&&e.target.closest('#mvs')){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('focusin',e=>{if(mvSt()!=='up'&&!WIDE()&&e.target.closest&&e.target.closest('.mvb')&&e.target.matches(':focus-visible'))mvGo('up')});
addEventListener('resize',()=>{if(cur().r==='radar')mvPlace()});

/* ---------- GRAINS ---------- */
V.beans=()=>{
 const f=S.f,n=fCount(),near=all().filter(c=>inRayon(c)&&c.shop.dist<=Math.max(25,f.radius)),og={},ogs=new Set();near.forEach(c=>{const u=c.id.split('@')[0];if(ogs.has(u))return;ogs.add(u);if(c.co&&c.co!=='Assemblage')og[c.co]=(og[c.co]||0)+1});
 const O=Object.entries(og).sort((a,b)=>b[1]-a[1]).slice(0,14);
 return `<header class="ptitle" style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px"><div><h1>${t('Café en grains','Whole beans')}</h1><p class="sub" style="margin:6px 0 0">${t('En vente en ce moment, relevé régulièrement','On sale right now, checked regularly')}</p></div><button class="locp" data-a="loc" style="max-width:140px;flex:none">${ic(I.pin,16)}<span>${esc(locS())}</span></button></header>
<div class="bar" style="padding-top:8px"><label class="sbox" for="q">${ic(I.search,18)}<input id="q" type="search" placeholder="${t('Origine, arôme, torréfacteur…','Origin, flavour, roaster…')}" value="${esc(S.q)}" autocomplete="off" enterkeyhint="search" aria-label="${t('Rechercher un café','Search a coffee')}"><button type="button" class="qx" data-a="qclear" aria-label="${t('Effacer la recherche','Clear search')}">${ic(I.close,16,2.2)}</button></label><button class="ibtn o fbtn" data-a="filters" aria-label="${t('Filtres','Filters')}${n?', '+n:''}">${ic(I.sliders)}${n?`<span class="n">${n}</span>`:''}</button></div>
<div class="pad"><div class="chips hs" role="group" aria-label="${t('Filtres rapides','Quick filters')}">${METH.map(m=>chip('f','method',m,f.method===m,useN(m))).join('')}${chip('f','decaf','1',f.decaf,t('Déca','Decaf'))}${FAMS.map(x=>chip('f','fam',x,f.fam.includes(x),famN(x))).join('')}${holAt(nowAt('Europe/Paris').t)?'':chip('f','openNow','1',f.openNow,t('Shop ouvert','Shop open'))}</div></div>
${O.length>3?`<div class="pad" style="margin-top:2px"><div class="chips hs" role="group" aria-label="${t('Origines','Origins')}">${O.map(x=>`<button class="chip" data-a="orig" data-v="${esc(x[0])}" aria-pressed="${nrm(S.q)===nrm(coN(x[0]))}" style="height:36px;padding:0 12px;font-size:13px">${esc(coN(x[0]))} <small style="opacity:.65">${x[1]}</small></button>`).join('')}</div></div>`:''}
<div id="res">${resHTML()}</div>`;
};
/* résultats en plus dans la recherche : villes et guides */
function xtraHits(Q){
 if(!Q||Q.length<2||!LIVE)return'';
 const st={};cityStats().forEach(o=>st[o.k]=o);
 const ci=Object.keys(CITIES).filter(k=>st[k]&&nrm(CITIES[k].n).startsWith(Q)).slice(0,3),g=BREW.filter(b=>nrm(L(b.n)).includes(Q)).slice(0,2);
 if(!ci.length&&!g.length)return'';
 return `<section class="pad" style="margin:16px 0 0"><div class="rows">${ci.map(k=>`<button class="row" data-a="city" data-id="${k}"><span class="row-a" style="background:var(--deep);color:#F1D9A8;margin-left:4px;width:44px;height:44px">${ic(I.pin,20)}</span><span class="row-b"><span class="row-n">${esc(CITIES[k].n)}</span><span class="row-m">${tyCount(st[k])}</span></span>${ic(I.chev,18)}</button>`).join('')}${g.map(b=>`<button class="row" data-a="brew" data-id="${b.id}"><span class="row-a" style="background:var(--brt);color:var(--br);margin-left:4px;width:44px;height:44px">${ic(I.timer,20)}</span><span class="row-b"><span class="row-n">${t('Préparer','Brew')} : ${L(b.n)}</span><span class="row-m">${t('Recette et minuteur','Recipe and timer')}</span></span>${ic(I.chev,18)}</button>`).join('')}</div></section>`;
}

/* ---------- VILLE & FRANCE ---------- */
V.city=({id})=>{
 const c=CITIES[id];if(!c)return back(t('Ville','City'));
 const P=SHOPS.filter(s=>s.ck===id).map(s=>shop(s.id)),D=(a,b)=>geoD(c.c,[a.lat,a.lng]).dist-geoD(c.c,[b.lat,b.lng]).dist;P.sort(D);
 const o=cityStats().find(x=>x.k===id)||{cafe:0,both:0,roast:0,store:0,beans:0},ids=new Set(P.map(s=>s.id)),seen=new Set();
 const co=all().filter(x=>ids.has(x.s)&&inRayon(x)).map(x=>[x,score(x)]).sort((a,b)=>b[1]-a[1]).filter(x=>{const k=x[0].shop.catalogFrom||x[0].s;if(seen.has(k))return false;seen.add(k);return true}).slice(0,10);
 const sec=(l,h)=>{const q=P.filter(LENS[l].f);return q.length?`<section class="sec">${secH(`${h} (${q.length})`,q.length>6?`data-a="citymap" data-id="${id}" data-v="${l}"`:'',t('Sur la carte','On the map'))}<div class="hs">${q.slice(0,12).map(pc).join('')}</div></section>`:''};
 const tile=(l,n,lab)=>n?`<button data-a="citymap" data-id="${id}" data-v="${l}"><b>${n}</b><span>${lab}</span></button>`:'';
 return `<div class="cth"><div class="bar"><button class="ibtn o" data-a="back" aria-label="${t('Retour','Back')}">${ic(I.back)}</button><span style="flex:1"></span><button class="ibtn o" data-a="share" aria-label="${t('Partager','Share')}">${ic(I.share)}</button></div>
<h1>${esc(c.n)}</h1><p>${t('Le café de spécialité, adresse par adresse','Specialty coffee, place by place')}</p>
<div class="nb3">${tile('drink',o.cafe+o.both,'coffee shops')}${tile('roast',o.roast+o.both,t('brûleries','roasteries'))}${tile('store',o.store,t('boutiques','stores'))}${tile('beans',o.beans,t('cafés en grains','bean coffees'))}</div>
<div class="btns"><button class="btn lt" data-a="citymap" data-id="${id}" data-v="all">${ic(I.pin,18)} ${t('Voir la carte','Open the map')}</button>${o.cafe+o.both>=3?`<button class="btn gh" data-a="walk" data-id="${id}">${ic(I.walk,18)} ${t('Balade café','Coffee walk')}</button>`:''}</div></div>
${sec('drink',t('Boire un café','Drink a coffee'))}${sec('roast',t('Brûleries','Roasteries'))}${sec('store',t('Boutiques','Stores'))}
${co.length?`<section class="sec">${secH(t('Grains à rapporter','Beans to take home'))}<div class="hs">${co.map(x=>card(x[0])).join('')}</div></section>`:''}${dataNote()}`;
};
V.atlas=()=>{
 const A0=cityStats(),T=SHOPS.reduce((o,s)=>{o[tyOf(s)]++;return o},{cafe:0,both:0,roast:0,store:0}),oth=SHOPS.filter(s=>!s.ck).length;
 return `<div class="cth"><div class="bar"><button class="ibtn o" data-a="back" aria-label="${t('Retour','Back')}">${ic(I.back)}</button></div><h1>${t('La France du café','France, coffee by coffee')}</h1><p>${t(`${nf(SHOPS.length)} adresses, et la liste s’allonge.`,`${nf(SHOPS.length)} places, and counting.`)}</p>
<div class="nb3"><div><b>${nf(T.cafe+T.both)}</b><span>coffee shops</span></div><div><b>${T.roast+T.both}</b><span>${t('brûleries','roasteries')}</span></div>${T.store?`<div><b>${T.store}</b><span>${t('boutiques','stores')}</span></div>`:''}</div>
<div class="btns"><button class="btn lt" data-a="mfrgo">${ic(I.globe,18)} ${t('Carte de France','Map of France')}</button></div></div>
<div class="pad" style="padding-top:18px"><div class="atl">${A0.map(o=>`<button data-a="city" data-id="${o.k}"><b>${esc(CITIES[o.k].n)}</b><em>${o.n}</em>${sbar(o)}<small class="sub" style="grid-column:1/-1;font-size:12.5px">${tyCount(o)}</small></button>`).join('')}</div>${oth?`<p class="sub" style="margin:16px 0 0;text-align:center">${t(`Et ${nf(oth)} adresses dans d’autres communes, à retrouver sur la carte.`,`Plus ${nf(oth)} places in other towns, on the map.`)}</p>`:''}</div><div style="height:40px"></div>`;
};

/* ---------- BALADE CAFÉ ---------- */
function mkWalk(o){
 const h=o.from||here(),sd=o.sd||0,pool=places2('drink',{spe:1}).map(s=>Object.assign({},s,{d0:geoD(h,[s.lat,s.lng]).dist})).filter(s=>s.d0<=3);
 let P=o.open?pool.filter(s=>s.open):pool;if(P.length<3)P=pool;
 const out=[];let at=h,tot=0;const used=new Set();
 for(let i=0;i<o.n&&P.length;i++){
  const c=P.filter(s=>!used.has(nrm(mapN(s)))).map(s=>[s,geoD(at,[s.lat,s.lng]).dist]).filter(x=>i===0||x[1]>=.12).sort((a,b)=>a[1]-b[1]);
  if(!c.length)break;const j=Math.min(c.length-1,(sd*(i+3)+i*sd)%Math.min(4,c.length)),x=sd?c[j]:c[0];
  used.add(nrm(mapN(x[0])));out.push([x[0],x[1]]);tot+=x[1];at=[x[0].lat,x[0].lng];
 }
 return {st:out,tot:tot*1.25,h};
}
V.walk=()=>{
 const o=S.walk=S.walk||{n:4,open:true,sd:0,ids:[],on:false},w=mkWalk(o);o.ids=w.st.map(x=>x[0].id);
 const m=Math.max(1,Math.round(w.tot*13)),pt=s=>s.lat+','+s.lng,last=w.st[w.st.length-1];
 const g=last?`https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=${w.h.map(x=>x.toFixed(5)).join(',')}&destination=${pt(last[0])}${w.st.length>1?'&waypoints='+encodeURIComponent(w.st.slice(0,-1).map(x=>pt(x[0])).join('|')):''}`:'';
 return `<div class="cth"><div class="bar"><button class="ibtn o" data-a="back" aria-label="${t('Retour','Back')}">${ic(I.back)}</button></div><h1>${t('Balade café','Coffee walk')}</h1><p>${w.st.length?`${pl(w.st.length,t('étape','stop'),'stop')} · ${km(Math.round(w.tot*10)/10)} · ${t('environ','about')} ${m}${NB}min ${t('de marche','on foot')}`:t('Pas assez d’adresses à pied ici : changez de point de départ.','Not enough places on foot here: change your starting point.')}</p>
<div class="btns"><button class="btn lt" data-a="walkmap">${ic(I.pin,18)} ${t('Sur la carte','On the map')}</button><button class="btn gh" data-a="walkmix">${ic(I.spark,18)} ${t('Autre parcours','Another route')}</button></div></div>
<div class="brw"><div class="seg" role="group" aria-label="${t('Nombre d’étapes','Number of stops')}">${[3,4,5,6].map(n=>`<button data-a="walkn" data-v="${n}" aria-pressed="${o.n===n}">${n} ${t('étapes','stops')}</button>`).join('')}</div>${tog('walko','open',o.open,t('Ouverts en ce moment','Open right now'),t('Écarte les adresses fermées quand il y a le choix','Skips closed places when there’s a choice'))}</div>
<div class="wk pad" style="padding-top:6px">${w.st.map((x,i)=>`<div class="wks"><div class="wkn"><b>${i+1}</b></div><div>${pc(Object.assign({},x[0]))}<div class="d">${i<w.st.length-1?`${km(w.st[i+1][1]*1.25<1?Math.round(w.st[i+1][1]*125)/100:Math.round(w.st[i+1][1]*12.5)/10)} ${t('jusqu’à la suivante','to the next one')}`:''}</div></div></div>`).join('')}</div>
${g&&w.st.length?`<div class="pad"><a class="btn pri" style="width:100%;text-decoration:none" href="${esc(g)}" target="_blank" rel="noopener">${ic(I.route,18)} ${t('Ouvrir le parcours dans Google Maps','Open the route in Google Maps')}</a><p class="sub" style="margin:10px 0 0;text-align:center;font-size:12.5px">${t('Distances estimées à pied.','Estimated walking distances.')}</p></div>`:''}<div style="height:40px"></div>`;
};

/* ---------- GUIDES ---------- */
/* w : part de l'eau totale versée à la fin de l'étape ; b : multiple de la dose (blooming) */
const BREW=[
 {id:'v60',n:['V60','V60'],d:15,mn:10,mx:40,r:16.5,g:['Moyenne-fine','Medium-fine'],c:'93–96 °C',s:['Filtre net et aromatique','Clean, aromatic filter'],end:180,st:[[0,{b:3},['Mouillez tout le café puis laissez gonfler','Wet all the grounds and let them bloom']],[45,{w:.6},['Versez en cercles lents','Pour in slow circles']],[90,{w:1},['Terminez de verser, puis laissez couler','Finish pouring, then let it drain']]]},
 {id:'aeropress',n:['AeroPress','AeroPress'],d:15,mn:10,mx:20,r:14,g:['Moyenne-fine','Medium-fine'],c:'88–94 °C',s:['Rapide, rond, idéal en voyage','Quick, round, great for travel'],end:120,st:[[0,{w:1},['Versez toute l’eau','Pour all the water']],[15,null,['Remuez doucement, posez le piston','Stir gently, insert the plunger']],[90,null,['Pressez lentement pendant 30 secondes','Press slowly for 30 seconds']]]},
 {id:'chemex',n:['Chemex','Chemex'],d:30,mn:20,mx:50,r:16.7,g:['Moyenne-grossière','Medium-coarse'],c:'94–96 °C',s:['À partager, tasse très claire','For sharing, very clean cup'],end:270,st:[[0,{b:2},['Mouillez et laissez gonfler','Wet and let it bloom']],[45,{w:.6},['Versez en cercles lents','Pour in slow circles']],[105,{w:1},['Terminez de verser, puis laissez couler','Finish pouring, then let it drain']]]},
 {id:'piston',n:['Cafetière à piston','French press'],d:30,mn:15,mx:70,r:16.7,g:['Grossière','Coarse'],c:'94–96 °C',s:['Du corps, zéro stress','Full body, zero stress'],end:480,st:[[0,{w:1},['Versez toute l’eau et n’y touchez plus','Pour all the water, then leave it']],[240,null,['Cassez la croûte, retirez la mousse','Break the crust, skim the foam']],[300,null,['Laissez les particules se déposer','Let the grounds settle']],[480,null,['Posez le filtre sans presser, servez','Rest the plunger on top, pour']]]},
 {id:'espresso',n:['Espresso','Espresso'],d:18,mn:14,mx:22,r:2,g:['Fine','Fine'],c:'92–94 °C',s:['Court, dense, 25 à 30 secondes','Short, dense, 25 to 30 seconds'],end:30,out:1,st:[[0,null,['Lancez l’extraction, balance sous la tasse','Start the shot, scale under the cup']],[25,{w:1},['Coupez quand le poids en tasse est atteint','Stop when you reach the weight in cup']]]},
 {id:'moka',n:['Cafetière moka','Moka pot'],d:16,mn:8,mx:30,r:10,g:['Moyenne-fine','Medium-fine'],c:['Eau déjà chaude','Pre-heated water'],s:['L’italienne, sans amertume','The Italian classic, no bitterness'],end:0,st:[[0,{w:1},['Remplissez la base d’eau chaude, sous la soupape','Fill the base with hot water, below the valve']],[0,null,['Remplissez le filtre sans tasser, feu doux, couvercle ouvert','Fill the basket without tamping, low heat, lid open']],[0,null,['Retirez du feu dès que le café blondit','Take it off the heat as soon as the coffee turns blond']]]},
 {id:'coldbrew',n:['Cold brew','Cold brew'],d:60,mn:30,mx:120,r:12.5,g:['Grossière','Coarse'],c:['Eau froide','Cold water'],s:['Une nuit au frais, très doux','A night in the fridge, very smooth'],end:0,st:[[0,{w:1},['Mélangez café et eau froide dans un bocal','Mix coffee and cold water in a jar']],[0,null,['Laissez infuser 12 à 16 h au réfrigérateur','Steep for 12 to 16 h in the fridge']],[0,null,['Filtrez, servez avec des glaçons','Filter and serve over ice']]]}
];
const BART={v60:'<path d="M14 16h36l-13 22H27z"/><path d="M22 38h20M50 20h4a4 4 0 0 1 0 8h-6M24 42h16l3 14H21z"/>',aeropress:'<path d="M24 8h16v10H24zM22 18h20v24H22zM18 42h28M26 46h12l2 10H24z"/><path d="M27 26h6M27 32h6"/>',chemex:'<path d="M20 8l9 21-13 24a3 3 0 0 0 3 4h26a3 3 0 0 0 3-4L35 29l9-21"/><path d="M27 26h10v7H27zM21 46h22"/>',piston:'<path d="M19 18h24v38H19zM43 26h6a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-6M31 6v24M19 31h24M27 6h8"/>',espresso:'<path d="M14 12h36v8H14zM24 20v5h16v-5M32 25v5M20 34h22v9a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9zM42 37h4a4 4 0 0 1 0 8h-4M16 57h32"/>',moka:'<path d="M22 12h20l3 18H19zM19 30h26M20 34h24l3 22H17zM45 14l7 3v12M29 12V8h6v4M22 14l-6-4"/>',coldbrew:'<path d="M22 8h20v6H22zM20 14h24a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4zM16 28h32"/><path d="M23 34h7v7h-7zM33 42h7v7h-7z"/>'};
const gdc=b=>`<button class="gd" data-a="brew" data-id="${b.id}"><span class="gi">${art(b.id,96)}</span><span class="gx"><b>${L(b.n)}</b><small>${L(b.s)}</small></span></button>`;
const mss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const LEX=[
 [['Café de spécialité','Specialty coffee'],['Un café noté au moins 80 sur 100 par des dégustateurs formés, sans défaut majeur, et dont on connaît le parcours : pays, ferme ou coopérative, variété, récolte.','A coffee scoring at least 80 out of 100 with trained tasters, free of major defects, and traceable: country, farm or co-operative, variety, harvest.']],
 [['Brûlerie, coffee shop, boutique : quelle différence ?','Roastery, coffee shop, store: what’s the difference?'],['La brûlerie torréfie elle-même son café vert. Le coffee shop le prépare et le sert. La boutique vend des cafés torréfiés par d’autres. Beaucoup d’adresses cumulent deux métiers : sur la carte, une petite flamme signale un coffee shop qui torréfie.','A roastery roasts its own green coffee. A coffee shop brews and serves it. A store sells coffees roasted by others. Many places do both: on the map, a small flame marks a coffee shop that roasts.']],
 [['Lavé, nature, honey','Washed, natural, honey'],['Trois façons de passer de la cerise au grain vert. Lavé : pulpe retirée avant séchage, tasse nette et vive. Nature : séché avec le fruit, tasse ronde et fruitée. Honey : entre les deux, une partie du mucilage reste sur le grain.','Three ways to go from cherry to green bean. Washed: fruit removed before drying, clean and bright. Natural: dried with the fruit, round and fruity. Honey: in between, part of the mucilage stays on the bean.']],
 [['Quand boire un café après torréfaction ?','When to drink a coffee after roasting?'],['Laissez-lui le temps de dégazer : environ une semaine pour un filtre, dix jours à deux semaines pour un espresso. Il reste agréable plusieurs semaines dans son sachet refermé, à l’abri de la lumière et de la chaleur.','Give it time to rest: about a week for filter, ten days to two weeks for espresso. It stays pleasant for several weeks in its resealed bag, away from light and heat.']],
 [['Grains ou moulu ?','Whole beans or ground?'],['En grains, moulu juste avant de préparer : les arômes les plus fins s’échappent dans les minutes qui suivent la mouture. Un petit moulin manuel change plus la tasse qu’une machine chère.','Whole beans, ground right before brewing: the finest aromas escape within minutes of grinding. A small hand grinder changes the cup more than an expensive machine.']],
 [['Trop amer ? Trop acide ?','Too bitter? Too sour?'],['Trop amer : moulez plus gros, baissez un peu la température ou raccourcissez. Trop acide ou creux : moulez plus fin, eau plus chaude ou temps plus long. Changez une seule chose à la fois.','Too bitter: grind coarser, lower the temperature a little or shorten the brew. Too sour or hollow: grind finer, hotter water or longer time. Change one thing at a time.']],
 [['Filtre, espresso, flat white : que commander ?','Filter, espresso, flat white: what to order?'],['Le filtre, pour goûter l’origine. L’espresso, pour l’intensité. Le flat white, un double espresso et du lait finement texturé, pour la gourmandise. Demandez le café du moment : il est souvent là pour être raconté.','Filter to taste the origin. Espresso for intensity. A flat white, double espresso with silky milk, for comfort. Ask for the coffee of the moment: baristas love to talk about it.']]
];
V.guide=()=>`${back(t('Guides','Guides'))}<section class="sec" style="padding-top:8px">${secH(t('Préparer son café','Brew your coffee'))}<div class="gg">${BREW.map(gdc).join('')}</div></section>
<section class="sec">${secH(t('Comprendre','Understand'))}<div class="card" style="padding:4px 16px"><div class="lex">${LEX.map((x,i)=>`<details class="how"${i?'':' open style="border:0"'}><summary>${L(x[0])} ${ic(I.down,18)}</summary><p>${L(x[1])}</p></details>`).join('')}</div></div></section><div style="height:40px"></div>`;
/* ---------- MENTIONS LÉGALES ET CONFIDENTIALITÉ ---------- */
const LMAIL=['contact','torreo.fr'].join('@');
V.legal=()=>{
 const h=x=>`<h3 style="margin:18px 0 6px;font-size:16px">${x}</h3>`,q=x=>`<p style="margin:0 0 10px;font-size:15px;line-height:1.55">${x}</p>`,ul=x=>`<ul style="margin:0 0 10px;padding-left:20px;font-size:15px;line-height:1.55;display:grid;gap:6px">${x.map(i=>`<li>${i}</li>`).join('')}</ul>`,m=`<a href="mailto:${LMAIL}" style="color:var(--br);font-weight:600;overflow-wrap:anywhere">${LMAIL}</a>`,box=(ti,x)=>`<section class="sec">${secH(ti)}<div class="card" style="padding:2px 16px 8px">${x}</div></section>`;
 return `${back(t('Mentions légales','Legal notice'))}<div class="card" style="margin:10px 18px 0;padding:2px 16px 8px">${[
h(t('Éditeur','Publisher'))+q(t('Torréo (torreo.fr) est un site gratuit, sans publicité ni vente, édité à titre non professionnel par un particulier.','Torréo (torreo.fr) is a free website with no ads or sales, published by a private individual on a non-professional basis.'))+q('Contact'+t(' : ',': ')+m)
+h(t('Hébergeur','Host'))+q('GitHub, Inc. (GitHub Pages), 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, '+t('États-Unis','United States')+'.')
+h(t('Contenus','Content'))+q(t('Adresses : © contributeurs OpenStreetMap (ODbL), Overture Maps Foundation (données Places, licence CDLA-Permissive 2.0), Foursquare Open Source Places (© Foursquare Labs, Inc., <a href="vendor/foursquare-os-places/LICENSE.txt" target="_blank" rel="noopener" style="color:var(--br)">licence Apache 2.0</a>, données triées et modifiées par Torréo, <a href="vendor/foursquare-os-places/NOTICE.txt" target="_blank" rel="noopener" style="color:var(--br)">avis complet</a>) et Base Adresse Nationale. Les noms, logos et photos des établissements appartiennent à leurs propriétaires. L’auteur et la licence des photos de devantures sont indiqués sur chaque photo ; sans photo, la vitrine est un dessin. Horaires, cafés et prix sont donnés à titre indicatif : seul l’établissement fait foi.','Addresses: © OpenStreetMap contributors (ODbL), Overture Maps Foundation (Places data, CDLA-Permissive 2.0 licence), Foursquare Open Source Places (© Foursquare Labs, Inc., <a href="vendor/foursquare-os-places/LICENSE.txt" target="_blank" rel="noopener" style="color:var(--br)">Apache 2.0 licence</a>, data filtered and modified by Torréo, <a href="vendor/foursquare-os-places/NOTICE.txt" target="_blank" rel="noopener" style="color:var(--br)">full notice</a>) and Base Adresse Nationale. Names, logos and photos belong to their owners. The author and licence of storefront photos are shown on each photo; without a photo, the shop window is a drawing. Opening hours, coffees and prices are indicative: only the place itself is authoritative.'))
+q(t(`Vous gérez un établissement et souhaitez corriger ou retirer un contenu ? Écrivez à ${m}.`,`You run a place and want something corrected or removed? Write to ${m}.`))].join('')}</div>${box(t('Avis et photos des visiteurs','Visitor reviews and photos'),q(t('<br>Tout visiteur disposant d’un compte peut noter une adresse sur 10, la commenter et ajouter des photos. Il y a un avis par compte et par adresse. Aucune contrepartie n’est offerte.','<br>Any visitor with an account can score a place out of 10, comment on it and add photos. There is one review per account and per place. Nothing is given in return.'))
+ul([t('Contrôle : chaque avis et chaque photo est lu par l’éditeur avant publication. L’éditeur ne vérifie pas la réalité de la visite, mais peut écrire à l’auteur en cas de doute. Les avis ne sont ni réécrits ni triés selon leur note.','Checks: the publisher reads every review and photo before publishing. The publisher does not verify that the visit took place, but may write to the author if in doubt. Reviews are neither rewritten nor sorted by score.'),t('Affichage : du plus récent au plus ancien, avec le mois de la visite et la date de publication. La note affichée est la moyenne simple des avis publiés.','Display: newest first, with the month of the visit and the publication date. The score shown is the plain average of published reviews.'),t('Refus : propos injurieux ou discriminatoires, hors sujet, publicité ou conflit d’intérêts, données personnelles, visite peu crédible ; pour les photos, personne reconnaissable, image illisible ou prise ailleurs. L’auteur voit le motif dans « Mes contributions ».','Declined: abusive or discriminatory language, off topic, advertising or conflict of interest, personal data, visit not credible; for photos, recognisable people, unreadable or borrowed images. The author sees the reason in “My contributions”.'),t('Modification : l’auteur peut modifier ou supprimer son avis à tout moment. Un avis modifié est relu avant d’être publié de nouveau.','Changes: authors can edit or delete their review at any time. An edited review is checked before it is published again.'),t('Photos : leur auteur en garde les droits et autorise Torréo à les afficher sur le site, gratuitement, jusqu’à leur suppression.','Photos: authors keep their rights and allow Torréo to show them on the site, free of charge, until they are deleted.')])
+q(t(`Un établissement ou un visiteur peut signaler gratuitement un contenu, ou un doute motivé sur l’authenticité d’un avis, en écrivant à ${m}.`,`A place or a visitor can report content free of charge, or a reasoned doubt about a review’s authenticity, by writing to ${m}.`)))}${box(t('Confidentialité','Privacy'),
q(t('<br>Torréo n’utilise ni publicité, ni mesure d’audience, ni cookie de suivi. Aucune donnée n’est vendue. Le responsable du traitement est l’éditeur du site.','<br>Torréo uses no ads, no analytics and no tracking cookies. No data is sold. The data controller is the publisher of this website.'))
+h(t('Votre position','Your location'))+q(t('Elle n’est lue qu’avec votre accord et sert à trier les adresses sur votre appareil. Torréo ne l’enregistre pas. Quand vous cherchez une adresse, votre texte et une position arrondie à environ un kilomètre sont envoyés au service public d’adresses (Géoplateforme de l’IGN).','It is only read with your consent and is used to sort places on your device. Torréo does not store it. When you search for an address, your text and a location rounded to about one kilometre are sent to the French public address service (IGN Géoplateforme).'))
+h(t('Vos réglages','Your settings'))+q(t('Goûts, suivis, carnet et ville choisie sont gardés sur votre appareil pour votre prochaine visite. « Réinitialiser mes réglages », dans Profil, les efface.','Tastes, follows, journal and chosen city are kept on your device for your next visit. “Reset my settings”, in Profile, erases them.'))
+(COMPTES?h(t('Votre compte (facultatif)','Your account (optional)'))+q(t('Si vous créez un compte, votre adresse e-mail, votre carnet, vos suivis, vos avis sur les stocks, vos goûts et vos réglages d’affichage sont enregistrés chez Supabase pour vous suivre d’un appareil à l’autre. Votre position ne l’est pas. Les autres visiteurs n’y ont pas accès, sauf aux avis et photos que vous choisissez de publier. Base légale : exécution du service demandé. Ces données sont gardées jusqu’à la suppression du compte, possible à tout moment dans Profil.','If you create an account, your e-mail address, journal, follows, stock feedback, tastes and display settings are stored with Supabase so they follow you from one device to another. Your location is not. Other visitors cannot access them, except for the reviews and photos you choose to publish. Legal basis: providing the service requested. This data is kept until the account is deleted, which you can do at any time in Profile.')):'')
+h(t('Ce que vous envoyez','What you send'))+ul([t('Confirmations et corrections d’une fiche (horaires, cafés, prix, contact, nouvelle adresse) : leur contenu, la date et un identifiant aléatoire qui limite les abus, ainsi que votre compte si vous êtes connecté. Aucun nom ni e-mail n’est demandé. Base légale : intérêt légitime à tenir les fiches à jour.','Confirmations and corrections of a listing (hours, coffees, prices, contact, new place): their content, the date and a random identifier that limits abuse, plus your account if you are signed in. No name or e-mail is requested. Legal basis: legitimate interest in keeping listings up to date.'),t('Avis et photos : la note, le commentaire, le mois de la visite, les photos, le nom que vous choisissez d’afficher et votre compte. La position enregistrée dans les photos est effacée avant l’envoi. Seuls la note, le commentaire, les photos, le mois, les dates et ce nom sont publiés. Base légale : exécution du service demandé.','Reviews and photos: the score, comment, month of the visit, photos, the name you choose to display and your account. Any location stored in the photos is erased before sending. Only the score, comment, photos, month, dates and that name are published. Legal basis: providing the service requested.'),t('Gestion d’une fiche par un établissement : l’adresse e-mail utilisée pour la connexion et la vérification. Base légale : exécution du service demandé.','Listing management by a place: the e-mail address used for sign-in and verification. Legal basis: providing the service requested.')])
+q(t('Ces données sont lues par l’éditeur et stockées chez Supabase, sur des serveurs situés à Paris. Les contributions sont gardées le temps de les vérifier et de tenir la fiche à jour ; l’adresse e-mail, tant que l’établissement gère sa fiche. Vous pouvez en demander la suppression à tout moment.','This data is read by the publisher and stored with Supabase, on servers located in Paris. Contributions are kept as long as needed to check them and maintain the listing; the e-mail address, as long as the place manages its listing. You can ask for deletion at any time.'))
+q(t('Un avis ou une photo reste en ligne jusqu’à sa suppression par son auteur, dans Profil puis « Mes contributions », ou jusqu’à la suppression du compte, qui efface les deux.','A review or photo stays online until its author deletes it, in Profile then “My contributions”, or until the account is deleted, which erases both.'))
+h(t('Services externes','External services'))+q(t('Pour afficher les pages, votre navigateur contacte d’autres services, qui reçoivent votre adresse IP : GitHub (hébergement), Supabase (mises à jour des établissements, avis et photos), OpenFreeMap (fond de carte), ainsi que les sites des établissements pour leurs logos et photos. Certains sont situés hors de l’Union européenne, notamment aux États-Unis.','To display pages, your browser contacts other services, which receive your IP address: GitHub (hosting), Supabase (updates from places, reviews and photos), OpenFreeMap (base map), and the places’ own websites for their logos and photos. Some are located outside the European Union, notably in the United States.'))
+h(t('Vos droits','Your rights'))+q(t(`Vous pouvez demander l’accès, la rectification, l’effacement, la limitation ou la portabilité de vos données, ou vous opposer à leur utilisation, en écrivant à ${m}. Vous pouvez aussi saisir la <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener" style="color:var(--br)">CNIL</a>.`,`You can ask to access, correct, erase, restrict or port your data, or object to its use, by writing to ${m}. You can also contact the <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener" style="color:var(--br)">CNIL</a>, the French data protection authority.`))
+q(`<small class="sub">${t('Dernière mise à jour : 25 décembre 2026','Last updated: 25 December 2026')}</small>`))}<div style="height:40px"></div>`;
};
let TM={on:false,t:0,at:0,id:null};
const BD={};
const brW=(b,d)=>Math.round(d*b.r/5)*5||Math.round(d*b.r);
const stW=(b,d,x)=>!x?'':x.b?Math.round(d*x.b/5)*5:Math.round(brW(b,d)*x.w/(b.out?1:5))*(b.out?1:5);
V.brew=({id})=>{
 const b=BREW.find(x=>x.id===id)||BREW[0],d=BD[b.id]||b.d,w=b.out?Math.round(d*b.r):brW(b,d);
 if(TM.id!==b.id){clearInterval(TM.iv);TM={on:false,t:0,id:b.id,mute:TM.mute}}
 const M={v60:'Filtre',chemex:'Filtre',aeropress:'Filtre',piston:'Filtre',coldbrew:'Filtre',espresso:'Espresso',moka:'Espresso'}[b.id];
 const co=all().filter(c=>inRayon(c)&&(c.use===M||c.use==='Omni')).map(c=>[c,score(c)-Math.min(60,c.shop.dist*4)+(c.use===M?12:0)]).sort((a,z)=>z[1]-a[1]),sn={},sel=co.filter(x=>{const k=x[0].shop.catalogFrom||x[0].s;sn[k]=(sn[k]||0)+1;return sn[k]<=2}).slice(0,8);
 return `${back(L(b.n))}<div class="brw" style="padding-top:4px"><div style="display:flex;gap:16px;align-items:center;color:var(--br)">${art(b.id,118)}<div><p style="margin:0;color:var(--ink);font-size:16px;font-weight:600">${L(b.s)}</p><p class="sub" style="margin:4px 0 0">${t('Recette de départ : ajustez-la à votre goût.','A starting recipe: tweak it to your taste.')}</p></div></div>
<div class="card" style="padding:14px 16px"><div class="dos"><div><b style="font-size:15px">${t('Café','Coffee')}</b><div class="sub" style="font-size:12.5px">${t('Ratio','Ratio')} 1:${String(b.r).replace('.',en()?'.':',')}</div></div><div class="st"><button data-a="dose" data-v="-1" aria-label="${t('Moins de café','Less coffee')}">${ic('<path d="M5 12h14"/>',20)}</button><b>${d}${NB}g</b><button data-a="dose" data-v="1" aria-label="${t('Plus de café','More coffee')}">${ic(I.plus,20)}</button></div></div></div>
<div class="kv4"><div><small>${b.out?t('En tasse','In the cup'):t('Eau','Water')}</small><b>${w}${NB}g${b.out||w<200?'':` <span class="sub" style="font-weight:500;font-size:12.5px">≈ ${pl(Math.max(1,Math.round(w/(b.id==='coldbrew'?200:220))),t('tasse','cup'),'cup')}</span>`}</b></div><div><small>${t('Mouture','Grind')}</small><b>${L(b.g)}</b></div><div><small>${t('Température','Temperature')}</small><b>${L(b.c)}</b></div><div><small>${t('Durée','Time')}</small><b>${b.end?mss(b.end):b.id==='moka'?t('4 à 5 min','4 to 5 min'):'12–16 h'}</b></div></div>
${b.end?`<div class="tmr" id="tmr"><output id="tmo" aria-live="off">${mss(TM.t)}</output><p id="tmp">${tmMsg(b,d,TM.t)}</p><div class="br"><i id="tmb" style="width:${Math.min(100,TM.t/b.end*100)}%"></i></div><button class="tms" data-a="tmsnd" aria-pressed="${!TM.mute}" aria-label="${t('Signal sonore','Sound')}">${ic(TM.mute?I.mute:I.sound,20)}</button><div class="rw"><button class="btn" data-a="tmgo" id="tmg">${TM.on?t('Pause','Pause'):TM.t?t('Reprendre','Resume'):t('Lancer le minuteur','Start the timer')}</button><button class="btn gh" data-a="tmrs">${t('Remettre à zéro','Reset')}</button></div></div>`:''}
<div class="card" style="padding:6px 16px"><ol class="stp">${b.st.map((x,i)=>`<li data-i="${i}"><b>${b.end?mss(x[0]):i+1}</b><span>${L(x[2])}${x[1]?` <span class="sub">(${b.out?'':x[1].b||x[1].w===1&&i===0?'':t('jusqu’à ','up to ')}${stW(b,d,x[1])}${NB}g)</span>`:''}</span></li>`).join('')}${b.end&&b.st[b.st.length-1][0]!==b.end?`<li><b>${mss(b.end)}</b><span>${t('C’est prêt','Ready')}</span></li>`:''}</ol></div></div>
${sel.length?`<section class="sec">${secH(t('Des grains pour cette méthode','Beans for this method'),'data-a="tab" data-v="beans"')}<div class="hs">${sel.map(x=>card(x[0])).join('')}</div></section>`:''}<div style="height:40px"></div>`;
};
function tmMsg(b,d,s){if(!s)return b.out?t('Lancez en même temps que l’extraction.','Start it along with the shot.'):t('Lancez au moment de verser l’eau.','Start it as you pour the water.');if(s>=b.end)return t('C’est prêt. Bonne dégustation !','Ready. Enjoy!');let x=b.st[0];b.st.forEach(y=>{if(s>=y[0])x=y});return L(x[2])+(x[1]?` : ${stW(b,d,x[1])}${NB}g`:'')}
function tmTick(){
 const b=BREW.find(x=>x.id===TM.id),o=$('#tmo');if(!b)return;
 if(!o||cur().r!=='brew'){clearInterval(TM.iv);TM.on=false;awake(false);return}
 const s=TM.on?(Date.now()-TM.at)/1000:TM.t;TM.t=Math.min(s,b.end);o.textContent=mss(TM.t);$('#tmb').style.width=Math.min(100,TM.t/b.end*100)+'%';
 const m=tmMsg(b,BD[b.id]||b.d,TM.t),p=$('#tmp');if(p.textContent!==m){p.textContent=m;if(TM.t>0&&TM.on)chime(TM.t>=b.end);try{navigator.vibrate&&navigator.vibrate(120)}catch(e){}}
 let k=-1;b.st.forEach((x,i)=>{if(TM.t>0&&TM.t>=x[0])k=i});document.querySelectorAll('.stp li').forEach(l=>l.classList.toggle('on',+l.dataset.i===k&&TM.t<b.end&&TM.t>0));
 if(TM.t>=b.end){clearInterval(TM.iv);TM.on=false;awake(false);$('#tmg').textContent=t('Terminé','Done')}
}

/* ---------- CARNET ---------- */
const stars=n=>n?`<span class="str" aria-label="${n}/5">${'★'.repeat(n)}${'☆'.repeat(5-n)}</span>`:'';
const follow0=V.follow;
V.follow=()=>{
 const v=Object.entries(S.vis||{}).filter(x=>shopRaw(x[0])).sort((a,b)=>b[1].at-a[1].at),ci=[...new Set(v.map(x=>shopRaw(x[0]).ck?CITIES[shopRaw(x[0]).ck].n:cityOf(shopRaw(x[0]))).filter(Boolean))];
 const h=follow0().replace(/<header class="ptitle">[\s\S]*?<\/header>/,'');
 return `<header class="ptitle"><h1>${t('Carnet','Journal')}</h1></header>
<div class="pass"><h2>${t('Votre passeport café','Your coffee passport')}</h2>${v.length?`<div class="nb3"><div><b>${v.length}</b><span>${v.length>1?t('adresses','places'):t('adresse','place')}</span></div><div><b>${ci.length}</b><span>${ci.length>1?t('villes','cities'):t('ville','city')}</span></div><div><b>${S.favs.filter(byId).length}</b><span>${t('cafés suivis','coffees saved')}</span></div></div><div class="tp">${ci.slice(0,12).map(c=>`<span>${esc(c)}</span>`).join('')}</div>`:`<p style="margin:8px 0 0;color:#E3CFB3;font-size:14px;line-height:1.5">${t('Sur la fiche d’une adresse, touchez « J’y suis allé » : elle rejoint votre carnet, avec votre note et vos impressions.','On a place’s page, tap “I’ve been there”: it joins your journal, with your rating and notes.')}</p>`}</div>
${v.length?`<section class="sec">${secH(t('Mes visites','My visits'))}<div class="rows">${v.slice(0,30).map(([id,x])=>{const s=shop(id);return `<button class="row" data-a="shop" data-id="${id}">${avi(s,';margin-left:4px')}<span class="row-b"><span class="row-n">${esc(s.name)}</span><span class="row-m">${esc(dj(cityOf(s),new Date(x.at).toLocaleDateString(en()?'en-GB':'fr-FR',{day:'numeric',month:'short'})))}</span>${stars(x.r)}${x.n?`<span class="row-t">${esc(x.n)}</span>`:''}</span></button>`}).join('')}</div></section>`:''}
<div class="pad" style="margin-top:22px"><h2 style="font-size:18px">${t('Mes suivis','Following')}</h2></div>${h}`;
};

/* ---------- FICHE LIEU : blocs ajoutés ---------- */
const SVC={T:['sun','Terrasse','Terrace'],W:['wifi','Wi-Fi','Wi-Fi'],P:['acc','Accès fauteuil','Wheelchair access'],V:['leaf','Options véganes','Vegan options'],E:['takeaway','À emporter','Takeaway']};
function shopTop(s){
 const y=tyOf(s),n=cnt(s.id),c=[];
 if(y==='cafe'||y==='both')c.push(['cafe','cup',t('Déguster sur place','Drink in')]);
 if(y==='roast'||y==='both')c.push(['roast','flame',t('Torréfie son café','Roasts its coffee')]);
 if(n||y==='store'||y==='roast')c.push([n?'bean':'store',n?'bean':'bag',n?pl(n,t('café en grains',''),'').replace('café en grainss','cafés en grains')||'':t('Café à emporter','Coffee to take home')]);
 if(n&&en())c[c.length-1][2]=n+' bean coffee'+(n>1?'s':'');
 const v=(S.vis||{})[s.id];
 return `<div class="cap">${c.map(x=>`<span class="t-${x[0]}">${art({cup:'drink',bean:'beans',flame:'roast',bag:'store'}[x[1]],62)}<b>${x[2]}</b></span>`).join('')}</div>${s.spe?`<p class="maybp"><b>${t('Peu d’informations sur Torréo','Little info on Torréo')}</b> ${t('Torréo connaît encore mal cette adresse. Si vous y êtes passé, partagez ce que vous avez vu, plus bas sur cette page.','Torréo doesn’t know this place well yet. If you’ve been there, share what you saw, further down this page.')}</p>`:''}
<button class="tbtn" data-a="visit" data-id="${s.id}"><span class="ti">${ic(v?I.check:I.star,20)}</span><span class="tt"><b>${v?t('Dans votre carnet','In your journal'):t('J’y suis allé','I’ve been there')}</b><small>${v?(stars(v.r)||t('Ajoutez votre note','Add your rating')):t('Notez l’adresse, gardez vos impressions','Rate it, keep your notes')}</small></span><span class="tg2">${v?t('Modifier','Edit'):t('Ajouter','Add')}</span></button>`;
}
function shopInfo(s){
 const sv=Object.keys(SVC).filter(k=>s.svc&&s.svc.includes(k)),dk=LENS.drink.f(s),mu=s.menu||'';
 return `${sv.length||s.phone?`<div class="card blk"><h3>${t('Sur place','On site')}</h3>${sv.length?`<div class="svc">${sv.map(k=>`<span>${ic(I[SVC[k][0]],16)}${t(SVC[k][1],SVC[k][2])}</span>`).join('')}</div>`:''}${s.phone?`<a class="btn sec2" style="height:44px;text-decoration:none" href="tel:${esc(s.phone)}">${ic(I.phone,18)} ${esc(s.phone.replace(/^(0\d)(\d\d)(\d\d)(\d\d)(\d\d)$/,'$1 $2 $3 $4 $5'))}</a>`:''}</div>`:''}
${dk&&s.live&&(mu||s.drinks)?`<div class="card blk"><h3>${t('La carte','The menu')}</h3>${s.drinks?`<div class="pxs">${DRK.filter(x=>s.drinks[x[0]]).map(x=>`<div><small>${esc(drkN(x))}</small><b>${eur(s.drinks[x[0]])}</b></div>`).join('')}</div>`:''}${mu?`<a class="btn pri" style="height:46px;text-decoration:none" href="${esc(mu)}" target="_blank" rel="noopener">${ic(I.list,18)} ${t('Voir le menu','See the menu')}</a>`:''}</div>`:''}`;
}
function shopMore(s){
 const nm=nrm(mapN(s)),sib=SHOPS.filter(x=>x.id!==s.id&&nrm(mapN(x))===nm).map(x=>shop(x.id)).sort((a,b)=>geoD([s.lat,s.lng],[a.lat,a.lng]).dist-geoD([s.lat,s.lng],[b.lat,b.lng]).dist).slice(0,10);
 const nr=SHOPS.filter(x=>x.id!==s.id&&nrm(mapN(x))!==nm).map(x=>[shop(x.id),geoD([s.lat,s.lng],[x.lat,x.lng]).dist]).filter(x=>x[1]<=8).sort((a,b)=>a[1]-b[1]).slice(0,10);
 return `${sib.length?`<section class="sec">${secH(t('Ses autres adresses','Its other locations'))}<div class="hs">${sib.map(pc).join('')}</div></section>`:''}${nr.length>1?`<section class="sec">${secH(t('Aussi dans le coin','Also nearby'),s.ck?`data-a="city" data-id="${s.ck}"`:'',s.ck?esc(CITIES[s.ck].n):'')}<div class="hs">${nr.map(x=>pc(x[0])).join('')}</div></section>`:''}`;
}

/* ---------- feuilles ---------- */
let VR=0;
function plusSheet(k,id){
 if(k==='rshop'){const s=shop(id),n=cnt(id),cs=all().filter(c=>c.s===id&&inRayon(c)).sort((a,b)=>score(b)-score(a)),sv=Object.keys(SVC).filter(x=>s.svc&&s.svc.includes(x));
  return {t:esc(s.name),s:`${tyTag(s)}<div style="margin-top:6px">${esc(s.addr)}</div>`,b:`<div style="display:flex;gap:8px;flex-wrap:wrap"><span class="pill ${s.open?'p-new':'p-dec'}">${openT(s)}</span><span class="pill p-dec">${km(s.dist)}${walk(s.dist)?' · '+walk(s.dist):''}</span></div>${sv.length?`<div class="svc">${sv.map(x=>`<span>${ic(I[SVC[x][0]],16)}${t(SVC[x][1],SVC[x][2])}</span>`).join('')}</div>`:''}${cs.length?`<div class="rows">${cs.slice(0,2).map(rowS).join('')}</div>`:''}`,f:`<button class="btn sec2" data-a="route" data-id="${id}">${ic(I.pin,18)} Maps</button><button class="btn pri" data-a="shop" data-id="${id}" style="flex:1">${n?t('Fiche et','Page and')+' '+pl(n,'café','coffee'):t('Voir la fiche','See the page')}</button>`};}
 if(k==='visit'){const s=shop(id),v=(S.vis||{})[id]||{};
  return {t:t('Votre visite','Your visit'),s:esc(s.name),b:`<div class="fld"><span class="lb">${t('Votre note','Your rating')}</span><div class="star" role="group">${[1,2,3,4,5].map(i=>`<button data-a="vrate" data-v="${i}" class="${i<=VR?'on':''}" aria-label="${i}/5" aria-pressed="${i===VR}"><svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${I.star}</svg></button>`).join('')}</div></div><div class="fld"><label for="vn">${t('Vos impressions (pour vous seul)','Your notes (only for you)')}</label><textarea id="vn" class="fi" maxlength="300" placeholder="${t('Ce que vous avez bu, l’ambiance…','What you drank, the mood…')}">${esc(v.n||'')}</textarea></div>`,f:`${v.at?`<button class="btn sec2" data-a="vdel" data-id="${id}">${t('Retirer','Remove')}</button>`:''}<button class="btn pri" data-a="vsave" data-id="${id}" style="flex:1">${t('Enregistrer','Save')}</button>`};}
 if(k==='addplace')return {t:t('Proposer une adresse','Suggest a place'),b:`<div class="fld"><label for="pn">${t('Nom','Name')} *</label><input id="pn" class="fi" maxlength="80"></div><div class="fld"><label for="pa">${t('Adresse ou ville','Address or city')} *</label><input id="pa" class="fi" maxlength="160"></div><div class="fld"><label for="pt">Type</label><select id="pt" class="fi"><option value="coffeeshop">Coffee shop</option><option value="roaster">${t('Brûlerie','Roastery')}</option><option value="both">${t('Coffee shop & brûlerie','Coffee shop & roastery')}</option><option value="shop">${t('Boutique de café','Coffee store')}</option></select></div><div class="fld"><label for="pl">${t('Site ou Instagram (facultatif)','Website or Instagram (optional)')}</label><input id="pl" class="fi" maxlength="200"></div>`,f:`<button class="btn pri" data-a="placesend" style="flex:1">${t('Envoyer','Send')}</button>`};
 return null;
}

/* ---------- actions ---------- */
Object.assign(A,{
 /* filtre posé depuis l'accueil : le temps de cette visite de la carte seulement (rendu par mapBack), sauf si la personne le change elle-même */
 intent:e=>{const v=e.dataset.v;if(S.walk)S.walk.on=false;if(v==='beans'){S.q='';return setTab('beans')}const p=S.mT?S.mT.p:{ml:S.ml||'all',mf:S.mf||{}};S.ml=v;S.mf={open:!!e.dataset.o};S.mT={p,ml:v,mf:S.mf};S.mup=false;refit();setTab('radar')},
 lens:e=>{S.mT=null;S.ml=e.dataset.v;if(S.walk)S.walk.on=false;MVL=40;const x=$('.mvl')?.scrollLeft;render();const m=$('.mvl');if(m)m.scrollLeft=x||0},
 mf:e=>{const k=e.dataset.k;S.mT=null;S.mf=Object.assign({},S.mf,{[k]:!(S.mf&&S.mf[k])});if(S.walk)S.walk.on=false;const x=$('.mvl')?.scrollLeft;render();const m=$('.mvl');if(m)m.scrollLeft=x||0},
 mup:()=>mvGo(mvSt()==='up'?'low':'up'),
 mvmore:()=>{MVL+=40;mvFill()},
 mfr:()=>{if(MAP&&MAP.france)MAP.france();else toast(t('Choisissez une ville ci-dessus','Pick a city above'))},
 mfrgo:()=>{if(typeof glOK==='function'&&!glOK()&&window.maplibregl){toast(t('Choisissez une ville dans la liste','Pick a city from the list'));return}S.mT=null;S.ml='all';S.mf={};S.mup=false;if(S.walk)S.walk.on=false;S.mc=[46.6,2.4];S.mz=4.2;S.fitF=true;setTab('radar')},
 mnear:()=>{const c=mapBB(),h=c?[(c[0]+c[2])/2,(c[1]+c[3])/2]:here(),p=places2(S.ml||'all').map(s=>[s,geoD(h,[s.lat,s.lng]).dist]).sort((a,b)=>a[1]-b[1])[0];if(!p){S.mT=null;S.mf={};S.ml='all';render();return}if(MAP&&MAP.fly)MAP.fly([p[0].lat,p[0].lng],14)},
 orig:e=>{const v=coN(e.dataset.v);S.q=nrm(S.q)===nrm(v)?'':v;LIM=60;FLIM=20;render()},
 go:e=>nav(e.dataset.v),
 city:e=>{if(sheet)closeSheet();nav('city',e.dataset.id)},
 citymap:e=>{const c=CITIES[e.dataset.id];if(!c)return;S.mT=null;S.ml=e.dataset.v||'all';S.mf={};S.mup=false;if(S.walk)S.walk.on=false;if(e.dataset.v==='beans'){S.locSet=true;S.loc={n:c.n,lat:c.c[0],lng:c.c[1]};S.radSet=true;S.f.radius=10;S.q='';return setTab('beans')}
  S.locSet=true;S.loc={n:c.n,lat:c.c[0],lng:c.c[1]};S.mc=null;S.mz=c.z-1;setTab('radar')},
 brew:e=>nav('brew',e.dataset.id),
 dose:e=>{const b=BREW.find(x=>x.id===cur().id),d=(BD[b.id]||b.d)+(+e.dataset.v)*(b.d>=60?5:1);BD[b.id]=Math.max(b.mn,Math.min(b.mx,d));render()},
 tmgo:()=>{const b=BREW.find(x=>x.id===TM.id);if(TM.on){clearInterval(TM.iv);TM.on=false}else{if(TM.t>=b.end)TM.t=0;TM.at=Date.now()-TM.t*1000;TM.on=true;clearInterval(TM.iv);TM.iv=setInterval(tmTick,200);tmTick()}$('#tmg').textContent=TM.on?t('Pause','Pause'):t('Reprendre','Resume')},
 tmrs:()=>{clearInterval(TM.iv);TM.on=false;TM.t=0;render()},
 walk:e=>{const c=e.dataset.id&&CITIES[e.dataset.id];if(c){S.locSet=true;S.loc={n:c.n,lat:c.c[0],lng:c.c[1]};S.mc=null;S.mz=null}S.walk=Object.assign({n:4,open:true},S.walk,{sd:0,on:false,from:null});nav('walk')},
 walkn:e=>{S.walk.n=+e.dataset.v;render()},walko:()=>{S.walk.open=!S.walk.open;render()},walkmix:()=>{S.walk.sd=(S.walk.sd||0)+1;render()},
 walkmap:()=>{S.walk.on=true;S.mup=false;S.mT=null;S.ml='all';S.mf={};S.mc=null;S.fitW=true;setTab('radar')},
 visit:e=>{VR=((S.vis||{})[e.dataset.id]||{}).r||0;openSheet('visit',e.dataset.id)},
 vrate:e=>{VR=+e.dataset.v;document.querySelectorAll('.star button').forEach((b,i)=>b.classList.toggle('on',i<VR))},
 vsave:e=>{const id=e.dataset.id,o=(S.vis||{})[id];S.vis=Object.assign({},S.vis,{[id]:{at:o?o.at:Date.now(),r:VR,n:($('#vn')?.value||'').trim().slice(0,300)}});closeSheet();render();toast(t('Ajouté à votre carnet','Added to your journal'))},
 vdel:e=>{const o=Object.assign({},S.vis);delete o[e.dataset.id];S.vis=o;closeSheet();render()},
 addplace:()=>{if(!ONLINE)return offline();openSheet('addplace')},
 placesend:async()=>{const g=i=>($('#'+i)?.value||'').trim(),n=g('pn'),a=g('pa');if(n.length<2||a.length<2){toast(t('Indiquez un nom et une ville','Enter a name and a city'));return}if(await contribute({kind:'other',shop_id:'nouvelle-adresse',payload:{type:'place',name:n.slice(0,80),addr:a.slice(0,160),kind:g('pt'),link:g('pl').slice(0,200)}})){closeSheet();toast(t('Merci ! L’adresse sera vérifiée puis ajoutée','Thanks! The place will be checked, then added'))}},
 share:async()=>{const u=location.href,c=cur(),n=c.r==='shop'?shop(c.id).name:c.r==='coffee'?(byId(c.id)||{}).name:c.r==='city'?CITIES[c.id].n:'Torréo';try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:n+' · Torréo',url:u});return}}catch(x){if(x&&x.name==='AbortError')return}try{await navigator.clipboard.writeText(u);toast(t('Lien copié','Link copied'))}catch(x){toast(t('Copie impossible ici','Can’t copy here'))}}
});

/* ---------- adresses partageables et bouton retour du navigateur ---------- */
const HR={shop:'lieu',coffee:'cafe',city:'ville',brew:'recette',atlas:'france',guide:'guides',walk:'balade',legal:'mentions'},HT={radar:'carte',beans:'grains',follow:'carnet',profile:'profil'};
let IGN=0,HON=false;
const hashOf=()=>{const c=cur();return S.stack.length?(HR[c.r]?'#/'+HR[c.r]+(c.id?'/'+encodeURIComponent(c.id):''):''):HT[S.tab]?'#/'+HT[S.tab]:''};
function setHash(push){if(!HON||!ONLINE)return;const u=location.pathname+location.search+hashOf();try{if(push)history.pushState({d:S.stack.length},'',u);else if(location.pathname+location.search+location.hash!==u)history.replaceState(history.state,'',u)}catch(e){}}
function readHash(){
 HON=!/access_token|error_description/.test(location.hash);
 const m=location.hash.match(/^#\/([a-z]+)(?:\/(.+))?$/);if(!m)return;const id=m[2]?decodeURIComponent(m[2]):undefined;
 const tb=Object.keys(HT).find(k=>HT[k]===m[1]);if(tb){S.tab=tb;S.stack=[];return}
 const r=Object.keys(HR).find(k=>HR[k]===m[1]);if(!r)return;
 if(r==='shop'&&!shopRaw(id)||r==='coffee'&&!byId(id)||r==='city'&&!CITIES[id]||r==='brew'&&!BREW.some(b=>b.id===id))return;
 S.introSeen=true;S.stack=[{r,id}];
}
addEventListener('popstate',()=>{if(IGN){IGN--;return}if($('#cfm')){A.resetno();return}if(sheet)closeSheet();if(S.stack.length){S.stack.pop();render('in-l')}else if(S.tab!=='discover'){S.tab='discover';render('fade')}});
