/* GRÂCE DIVINE · app2.js (partie 2 sur 2) : espace responsable et moteur du site */
/* ============ ESPACE RESPONSABLE (accès réservé à adminEmail) ============ */
V.admin=async()=>{await AUTHP;
 if(!OK)return `<div class="box" style="margin-top:20px"><h2>Espace responsable</h2><p class="mu">Le site n'est pas encore connecté à sa base de données.</p></div>`;
 if(!S.admin)return `<div class="box" style="margin-top:20px"><h2>Espace responsable</h2><p class="mu">Accès réservé au responsable de la plateforme.</p><input id="ae" type="email" placeholder="E-mail du responsable" autocomplete="email"><input id="ap" type="password" placeholder="Mot de passe" autocomplete="current-password"><button class="btn" onclick="run(adminLogin)">Entrer</button><p class="mu"><a class="lk" onclick="run(adminReset)">Mot de passe oublié ?</a></p></div>`;
 await API.load(true);
 const[pa,ok]=await Promise.all([API.q('dons','statut','attente'),API.q('dons','statut','ok')]);
 pa.sort((a,b)=>b.ts-a.ts);ok.sort((a,b)=>b.ts-a.ts);
 const merci=d=>encodeURIComponent('Merci '+d.prenom+" ! Toute l'équipe de l'orphelinat Grâce Divine te remercie de tout cœur pour ton don. Grâce à toi, les enfants sont soutenus et entourés. Que Dieu te bénisse !");
 const wall=new Set(S.vit.map(v=>v.id));
 return `<div class="pad" style="margin-top:16px"><h2>Espace responsable</h2><button class="btn o" onclick="adminLogout()">Déconnexion</button>
 <div class="box"><h3>Statistiques</h3><p>Dons confirmés : <b>${S.stats.count}</b></p><p>Total confirmé : <b>${fmt(S.stats.total)}</b></p><p>En attente : <b>${pa.length}</b></p></div></div>
 <div class="pad"><h2>Dons à vérifier (${pa.length})</h2></div>
 ${pa.map(d=>`<div class="box"><b>${esc(d.prenom)} ${esc(d.nom)}</b> · ${fmt(d.montant)}<p class="mu">${esc(d.tel)}${d.email?' · '+esc(d.email):''}${d.ville?' · '+esc(d.ville):''}<br>${esc(d.moyen)} · ID : <b>${esc(d.ref)}</b><br>Prénom affiché au public : <b>${d.affiche?'OUI':'NON'}</b>${d.message?'<br>Message : '+esc(d.message):''}</p><p class="mu">Vérifie cet ID dans ton historique ${esc(d.moyen)} avant de confirmer.</p><button class="btn" onclick="run(()=>admDon('${d.id}',1))">Don reçu : confirmer</button><button class="btn o" onclick="run(()=>admDon('${d.id}',0))">Refuser</button></div>`).join('')||'<div class="box mu">Aucun don en attente.</div>'}
 <div class="pad sec"><h2>Dons confirmés (${ok.length})</h2><p class="mu">Remercie chaque donateur personnellement.</p></div>
 ${ok.slice(0,60).map(d=>`<div class="box"><div class="row"><span><b>${esc(d.prenom)} ${esc(d.nom)}</b><br><span class="mu">${fmt(d.montant)} · ${esc(rang(d.montant))}${wall.has(d.id)?' · sur le mur':''}</span></span><span><a class="btn o" target="_blank" rel="noopener" href="https://wa.me/${waNum(d.tel)}?text=${merci(d)}">Remercier</a>${wall.has(d.id)?`<button class="btn o" onclick="if(confirm('Retirer ce prénom du mur ?'))run(()=>admWall('${d.id}'))">Retirer du mur</button>`:''}</span></div></div>`).join('')||'<div class="box mu">Aucun don confirmé.</div>'}
 <div class="pad sec"><h2>Publier une activité</h2></div>
 <div class="box"><select id="at"><option value="photo">Photo d'activité</option><option value="video">Vidéo (lien)</option><option value="rapport">Rapport d'utilisation des dons</option></select>
 <input id="ati" maxlength="80" placeholder="Titre *"><textarea id="atx" rows="3" maxlength="600" placeholder="Texte (sans nom d'enfant, sans détail personnel)"></textarea>
 <span class="lbl">Date</span><input id="atd" type="date" value="${new Date().toISOString().slice(0,10)}">
 <span class="lbl">Photo (obligatoire pour « Photo », facultative pour « Rapport »)</span><input id="atp" type="file" accept="image/*">
 <input id="atl" placeholder="Lien de la vidéo (YouTube, Facebook, TikTok, Instagram, Vimeo)">
 <label class="rd"><input type="checkbox" id="atc"> Je confirme que cette image ou vidéo protège les enfants : aucun nom, aucun visage identifiable, ou autorisation écrite de leur responsable légal.</label>
 <button class="btn" onclick="run(saveAct)">Publier</button></div>
 <div class="pad sec"><h2>Publications en ligne (${S.acts.length})</h2></div>
 ${S.acts.map(a=>`<div class="box row"><span><b>${esc(a.titre)}</b><br><span class="mu">${esc(a.type)} · ${esc(dday(a.date||a.ts))}</span></span><button class="btn o" onclick="if(confirm('Supprimer cette publication ?'))run(()=>admActDel('${a.id}'))">Supprimer</button></div>`).join('')||'<div class="box mu">Aucune publication.</div>'}`};
