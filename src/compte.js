/* ================= Compte visiteur : le carnet et les goûts suivent la personne d'un appareil à l'autre =================
   Connexion par e-mail, sans mot de passe (Supabase Auth). Données : table user_state, une ligne par compte, lisible par lui seul.
   Sans compte, tout reste sur l'appareil. La position n'est jamais envoyée. */
/* Comptes ouverts à tous depuis le 23 décembre 2026. false : comptes masqués, sauf sur un appareil où l'on a ouvert torreo.fr/?comptes=1. */
const COMPTES_OUVERTS=true;
const COMPTES=(()=>{if(!ONLINE)return false;if(COMPTES_OUVERTS)return true;try{if(new URLSearchParams(location.search).get('comptes')==='1')localStorage.setItem('torreo.comptes','1');return localStorage.getItem('torreo.comptes')==='1'}catch(e){return false}})();
const BKEY='torreo.base',SETS=['favs','follows','read'],MAPS=['vis','votes'],VALS=['prefs','notif','lang','theme','tasteSet','radSet'];
let ACC={sent:'',busy:false,st:''},SYT=0,SYB=null,SYAGAIN=false,SYAT=0;

/* ---------- fusion à trois : ce qui a changé ici depuis la dernière synchro, appliqué sur le contenu du compte ---------- */
const cano=x=>JSON.stringify(x===undefined?null:x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(i=>[i,v[i]])):v);
const same=(a,b)=>cano(a)===cano(b);
const isO=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
/* ne garde que des valeurs de la forme attendue */
function clean(d){
 d=isO(d)?d:{};const D=DEF(),o={},ids=(a,n)=>[...new Set((Array.isArray(a)?a:[]).filter(x=>typeof x==='string'&&x&&x.length<=220))].slice(-n);
 o.favs=ids(d.favs,2000);o.follows=ids(d.follows,2000);o.read=ids(d.read,400);
 o.vis={};if(isO(d.vis))Object.keys(d.vis).slice(0,5000).forEach(k=>{const v=d.vis[k];if(isO(v)&&k.length<=80)o.vis[k]={at:+v.at||Date.now(),r:Math.max(0,Math.min(5,Math.round(+v.r)||0)),n:String(v.n||'').slice(0,300)}});
 o.votes={};if(isO(d.votes))Object.keys(d.votes).slice(-1000).forEach(k=>{if(d.votes[k]==='yes'||d.votes[k]==='no')o.votes[k]=d.votes[k]});
 const p=isO(d.prefs)?d.prefs:D.prefs,q=isO(d.notif)?d.notif:D.notif;
 o.prefs={method:METH.includes(p.method)?p.method:null,fam:FAMS.filter(x=>(p.fam||[]).includes(x)),proc:PROCS.filter(x=>(p.proc||[]).includes(x)),budget:Math.max(32,Math.min(152,+p.budget||D.prefs.budget)),radius:RADS.includes(p.radius)?p.radius:D.prefs.radius,decaf:!!p.decaf};
 Object.assign(o.prefs,cleanTaste(p));
 o.notif={arr:q.arr!==false,back:q.back!==false,low:q.low!==false};
 o.lang=d.lang==='en'?'en':'fr';o.theme=d.theme==='dark'||d.theme==='light'?d.theme:'';o.tasteSet=!!d.tasteSet;o.radSet=!!d.radSet;
 /* le rayon calculé automatiquement dépend du lieu : il ne se partage que s'il a été choisi */
 if(!o.radSet)o.prefs.radius=D.prefs.radius;
 return o;
}
function merge3(b,l,r){
 const o={};
 SETS.forEach(k=>{const add=l[k].filter(x=>!b[k].includes(x)),del=new Set(b[k].filter(x=>!l[k].includes(x)));o[k]=[...new Set(r[k].concat(add))].filter(x=>!del.has(x))});
 MAPS.forEach(k=>{o[k]=Object.assign({},r[k]);new Set(Object.keys(l[k]).concat(Object.keys(b[k]))).forEach(i=>{if(same(l[k][i],b[k][i]))return;if(l[k][i]===undefined)delete o[k][i];else o[k][i]=l[k][i]})});
 VALS.forEach(k=>{o[k]=same(l[k],b[k])?r[k]:l[k]});
 return clean(o);
}
const mineS=()=>clean(S);
const baseGet=()=>{try{const b=JSON.parse(localStorage.getItem(BKEY)||'null');return b&&b.uid&&isO(b.d)?{uid:b.uid,d:clean(b.d)}:null}catch(e){return null}};
const baseSet=d=>{try{if(d)localStorage.setItem(BKEY,JSON.stringify({uid:SBUSER.id,d}));else localStorage.removeItem(BKEY)}catch(e){}};
/* copie des données personnelles dans l'état du site */
function take(d){
 if(same(mineS(),d))return false;
 const lg=S.lang,rad=S.prefs.radius;
 SETS.concat(MAPS,VALS).forEach(k=>{S[k]=d[k]});
 if(S.radSet)S.f.radius=S.prefs.radius;else S.prefs=Object.assign({},S.prefs,{radius:rad});
 applyTheme();if(lg!==S.lang)renderStatic();
 return true;
}
const typing=()=>{const a=document.activeElement;return !!a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.nodeName)};
const accShow=()=>{if(LIVE&&!typing())render();if(sheet&&sheet.k==='compte')renderSheet()};

