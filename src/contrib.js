/* ================= Contributions des visiteurs : confirmer ou corriger une fiche, avis sur 10, photos, espace de contrôle =================
   Rien n'est publié sans l'accord de l'éditeur. Base : fonctions et tables décrites dans contributions-et-avis.sql (fichiers du projet).
   Corrections : avec ou sans compte. Avis et photos : avec un compte. */
Object.assign(I,{
 pen:'<path d="M4 20l1-4.500L16 4.500a2.100 2.100 0 0 1 3 0l.5.5a2.100 2.100 0 0 1 0 3L8.500 19z"/><path d="M14 6.500l3.500 3.500"/>',
 cam:'<path d="M4 8h3.500L9 5.500h6L16.500 8H20a1 1 0 0 1 1 1v9.500a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.500" r="3.700"/>',
 shield:'<path d="M12 3l7 3v5c0 4.600-3 8.400-7 10-4-1.600-7-5.400-7-10V6z"/><path d="M8.800 12.200l2.200 2.200 4.200-4.400"/>',
 trash:'<path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7M10.500 11v5M13.500 11v5"/>'
});
Object.assign(HR,{envois:'contributions',modo:'moderation'});

/* ---------- petites aides ---------- */
const uid4=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
const dF=(x,o)=>{const d=new Date(x);return isNaN(d)?'':d.toLocaleDateString(en()?'en-GB':'fr-FR',o||{day:'numeric',month:'long',year:'numeric'})};
const moF=x=>dF(String(x).slice(0,10)+'T12:00:00',{month:'long',year:'numeric'});
const webOk=u=>/^https?:\/\/[^\s"'<>]+\.[^\s"'<>]+$/.test(u);
const SOCRE=/^https:\/\/(www\.|m\.)?(instagram|facebook|tiktok|x|twitter|linkedin|youtube)\.com\/[^\s"'<>]+$/i;
const isStr=(x,n=300)=>typeof x==='string'&&x.length>0&&x.length<=n;
const wkOk=w=>Array.isArray(w)&&w.length===7&&w.every(d=>Array.isArray(d)&&d.length<=3&&d.every(r=>Array.isArray(r)&&r.length===2&&r.every(h=>/^([01]\d|2[0-3]):[0-5]\d$/.test(h))&&r[0]<r[1]));
const DRK=[['espresso','Espresso'],['filtre',['Filtre','Filter']],['cappuccino','Cappuccino'],['flat_white','Flat white'],['latte','Latte']];
const drkN=x=>typeof x[1]==='string'?x[1]:L(x[1]);
const drinksIn=v=>{const o={};if(v&&typeof v==='object')DRK.forEach(([k])=>{const n=+v[k];if(n>0&&n<30)o[k]=Math.round(n*100)/100});return Object.keys(o).length?o:null};
const numIn=x=>{const n=parseFloat(String(x??'').replace(',','.'));return isFinite(n)?n:NaN};
const numOut=x=>x==null||x===''?'':String(x).replace('.',en()?'.':',');

/* ---------- ce qui a été accepté, posé sur les données avant l'affichage ----------
   shops[id].vu : date jusqu'à laquelle les contributions acceptées ont déjà été recopiées dans la base. */
async function getUpdates(){
 if(!ONLINE)return [];
 try{const r=await fetch(SB.u+'/rest/v1/shop_updates?select=contribution_id,shop_id,coffee_id,field,action,value,at&order=at.desc&limit=1000',{headers:{apikey:SB.k}});if(!r.ok)return [];const d=await r.json();return Array.isArray(d)?d.reverse():[]}catch(e){return []}
}
const CFK={name:v=>isStr(v,80),origin:v=>isStr(v,40),process:v=>isStr(v,40),variety:v=>isStr(v,60),use:v=>['Filtre','Espresso','Omni'].includes(v),price:v=>v>0&&v<500,grams:v=>v>=50&&v<=5000,notes:v=>Array.isArray(v)&&v.length<=6&&v.every(x=>isStr(x,40))};
const cfPick=v=>{const o={};if(v&&typeof v==='object')Object.keys(CFK).forEach(k=>{if(v[k]!=null&&CFK[k](v[k]))o[k]=v[k]});return o};
function withUpdates(ss,cs,rows){
 Object.keys(ss).forEach(k=>{if(ss[k].closed===true)delete ss[k]});
 (rows||[]).forEach(r=>{
  const s=ss[r.shop_id],v=r.value,at=Date.parse(r.at);if(!s||!at)return;
  if(r.action==='confirm'){
   if(r.field==='hours')s.hoursOk=r.at;
   if(r.field==='coffee'){const c=cs[r.coffee_id];if(c&&at>(Date.parse(c.checkedAt||0)||0)){c.checkedAt=r.at;c.available=true}}
   s.okAt=r.at;return;
  }
  if(s.vu&&at<=Date.parse(s.vu))return;
  switch(r.field){
   case'name':if(isStr(v,80))s.name=v;break;
   case'kind':if(KIND[v])s.kind=v;break;
   case'addr':if(v&&isStr(v.addr,160)){s.addr=v.addr;if(isFinite(v.lat)&&isFinite(v.lng)&&v.lat){s.lat=+v.lat;s.lng=+v.lng}}break;
   case'hours':if(wkOk(v)){s.week=v;s.hoursAt=s.hoursOk=r.at}break;
   case'phone':if(/^\+?\d{6,14}$/.test(v))s.phone=v;break;
   case'site':if(isStr(v)&&webOk(v))s.site=v;break;
   case'social':if(isStr(v)&&SOCRE.test(v))s.social=v;break;
   case'menu':if(isStr(v)&&webOk(v))s.menu=v;break;
   case'svc':if(typeof v==='string'&&/^[TWPVE]{0,5}$/.test(v))s.svc=v;break;
   case'drinks':{const d=drinksIn(v);if(d)s.drinks=Object.assign({},s.drinks,d);break}
   case'closed':if(v===true)delete ss[r.shop_id];break;
   case'coffee_add':{const c=cfPick(v);if(c.name)cs[r.shop_id+'--visiteur-'+r.contribution_id]=Object.assign(c,{shop:r.shop_id,available:true,firstSeen:r.at,checkedAt:r.at,source:'client'});break}
   case'coffee':{const c=cs[r.coffee_id];if(!c||at<=(Date.parse(c.checkedAt||0)||0))break;Object.assign(c,cfPick(v));if(v&&v.stock==='out')c.available=false;c.checkedAt=r.at;break}
  }
  s.okAt=r.at;
 });
}

/* ---------- les informations d'une fiche : afficher, modifier, vérifier ---------- */
const wkTx=w=>{if(!wkOk(w))return '';const o=[];for(let i=0;i<7;){let j=i;while(j<6&&JSON.stringify(w[j+1])===JSON.stringify(w[i]))j++;o.push(`<span class="wkl"><b>${L(DAYS[i]).slice(0,3)}${i===j?'':' – '+L(DAYS[j]).slice(0,3)}</b> ${L(spanF(w[i]))}</span>`);i=j+1}return o.join('')};
const svcTx=v=>Object.keys(SVC).filter(k=>String(v||'').includes(k)).map(k=>t(SVC[k][1],SVC[k][2])).join(', ')||t('Aucun','None');
const cfTx=v=>{v=v||{};return dj(v.name&&`<b>${esc(v.name)}</b>`,v.stock==='out'&&t('épuisé','sold out'),v.price>0&&eur(+v.price),v.grams&&esc(v.grams)+NB+'g',v.origin&&esc(coN(v.origin)),v.process&&esc(procN(v.process)),v.variety&&esc(v.variety),v.use&&esc(useN(v.use)),Array.isArray(v.notes)&&v.notes.length&&esc(v.notes.join(', ')))};
const linkTx=v=>webOk(v||'')?`<a href="${esc(v)}" target="_blank" rel="noopener noreferrer">${esc(String(v).replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,''))}</a>`:esc(v||'');
const inp=(k,la,v,x='')=>`<div class="fld"><label for="ct-${k}">${la}</label><input id="ct-${k}" class="fi" data-ct="${k}" value="${esc(v??'')}" ${x}></div>`;
class Bad extends Error{}
const bad=m=>{throw new Bad(m)};
const KINDS=[['coffeeshop'],['both'],['roaster'],['shop']].map(x=>x[0]);
/* get : valeur actuelle ; ini : brouillon de l'éditeur ; ed : formulaire ; out : valeur vérifiée à envoyer */
const FD={
 hours:{n:['Horaires','Opening hours'],i:'clock',get:s=>wkOk(s.week)?s.week:null,tx:wkTx,
  ini:v=>({d:(v||Array(7).fill(null)).map(d=>d?{c:!d.length,r:d.length?d.map(r=>r.slice()):[['','']]}:{c:false,r:[['','']]})}),
  ed:D=>`<div class="ctw">${D.d.map((d,i)=>`<div class="ctd"><b>${L(DAYS[i]).slice(0,3)}.</b><div>${d.c?`<span class="sub">${t('Fermé','Closed')}</span>`:d.r.map((r,j)=>`<span class="cth2"><input type="time" class="fi" data-ct="d.${i}.r.${j}.0" value="${esc(r[0])}" aria-label="${L(DAYS[i])}, ${t('ouverture','opening')}"><i>–</i><input type="time" class="fi" data-ct="d.${i}.r.${j}.1" value="${esc(r[1])}" aria-label="${L(DAYS[i])}, ${t('fermeture','closing')}"></span>`).join('')}</div><div class="ctq">${d.c?'':`<button data-a="ctcut" data-id="${i}" data-v="${d.r.length}">${d.r.length>1?t('Sans coupure','No break'):t('Coupure','Break')}</button>`}<button data-a="ctshut" data-id="${i}" aria-pressed="${d.c}">${d.c?t('Ouvert','Open'):t('Fermé','Closed')}</button></div></div>`).join('')}<button class="lnk" data-a="ctcopy">${t('Copier le lundi sur les autres jours','Copy Monday to the other days')}</button></div>`,
  out:D=>{const w=D.d.map((d,i)=>{if(d.c)return [];const r=d.r.filter(x=>x[0]||x[1]);if(!r.length)bad(t(`${L(DAYS[i])} : indiquez les horaires ou « Fermé »`,`${L(DAYS[i])}: enter the hours or “Closed”`));return r.map(x=>x.slice()).sort((a,b)=>a[0]<b[0]?-1:1)});if(!wkOk(w)||w.some(d=>d.length>1&&d[0][1]>d[1][0]))bad(t('Vérifiez les horaires : ouverture avant fermeture','Check the hours: opening before closing'));if(w.every(d=>!d.length))bad(t('Indiquez au moins un jour ouvert','Enter at least one open day'));return w}},
 drinks:{n:['Prix des boissons','Drink prices'],i:'cup',get:s=>s.drinks||null,tx:v=>{const d=drinksIn(v);return d?DRK.filter(x=>d[x[0]]).map(x=>esc(drkN(x))+' '+eur(d[x[0]])).join(', '):''},
  ini:v=>Object.fromEntries(DRK.map(x=>[x[0],numOut((v||{})[x[0]])])),
  ed:D=>`<div class="fi2">${DRK.map(x=>inp(x[0],drkN(x)+' (€)',D[x[0]],`inputmode="decimal" maxlength="6" placeholder="${t('3,50','3.50')}"`)).join('')}</div>`,
  out:D=>{const o={};DRK.forEach(([k])=>{if(!String(D[k]||'').trim())return;const n=numIn(D[k]);if(!(n>0&&n<30))bad(t('Vérifiez les prix','Check the prices'));o[k]=Math.round(n*100)/100});return drinksIn(o)||bad(t('Indiquez au moins un prix','Enter at least one price'))}},
 menu:{n:['Lien vers la carte','Link to the menu'],i:'list',get:s=>s.menu||null,tx:linkTx,url:1},
 svc:{n:['Services','Services'],i:'sun',get:s=>s.svc||null,tx:svcTx,ini:v=>({v:v||''}),
  ed:D=>`<div class="chips">${Object.keys(SVC).map(k=>`<button class="chip" data-a="ctsvc" data-v="${k}" aria-pressed="${D.v.includes(k)}">${ic(I[SVC[k][0]],16)} ${t(SVC[k][1],SVC[k][2])}</button>`).join('')}</div>`,out:D=>Object.keys(SVC).filter(k=>D.v.includes(k)).join('')},
 phone:{n:['Téléphone','Phone'],i:'phone',get:s=>s.phone||null,tx:v=>esc(String(v||'').replace(/^(0\d)(\d\d)(\d\d)(\d\d)(\d\d)$/,'$1 $2 $3 $4 $5')),ini:v=>({v:v||''}),ed:D=>inp('v',t('Numéro','Number'),D.v,'type="tel" inputmode="tel" maxlength="24"'),
  out:D=>{const x=D.v.replace(/[\s.()-]/g,'').replace(/^(\+|00)33(0)?(?=\d{9}$)/,'0');return /^\+?\d{6,14}$/.test(x)?x:bad(t('Vérifiez le numéro','Check the number'))}},
 site:{n:['Site web','Website'],i:'globe',get:s=>s.site||null,tx:linkTx,url:1},
 social:{n:['Réseau social','Social page'],i:'share',get:s=>s.social||null,tx:linkTx,ini:v=>({v:v||''}),ed:D=>inp('v',t('Lien ou nom du compte Instagram','Link or Instagram handle'),D.v,'maxlength="200" autocapitalize="off" placeholder="@moncafe"'),
  out:D=>{let x=D.v.trim();if(/^@?[\w.]{2,30}$/.test(x)&&!/\.com$/i.test(x))x='https://www.instagram.com/'+x.replace('@','')+'/';else if(!/^https?:/i.test(x))x='https://'+x;x=x.replace(/^http:/i,'https:').replace(/[?#].*$/,'');return SOCRE.test(x)?x:bad(t('Collez le lien du compte','Paste the link to the page'))}},
 name:{n:['Nom','Name'],i:'bag',get:s=>s.name,tx:v=>esc(v),ini:v=>({v:v||''}),ed:D=>inp('v',t('Nom','Name'),D.v,'maxlength="80"'),out:D=>D.v.trim().length>1?D.v.trim():bad(t('Indiquez le nom','Enter the name'))},
 addr:{n:['Adresse','Address'],i:'pin',get:s=>s.addr?{addr:s.addr}:null,tx:v=>esc(v&&v.addr||''),ini:v=>({v:v&&v.addr||''}),ed:D=>inp('v',t('Numéro, rue, code postal et ville','Number, street, postcode and city'),D.v,'maxlength="160"'),out:D=>D.v.trim().length>5?{addr:D.v.trim()}:bad(t('Indiquez l’adresse complète','Enter the full address'))},
 kind:{n:['Type d’adresse','Type of place'],i:'cup',get:s=>s.k,tx:v=>KIND[v]?L(KIND[v]):'',ini:v=>({v:v||'coffeeshop'}),ed:D=>`<div class="chips">${KINDS.map(k=>`<button class="chip" data-a="ctkind" data-v="${k}" aria-pressed="${D.v===k}">${L(KIND[k])}</button>`).join('')}</div>`,out:D=>D.v},
 closed:{n:['Fermé définitivement','Permanently closed'],i:'close',get:()=>null,tx:()=>t('L’adresse n’existe plus','The place no longer exists')},
 note:{n:['Autre remarque','Anything else'],i:'pen',get:()=>null,tx:v=>esc(v),ini:v=>({v:v||''}),ed:D=>`<div class="fld"><label for="ct-v">${t('Votre remarque pour Torréo (non publiée)','Your note to Torréo (not published)')}</label><textarea id="ct-v" class="fi" data-ct="v" maxlength="600">${esc(D.v)}</textarea></div>`,out:D=>D.v.trim().length>2?D.v.trim():bad(t('Écrivez votre remarque','Write your note'))},
 coffee:{n:['Café','Coffee'],i:'bean',tx:cfTx,ini:v=>cfIni(v),ed:D=>cfEd(D),out:D=>cfOut(D)},
 coffee_add:{n:['Café à ajouter','Coffee to add'],i:'bean',get:()=>null,tx:cfTx,ini:v=>cfIni(v),ed:D=>cfEd(D),out:D=>cfOut(D)},
 place:{n:['Nouvelle adresse','New place'],i:'pin',tx:v=>dj(`<b>${esc(v.name)}</b>`,esc(v.addr),KIND[v.kind]&&L(KIND[v.kind]),v.link&&linkTx(v.link))}
};
['menu','site'].forEach(k=>Object.assign(FD[k],{ini:v=>({v:v||''}),ed:D=>inp('v',t('Adresse web','Web address'),D.v,'type="url" inputmode="url" autocapitalize="off" maxlength="300" placeholder="https://"'),out:D=>{let x=D.v.trim();if(x&&!/^https?:/i.test(x))x='https://'+x;return webOk(x)?x:bad(t('Vérifiez l’adresse web','Check the web address'))}}));
function cfIni(v){v=v||{};return {name:v.name||'',price:numOut(v.price),grams:v.grams||'',origin:v.origin||'',process:v.process||'',variety:v.variety||'',use:v.use||'',notes:(v.notes||[]).join(', ')}}
const cfEd=D=>inp('name',t('Nom du café','Coffee name'),D.name,'maxlength="80"')+`<div class="fi2">${inp('price',t('Prix (€)','Price (€)'),D.price,'inputmode="decimal" maxlength="7"')}${inp('grams',t('Poids du sachet (g)','Bag weight (g)'),D.grams,'inputmode="numeric" maxlength="4" placeholder="250"')}${inp('origin',t('Origine','Origin'),D.origin,`maxlength="40" placeholder="${t('Éthiopie','Ethiopia')}"`)}${inp('process','Process',D.process,`maxlength="40" placeholder="${t('Lavé','Washed')}"`)}${inp('variety',t('Variété','Variety'),D.variety,'maxlength="60"')}<div class="fld"><label for="ct-use">${t('Méthode','Method')}</label><select id="ct-use" class="fi" data-ct="use">${[['',t('Je ne sais pas','Not sure')],['Filtre',useN('Filtre')],['Espresso','Espresso'],['Omni',t('Les deux','Both')]].map(o=>`<option value="${o[0]}"${D.use===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select></div></div>`+inp('notes',t('Arômes, séparés par des virgules','Flavours, separated by commas'),D.notes,'maxlength="160"');
function cfOut(D){
 const o={name:D.name.trim()};if(o.name.length<2)bad(t('Indiquez au moins le nom du café','Enter at least the coffee name'));
 if(String(D.price).trim()){o.price=numIn(D.price);if(!CFK.price(o.price))bad(t('Vérifiez le prix','Check the price'))}
 if(String(D.grams).trim()){o.grams=Math.round(numIn(D.grams));if(!CFK.grams(o.grams))bad(t('Vérifiez le poids du sachet','Check the bag weight'))}
 ['origin','process','variety','use'].forEach(k=>{const v=String(D[k]).trim();if(v)o[k]=v});
 const n=D.notes.split(/[,;·]/).map(x=>x.trim().slice(0,40)).filter(Boolean).slice(0,6);if(n.length)o.notes=n;
 return cfPick(o);
}
const cfOf=c=>cfPick({name:c.name,price:c.price||null,grams:c.gu?null:c.g,origin:c.co,process:c.proc,variety:c.var,use:c.uu?null:c.use,notes:c.notes.slice()});
/* seulement ce qui change ; vider une case n'efface rien */
const cfDiff=(a,b)=>{const o={};Object.keys(b).forEach(k=>{if(JSON.stringify(a[k])!==JSON.stringify(b[k]))o[k]=b[k]});return o};

/* ---------- envoi ---------- */
contribute=async function(rows){
 if(!ONLINE)return offline();
 rows=(Array.isArray(rows)?rows:[rows]).map(r=>({kind:r.kind,shop_id:r.shop_id,coffee_id:r.coffee_id||null,payload:r.payload||{},batch:r.batch||null,client_id:CID(),user_id:SBUSER?SBUSER.id:null}));
 const lim=x=>/rate_limited/.test(x)?t('Merci, cela fait beaucoup pour aujourd’hui : revenez demain','Thanks, that’s plenty for today: come back tomorrow'):t('Envoi impossible pour l’instant','Couldn’t send right now');
 try{
  if(SBUSER&&SBC){const {error}=await SBC.from('contributions').insert(rows);if(error){toast(lim(error.message||''));return false}MY=null;return true}
  const r=await fetch(SB.u+'/rest/v1/contributions',{method:'POST',headers:{apikey:SB.k,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(rows)});
  if(!r.ok){toast(lim(await r.text()));return false}
  return true;
 }catch(e){toast(t('Pas de connexion : réessayez plus tard','No connection: try again later'));return false}
};

/* ---------- fenêtre « confirmer ou corriger » ---------- */
let CT=null;
const ctN=()=>CT?Object.keys(CT.m).length:0;
const ctCur=k=>{if(k.startsWith('c:')){const c=byId(k.slice(2));return c?cfOf(c):null}if(k.startsWith('new:'))return null;return FD[k].get(shop(CT.id))};
const ctF=k=>k.startsWith('c:')?'coffee':k.startsWith('new:')?'coffee_add':k;
function ctRow(k){
 const f=FD[ctF(k)],m=CT.m[k],cur=ctCur(k),op=CT.ed===k,isC=k.startsWith('c:'),v=m&&m.op==='set'?(isC?Object.assign({},cur,m.v):m.v):cur,has=cur!=null&&cur!=='',ti=isC?esc(cur?cur.name:''):k.startsWith('new:')?t('Nouveau café','New coffee'):L(f.n);
 const st=m?m.op==='ok'?['ok',t('Confirmé','Confirmed')]:m.op==='out'?['no',t('Épuisé','Sold out')]:['ed',k==='closed'?t('Signalé','Reported'):has?t('Corrigé','Corrected'):t('Ajouté','Added')]:null;
 let tx=v!=null&&v!==''?(isC?cfTx(Object.assign({},v,{name:''})):f.tx(v)):'';if(k==='closed')tx=t('Le lieu a fermé pour de bon','The place has closed for good');
 const act=op?'':m?`<button class="ctu" data-a="ctundo" data-id="${esc(k)}">${t('Annuler','Undo')}</button>`:k==='closed'?`<button data-a="ctshutdown">${t('Signaler','Report')}</button>`:!has?`<button data-a="cted" data-id="${esc(k)}">${ic(I.plus,16,2.4)} ${k==='note'?t('Écrire','Write'):t('Ajouter','Add')}</button>`:`<button class="y" data-a="ctok" data-id="${esc(k)}">${ic(I.check,16,2.6)} ${isC?t('Il y est','It’s there'):'Exact'}</button>${isC?`<button class="n" data-a="ctout" data-id="${esc(k)}">${t('Épuisé','Sold out')}</button>`:''}<button data-a="cted" data-id="${esc(k)}">${ic(I.pen,16)} ${t('Corriger','Correct')}</button>`;
 return `<div class="ctr${m?' '+st[0]:''}${op?' op':''}" data-id="${esc(k)}"><div class="cth3"><span class="cti">${ic(I[f.i]||I.info,18)}</span><div><b>${ti}</b>${st?`<em>${st[1]}</em>`:''}${tx&&!op?`<div class="ctv">${tx}</div>`:''}</div></div>${op?`<div class="cte">${f.ed(CT.d)}<div class="ctb"><button class="btn sec2" data-a="ctno">${t('Annuler','Cancel')}</button><button class="btn pri" data-a="ctyes">${t('Valider','Done')}</button></div></div>`:`<div class="cta">${act}</div>`}</div>`;
}
function ctSheet(){
 const s=shop(CT.id),cs=CT.cf,lim=CT.all?1e3:6,g=(ti,a)=>`<section class="ctg"><h3>${ti}</h3>${a.join('')}</section>`,dk=LENS.drink.f(s),nw=Object.keys(CT.m).concat(CT.ed||[]).filter((k,i,a)=>k.startsWith('new:')&&a.indexOf(k)===i),n=ctN();
 return {t:t('Confirmer ou corriger','Confirm or correct'),s:esc(s.name),b:`<p class="sub" style="margin:0">${t('Une seule information suffit. Torréo vérifie chaque envoi avant de le publier.','A single detail is enough. Torréo checks everything before publishing it.')}</p>
${g(t('Sur place','On site'),['hours'].concat(dk?['drinks','menu']:[],'svc').map(ctRow))}
${g(t('Cafés en grains','Whole beans'),cs.slice(0,lim).map(c=>ctRow('c:'+c)).concat(cs.length>lim?[`<button class="lnk" data-a="ctall">${t('Voir les','See all')} ${cs.length} ${t('cafés','coffees')}</button>`]:[],nw.map(ctRow),`<button class="ctadd" data-a="ctnew">${ic(I.plus,18)} ${t('Ajouter un café vu en rayon','Add a coffee seen on the shelf')}</button>`))}
${g(t('Contact','Contact'),['phone','site','social'].map(ctRow))}
${g(t('L’adresse','The place'),['name','addr','kind','closed','note'].map(ctRow))}`,f:`<button class="btn pri" data-a="ctsend" style="flex:1"${n||CT.ed?'':' disabled'}>${n?t('Envoyer','Send')+' ('+n+')':t('Envoyer','Send')}</button>`};
}
function ctOpen(id,k){const cs=all().filter(c=>c.s===id&&(inRayon(c)||'c:'+c.id===k)).map(c=>c.id);if(k&&k.startsWith('c:')){const i=cs.indexOf(k.slice(2));if(i>0)cs.unshift(cs.splice(i,1)[0])}CT={id,m:{},ed:null,d:null,cf:cs,all:false,n:0};if(k)ctEdit(k);openSheet('ct',id);if(k)ctSee(k)}
function ctEdit(k){const m=CT.m[k],cur=ctCur(k);CT.ed=k;CT.d=FD[ctF(k)].ini(m&&m.op==='set'?(k.startsWith('c:')?Object.assign({},cur,m.v):m.v):cur)}
function ctSee(k,foc){const e=$(`#sheet .ctr[data-id="${CSS.escape(k)}"]`);if(!e)return;e.scrollIntoView({block:'nearest',behavior:CALM()?'auto':'smooth'});if(foc){const i=e.querySelector('input:not([type=time]),textarea');if(i)i.focus({preventScroll:true})}}
/* valide l'éditeur ouvert ; faux s'il reste une erreur */
function ctCommit(){
 if(!CT.ed)return true;const k=CT.ed,f=FD[ctF(k)],cur=ctCur(k);let v;
 try{v=f.out(CT.d)}catch(e){if(!(e instanceof Bad))throw e;toast(e.message);return false}
 if(k.startsWith('c:')){v=cfDiff(cur,v);if(!Object.keys(v).length)v=null}
 else if(JSON.stringify(v)===JSON.stringify(cur))v=null;
 CT.ed=CT.d=null;if(v===null)CT.m[k]={op:'ok'};else CT.m[k]={op:'set',v};
 return true;
}
/* un champ de formulaire data-ct="a.0.b" écrit dans le brouillon ouvert */
document.addEventListener('input',e=>{
 const p=e.target.dataset&&e.target.dataset.ct;
 if(p){const D=sheet&&sheet.k==='modfix'?MD.d:CT&&CT.d;if(!D)return;const a=p.split('.'),l=a.pop();let o=D;for(const x of a)o=o[x];o[l]=e.target.value;return}
 if(e.target.id==='av-b'&&AV){AV.body=e.target.value;$('#av-c').textContent=AV.body.length+'/1500'}
 if(e.target.id==='av-n'&&AV)AV.au=e.target.value;
});
document.addEventListener('change',e=>{
 if(!AV)return;const i=e.target.id;
 if(i==='av-m')AV.mo=e.target.value;if(i==='av-k')AV.ok=e.target.checked;
 if(i==='av-f'){avAdd([...e.target.files]);e.target.value=''}
});
const edD=()=>sheet&&sheet.k==='modfix'?MD.d:CT.d;

/* ---------- avis et photos : lecture ---------- */
const RV={};let MY=null,MYP=null;
const phU=p=>SB.u+'/storage/v1/object/public/photos/'+String(p).split('/').map(encodeURIComponent).join('/');
async function rvLoad(id){
 if(!ONLINE||RV[id])return;RV[id]={r:[],p:[],n:0};
 const g=async q=>{const r=await fetch(SB.u+'/rest/v1/'+q,{headers:{apikey:SB.k}});if(!r.ok)throw r.status;return r.json()},q=encodeURIComponent('eq.'+id);
 try{const [r,p]=await Promise.all([g('reviews?shop_id='+q+'&select=id,rating,body,author,visited,edited,published_at,updated_at&order=published_at.desc&limit=200'),g('shop_photos?shop_id='+q+'&select=id,author,public_path,w,h,published_at&order=published_at.desc&limit=60')]);RV[id]={r,p,n:3};if((r.length||p.length)&&cur().r==='shop'&&cur().id===id)render()}catch(e){delete RV[id];RV[id]={r:[],p:[],n:0,ko:Date.now()}}
}
function myLoad(f){if(!SBUSER||!SBC)return Promise.resolve(null);if(MY&&!f)return Promise.resolve(MY);if(MYP)return MYP;MYP=SBC.rpc('my_contributions').then(({data,error})=>{MYP=null;if(error||!data)return null;MY=data;return MY},()=>{MYP=null;return null});return MYP}
const myRev=id=>MY&&MY.reviews.find(x=>x.shop_id===id);
const n10=x=>String(Math.round(x*10)/10).replace('.',en()?'.':',');
const RW=['',['À éviter','Avoid'],['À éviter','Avoid'],['Décevant','Disappointing'],['Décevant','Disappointing'],['Correct','Fair'],['Correct','Fair'],['Bon','Good'],['Très bon','Very good'],['Excellent','Excellent'],['Exceptionnel','Exceptional']];
const rvAvg=d=>d.r.reduce((a,x)=>a+x.rating,0)/d.r.length;
/* la note sur 10, juste sous l'en-tête de la fiche : moyenne, puis échelle à toucher */
function noteW(s){
 if(!s.live||!ONLINE)return '';
 const d=RV[s.id]||{r:[],p:[]},n=d.r.length,m=myRev(s.id),id=esc(s.id);if(!RV[s.id])setTimeout(()=>rvLoad(s.id),0);
 if(SBUSER&&!MY&&!MYP)myLoad().then(x=>{if(x&&cur().id===s.id&&myRev(s.id))render()});
 const st=m&&(m.status==='rejected'?t('Non publié','Not published')+(m.review_note?t(' : ',': ')+esc(m.review_note):''):m.status==='accepted'?t('Publié','Published'):t('En cours de vérification','Being checked'));
 return `<section class="card nta" aria-label="${t('Note sur 10','Score out of 10')}"><div class="nth">${n?`<div class="avn"><b>${n10(rvAvg(d))}</b><span>/10</span></div><div><h2>${t('Note des visiteurs','Visitor score')}</h2><button class="lnk" data-a="avgo">${n>1?t(`Lire les ${n} avis`,`Read the ${n} reviews`):t('Lire l’avis','Read the review')}</button></div>`:`${art('drink',62)}<div><h2>${m?t('Votre avis','Your review'):t('Notez cette adresse','Rate this place')}</h2><p>${m?st:t('Soyez le premier à donner votre avis','Be the first to review it')}</p></div>`}</div>
<div class="avg" role="group" aria-label="${t('Votre note sur 10','Your score out of 10')}">${Array.from({length:10},(_,i)=>`<button data-a="avis" data-id="${id}" data-v="${i+1}" class="${m&&i<m.rating?'on':''}" aria-label="${t('Noter','Rate')} ${i+1}/10">${i+1}</button>`).join('')}</div>
<div class="ntf"><span>${m?`<b>${t('Votre note : ','Your score: ')}${+m.rating}/10</b>${n?' · '+st:''}`:t('Touchez votre note','Tap your score')}</span><button class="lnk" data-a="avis" data-id="${id}">${ic(m?I.pen:I.cam,17)} ${m?t('Modifier','Edit'):t('Commentaire, photos','Comment, photos')}</button></div></section>`;
}
/* plus bas : photos et avis publiés, seulement s'il y en a */
function avisW(s){
 const d=RV[s.id];if(!s.live||!ONLINE||!d||!(d.r.length||d.p.length))return '';
 const n=d.r.length,lim=d.all?200:d.n||3;
 return `${d.p.length?`<section class="sec">${secH(t('Photos des visiteurs','Visitor photos'))}<div class="hs">${d.p.map((p,i)=>`<button class="vph" data-a="vph" data-id="${esc(s.id)}" data-v="${i}" aria-label="${t('Agrandir la photo de','Enlarge the photo by')} ${esc(p.author)}"><img src="${esc(phU(p.public_path))}" alt="" loading="lazy" decoding="async" width="${+p.w}" height="${+p.h}"></button>`).join('')}</div></section>`:''}
<section class="sec avs">${n?secH(t('Avis','Reviews')+` (${n})`)+`<div class="card avh"><div class="avn"><b>${n10(rvAvg(d))}</b><span>/10</span></div><div class="avd" aria-hidden="true">${[[9,10],[7,8],[5,6],[1,4]].map(b=>{const k=d.r.filter(x=>x.rating>=b[0]&&x.rating<=b[1]).length;return `<div><span>${b[0]}–${b[1]}</span><i><b style="width:${k/n*100}%"></b></i></div>`}).join('')}</div></div>`:''}
${d.r.slice(0,lim).map(r=>`<article class="card avr"><div class="avt"><span class="avb">${+r.rating}</span><div><b>${esc(r.author)}</b><small>${dj(t('Visite : ','Visited ')+moF(r.visited),t('publié le ','published ')+dF(r.published_at),r.edited&&t('modifié le ','edited ')+dF(r.updated_at))}</small></div></div>${r.body?`<p>${esc(r.body)}</p>`:''}</article>`).join('')}
${n>lim?`<button class="btn sec2" data-a="avall" data-id="${esc(s.id)}" style="width:100%">${t('Voir tous les avis','See all reviews')}</button>`:''}
<p class="sub avl">${t('Avis relus avant publication, du plus récent au plus ancien, sans contrepartie.','Reviews are checked before publishing, newest first, with nothing given in return.')} <button class="lnk" data-a="go" data-v="legal">${t('En savoir plus','Learn more')}</button> <a class="lnk" href="mailto:${LMAIL}?subject=${encodeURIComponent(t('Signaler un avis ou une photo : ','Report a review or photo: ')+s.name)}">${t('Signaler un contenu','Report content')}</a></p></section>`;
}
const contribW=s=>s.live?`<button class="card blk ctc" data-a="ct" data-id="${esc(s.id)}"><span class="cti">${ic(I.shield,22)}</span><span><b>${t('Ces informations sont-elles exactes ?','Is this information right?')}</b><small>${s.okAt?t('Dernière vérification par un visiteur : ','Last checked by a visitor: ')+dF(s.okAt)+'.':t('Confirmez ou corrigez les horaires, les cafés, les prix ou les services.','Confirm or correct the hours, coffees, prices or services.')}</small></span>${ic(I.chev,18)}</button>`:'';

/* ---------- avis et photos : écriture ---------- */
let AV=null,NEXT=null,NEXTR=0;
const PMAX=4,phOld=id=>MY?MY.photos.filter(p=>p.shop_id===id&&p.status!=='rejected').length:0;
function avSheet(){
 const s=shop(AV.id),now=new Date,ms=Array.from({length:13},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth()-i,1);return [d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-01',d]});
 if(AV.done)return {t:t('Merci !','Thank you!'),b:`<div class="avok">${art('drink',116)}<p>${t(`Votre contribution sur ${esc(s.name)} est bien arrivée. Elle sera relue, puis publiée.`,`Your contribution about ${esc(s.name)} has arrived. It will be checked, then published.`)}</p></div>`,f:`<button class="btn sec2" data-a="envois">${t('Mes contributions','My contributions')}</button><button class="btn pri" data-a="close" style="flex:1">${t('Terminé','Done')}</button>`};
 return {t:t('Votre avis','Your review'),s:esc(s.name),b:`<div class="fld"><span class="lb" id="av-l">${t('Votre note sur 10','Your score out of 10')}</span><div class="avg" role="group" aria-labelledby="av-l">${Array.from({length:10},(_,i)=>`<button data-a="avn" data-v="${i+1}" class="${i<AV.r?'on':''}" aria-pressed="${AV.r===i+1}" aria-label="${i+1}/10">${i+1}</button>`).join('')}</div><div class="avw">${AV.r?`<b>${AV.r}/10</b> ${L(RW[AV.r])}`:t('Touchez un chiffre','Tap a number')}</div></div>
<div class="fld"><label for="av-b">${t('Votre commentaire (facultatif)','Your comment (optional)')}</label><textarea id="av-b" class="fi" maxlength="1500" placeholder="${t('Ce que vous avez bu, l’accueil, l’ambiance…','What you drank, the welcome, the mood…')}">${esc(AV.body)}</textarea><small class="sub" id="av-c" style="text-align:right">${AV.body.length}/1500</small></div>
<div class="fld"><span class="lb">${t('Vos photos (facultatif)','Your photos (optional)')}</span><div class="avp">${AV.ph.map((p,i)=>`<span class="avpi" data-id="${p.id}"><img src="${p.u}" alt="${t('Photo','Photo')} ${i+1}"><button data-a="avpx" data-v="${i}" aria-label="${t('Retirer cette photo','Remove this photo')}">${ic(I.close,15,2.6)}</button></span>`).join('')}${AV.ph.length<PMAX?`<label class="avpa"><input id="av-f" type="file" accept="image/*" multiple>${ic(I.cam,24)}<span>${t('Ajouter','Add')}</span></label>`:''}</div><small class="sub">${t(`${PMAX} photos au plus. Évitez les visages reconnaissables.`,`Up to ${PMAX} photos. Avoid recognisable faces.`)}</small>${AV.ph.length?`<label class="avk"><input type="checkbox" id="av-k"${AV.ok?' checked':''}><span>${t('J’ai pris ces photos et j’autorise Torréo à les publier.','I took these photos and allow Torréo to publish them.')}</span></label>`:''}</div>
<div class="fi2"><div class="fld"><label for="av-m">${t('Mois de la visite','Month of the visit')}</label><select id="av-m" class="fi">${ms.map(m=>`<option value="${m[0]}"${AV.mo===m[0]?' selected':''}>${m[1].toLocaleDateString(en()?'en-GB':'fr-FR',{month:'long',year:'numeric'})}</option>`).join('')}</select></div><div class="fld"><label for="av-n">${t('Nom affiché','Displayed name')}</label><input id="av-n" class="fi" maxlength="40" autocomplete="nickname" value="${esc(AV.au)}" placeholder="${t('Prénom ou pseudo','First name or nickname')}"></div></div>
<p class="sub" style="margin:0;font-size:12.5px">${AV.old?t('Votre avis modifié sera relu avant d’être publié de nouveau.','Your edited review will be checked before it is published again.'):t('Tout est relu avant publication. Votre adresse e-mail n’est jamais affichée.','Everything is checked before publishing. Your e-mail address is never shown.')}</p>`,f:`<button class="btn pri" data-a="avsend" style="flex:1"${AV.busy?' disabled':''}>${AV.busy?t('Envoi…','Sending…'):t('Envoyer','Send')}</button>`};
}
/* photo réduite et réenregistrée : la position et les autres données cachées du fichier disparaissent */
async function shrink(b,max=1600,q=.84){
 let im,off=()=>{};
 try{im=await createImageBitmap(b,{imageOrientation:'from-image'})}catch(e){const u=URL.createObjectURL(b);off=()=>URL.revokeObjectURL(u);im=new Image;im.src=u;try{await im.decode()}catch(x){off();throw x}}
 const W=im.width||im.naturalWidth,H=im.height||im.naturalHeight,k=Math.min(1,max/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);off();
 const o=await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(!o)throw new Error('toBlob');return {b:o,w:c.width,h:c.height};
}
async function avAdd(fs){
 const A0=AV;if(fs.length>PMAX-AV.ph.length)toast(t(`${PMAX} photos au plus`,`Up to ${PMAX} photos`));
 for(const f of fs.slice(0,PMAX-AV.ph.length)){try{const p=await shrink(f);if(AV!==A0)return;AV.ph.push(Object.assign(p,{id:uid4(),u:URL.createObjectURL(p.b)}))}catch(e){toast(t('Cette photo ne peut pas être lue','This photo can’t be read'))}}
 if(sheet&&sheet.k==='avis')renderSheet();
}
async function avOpen(id,r){
 try{await sb()}catch(e){toast(t('Pas de connexion : réessayez plus tard','No connection: try again later'));return}
 if(!SBUSER){NEXT=id;NEXTR=r||0;A.compte();return}
 await myLoad();const o=myRev(id),n=new Date;let au='';try{au=localStorage.getItem('torreo.nom')||''}catch(e){}
 if(AV)AV.ph.forEach(p=>URL.revokeObjectURL(p.u));
 AV={id,old:!!o,r:r||(o?o.rating:0),body:o?o.body:'',au:o?o.author:au,mo:o?String(o.visited).slice(0,8)+'01':n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-01',ph:[],ok:false};
 openSheet('avis',id);
}
async function avSend(){
 const a=AV,o=myRev(a.id),chg=!o||o.rating!==a.r||o.body!==a.body.trim()||o.author!==a.au.trim()||String(o.visited).slice(0,8)!==a.mo.slice(0,8);
 const au=a.au.trim();
 if(!a.r&&(a.body.trim()||!a.ph.length)){toast(t('Donnez une note sur 10','Give a score out of 10'));return}
 if(au.length<2){toast(t('Indiquez le nom à afficher','Enter the name to display'));$('#av-n')?.focus();return}
 if(a.ph.length&&!a.ok){toast(t('Cochez la case d’autorisation des photos','Tick the photo permission box'));return}
 if(!chg&&!a.ph.length){toast(t('Aucun changement à envoyer','Nothing to send'));return}
 a.busy=true;renderSheet();
 const ko=x=>{a.busy=false;renderSheet();toast(/rate_limited/.test(x||'')?t('Merci, cela fait beaucoup pour aujourd’hui : revenez demain','Thanks, that’s plenty for today: come back tomorrow'):t('Envoi impossible pour l’instant : rien n’est perdu, réessayez','Couldn’t send right now: nothing is lost, try again'))};
 try{
  try{localStorage.setItem('torreo.nom',au)}catch(e){}
  while(a.ph.length){
   const p=a.ph[0],path=SBUSER.id+'/'+p.id+'.jpg',st=SBC.storage.from('depot');
   if(!p.up){const {error}=await st.upload(path,p.b,{contentType:'image/jpeg'});if(error&&!/exist|duplicate/i.test(error.message||''))return ko(error.message);p.up=1}
   const {error}=await SBC.rpc('submit_photo',{p_shop:a.id,p_path:path,p_author:au,p_w:p.w,p_h:p.h});if(error&&error.code!=='23505')return ko(error.message);
   URL.revokeObjectURL(p.u);a.ph.shift();
  }
  if(a.r&&chg){const {error}=await SBC.rpc('submit_review',{p_shop:a.id,p_rating:a.r,p_body:a.body.trim(),p_author:au,p_visited:a.mo});if(error)return ko(error.message)}
 }catch(e){return ko()}
 a.busy=false;a.done=true;await myLoad(true);delete RV[a.id];modPing();render();
 if(sheet&&sheet.k==='avis'&&AV===a){openSheet('avis',a.id);beansOut($('#sheet .avok .art'),9)}
}

/* ---------- carnet : visites et avis de la personne, réunis par adresse ---------- */
const jrT=x=>Date.parse(x)||0,MPH={};
function jrL(){
 const m={},g=id=>m[id]||(m[id]={id,at:0,ph:[]});
 Object.entries(S.vis||{}).forEach(([id,x])=>{const e=g(id);e.v=x;e.at=x.at});
 if(MY){MY.reviews.forEach(x=>{const e=g(x.shop_id);e.r=x;e.at=Math.max(e.at,jrT(x.at))});MY.photos.forEach(x=>{const e=g(x.shop_id);e.ph.push(x);if(!e.r)e.at=Math.max(e.at,jrT(x.at))})}
 return Object.values(m).filter(x=>shopRaw(x.id)).sort((a,b)=>b.at-a.at);
}
/* une photo en attente n'est lisible que par son auteur : elle vient de l'espace privé */
function mphU(p){
 if(p.public_path)return phU(p.public_path);const o=MPH[p.id];if(o)return o.u;
 if(SBC&&p.status==='pending'){MPH[p.id]={u:''};SBC.storage.from('depot').download(p.path).then(({data,error})=>{if(error||!data)return;MPH[p.id]={u:URL.createObjectURL(data)};if(cur().r==='follow')render()}).catch(()=>{})}
 return '';
}
function jrW(l){
 if(SBUSER&&!MY&&!MYP)myLoad().then(x=>{if(x&&cur().r==='follow')render()});
 if(!l.length)return '';
 return `<section class="sec">${secH(t('Mes visites et mes avis','My visits and reviews'))}<div class="rows">${l.slice(0,S.jrAll?1e3:30).map(x=>{const s=shop(x.id),r=x.r,ph=x.ph.filter(p=>p.status!=='rejected'),q=r||x.ph[0],n=x.v&&x.v.n;
  return `<article class="card jr" data-id="${esc(x.id)}"><button class="jrh" data-a="shop" data-id="${esc(x.id)}">${avi(s)}<span class="row-b"><span class="row-n">${esc(s.name)}</span><span class="row-m">${esc(dj(cityOf(s),r?moF(r.visited):x.at&&dF(x.at)))}</span></span>${r?`<span class="jrn"><b>${+r.rating}</b>/10</span>`:ic(I.chev,18)}</button>${r&&r.body?`<p>${esc(r.body)}</p>`:''}${ph.length?`<div class="jrp">${ph.map(p=>{const u=mphU(p);return u?`<img src="${esc(u)}" alt="${t('Votre photo','Your photo')}" loading="lazy">`:'<span class="sk"></span>'}).join('')}</div>`:''}${n?`<div class="sub">${t('Pour vous seul : ','Only for you: ')}${esc(n)}</div>`:''}${q?`<div class="jrs">${stP(q.status)}${q.status==='rejected'&&q.review_note?`<span class="sub">${t('Motif : ','Reason: ')}${esc(q.review_note)}</span>`:''}<button class="lnk" data-a="avis" data-id="${esc(x.id)}">${r?t('Modifier','Edit'):t('Ajouter une note','Add a score')}</button></div>`:''}</article>`}).join('')}${l.length>30&&!S.jrAll?`<button class="btn sec2" data-a="jrall" style="width:100%">${t('Tout voir','See all')} (${l.length})</button>`:''}</div></section>`;
}

/* ---------- mes contributions ---------- */
const stP=x=>`<span class="pill ${x==='accepted'?'p-new':x==='rejected'?'p-low':'p-dec'}">${x==='accepted'?t('Publié','Published'):x==='rejected'?t('Refusé','Declined'):t('En vérification','Being checked')}</span>`;
const shN=id=>{const s=SHOPS.find(x=>x.id===id);return s?s.name:id==='nouvelle-adresse'?t('Nouvelle adresse','New place'):id};
V.envois=()=>{
 const h=back(t('Mes contributions','My contributions'));
 if(!SBUSER)return h+`<div class="empty">${art('drink',104)}<h3>${t('Connectez-vous pour les retrouver','Sign in to find them')}</h3><button class="btn pri" data-a="compte">${t('Se connecter','Sign in')}</button></div>`;
 if(!MY){myLoad().then(x=>{if(cur().r==='envois'&&x)render()});return h+`<div class="pad" style="display:grid;gap:10px;padding-top:12px">${'<span class="sk" style="height:84px"></span>'.repeat(3)}</div>`}
 const why=x=>x.status==='rejected'&&x.review_note?`<div class="sub">${t('Motif : ','Reason: ')}${esc(x.review_note)}</div>`:'',row=(x,ti,b,k)=>`<div class="card enr"><div class="enh"><div><b>${esc(shN(x.shop_id))}</b><small>${dj(ti,dF(x.at))}</small></div>${stP(x.status)}</div>${b}${why(x)}${k?`<button class="lnk" data-a="envdel" data-v="${k}" data-id="${esc(x.id)}">${t('Supprimer','Delete')}</button>`:''}</div>`;
 const A1=MY.reviews.map(x=>row(x,t('Avis','Review'),`<div class="ctv"><b>${+x.rating}/10</b>${x.body?' · '+esc(x.body):''}</div>`,'r')),A2=MY.photos.map(x=>row(x,t('Photo','Photo'),x.public_path?`<img class="enp" src="${esc(phU(x.public_path))}" alt="" loading="lazy">`:'','p')),A3=MY.edits.map(x=>{const n=modN(x);return row(x,L(n.f.n),n.op==='confirm'?`<div class="ctv">${t('Information confirmée','Information confirmed')}</div>`:`<div class="ctv">${n.v!=null?n.f.tx(n.v):esc(n.text||'')}</div>`)});
 const all3=A1.concat(A2,A3);
 return h+`<div class="pad" style="display:grid;gap:10px;padding-top:12px">${all3.join('')||`<div class="empty">${art('drink',104)}<h3>${t('Rien pour l’instant','Nothing yet')}</h3><span>${t('Vos avis, vos photos et vos corrections apparaîtront ici.','Your reviews, photos and corrections will show here.')}</span></div>`}</div><div style="height:40px"></div>`;
};
async function rmFiles(b,p){p=p.filter(Boolean);if(!p.length)return;const {error}=await SBC.storage.from(b).remove(p);if(error)throw error}
/* avant la suppression du compte : ses fichiers partent aussi */
async function wipePhotos(){const m=await myLoad(true);if(!m)throw new Error('my_contributions');await rmFiles('depot',m.photos.filter(p=>p.status!=='accepted').map(p=>p.path));await rmFiles('photos',m.photos.map(p=>p.public_path))}

/* ---------- espace de contrôle, réservé à l'éditeur ---------- */
let MD={tab:'todo',l:null,fix:{},ko:false,busy:new Set,d:null,no:null};const MB={};
async function modPing(){if(!SBC||!SBUSER){MODN=null;return}try{const {data,error}=await SBC.rpc('mod_count');const o=MODN;MODN=error||data==null?null:data;if(o!==MODN&&LIVE&&!typing())render()}catch(e){}}
async function modLoad(){MD.ko=false;try{const {data,error}=await SBC.rpc('mod_list',{p_done:MD.tab==='done'});if(error)throw error;MD.l=data}catch(e){MD.l=null;MD.ko=true}if(cur().r==='modo')render()}
/* une ligne de la base, anciens envois compris, ramenée à {field, op, v, was, cid, text} */
function modN(x){
 const p=x.payload||{},o={field:p.field,op:x.kind==='confirm'?'confirm':'set',v:p.value,was:p.was,cid:x.coffee_id,text:''};
 if(x.kind==='coffee_seen'){o.field='coffee_add';o.v=cfPick(Object.assign({},p,{notes:String(p.notes||'').split(/[,;·]/).map(s=>s.trim()).filter(Boolean).slice(0,6)}))}
 else if(x.kind==='in_stock'){o.field='coffee';o.op='confirm'}
 else if(x.kind==='out_of_stock'){o.field='coffee';o.v={stock:'out'}}
 else if(x.kind==='hours'){o.field='hours';o.v=null;o.text=String(p.text||'')}
 else if(x.kind==='other'){if(p.type==='menu'){o.field='drinks';o.v=drinksIn(p);o.text=String(p.link||'')}else if(p.type==='place'){o.field='place';o.v={name:String(p.name||''),addr:String(p.addr||''),kind:p.kind,link:String(p.link||'')}}}
 if(!FD[o.field]){o.text=o.text||JSON.stringify(p).slice(0,400);o.field='note';o.v=null}
 if(MD.fix[x.id]!==undefined){o.v=MD.fix[x.id];o.fixed=true}
 o.f=FD[o.field];return o;
}
const modOk=n=>n.op==='confirm'||n.v!=null;
const modW=x=>x.account?t('Avec un compte','With an account'):t('Sans compte','No account');
const mBt=(a,k,id,la,i,c='',x='')=>`<button class="${c}" data-a="${a}" data-v="${k}" data-id="${esc(id)}"${MD.busy.has(k+id)?' disabled':''}${x}>${i?ic(I[i],17,2.3)+' ':''}${la}</button>`;
function modEd(x){
 const n=modN(x),co=n.cid?byId(n.cid):null,done=MD.tab==='done',isC=n.field==='coffee',ti=isC?esc(co?cName(co):n.cid||''):'';
 const was=n.op==='set'&&n.was!=null&&n.was!==''?`<div class="mdw"><small>${t('Avant','Before')}</small><div>${n.f.tx(n.was)}</div></div>`:'';
 const val=n.op==='confirm'?`<div class="ctv">${isC?t('Vu en rayon','Seen on the shelf'):t('Confirme ce qui est affiché','Confirms what is shown')}${!isC&&n.v!=null?' : '+n.f.tx(n.v):''}</div>`:`${was}<div class="mdw new"><small>${n.fixed?t('Votre version','Your version'):was?t('Après','After'):t('Proposé','Suggested')}</small><div>${n.v!=null?n.f.tx(n.v):`« ${esc(n.text)} »`}</div></div>`;
 const id=String(x.id);
 return `<div class="mdl" data-id="${id}"><div class="mdt"><b>${L(n.f.n)}</b>${ti?` <span>${ti}</span>`:''}</div>${val}${n.text&&n.v!=null?`<div class="sub">${linkTx(n.text)}</div>`:''}${x.review_note?`<div class="sub">${t('Motif : ','Reason: ')}${esc(x.review_note)}</div>`:''}
<div class="cta">${done?`${stP(x.status)}${mBt('modback','e',id,t('Remettre à vérifier','Back to check'),'')}`:`${modOk(n)||n.field==='note'?mBt('modyes','e',id,n.field==='note'?t('Lu','Read'):n.op==='confirm'?t('Valider','Approve'):t('Accepter','Accept'),'check','y'):''}${n.op==='set'&&n.f.ed&&n.field!=='note'?mBt('modfix','e',id,t('Retoucher','Adjust'),'pen'):''}${n.field==='note'?'':mBt('modno','e',id,t('Refuser','Decline'),'close','n')}`}</div></div>`;
}
function modPh(x){
 const id=x.id,u=MD.tab==='done'?(x.public_path?phU(x.public_path):''):(MB[id]||{}).u||'';
 if(MD.tab!=='done'&&!MB[id]&&SBC){MB[id]={};SBC.storage.from('depot').download(x.path).then(({data,error})=>{if(error||!data){MB[id]={ko:1}}else MB[id]={b:data,u:URL.createObjectURL(data)};if(cur().r==='modo')render()})}
 return `<div class="card mdc" data-id="${id}">${modHd(x,t('Photo de ','Photo by ')+esc(x.author))}${u?`<img class="mdp" src="${esc(u)}" alt="">`:(MB[id]||{}).ko?`<div class="sub">${t('Fichier supprimé par son auteur','File deleted by its author')}</div>`:MD.tab==='done'?'':'<span class="sk" style="height:200px"></span>'}${x.review_note?`<div class="sub">${t('Motif : ','Reason: ')}${esc(x.review_note)}</div>`:''}<div class="cta">${MD.tab==='done'?stP(x.status)+(x.status==='accepted'?mBt('modno','p',id,t('Retirer du site','Take down'),'close','n'):''):`${u?mBt('modyes','p',id,t('Publier','Publish'),'check','y'):''}${mBt('modno','p',id,t('Refuser','Decline'),'close','n')}`}</div></div>`;
}
const modHd=(x,l)=>{const s=SHOPS.find(z=>z.id===x.shop_id);return `<div class="mdh"><div>${s?`<button data-a="shop" data-id="${esc(s.id)}"><b>${esc(s.name)}</b></button>`:`<b>${esc(shN(x.shop_id))}</b>`}<small>${dj(s&&esc(cityOf(s)),l,ago((Date.now()-Date.parse(x.at))/3.6e6))}</small></div></div>`};
V.modo=()=>{
 const h=back(t('Contrôle des contributions','Contribution review'));
 if(!SBUSER)return h+`<div class="empty">${art('drink',104)}<h3>${t('Réservé à l’éditeur du site','For the site’s publisher only')}</h3><button class="btn pri" data-a="compte">${t('Se connecter','Sign in')}</button></div>`;
 const seg=`<div class="pad" style="padding-top:8px"><div class="seg" role="group">${[['todo',t('À vérifier','To check')+(MODN?' ('+MODN+')':'')],['done',t('Traités','Done')]].map(x=>`<button data-a="modtab" data-v="${x[0]}" aria-pressed="${MD.tab===x[0]}">${x[1]}</button>`).join('')}</div></div>`;
 if(MD.ko)return h+`<div class="empty">${art('drink',104)}<h3>${t('Accès impossible','No access')}</h3><span>${t('Cet espace est réservé à l’éditeur, ou la connexion est coupée.','This space is for the publisher only, or you’re offline.')}</span><button class="btn pri" data-a="modtab" data-v="${MD.tab}">${t('Réessayer','Try again')}</button></div>`;
 if(!MD.l){if(!MD.w){MD.w=1;setTimeout(()=>modLoad().then(()=>{MD.w=0}),0)}return h+seg+`<div class="pad" style="display:grid;gap:10px;padding-top:14px">${'<span class="sk" style="height:130px"></span>'.repeat(3)}</div>`}
 const l=MD.l,done=MD.tab==='done',G=[],by={};l.edits.forEach(x=>{const k=x.batch?x.batch+x.shop_id:'i'+x.id;if(!by[k])G.push(by[k]=[]);by[k].push(x)});
 const sec=(ti,a)=>a.length?`<section class="sec">${secH(ti+' ('+a.length+')')}<div class="mdg">${a.join('')}</div></section>`:'';
 const cl=l.claims.map(x=>{const s=SHOPS.find(z=>z.id===x.shop_id),dom=String(x.email).split('@')[1]||'',sd=s&&siteOk(s)?(()=>{try{return new URL(s.site).hostname.replace(/^www\./,'')}catch(e){return ''}})():'';return `<div class="card mdc" data-id="c${x.id}">${modHd(x,'')}<div class="ctv">${esc(x.email)}</div><div class="sub">${sd?dom===sd?t('Même domaine que le site de l’adresse.','Same domain as the place’s website.'):t('Domaine différent du site : ','Domain differs from the website: ')+linkTx(s.site):t('Aucun site connu pour comparer.','No known website to compare with.')}</div><div class="cta">${done?`<span class="pill ${x.status==='verified'?'p-new':'p-low'}">${x.status==='verified'?t('Accès donné','Access given'):t('Refusé','Declined')}</span>${mBt('modback','c',x.id,t('Remettre à vérifier','Back to check'),'')}`:mBt('modyes','c',x.id,t('Donner l’accès','Give access'),'check','y')+mBt('modno','c',x.id,t('Refuser','Decline'),'close','n')}</div></div>`});
 const rv=l.reviews.map(x=>`<div class="card mdc" data-id="r${x.id}">${modHd(x,esc(x.author))}<div class="avt"><span class="avb">${+x.rating}</span><div><b>${+x.rating}/10</b><small>${dj(t('Visite : ','Visited ')+moF(x.visited),x.edited&&t('avis modifié','edited review'))}</small></div></div>${x.body?`<p class="mdb">${esc(x.body)}</p>`:`<div class="sub">${t('Note sans commentaire','Score without a comment')}</div>`}${x.review_note?`<div class="sub">${t('Motif : ','Reason: ')}${esc(x.review_note)}</div>`:''}<div class="cta">${done?stP(x.status)+mBt('modback','r',x.id,t('Remettre à vérifier','Back to check'),''):mBt('modyes','r',x.id,t('Publier','Publish'),'check','y')+mBt('modno','r',x.id,t('Refuser','Decline'),'close','n')}</div></div>`);
 const ed=G.map(g=>{const x=g[0],k=g.filter(y=>modOk(modN(y))).length;return `<div class="card mdc" data-id="g${x.id}">${modHd(x,modW(x)+(x.ok||x.ko?t(` · ${x.ok} acceptées, ${x.ko} refusées`,` · ${x.ok} accepted, ${x.ko} declined`):''))}${g.map(modEd).join('')}${!done&&k>1?`<button class="btn pri" data-a="modall" data-id="${x.id}" style="width:100%;height:46px">${t('Tout accepter','Accept all')} (${k})</button>`:''}</div>`});
 const body=sec(t('Avis','Reviews'),rv)+sec(t('Photos','Photos'),l.photos.map(modPh))+sec(t('Fiches','Listings'),ed)+sec(t('Demandes de gestion','Management requests'),cl);
 return h+seg+(body||`<div class="empty">${art('drink',116)}<h3>${done?t('Rien pour l’instant','Nothing yet'):t('Tout est à jour','All caught up')}</h3><span>${done?t('Vos décisions apparaîtront ici.','Your decisions will show here.'):t('Les prochains envois des visiteurs apparaîtront ici.','New visitor contributions will show here.')}</span></div>`)+'<div style="height:40px"></div>';
};
const NOY={r:[['Hors sujet','Off topic'],['Propos injurieux ou discriminatoires','Abusive or discriminatory language'],['Publicité ou conflit d’intérêts','Advertising or conflict of interest'],['Données personnelles d’un tiers','Someone else’s personal data'],['Ne semble pas décrire une vraie visite','Doesn’t seem to describe a real visit']],p:[['Personne reconnaissable','Recognisable person'],['Floue ou trop sombre','Blurry or too dark'],['Hors sujet','Off topic'],['Semble venir d’un autre site','Seems to come from another website']],e:[['Impossible à vérifier','Can’t be verified'],['Contredit par une source officielle','Contradicted by an official source'],['Information déjà à jour','Already up to date'],['Hors sujet','Off topic']]};
const modFind=(k,id)=>MD.l&&MD.l[{e:'edits',r:'reviews',p:'photos',c:'claims'}[k]].find(x=>String(x.id)===String(id));
const modGone=(k,id)=>{const n={e:'edits',r:'reviews',p:'photos',c:'claims'}[k];if(MD.l)MD.l[n]=MD.l[n].filter(x=>String(x.id)!==String(id));if(MD.tab==='todo'&&MODN)MODN--;RV_drop()};
const RV_drop=()=>Object.keys(RV).forEach(k=>delete RV[k]);
const rpc=async(f,a)=>{const {error}=await SBC.rpc(f,a);if(error)throw error};
/* position de la nouvelle adresse (Base Adresse Nationale) */
async function geoOf(v){try{const r=await fetch('https://data.geopf.fr/geocodage/search?index=address&limit=1&q='+encodeURIComponent(v.addr)),j=await r.json(),f=j.features&&j.features[0];if(f&&f.properties.score>.55)return {addr:v.addr,lat:Math.round(f.geometry.coordinates[1]*1e6)/1e6,lng:Math.round(f.geometry.coordinates[0]*1e6)/1e6}}catch(e){}return null}
async function modSet(k,id,st,note){
 const x=modFind(k,id);if(!x||MD.busy.has(k+id))return false;MD.busy.add(k+id);if(cur().r==='modo')render();let ok=false;
 try{
  if(k==='r')await rpc('mod_review',{p_id:x.id,p_status:st,p_at:x.at,p_note:note||null});
  else if(k==='c')await rpc('mod_claim',{p_id:x.id,p_status:st==='accepted'?'verified':st});
  else if(k==='e'){
   let up=null;const n=modN(x);
   if(st==='accepted'&&!['place','note'].includes(n.field)){
    let v=n.op==='confirm'?null:n.v;
    if(n.field==='addr'&&v){v=await geoOf(v);if(!v){toast(t('Adresse introuvable sur la carte : retouchez-la avant d’accepter','Address not found on the map: adjust it before accepting'));throw null}}
    up={field:n.field,action:n.op,coffee_id:n.cid?String(n.cid).split('@')[0]:null,value:v};
   }
   await rpc('mod_edit',{p_id:x.id,p_status:st,p_update:up,p_note:note||null});if(st==='pending')delete MD.fix[x.id];
  }else if(k==='p'){
   if(st==='accepted'){
    /* on publie exactement l'image affichée, réenregistrée sans données cachées */
    const p=await shrink(MB[id].b),path=String(x.shop_id).replace(/[^\w-]/g,'_')+'/'+uid4()+'.jpg',{error}=await SBC.storage.from('photos').upload(path,p.b,{contentType:'image/jpeg',cacheControl:'31536000'});if(error)throw error;
    try{await rpc('mod_photo',{p_id:id,p_status:'accepted',p_public_path:path})}catch(e){rmFiles('photos',[path]).catch(()=>{});throw e}
    rmFiles('depot',[x.path]).catch(()=>{});
   }else{if(x.public_path)await rmFiles('photos',[x.public_path]);await rpc('mod_photo',{p_id:id,p_status:'rejected',p_note:note||null});if(!x.public_path)rmFiles('depot',[x.path]).catch(()=>{})}
  }
  modGone(k,id);ok=true;
 }catch(e){if(e)toast(/not_found/.test(e.message||'')?t('Modifié entre-temps : la liste est rechargée','Changed in the meantime: the list is reloading'):t('Action impossible pour l’instant','Couldn’t do that right now'));if(e&&/not_found/.test(e.message||''))MD.l=null}
 MD.busy.delete(k+id);if(cur().r==='modo')render();return ok;
}

/* ---------- branchements ---------- */
{const o=sheetHTML;sheetHTML=function(k,id){
 if(k==='ct'&&CT)return ctSheet();if(k==='avis'&&AV)return avSheet();
 if(k==='vph'){const d=RV[id],p=d&&d.p[sheet.i||0];if(!p)return {t:'',b:''};return {t:t('Photo de ','Photo by ')+esc(p.author),s:dF(p.published_at),b:`<img class="vphx" src="${esc(phU(p.public_path))}" alt="" width="${+p.w}" height="${+p.h}">`,f:d.p.length>1?`<button class="btn sec2" data-a="vphn" data-v="-1" style="flex:1">${t('Précédente','Previous')}</button><button class="btn sec2" data-a="vphn" data-v="1" style="flex:1">${t('Suivante','Next')}</button>`:''}}
 if(k==='modfix'){const n=modN(modFind('e',id));return {t:t('Retoucher avant d’accepter','Adjust before accepting'),s:L(n.f.n),b:(n.text?`<div class="sub">« ${esc(n.text)} »</div>`:'')+`<div class="cte">${n.f.ed(MD.d)}</div>`,f:`<button class="btn pri" data-a="modfixok" data-id="${esc(id)}" style="flex:1">${t('Enregistrer','Save')}</button>`}}
 if(k==='modno'&&MD.no){const c=MD.no.k==='c'?[]:NOY[MD.no.k];return {t:MD.no.k==='p'&&MD.tab==='done'?t('Retirer cette photo ?','Take this photo down?'):t('Refuser','Decline'),b:`<p class="sub" style="margin:0">${t('Le motif est visible par son auteur dans « Mes contributions ».','The author sees the reason in “My contributions”.')}</p><div class="chips">${c.map((x,i)=>`<button class="chip" data-a="modwhy" data-v="${i}" aria-pressed="${MD.no.i===i}" style="white-space:normal;height:auto;min-height:40px;text-align:left">${L(x)}</button>`).join('')}</div>`,f:`<button class="btn sec2" data-a="close">${t('Annuler','Cancel')}</button><button class="btn rstb2" data-a="modnogo" style="flex:1"${MD.no.i==null?' disabled':''}>${t('Refuser','Decline')}</button>`}}
 return o(k,id);
}}
{const o=V.profile;V.profile=a=>{const ac=accCard();return o(a).replace('</header>'+ac,()=>'</header>'+(MODN!=null?`<button class="tbtn${MODN?' new':''}" data-a="go" data-v="modo" style="max-width:720px"><span class="cti">${ic(I.shield,24)}</span><span class="tt"><b>${t('Contrôle des contributions','Contribution review')}</b><small>${MODN?pl(MODN,t('envoi','item'),'item')+' '+t('à vérifier','to check'):t('Tout est à jour','All caught up')}</small></span><span class="tg2">${t('Ouvrir','Open')}</span></button>`:'')+ac+(SBUSER?`<button class="tbtn" data-a="go" data-v="envois" style="max-width:720px"><span class="cti">${ic(I.pen,24)}</span><span class="tt"><b>${t('Mes contributions','My contributions')}</b><small>${t('Avis, photos et corrections envoyés','Reviews, photos and corrections sent')}</small></span><span class="tg2">${t('Voir','See')}</span></button>`:''))}}
{const o=onAuth;onAuth=e=>{
 if(e==='SIGNED_IN'&&SBUSER){modPing();const id=NEXT;NEXT=null;if(id&&ACC.sent)setTimeout(()=>avOpen(id,NEXTR),900)}
 if(e==='SIGNED_OUT'){MY=null;Object.keys(MPH).forEach(k=>{if(MPH[k].u)URL.revokeObjectURL(MPH[k].u);delete MPH[k]});MODN=null;MD.l=null;MD.fix={};NEXT=null}
 if(o)o(e);
}}
{const o=authReturn;authReturn=async function(){await o();if(SBUSER){modPing();if(cur().r==='modo'||cur().r==='envois'||cur().r==='follow'){MD.l=null;render()}}}}
/* à l'ouverture du carnet, l'état des avis est relu : ils ont pu être acceptés entre-temps */
{const o=setTab;setTab=function(v,...a){o(v,...a);if(v==='follow'&&MY){const b=JSON.stringify(MY);myLoad(true).then(x=>{if(x&&JSON.stringify(x)!==b&&cur().r==='follow')render()})}}}
{const o=A.compte;A.compte=e=>{if(e)NEXT=null;o(e)}}
{const o=A.go;A.go=e=>{if(e.dataset.v==='modo')MD.l=null;if(e.dataset.v==='envois')MY=null;o(e)}}
Object.assign(A,{
 ct:e=>{if(!ONLINE)return offline();ctOpen(e.dataset.id,e.dataset.k)},
 cted:e=>{if(CT.ed&&!ctCommit())return;ctEdit(e.dataset.id);renderSheet();ctSee(CT.ed,true)},
 ctno:()=>{CT.ed=CT.d=null;renderSheet()},
 ctyes:()=>{const k=CT.ed;if(ctCommit()){renderSheet();ctSee(k)}},
 ctok:e=>{CT.m[e.dataset.id]={op:'ok'};renderSheet()},
 ctout:e=>{CT.m[e.dataset.id]={op:'out'};renderSheet()},
 ctundo:e=>{delete CT.m[e.dataset.id];renderSheet()},
 ctshutdown:()=>{CT.m.closed={op:'set',v:true};renderSheet()},
 ctall:()=>{CT.all=true;renderSheet()},
 ctnew:()=>{if(CT.ed&&!ctCommit())return;ctEdit('new:'+(++CT.n));renderSheet();ctSee(CT.ed,true)},
 ctcut:e=>{const d=edD().d[+e.dataset.id];if(d.r.length>1)d.r=[[d.r[0][0],d.r[d.r.length-1][1]]];else d.r.push(['','']);renderSheet()},
 ctshut:e=>{const d=edD().d[+e.dataset.id];d.c=!d.c;renderSheet()},
 ctcopy:()=>{const D=edD();D.d=D.d.map(()=>JSON.parse(JSON.stringify(D.d[0])));renderSheet()},
 ctsvc:e=>{const D=edD(),k=e.dataset.v;D.v=D.v.includes(k)?D.v.replace(k,''):D.v+k;renderSheet()},
 ctkind:e=>{edD().v=e.dataset.v;renderSheet()},
 ctsend:async e=>{
  if(!ctCommit())return;if(!ctN()){renderSheet();return}const b=uid4(),id=CT.id;e.disabled=true;
  const rows=Object.entries(CT.m).map(([k,m])=>{const f=ctF(k),cu=ctCur(k),p={field:f};let was=cu;if(f==='coffee'&&m.op==='set'){was={};Object.keys(m.v).forEach(i=>{if(cu[i]!=null)was[i]=cu[i]})}
   if(m.op==='ok'){if(f!=='coffee')p.value=cu}else{p.value=m.op==='out'?{stock:'out'}:m.v;if(was!=null&&m.op!=='out')p.was=was}
   return {kind:m.op==='ok'?'confirm':'edit',shop_id:id,coffee_id:k.startsWith('c:')?k.slice(2):null,payload:p,batch:b}});
  if(await contribute(rows)){CT=null;closeSheet();toast(t('Merci ! Torréo vérifie avant de publier','Thanks! Torréo checks before publishing'));modPing()}else if(sheet&&sheet.k==='ct')renderSheet();
 },
 avis:e=>{if(!ONLINE)return offline();avOpen(e.dataset.id,+e.dataset.v||0)},
 avgo:()=>$('#main .avs')?.scrollIntoView({behavior:CALM()?'auto':'smooth',block:'start'}),
 avn:e=>{AV.r=+e.dataset.v;renderSheet();fx('.avw b','fx-pop')},
 avpx:e=>{const p=AV.ph.splice(+e.dataset.v,1)[0];URL.revokeObjectURL(p.u);if(p.up)rmFiles('depot',[SBUSER.id+'/'+p.id+'.jpg']).catch(()=>{});renderSheet()},
 jrall:()=>{S.jrAll=true;render()},
 avsend:()=>{if(!AV.busy)avSend()},
 avall:e=>{RV[e.dataset.id].all=true;render()},
 vph:e=>{openSheet('vph',e.dataset.id);sheet.i=+e.dataset.v;renderSheet()},
 vphn:e=>{const n=RV[sheet.id].p.length;sheet.i=((sheet.i||0)+(+e.dataset.v)+n)%n;renderSheet()},
 envois:()=>{closeSheet();nav('envois')},
 envdel:e=>{MD.del={k:e.dataset.v,id:e.dataset.id};ask(t('Supprimer cette contribution\u00a0?','Delete this contribution?'),t('Elle disparaît du site et de votre compte.','It disappears from the site and your account.'),'envdelgo',t('Supprimer','Delete'))},
 envdelgo:e=>accBusy(e,async()=>{const {k,id}=MD.del;if(k==='p'){const p=MY.photos.find(x=>x.id===id);if(p){await rmFiles('photos',[p.public_path]);if(p.status!=='accepted')await rmFiles('depot',[p.path])}await rpc('delete_my_photo',{p_id:id})}else await rpc('delete_my_review',{p_id:+id});A.resetno();RV_drop();await myLoad(true);render();toast(t('Contribution supprimée','Contribution deleted'))}),
 modtab:e=>{MD.tab=e.dataset.v;MD.l=null;MD.ko=false;render();modPing()},
 modyes:e=>modSet(e.dataset.v,e.dataset.id,'accepted').then(ok=>{if(ok)toast(t('Accepté','Accepted'))}),
 modall:async e=>{const x=modFind('e',e.dataset.id);if(!x)return;e.disabled=true;const g=MD.l.edits.filter(y=>y.batch===x.batch&&y.shop_id===x.shop_id&&modOk(modN(y)));let n=0;for(const y of g)if(await modSet('e',y.id,'accepted'))n++;if(n)toast(pl(n,t('envoi accepté','item accepted'),'item').replace('envoi acceptés','envois acceptés'))},
 modback:e=>modSet(e.dataset.v,e.dataset.id,'pending').then(ok=>{if(ok){toast(t('Remis à vérifier','Back in the list'));modPing()}}),
 modno:e=>{const k=e.dataset.v;MD.no={k,id:e.dataset.id,i:k==='c'?0:null};openSheet('modno')},
 modwhy:e=>{MD.no.i=+e.dataset.v;renderSheet()},
 modnogo:()=>{const n=MD.no,w=NOY[n.k]&&NOY[n.k][n.i];closeSheet();modSet(n.k,n.id,'rejected',w?w[0]:'').then(ok=>{if(ok)toast(t('Refusé','Declined'))})},
 modfix:e=>{const n=modN(modFind('e',e.dataset.id));let v=n.v;if(n.field==='coffee'){const c=n.cid&&byId(n.cid);v=Object.assign(c?cfOf(c):{},v)}MD.d=n.f.ini(v);openSheet('modfix',e.dataset.id)},
 modfixok:e=>{const x=modFind('e',e.dataset.id),n=modN(x);let v;try{v=n.f.out(MD.d)}catch(b){if(!(b instanceof Bad))throw b;toast(b.message);return}if(n.field==='coffee'){const c=n.cid&&byId(n.cid);if(c)v=cfDiff(cfOf(c),v)}MD.fix[x.id]=v;closeSheet();render()}
});
