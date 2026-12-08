const $=id=>document.getElementById(id);
const PHOTO="photo.jpg";
document.documentElement.style.setProperty('--photo','url('+PHOTO+')');
document.querySelectorAll('img[data-ph]').forEach(i=>i.src=PHOTO);
let S={lang:'fr',theme:'or',region:'fra',q:'high',auto:true,save:false,fav:[],pl:[],hist:[],done:0,ans:null,tts:false,vl:'fr-FR'};
try{Object.assign(S,JSON.parse(localStorage.getItem('mt2')||'{}'))}catch(e){}
function save(){try{localStorage.setItem('mt2',JSON.stringify(S))}catch(e){}}
const manualChannels=[];
const T={
fr:{live:"EN DIRECT",welcome:"La télé, la radio et le sport au même endroit",search:"🔍 Rechercher une chaîne...",fav:"⭐ Favoris",fav2:"Favoris",set:"⚙️ Paramètres",set2:"Paramètres",home:"Accueil",radio:"📻 Radios gratuites",radio2:"Radios",about:"À propos"},
en:{live:"LIVE",welcome:"TV, radio and sports in one place",search:"🔍 Search a channel...",fav:"⭐ Favorites",fav2:"Favorites",set:"⚙️ Account and settings",set2:"Account",home:"Home",radio:"📻 Free radios",radio2:"Radios",about:"About"},
sw:{live:"MOJA KWA MOJA",welcome:"Runinga, redio na michezo mahali pamoja",search:"🔍 Tafuta kituo...",fav:"⭐ Vipendwa",fav2:"Vipendwa",set:"⚙️ Akaunti na mipangilio",set2:"Akaunti",home:"Mwanzo",radio:"📻 Redio za bure",radio2:"Redio",about:"Kuhusu"},
pt:{live:"AO VIVO",welcome:"TV, rádio e desporto num só lugar",search:"🔍 Procurar um canal...",fav:"⭐ Favoritos",fav2:"Favoritos",set:"⚙️ Conta e definições",set2:"Conta",home:"Início",radio:"📻 Rádios gratuitas",radio2:"Rádios",about:"Sobre"},
es:{live:"EN VIVO",welcome:"TV, radio y deportes en un solo lugar",search:"🔍 Buscar un canal...",fav:"⭐ Favoritos",fav2:"Favoritos",set:"⚙️ Cuenta y ajustes",set2:"Cuenta",home:"Inicio",radio:"📻 Radios gratis",radio2:"Radios",about:"Acerca de"},
ar:{live:"مباشر",welcome:"تلفزيون وإذاعة ورياضة في مكان واحد",search:"🔍 ابحث عن قناة...",fav:"⭐ المفضلة",fav2:"المفضلة",set:"⚙️ الحساب والإعدادات",set2:"الحساب",home:"الرئيسية",radio:"📻 إذاعات مجانية",radio2:"الإذاعات",about:"حول"},
zh:{live:"直播",welcome:"电视、广播和体育，一站搞定",search:"🔍 搜索频道...",fav:"⭐ 收藏",fav2:"收藏",set:"⚙️ 账户和设置",set2:"账户",home:"首页",radio:"📻 免费广播",radio2:"广播",about:"关于"}
};
function applyLang(){
  const d=T[S.lang]||T.fr;
  document.querySelectorAll('[data-i]').forEach(e=>{const v=d[e.dataset.i];if(v)e.textContent=v});
  document.querySelectorAll('[data-ph]').forEach(e=>e.placeholder=d[e.dataset.ph]);
  document.documentElement.lang=S.lang;document.body.dir=S.lang==='ar'?'rtl':'ltr';
  $('lang').value=S.lang;heading();
}
const TH={or:['#0b0a08','#171410','#d4af37','#000'],vert:['#04140a','#0f2b1a','#00c853','#000'],rouge:['#160606','#2e1111','#e53935','#fff'],jaune:['#141104','#2d2608','#fdd835','#000'],violet:['#0f0720','#241446','#8e44ff','#fff'],rose:['#1a0713','#3a1129','#ff4fa3','#000']};
function applyTheme(){
  const t=TH[S.theme]||TH.or,r=document.documentElement.style;
  r.setProperty('--bg',t[0]);r.setProperty('--pan',t[1]);r.setProperty('--acc',t[2]);r.setProperty('--on',t[3]);
  document.querySelector('meta[name=theme-color]').content=t[0];
}
$('themes').innerHTML=Object.keys(TH).map(k=>`<button style="background:${TH[k][1]};border-color:${TH[k][2]}" onclick="S.theme='${k}';save();applyTheme()">${k[0].toUpperCase()+k.slice(1)}</button>`).join('');
function setWallUrl(u){document.body.style.backgroundImage=u?`linear-gradient(#0009,#000c),url(${u})`:''}
function setWall(inp){const f=inp.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{localStorage.setItem('mtw',r.result);setWallUrl(r.result)}catch(e){alert("Image trop lourde, choisissez une image plus petite.")}};r.readAsDataURL(f)}
function wallFounder(){try{localStorage.setItem('mtw','founder')}catch(e){}setWallUrl(PHOTO)}
function wallClear(){try{localStorage.setItem('mtw','none')}catch(e){}setWallUrl('')}
try{const w=localStorage.getItem('mtw');setWallUrl(w==='none'?'':(!w||w==='founder'||w==='photo.jpg'?PHOTO:w))}catch(e){setWallUrl(PHOTO)}
async function orient(o){
  try{await document.documentElement.requestFullscreen();await screen.orientation.lock(o);$('omsg').textContent="Orientation : "+o}
  catch(e){$('omsg').textContent="Tournez simplement votre téléphone : l'application s'adapte."}
}
function enter(){$('welcome').style.display='none';chime(1.6);ans={};showQ(0)}
function enter0(){$('welcome').style.display='flex'}
function tick(){try{const A=new (window.AudioContext||window.webkitAudioContext)(),o=A.createOscillator(),g=A.createGain();o.frequency.value=880;g.gain.value=.08;o.connect(g);g.connect(A.destination);o.start();o.stop(A.currentTime+.07)}catch(e){}}
function askQ(){const t=$('qt').value.trim();if(!t)return;location.href='mailto:tbvtvofficiel@gmail.com?subject='+encodeURIComponent('Question - MATONDO BAMBA ESPÉRANCE TV NET')+'&body='+encodeURIComponent(t)}

