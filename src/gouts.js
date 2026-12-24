/* ================= Quiz « Mes goûts » et score « pour vous » =================
   Sept questions en images. Réponses dans S.prefs : brew, milk, ar (arômes aimés), no (à éviter), viv, adv, proc, budget, decaf.
   method et fam en sont déduits, pour les filtres. Une question laissée sans réponse ne compte pas dans le score. */
const AR=[['baies','Fruits rouges','Berries','Fraise, cassis','Strawberry, currant'],['agrumes','Agrumes','Citrus','Orange, citron','Orange, lemon'],['verger','Fruits du verger','Orchard fruit','Pêche, pomme','Peach, apple'],
 ['tropic','Fruits exotiques','Tropical fruit','Ananas, mangue','Pineapple, mango'],['floral','Fleurs et thé','Floral and tea','Jasmin, bergamote','Jasmine, bergamot'],['choco','Chocolat','Chocolate','Cacao, chocolat noir','Cocoa, dark chocolate'],
 ['noix','Fruits à coque','Nuts','Noisette, amande','Hazelnut, almond'],['sucre','Caramel et miel','Caramel and honey','Caramel, vanille','Caramel, vanilla'],['epices','Épices et bois','Spice and wood','Cannelle, tabac','Cinnamon, tobacco']];
const ARK=AR.map(a=>a[0]),arN=k=>{const a=AR.find(x=>x[0]===k);return t(a[1],a[2])};
const ARX={baies:/fraise|framboise|myrtille|cassis|\bmures?\b|groseille|cranberry|canneberge|cerise|griotte|fruits? (rouge|noir)s?|\bbaies?\b|grenad|airelle|sureau|fruits? des bois/,agrumes:/agrume|citron(?!nelle)|orange(?!r)|mandarine|clementine|pamplemousse|bergamote|yuzu|kumquat|zeste|earl grey|\blime\b|pomelo/,
 verger:/peche|abricot|prune|mirabelle|nectarine|quetsche|pomme|poire|coing|raisin|figue|datte|fruits? (jaune|blanc)s?|fruits? a noyau|rhubarbe/,tropic:/tropica|exotique|ananas|mangue|passion|goyave|papaye|litchi|coco(?!a)|banane|kiwi|melon|pasteque|maracuja|tamarin|fruit du dragon|physalis/,
 floral:/fleur|floral|jasmin|\brose\b|lavande|violette|hibiscus|camomille|chevrefeuille|\bthe\b|earl grey|bergamote|citronnelle|verveine|sencha|rooibos|pivoine|coquelicot/,choco:/chocolat|cacao|brownie/,
 noix:/noisette|amande|\bnoix\b(?! de coco)|praline|cacahuete|arachide|nougat|macadamia|cajou|pecan|pistache|fruits? (secs?|a coque)|biscuit|cereale|malt|pain (grille|toaste)|brioche|pralin|massepain|speculoos|amaretto/,sucre:/caramel|toffee|sucre|miel|panela|vanille|melasse|cassonade|sirop|gourmand|confiture de lait|guimauve|rapadura/,
 epices:/epice|cannelle|cardamome|poivre|gingembre|girofle|muscade|reglisse|\banis|tabac|cuir|cedre|boise|fume|piment|terreux|curcuma|tonka|eucalyptus|\brhum\b|cognac|whisky/};
