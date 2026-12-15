/* GRÂCE DIVINE · app1.js (partie 1 sur 2) : réglages, outils, base de données, pages publiques */
/* ============ RÉGLAGES : la seule partie à modifier ============ */
const WB="https://pay.wave.com/m/M_ci_BsVtsF_0PH8q/c/ci/?amount=";
const C={
 nom:"Orphelinat Grâce Divine",
 tel:"+2250564939858",
 email:"navjboutique@gmail.com",
 adminEmail:"navjboutique@gmail.com",       // SEUL cet e-mail peut entrer dans l'espace responsable
 compteWave:"NAVJ BOUTIQUE",                 // nom du compte qui s'affiche dans Wave avant la validation
 /* À REMPLIR avec la configuration de ton NOUVEAU projet Firebase */
 firebase:{apiKey:"COLLE_ICI",authDomain:"COLLE_ICI",projectId:"COLLE_ICI",storageBucket:"COLLE_ICI",messagingSenderId:"COLLE_ICI",appId:"COLLE_ICI"},
 montants:[1000,2000,5000,10000,20000,50000],
 rangs:[{min:50000,nom:"Bienfaiteur d'honneur"},{min:20000,nom:"Grand bienfaiteur"},{min:5000,nom:"Bienfaiteur"},{min:0,nom:"Ami des enfants"}],
 /* À adapter à la réalité : ne garde que ce qui est vrai */
 usages:["Repas et nourriture","Santé et soins","Scolarité et fournitures scolaires","Vêtements et hygiène","Activités, loisirs et accompagnement"],
 engagements:[
  "Chaque don est vérifié individuellement avant d'être confirmé.",
  "Aucune coordonnée bancaire ni aucun code secret n'est demandé sur ce site.",
  "Ton prénom n'apparaît publiquement que si tu le choisis.",
  "Nous ne publions ni les noms ni les coordonnées des enfants, et nous évitons les visages identifiables.",
  "Les activités et l'utilisation des dons sont présentées dans les rubriques Activités et Confiance."],
 anonymat:"Les responsables de l'orphelinat et de cette plateforme ont choisi de ne pas publier leurs noms, afin de protéger les enfants et leur vie privée. Cette discrétion ne doit pas t'empêcher de vérifier : voici comment faire.",
 liens:{}
};
[200,1000,2000,3000,5000,10000,20000,25000,50000,100000,250000].forEach(n=>C.liens[n]=WB+n);
const MISSION="Offrons ensemble un quotidien plus sûr et un avenir plus lumineux aux enfants de l'orphelinat Grâce Divine. Chaque don, petit ou grand, compte.";
const MERCI="Merci du fond du cœur. Grâce à toi, des enfants se sentent entourés, soutenus et regardés avec espoir.";
const DUP="Cet ID de transaction est déjà utilisé, ou la demande est refusée. Vérifie l'ID.";

/* ============ OUTILS ============ */
const $=s=>document.querySelector(s);
const g=x=>$('#'+x)?$('#'+x).value.trim():'';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=u=>/^https?:\/\//i.test(u||'')?esc(u):'';
const fmt=n=>Number(n).toLocaleString('fr-FR')+' FCFA';
const wa=t=>`https://wa.me/${C.tel.replace(/\D/g,'')}?text=${encodeURIComponent(t)}`;
const waNum=t=>{const d=String(t||'').replace(/\D/g,'');return d.length==10?'225'+d:d};
const mail=e=>/^\S+@\S+\.\S+$/.test(e);
const rang=m=>(C.rangs.find(r=>m>=r.min)||C.rangs[C.rangs.length-1]).nom;
const dday=ms=>new Date(ms).toLocaleDateString('fr-FR',{dateStyle:'long'});
const LOAD='<div class="box mu">Chargement…</div>';
function toast(t){const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.append(e);setTimeout(()=>e.remove(),3800)}
async function run(f){try{await f()}catch(e){console.error(e);toast(e.code=='permission-denied'?'Action refusée par la sécurité du site.':'Erreur. Vérifie ta connexion et réessaie.')}}
function partager(t,h){const u=location.href.split('#')[0]+(h?'#'+h:'');
 if(navigator.share)navigator.share({title:C.nom,text:t,url:u}).catch(()=>{});else window.open('https://wa.me/?text='+encodeURIComponent(t+' '+u),'_blank')}
