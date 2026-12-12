/* ===== MATONDO BAMBA ESPÉRANCE TV NET : rubrique TRACE, statuts, lecteur amélioré, plein écran adaptatif ===== */
(function(){const f=document.getElementById('d-fnd');if(f)f.remove();
const st=document.createElement('style');st.textContent=`
.pacts{flex-wrap:wrap;justify-content:center;gap:10px}
.pacts .pb{flex:0 0 48px}
#pprog{width:100%;margin:0;padding:0;accent-color:#2f80ff;background:none;border:0}
#player.fsx #pv{flex:1 1 auto;max-height:none;aspect-ratio:auto}
#player.fsx #pdock{flex:0 0 auto}
.stt{display:block;font-size:10px;font-weight:bold;margin-top:3px;letter-spacing:.3px}
.tb{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
.tb .btn{flex:1;min-width:150px;padding:13px 10px}
`;document.head.appendChild(st)})();

/* ---------- catégories de l'accueil (Musique remplacée par TRACE) ---------- */
const TRACE_RE=/\btrace\b/i;
const CATM=[
 ['TRACE',c=>TRACE_RE.test(c.name)],
 ['Chaînes de la RDC',c=>c.category==='RDC 🇨🇩'],
 ['Chaînes d’Afrique',c=>c.category==='Afrique'],
 ['Chaînes françaises',c=>c.category==='Chaînes françaises'],
 ['Informations',c=>c.category==='Infos'],
 ['Sports',c=>['Sports','Sport Afrique','Sport Monde'].includes(c.category)],
 ['Religion et Gospel',c=>['Religion','Gospel','KTO'].includes(c.category)],
 ['Films et divertissement',c=>['Films','Novelas','Musique'].includes(c.category)&&!TRACE_RE.test(c.name)],
 ['Documentaires',c=>c.category==='Documentaires'],
 ['Enfants',c=>['Enfants','Dessins animés'].includes(c.category)],
 ['Action',c=>c.category==='Action'],
 ['Séries',c=>c.category==='Séries']
];
const CATK=['Monde entier','Sport Afrique','Sport Monde','Sports','Musique','Trace','Gospel','KTO','Novelas','Films','Séries','Action','Documentaires','Enfants','Dessins animés','Religion','Infos','Chaînes françaises','Afrique','RDC 🇨🇩'];
function flt(c){
  const q=$('search').value.toLowerCase();
  if(!c.name.toLowerCase().includes(q))return false;
  if(selected==='Cachées')return !!c.hid;
  if(selected==='Tous')return c.category!=='Monde entier';
  const m=CATM.find(x=>x[0]===selected);if(m)return m[1](c);
  if(selected==='Sport Afrique')return AFSU.has(c.url)||c.category==='Sport Afrique';
  if(selected==='Sport Monde')return c.category==='Sports'||c.category==='Sport Monde';
  return c.category===selected;
}
function buildCats(){
  const extra=[...new Set(list.map(c=>c.category))].filter(k=>!CATK.includes(k));
  const cs=['Tous','TRACE','Mathy TV',...CATM.slice(1).map(x=>x[0]),'Sport Afrique','Sport Monde','Monde entier',...extra];
  $('cats').innerHTML=cs.map(c=>`<button class="${c===selected?'on':''}" onclick="pickCat(this.dataset.c)" data-c="${esc(c)}">${esc(c)}</button>`).join('');
}