async function adminLogin(){const e=g('ae').toLowerCase(),p=$('#ap').value;
 try{await AU.signInWithEmailAndPassword(e,p)}catch(x){return toast(x.code=='auth/too-many-requests'?"Trop d'essais. Réessaie dans quelques minutes.":'E-mail ou mot de passe incorrect.')}
 if(AU.currentUser.email!=C.adminEmail){await AU.signOut();return toast('Accès réservé au responsable.')}
 S.admin=true;go('admin')}
async function adminReset(){const e=g('ae').toLowerCase();if(e!=C.adminEmail)return toast("Entre l'e-mail du responsable.");
 await AU.sendPasswordResetEmail(e);toast('E-mail de récupération envoyé (regarde aussi les spams).')}
function adminLogout(){AU.signOut().then(()=>{S.admin=false;go('home')})}
async function admDon(id,ok){const d=await API.get('dons',id);if(!d||d.statut!='attente')return toast('Ce don a déjà été traité.');
 const b=fs.batch();b.update(fs.collection('dons').doc(id),{statut:ok?'ok':'refuse'});
 if(ok){b.set(fs.collection('stats').doc('global'),{total:FV.increment(d.montant),count:FV.increment(1)},{merge:true});
  if(d.affiche)b.set(fs.collection('vitrine').doc(id),{prenom:d.prenom,ini:(d.nom||'')[0]||'',ville:d.ville||'',rang:rang(d.montant),ts:Date.now()})}
 await b.commit();await API.load(true);toast(ok?'Don confirmé. Pense à remercier le donateur.':'Don refusé');render()}
async function admWall(id){await API.del('vitrine',id);await API.load(true);toast('Retiré du mur');render()}
async function saveAct(){const t=g('at'),ti=g('ati');
 if(ti.length<3)return toast('Entre un titre');
 const o={type:t,titre:ti,texte:g('atx'),date:new Date(g('atd')||Date.now()).getTime(),ts:Date.now()},f=$('#atp').files[0];
 if(t=='video'){const l=g('atl');if(!okVideo(l))return toast('Lien vidéo invalide (YouTube, Facebook, TikTok, Instagram ou Vimeo)');o.lien=l}
 else{if(t=='photo'&&!f)return toast('Ajoute une photo');if(f){o.img=await readImg(f,720);if(!o.img)return toast('Photo illisible')}}
 if((f||t=='video')&&!$('#atc').checked)return toast('Confirme la protection des enfants');
 await fs.collection('activites').add(o);await API.load(true);toast('Publié');render()}
async function admActDel(id){await API.del('activites',id);await API.load(true);toast('Supprimé');render()}

/* ============ MOTEUR : la page s'affiche tout de suite, les données arrivent ensuite ============ */
const NEED=['home','donateurs','activites','confiance'];
function post(){if(POST)POST()}
async function render(){
 const my=++RID;
 $('#nav').innerHTML=[['home','Accueil'],['donner','Donner'],['activites','Activités'],['donateurs','Donateurs'],['confiance','Confiance']].map(([k,t])=>`<a class="${view==k?'on':''}" onclick="go('${k}')"><svg viewBox="0 0 24 24"><path d="${IC[k]}"/></svg>${t}</a>`).join('');
 let r;
 try{
  r=V[view]?V[view](arg):'<div class="box" style="margin-top:20px"><p>Page introuvable.</p><button class="btn" onclick="go(\'home\')">Accueil</button></div>';
  if(r&&typeof r.then=='function'){
   $('#app').innerHTML='<div class="box mu" style="margin-top:20px">Chargement…</div>';
   r=await Promise.race([r,new Promise((_,j)=>setTimeout(()=>j(new Error('Délai dépassé')),20000))])}
 }catch(e){
  if(my!=RID)return;
  $('#app').innerHTML=`<div class="box" style="margin-top:20px"><h2>Chargement impossible</h2><p class="mu">${esc(e.code||e.message||'Erreur')}</p><button class="btn" onclick="render()">Réessayer</button><button class="btn o" onclick="go('home')">Accueil</button></div>`;return}
 if(my!=RID)return;
 $('#app').innerHTML=r;post();
 if(NEED.includes(view))API.load().then(ch=>{if(ch&&my==RID)render()})}
function go(v,a){view=v;arg=a;POST=null;render();scrollTo(0,0)}
(function boot(){
 $('#hp').href='tel:'+C.tel;$('#hm').href='mailto:'+C.email;
 $('#foot').innerHTML=`<p class="cp"><a class="lk" onclick="go('aide')">Aide au paiement</a> · <a class="lk" onclick="go('legal')">Confidentialité et mentions</a></p><p class="cp"><a class="lk" onclick="go('admin')">Espace responsable</a></p><p class="cp">© ${new Date().getFullYear()} Plateforme de soutien à l'orphelinat Grâce Divine. Contenus protégés.</p>`;
 const h=location.hash.slice(1);if(['donner','activites','donateurs','confiance','aide','legal'].includes(h))view=h;
 render();
})();
window.GD_OK=true;
/* FIN app2.js */