const shareSite=()=>partager("Soutenons les enfants de l'orphelinat Grâce Divine : chaque don compte.");
function copier(t){if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>toast('Numéro copié'),()=>toast(t));else toast(t)}
function readImg(f,mx){return new Promise(r=>{if(!f)return r('');const i=new Image(),u=URL.createObjectURL(f);
 i.onload=()=>{const k=Math.min(1,mx/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);r(c.toDataURL('image/jpeg',.65))};
 i.onerror=()=>r('');i.src=u})}
const VH=["youtube.com","youtu.be","facebook.com","fb.watch","tiktok.com","instagram.com","vimeo.com"];
const hostOk=(u,d)=>{try{const x=new URL(u),h=x.hostname.replace(/^www\./,'');return x.protocol=='https:'&&(h==d||h.endsWith('.'+d))}catch(e){return false}};
const okVideo=u=>VH.some(d=>hostOk(u,d));
function yid(u){try{const x=new URL(u),h=x.hostname.replace(/^www\.|^m\./,'');let i='';
 if(h=='youtu.be')i=x.pathname.slice(1);
 else if(h=='youtube.com'){if(x.pathname=='/watch')i=x.searchParams.get('v')||'';else{const m=x.pathname.match(/^\/(shorts|embed|live)\/([\w-]+)/);if(m)i=m[2]}}
 return /^[\w-]{6,15}$/.test(i)?i:''}catch(e){return ''}}
function playYT(e,i){e.classList.add('on');e.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${i}?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;e.onclick=null}

/* ============ BASE DE DONNÉES (Firebase) ============ */
const CFG=!String(C.firebase.apiKey).startsWith('COLLE');
let fs=null,FV=null,AU=null,OK=false,LAST=0,LOADED=false,LP=null,ACT_LIM=12;
try{if(!CFG)throw 0;firebase.initializeApp(C.firebase);fs=firebase.firestore();FV=firebase.firestore.FieldValue;AU=firebase.auth();OK=true}catch(e){}
const S={vit:[],acts:[],stats:{total:0,count:0},admin:false};
let view='home',arg=null,CUR={},POST=null,RID=0,authRes;
const AUTHP=new Promise(r=>authRes=r);
const API={
 load(force){if(!OK)return Promise.resolve(false);if(LP)return LP;if(!force&&LOADED&&Date.now()-LAST<90000)return Promise.resolve(false);
  LP=(async()=>{try{
   const t=new Promise((_,j)=>setTimeout(()=>j(new Error('t')),20000));
   const[v,a,s]=await Promise.race([Promise.all([fs.collection('vitrine').orderBy('ts','desc').limit(60).get(),fs.collection('activites').orderBy('ts','desc').limit(ACT_LIM).get(),fs.collection('stats').doc('global').get()]),t]);
   const m=x=>x.docs.map(d=>({...d.data(),id:d.id}));S.vit=m(v);S.acts=m(a);
   S.stats=s.exists?{total:s.data().total||0,count:s.data().count||0}:{total:0,count:0};
   LOADED=true;LAST=Date.now();return true}
  catch(e){toast('Chargement lent. Vérifie ta connexion internet.');return false}finally{LP=null}})();return LP},
 async get(c,id){const d=await fs.collection(c).doc(id).get();return d.exists?{...d.data(),id:d.id}:null},
 async q(c,k,v){const s=await fs.collection(c).where(k,'==',v).get();return s.docs.map(d=>({...d.data(),id:d.id}))},
 async del(c,id){await fs.collection(c).doc(id).delete()}
};
async function addRef(o){const b=fs.batch(),r=fs.collection('dons').doc();
 b.set(fs.collection('refs').doc(encodeURIComponent(String(o.ref).toUpperCase())),{c:'dons',ts:Date.now()});b.set(r,o);
 try{await b.commit();return r.id}catch(e){if(e.code=='permission-denied')return null;throw e}}
