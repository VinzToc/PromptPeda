/* portail-barre.js — bandeau commun des applications MesAppsEPS : « ← MesAppsEPS … » (+ « 👥 Import des élèves depuis MesAppsEPS »).
   Fichier identique dans toutes les applis. À inclure APRÈS eps-core.js :
     <script src="portail-barre.js" data-pdc="prof" defer></script>        (applis du professeur)
     <script src="portail-barre.js" data-pdc="eleve" defer></script>       (applis des élèves : retour seulement, jamais d'import de liste)
     <script src="portail-barre.js" data-pdc="both" defer></script>        (appli présente dans les deux portails : deux boutons de retour)
   Options : data-import="non" (pas de bouton d'import, ex. appli sans liste d'élèves) · data-retour="non" (pas de lien de retour).
   Le bouton d'import propose : 1) la liste déjà présente sur l'appareil (portail ouvert dans le même navigateur),
   2) le fichier compilé MesAppsEPS (.xlsx) exporté par le portail, 3) l'ouverture du portail pour importer la liste Pronote.
   Les anciens boutons « Retour au portail » de l'appli, placés dans son en-tête, sont masqués pour éviter les doublons.
   Sauvegarde automatique (applis prof, ordinateur Chrome / Edge) : pastille « 💾 Sauvegardé à HH:MM » dans le bandeau.
     Même fichier et même dossier que le portail MesAppsEPS Prof (Mes_Apps_EPS_sauvegarde_auto.json + une copie par jour, 7 jours) :
     élèves + données de toutes les applis du domaine. Écrit au plus toutes les 30 s si quelque chose a changé, et à la fermeture.
     L'heure affichée est celle de la dernière sauvegarde complète, quelle que soit l'appli (ou le portail) qui l'a faite.
     data-sauvegarde="non" : pas de pastille. Avec data-boutons="page", la pastille va dans [data-eps-sauvegarde] (sinon en bas à gauche).
   Shadow DOM : le style de l'appli n'est pas affecté. Masqué à l'impression et dans les iframes. */
