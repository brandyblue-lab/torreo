/* ================= Expérience : photo et vitrine, horaires, widgets de l'accueil, badges, apparence, micro-animations ================= */
Object.assign(I,{
 moon:'<path d="M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500z"/>',
 dice:'<rect x="4" y="4" width="16" height="16" rx="4.500"/><path d="M8.800 8.800v.1M15.200 8.800v.1M12 12v.1M8.800 15.200v.1M15.200 15.200v.1"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.600 2.200c-.8.4-1.100.9-1.100 1.800M12 16.700v.1"/>',
 sound:'<path d="M5 9.500v5h3l4.500 3.500V6L8 9.500zM16 9a4.500 4.500 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>',
 mute:'<path d="M5 9.500v5h3l4.500 3.500V6L8 9.500zM16 10l4 4M20 10l-4 4"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5.500H5a3 3 0 0 0 3.200 4M16 5.500h3a3 3 0 0 1-3.200 4M12 13v4M8.500 20h7M10 17h4v3h-4z"/>'
});
const CALM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- photo de devanture, ou vitrine dessinée ---------- */
const frontOf=s=>{const f=s.front;if(f&&!BADI.has(f.u))return f;return REMOTE_IMG&&s.photo&&!BADI.has(s.photo)?{u:s.photo,by:s.name,lic:'',src:siteOk(s)?s.site:'',k:'front'}:null};
const phK=P=>P.k==='rep'?t('Photo du quartier','Photo of the area'):P.k==='br'?t('Photo de l’enseigne','Brand photo'):'Photo';
const crd=P=>{const x=esc(phK(P)+t(' : ',': ')+(P.by||t('source','source'))+(P.lic?' · '+P.lic:''));return `<figcaption>${P.src?`<a href="${esc(P.src)}" target="_blank" rel="noopener">${x}</a>`:x}</figcaption>`};
function covKo(el){BADI.add(el.getAttribute('src'));const f=el.parentNode,s=shop(el.dataset.id);f.classList.remove('ph1');f.innerHTML=s?vitrine(s):''}
window.covKo=covKo;
/* une petite façade aux couleurs de l'adresse ; la lumière est allumée quand c'est ouvert */
function vitrine(s){
 const y=tyOf(s),on=s.open!==false,k=hsh(s.id),n=mapN(s).length>24?mapN(s).slice(0,23)+'…':mapN(s),fs=Math.min(15,Math.max(8.5,205/(n.length*.74))).toFixed(1),gl=on?'#F3D7A0':'#4B3829',gl2=on?'#E3B873':'#3B2B1F',ob=on?'#6B3F24':'#241810',c=s.col;
 const aw=Array.from({length:13},(_,i)=>`<path d="M${65+i*20} 74h20v17a10 10 0 0 1-20 0z" fill="${i%2?'#F6E9D3':c}"/>`).join('');
 const bags=(x,yy)=>[0,1,2,3].map(i=>`<g transform="translate(${x+i*21} ${yy-(i%2)*2})"><path d="M1 0h13l1.500 21h-16z" fill="${['#CDAA7D','#B8916A','#D8C2A0','#A2825F'][(k+i)%4]}"/><rect x="3" y="8" width="9" height="8" rx="1" fill="${LABC[(k+i*3)%8]}"/></g>`).join('');
 const cup=(x,yy)=>`<g transform="translate(${x} ${yy})"><path d="M0 0h24v9a9 9 0 0 1-9 9H9a9 9 0 0 1-9-9z" fill="#FBF5EA"/><path d="M24 3h3a4 4 0 0 1 0 8h-4" fill="none" stroke="#FBF5EA" stroke-width="2.500"/><path d="M-4 21h32" stroke="${ob}" stroke-width="2.500" stroke-linecap="round"/>${on?`<g class="stm" fill="none" stroke="#FFF9EC" stroke-width="1.800" stroke-linecap="round"><path d="M7 -5c-2-3 2-4 0-8"/><path d="M12 -5c-2-3 2-4 0-8"/><path d="M17 -5c-2-3 2-4 0-8"/></g>`:''}</g>`;
 const drum=(x,yy)=>`<g transform="translate(${x} ${yy})"><path d="M14-14l14 0-5 12h-4z" fill="#8A5A3A"/><rect width="42" height="24" rx="12" fill="${ob}"/><circle cx="12" cy="12" r="7" fill="${gl}"/><g class="${on?'drm':''}"><path d="M12 7v10M7 12h10" stroke="${ob}" stroke-width="2"/></g><path d="M6 24l-3 8M36 24l3 8" stroke="${ob}" stroke-width="3" stroke-linecap="round"/><rect x="42" y="8" width="8" height="5" rx="1" fill="#8A5A3A"/></g>`;
 const inside=y==='store'?bags(92,122)+bags(100,99.500):y==='roast'?drum(92,111)+bags(152,122).replace(/<g transform="translate\(215[\s\S]*$/,''):cup(100,122)+bags(143,122).replace(/<g transform="translate\(206[\s\S]*$/,'');
 const door=232;
 return `<svg class="vit${on?' on':''}" viewBox="0 0 390 176" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
<rect x="54" y="18" width="282" height="146" rx="5" fill="#F1E3CC" class="mur"/><path d="M54 23a5 5 0 0 1 5-5h272a5 5 0 0 1 5 5v5H54z" fill="#000" opacity=".12"/>
<rect x="65" y="36" width="260" height="32" rx="4" fill="${c}"/><text x="195" y="${(52+fs*.36).toFixed(1)}" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="600" font-size="${fs}" fill="#FFF9EF">${esc(n)}</text>
<rect x="76" y="80" width="142" height="66" rx="3" fill="${ob}"/><rect x="80" y="84" width="134" height="58" rx="2" fill="${gl}"/><rect x="80" y="118" width="134" height="24" fill="${gl2}" opacity=".55"/>${inside}<path d="M147 84v58" stroke="${ob}" stroke-width="2" opacity=".5"/><path d="M92 84l-12 26v-26zM128 84l-24 58h14l24-58z" fill="#fff" opacity="${on?.2:.05}"/>
<rect x="72" y="146" width="150" height="18" rx="2" fill="${c}"/><rect x="72" y="146" width="150" height="18" rx="2" fill="#000" opacity=".12"/>
<rect x="${door}" y="80" width="62" height="84" rx="3" fill="${c}"/><rect x="${door+7}" y="87" width="48" height="50" rx="2" fill="${gl}"/><circle cx="${door+54}" cy="146" r="2.500" fill="#F1D9A8"/><path d="M${door+31} 100v7" stroke="${ob}" stroke-width="1"/><rect x="${door+12}" y="107" width="38" height="14" rx="3" fill="#FFF9EF"/><text x="${door+31}" y="117" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="7.500" fill="${s.open===false?'#8A5A3A':'#3B2418'}">${s.open===false?t('FERMÉ','CLOSED'):s.open?t('OUVERT','OPEN'):t('CAFÉ','COFFEE')}</text>
${aw}<path d="M65 74h260" stroke="#000" stroke-opacity=".14" stroke-width="3"/>
<g transform="translate(305 128)"><path d="M2 22h18l-3 14H5z" fill="#A65A3C"/><path d="M11 22C10 10 4 6 0 5c0 8 4 14 11 17zM11 22c0-14 5-20 11-22 1 10-3 18-11 22zM11 22C11 12 10 4 9-3c-5 7-4 17 2 25z" fill="#6F7F4E"/></g>
</svg>`;
}

/* ---------- horaires de la semaine, jour par jour ---------- */
function hoursW(s){
 if(!s.hours||!s.hours.length)return'';
 const w=s.week;if(!Array.isArray(w)||w.length!==7)return `<div class="card blk"><h3>${t('Horaires','Opening hours')}</h3><dl class="hrs">${s.hours.map(h=>`<dt>${L(h[0])}</dt><dd>${L(h[1])}</dd>`).join('')}</dl></div>`;
 const m=x=>{const [h,q]=x.split(':');return +h*60+(+q)},f=w.flatMap(d=>d||[]);let a=Math.min(...f.map(r=>m(r[0]))),b=Math.max(...f.map(r=>m(r[1])));a=Math.floor(a/60)*60;b=Math.ceil(b/60)*60;
 const now=nowAt(tzOf(s.lat,s.lng)),hol=holAt(now.t),pc1=v=>((v-a)/(b-a)*100).toFixed(1);
 return `<div class="card blk"><h3>${t('Horaires','Opening hours')}</h3><div class="wkh" role="list">${w.map((d,i)=>{const td=i===now.d;return `<div role="listitem" class="${td?'td':''}${d&&d.length?'':' no'}"><span>${L(DAYS[i])}</span><i aria-hidden="true">${(d||[]).map(r=>`<b style="left:${pc1(m(r[0]))}%;width:${((m(r[1])-m(r[0]))/(b-a)*100).toFixed(1)}%"></b>`).join('')}${td&&!hol&&now.m>a&&now.m<b?`<u style="left:${pc1(now.m)}%"></u>`:''}</i><em>${L(spanF(d))}</em></div>`}).join('')}</div>${hol?`<div class="sub" style="font-size:13px">${t('Aujourd’hui est un jour férié : l’adresse peut avoir d’autres horaires.','Today is a public holiday: this place may keep different hours.')}</div>`:''}</div>`;
}

/* ---------- widgets de l'accueil ---------- */
const dayKey=()=>{const n=nowAt('Europe/Paris');return n.t/864e5};
function coffeeOfDay(){
 const k=dayKey(),ok=c=>inRayon(c)&&c.price>0&&c.notes.length>1&&!c.shop.spe&&!c.id.includes('@');let P=all().filter(c=>ok(c)&&bagSrc(c)&&c.shop.dist<=40);if(P.length<8)P=all().filter(c=>ok(c)&&bagSrc(c));if(!P.length)return null;
 return P.reduce((a,c)=>{const h=hsh(k+c.id);return !a||h<a[0]?[h,c]:a},null)[1];
}
function cdjCard(){
 const c=coffeeOfDay();if(!c)return'';
 return `<button class="cdj" data-a="coffee" data-id="${esc(c.id)}"><span class="cdj-a" style="background:${tint(c,26)}">${bag(c,92)}</span><span class="cdj-b"><em>${ic(I.spark,14,2.4)} ${t('Le café du jour','Coffee of the day')}</em><b>${esc(cName(c))}</b><small>${esc(dj(coN(c.co),procN(c.proc)))}</small><span class="cdj-n">${c.notes.slice(0,3).map(n=>`<i>${esc(noteN(n))}</i>`).join('')}</span><small><strong>${pE(c)}</strong> · ${esc(mapN(c.shop))} · ${km(c.shop.dist)}</small></span></button>`;
}
const duo=(w,x)=>`<div class="duo${w?'':' one'}">${w?`<button data-a="walk"><span class="bi">${walkArt()}</span><b>${t('Balade café','Coffee walk')}</b><small>${t('Un parcours à pied entre plusieurs bonnes adresses','A walking route between several good spots')}</small></button>`:''}<button data-a="surprise"><span class="bi">${shaker()}</span><b>${t('Surprenez-moi','Surprise me')}</b><small>${x?t('Une adresse ouverte, tirée au hasard','An open place, picked at random'):t('Une bonne adresse, tirée au hasard','A good place, picked at random')}</small></button></div>`;
const shaker=()=>`<svg class="shk" viewBox="0 0 64 64" width="58" height="58" aria-hidden="true"><g class="sb1" transform="translate(20 38)"><g transform="rotate(-28)"><ellipse rx="10" ry="14" fill="#C9925E"/><path d="M0-13c-5 7 5 19 0 26" fill="none" stroke="#3B2418" stroke-width="2.400" stroke-linecap="round"/></g></g><g class="sb2" transform="translate(43 26)"><g transform="rotate(32)"><ellipse rx="10" ry="14" fill="#F1D9A8"/><path d="M0-13c-5 7 5 19 0 26" fill="none" stroke="#3B2418" stroke-width="2.400" stroke-linecap="round"/></g></g><g stroke="#F1D9A8" stroke-width="2.200" stroke-linecap="round" class="sb3"><path d="M14 14l-3-3M22 10V5M54 50l3 3M46 54v5"/></g></svg>`;
let SUR=[];
function pickSurprise(){
 const A0=places2('drink',{spe:1}),n=r=>A0.filter(s=>s.dist<=r),rs=[2,5,15,60,2e4];let P=[];
 for(const r of rs){P=n(r).filter(s=>s.open);if(P.length>=3)break}
 if(P.length<3||P[0].dist>60)for(const r of rs){P=n(r);if(P.length>=3)break}
 let Q=P.filter(s=>!SUR.includes(s.id));if(!Q.length){SUR=[];Q=P}
 const s=Q[Math.floor(Math.random()*Q.length)];if(s)SUR.push(s.id);return s;
}
const skel=(n,h)=>`<div class="hs" aria-hidden="true">${`<span class="sk" style="width:${h>120?164:272}px;height:${h}px"></span>`.repeat(n)}</div>`;


/* ---------- fenêtres ---------- */
function uxSheet(k,id){
 if(k==='surprise'){const s=shop(id);if(!s)return {t:'',b:''};const sv=Object.keys(SVC).filter(x=>s.svc&&s.svc.includes(x)),P=frontOf(s);
  return {t:t('Et si vous alliez là ?','How about this one?'),b:`<div class="surp"><div class="covf${P?' ph1':''}">${P?`<img src="${esc(P.u)}" alt="" referrerpolicy="no-referrer" data-id="${esc(id)}" onerror="covKo(this)">${crd(P)}`:vitrine(s)}</div><h3>${esc(s.name)}</h3>${tyTag(s)}<div class="sub">${esc(s.addr)}</div><div style="display:flex;gap:8px;flex-wrap:wrap">${openT(s)?`<span class="pill ${s.open?'p-new':'p-dec'}">${openT(s)}</span>`:''}<span class="pill p-dec">${dj(km(s.dist),walk(s.dist))}</span></div>${sv.length?`<div class="svc">${sv.map(x=>`<span>${ic(I[SVC[x][0]],16)}${t(SVC[x][1],SVC[x][2])}</span>`).join('')}</div>`:''}</div>`,f:`<button class="btn sec2" data-a="surprise">${ic(I.dice,18)} ${t('Une autre','Another')}</button><button class="btn pri" data-a="shop" data-id="${esc(id)}" style="flex:1">${t('Voir la fiche','See the page')}</button>`}}
 if(k==='legend'){const m=(c,i,x='',u='')=>`<span class="lgm"><span class="mk2 t-${c}${x}"><i>${ic(I[i],17,2.1)}</i>${u}</span></span>`,r=(a,h,p)=>`<div>${a}<span><b>${h}</b><small>${p}</small></span></div>`;
  return {t:t('Lire la carte','Reading the map'),b:`<div class="lgd2">${r(m('cafe','cup'),'Coffee shop',t('On y boit un café sur place','Drink your coffee there'))}${r(m('both','cup','',`<u>${ic(I.flame,10,2.6)}</u>`),t('Coffee shop & brûlerie','Coffee shop & roastery'),t('On y boit et on y torréfie','Coffee served and roasted'))}${r(m('roast','flame'),t('Brûlerie','Roastery'),t('Torréfie son café','Roasts its own coffee'))}${r(m('store','bag'),t('Boutique de café','Coffee store'),t('Vend des cafés en grains','Sells whole beans'))}${r(m('cafe','cup',' mb'),t('Peu d’informations sur Torréo','Little info on Torréo'),t('Torréo connaît encore mal cette adresse','Torréo doesn’t know this place well yet'))}${r(m('cafe','cup',' cl'),t('Fermé en ce moment','Closed right now'),t('Selon nos informations','According to our information'))}</div>`,f:`<button class="btn pri" data-a="close" style="flex:1">${t('Compris','Got it')}</button>`}}
 return null;
}

/* ---------- apparence ---------- */
function applyTheme(){
 const d=document.documentElement,v=S.theme==='dark'||S.theme==='light'?S.theme:'';if(v)d.dataset.theme=v;else delete d.dataset.theme;edgeUp();
}
/* bandeau de l'heure et de la batterie : brun pendant l'animation d'ouverture, puis couleur de la page (claire ou sombre).
   iOS 26 lit la couleur de .edge, les autres navigateurs celle de theme-color. Si la page passe sous l'heure, il reste brun. */
function edgeUp(open){
 const e=document.querySelector('.edge');if(!e)return;if(open)e.dataset.o='1';
 e.classList.toggle('nb',!!e.dataset.o&&e.offsetHeight<=12);
 const c=getComputedStyle(e).backgroundColor,m=document.querySelector('meta[name=theme-color]');if(m&&m.content!==c)m.content=c;
 if(e.dataset.c!==c){e.dataset.c=c;e.parentNode.insertBefore(e,e.parentNode.firstChild)} /* remis en place pour qu'iOS relise la couleur */
}
applyTheme();

/* ---------- micro-animations ---------- */
const fxEl=(el,c,ms=600)=>{if(!el||CALM())return;el.classList.remove(c);void el.getBoundingClientRect();el.classList.add(c);setTimeout(()=>el.classList.remove(c),ms)};
const fx=(q,c,ms)=>fxEl($(q),c,ms);
/* petite gerbe de grains autour d'un bouton */
function beansOut(el,n=7){
 if(!el||CALM()||!el.animate)return;const r=el.getBoundingClientRect(),h=($('.app')||document.body),o=h.getBoundingClientRect();
 for(let i=0;i<n;i++){const s=document.createElement('span');s.className='bnf';s.style.cssText=`left:${r.left-o.left+r.width/2}px;top:${r.top-o.top+r.height/2}px`;h.appendChild(s);
  const a=i/n*6.283+Math.random()*.5,d=26+Math.random()*20;s.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) rotate(${Math.random()*260-130}deg) scale(1)`,opacity:1,offset:.6},{transform:`translate(calc(-50% + ${Math.cos(a)*d*1.15}px),calc(-50% + ${Math.sin(a)*d*1.15+12}px)) rotate(200deg) scale(.5)`,opacity:0}],{duration:620+Math.random()*160,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>s.remove()}
}
/* chiffres qui montent à l'arrivée sur une page */
function countUp(root){
 if(CALM())return;root.querySelectorAll('.nb3 b').forEach(b=>{const v=+b.textContent.replace(/[^\d]/g,'');if(!(v>4)||/[^\d\s,\u00a0\u202f]/.test(b.textContent))return;const t0=performance.now(),end=b.textContent;(function f(n){if(!b.isConnected)return;const p=Math.min(1,(n-t0)/650);b.textContent=p<1?nf(Math.round(v*(1-(1-p)**3))):end;if(p<1)requestAnimationFrame(f)})(t0)})
}
const render0=render;
render=function(anim){render0(anim);const m=$('#main');if(cur().r==='radar')mvPlace();if(anim){countUp(m);clearTimeout(render.T);render.T=setTimeout(()=>m.classList.remove('in-r','in-l','fade','in-s'),900)}};
/* les images apparaissent en fondu une fois chargées */
document.addEventListener('load',e=>{const x=e.target;if(x&&x.nodeName==='IMG'&&x.closest('#app'))x.classList.add('ld')},true);
const wrapA=(k,f)=>{const o=A[k];A[k]=e=>{const r=o(e);f(e);return r}};
wrapA('fav',e=>{const b=$(`#main [data-a=fav][data-id="${CSS.escape(e.dataset.id)}"]`);if(S.favs.includes(e.dataset.id)){fxEl(b,'fx-pop');beansOut(b)}});
wrapA('follow',e=>{const b=$(`#main [data-a=follow][data-id="${CSS.escape(e.dataset.id)}"]`);if(S.follows.includes(e.dataset.id)){fxEl(b,'fx-ring');beansOut(b,6)}});
wrapA('cmp',()=>fx('#cbar .cbar .t','fx-pop'));
wrapA('dose',()=>fx('.dos .st b','fx-num',260));
wrapA('vrate',e=>{document.querySelectorAll('.star button').forEach((b,i)=>{if(i<VR)setTimeout(()=>fxEl(b,'fx-pop'),i*45)})});
wrapA('mapme',()=>fx('.mapc [data-a=mapme]','fx-pop'));
wrapA('walkmix',()=>document.querySelectorAll('.wks').forEach((x,i)=>{if(!CALM())x.animate([{opacity:0,transform:'translateX(18px)'},{opacity:1,transform:'none'}],{duration:320,delay:i*55,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})}));
wrapA('vsave',()=>{beansOut($('#main .tbtn .ti'),9)});
wrapA('shop',e=>{const id=e.dataset.id;S.rec=[id].concat((S.rec||[]).filter(x=>x!==id)).slice(0,10)});
Object.assign(A,{
 shall:e=>{S.shAll=e.dataset.id;render()},
 legend:()=>openSheet('legend'),
 theme:e=>{S.theme=e.dataset.v;applyTheme();render()},
 surprise:()=>{const s=pickSurprise();if(!s)return;const re=sheet&&sheet.k==='surprise';openSheet('surprise',s.id);if(re){const h=$('#sheet .sh');if(h)h.style.animation='none';const c=$('#sheet .scrim');if(c)c.style.animation='none'}fx('#sheet .surp','fx-deal',520)},
 tmsnd:()=>{TM.mute=!TM.mute;render()}
});
/* survol ou sélection d'une adresse : son repère ressort sur la carte */
const mkFind=id=>[...document.querySelectorAll('#map .mk2')].find(m=>m.dataset.id===id);
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!e.target.closest)return;const p=e.target.closest('.mvb .pc'),o=$('#map .mk2.hov');const m=p&&mkFind(p.dataset.id);if(o&&o!==m)o.classList.remove('hov');if(m)m.classList.add('hov')});
/* onde discrète au toucher des grands boutons */
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest&&e.target.closest('.btn,.hero .go,.duo button,.cdj,.int button,.tbtn');if(!b||CALM()||b.disabled)return;const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,s=document.createElement('span');s.className='rpl';s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;b.classList.add('rpw');b.appendChild(s);setTimeout(()=>s.remove(),560);
},{passive:true});
/* fenêtres : on les tire vers le bas pour les fermer, depuis l'en-tête ou depuis le contenu quand il est tout en haut */
let shD=null;
function shDown(tg,x,y){
 if(!tg.closest||WIDE())return;const s=tg.closest('.sh');if(!s||tg.closest('input,textarea,select,.shh2 button')||$('#sheet').classList.contains('bye'))return;
 shD={s,x,y,d:0,on:false,b:tg.closest('.shb'),p:[[performance.now(),y]]};
}
function shMove(x,y){
 const D=shD;if(!D)return false;const dx=x-D.x,dy=y-D.y;
 if(!D.on){
  if(D.b&&(D.b.scrollTop>0||dy<0||Math.abs(dx)>Math.abs(dy))){shD=null;return false}
  if(Math.hypot(dx,dy)<5)return true;
  D.on=true;D.y=y;D.s.style.animation=D.s.style.transition='none';
 }
 D.d=Math.max(0,y-D.y);D.s.style.transform=`translateY(${D.d}px)`;
 const c=$('#sheet .scrim');if(c){c.style.animation=c.style.transition='none';c.style.opacity=1-Math.min(1,D.d/D.s.offsetHeight)}
 const n=performance.now();D.p.push([n,y]);while(D.p.length>2&&n-D.p[0][0]>90)D.p.shift();
 return true;
}
function shUp(){
 const D=shD;if(!D)return;shD=null;if(!D.on)return;shC=performance.now();
 const {s,d}=D,a=D.p[0],b=D.p[D.p.length-1],v=performance.now()-b[0]>90||b[0]===a[0]?0:(b[1]-a[1])/(b[0]-a[0]),c=$('#sheet .scrim'),tr=CALM()?'none':'.28s cubic-bezier(.22,1,.36,1)';
 if(d>28&&v>-.06){s.style.setProperty('--dy',d+'px');s.style.transform='';closeSheet();return}
 s.style.transition=tr==='none'?tr:'transform '+tr;s.style.transform='';if(c){c.style.transition=tr==='none'?tr:'opacity '+tr;c.style.opacity=''}
}
let shC=0;
document.addEventListener('touchstart',e=>{if(e.touches.length>1){shUp();return}const f=e.touches[0];shDown(e.target,f.clientX,f.clientY)},{passive:true});
document.addEventListener('touchmove',e=>{if(!shD)return;const f=e.touches[0];if(shMove(f.clientX,f.clientY)&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('touchend',shUp);document.addEventListener('touchcancel',shUp);
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0&&e.target.closest&&e.target.closest('.sh .grab,.sh .shh2'))shDown(e.target,e.clientX,e.clientY)});
document.addEventListener('pointermove',e=>{if(shD&&e.pointerType==='mouse')shMove(e.clientX,e.clientY)});
document.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')shUp()});
document.addEventListener('click',e=>{if(performance.now()-shC<60&&e.target.closest&&e.target.closest('.sh')){e.preventDefault();e.stopPropagation()}},true);
/* raccourci clavier : « / » ouvre la recherche */
document.addEventListener('keydown',e=>{if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey||sheet||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.nodeName)||document.querySelector('#intro,#cfm'))return;e.preventDefault();const q=$('#q');if(q)q.focus();else A.search()});