if(OK)AU.onAuthStateChanged(u=>{S.admin=!!u&&u.email==C.adminEmail;authRes()});else authRes();
setTimeout(()=>authRes(),6000);

/* ============ AFFICHAGE ============ */
const IC={home:"M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",donner:"M12 21s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z",activites:"M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6",donateurs:"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",confiance:"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"};
const dnom=d=>`${esc(d.prenom)} ${esc(d.ini||'')}.`;
const wallHtml=(full)=>{if(!LOADED)return LOAD;if(!S.vit.length)return '<div class="box mu">Sois la première ou le premier à soutenir les enfants.</div>';
 const l=full?S.vit:S.vit.slice(0,14);
 return `<div class="box">${l.map(d=>`<span class="chip">${dnom(d)}${d.ville?' · '+esc(d.ville):''}</span>`).join('')}<p class="mu">Seuls les prénoms des personnes qui l'ont choisi sont affichés. Merci à tous les donateurs, y compris ceux qui restent discrets.</p></div>`};
function videoBlock(a){const i=yid(a.lien||'');
 return (i?`<div class="yt" style="background-image:url(https://i.ytimg.com/vi/${i}/hqdefault.jpg)" onclick="playYT(this,'${i}')"></div>`:'')+(url(a.lien)?`<a class="btn o" target="_blank" rel="noopener" href="${url(a.lien)}">Voir la vidéo</a>`:'')}
const actCard=a=>`<article class="box">${a.img?`<img class="gimg" src="${esc(a.img)}" alt="${esc(a.titre)}" loading="lazy">`:''}${a.type=='video'?videoBlock(a):''}<p class="mu">${a.type=='rapport'?'Rapport d\'utilisation · ':''}${esc(dday(a.date||a.ts))}</p><h3>${esc(a.titre)}</h3>${a.texte?`<p>${esc(a.texte)}</p>`:''}</article>`;
const paying=a=>a.type!='rapport';
function moy(m){const e=$('#mi');if(!e)return;
 if(!m){e.innerHTML='<p class="mu">Choisis un montant.</p>';return}
 if($('#mo').value=='Wave'){const l=C.liens[m];
  e.innerHTML=l?`<p><b>1.</b> Fais ton don avec Wave :</p><a class="btn" target="_blank" rel="noopener" href="${l}">Donner ${fmt(m)} avec Wave</a><p class="mu">Avant de valider dans Wave, le nom du compte affiché doit être : <b>${esc(C.compteWave)}</b>. C'est le compte qui reçoit les dons de cette plateforme.</p><p><b>2.</b> Copie l'ID de transaction du reçu et colle-le ci-dessous.</p>`
  :`<p>Le lien Wave de ${fmt(m)} n'est pas disponible. Écris-nous sur WhatsApp.</p><a class="btn o" target="_blank" rel="noopener" href="${wa('Bonjour, je souhaite faire un don de '+m+' FCFA')}">WhatsApp</a>`}
 else e.innerHTML=`<p><b>1.</b> Envoie ${fmt(m)} par MTN Money au numéro :</p><p class="big">${esc(C.tel)}</p><p><b>2.</b> Entre l'ID de transaction du SMS de confirmation.</p>`}
const damt=()=>Number(g('dm'))||0;