var EPS_BARRE_SC=document.currentScript;
(function(){
var sc=EPS_BARRE_SC;
if(window.top!==window||document.getElementById('eps-barre'))return;
var both=(sc&&sc.dataset.pdc)==='both',eleve=(sc&&sc.dataset.pdc)==='eleve',BASE=eleve?'https://vinztoc.github.io/MesAppsEPS_Eleve/':'https://vinztoc.github.io/MesAppsEPS_Prof/',
    NOM=eleve?'MesAppsEPS Élève':'MesAppsEPS Prof',retour=!(sc&&sc.dataset.retour==='non'),imp=!eleve&&!(sc&&sc.dataset.import==='non'),qrp=imp,qre=eleve&&!both;
var DIR=((sc&&sc.src)||'').replace(/[^\/]*$/,'');
var SV={on:!eleve&&!(sc&&sc.dataset.sauvegarde==='non')&&(location.origin==='https://vinztoc.github.io'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)),
    dispo:!!window.showDirectoryPicker,dir:null,ok:false,err:'',cours:false,nb:null,btn:null,pret:false,charge:null,
    exc:/^(EPS_NV_|EPS_VERSION_VUE|EPS_ELEVES_VERSION_VUE|EPS_DERNIERE_SAUVEGARDE|EPS_BK_FP)|derniere_sauvegarde/i};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var CIBLES=['https://vinztoc.github.io/MesAppsEPS_Prof/','https://vinztoc.github.io/MesAppsEPS_Eleve/','https://vinztoc.github.io/Mes_Apps_EPS/','https://vinztoc.github.io/Applis_EPS_Eleves/'];
var ENTETE='header,.top,.topbar,.hdr,.head,.app-header,nav,.brand';
function norm(u){return String(u||'').replace(/index\.html$/,'').replace(/#.*$/,'').replace(/\/?$/,'/')}
/* Cherche où loger les boutons : à la place de l'ancien lien « retour » de l'en-tête, sinon à la fin de l'en-tête */
function emplacement(host){
 var liens=document.querySelectorAll('a[href]'),i,a,h;
 for(i=0;i<liens.length;i++){a=liens[i];if(host.contains(a)||a.closest('footer,#eps-bandeau'))continue;
  try{h=norm(a.href)}catch(e){continue}
  if(CIBLES.indexOf(h)<0)continue;
  if(!a.closest(ENTETE)&&!/(^|\s)(back|home|retour|ib|hbtn)(\s|$)/.test(a.className))continue;
  if(a.getBoundingClientRect().top+window.scrollY>220)continue;
  return{p:a.parentNode,ref:a}}
 var hs=document.querySelectorAll(ENTETE);
 for(i=0;i<hs.length;i++){var r=hs[i].getBoundingClientRect();if(r.height>0&&r.top+window.scrollY<200&&!hs[i].closest('footer')){var t=hs[i],k;
   while((k=Array.prototype.filter.call(t.children,function(x){return !/^(SCRIPT|STYLE)$/.test(x.tagName)})).length===1&&/flex/.test(getComputedStyle(k[0]).display))t=k[0];
   return{p:t,ref:null}}}
 return null}
function init(){
 if(document.getElementById('eps-barre'))return;
 var host=document.createElement('div');host.id='eps-barre';host.setAttribute('data-noprint','');
 var root=host.attachShadow({mode:'open'});
 var c=eleve?{bg:'#0a2a1c',bg2:'#124d33',acc:'#34d399',txt:'#eafff4',bd:'#1f7a52'}:{bg:'#0b1a3a',bg2:'#13306b',acc:'#4da3ff',txt:'#eaf2ff',bd:'#2a5bb5'};
 var emp=emplacement(host),dans=!!emp;
 /* Dans l'en-tête de l'appli : boutons discrets qui reprennent ses couleurs (couleur du texte héritée, fond transparent) */
 var css=':host{all:initial;display:'+(dans?'inline-flex':'block')+';flex:0 0 auto;'+(dans?'margin-left:auto;':'')+'position:relative;z-index:2147483000;font:600 13px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:inherit;text-transform:none;letter-spacing:normal}'+
  '@media print{:host{display:none}}'+
  (dans?'.b{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:6px;color:inherit}'+
   '.t{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;min-height:32px;border-radius:999px;border:1px solid currentColor;border-color:color-mix(in srgb,currentColor 45%,transparent);background:color-mix(in srgb,currentColor 10%,transparent);color:inherit;text-decoration:none;font:inherit;cursor:pointer;box-sizing:border-box;white-space:nowrap}'+
   '.t:hover,.t:focus-visible{background:color-mix(in srgb,currentColor 22%,transparent);outline:2px solid currentColor;outline-offset:1px}'+
   '.t.i{border-color:currentColor}'
  :'.b{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:7px 12px;background:linear-gradient(90deg,'+c.bg+','+c.bg2+');color:'+c.txt+';border-bottom:2px solid '+c.acc+'}'+
   '.t{display:flex;align-items:center;gap:8px;padding:8px 14px;min-height:36px;border-radius:999px;border:1px solid '+c.bd+';background:rgba(255,255,255,.1);color:'+c.txt+';text-decoration:none;font:inherit;cursor:pointer;box-sizing:border-box}'+
   '.t:hover,.t:focus-visible{background:rgba(255,255,255,.22);outline:2px solid '+c.acc+';outline-offset:1px}'+
   '.t.i{background:'+c.acc+';color:#04122b;border-color:transparent}')+
  '.t.sv{font-variant-numeric:tabular-nums}.t.sv.ko{border-color:#f59e0b;background:rgba(245,158,11,.18)}'+
  '[hidden]{display:none!important}.sp{flex:1}';
 root.innerHTML='<style>'+css+'</style><div class="b">'+
  (retour?'<a class="t" href="'+BASE+'" title="Retour à '+NOM+'" aria-label="Retour à '+NOM+'">← <span class="rl">'+NOM+'</span></a>':'')+
  (retour&&both?'<a class="t" href="https://vinztoc.github.io/MesAppsEPS_Eleve/" title="Retour à MesAppsEPS Élève" aria-label="Retour à MesAppsEPS Élève">← <span class="rl">MesAppsEPS Élève</span></a>':'')+
  (dans?'':'<span class="sp"></span>')+
  (SV.on?'<button type="button" class="t sv" id="sv" hidden></button>':'')+
  (imp?'<button type="button" class="t i" id="bi" title="Récupérer la liste des élèves depuis '+NOM+'">👥 <span class="l">Import des élèves depuis MesAppsEPS</span><span class="s" hidden>Élèves</span></button>':'')+
  (qrp?'<button type="button" class="t" id="bq" title="Scanner le QR code d’un élève (ses données sont rangées dans MesAppsEPS)">📷 <span class="l">QR élève</span><span class="s" hidden>QR</span></button>':'')+
  (qre?'<button type="button" class="t" id="be" hidden title="Afficher un QR code que le professeur scanne pour récupérer mes données">📱 <span class="l">QR pour mon prof</span><span class="s" hidden>QR</span></button>':'')+
  '</div>';
 /* fenêtre d'import : à part, accrochée au <body> (un en-tête avec filtre ou transform casserait un affichage plein écran) */
 var mh=null,mr=null;
 if(imp){mh=document.createElement('div');mh.id='eps-barre-modal';mh.setAttribute('data-noprint','');mr=mh.attachShadow({mode:'open'});
  mr.innerHTML='<style>:host{all:initial;font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}@media print{:host{display:none}}'+
  '[hidden]{display:none!important}'+
  '.o{position:fixed;inset:0;z-index:2147483600;background:rgba(5,10,25,.7);display:flex;align-items:center;justify-content:center;padding:14px}'+
  '.m{background:#fff;color:#1b2333;border-radius:18px;max-width:480px;width:100%;max-height:92vh;overflow:auto;padding:20px;box-shadow:0 24px 60px rgba(0,0,0,.45);font-weight:500}'+
  '.m h2{margin:0 0 8px;font-size:1.15rem;line-height:1.25}.m p{margin:0 0 10px;font-size:.9rem;line-height:1.45;color:#475069}'+
  '.st{padding:10px 12px;border-radius:12px;background:#eef3ff;margin:0 0 12px;font-size:.92rem;line-height:1.4}.st.ok{background:#e4f8ec}.st.ko{background:#fff1e6}'+
  '.m button,.m a.k,.m label.k{display:block;width:100%;box-sizing:border-box;text-align:center;text-decoration:none;font:inherit;font-weight:700;padding:12px 14px;margin-top:8px;border:0;border-radius:12px;background:#1d4ed8;color:#fff;cursor:pointer}'+
  '.m .alt{background:#eef1f8!important;color:#1b2333!important}.m small{display:block;font-weight:500;font-size:.8rem;margin-top:3px;opacity:.85}'+
  '.r{margin-top:10px;font-size:.88rem;line-height:1.4}.r.ok{color:#0b7a3b}.r.ko{color:#b3361b}input[type=file]{display:none}</style>'+
  '<div class="o" id="ov" hidden role="dialog" aria-modal="true" aria-label="Import des élèves"><div class="m"><h2>👥 Import des élèves depuis MesAppsEPS</h2>'+
   '<div class="st" id="st">Recherche de la liste des élèves…</div>'+
   '<button type="button" id="b1" hidden>↻ Utiliser cette liste dans l’application<small>La liste d’élèves de '+NOM+' est déjà sur cet appareil.</small></button>'+
   '<label class="k" id="b2">📂 Choisir le fichier compilé MesAppsEPS (.xlsx)<small>Fichier exporté depuis '+NOM+' : « Exporter le fichier compilé ». Utile si la liste est absente de cet appareil ou de ce navigateur.</small><input type="file" id="f" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"></label>'+
   '<a class="k alt" href="'+BASE+'" target="_blank" rel="noopener">Ouvrir '+NOM+' (importer la liste Pronote) ↗</a>'+
   '<div class="r" id="r" role="status"></div><button type="button" class="alt" id="x">Fermer</button></div></div>';
  document.body.appendChild(mh)}
 /* data-boutons="page" : l'appli affiche ses propres boutons ; on branche seulement la fenêtre d'import sur [data-eps-import] */
 if(sc&&sc.dataset.boutons==='page'){var pb=document.querySelector('[data-eps-import]');if(pb&&imp)bindImport(mr,pb);var qb=document.querySelector('[data-eps-qr]');if(qb&&qrp)qb.onclick=lancerScan;if(SV.on)svPage(c);return}
 function poser(){
  if(host.isConnected)return;
  var e=dans?emplacement(host):null;
  if(e&&e.ref&&e.ref.parentNode===e.p)e.p.insertBefore(host,e.ref);else if(e)e.p.appendChild(host);
  else(document.body.firstChild?document.body.insertBefore(host,document.body.firstChild):document.body.appendChild(host))}
 if(dans){if(emp.ref)emp.p.insertBefore(host,emp.ref);else emp.p.appendChild(host)}
 else(document.body.firstChild?document.body.insertBefore(host,document.body.firstChild):document.body.appendChild(host));
 /* si l'appli reconstruit son en-tête, on remet les boutons */
 try{new MutationObserver(function(){if(!host.isConnected)poser()}).observe(document.body,{childList:true,subtree:true})}catch(x){}
 /* petit écran : libellés courts */
 function lab(){var petit=window.innerWidth<=520;
  root.querySelectorAll('.l').forEach(function(l){var s=l.nextElementSibling;if(s){l.style.display=petit?'none':'';s.hidden=!petit}})
  root.querySelectorAll('.rl').forEach(function(x){x.style.display=petit&&dans?'none':''})}
 function teinte(){if(!dans||!host.isConnected)return;var h=host.parentNode&&host.parentNode.closest&&(host.parentNode.closest(ENTETE)||host.parentNode),t=h&&h.querySelector('h1,h2,.brand,.logo');if(!t)return;var c=getComputedStyle(t).color,m=c.match(/[\d.]+/g);if(m&&(m.length<4||+m[3]>0.9)){host.style.color=c}}
 teinte();setTimeout(teinte,600);
 lab();window.addEventListener('resize',lab);
 if(imp)bindImport(mr,root.querySelector('#bi'));
 bindQR(root);
 if(SV.on)svBrancher(root.querySelector('#sv'));
 masquerAnciens(host);
}

/* ───── QR code des données de l'élève (élève → professeur), identique dans toutes les applis ───── */
function chargeQRX(){return window.QRX?Promise.resolve(window.QRX):new Promise(function(ok,ko){var x=document.createElement('script');x.src=DIR+'biblio-qr.js';x.onload=function(){window.QRX?ok(window.QRX):ko(new Error('Module QR indisponible'))};x.onerror=function(){ko(new Error('Module QR indisponible hors connexion : rouvrez l’appli une fois en ligne.'))};document.head.appendChild(x)})}
var SANS=function(t){return String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')};
async function paquetEleve(){if(!window.ELEVE||!window.EPS)return null;var e=await ELEVE.courant();if(!e)return null;
 var r=(await EPS.all()).find(function(x){return x.id===e.id})||{},x={},n=0;
 for(var a in (r.ext||{})){var d=r.ext[a];if(!d||typeof d!=='object')continue;var l=Array.isArray(d.lignes)?d.lignes.length:Object.keys(d).length;if(!l)continue;x[a]=d;n+=l}
 return n?{k:'ER',v:1,e:[e.nom,e.prenom,e.classe||''],x:x,n:n}:null}
async function integrerEleve(o){
 if(!o||o.k!=='ER'||!Array.isArray(o.e)||!o.x||typeof o.x!=='object')return'❌ Ce QR code ne vient pas de MesAppsEPS Élève.';
 var nom=String(o.e[0]||'').trim(),pre=String(o.e[1]||'').trim(),cl=String(o.e[2]||'').trim();if(!nom||!pre)return'❌ QR sans nom d’élève.';
 var all=await EPS.all(),c=all.filter(function(x){return SANS(x.nom)===SANS(nom)&&SANS(x.prenom)===SANS(pre)}),el=c.find(function(x){return SANS(x.classe)===SANS(cl)})||c[0],neuf=false;
 if(!el){el=await EPS.putEleve({nom:nom,prenom:pre,classe:cl});neuf=true}
 var apps=[],nb=0;
 for(var a in o.x){if(!/^[\w.-]{1,60}$/.test(a)||a==='__proto__')continue;var d=o.x[a];if(!d||typeof d!=='object')continue;
  if(Array.isArray(d.lignes)){var k=0;for(var i=0;i<d.lignes.length&&i<2000;i++){var l=d.lignes[i];if(l&&typeof l==='object'&&!Array.isArray(l)){await EPS.addLigne(a,el.id,l);k++}}if(k){apps.push(a);nb+=k}}
  else{await EPS.setExt(a,el.id,d);apps.push(a);nb++}}
 return'✅ '+nom.toUpperCase()+' '+pre+(cl?' ('+cl+')':'')+' : '+nb+' donnée'+(nb>1?'s':'')+' enregistrée'+(nb>1?'s':'')+' · '+apps.length+' appli'+(apps.length>1?'s':'')+(neuf?' · élève ajouté à la base':'')}
function lancerScan(){chargeQRX().then(function(Q){var n=0;
  Q.scanner('Scanner le QR code d’un élève',async function(o){var m=await integrerEleve(o);if(/^✅/.test(m))n++;return m},{continu:true,onClose:function(){if(n&&confirm(n+' élève'+(n>1?'s':'')+' mis à jour. Recharger l’application pour afficher les nouvelles données ?'))location.reload()}})}).catch(function(e){alert(e.message||e)})}
function montrerMonQR(){Promise.all([chargeQRX(),paquetEleve()]).then(function(v){var Q=v[0],p=v[1];if(!p)return alert('Aucune donnée à envoyer pour l’instant.');
   Q.afficher(p,{titre:'Mon QR code pour le professeur',sous:esc(p.e[1]+' '+p.e[0].toUpperCase())+(p.e[2]?' · '+esc(p.e[2]):'')+' · '+p.n+' donnée'+(p.n>1?'s':''),aide:'Le professeur le scanne avec le bouton « QR élève » de ses applications MesAppsEPS.'})}).catch(function(e){alert(e.message||e)})}
window.EPS_QR={scanner:lancerScan,afficherMonQR:montrerMonQR,paquet:paquetEleve};
function bindQR(root){
 var bq=root.querySelector('#bq'),be=root.querySelector('#be');
 if(bq)bq.onclick=lancerScan;
 if(be){var maj=async function(){try{be.hidden=!(await paquetEleve())}catch(e){be.hidden=true}};
  maj();setInterval(maj,4000);document.addEventListener('eleve-change',maj);be.onclick=montrerMonQR}}
/* Masque les anciens liens « Retour au portail » de l'en-tête de l'appli (doublons) */
function masquerAnciens(host){
 var cibles=CIBLES;
 function passe(){document.querySelectorAll('a[href]').forEach(function(a){
  if(a.dataset.epsBarre||host.contains(a))return;var h;try{h=norm(a.href)}catch(e){return}
  if(cibles.indexOf(h)<0)return;
  if(a.closest('footer,#eps-bandeau'))return;
  var top=a.getBoundingClientRect().top+window.scrollY;
  var entete=a.closest('header,.top,.topbar,.hdr,nav,.head')||/(^|\s)(back|home|retour|ib|hbtn)(\s|$)/.test(a.className);
  if(entete&&top<220){a.dataset.epsBarre='1';a.style.display='none'}})}
 passe();var n=0,t=setInterval(function(){passe();if(++n>12)clearInterval(t)},500);
 try{new MutationObserver(function(){passe()}).observe(document.body,{childList:true,subtree:true})}catch(e){}
}
/* ───── Fenêtre d'import ───── */
function bindImport(root,btn){
 var $=function(s){return root.querySelector(s)},ov=$('#ov'),st=$('#st'),r=$('#r'),b1=$('#b1');
 function msg(t,k){r.className='r'+(k?' '+k:'');r.textContent=t}
 async function etat(){
  r.textContent='';b1.hidden=true;
  if(!window.EPS){st.className='st ko';st.textContent='Cette application ne peut pas lire la liste des élèves (module manquant). Utilisez le fichier compilé ci-dessous.';return}
  try{var L=await EPS.all(),cl={};L.forEach(function(e){if(e.classe)cl[e.classe]=1});var k=Object.keys(cl);
   if(L.length){st.className='st ok';st.innerHTML='✅ <b>'+L.length+' élève'+(L.length>1?'s':'')+'</b> disponible'+(L.length>1?'s':'')+' sur cet appareil'+(k.length?' · '+k.length+' classe'+(k.length>1?'s':'')+' ('+esc(k.slice(0,6).join(', '))+(k.length>6?'…':'')+')':'')+'.';b1.hidden=false}
   else{st.className='st ko';st.innerHTML='⚠ <b>Aucun élève</b> sur cet appareil. Importez le fichier compilé ci-dessous, ou ouvrez le portail pour importer la liste Pronote.'}
  }catch(e){st.className='st ko';st.textContent='Base locale inaccessible : '+(e&&e.message||e)}}
 function fermer(){ov.hidden=true}
 btn.onclick=function(){ov.hidden=false;etat()};$('#x').onclick=fermer;ov.addEventListener('click',function(e){if(e.target===ov)fermer()});
 root.addEventListener('keydown',function(e){if(e.key==='Escape')fermer()});
 b1.onclick=function(){msg('Actualisation…','ok');try{window.dispatchEvent(new CustomEvent('eps-eleves-maj'))}catch(e){}setTimeout(function(){location.reload()},250)};
 $('#f').onchange=async function(e){var f=e.target.files[0];e.target.value='';if(!f)return;
  if(!/\.xlsx$/i.test(f.name)){msg('Choisissez le fichier .xlsx compilé exporté depuis '+(window.EPS?'MesAppsEPS':'le portail')+' (la liste Pronote .csv s’importe dans le portail).','ko');return}
  if(!window.EPS){msg('Module eps-core.js absent de cette application.','ko');return}
  msg('Import en cours…');
  try{var res=await EPS.importXLSX(await f.arrayBuffer(),f.name,{creer:true});
   var L=await EPS.all();if(!L.length)throw new Error('le fichier ne contient aucun élève (feuille « Élèves » vide ou absente).');
   msg('✅ '+(res.add||0)+' élève(s) ajouté(s), '+(res.upd||0)+' mis à jour. Actualisation…','ok');
   try{window.dispatchEvent(new CustomEvent('eps-eleves-maj'))}catch(x){}setTimeout(function(){location.reload()},900)
  }catch(er){msg('❌ '+(er&&er.message||er),'ko')}};
}
/* ───── Sauvegarde automatique dans le dossier de MesAppsEPS (applis prof) ─────
   Identique à la sauvegarde automatique du portail : même dossier (base « MesAppsEPS_cfg », clé « dossier »),
   même fichier, mêmes repères (EPS_DERNIERE_SAUVEGARDE, EPS_BK_FP) : portail et applis ne font jamais deux fois la même écriture. */
function svCfg(m,f){return new Promise(function(ok,ko){var r=indexedDB.open('MesAppsEPS_cfg',1);r.onupgradeneeded=function(){r.result.createObjectStore('k')};r.onerror=function(){ko(r.error)};
 r.onsuccess=function(){try{var tx=r.result.transaction('k',m),q=f(tx.objectStore('k'));tx.oncomplete=function(){ok(q&&q.result)};tx.onerror=function(){ko(tx.error)}}catch(e){ko(e)}}})}
function svLs(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function svCles(){var k=[];try{for(var i=0;i<localStorage.length;i++){var n=localStorage.key(i);if(n&&!SV.exc.test(n))k.push(n)}}catch(e){}return k}
/* eps-core.js : celui de l'appli, sinon celui du portail (même domaine) */
function svEPS(){if(window.EPS)return Promise.resolve(window.EPS);if(SV.charge)return SV.charge;
 SV.charge=new Promise(function(ok){var s=document.createElement('script');s.src='https://vinztoc.github.io/MesAppsEPS_Prof/eps-core.js';s.onload=function(){ok(window.EPS||null)};s.onerror=function(){ok(null)};document.head.appendChild(s)});return SV.charge}
async function svObjet(E){var ls={};svCles().forEach(function(k){ls[k]=localStorage.getItem(k)});
 return{format:'MesAppsEPS-sauvegarde-complete',v:1,date:new Date().toISOString(),portail:'',appli:location.pathname.replace(/\/+$/,'').split('/').pop()||'',eleves:await E.all(),meta:await E.meta(),stockage:ls}}
function svEmpreinte(o){var t=JSON.stringify([o.eleves,o.stockage]),h=5381;for(var i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;return t.length+':'+h}
async function svEcrire(force){if(!(SV.dir&&SV.ok)||SV.cours)return false;var E=await svEPS();if(!E)return false;
 SV.cours=true;try{var o=await svObjet(E);SV.nb=o.eleves.length;if(!o.eleves.length)return false;
  var fp=svEmpreinte(o);if(!force&&fp===svLs('EPS_BK_FP'))return false;
  var txt=JSON.stringify(o),jour=new Date().toISOString().slice(0,10),noms=['Mes_Apps_EPS_sauvegarde_auto.json','Mes_Apps_EPS_sauvegarde_'+jour+'.json'];
  for(var i=0;i<noms.length;i++){var fh=await SV.dir.getFileHandle(noms[i],{create:true}),w=await fh.createWritable();await w.write(txt);await w.close()}
  try{var v=[];for await(var en of SV.dir.entries())if(/^Mes_Apps_EPS_sauvegarde_\d{4}-\d\d-\d\d\.json$/.test(en[0]))v.push(en[0]);v.sort().slice(0,-7).forEach(function(n){SV.dir.removeEntry(n).catch(function(){})})}catch(e){}
  svLs('EPS_DERNIERE_SAUVEGARDE',String(Date.now()));svLs('EPS_BK_FP',fp);SV.err='';return true}finally{SV.cours=false}}
async function svTick(force){if(SV.dir&&SV.ok){try{await svEcrire(force)}catch(e){SV.ok=false;SV.err=(e&&e.message)||String(e)}}svRendre()}
function svQuand(){var t=+svLs('EPS_DERNIERE_SAUVEGARDE')||0;if(!t)return null;var d=new Date(t),n=new Date(),p=function(x){return String(x).padStart(2,'0')},h=p(d.getHours())+':'+p(d.getMinutes());
 if(d.toDateString()===n.toDateString())return{c:h,l:'à '+h};var hier=new Date(n);hier.setDate(n.getDate()-1);
 if(d.toDateString()===hier.toDateString())return{c:'hier',l:'hier à '+h};return{c:p(d.getDate())+'/'+p(d.getMonth()+1),l:'le '+p(d.getDate())+'/'+p(d.getMonth()+1)+' à '+h}}
function svRendre(){var b=SV.btn;if(!b)return;var q=svQuand(),petit=window.innerWidth<=520,txt,tit,ko=false;
 if(!SV.dispo){txt=q?'💾 '+(petit?q.c:'Sauvegardé '+q.l):'💾 '+(petit?'—':'Pas encore sauvegardé');ko=!q;
  tit='Sauvegarde automatique dans un dossier indisponible sur tablette ou téléphone. Dernière sauvegarde complète : '+(q?q.l:'aucune')+'. Ouvrez MesAppsEPS Prof pour sauvegarder.'}
 else if(!SV.dir){txt=petit?'💾 Activer':'💾 Sauvegarde auto : activer';ko=true;tit='Choisir le dossier de sauvegarde de MesAppsEPS : les données y sont enregistrées automatiquement.'+(q?' Dernière sauvegarde complète : '+q.l+'.':'')}
 else if(!SV.ok){txt=petit?'⏸ Reprendre':'⏸ Sauvegarde en pause : reprendre';ko=true;tit='Le navigateur demande de réautoriser le dossier « '+SV.dir.name+' ».'+(SV.err?' ('+SV.err+')':'')}
 else{txt=q?'💾 '+(petit?q.c:'Sauvegardé '+q.l):'💾 '+(petit?'Auto':'Sauvegarde auto active');
  tit='Sauvegarde automatique active dans le dossier « '+SV.dir.name+' » (Mes_Apps_EPS_sauvegarde_auto.json). '+(q?'Dernière sauvegarde '+q.l+'. ':'')+(SV.nb===0?'Aucun élève sur cet appareil : rien à sauvegarder pour l’instant. ':'')+'Cliquer pour sauvegarder maintenant.'}
 /* appli des deux portails ouverte par un élève : pas de pastille tant qu'il n'y a rien à sauvegarder */
 var cache=!SV.dir&&!q&&!SV.nb;
 b.textContent=txt;b.title=tit;b.setAttribute('aria-label',tit);b.hidden=cache;b.classList.toggle('ko',ko)}
async function svClic(){var b=SV.btn;
 if(!SV.dispo){location.href=BASE;return}
 try{if(!SV.dir){var d=await window.showDirectoryPicker({id:'mesappseps',mode:'readwrite'});SV.dir=d;SV.ok=true;try{await svCfg('readwrite',function(st){return st.put(d,'dossier')})}catch(e){}}
  else if(!SV.ok){SV.ok=(await SV.dir.requestPermission({mode:'readwrite'}))==='granted'}
  b.textContent='💾 …';await svTick(true);
  if(SV.ok&&SV.nb===0){b.textContent='💾 Aucun élève à sauvegarder';setTimeout(svRendre,2500)}}
 catch(e){if(!e||e.name!=='AbortError'){SV.err=(e&&e.message)||String(e)}svRendre()}}
function svBrancher(btn){if(!btn)return;SV.btn=btn;btn.onclick=svClic;svRendre();if(SV.pret)return;SV.pret=true;
 (async function(){var E=await svEPS();try{if(E)SV.nb=(await E.all()).length}catch(e){}
  if(SV.dispo){try{var d=await svCfg('readonly',function(st){return st.get('dossier')});if(d){SV.dir=d;SV.ok=(await d.queryPermission({mode:'readwrite'}))==='granted'}}catch(e){}}
  svTick(false)})();
 setInterval(function(){svTick(false)},30000);
 document.addEventListener('visibilitychange',function(){if(document.hidden)svTick(false);else svRendre()});
 addEventListener('pagehide',function(){svTick(false)});addEventListener('storage',svRendre);addEventListener('resize',svRendre)}
/* data-boutons="page" : pastille dans [data-eps-sauvegarde], sinon petite pastille en bas à gauche */
function svPage(c){var cible=document.querySelector('[data-eps-sauvegarde]'),h=document.createElement('div');h.id='eps-sauvegarde';h.setAttribute('data-noprint','');
 var r=h.attachShadow({mode:'open'});
 r.innerHTML='<style>:host{all:initial;'+(cible?'display:inline-flex;':'position:fixed;left:10px;bottom:10px;z-index:2147482000;')+'font:600 13px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}@media print{:host{display:none}}[hidden]{display:none!important}'+
  'button{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;min-height:32px;border-radius:999px;font:inherit;cursor:pointer;white-space:nowrap;font-variant-numeric:tabular-nums;'+
  (cible?'border:1px solid color-mix(in srgb,currentColor 45%,transparent);background:color-mix(in srgb,currentColor 10%,transparent);color:inherit}':'border:1px solid '+c.bd+';background:'+c.bg+';color:'+c.txt+';box-shadow:0 2px 8px rgba(0,0,0,.35)}')+
  'button.ko{border-color:#f59e0b;background:'+(cible?'rgba(245,158,11,.18)':'#5a3a08')+'}</style><button type="button" hidden></button>';
 (cible||document.body).appendChild(h);svBrancher(r.querySelector('button'))}
if(sc&&sc.dataset.ui==='non')return;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