/* Son et ouverture */
function chime(sec){try{
  const A=window.__ac=new (window.AudioContext||window.webkitAudioContext)(),t=A.currentTime,
  N=sec>5?[523,659,784,1047,988,784,880,659,784,1047,1319,1047,988,784,659,523]:[523,659,784,1047],d=(sec||2)/N.length,L=Math.max(d*1.8,.8);
  N.forEach((f,i)=>{const o=A.createOscillator(),g=A.createGain(),s=t+i*d;o.frequency.value=f;
    g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.16,s+.05);g.gain.exponentialRampToValueAtTime(.001,s+L);
    o.connect(g);g.connect(A.destination);o.start(s);o.stop(s+L+.1)})}catch(x){}}
let bootT=null;
function startBoot(ms){$('boot').style.display='flex';chime(ms/1000);clearTimeout(bootT);bootT=setTimeout(()=>{$('boot').style.display='none'},ms)}
function skipBoot(){clearTimeout(bootT);$('boot').style.display='none';try{window.__ac.close()}catch(e){}}

/* Questions avant l'ouverture */
const CTRY=[['RDC 🇨🇩','cd'],['Congo-Brazzaville','cg'],['Cameroun','cm'],["Côte d'Ivoire",'ci'],['Sénégal','sn'],['Mali','ml'],['Burkina Faso','bf'],['Bénin','bj'],['Togo','tg'],['Gabon','ga'],['Guinée','gn'],['Madagascar','mg'],['Maroc','ma'],['Algérie','dz'],['Tunisie','tn'],['Égypte','eg'],['Nigeria','ng'],['Ghana','gh'],['Kenya','ke'],['Rwanda','rw'],['Burundi','bi'],['Angola','ao'],['Afrique du Sud','za'],['France','fr'],['Belgique','be'],['Suisse','ch'],['Canada','ca'],['États-Unis','us'],['Royaume-Uni','uk'],['Allemagne','de'],['Espagne','es'],['Portugal','pt'],['Italie','it'],['Brésil','br'],['Haïti','ht'],['Chine','cn'],['Inde','in'],['Arabie saoudite','sa'],['Turquie','tr']];
const QS=[
 {k:'hello',t:"Bonjour, j'espère que vous allez bien !",o:['😊 Très bien','🙂 Ça va','😕 Pas trop bien','🤐 Je préfère ne pas répondre']},
 {k:'sexe',t:'Vous êtes :',o:['👩 Une femme','👨 Un homme','🤐 Je préfère ne pas répondre']},
 {k:'fav',t:'Quelle est votre chaîne préférée ?',m:0,o:['⚽ FIFA / Football','🎬 Action et films','🎵 Musique','📰 Infos','✝️ Religion','🧒 Enfants']},
 {k:'pays',t:'Dans quel pays êtes-vous ?',c:1}
];
let qi=0,ans={};
function showQ(i){
  qi=i;const q=QS[i];$('qz').style.display='flex';
  $('q-n').textContent=(i+1)+' / '+QS.length;$('q-t').textContent=q.t;$('q-b').textContent=i===QS.length-1?'Terminer':'Suivant';
  $('q-o').innerHTML=q.c?'<select id="q-c"><option value="">Choisissez votre pays</option>'+CTRY.map(c=>`<option value="${c[1]}">${c[0]}</option>`).join('')+'</select>'
    :q.o.map((o,j)=>`<button class="opt" id="op${j}" onclick="pick(${j})">${o}</button>`).join('');
  if(q.c&&ans.pays)$('q-c').value=ans.pays;
}
function pick(j){
  const q=QS[qi];if((ans[q.k]||[]).length)return;
  ans[q.k]=[j];
  q.o.forEach((_,k)=>{const b=$('op'+k);b.classList.toggle('on',k===j);b.disabled=true});
  setTimeout(()=>skipQ(),350);
}
function nextQ(){const q=QS[qi];if(q.c&&$('q-c').value)ans.pays=$('q-c').value;skipQ()}
function skipQ(){if(qi<QS.length-1)showQ(qi+1);else endQ()}
function redoQ(){ans={};showQ(0)}
function endQ(){
  S.done=1;S.ans=ans;if(ans.pays)S.region=ans.pays;save();
  $('qz').style.display='none';$('region').innerHTML='<option value="fra">Chaînes en français (par défaut)</option>'+CTRY.map(c=>`<option value="${c[1]}">${c[0]}</option>`).join('');$('region').value=S.region;renderSp();loadChannels();startBoot(10000);
}
function renderSp(){
  $('sp').innerHTML=`<button class="btn fw" onclick="go('pl')">➕ Ajouter une playlist</button><button class="btn fw" onclick="go('home');pickCat('Cachées')">👁 Voir les chaînes cachées (${(S.bad||[]).length})</button>`;
}
function quitApp(){
  if(!confirm("Quitter MATONDO BAMBA ESPÉRANCE TV NET ?"))return;
  try{closePlayer()}catch(e){}
  document.body.innerHTML='<div style="position:fixed;inset:0;background:#000;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Georgia,serif;text-align:center;padding:20px"><h2 style="color:#d4af37">À bientôt 👋</h2><p>Merci d\'avoir utilisé MATONDO BAMBA ESPÉRANCE TV NET.</p><p style="color:#aaa;font-size:13px">Vous pouvez fermer cette page.</p></div>';
  try{window.close()}catch(e){}
  setTimeout(()=>{location.replace('about:blank')},700);
}