/* ============ PAGES PUBLIQUES ============ */
const V={};
V.home=()=>{const st=S.stats,acts=S.acts.filter(paying).slice(0,3);
 return `<section class="hero"><p style="font-size:13px;letter-spacing:.14em;text-transform:uppercase">Plateforme de soutien</p><h1>Orphelinat Grâce Divine</h1><p>${esc(MISSION)}</p>
 ${!CFG?'<p class="mu" style="color:#ffd9a0">Site en cours de configuration.</p>':''}
 ${LOADED&&st.count>0?`<div class="stat"><div><b>${st.count}</b><span>dons confirmés</span></div><div><b>${Number(st.total).toLocaleString('fr-FR')}</b><span>FCFA collectés</span></div></div>`:''}
 <div style="margin-top:14px"><button class="btn" onclick="go('donner')">Faire un don</button><button class="btn o" onclick="shareSite()">Partager</button></div></section>
 <div class="pad sec"><h2>Choisis ton don</h2><p class="mu">Chaque montant ouvre directement le paiement sécurisé.</p></div>
 <div class="amts">${C.montants.map(m=>`<div class="amt" onclick="go('donner',${m})">${m.toLocaleString('fr-FR')}<small>FCFA</small></div>`).join('')}</div>
 <div class="box soft"><h3>À quoi servent les dons ?</h3><ul class="ck">${C.usages.map(u=>`<li>${esc(u)}</li>`).join('')}</ul><button class="btn o" onclick="go('confiance')">Notre transparence</button></div>
 <div class="pad sec"><h2>Dernières activités</h2></div>
 ${!LOADED?LOAD:acts.length?acts.map(actCard).join('')+'<div class="pad"><button class="btn o" onclick="go(\'activites\')">Toutes les activités</button></div>':'<div class="box mu">Les photos et vidéos des activités seront publiées ici.</div>'}
 <div class="pad sec"><h2>Ils soutiennent les enfants</h2></div>${wallHtml(false)}
 <div class="pad"><button class="btn o" onclick="go('donateurs')">Voir les donateurs</button></div>
 <div class="box"><h3>Une question avant de donner ?</h3><p class="mu">Écris-nous ou appelle : nous répondons avec plaisir.</p><a class="btn" target="_blank" rel="noopener" href="${wa('Bonjour, j\'ai une question sur les dons à l\'orphelinat Grâce Divine')}">WhatsApp</a><a class="btn o" href="tel:${C.tel}">Appeler</a><a class="btn o" href="mailto:${C.email}">E-mail</a></div>`};

V.donner=a=>{const m=C.montants.includes(Number(a))?Number(a):5000;POST=()=>moy(damt());
 return `<div class="pad" style="margin-top:16px"><h2>Faire un don</h2><p class="mu">Ton don est vérifié par l'équipe avant d'être confirmé. Tu n'as pas besoin de créer de compte.</p></div>
 <div class="box"><h3>1. Ton don</h3><select id="dm" onchange="moy(damt())">${C.montants.map(x=>`<option value="${x}"${x==m?' selected':''}>${fmt(x)}</option>`).join('')}</select>
 <p class="mu">Un autre montant ? <a class="lk" target="_blank" rel="noopener" href="${wa('Bonjour, je souhaite faire un don d\'un autre montant')}">Écris-nous sur WhatsApp</a>.</p></div>
 <div class="box"><h3>2. Tes informations</h3><div class="two"><input id="dp" maxlength="40" placeholder="Prénom *" autocomplete="given-name"><input id="dn" maxlength="40" placeholder="Nom *" autocomplete="family-name"></div>
 <input id="dt" type="tel" maxlength="19" placeholder="Téléphone (WhatsApp) *" autocomplete="tel"><input id="de" type="email" maxlength="79" placeholder="E-mail (facultatif)" autocomplete="email"><input id="dv" maxlength="40" placeholder="Ville ou village (facultatif)">
 <textarea id="dmsg" rows="2" maxlength="300" placeholder="Un message pour les enfants (facultatif)"></textarea></div>
 <div class="box"><h3>3. Ta visibilité</h3><p class="mu">Veux-tu que ton prénom et l'initiale de ton nom apparaissent sur le mur des donateurs ? C'est ton choix, et il n'a aucun effet sur ton don.</p>
 <label class="rd"><input type="radio" name="aff" value="1"> Oui, afficher mon prénom</label><label class="rd"><input type="radio" name="aff" value="0"> Non, je préfère rester anonyme</label></div>
 <div class="box"><h3>4. Paiement</h3><select id="mo" onchange="moy(damt())"><option>Wave</option><option>MTN Money</option></select><div id="mi"></div>
 <input id="rf" maxlength="40" placeholder="ID de transaction *"><p class="mu"><a class="lk" onclick="go('aide')">Où trouver mon ID de transaction ?</a></p></div>
 <div class="box"><label class="rd"><input type="checkbox" id="cg"> J'ai lu la <a class="lk" onclick="go('legal')">politique de confidentialité</a> et j'accepte que mes informations servent à confirmer mon don.</label></div>
 <div class="pad"><button class="btn full" onclick="run(sendDon)">J'ai fait mon don : envoyer</button></div>`};
