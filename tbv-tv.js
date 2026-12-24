/* tbv-tv.js : rubrique TBV TV Congo Central (chargé par app2.js) */
if(typeof tbvR==='function'){
/* ===== Chaînes officielles TBV TV ===== */
const TBV_TT='tbv.tv.officiel';
/* Identifiant de la chaîne YouTube (commence par UC) : collez-le entre les guillemets */
const TBV_YT_ID='UCqBtNUdeg7FfCHmH8-iJHRg';
/* Liens de vidéos YouTube à afficher, ex. ['https://youtu.be/XXXXXXXXXXX'] */
const TBV_VIDEOS=[];
function tbvLiens(){
  const L={facebook:TBVDEF.links.facebook,youtube:'https://www.youtube.com/@TBVTVOFFICIEL-b3r',tiktok:'https://www.tiktok.com/@'+TBV_TT};
  Object.entries(TBV.links||{}).forEach(([k,u])=>{if(u)L[k]=u});
  return L;
}
function tbvBoutons(){
  const L=tbvLiens();
  return [['youtube','#e62117','▶ S’abonner sur YouTube'],['tiktok','#111','♪ Suivre sur TikTok']].map(([k,col,t])=>`<a class="btn" style="background:${col};color:#fff;border:1px solid #fff4;text-decoration:none;display:inline-block;margin:3px" href="${esc(L[k])}" target="_blank" rel="noopener">${t}</a>`).join('');
}
function tbvChaines(){
  const F='style="width:100%;border:0;border-radius:12px;background:#000;margin-top:8px" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen';
  const vids=TBV_VIDEOS.map(ytId).filter(Boolean).map(v=>`<iframe src="https://www.youtube-nocookie.com/embed/${v}?rel=0" height="210" ${F}></iframe>`).join('');
  const liste=/^UC[\w-]{22}$/.test(TBV_YT_ID)?`<iframe src="https://www.youtube-nocookie.com/embed/videoseries?list=UU${TBV_YT_ID.slice(2)}" height="210" ${F}></iframe>`:'';
  return `<h3 class="serif" style="margin:16px 0 6px">🎬 Nos vidéos</h3>
  <div class="card" style="padding:12px;margin-bottom:10px;text-align:center"><b>📣 TBV TV · Congo Central</b><video src="tbv-video.mp4" controls autoplay muted loop playsinline preload="metadata" style="width:100%;border-radius:12px;background:#000;margin-top:8px"></video><p class="mu">Touchez le haut-parleur pour le son, et abonnez-vous à nos chaînes !</p></div>
  <div class="card" style="padding:12px;text-align:center"><b>▶ YouTube · TBV TV Officiel</b>${liste}${vids}<p class="mu">Regardez nos vidéos et abonnez-vous !</p></div>
  <div class="card" style="padding:12px;margin-top:10px;text-align:center"><b>♪ TikTok · @${TBV_TT}</b><iframe src="https://www.tiktok.com/embed/@${TBV_TT}" height="480" ${F}></iframe></div>
  <div class="card" style="padding:14px;margin-top:10px;text-align:center"><p style="margin:0 0 8px;font-weight:bold">🔔 Vous aimez TBV TV ? Abonnez-vous à nos chaînes !</p>${tbvBoutons()}</div>`;
}
/* ===== Recherche dans toute la plateforme ===== */
function norm(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()}
const SYN={'Enfants':'enfant enfants kids dessins animes cartoon','Dessins animés':'enfant enfants kids dessins animes cartoon','Infos':'info infos informations actualite actualites news journal','Sports':'sport sports football foot match','Sport Afrique':'sport football foot match afrique','Sport Monde':'sport football foot match monde','Films':'film films cinema divertissement','Novelas':'novela novelas serie films divertissement','Séries':'serie series','Religion':'religion gospel eglise dieu','Gospel':'religion gospel eglise dieu','KTO':'religion gospel eglise','Musique':'musique music clip','RDC 🇨🇩':'rdc congo kinshasa congolaise','Afrique':'afrique africa africaine','Chaînes françaises':'france francais francaise','Documentaires':'documentaire documentaires','Trace':'trace musique'};
function trouve(c,q){
  const txt=norm([c.name,c.category,SYN[c.category],c.lang,paysOf(c)].filter(Boolean).join(' '));
  return q.split(/\s+/).every(m=>txt.includes(m));
}
const RUBRIQUES=[
  ['📣 TBV TV · Congo Central','tbv tv congo central youtube tiktok facebook videos abonner','openTbv()'],
  ['🎵 TRACE','trace musique','effacer();pickCat(\'TRACE\')'],
  ['📻 Radios','radio radios okapi',"go('radio')"],
  ['🎬 Réseaux de Mathy','mathy reseaux sociaux videos youtube facebook tiktok',"go('mtv')"],
  ['⭐ Favoris','favoris favori historique',"go('fav')"],
  ['⚙️ Paramètres','parametres reglages langue langues couleur apparence fond orientation pays',"go('set')"],
  ['➕ Playlist','playlist ajouter m3u',"go('pl')"],
  ['📊 Tableau des chaînes','tableau liste toutes les chaines','openTab()']
];
function effacer(){$('search').value=''}
function renderRecherche(V){
  const q=norm($('search').value),R=RUBRIQUES.filter(r=>q.length>1&&q.split(/\s+/).every(m=>norm(r[0]+' '+r[1]).includes(m)));
  const liens=R.map(r=>`<button class="btn" style="margin:3px" onclick="${r[2]}">${r[0]}</button>`).join('');
  $('channels').innerHTML=(liens?`<div style="grid-column:1/-1">${liens}</div>`:'')
    +`<p class="mu" style="grid-column:1/-1">${V.length} chaîne(s) trouvée(s) pour « ${esc($('search').value.trim())} »</p>`
    +V.slice(0,150).map(({c,i})=>card(c,i)).join('')
    +(V.length||liens?'':'<p style="grid-column:1/-1">Rien trouvé. Essayez un autre mot.</p>');
  if(q.includes('trace')&&!TRL)loadTrace().then(()=>{if(norm($('search').value)===q)render()});
}
$('search').addEventListener('keydown',e=>{if(e.key==='Enter'){e.target.blur();$('heading').scrollIntoView({behavior:'smooth'})}});

/* ----- branchements sur le code existant ----- */
Object.assign(TBVDEF.links,{youtube:'https://www.youtube.com/@TBVTVOFFICIEL-b3r',tiktok:'https://www.tiktok.com/@'+TBV_TT});
const _flt=flt;
flt=function(c){const q=norm($('search').value);return q?trouve(c,q):_flt(c)};
const _render=render;
render=function(){
  if(norm($('search').value)){refreshRank();return renderRecherche(vw())}
  _render();
};
const _sp=renderSp;
renderSp=function(){_sp();const b=$('sp').querySelector('button[onclick="resetSt()"]');if(b)b.remove()};
const _tbv=tbvR;
tbvR=function(){
  _tbv();const o=$('tbv');if(!o)return;
  const h=[...o.querySelectorAll('h3')].find(x=>x.textContent.includes('Nos publications'));
  if(!h)return;
  const fin=o.lastElementChild;
  while(h.nextElementSibling&&h.nextElementSibling!==fin)h.nextElementSibling.remove();
  h.insertAdjacentHTML('beforebegin',tbvChaines());h.remove();
};
const _home=goHome;
goHome=function(){const o=$('tbv');if(o)o.innerHTML='';_home()};
renderSp();
}