/* ---------- 3 états : DISPONIBLE / EN COURS DE VÉRIFICATION / INDISPONIBLE ---------- */
let SO=new Set(),SB=new Set();
function refreshRank(){SO=new Set(S.ok||[]);SB=new Set(S.bad||[])}
function vw(){refreshRank();return list.map((c,i)=>({c,i})).filter(({c})=>flt(c)).map((x,n)=>({...x,n,r:rankOf(x.c,SO,SB)})).sort((a,b)=>a.r-b.r||a.n-b.n)}
function card(c,i){
  const f=S.fav.includes(c.url),r=rankOf(c,SO,SB),s=r===0?['DISPONIBLE','#43a047']:r===2?['INDISPONIBLE','#e53935']:['EN COURS DE VÉRIFICATION','#f9a825'];
  return `<div class="card"><div class="th" onclick="play(${i})">${img(c.logo,'📺')}<span class="pl">▶</span></div>
  <div class="mt"><div><h3>${esc(c.name)}</h3><p>${esc(c.category)}${c.geo?' · ⚠️ Géo-bloquée':''}</p><span class="stt" style="color:${s[1]}">● ${s[0]}</span></div><button class="star" onclick="toggleFav(${i})">${f?'★':'☆'}</button></div></div>`;
}
const _rf0=renderFavs;renderFavs=function(){refreshRank();_rf0()};

/* ---------- chargement à la demande (pas de milliers de chaînes au démarrage) ---------- */
let TRL=false,AFRL=false,TRC=false,TRM='';
const _lc0=loadChannels;loadChannels=function(){TRL=false;AFRL=false;return _lc0()};
async function loadTrace(){
  if(TRL)return;TRL=true;
  $('channels').insertAdjacentHTML('beforeend','<p class="mu">🔎 Recherche de toutes les chaînes Trace… (la première fois, le fichier est gros : patientez)</p>');
  const L=await getM3U('https://iptv-org.github.io/iptv/index.m3u');
  if(!L.length){TRL=false;TRM='Réseau trop faible pour chercher toutes les chaînes Trace. Touchez « Vérifier » pour réessayer plus tard.';if(selected==='TRACE')render();return}
  const have=new Set(list.map(c=>c.url));
  L.filter(c=>TRACE_RE.test(c.name)).forEach(c=>{if(!have.has(c.url)){have.add(c.url);list.push((S.bad||[]).includes(c.url)?{...c,category:'Trace',hid:true}:{...c,category:'Trace'})}});
  TRM='';if(selected==='TRACE'){buildCats();render()}
}
async function loadAfrique(){
  if(AFRL)return;AFRL=true;
  const L=await getM3U('https://iptv-org.github.io/iptv/regions/afr.m3u','Afrique');
  if(!L.length){AFRL=false;return}
  const have=new Set(list.map(c=>c.url));
  L.forEach(c=>{if(!have.has(c.url)){have.add(c.url);list.push((S.bad||[]).includes(c.url)?{...c,hid:true}:c)}});
  if(selected==='Chaînes d’Afrique'){buildCats();render()}
}
async function pickCat(c){
  if(c==='Mathy TV')return go('mtv');
  selected=c;buildCats();heading();render();
  if(c==='TRACE')await loadTrace();
  if(c==='Chaînes d’Afrique'&&!AFRL){$('channels').insertAdjacentHTML('beforeend','<p class="mu">Chargement des chaînes africaines…</p>');await loadAfrique()}
  if(c==='Sport Monde'&&!SPW){$('channels').insertAdjacentHTML('beforeend','<p class="mu">Chargement des chaînes de sport du monde…</p>');await loadSportWorld();if(selected===c){buildCats();render()}}
  if(c==='Monde entier'&&!WLD){$('channels').insertAdjacentHTML('beforeend','<p class="mu">Chargement de toutes les chaînes du monde… (gros fichier, patientez)</p>');await loadWorld();if(selected===c){buildCats();render()}}
  scheduleCheck();
  if(c==='Sport Afrique'&&AFSU.size===0){$('channels').insertAdjacentHTML('beforeend','<p class="mu">Chargement des chaînes sportives africaines…</p>');await loadAfSport();if(selected===c)render()}
}