async function sendDon(){
 if(!OK)return toast("Le site n'est pas encore connecté à sa base de données.");
 const d={prenom:g('dp'),nom:g('dn'),tel:g('dt'),email:g('de'),ville:g('dv'),montant:damt(),moyen:g('mo'),ref:g('rf'),message:g('dmsg'),affiche:false,statut:'attente',ts:Date.now()},ch=document.querySelector('input[name=aff]:checked');
 if(d.prenom.length<2||!d.nom||d.tel.replace(/\D/g,'').length<8)return toast('Remplis ton prénom, ton nom et ton téléphone');
 if(d.email&&!mail(d.email))return toast('E-mail invalide');
 if(!ch)return toast('Choisis si ton prénom peut apparaître ou non');
 if(!$('#cg').checked)return toast('Accepte la politique de confidentialité');
 if(d.ref.length<6)return toast("Entre l'ID de transaction");
 d.affiche=ch.value=='1';
 const id=await addRef(d);if(!id)return toast(DUP);
 CUR.prenom=d.prenom;go('merci')}
V.merci=()=>`<div class="box" style="margin-top:20px;text-align:center"><h2>Merci ${esc(CUR.prenom||'')} !</h2><p>${esc(MERCI)}</p><p class="mu">Ton don est en cours de vérification. Tu seras remercié(e) personnellement par WhatsApp après confirmation.</p><button class="btn" onclick="shareSite()">Inviter mes proches à donner</button><button class="btn o" onclick="go('home')">Retour à l'accueil</button></div>`;
V.donateurs=()=>`<div class="pad" style="margin-top:16px"><h2>Ils soutiennent les enfants</h2><p class="mu">${esc(MERCI)}</p></div>${wallHtml(true)}<div class="pad"><button class="btn" onclick="go('donner')">Faire un don</button><button class="btn o" onclick="shareSite()">Partager</button></div>`;
V.activites=()=>{const l=S.acts.filter(paying);
 return `<div class="pad" style="margin-top:16px"><h2>La vie de l'orphelinat</h2><p class="mu">Photos et vidéos des activités. Pour protéger les enfants, nous ne publions ni leurs noms ni leurs coordonnées, et nous évitons les visages identifiables.</p></div>
 ${!LOADED?LOAD:l.length?l.map(actCard).join(''):'<div class="box mu">Les premières activités seront publiées bientôt.</div>'}
 ${LOADED&&S.acts.length>=ACT_LIM?'<div class="pad"><button class="btn o" onclick="ACT_LIM+=12;API.load(true).then(()=>render())">Voir plus</button></div>':''}
 <div class="pad"><button class="btn" onclick="go('donner')">Faire un don</button></div>`};
V.confiance=()=>{const rp=S.acts.filter(a=>a.type=='rapport');
 return `<div class="pad" style="margin-top:16px"><h2>Confiance et transparence</h2><p class="mu">Donner demande de la confiance. Voici, sans détour, ce que tu dois savoir.</p></div>
 <div class="box"><h3>Qui est derrière cette plateforme ?</h3><p>${esc(C.anonymat)}</p></div>
 <div class="box"><h3>Comment vérifier avant de donner</h3><ul class="ck"><li>Pose-nous toutes tes questions par appel ou WhatsApp : nous répondons directement.</li><li>Dans Wave, le nom du compte s'affiche avant que tu valides : il doit être « ${esc(C.compteWave)} ».</li><li>Regarde les photos, les vidéos et les rapports publiés sur ce site.</li><li>Un doute ? Attends et pose tes questions avant de donner. Nous préférons un don réfléchi.</li></ul>
 <a class="btn" target="_blank" rel="noopener" href="${wa('Bonjour, j\'ai une question avant de donner')}">WhatsApp</a><a class="btn o" href="tel:${C.tel}">Appeler</a></div>
 <div class="box"><h3>Nos engagements</h3><ul class="ck">${C.engagements.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
 <div class="box"><h3>À quoi servent les dons ?</h3><ul class="ck">${C.usages.map(u=>`<li>${esc(u)}</li>`).join('')}</ul></div>
 <div class="pad sec"><h2>Rapports d'utilisation</h2></div>
 ${!LOADED?LOAD:rp.length?rp.map(actCard).join(''):'<div class="box mu">Les rapports sur l\'utilisation des dons seront publiés ici.</div>'}
 <div class="box warn"><h3>Pour ta sécurité</h3><ul class="ck"><li>Ne communique jamais ton code secret Wave ou MTN à personne.</li><li>Fais ton don uniquement depuis les boutons de ce site.</li><li>Personne de l'équipe ne te demandera de l'argent en privé.</li></ul></div>
 <div class="box"><button class="btn o" onclick="go('aide')">Aide au paiement</button><button class="btn o" onclick="go('legal')">Confidentialité et mentions</button></div>`};