/* ---------- synchronisation ---------- */
function sync(){
 if(!COMPTES||!SBC||!SBUSER)return Promise.resolve(false);
 if(SYB){SYAGAIN=true;return SYB}
 clearTimeout(SYT);SYT=0;
 SYB=syncRun().catch(()=>false).then(ok=>{SYB=null;SYAT=Date.now();const st=ok?'ok':'ko';if(ACC.st!==st){ACC.st=st;if(cur().r==='profile')accShow()}if(SYAGAIN){SYAGAIN=false;return sync()}return ok});
 return SYB;
}
async function syncRun(){
 const uid=SBUSER.id;
 let b=baseGet();
 if(b&&b.uid!==uid){forget();b=null} /* un autre compte s'est servi de cet appareil : on ne mélange pas les carnets */
 for(let i=0;i<4;i++){
  const {data,error}=await SBC.from('user_state').select('data,rev').eq('user_id',uid).maybeSingle();
  if(error)throw error;if(!SBUSER||SBUSER.id!==uid)return false;
  const zero=clean(null),r=data?clean(data.data):zero,m=merge3(data&&b?b.d:zero,mineS(),r),ch=take(m);
  if(!data||!same(m,r)){
   const w=data?await SBC.from('user_state').update({data:m}).eq('user_id',uid).eq('rev',data.rev).select('rev'):await SBC.from('user_state').insert({user_id:uid,data:m}).select('rev');
   if(ch){save();accShow()}
   if(w.error&&w.error.code!=='23505')throw w.error;
   if(w.error||!w.data.length){b={uid,d:r};continue} /* un autre appareil vient d'écrire : on relit et on refait la fusion */
  }else if(ch){save();accShow()}
  if(!SBUSER||SBUSER.id!==uid)return false;
  baseSet(m);
  if(!same(m,mineS()))SYAGAIN=true;
  return true;
 }
 return false;
}
onSave=()=>{
 if(!COMPTES||!SBUSER||SYT||SYB)return;
 const b=baseGet();if(b&&b.uid===SBUSER.id&&same(b.d,mineS()))return;
 SYT=setTimeout(()=>{SYT=0;sync()},1200);
};
/* remet l'appareil à neuf en gardant langue, apparence et ville choisie */
function forget(){const o=S;S=DEF();['lang','theme','loc','locSet','introSeen','r1','onb','tab','stack','f','ml','mc','mz'].forEach(k=>{if(o[k]!==undefined)S[k]=o[k]});S.tasteSet=false;baseSet(null);save()}

onAuth=e=>{
 if(!COMPTES)return;
 if(e==='SIGNED_IN'&&SBUSER){const f=!!ACC.sent;ACC.sent='';sync().then(ok=>{if(f){if(sheet&&sheet.k==='compte')closeSheet();toast(ok?t('Connecté : votre carnet est sauvegardé','Signed in: your journal is backed up'):t('Connecté','Signed in'))}accShow()})}
 else if(e==='SIGNED_OUT')accShow();
};
const hadSession=()=>{try{return Object.keys(localStorage).some(k=>/^sb-.*-auth-token$/.test(k))}catch(e){return false}};
const authReturn0=authReturn;
authReturn=async function(){
 const h=location.hash,back=/access_token|error_description/.test(h),shopLink=new URLSearchParams(location.search).get('shop');
 await authReturn0();
 if(!COMPTES)return;
 if(/[?&]comptes=/.test(location.search))history.replaceState(history.state,'',location.pathname+location.hash);
 if(back&&!shopLink){
  HON=true;S.tab='profile';S.stack=[];render('fade');
  if(!SBUSER){toast(t('Ce lien a expiré : demandez-en un nouveau','This link has expired: ask for a new one'));openSheet('compte');return}
  const ok=await sync();toast(ok?t('Connecté : votre carnet est sauvegardé','Signed in: your journal is backed up'):t('Connecté','Signed in'));render();return;
 }
 if(!SBC&&!hadSession())return;
 try{await sb();if(SBUSER){await sync();render()}}catch(e){}
};
document.addEventListener('visibilitychange',()=>{if(!SBUSER)return;if(document.hidden){if(SYT)sync()}else if(Date.now()-SYAT>3e4)sync()});
addEventListener('online',()=>{if(SBUSER)sync()});
/* deux onglets ouverts : le second reprend ce que le premier vient d'enregistrer */
addEventListener('storage',e=>{
 if(e.key!==KEY||!e.newValue)return;
 try{const x=JSON.parse(e.newValue);if(!x||!x.prefs)return;const r=S.radSet;if(take(clean(x))){S.radSet=!!x.radSet;if(r&&!S.radSet)S.radK='';accShow()}}catch(err){}
});