/* ---------- minuteur : écran allumé et signal sonore ---------- */
let WLK=null,ACX=null;
async function awake(on){try{if(on&&navigator.wakeLock&&!WLK){WLK=await navigator.wakeLock.request('screen');WLK.addEventListener('release',()=>{WLK=null})}else if(!on&&WLK){await WLK.release();WLK=null}}catch(e){WLK=null}}
function chime(end){if(TM.mute||!ACX)return;try{const n=ACX.currentTime;(end?[659,784,1047]:[784]).forEach((f,i)=>{const o=ACX.createOscillator(),g=ACX.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,n+i*.16);g.gain.linearRampToValueAtTime(.16,n+i*.16+.02);g.gain.exponentialRampToValueAtTime(.0008,n+i*.16+.6);o.connect(g).connect(ACX.destination);o.start(n+i*.16);o.stop(n+i*.16+.65)})}catch(e){}}
wrapA('tmgo',()=>{if(TM.on&&!ACX){try{ACX=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}awake(TM.on)});
wrapA('tmrs',()=>awake(false));

/* bandeau de l'heure : il suit aussi la rotation et le passage du système en sombre */
addEventListener('resize',()=>edgeUp());matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',()=>edgeUp());

/* ---------- mouvements continus ---------- */
const EZ='cubic-bezier(.2,.8,.2,1)';
/* le comparateur quitte l'écran par le bas */
function cbOut(cb){
 const o=cb.firstElementChild;if(!o||o.classList.contains('bye'))return;if(CALM()){cb.innerHTML='';return}
 o.classList.add('bye');o.style.pointerEvents='none';o.animate([{},{transform:'translateY(24px)',opacity:0}],{duration:200,easing:'ease-in',fill:'forwards'}).onfinish=()=>o.remove();
}
/* place d'un élément avant et après un rendu, pour l'animer de l'une à l'autre */
const segs=r=>[...r.querySelectorAll('.seg,.lsw')].map(g=>{const b=g.querySelector('[aria-pressed=true]');return b?[b.offsetLeft,b.offsetWidth,b]:null});
function segGo(r,was){
 if(CALM())return;const now=segs(r);if(now.length!==was.length)return;
 now.forEach((n,i)=>{const w=was[i];if(!n||!w||n[0]===w[0]||!n[1])return;n[2].animate([{transform:`translateX(${w[0]-n[0]}px) scaleX(${w[1]/n[1]})`},{transform:'none'}],{duration:300,easing:EZ,pseudoElement:'::before'})});
}
const tabAt=()=>{const b=$('#tabs [aria-current=page]');return b?[b.offsetLeft+b.offsetWidth/2,b.offsetTop+b.offsetHeight/2,b]:null};
/* lignes d'une liste visibles à l'écran */
const rowsAt=()=>{const m=new Map;for(const e of document.querySelectorAll('#main .rows>.row[data-id]')){const r=e.getBoundingClientRect();if(r.top>innerHeight)break;if(r.bottom>0)m.set(e.dataset.id,[r.top,e])}return m};
function rowGo(was){
 const n=rowsAt();if(!was.size||[...n.keys()].join()===[...was.keys()].join())return;
 n.forEach(([y,e],k)=>{const w=was.get(k);if(!w)e.animate([{opacity:0},{opacity:1}],{duration:260});else if(Math.abs(w[0]-y)>1)e.animate([{transform:`translateY(${w[0]-y}px)`},{transform:'none'}],{duration:320,easing:EZ})});
}
let TAP=null;const SCR=[];
document.addEventListener('click',e=>{
 TAP=null;const b=e.target.closest&&e.target.closest('[data-a=coffee],[data-a=shop]');if(!b)return;const co=b.dataset.a==='coffee',i=b.querySelector(co?'.bag,.ph':'.av');if(!i)return;
 const r=i.getBoundingClientRect();if(r.width)TAP={id:b.dataset.id,sel:co?'#main .dh>.bag,#main .dh>.ph':'#main .covb>.av',r,at:performance.now()};
},true);
function flyFrom(el,r,ms){
 const q=el.getBoundingClientRect();if(!q.width)return;
 el.animate([{transformOrigin:'0 0',transform:`translate(${r.left-q.left}px,${r.top-q.top}px) scale(${r.width/q.width},${r.height/q.height})`},{transformOrigin:'0 0',transform:'none'}],{duration:ms,easing:EZ});
}
const render1=render;
render=function(anim){
 const m=$('#main'),calm=CALM(),same=!anim,sg=segs(m),tb=tabAt(),rw=same&&!calm?rowsAt():null,top=m.scrollTop;
 if(anim==='in-r')SCR[S.stack.length-1]=top;else if(anim==='fade')SCR.length=0;
 m.classList.remove('in-z');render1(anim);
 /* retour : la page précédente reprend là où elle était */
 if(anim==='in-l'&&SCR[S.stack.length])m.scrollTop=SCR[S.stack.length];
 if(calm)return;
 if(same)segGo(m,sg);
 const tn=tabAt();if(tb&&tn&&(tb[0]!==tn[0]||tb[1]!==tn[1]))tn[2].animate([{transform:`translate(${tb[0]-tn[0]}px,${tb[1]-tn[1]}px)`},{transform:'none'}],{duration:320,easing:EZ,pseudoElement:'::before'});
 if(rw&&m.scrollTop===top)rowGo(rw);
 const c=cur();if(anim==='in-r'&&TAP&&TAP.id===c.id&&performance.now()-TAP.at<900){m.classList.remove('in-r');const x=$(TAP.sel);if(x){m.classList.add('in-z');flyFrom(x,TAP.r,420)}else m.classList.add('in-r')}
 TAP=null;
};
{const o=refreshSearch;refreshSearch=function(){const m=$('#main'),calm=CALM(),sg=segs(m),rw=calm?null:rowsAt();o();if(!calm){segGo(m,sg);rowGo(rw)}}}
const rSheet=renderSheet;
renderSheet=function(first){const b=$('#sheet'),w=!first&&!b.hidden?segs(b):null;rSheet(first);if(w&&sheet)segGo(b,w)};
/* le sachet ajouté rejoint le comparateur */
{const o=A.cmp;A.cmp=e=>{const id=e.dataset.id,had=S.cmp.includes(id),h=$('#main .dh>.bag,#main .dh>.ph'),b=e.getBoundingClientRect(),r=h&&h.getBoundingClientRect();o(e);
 if(had||CALM()||!S.cmp.includes(id))return;const x=[...document.querySelectorAll('#cbar .mini>span')].pop();if(x)flyFrom(x,r&&r.bottom>60?r:b,460)}}

/* ---------- fond de carte de l'accueil ----------
   Les images de tiles/ ne couvrent que quelques villes. Une vue sans texte est donc dessinée une fois par MapLibre
   autour de la position, partout en France, puis gardée en image. En attendant, ou sans WebGL : tiles/ ou des cercles. */
const HM=new Map,HMC='torreo-carte';let HMB='',HMT=0;
const hmKey=()=>{const e=$('.hmap'),h=here(),w=e?e.clientWidth:HM.w||0,g=e?e.clientHeight:HM.h||0;if(!w||!g)return '';HM.w=w;HM.h=g;return [h[0].toFixed(4),h[1].toFixed(4),w,g,isDark()?'n':'j'].join('_')};
const hmUrl=()=>HM.get(hmKey())||'';
function hmShow(k,b){
 if(!HM.has(k)){HM.forEach((u,x)=>{if(HM.size>5){URL.revokeObjectURL(u);HM.delete(x)}});HM.set(k,URL.createObjectURL(b))}
 const e=$('.hmap');if(!e||hmKey()!==k)return;const i=new Image;i.className='hms';i.alt='';i.onload=()=>{if(!e.isConnected||e.querySelector('.hms'))return;e.prepend(i);requestAnimationFrame(()=>requestAnimationFrame(()=>i.classList.add('ld')));setTimeout(()=>e.querySelectorAll('img:not(.hms)').forEach(x=>x.remove()),500)};i.src=HM.get(k);
}
async function hmMake(){
 const k=hmKey(),e=$('.hmap');if(!k||!e||e.querySelector('.hms')||HMB===k||SPLASH_ON)return;const u='carte-accueil/'+k;
 try{const c=await caches.open(HMC),r=await c.match(u);if(r)return hmShow(k,await r.blob())}catch(x){}
 if(HMB||!glOK()||!navigator.onLine)return;HMB=k;
 const [,,w,g]=k.split('_'),h=here(),box=document.createElement('div');box.style.cssText=`position:fixed;left:-9999px;top:0;width:${w}px;height:${g}px;visibility:hidden`;document.body.appendChild(box);let m=null;
 const off=()=>{if(!box.isConnected)return;clearTimeout(to);try{m&&m.remove()}catch(x){}box.remove();HMB='';if(hmKey()&&hmKey()!==k)hmSoon()},to=setTimeout(off,15000);
 try{
  const st=await (await fetch('map/torreo-'+(isDark()?'dark':'light')+'.json')).json();st.layers=st.layers.filter(l=>l.type!=='symbol');
  m=new maplibregl.Map({container:box,style:st,center:[h[1],h[0]],zoom:12,interactive:false,attributionControl:false,preserveDrawingBuffer:true,fadeDuration:0,pixelRatio:Math.min(devicePixelRatio||1,2)});
  let ko=0;m.on('error',()=>{ko=1});
  m.once('idle',()=>{if(ko)return off();m.getCanvas().toBlob(async b=>{if(b){hmShow(k,b);try{const c=await caches.open(HMC);for(const q of (await c.keys()).slice(0,-5))await c.delete(q);await c.put(u,new Response(b))}catch(x){}}off()},'image/jpeg',.86)});
 }catch(x){off()}
}
function hmSoon(){clearTimeout(HMT);HMT=setTimeout(()=>{if(SPLASH_ON||$('#intro')){hmSoon();return}hmMake()},400)}
{const r=render;render=function(a){r(a);if(cur().r==='discover')hmSoon()}}
addEventListener('resize',()=>{if($('.hmap'))hmSoon()});