V.aide=()=>`<div class="pad" style="margin-top:16px"><h2>Aide au paiement</h2></div>
 <div class="box"><h3>Les étapes</h3><p>1. Choisis ton montant sur la page « Faire un don ».</p><p>2. Paie avec Wave via le bouton (ou par MTN Money au numéro indiqué).</p><p>3. Copie l'<b>ID de transaction</b> du reçu.</p><p>4. Reviens sur le site, colle l'ID, remplis tes informations et envoie.</p><p>5. Après vérification, ton don est confirmé et tu es remercié(e) par WhatsApp.</p></div>
 <div class="box"><h3>Où trouver l'ID de transaction ?</h3><p class="mu">Sur le reçu que Wave t'envoie (SMS ou historique de l'application). Pour MTN Money, dans le SMS de confirmation. Tu ne le trouves pas ? Envoie-nous la capture de ton reçu sur WhatsApp.</p></div>
 <div class="box"><a class="btn" target="_blank" rel="noopener" href="${wa('Bonjour, j\'ai besoin d\'aide pour mon don')}">WhatsApp</a><a class="btn o" href="tel:${C.tel}">Appeler</a></div>`;
V.legal=()=>`<div class="pad" style="margin-top:16px"><h2>Confidentialité et mentions</h2></div>
 <div class="box"><h3>Qui édite ce site ?</h3><p>Cette plateforme est tenue par l'équipe de soutien de l'orphelinat Grâce Divine. Contact : ${esc(C.email)} · ${esc(C.tel)}.</p><p class="mu">Les dons ne donnent pas droit à un reçu fiscal.</p></div>
 <div class="box"><h3>Données que nous collectons</h3><p>Prénom, nom, téléphone, e-mail (facultatif), ville (facultatif), message (facultatif), montant, moyen de paiement et ID de transaction.</p><p>Elles servent uniquement à vérifier ton don, te remercier et te contacter si nécessaire. Elles sont enregistrées chez Google (Firebase) et ne sont jamais vendues.</p></div>
 <div class="box"><h3>Ce qui est public</h3><p>Seulement ton prénom, l'initiale de ton nom et ta ville, <b>si tu as choisi « Oui »</b>. Le montant n'est jamais affiché. Tu peux demander à tout moment le retrait de ton prénom.</p></div>
 <div class="box"><h3>Tes droits</h3><p>Tu peux demander à voir, corriger ou supprimer tes données en nous écrivant sur WhatsApp ou par e-mail.</p></div>
 <div class="box"><h3>Protection des enfants</h3><p>Nous ne publions ni le nom, ni les coordonnées, ni les informations personnelles des enfants. Les photos et vidéos sont publiées avec soin, en évitant les visages identifiables. Une image te pose problème ? Signale-la et nous la retirons.</p></div>
 <div class="box"><h3>Contenus du site</h3><p>Les textes, photos et vidéos de ce site ne peuvent pas être copiés ou réutilisés sans autorisation.</p><a class="btn o" target="_blank" rel="noopener" href="${wa('Bonjour, je souhaite signaler un contenu ou exercer mes droits')}">Nous écrire</a></div>`;
/* FIN app1.js */