/* Assistant Mathy (réponses préparées) */
const BOT=[[/regard|chaîne|chaine|marche|fonctionne|ouvre/,"Touchez une chaîne puis le bouton ▶. Si une chaîne ne s'ouvre pas, essayez-en une autre : certaines sont temporairement indisponibles."],[/radio|okapi|top congo/,"Ouvrez l'onglet « Radios » : cherchez Okapi, Top Congo ou une autre radio."],[/playlist|liste|m3u|ajouter|url/,"Ouvrez l'onglet « Playlists » : collez le lien https d'une playlist ou choisissez un fichier .m3u. Ajoutez uniquement des listes autorisées."],[/pays|région|region/,"Paramètres → Région et pays : choisissez votre pays pour voir ses chaînes."],[/donn|forfait|internet|qualit|lent/,"Paramètres → Économiseur de données : activez-le pour consommer moins d'Internet."],[/prix|payer|argent|gratuit/,"L'application est gratuite pendant un an, jusqu'au 28 novembre 2027."],[/contact|aide|whatsapp|mathy|écrire|ecrire/,"Écrivez à Mathy sur WhatsApp : +243 892909231."]];

/* Playlists */
function plTab(t){$('pl-u').style.display=t==='url'?'block':'none';$('pl-f').style.display=t==='file'?'block':'none'}
function openPl(i){const n=S.pl[i].n;go('home');selected=n;buildCats();heading();render()}
function renderPl(){
  $('pl-l').innerHTML=S.pl.map((p,i)=>{const n=list.filter(c=>c.category===p.n).length;
    return `<div class="row"><div class="rl">📺</div><div style="flex:1" onclick="openPl(${i})"><b>${esc(p.n)}</b><br><small class="mu">${n?n+' chaînes':'⚠️ 0 chaîne : lien bloqué, liste vide ou flux non sécurisés (http)'}</small></div><button class="btn" onclick="openPl(${i})">▶ Ouvrir</button><button class="btn red" onclick="delPl(${i})">🗑</button></div>`}).join('')||'<p class="mu">Aucune playlist ajoutée.</p>';
}
function delPl(i){S.pl.splice(i,1);save();renderPl();loadChannels()}
async function addPl(n,u){
  const m=$('pl-m');n=(n||$('pl-n').value||'').trim();
  const file=!u&&$('pl-f').style.display!=='none'?$('pl-file').files[0]:null;
  m.textContent='⏳ Vérification de la playlist…';
  try{
    let txt,via='';
    if(file)txt=await file.text();
    else{
      u=(u||$('pl-url').value).trim();
      if(!/^https?:\/\//i.test(u))return m.textContent='Le lien doit commencer par https://';
      try{txt=await (await fx(u,15000,2)).text()}
      catch(e){m.textContent='⏳ Lecture via un relais public…';txt=await (await fx(RELAY+encodeURIComponent(u),20000,2)).text();via=' (lue via un relais public)'}
    }
    let ch=parseM3U(txt);if(!ch.length)ch=parseUrls(txt);
    const skipped=(txt.match(/^\s*http:\/\//gim)||[]).length;
    if(!ch.length)return m.textContent="Aucune chaîne lisible : "+(skipped?skipped+" flux en « http » ne peuvent pas être lus dans une page sécurisée.":"la liste est vide ou n'est pas une playlist M3U.");
    n=n||(file?file.name.replace(/\.[^.]+$/,''):new URL(u).hostname);
    S.pl=S.pl.filter(p=>p.n!==n);
    S.pl.push(file?{n,ch:ch.slice(0,3000).map(c=>({...c,category:n}))}:{n,u});
    save();m.textContent='✅ '+ch.length+' chaînes ajoutées'+via+(skipped?' ('+skipped+' flux « http » ignorés)':'')+'.';
    await loadChannels();renderPl();const i=S.pl.findIndex(p=>p.n===n);if(i>=0)openPl(i);
  }catch(e){m.textContent="Impossible de lire cette playlist : lien incorrect, site fermé ou accès refusé. Essayez de télécharger le fichier .m3u puis de l'importer avec l'onglet « Fichier »."}
}

/* Mathy TV */
const MT=[
 ...['hJMLlvkMAfk','JBAvRdDY4nk','ChmaWWspU6Y','CDazmTtyKbo','zk7aRoB8zoY'].map((id,i)=>({p:'yt',id,u:'https://youtu.be/'+id,t:'Vidéo YouTube '+(i+1)})),
 ...['18gwNngLRn','1JLczx7kdd','1Bcui4HJ81','18L4SP4iGy','1CXvK2NnuW'].map((id,i)=>({p:'fb',u:'https://www.facebook.com/share/'+id+'/',t:'Publication Facebook '+(i+1)})),
 ...['ZN8HgCfgy','ZN8HgCxsQ','ZN8HgvU98','ZN8HgCSQ6','ZN8HgqQgJ'].map((id,i)=>({p:'tt',u:'https://vm.tiktok.com/'+id+'/',t:'Vidéo TikTok '+(i+1)}))
];
const PN={yt:'YouTube',fb:'Facebook',tt:'TikTok'},PCL={yt:'#c4302b',fb:'#1877f2',tt:'#111'};
let mtf='all',mtDone=false;
function mtF(f){mtf=f;[...$('mt-f').children].forEach((b,i)=>b.classList.toggle('on',['all','yt','fb','tt'][i]===f));mtR()}
function mtBg(v){const u=v.p==='yt'?'https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg':v.img;return u?`url("${u}") center/cover`:PCL[v.p]}
function mtR(){
  $('mt-l').innerHTML=MT.map((v,i)=>({v,i})).filter(({v})=>mtf==='all'||v.p===mtf).map(({v,i})=>`<div class="card"><div class="th" onclick="mtOpen(${i})" style="background:${mtBg(v)};color:#fff;height:110px">${v.p==='yt'||v.img?'':'<b>'+PN[v.p]+'</b>'}<span class="pl">▶</span></div>
  <div class="mt"><div><h3>${esc(v.t)}</h3><p>${PN[v.p]}</p></div></div>
  <div style="padding:0 10px 12px"><button class="btn" onclick="mtOpen(${i})">▶ Regarder ici</button> <a style="color:var(--acc);margin-left:6px" href="${esc(v.u)}" target="_blank" rel="noopener">↗ Ouvrir</a></div></div>`).join('');
}
async function mtPrev(){
  for(const v of MT){
    try{
      if(v.p==='yt'){const j=await (await fetch('https://noembed.com/embed?url='+encodeURIComponent(v.u))).json();if(j.title)v.t=j.title}
      else{const d=(await (await fetch('https://api.microlink.io/?url='+encodeURIComponent(v.u))).json()).data||{};
        if(d.image&&d.image.url)v.img=d.image.url;if(d.title&&d.title.length>4&&!/^(facebook|tiktok)/i.test(d.title))v.t=d.title.slice(0,70)}
      mtR();
    }catch(e){}
  }
}
function mtInit(){if(mtDone)return;mtDone=true;mtR();mtPrev()}
async function mtOpen(i){
  const v=MT[i],b=$('vm-b');$('vm').style.display='flex';$('vm-o').href=v.u;$('vm-t').textContent=v.t;
  let src='',h=260;
  if(v.p==='yt')src='https://www.youtube-nocookie.com/embed/'+v.id+'?autoplay=1&rel=0';
  else if(v.p==='fb'){src='https://www.facebook.com/plugins/post.php?href='+encodeURIComponent(v.u)+'&show_text=true&width=360';h=520}
  else{b.innerHTML='<p class="mu">Chargement...</p>';
    try{const j=await (await fetch('https://www.tiktok.com/oembed?url='+encodeURIComponent(v.u))).json(),k=(j.html||'').match(/data-video-id="(\d+)"/);if(k){src='https://www.tiktok.com/embed/v2/'+k[1];h=600}}catch(e){}}
  b.innerHTML=src?`<iframe src="${src}" style="width:100%;height:${h}px;border:0;border-radius:12px;background:#000" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe><p class="mu">Si la vidéo ne s'affiche pas ici, touchez « Ouvrir sur la plateforme d'origine ».</p>`
    :`<p class="notice">Cette vidéo ne peut pas s'afficher ici. Touchez « Ouvrir sur la plateforme d'origine ».</p>`;
}
function mtClose(){$('vm').style.display='none';$('vm-b').innerHTML=''}

/* Partage officiel de la plateforme */
const SITE='https://tbvtvofficiel-cyber.github.io/mathy-tv/';
function shareApp(){const d={title:'MATONDO BAMBA ESPÉRANCE TV NET',text:'Regardez les chaînes TV et radios gratuites sur MATONDO BAMBA ESPÉRANCE TV NET',url:SITE};if(navigator.share){navigator.share(d).catch(()=>{})}else copyApp()}
function copyApp(){const ok=()=>alert('Lien copié avec succès !'),no=()=>prompt('Copiez ce lien :',SITE);if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(SITE).then(ok,no);else no()}

/* Navigation */
const PAGES=['home','radio','mtv','fav','pl','set'];
function go(p){
  PAGES.forEach(k=>{$('v-'+k).classList.toggle('show',k===p);{const b=$('n-'+k);if(b)b.classList.toggle('on',k===p)}});
  if(p==='fav')renderFavs();if(p==='mtv')mtInit();if(p==='pl')renderPl();if(p==='set')renderSp();
  if(p==='radio'&&!radios.length)loadRadios('');
  window.scrollTo(0,0);
}

/* Chaînes */
let list=[],selected='Tous',hls=null,cur=null,radios=[];
const AFR=['sn','ci','cm','ga','ma','dz','tn','cg','bf','ml','ne','bj','tg','mg','ng','gh','ke','rw','bi','td','cf','gn','mr','dj'];
function catOf(g,id,n){
  const x=(g||'').toLowerCase(),w=(n||'').toLowerCase(),c=((id||'').split('@')[0].split('.').pop()||'').toLowerCase();
  if(/fifa/.test(w))return 'Sports';
  if(/gospel/.test(w))return 'Gospel';
  if(/\btrace\b/.test(w))return 'Trace';
  if(/\bkto\b/.test(w))return 'KTO';
  if(/novela/.test(w))return 'Novelas';
  if(/kitoko|urban|clip|mtv|\brap\b|afro|musical/.test(w))return 'Musique';
  if(/boomerang|nickelodeon|nick jr|cartoon|disney|gulli|tfou|piwi|canal j|toon|zouzous|baby/.test(w))return 'Dessins animés';
  if(/\baction\b/.test(w))return 'Action';
  if(c==='cd')return 'RDC 🇨🇩';
  if(c==='cn')return 'Chaînes chinoises';
  if(/radio/.test(x))return 'Radios internationales';
  if(/news/.test(x))return 'Infos';
  if(/sport/.test(x))return 'Sports';
  if(/relig/.test(x))return 'Religion';
  if(/kids|child|family/.test(x))return 'Enfants';
  if(/animation/.test(x))return 'Dessins animés';
  if(/movie|classic/.test(x))return 'Films';
  if(/series/.test(x))return 'Séries';
  if(/music/.test(x))return 'Musique';
  if(/document|education|science|culture/.test(x))return 'Documentaires';
  if(AFR.includes(c))return 'Afrique';
  return 'Chaînes françaises';
}
const nm=n=>n.replace(/\s*(\(\d+p\)|\[[^\]]*\])/g,'').trim();
function parseM3U(t){
  const L=t.split(/\r?\n/),out=[];
  for(let i=0;i<L.length;i++){
    if(!L[i].startsWith('#EXTINF'))continue;
    const raw=L[i].split(',').pop(),n=nm(raw),
      logo=(L[i].match(/tvg-logo="([^"]*)"/)||[])[1]||'',
      id=(L[i].match(/tvg-id="([^"]*)"/)||[])[1]||'',
      g=((L[i].match(/group-title="([^"]*)"/)||[])[1]||'').split(';')[0];
    let url='';
    for(let j=i+1;j<L.length;j++){const l=L[j].trim();if(l&&!l.startsWith('#')){url=l;break}if(l.startsWith('#EXTINF'))break}
    if(url.startsWith('https://')&&n)out.push({name:n,logo,category:catOf(g,id,n),url,id,geo:/geo-?blocked/i.test(raw),q:(raw.match(/\((\d{3,4}p)\)/)||[])[1]||'',nt:/not 24\/7/i.test(raw)});
  }
  return out;
}
/* Réseau stable : délais, reprises automatiques et cache */
async function fx(u,ms,tries){
  for(let i=0;i<(tries||3);i++){
    const c=new AbortController(),tm=setTimeout(()=>c.abort(),(ms||12000)+i*6000);
    try{const r=await fetch(u,{signal:c.signal});clearTimeout(tm);if(r.ok)return r;if(r.status===404)break}catch(e){clearTimeout(tm)}
    await new Promise(r=>setTimeout(r,700*(i+1)));
  }
  throw new Error('net');
}
async function cacheGet(u){try{const c=await caches.open('mbe-data'),r=await c.match(u);return r?{t:+r.headers.get('x-t')||0,x:await r.text()}:null}catch(e){return null}}
async function cachePut(u,t){try{const c=await caches.open('mbe-data');await c.put(u,new Response(t,{headers:{'x-t':String(Date.now()),'Content-Type':'text/plain'}}))}catch(e){}}
const RELAY='https://api.allorigins.win/raw?url=';
async function m3u(u,relay){
  const c=await cacheGet(u);
  const get=async()=>{try{return await (await fx(u)).text()}catch(e){if(!relay)throw e;return await (await fx(RELAY+encodeURIComponent(u),20000,2)).text()}};
  const refresh=()=>get().then(t=>{if(/#EXT|https?:\/\//.test(t))cachePut(u,t);return t});
  if(c){if(Date.now()-c.t>6*3600e3)refresh().catch(()=>{});return c.x}
  return refresh();
}
function parseUrls(t){return t.split(/\r?\n/).map(l=>l.trim()).filter(l=>/^https:\/\/\S+$/i.test(l)).map((u,i)=>{let n='Chaîne '+(i+1);try{n=decodeURIComponent(new URL(u).pathname.split('/').filter(Boolean).slice(-2,-1)[0]||n)}catch(e){}return{name:n,logo:'',category:'Autres',url:u,id:'',geo:false,q:'',nt:false}})}
async function getM3U(u,cat,relay){try{const t=await m3u(u,relay);let L=parseM3U(t);if(!L.length)L=parseUrls(t);return cat?L.map(c=>({...c,category:cat})):L}catch(e){return []}}
function loadHls(){return new Promise(res=>{if(window.Hls)return res(true);const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/hls.js/1.5.17/hls.min.js';s.onload=()=>res(!!window.Hls);s.onerror=()=>res(false);document.head.appendChild(s)})}