/* ---------- vérification réelle de la lecture (une image décodée) ---------- */
function testPlay(u,ms){return new Promise(res=>{
  if(!/\.m3u8(\?|#|$)/i.test(u))return testCh(u,ms).then(res);
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';
  let h,done=false;
  const end=ok=>{if(done)return;done=true;clearTimeout(t);try{h.destroy()}catch(e){}try{v.pause();v.removeAttribute('src');v.load()}catch(e){}res(ok)};
  const t=setTimeout(()=>end(false),ms||15000);
  v.addEventListener('loadeddata',()=>end(true));v.addEventListener('playing',()=>end(true));
  try{h=new Hls({startLevel:0,maxBufferLength:4,maxMaxBufferLength:6,maxBufferSize:3e6,manifestLoadingMaxRetry:0,levelLoadingMaxRetry:0,fragLoadingMaxRetry:1,capLevelToPlayerSize:true});
    h.on(Hls.Events.ERROR,(e,d)=>{if(d.fatal)end(false)});
    h.loadSource(u);h.attachMedia(v);v.play().catch(()=>{})}catch(e){end(false)}
})}
async function traceCheck(all){
  if(TRC){TRC=false;return}
  if(!window.Hls)await loadHls();
  if(!window.Hls||!Hls.isSupported()){TRM='Le lecteur n’est pas prêt : réessayez dans un instant.';render();return}
  refreshRank();const seen=new Set();
  const todo=list.filter(c=>TRACE_RE.test(c.name)&&!seen.has(c.url)&&seen.add(c.url)&&(all||rankOf(c,SO,SB)!==0)),T=todo.length;
  if(!T){TRM='Rien à vérifier : toutes les chaînes Trace sont déjà testées.';render();return}
  TRC=true;let i=0,done=0,ok=0,ko=0;S.bad=S.bad||[];S.ft=S.ft||{};
  const msg=()=>{TRM=(TRC?'⏳ ':'✅ Terminé : ')+done+'/'+T+' testées · '+ok+' disponibles · '+ko+' indisponibles'+(TRC?' (touchez « Vérifier » pour arrêter)':'');const e=$('trp');if(e)e.textContent=TRM};
  msg();
  const w=async()=>{while(TRC&&i<T){const c=todo[i++],g=await testPlay(c.url,15000);done++;
    if(g){ok++;S.ok=[c.url,...(S.ok||[]).filter(x=>x!==c.url)];S.bad=S.bad.filter(x=>x!==c.url);if(S.fl)delete S.fl[c.url];c.hid=false}
    else{ko++;if(!S.bad.includes(c.url))S.bad.push(c.url);S.ft[c.url]=Date.now();S.ok=(S.ok||[]).filter(x=>x!==c.url);c.hid=true}
    msg()}};
  await Promise.all([w(),w()]);
  TRC=false;S.ok=(S.ok||[]).slice(0,2500);save();msg();if(selected==='TRACE')render();
}
function renderTrace(V){
  const seen=new Set(),U=V.filter(x=>{const k=x.c.name.toLowerCase().replace(/\s+/g,' ').trim();if(seen.has(k))return false;seen.add(k);return true});
  const ok=U.filter(x=>x.r===0),un=U.filter(x=>x.r===1),ko=U.filter(x=>x.r===2);
  const sec=(t,a,m)=>a.length?`<div class="ch" style="grid-column:1/-1">${t} (${a.length})</div>`+a.map(({c,i})=>card(c,i)).join(''):(m?`<p class="mu" style="grid-column:1/-1">${m}</p>`:'');
  $('channels').innerHTML=`<div class="card" style="grid-column:1/-1;padding:16px"><h3>🎵 TRACE</h3><p class="mu">Toutes les chaînes Trace trouvées dans les listes publiques. Seules celles dont la lecture a été testée sont dans « Disponibles ». Les autres restent dans « Chaînes à vérifier ».</p><div class="tb"><button class="btn" onclick="traceCheck()">🔎 Vérifier les chaînes Trace</button><button class="btn" style="background:#ffffff14;color:var(--tx)" onclick="traceCheck(true)">🔄 Tout re-vérifier</button></div><p id="trp" class="notice">${esc(TRM)}</p><p class="mu" style="margin:0">Le test réel charge un petit morceau de vidéo par chaîne (environ 1 Mo chacune) : le Wi-Fi est conseillé.</p></div>`
   +sec('✅ Disponibles',ok,'Aucune chaîne Trace vérifiée pour le moment : touchez « Vérifier ».')+sec('⏳ Chaînes à vérifier',un)+sec('⚠️ Indisponibles',ko)
   +(U.length?'':'<p style="grid-column:1/-1">Aucune chaîne Trace trouvée pour le moment.</p>');
  statsUI();
}
function render(){
  const P=(t,h,b)=>`<div class="card" style="grid-column:1/-1;padding:16px"><h3>${t}</h3><p class="mu">${h}</p>${b}</div>`,B='style="display:inline-block;text-decoration:none;margin:2px 6px 2px 0" target="_blank" rel="noopener"';
  let ex='';const V=vw();
  if(selected==='TRACE')return renderTrace(V);
  if(selected==='Tous')ex=P('🎵 TRACE','Toutes les chaînes Trace (Africa, Afrikora, Kitoko, Gospel, Urban…) dans une rubrique à part.','<button class="btn" onclick="pickCat(\'TRACE\')">▶ Ouvrir TRACE</button>')+P('🎬 Mathy TV','Mes vidéos YouTube, Facebook et TikTok, à regarder ici gratuitement.','<button class="btn" onclick="go(\'mtv\')">▶ Voir mes vidéos</button>');
  if(selected==='Sport Afrique')ex=P('⚽ Sport Afrique',"Les grands matchs (Real Madrid, Ligue des champions, grands championnats) sont diffusés en Afrique par des chaînes payantes : Canal+ Afrique, beIN SPORTS, SuperSport, DAZN. Ici : les chaînes sportives gratuites et les télévisions nationales africaines, qui diffusent parfois des matchs (équipes nationales, compétitions locales). Les flux changent : si une chaîne ne marche pas, essayez la suivante.",`<a class="btn" ${B} href="https://www.plus.fifa.com/">FIFA+ (officiel)</a><a class="btn" ${B} href="https://www.cafonline.com/">CAF (officiel)</a>`);
  if(selected==='Sport Monde')ex=P('🌍 Sport Monde',"Chaînes de sport gratuites du monde entier. Les matchs des grandes ligues (Premier League, Liga, Ligue des champions, CAF…) sont sous droits payants : pour les voir légalement, utilisez les diffuseurs officiels.",`<a class="btn" ${B} href="https://www.plus.fifa.com/">FIFA+ (officiel)</a><a class="btn" ${B} href="https://www.cafonline.com/">CAF (officiel)</a><a class="btn" ${B} href="https://supersport.com/">SuperSport (officiel)</a>`);
  if(selected==='Monde entier')ex=P('🌐 Monde entier',"Toutes les chaînes publiques de la liste iptv-org. C'est un gros fichier : le premier chargement peut durer plusieurs minutes avec une connexion lente. Utilisez la recherche en haut de l'accueil pour trouver une chaîne. Beaucoup peuvent être indisponibles.",'');
  if(selected==='Cachées')ex=P('⚠️ Chaînes en panne',"Ces chaînes n'ont pas fonctionné récemment. Touchez-en une pour réessayer.",'');
  let fe='';
  if(selected==='Tous'&&!$('search').value.trim()){
    [['🧸 Dessins animés',['Dessins animés','Enfants']],['🎬 Films',['Films']],['📺 Séries',['Séries']],['⚽ Sports',['Sports']]].forEach(([t,cs])=>{
      const g=V.filter(x=>x.r===0&&cs.includes(x.c.category)).slice(0,4);
      if(g.length)fe+=`<div class="ch" style="grid-column:1/-1">${t} qui marchent</div>`+g.map(({c,i})=>card(c,i)).join('')});
    if(fe)fe='<div class="ch" style="grid-column:1/-1;font-size:18px">⭐ À regarder maintenant</div>'+fe;
  }
  $('channels').innerHTML=ex+fe+(V.slice(0,selected==='Sport Monde'?300:150).map(({c,i})=>card(c,i)).join('')||'<p>Aucune chaîne trouvée.</p>');
  statsUI();
}

/* ---------- lecteur TV : commandes complètes, plein écran adaptatif, clavier ---------- */
function refreshStream(){ctlShow();if(cur>=0)play(cur);else if(RADIO>=0)playRadio(RADIO)}
(function(){
  const pa=document.querySelector('#player .pacts');
  if(pa){const b=document.createElement('button');b.className='pb';b.title='Actualiser le flux';b.setAttribute('aria-label','Actualiser le flux');b.textContent='🔄';b.onclick=refreshStream;pa.insertBefore(b,pa.firstChild)}
  const d=$('pdock'),row=d.querySelector('.prow'),v=$('video'),p=document.createElement('input');
  p.type='range';p.id='pprog';p.min=0;p.max=1000;p.value=0;p.style.display='none';p.setAttribute('aria-label','Progression');
  p.oninput=()=>{if(isFinite(v.duration))v.currentTime=v.duration*p.value/1000;ctlShow()};
  d.insertBefore(p,row);
  const upd=()=>{const ok=isFinite(v.duration)&&v.duration>0&&v.duration<172800;p.style.display=ok?'block':'none';if(ok)p.value=Math.round(1000*v.currentTime/v.duration)};
  ['timeupdate','durationchange','loadedmetadata','emptied'].forEach(e=>v.addEventListener(e,upd));
})();
const _play0=play;
play=function(i){
  try{const P=$('player');if(window.matchMedia('(min-width:900px)').matches&&!document.fullscreenElement&&P.requestFullscreen)P.requestFullscreen().catch(()=>{})}catch(e){}
  const r=_play0(i),c=list[i];
  if(c)$('ppos').textContent=posTxt()+' · '+c.category;
  return r;
};
async function fsT(){
  const P=$('player'),v=$('video');
  try{
    if(document.fullscreenElement||P.classList.contains('fsx')){if(document.fullscreenElement)await document.exitFullscreen();P.classList.remove('fsx')}
    else{
      if(P.requestFullscreen)await P.requestFullscreen();
      else if(v.webkitEnterFullscreen){v.webkitEnterFullscreen();return}
      P.classList.add('fsx');
    }
  }catch(e){P.classList.toggle('fsx');$('msg').textContent='Plein écran du navigateur indisponible : affichage agrandi à la place.'}
  ctlShow();
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)$('player').classList.remove('fsx')});
function kvol(d){const v=$('video'),n=Math.max(0,Math.min(1,v.volume+d));$('pvol').value=n;volSet(n);$('msg').textContent='Volume : '+Math.round(n*100)+' %';ctlShow()}
addEventListener('keydown',e=>{
  if(!$('player').classList.contains('open'))return;
  const t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName)&&t.type!=='range')return;
  const k=e.key;
  if(k===' '||k==='k'||k==='K'){e.preventDefault();togglePlay()}
  else if(k==='f'||k==='F')fsT();
  else if(k==='m'||k==='M')muteT();
  else if(k==='ArrowRight'||k==='PageDown'){e.preventDefault();step(1)}
  else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();step(-1)}
  else if(k==='ArrowUp'){e.preventDefault();kvol(.1)}
  else if(k==='ArrowDown'){e.preventDefault();kvol(-.1)}
  else if(k==='r'||k==='R')refreshStream();
  else if(k==='Escape'&&!document.fullscreenElement)closePlayer();
});

/* ---------- démarrage : appliquer les nouvelles rubriques ---------- */
refreshRank();buildCats();render();