/* tendances connues des origines : elles ne servent, à petit poids, que pour les cafés sans notes publiées */
const ORA={'Éthiopie':{floral:1,agrumes:.7,baies:.5},Kenya:{baies:1,agrumes:.7},Rwanda:{agrumes:.6,floral:.5,baies:.5},Burundi:{agrumes:.6,baies:.6},Colombie:{sucre:.8,choco:.5,agrumes:.4},'Brésil':{noix:1,choco:1,sucre:.5},Guatemala:{choco:.9,sucre:.6},Mexique:{noix:.7,choco:.8},'Pérou':{choco:.6,sucre:.6},Honduras:{choco:.6,sucre:.7},Nicaragua:{choco:.7,noix:.5},Salvador:{sucre:.8,choco:.7},'Costa Rica':{sucre:.7,verger:.5},Inde:{epices:1,choco:.5},'Indonésie':{epices:1,choco:.5},Panama:{floral:.8,agrumes:.5}};
const ARV={agrumes:1,baies:.65,floral:.5,tropic:.6,verger:.4,choco:-.7,noix:-.7,sucre:-.4,epices:-.4},ORV={'Éthiopie':.5,Kenya:.7,Rwanda:.45,Burundi:.45,Panama:.4,'Brésil':-.55,Inde:-.7,'Indonésie':-.7,Cuba:-.6,Vietnam:-.8};
const BRW=[['v60','v60','Filtre','Filter','V60, Chemex, cafetière','V60, Chemex, drip'],['piston','piston','Piston','French press','Tout en corps','Full-bodied'],['aeropress','aeropress','AeroPress','AeroPress','Rapide, net','Quick, clean'],['espresso','espresso','Espresso','Espresso','Machine','Machine'],['moka','moka','Moka','Moka pot','Cafetière italienne','Stovetop'],['coldbrew','coldbrew','Cold brew','Cold brew','Infusé à froid','Steeped cold']],BRE=['espresso','moka'];
const nrmA=s=>norm(s).replace(/(pamplemousse|pomelo|poivre|baies?) roses?/g,'$1');
const noteK=n=>{const s=nrmA(n);return ARK.filter(k=>ARX[k].test(s))};
let FT={c:null,m:new Map()};
/* portrait d'un café : arômes de ses notes, vivacité et originalité estimées */
function feat(c){
 if(FT.c!==C)FT={c:C,m:new Map()};let f=FT.m.get(c.id);if(f)return f;
 const by=(c.notes||[]).map(n=>[n,noteK(n)]).filter(x=>x[1].length),w={};by.forEach(x=>x[1].forEach(k=>{w[k]=(w[k]||0)+1/by.length}));
 const fruit=(c.notes||[]).some(n=>/^fruit(e|s)?$/.test(norm(n)))||undefined,p=norm(c.proc||''),x=norm([c.proc,c.name].join(' ')),ks=Object.keys(w);
 let v=null;const o=ORV[c.co];if(ks.length){const sw=ks.reduce((a,k)=>a+w[k],0);v=ks.reduce((a,k)=>a+w[k]*ARV[k],0)/sw;if(o!=null)v=v*.8+o*.2}else if(o!=null)v=o*.6;
 if(v!=null){if(/moussonne/.test(p))v-=.4;else if(/^lave/.test(p))v+=.08;v=Math.max(-1,Math.min(1,v))}
 const adv=/anaerobi|co-?ferment|carbonique|choc thermique|fermentation|levure|koji|infuse|impregne/.test(x)?1:/geisha|gesha|sidra|wush|pacamara|laurina|sudan rume/.test(norm(c.var||'')+' '+x)?.75:/honey|nature|semi-lave|depulpe/.test(p)?.5:/^lave|moussonne/.test(p)||c.co==='Assemblage'?.05:null;
 f={by,w,ks,fruit,v,adv,or:ORA[c.co]||null};FT.m.set(c.id,f);return f;
}
const TNEW={brew:null,milk:null,ar:null,no:[],viv:null,adv:null},TNIL={method:null,fam:[],proc:[],budget:152,decaf:false,brew:[],milk:null,ar:[],no:[],viv:null,adv:null};
/* réponses en cours ; les réglages d'avant le quiz sont repris tels quels */
function tp(){
 if(!S.tasteSet)return Object.assign({},TNIL,{radius:S.prefs.radius});
 const p=Object.assign({},TNEW,S.prefs);
 if(!p.ar)p.ar=ARK.filter(k=>[['Fruité',['baies','agrumes','verger','tropic']],['Floral',['floral']],['Chocolaté',['choco','noix']],['Caramel',['sucre']]].some(x=>(p.fam||[]).includes(x[0])&&x[1].includes(k)));
 p.old=!p.brew;if(!p.brew)p.brew=p.method==='Filtre'?['v60']:p.method==='Espresso'?['espresso']:[];p.no=p.no||[];return p;
}
function cleanTaste(p){
 const l=(a,K)=>Array.isArray(a)?K.filter(k=>a.includes(k)):null,n=(v,K)=>K.includes(v)?v:null,ar=l(p.ar,ARK);
 return {brew:l(p.brew,BRW.map(b=>b[0])),milk:n(p.milk,['non','oui','deux']),ar,no:(l(p.no,ARK)||[]).filter(k=>!(ar||[]).includes(k)),viv:n(p.viv,[-1,0,1]),adv:n(p.adv,[0,1,2])};
}
function setTaste(o){
 const p=Object.assign(tp(),o);delete p.old;S.tasteSet=true;
 const e=p.brew.filter(b=>BRE.includes(b)).length;p.method=!p.brew.length||(e&&e<p.brew.length)?null:e?'Espresso':'Filtre';
 p.fam=FAMS.filter(f=>({'Fruité':['baies','agrumes','verger','tropic'],Floral:['floral'],'Chocolaté':['choco','noix'],Caramel:['sucre']})[f].some(k=>p.ar.includes(k)));
 S.prefs=p;save();
}
let SCK=[],SCM=new Map();
/* de 5 à 98. Chaque réponse pèse son poids ; ce que l'on ignore d'un café ne lui donne ni ne lui retire de points. */
function score(c){
 if(SCK[0]!==S.prefs||SCK[1]!==S.tasteSet||SCK[2]!==C||SCK[3]!==C.length){SCK=[S.prefs,S.tasteSet,C,C.length];SCM=new Map()}
 let r=SCM.get(c.id);if(r!=null)return r;
 const p=tp(),f=feat(c);let g=0,W=0,pen=0;const add=(w,v)=>{W+=w;g+=w*v};
 if(p.method){const v=c.uu?0:c.use===p.method?1:c.use==='Omni'?.85:-1;add(14,v);if(v<0)pen+=14}
 if(p.ar.length){
  const L=p.ar.filter(k=>f.w[k]),fr=['baies','agrumes','verger','tropic'].some(k=>p.ar.includes(k));let v;
  if(f.by.length){const sh=f.by.filter(x=>x[1].some(k=>p.ar.includes(k))).length/f.by.length;v=L.length?.4+.45*sh+(L.length>1?.15:0):f.fruit&&fr?.3:-.7}
  else v=f.fruit&&fr?.5:f.or?.3*Math.max(0,...p.ar.map(k=>f.or[k]||0)):0;
  add(34,v)}
 if(p.no.length)pen+=f.by.length?26*f.by.filter(x=>x[1].some(k=>p.no.includes(k))).length/f.by.length:f.or?6*Math.max(0,...p.no.map(k=>f.or[k]||0)):0;
 if(p.viv!=null)add(16,f.v==null?0:(1-1.7*Math.abs([-.6,.05,.65][p.viv+1]-f.v))*(f.by.length?1:.5));
 if(p.adv!=null)add(14,f.adv==null?0:1-1.9*Math.abs([.05,.5,1][p.adv]-f.adv));
 if(p.milk==='oui')add(8,f.v==null?0:Math.max(-1,Math.min(1,-f.v*1.5)));
 if(p.proc.length)add(12,!c.proc?0:p.proc.includes(c.pb||c.proc)?1:-.5);
 if(p.budget<150&&c.price>0&&!c.gu){const o=kgP(c)/p.budget;if(o>1)pen+=Math.min(30,8+(o-1)*45)}
 if(p.decaf){if(c.dec)add(12,1);else pen+=35}else if(S.tasteSet&&c.dec)pen+=6;
 r=Math.round(Math.max(5,Math.min(98,52+46*g/Math.max(40,W)-pen)));SCM.set(c.id,r);return r;
}
/* les raisons, toutes tirées de la fiche du café */
function why(c){
 const p=tp(),f=feat(c),o=f.by.filter(x=>x[1].some(k=>p.ar.includes(k))).map(x=>noteN(x[0])).slice(0,3);
 if(p.method&&!c.uu&&(c.use===p.method||c.use==='Omni'))o.push(p.method==='Filtre'?t('pour filtre','for filter'):t('pour espresso','for espresso'));
 if(c.proc&&(p.proc.includes(c.pb||c.proc)||(p.adv===2&&f.adv>=.75)||(p.adv===1&&f.adv===.5)))o.push(String(procN(c.proc)).toLowerCase());
 if(p.decaf&&c.dec)o.push(t('déca','decaf'));
 if(p.budget<150&&c.price>0&&!c.gu&&kgP(c)<=p.budget)o.push(t('dans votre budget','within your budget'));
 return o;
}
/* score affiché dans la liste triée « Pour vous » */
const scPill=c=>S.sort==='score'&&S.tasteSet?`<span class="pill p-new">${t(score(c)+NB+'% pour vous',score(c)+'% match')}</span>`:'';
const whyBox=c=>{if(!S.tasteSet)return'';const s=score(c),w=why(c);return s<70||!w.length?'':`<button class="fyw" data-a="taste"><b>${t(s+NB+'% pour vous',s+'% match')}</b><span>${esc(w.join(' · '))}</span></button>`};
/* nom du profil : deux mots justes, tirés des réponses */
function tasteName(){
 const p=tp(),n=K=>p.ar.filter(k=>K.includes(k)).length,G=[[n(['baies','agrumes','verger','tropic']),'Fruité','Fruity'],[n(['floral']),'Floral','Floral'],[n(['choco','noix','sucre']),'Gourmand','Indulgent'],[n(['epices']),'Épicé','Spicy']].filter(x=>x[0]).sort((a,b)=>b[0]-a[0]);
 if(p.ar.length>=7)return t('Curieux de tout','Curious about everything');
 const a=G.slice(0,2).map(x=>t(x[1],x[2])),v=p.viv==null?'':[t('rond','round'),t('équilibré','balanced'),t('vif','bright')][p.viv+1],b=p.adv===2?t('audacieux','bold'):'';
 const w=(a.length?a.length>1&&(v||b)?[a[0]]:a:[]).concat(v||[],b||[]).slice(0,3);
 if(!w.length)return t('Ouvert à tout','Open to anything');
 const s=w.map((x,i)=>i?x.toLowerCase():x[0].toUpperCase()+x.slice(1));return s.length<2?s[0]:s.slice(0,-1).join(', ')+t(' et ',' and ')+s[s.length-1];
}