/* ---------- écrans ---------- */
Object.assign(I,{cloud:'<path d="M7 18.500a4.200 4.200 0 0 1-.6-8.400 6 6 0 0 1 11.500 1.500 3.500 3.500 0 0 1-.4 6.900z"/><path d="M9.500 13.600l1.900 1.900 3.300-3.500"/>'});
const accCard=()=>{
 if(!COMPTES)return '';
 if(!SBUSER)return `<button class="tbtn new" data-a="compte" style="max-width:720px"><span class="ti">${ic(I.user,20)}</span><span class="tt"><b>${t('Votre compte','Your account')}</b><small style="white-space:normal">${t('Retrouvez votre carnet sur tous vos appareils','Find your journal on all your devices')}</small></span><span class="tg2">${t('Se connecter','Sign in')}</span></button>`;
 return `<div class="card grp"><div style="display:flex;align-items:center;gap:10px">${ic(I.cloud,22)}<div style="display:grid;min-width:0"><b style="font-size:15px;overflow:hidden;text-overflow:ellipsis">${esc(SBUSER.email||'')}</b><small class="sub" style="font-size:12.5px">${ACC.st==='ko'?t('Synchronisation dès le retour de la connexion','Will sync when you’re back online'):t('Carnet, suivis et goûts sauvegardés dans votre compte','Journal, follows and tastes saved to your account')}</small></div></div><div class="accb"><button class="lnk" data-a="accout">${t('Se déconnecter','Sign out')}</button><button class="lnk accd" data-a="accdel">${t('Supprimer mon compte','Delete my account')}</button></div></div>`;
};
const profile1=V.profile;
V.profile=a=>profile1(a).replace('</header>',()=>'</header>'+accCard());
const follow1=V.follow;
V.follow=a=>{const h=follow1(a);if(!COMPTES||SBUSER||!(Object.keys(S.vis||{}).length||S.favs.length||S.follows.length))return h;return h.replace('</header>',()=>`</header><button class="tbtn" data-a="compte" style="margin-bottom:14px"><span class="ti">${ic(I.cloud,20)}</span><span class="tt"><b>${t('Sauvegarder mon carnet','Back up my journal')}</b><small style="white-space:normal">${t('Avec un compte gratuit, sans mot de passe','With a free account, no password')}</small></span><span class="tg2">${t('Créer','Create')}</span></button>`)};
const sheetHTML1=sheetHTML;
sheetHTML=function(k,id){
 if(k!=='compte')return sheetHTML1(k,id);
 if(ACC.sent)return {t:t('Consultez vos e-mails','Check your inbox'),b:`<p class="sub" style="margin:0 0 14px">${t(`Un message vient de partir à <b>${esc(ACC.sent)}</b>. Saisissez le code qu’il contient. S’il n’arrive pas d’ici deux minutes, regardez dans vos courriers indésirables.`,`A message is on its way to <b>${esc(ACC.sent)}</b>. Enter the code it contains. If it hasn’t arrived within two minutes, check your spam folder.`)}</p><div class="fld"><label for="acc-code">${t('Code reçu par e-mail','Code from the e-mail')}</label><input id="acc-code" class="fi" inputmode="numeric" autocomplete="one-time-code" maxlength="12" style="font-size:22px;letter-spacing:.2em;text-align:center"></div><button class="lnk" data-a="accagain">${t('Changer d’adresse ou renvoyer le message','Change address or send again')}</button>`,f:`<button class="btn pri" data-a="acccode" style="flex:1">${t('Valider','Confirm')}</button>`};
 return {t:t('Votre compte','Your account'),b:`<p class="sub" style="margin:0 0 14px">${t('Votre carnet, vos suivis et vos goûts vous retrouvent sur tous vos appareils. Pas de mot de passe : vous recevez un code par e-mail. Si vous n’avez pas encore de compte, il est créé à ce moment-là.','Your journal, follows and tastes come with you on every device. No password: you get a code by e-mail. If you don’t have an account yet, it is created then.')}</p><div class="fld"><label for="acc-mail">E-mail</label><input id="acc-mail" class="fi" type="email" autocomplete="email" inputmode="email" maxlength="200" placeholder="${t('vous@exemple.fr','you@example.com')}"></div><p class="sub" style="margin:10px 0 0;font-size:12.5px">${t('Votre adresse sert uniquement à vous connecter. Votre position n’est jamais enregistrée dans le compte.','Your address is only used to sign you in. Your location is never saved to the account.')} <button class="lnk" data-a="acclegal" style="font-size:inherit">${t('Confidentialité','Privacy')}</button></p>`,f:`<button class="btn pri" data-a="accsend" style="flex:1">${t('Recevoir mon code','Get my code')}</button>`};
};
const accBusy=async(e,f)=>{if(ACC.busy)return;ACC.busy=true;if(e)e.disabled=true;try{await f()}catch(x){toast(t('Pas de connexion : réessayez plus tard','No connection: try again later'))}ACC.busy=false;if(e)e.disabled=false};
function ask(ti,tx,go,lab){
 let d=$('#cfm');if(d)d.remove();d=document.createElement('div');d.id='cfm';d.className='cfm';d.setAttribute('role','alertdialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','cfmt');
 d.innerHTML=`<div class="cfmb" data-a="resetno"></div><div class="cfmd"><span class="cfmi">${ic(I.user,24,2.2)}</span><h3 id="cfmt">${ti}</h3><p>${tx}</p><div class="cfmr"><button class="btn sec2" data-a="resetno">${t('Annuler','Cancel')}</button><button class="btn rstb2" data-a="${go}">${lab}</button></div></div>`;
 ($('.app')||document.body).appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));
}
/* le carnet reste dans le compte : on vérifie qu'il y est avant de vider l'appareil */
async function signOut(){
 if(!(await sync())){toast(t('Pas de connexion : réessayez pour ne rien perdre','No connection: try again so nothing is lost'));return false}
 await SBC.auth.signOut({scope:'local'});SBUSER=null;CLAIMS={};MINE=null;ACC.st='';forget();lastKey='';return true;
}
const mout0=A.mout;
Object.assign(A,{
 compte:()=>{ACC.sent='';openSheet('compte');setTimeout(()=>$('#acc-mail')?.focus(),80)},
 acclegal:()=>{closeSheet();nav('legal')},
 accagain:()=>{ACC.sent='';renderSheet();$('#acc-mail')?.focus()},
 accsend:e=>accBusy(e,async()=>{
  const em=($('#acc-mail')?.value||'').trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){toast(t('Adresse e-mail invalide','Invalid e-mail address'));return}
  const c=await sb(),{error}=await c.auth.signInWithOtp({email:em,options:{emailRedirectTo:location.origin+location.pathname}});
  if(error){toast(/rate|security/i.test((error.code||'')+error.message)?t('Trop de demandes : réessayez dans quelques minutes','Too many requests: try again in a few minutes'):t('Envoi impossible pour l’instant','Couldn’t send right now'));return}
  ACC.sent=em;if(sheet&&sheet.k==='compte'){renderSheet();$('#acc-code')?.focus()}
 }),
 acccode:e=>accBusy(e,async()=>{
  const tk=($('#acc-code')?.value||'').replace(/\D/g,'');if(tk.length<6){toast(t('Saisissez le code reçu par e-mail','Enter the code from the e-mail'));return}
  const c=await sb(),{error}=await c.auth.verifyOtp({email:ACC.sent,token:tk,type:'email'});
  if(error)toast(error.status?t('Code incorrect ou expiré','Wrong or expired code'):t('Pas de connexion : réessayez plus tard','No connection: try again later'));
 }),
 accout:e=>accBusy(e,async()=>{if(await signOut()){renderStatic();render('fade');toast(t('Déconnecté : votre carnet vous attend dans votre compte','Signed out: your journal is waiting in your account'))}}),
 accdel:()=>ask(t('Supprimer votre compte\u00a0?','Delete your account?'),t('Votre adresse e-mail, le carnet enregistré en ligne, vos avis et vos photos seront effacés définitivement. Le carnet de cet appareil reste en place.','Your e-mail address, the journal saved online, your reviews and your photos will be permanently erased. The journal on this device stays.'),'accdelgo',t('Supprimer','Delete')),
 accdelgo:e=>accBusy(e,async()=>{
  await sync();await wipePhotos();const {error}=await SBC.rpc('delete_my_account');A.resetno();
  if(error){toast(t('Suppression impossible pour l’instant','Couldn’t delete right now'));return}
  baseSet(null);SBUSER=null;CLAIMS={};MINE=null;ACC.st='';try{await SBC.auth.signOut({scope:'local'})}catch(x){}
  render();toast(t('Compte supprimé','Account deleted'));
 }),
 mout:e=>COMPTES?accBusy(e,async()=>{if(await signOut()){A.back();toast(t('Déconnecté','Signed out'))}}):mout0(e)
});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const a={'acc-mail':'accsend','acc-code':'acccode'}[e.target.id];if(a){e.preventDefault();$(`#sheet [data-a=${a}]`)?.click()}});