/* ---------- les écrans ---------- */
const QZ={i:0,one:false,t:0,d:1},QZN=7;
const VIV=[[-1,'rond','Rond et doux','Round and smooth','Peu d’acidité, une texture enveloppante','Low acidity, a coating texture'],[0,'equi','Équilibré','Balanced','Un peu des deux','A bit of both'],[1,'vif','Vif et fruité','Bright and juicy','Une acidité fraîche, comme un fruit mûr','A fresh acidity, like ripe fruit']];
const ADV=[[0,'beans','Les classiques','The classics','Assemblages et cafés lavés, au goût familier','Blends and washed coffees, familiar taste'],[1,'curieux','Un peu de nouveauté','A little novelty','Cafés nature et honey, plus fruités','Natural and honey coffees, fruitier'],[2,'audace','Surprenez-moi','Surprise me','Fermentations poussées, arômes inattendus','Advanced fermentation, unexpected flavours']];
const MLK=[['non','noir','Noir','Black','Pour goûter le café seul','To taste the coffee on its own'],['oui','drink','Avec du lait','With milk','Cappuccino, flat white, latte','Cappuccino, flat white, latte'],['deux','duo2','Les deux','Both','Selon l’envie','Depends on the mood']];
const qT=(k,v,a,on,n,s,i)=>`<button class="qo" style="--i:${i}" data-a="qz" data-k="${k}" data-v="${v}" aria-pressed="${on}"><span class="qa">${art(a,92)}</span><span class="qx2"><b>${n}</b>${s?`<small>${s}</small>`:''}</span><span class="qck" aria-hidden="true">${ic(I.check,14,3.2)}</span></button>`;
const qL=(k,A,v)=>`<div class="ql">${A.map((x,i)=>qT(k,x[0],x[1],v===x[0],t(x[2],x[3]),t(x[4],x[5]),i)).join('')}</div>`;
function qStep(i){
 const p=tp(),H=(h,s,b)=>`<h3 id="qzh" tabindex="-1">${h}</h3>${s?`<p class="sub">${s}</p>`:''}${b}`,many=t('Plusieurs réponses possibles.','Pick as many as you like.');
 if(i===0)return H(t('Comment préparez-vous votre café ?','How do you brew your coffee?'),many,`<div class="qg">${BRW.map((b,j)=>qT('brew',b[0],b[1],p.brew.includes(b[0]),t(b[2],b[3]),t(b[4],b[5]),j)).join('')}</div>`);
 if(i===1)return H(t('Noir ou avec du lait ?','Black or with milk?'),'',qL('milk',MLK,p.milk));
 if(i===2)return H(t('Qu’aimez-vous retrouver dans la tasse ?','What do you like to find in the cup?'),many,`<div class="qg">${AR.map((a,j)=>qT('ar',a[0],a[0],p.ar.includes(a[0]),t(a[1],a[2]),t(a[3],a[4]),j)).join('')}</div>`);
 if(i===3)return H(t('Et qu’est-ce que vous évitez ?','And what do you avoid?'),t('Ces cafés passeront après les autres.','These coffees will rank after the others.'),`<div class="qg no">${AR.filter(a=>!p.ar.includes(a[0])).map((a,j)=>qT('no',a[0],a[0],p.no.includes(a[0]),t(a[1],a[2]),t(a[3],a[4]),j)).join('')}</div>`);
 if(i===4)return H(t('Quel caractère en bouche ?','What character do you like?'),'',qL('viv',VIV,p.viv));
 if(i===5)return H(t('Classique ou aventure ?','Classic or adventurous?'),'',qL('adv',ADV,p.adv));
 return H(t('Derniers détails','Final touches'),'',`<div class="fld"><label for="budget">${t('Budget max pour un paquet de 250 g','Max budget for a 250 g bag')}</label><input id="budget" style="--v:${rgV(p.budget/4,8,38)}" type="range" min="8" max="38" step="1" value="${Math.round(p.budget/4)}"><div class="rg-v"><span>${eur(8).replace(',00','')}</span><b id="budv">${budT(p.budget)}</b><span>${eur(38).replace(',00','')}+</span></div></div>
<div class="fld"><span class="lb">${t('Un process préféré ? (facultatif)','A favourite process? (optional)')}</span><div class="chips">${PROCS.map(x=>`<button class="chip" data-a="qz" data-k="proc" data-v="${x}" aria-pressed="${p.proc.includes(x)}">${p.proc.includes(x)?ic(I.check,14,2.6):''}${procN(x)}</button>`).join('')}</div></div>
${tog('qz','decaf',p.decaf,t('Je bois surtout du déca','I mostly drink decaf'),t('Les décas passent en tête','Decafs come first'))}`);
}
/* les cafés qui correspondent le mieux : d'abord à moins de 30 km, un par adresse */
function tasteTop(){
 const A=all().filter(inRayon).map(c=>[c,score(c)]).filter(x=>x[1]>=70),pick=l=>{const sn={},o=[];l.sort((a,b)=>b[1]-a[1]||a[0].shop.dist-b[0].shop.dist).forEach(x=>{const k=x[0].shop.catalogFrom||x[0].s;if(o.length<3&&!sn[k]){sn[k]=1;o.push(x)}});return o};
 const nr=pick(A.filter(x=>x[0].shop.dist<=30)),far=nr.length>=3?nr:nr.concat(pick(A.filter(x=>x[0].shop.dist>30))).slice(0,3);
 return {n:new Set(A.map(x=>x[0].id.split('@')[0])).size,l:far};
}
function qRes(){
 const p=tp(),T=tasteTop(),br=p.brew[0]||'',im=p.ar.slice(0,3),tag=(k,x)=>x?`<button class="chip" data-a="qzed" data-v="${k}">${x}</button>`:'';
 return `<div class="qrs"><div class="qsc n${im.length}">${im.map((k,i)=>`<span class="qf f${i}">${art(k,78)}</span>`).join('')}<span class="qc">${art(p.milk==='oui'?'drink':'noir',150)}</span></div><p class="sub">${t('Votre profil','Your profile')}</p><h3 id="qzh" tabindex="-1">${tasteName()}</h3></div>
<div class="chips qtg">${tag(0,p.brew.map(b=>{const x=BRW.find(y=>y[0]===b);return t(x[2],x[3])}).join(', '))}${tag(1,p.milk?t(...MLK.find(m=>m[0]===p.milk).slice(2,4)):'')}${tag(2,p.ar.length>=7?t('Presque tous les arômes','Nearly every flavour'):p.ar.map(arN).join(', '))}${tag(3,p.no.length?t('Sans : ','No: ')+p.no.map(arN).join(', ').toLowerCase():'')}${tag(4,p.viv==null?'':t(...VIV[p.viv+1].slice(2,4)))}${tag(5,p.adv==null?'':t(...ADV[p.adv].slice(2,4)))}${tag(6,p.budget<150?t('Jusqu’à ','Up to ')+budT(p.budget):'')}${tag(6,p.proc.map(procN).join(', '))}${tag(6,p.decaf?t('Déca','Decaf'):'')}</div>
${LOADING?'':!T.l.length?(p.ar.length?'':`<div class="qtp" style="text-align:center"><p class="sub">${t('Choisissez quelques arômes pour découvrir les cafés qui vous ressemblent.','Pick a few flavours to find the coffees that suit you.')}</p><button class="btn sec2" data-a="qzed" data-v="2">${t('Choisir mes arômes','Pick my flavours')}</button></div>`):`<div class="qtp"><h4>${t('Pour commencer','To start with')}</h4><p class="sub">${t(`${T.n===1?'Un café en vente en France vous correspond':T.n.toLocaleString('fr-FR')+' cafés en vente en France vous correspondent'} à 70${NB}% ou plus.`,`${T.n.toLocaleString('en-GB')} ${T.n===1?'coffee':'coffees'} on sale in France match${T.n===1?'es':''} you at 70% or more.`)}</p><div class="rows">${T.l.map(([c,s],i)=>`<button class="row" style="--i:${i}" data-a="coffee" data-id="${esc(c.id)}"><span class="row-a" style="background:${tint(c)}">${bag(c,46)}</span><span class="row-b"><span class="row-n">${esc(cName(c))}</span><span class="row-m">${esc(c.shop.name)} · ${km(c.shop.dist)}</span><span class="row-t">${esc(why(c).join(' · '))}</span></span><span class="row-p"><b>${s}${NB}%</b><small>${pE(c)}</small></span></button>`).join('')}</div></div>`}`;
}
function qSheet(){
 const i=QZ.i,res=i>=QZN,p=tp(),em=[!p.brew.length,p.milk==null,!p.ar.length,!p.no.length,p.viv==null,p.adv==null,false][i];
 return {t:t('Mes goûts','My taste'),b:`${res||QZ.one?'':`<div class="qpr" role="img" aria-label="${t(`Question ${i+1} sur ${QZN}`,`Question ${i+1} of ${QZN}`)}">${Array.from({length:QZN},(x,j)=>`<i class="${j<i?'on':j===i?'on cu':''}"></i>`).join('')}</div>`}<div class="qz ${QZ.d<0?'bk':'fw'}" data-id="q${i}">${res?qRes():qStep(i)}</div>`,
  f:res?`<button class="btn sec2" data-a="qzed" data-v="r">${t('Refaire le quiz','Retake the quiz')}</button><button class="btn pri" data-a="qzsee">${t('Voir mes cafés','See my coffees')}</button>`:QZ.one?`<button class="btn pri" data-a="qzgo" data-v="${QZN}">${t('Enregistrer','Save')}</button>`:`${i?`<button class="btn sec2 qbk" data-a="qzgo" data-v="${i-1}" aria-label="${t('Question précédente','Previous question')}">${ic(I.back,20)}</button>`:''}<button class="btn pri" data-a="qzgo" data-v="${i+1}">${i===QZN-1?t('Voir mon profil','See my profile'):em?t('Passer','Skip'):t('Continuer','Continue')}</button>`};
}
function qGo(i){
 clearTimeout(QZ.t);if(i>=QZN&&!S.tasteSet){closeSheet();return}
 QZ.d=i<QZ.i?-1:1;QZ.i=i;if(i>=QZN)QZ.one=false;renderSheet();const b=$('#sheet .shb');if(b)b.scrollTop=0;$('#qzh')?.focus({preventScroll:true});
}
const sheetHTML2=sheetHTML;
sheetHTML=function(k,id){return k==='taste'?qSheet():sheetHTML2(k,id)};
/* Profil : le portrait, et l'entrée du quiz */
function tasteHTML(){
 const p=tp(),im=p.ar.slice(0,3);
 return `<button class="qcd" data-a="taste"><span class="qci">${art(im[0]||'taste',84)}</span><span class="qct"><b>${S.tasteSet?tasteName():t('Quel café est fait pour vous ?','Which coffee is made for you?')}</b><small>${S.tasteSet?(p.ar.length&&p.ar.length<7?esc(p.ar.map(arN).join(', ')):t('Voir le détail','See details')):t('Sept questions en images, une minute','Seven picture questions, one minute')}</small></span>${ic(I.chev,20)}</button>
<div class="fld"><span class="lb">${t('Rayon par défaut','Default radius')}</span><div class="seg" role="group">${RADS.map(r=>`<button data-a="rad" data-v="${r}" aria-pressed="${S.prefs.radius===r}">${r}${NB}km</button>`).join('')}</div></div>`;
}
Object.assign(A,{
 taste:()=>{QZ.i=S.tasteSet&&!tp().old?QZN:0;QZ.one=false;QZ.d=1;openSheet('taste')},
 rad:e=>{S.radSet=true;S.prefs=Object.assign({},S.prefs,{radius:+e.dataset.v});S.f.radius=+e.dataset.v;refit();render()},
 qz:e=>{const k=e.dataset.k,v=e.dataset.v,p=tp();clearTimeout(QZ.t);
  if(k==='decaf')setTaste({decaf:!p.decaf});
  else if(k==='milk'||k==='viv'||k==='adv'){setTaste({[k]:k==='milk'?v:+v});if(!QZ.one){const i=QZ.i;QZ.t=setTimeout(()=>{if(sheet&&sheet.k==='taste'&&QZ.i===i)qGo(i+1)},520)}}
  else{const o={[k]:tgl(p[k],v)};if(k==='ar')o.no=p.no.filter(x=>x!==v);setTaste(o)}
  renderSheet()},
 qzgo:e=>qGo(+e.dataset.v),
 qzed:e=>{QZ.one=e.dataset.v!=='r';qGo(e.dataset.v==='r'?0:+e.dataset.v)},
 qzsee:()=>{S.sort='score';S.q='';closeSheet();setTab('beans')}
});
