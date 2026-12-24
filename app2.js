function markBad(u){S.fl=S.fl||{};S.ft=S.ft||{};S.bad=S.bad||[];const n=Date.now();if(n-(S.ft[u]||0)>48*3600e3)S.fl[u]=0;S.ft[u]=n;S.fl[u]=(S.fl[u]||0)+1;if(S.fl[u]>=2&&!S.bad.includes(u))S.bad.push(u);save()}
/* Les échecs sont oubliés après 48 h : une chaîne n'est jamais perdue pour toujours */
function pruneBad(){const n=Date.now();S.ft=S.ft||{};S.bad=(S.bad||[]).filter(u=>n-(S.ft[u]||0)<48*3600e3);Object.keys(S.fl||{}).forEach(u=>{if(n-(S.ft[u]||0)>=48*3600e3)delete S.fl[u]});save()}
/* Ordre d'affichage : chaînes qui marchent d'abord, inconnues ensuite, en panne à la fin */
async function loadChannels(){
  const fp=loadFounder();pruneBad();TRL=false;AFRL=false;SPW=false;WLD=false;AFS=null;AFSU=new Set();
  const FRA='https://iptv-org.github.io/iptv/languages/fra.m3u',FT='https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8';
  let fra=[],cd=[],ctr=[],ex=[],ft=[];
  const M=[['Sports'],['Action','Films','Séries','Novelas'],['Musique'],['Infos'],['Religion'],['Enfants','Dessins animés']],pr=new Set(((S.ans&&S.ans.fav)||[]).flatMap(i=>M[i]));
  const so=a=>[...a].sort((x,y)=>pr.has(y.category)-pr.has(x.category));
  const build=()=>{const seen=new Set();list=[...manualChannels,...so(fra),...so(cd),...so(ctr),...so(ex.flat()),...ft].sort((a,b)=>(a.geo?1:0)-(b.geo?1:0)).filter(c=>!seen.has(c.url)&&seen.add(c.url)).map(c=>(S.bad||[]).includes(c.url)?{...c,hid:true}:c)};
  const fraP=getM3U(FRA),others=Promise.all([getM3U('https://iptv-org.github.io/iptv/countries/cd.m3u','RDC 🇨🇩'),S.region!=='fra'?getM3U(`https://iptv-org.github.io/iptv/countries/${S.region}.m3u`):[],Promise.all(S.pl.map(p=>p.ch?p.ch:getM3U(p.u,p.n,true))),getM3U(FT,'Free-TV')]);
  $('channels').innerHTML='<p class="mu">⏳ Chargement des chaînes… (connexion lente : patientez, ça continue en arrière-plan)</p>';
  fra=(await fraP).map(c=>({...c,lang:'Français'}));await Promise.race([fp,new Promise(r=>setTimeout(r,2500))]);build();selected='Tous';buildCats();heading();stories();render();
  {const qch=new URLSearchParams(location.search).get('ch');if(qch&&!window.CHD){window.CHD=1;$('search').value=qch;render()}}
  [cd,ctr,ex,ft]=await others;build();buildCats();stories();render();
  if(!list.length)$('channels').innerHTML='<p>Impossible de charger les chaînes (réseau trop faible).</p><button class="btn" onclick="loadChannels()">🔄 Réessayer</button>';
  scheduleCheck();
}
function heading(){$('heading').textContent=selected==='Tous'?(T[S.lang]||T.fr).home:selected}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const img=(l,f)=>l&&l.startsWith('https://')?`<img src="${esc(l)}" alt="" loading="lazy" decoding="async" onerror="this.replaceWith(document.createTextNode('${f}'))">`:f;
function stories(){
  $('stories').innerHTML=list.map((c,i)=>({c,i})).filter(({c})=>!c.hid&&!ETAT.ko.has(hh(c.url))&&c.logo.startsWith('https://')).slice(0,14)
   .map(({c,i})=>`<div class="st" onclick="play(${i})"><div class="ring"><div>${img(c.logo,'📺')}</div></div><span>${esc(c.name)}</span></div>`).join('');
}
let AFS=null,AFSU=new Set();
async function loadAfSport(){
  if(AFS)return;AFS=[];
  const cc=['cd','cg','cm','ci','sn','ng','gh','ke','za','ma','dz','tn','eg','ga','bf','ml','bj','tg','gn','rw','bi','ao','mg','tz','ug','et'];
  const L=(await Promise.all(cc.map(c=>getM3U('https://iptv-org.github.io/iptv/countries/'+c+'.m3u')))).flat();
  const sp=/sport|foot|fifa|\bcaf\b|supersport|real madrid|rmtv|match|arena|lutte|basket|can 20/i,nat=/rtnc|crtv|\brti\b|ortb|\brtb\b|ortm|\brtg\b|sabc|\bkbc\b|\bntv\b|\bnta\b|\bgtv\b|ertu|t[ée]l[ée] congo|tv congo|numerica|b-one/i;
  const have=new Set(list.map(c=>c.url)),seen=new Set();
  AFS=[...L,...list].filter(c=>(c.category==='Sports'||sp.test(c.name)||nat.test(c.name))&&!seen.has(c.url)&&seen.add(c.url));
  AFS.forEach(c=>{if(!have.has(c.url))list.push({...c,category:'Sport Afrique'})});
  AFSU=new Set(AFS.map(c=>c.url));
}
let SPW=false,WLD=false;
async function loadSportWorld(){
  if(SPW)return;SPW=true;
  const L=await getM3U('https://iptv-org.github.io/iptv/categories/sports.m3u','Sport Monde');
  const have=new Set(list.map(c=>c.url));
  L.forEach(c=>{if(!have.has(c.url)){have.add(c.url);list.push((S.bad||[]).includes(c.url)?{...c,hid:true}:c)}});
}
async function loadWorld(){
  if(WLD)return;WLD=true;
  const L=await getM3U('https://iptv-org.github.io/iptv/index.m3u','Monde entier');
  const have=new Set(list.map(c=>c.url));
  L.forEach(c=>{if(!have.has(c.url)){have.add(c.url);list.push((S.bad||[]).includes(c.url)?{...c,hid:true}:c)}});
}
function scheduleCheck(){}
function goHome(){
  ['tab','lst','tbv'].forEach(id=>{const o=$(id);if(o)o.style.display='none'});
  if($('player').classList.contains('open'))closePlayer();
  go('home');
  if(selected!=='Tous')pickCat('Tous');else window.scrollTo(0,0);
}
(function(){
const st=document.createElement('style');st.textContent=`
.pacts{flex-wrap:wrap;justify-content:center;gap:10px}
.pacts .pb{flex:0 0 48px}
#pprog{width:100%;margin:0;padding:0;accent-color:#2f80ff;background:none;border:0}
#player.fsx #pv{flex:1 1 auto;max-height:none;aspect-ratio:auto}
#player.fsx #pdock{flex:0 0 auto}
.stt{display:block;font-size:10px;font-weight:bold;margin-top:3px;letter-spacing:.3px}
.tb{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
.tb .btn{flex:1;min-width:150px;padding:13px 10px}
#tbl{width:100%;border-collapse:collapse;font-size:13px;margin:6px 0 12px}
#tbl th{position:sticky;top:-20px;background:#d4af37;color:#000;text-align:left;padding:8px 5px;border:1px solid #0006;white-space:nowrap}
#tbl td{padding:7px 5px;border:1px solid #ffffff22;vertical-align:middle;word-break:break-word}
#tbl tr:nth-child(even) td{background:#ffffff0d}
.tvx{position:relative;margin:4px 0 10px;text-align:center}
.tvx-bez{width:min(340px,100%);margin:0 auto;padding:11px;border-radius:22px;background:linear-gradient(145deg,#3a2c05,#0b0a08);border:2px solid #d4af37;box-shadow:0 0 24px #d4af3755,inset 0 0 12px #000}
.tvx-scr{position:relative;height:170px;border-radius:14px;overflow:hidden;background:#000;display:flex;align-items:center;justify-content:center}
.tvx-bars{position:absolute;inset:0;background:linear-gradient(90deg,#c0c0c0 0 14.28%,#c0c000 0 28.56%,#00c0c0 0 42.84%,#00c000 0 57.12%,#c000c0 0 71.4%,#c00000 0 85.68%,#0000c0 0);animation:tvxbars 7s infinite}
@keyframes tvxbars{0%,38%{opacity:1}52%,100%{opacity:0}}
.tvx-txt{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:6px;color:#d4af37;text-shadow:0 0 14px #d4af37;animation:tvxtxt 7s infinite}
.tvx-txt span{font-size:12px;letter-spacing:4px;color:#fff;text-shadow:none}
@keyframes tvxtxt{0%,38%{opacity:0;transform:scale(.8)}56%,100%{opacity:1;transform:scale(1)}}
.tvx-lines{position:absolute;inset:0;z-index:3;pointer-events:none;background:repeating-linear-gradient(0deg,#0000 0 2px,#00000055 2px 4px);animation:tvxscan 1s linear infinite}
@keyframes tvxscan{to{background-position:0 8px}}
.tvx-live{position:absolute;top:8px;right:10px;z-index:4;background:#e53935;color:#fff;font-size:11px;font-weight:bold;padding:3px 8px;border-radius:12px;animation:tvxblink 1.2s infinite}
@keyframes tvxblink{50%{opacity:.3}}
.tvx-film{height:18px;margin:10px auto 0;width:min(340px,100%);border-top:2px solid #d4af37;border-bottom:2px solid #d4af37;background:#171410 repeating-linear-gradient(90deg,#d4af37 0 12px,#0000 12px 22px) 0 3px/22px 6px repeat-x;animation:tvxfilm 1.5s linear infinite}
@keyframes tvxfilm{to{background-position:22px 3px}}
.tvx-tag{position:relative;height:24px;margin-top:8px;font-weight:bold;color:var(--acc);letter-spacing:2px}
.tvx-tag span{position:absolute;left:0;right:0;opacity:0;animation:tvxrot 10s infinite}
.tvx-tag span:nth-child(2){animation-delay:2s}.tvx-tag span:nth-child(3){animation-delay:4s}.tvx-tag span:nth-child(4){animation-delay:6s}.tvx-tag span:nth-child(5){animation-delay:8s}
@keyframes tvxrot{0%{opacity:0;transform:translateY(8px)}4%,17%{opacity:1;transform:none}21%,100%{opacity:0}}
@media(prefers-reduced-motion:reduce){.tvx *{animation:none!important}.tvx-bars{opacity:0}.tvx-txt{opacity:1}.tvx-tag span:first-child{opacity:1}}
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
function gone(c,so,sb){return TRACE_RE.test(c.name)&&rankOf(c,so,sb)===2}
function flt(c){
  const q=$('search').value.toLowerCase();
  if(!c.name.toLowerCase().includes(q))return false;
  if(selected!=='Cachées'&&gone(c,SO,SB))return false;
  if(selected==='Cachées')return !!c.hid;
  if(selected==='Tous')return c.category!=='Monde entier';
  const m=CATM.find(x=>x[0]===selected);if(m)return m[1](c);
  if(selected==='Sport Afrique')return AFSU.has(c.url)||c.category==='Sport Afrique';
  if(selected==='Sport Monde')return c.category==='Sports'||c.category==='Sport Monde';
  return c.category===selected;
}
const TABK='📊 Tableau des chaînes';
let TBF='all',TBS='n',TBQ='',TBN=400;
function tabSort(k){TBS=k;TBN=400;tabR()}
function tabFilter(f){TBF=f;TBN=400;tabR()}
function tabMore(){TBN+=400;tabR()}
function openTab(){
  let o=$('tab');
  if(!o){o=document.createElement('div');o.id='tab';o.className='full';o.style.cssText='display:none;z-index:55';
    o.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b class="serif" style="flex:1;font-size:19px">📊 Tableau des chaînes</b><button class="btn red" onclick="goHome()">✖ Quitter</button></div><p id="tab-c" style="line-height:1.7;margin:8px 0"></p><div class="chips" id="tab-f" style="padding:0 0 8px"></div><input id="tq" placeholder="🔍 Rechercher dans le tableau…" oninput="TBQ=this.value;TBN=400;tabR()"><div id="tab-b"></div>';
    document.body.appendChild(o)}
  o.style.display='block';o.scrollTop=0;tabR();
}
function tabR(){
  const o=$('tab');if(!o)return;refreshRank();
  const s=stats(),q=TBQ.trim().toLowerCase();
  $('tab-c').innerHTML=`<b>${s.tot}</b> chaînes · ✅ <b>${s.ok}</b> fonctionnent · ⏳ <b>${s.un}</b> à essayer · ⚠️ <b>${s.ko}</b> indisponibles`;
  $('tab-f').innerHTML=[['all','Toutes'],['ok','✅ Fonctionnent'],['un','⏳ À essayer'],['ko','⚠️ Indisponibles']].map(([k,t])=>`<button class="${TBF===k?'on':''}" onclick="tabFilter('${k}')">${t}</button>`).join('');
  let rows=list.map((c,i)=>({c,i,r:rankOf(c,SO,SB)})).filter(x=>x.c.category!=='Monde entier'&&!gone(x.c,SO,SB)&&(TBF==='all'||(TBF==='ok'&&x.r===0)||(TBF==='un'&&x.r===1)||(TBF==='ko'&&x.r===2))&&(!q||(x.c.name+' '+x.c.category).toLowerCase().includes(q)));
  if(TBS==='name')rows.sort((a,b)=>a.c.name.localeCompare(b.c.name));
  else if(TBS==='cat')rows.sort((a,b)=>a.c.category.localeCompare(b.c.category)||a.c.name.localeCompare(b.c.name));
  else if(TBS==='st')rows.sort((a,b)=>a.r-b.r||a.i-b.i);
  const L=[['Marche','#43a047'],['À essayer','#f9a825'],['Indisponible','#e53935']],S2=x=>x.r===1&&sfRecent(x.c)?['Échec récent','#ff7043']:L[x.r];
  $('tab-b').innerHTML=`<table id="tbl"><tr><th onclick="tabSort('n')">N°</th><th onclick="tabSort('name')">Chaîne ▾</th><th onclick="tabSort('cat')">Catégorie</th><th onclick="tabSort('st')">État</th><th>▶</th></tr>`
    +rows.slice(0,TBN).map((x,n)=>`<tr><td>${n+1}</td><td><b>${esc(x.c.name)}</b></td><td>${esc(x.c.category)}</td><td style="color:${S2(x)[1]};font-weight:bold">● ${S2(x)[0]}</td><td><button class="btn" style="padding:6px 10px" onclick="play(${x.i})">▶</button></td></tr>`).join('')
    +'</table>'+(rows.length>TBN?`<button class="btn fw" onclick="tabMore()">Afficher plus (${rows.length-TBN} restantes)</button>`:'')+(rows.length?'':'<p class="mu">Aucune chaîne dans ce filtre.</p>');
}
function buildCats(){
  const extra=[...new Set(list.map(c=>c.category))].filter(k=>!CATK.includes(k));
  const cs=['Tous',TABK,TBVK,'TRACE',MTVK,...CATM.slice(1).map(x=>x[0]),'Sport Afrique','Sport Monde','Monde entier',...extra];
  $('cats').innerHTML=cs.map(c=>`<button class="${c===selected?'on':''}" onclick="pickCat(this.dataset.c)" data-c="${esc(c)}">${esc(c)}</button>`).join('');
}

/* ---------- 3 états : DISPONIBLE / EN COURS DE VÉRIFICATION / INDISPONIBLE ---------- */
let SO=new Set(),SB=new Set();
function refreshRank(){SO=new Set(S.ok||[]);SB=new Set(S.bad||[])}
function vw(){refreshRank();return list.map((c,i)=>({c,i})).filter(({c})=>flt(c)).map((x,n)=>({...x,n,r:rankOf(x.c,SO,SB)})).sort((a,b)=>a.r-b.r||a.n-b.n)}
const nname=n=>String(n).toLowerCase().replace(/[ⒼⓎⓈ]/g,'').replace(/\(.*?\)|\[.*?\]/g,'').replace(/\s+/g,' ').trim();
function altList(c){const k=nname(c.name);return list.filter(x=>x.url!==c.url&&nname(x.name)===k)}
const sfRecent=c=>!!(S.sf&&S.sf[c.url]&&Date.now()-S.sf[c.url]<864e5);
function card(c,i){
  const f=S.fav.includes(c.url),r=rankOf(c,SO,SB),s=r===0?['DISPONIBLE','#43a047']:r===2?['INDISPONIBLE','#e53935']:(sfRecent(c)?['ÉCHEC RÉCENT · RÉESSAYEZ','#ff7043']:['À ESSAYER','#f9a825']);
  return `<div class="card"><div class="th" onclick="play(${i})">${img(c.logo,'📺')}<span class="pl">▶</span></div>
  <div class="mt"><div><h3>${esc(c.name)}</h3><p>${esc(c.category)}${c.geo?' · ⚠️ Géo-bloquée':''}</p><span class="stt" style="color:${s[1]}">● ${s[0]}</span></div><button class="star" onclick="toggleFav(${i})">${f?'★':'☆'}</button></div></div>`;
}
/* ---------- chargement à la demande (pas de milliers de chaînes au démarrage) ---------- */
let TRL=false,AFRL=false,TRM='';
async function loadTrace(){
  if(TRL)return;TRL=true;
  $('channels').insertAdjacentHTML('beforeend','<p class="mu">🔎 Recherche de toutes les chaînes Trace… (la première fois, le fichier est gros : patientez)</p>');
  const L=await getM3U('https://iptv-org.github.io/iptv/index.m3u');
  if(!L.length){TRL=false;TRM='Réseau trop faible pour chercher toutes les chaînes Trace. Réessayez plus tard.';if(selected==='TRACE')render();return}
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
  if(c===TABK)return openTab();
  if(c===TBVK)return openTbv();
  if(c===MTVK)return go('mtv');
  selected=c;buildCats();heading();render();
  if(c==='TRACE')await loadTrace();
  if(c==='Chaînes d’Afrique'&&!AFRL){$('channels').insertAdjacentHTML('beforeend','<p class="mu">Chargement des chaînes africaines…</p>');await loadAfrique()}
  if(c==='Sport Monde'&&!SPW){$('channels').insertAdjacentHTML('beforeend','<p class="mu">Chargement des chaînes de sport du monde…</p>');await loadSportWorld();if(selected===c){buildCats();render()}}
  if(c==='Monde entier'&&!WLD){$('channels').insertAdjacentHTML('beforeend','<p class="mu">Chargement de toutes les chaînes du monde… (gros fichier, patientez)</p>');await loadWorld();if(selected===c){buildCats();render()}}
  scheduleCheck();
  if(c==='Sport Afrique'&&AFSU.size===0){$('channels').insertAdjacentHTML('beforeend','<p class="mu">Chargement des chaînes sportives africaines…</p>');await loadAfSport();if(selected===c)render()}
}

function renderTrace(V){
  const seen=new Set(),U=V.filter(x=>{const k=x.c.name.toLowerCase().replace(/\s+/g,' ').trim();if(seen.has(k))return false;seen.add(k);return true});
  const ok=U.filter(x=>x.r===0),un=U.filter(x=>x.r!==0);
  const sec=(t,a,m)=>a.length?`<div class="ch" style="grid-column:1/-1">${t} (${a.length})</div>`+a.map(({c,i})=>card(c,i)).join(''):(m?`<p class="mu" style="grid-column:1/-1">${m}</p>`:'');
  $('channels').innerHTML=`<div style="grid-column:1/-1"><button class="btn" onclick="goHome()">🏠 Accueil</button></div><div class="card" style="grid-column:1/-1;padding:16px"><h3>🎵 TRACE</h3><p class="mu">Toutes les chaînes Trace trouvées dans les listes publiques. Touchez une chaîne pour la lire : celles qui marchent passent dans « Disponibles ». Celles qui sont bloquées ou supprimées par leur diffuseur sont retirées.</p><p class="notice">${esc(TRM)}</p></div>`
   +sec('✅ Disponibles',ok,'Aucune chaîne Trace lue avec succès pour le moment : touchez une chaîne ci-dessous.')+sec('⏳ Chaînes à essayer',un)
   +(U.length?'':'<p style="grid-column:1/-1">Aucune chaîne Trace disponible pour le moment.</p>');
  statsUI();
}
function render(){
  const P=(t,h,b)=>`<div class="card" style="grid-column:1/-1;padding:16px"><h3>${t}</h3><p class="mu">${h}</p>${b}</div>`,B='style="display:inline-block;text-decoration:none;margin:2px 6px 2px 0" target="_blank" rel="noopener"';
  let ex='';const V=vw();
  const HB='<div style="grid-column:1/-1"><button class="btn" onclick="goHome()">🏠 Accueil</button></div>';
  if(selected==='TRACE')return renderTrace(V);
  if(selected==='Tous')ex=`<div class="card" style="grid-column:1/-1;padding:14px;text-align:center">${tbvTv(true)}<h3 style="margin:6px 0 4px">📣 TBV TV · Congo Central</h3><p class="mu" style="margin:0 0 10px">Nouvelles, informations, publications, histoire et découvertes de notre équipe.</p><button class="btn" onclick="openTbv()">▶ Entrer dans l’espace TBV TV</button></div>`+P('🎵 TRACE','Toutes les chaînes Trace (Africa, Afrikora, Kitoko, Gospel, Urban…) dans une rubrique à part.','<button class="btn" onclick="pickCat(\'TRACE\')">▶ Ouvrir TRACE</button>')+P('🎬 Les réseaux sociaux de Mathy','Mes vidéos YouTube, Facebook et TikTok, à regarder ici gratuitement.','<button class="btn" onclick="go(\'mtv\')">▶ Voir les réseaux de Mathy</button>');
  if(selected==='Sport Afrique')ex=P('⚽ Sport Afrique',"Les grands matchs (Real Madrid, Ligue des champions, grands championnats) sont diffusés en Afrique par des chaînes payantes : Canal+ Afrique, beIN SPORTS, SuperSport, DAZN. Ici : les chaînes sportives gratuites et les télévisions nationales africaines, qui diffusent parfois des matchs (équipes nationales, compétitions locales). Les flux changent : si une chaîne ne marche pas, essayez la suivante.",`<a class="btn" ${B} href="https://www.plus.fifa.com/">FIFA+ (officiel)</a><a class="btn" ${B} href="https://www.cafonline.com/">CAF (officiel)</a>`);
  if(selected==='Sport Monde')ex=P('🌍 Sport Monde',"Chaînes de sport gratuites du monde entier. Les matchs des grandes ligues (Premier League, Liga, Ligue des champions, CAF…) sont sous droits payants : pour les voir légalement, utilisez les diffuseurs officiels.",`<a class="btn" ${B} href="https://www.plus.fifa.com/">FIFA+ (officiel)</a><a class="btn" ${B} href="https://www.cafonline.com/">CAF (officiel)</a><a class="btn" ${B} href="https://supersport.com/">SuperSport (officiel)</a>`);
  if(selected==='Monde entier')ex=P('🌐 Monde entier',"Toutes les chaînes publiques de la liste iptv-org. C'est un gros fichier : le premier chargement peut durer plusieurs minutes avec une connexion lente. Utilisez la recherche en haut de l'accueil pour trouver une chaîne. Beaucoup peuvent être indisponibles.",'');
  if(selected==='Cachées')ex=P('⚠️ Chaînes en panne',"Ces chaînes n'ont pas fonctionné récemment. Touchez-en une pour réessayer.",'');
  if(selected!=='Tous')ex=HB+ex;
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

function renderFavs(){
  refreshRank();
  const pick=f=>list.map((c,i)=>({c,i})).filter(({c})=>f(c)).map(({c,i})=>card(c,i)).join('');
  $('favs').innerHTML=pick(c=>S.fav.includes(c.url))||'<p>Aucun favori pour le moment.</p>';
  $('hist').innerHTML=S.hist.map(u=>list.findIndex(c=>c.url===u)).filter(i=>i>=0).map(i=>card(list[i],i)).join('')||'<p>Rien pour le moment.</p>';
}
function toggleFav(i){
  if(i==null||!list[i])return;const u=list[i].url;
  S.fav=S.fav.includes(u)?S.fav.filter(x=>x!==u):[...S.fav,u];save();
  render();renderFavs();$('pfav').textContent=S.fav.includes(u)?'★':'☆';
}

/* Radios gratuites (annuaire radio-browser) */
const RBS=['https://de1.api.radio-browser.info','https://nl1.api.radio-browser.info','https://fi1.api.radio-browser.info'];
async function rb(path){for(const s of RBS){try{return await (await fx(s+'/json/stations/'+path,9000,1)).json()}catch(e){}}return []}
async function loadRadios(q){
  q=(q||'').trim();$('rl').innerHTML='<p>Chargement des radios… (recherche sur plusieurs serveurs)</p>';
  const o='hidebroken=true&order=clickcount&reverse=true&limit=';
  const qs=q?[rb(`search?name=${encodeURIComponent(q)}&${o}80`)]
    :[rb(`bycountrycodeexact/CD?${o}300`),...['okapi','congo','kinshasa','lubumbashi','rdc','kongo','bukavu','goma','kisangani'].map(n=>rb(`search?name=${n}&${o}40`))];
  const seen=new Set();
  radios=(await Promise.all(qs)).flat().filter(r=>cleanRadio(r)&&!seen.has(r.url_resolved)&&seen.add(r.url_resolved))
    .sort((a,b)=>(b.clickcount||0)-(a.clickcount||0)).slice(0,q?60:150);
  drawRadios();
}
const rBad=u=>!!(S.rf&&S.rf[u]>=2);
function cleanRadio(r){
  if(!r||!r.name||!(r.url_resolved||'').startsWith('https://'))return false;
  const n=r.name.trim();
  if(n.length<2||n.length>42)return false;
  if((n.match(/[-|*#_~•]/g)||[]).length>3)return false;
  if(r.lastcheckok===0)return false;
  return !rBad(r.url_resolved);
}
function drawRadios(){
  const n=radios.map((r,i)=>({r,i})).filter(x=>!rBad(x.r.url_resolved));
  $('rl').innerHTML=n.length?`<p class="mu">${n.length} radios disponibles (celles qui ne marchent pas sont retirées).</p>`+n.map(({r,i})=>`<div class="row"><div class="rl">${img(r.favicon,'📻')}</div><div><b>${esc(r.name.trim())}</b><br><small style="color:var(--mu)">${esc(r.country||'')} ${esc((r.tags||'').split(',')[0])}</small></div><button class="btn" onclick="playRadio(${i})">▶</button></div>`).join(''):"<p>Aucune radio trouvée ou réseau trop faible. Réessayez.</p>";
}
/* Lecteur */
function step(d){const v=vw().map(x=>x.i);if(!v.length)return;let k=v.indexOf(cur);if(k<0)k=d>0?-1:0;play(v[(k+d+v.length)%v.length])}
async function matchesHTML(){
  const L=[['4335','La Liga'],['4480','Ligue des champions'],['4328','Premier League'],['4334','Ligue 1'],['4332','Serie A'],['4331','Bundesliga']];
  const R=await Promise.all(L.map(async([id,n])=>{try{const j=await (await fetch('https://www.thesportsdb.com/api/v1/json/3/eventsnextleague.php?id='+id)).json();return (j.events||[]).slice(0,4).map(e=>({n,d:e.dateEvent||'',t:(e.strTime||'').slice(0,5),h:e.strHomeTeam,a:e.strAwayTeam,v:e.strVenue,c:e.strCountry}))}catch(e){return []}}));
  return R.flat().sort((a,b)=>(a.d+a.t).localeCompare(b.d+b.t)).slice(0,12).map(e=>`<p>⚽ <b>${esc(e.h)} – ${esc(e.a)}</b><br><small>${esc(e.n)} · ${esc(e.d)} ${esc(e.t)}${e.v?' · '+esc(e.v):''}${e.c?' · '+esc(e.c):''}</small></p>`).join('')||'<p>Programme des matchs indisponible pour le moment.</p>';
}
/* ===== Lecteur professionnel (bleu nuit / bleu électrique) ===== */
const IC={
 back:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
 prev:'<svg class="f" viewBox="0 0 24 24"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>',
 next:'<svg class="f" viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>',
 play:'<svg class="f" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
 pause:'<svg class="f" viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
 info:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/></svg>',
 share:'<svg viewBox="0 0 24 24"><path d="M12 15V3M7 8l5-5 5 5M5 13v6h14v-6"/></svg>',
 fs:'<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
 fsx:'<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
 gear:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>',
 vol:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16 8a5 5 0 010 8"/></svg>',
 mute:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/></svg>'};
document.querySelectorAll('#player [data-ic]').forEach(b=>b.innerHTML=IC[b.dataset.ic]);
$('pfs').innerHTML=IC.fs;
const INFO_MS=1000;
let ctT=null,infoT=null,infoPin=false,wd=null,PT=0,RADIO=-1;
const icoPlay=()=>{$('pplay').innerHTML=$('video').paused?IC.play:IC.pause};
const muteIco=()=>{const v=$('video');$('pmute').innerHTML=v.muted||v.volume===0?IC.mute:IC.vol};
icoPlay();muteIco();
$('video').addEventListener('play',icoPlay);$('video').addEventListener('pause',icoPlay);
function ctlShow(){const c=$('player');c.classList.remove('off');clearTimeout(ctT);ctT=setTimeout(()=>{if(!$('video').paused&&!$('pin').classList.contains('show')&&!$('pq').classList.contains('show'))c.classList.add('off')},3500)}
function ctlTap(e){
  if(e.target.closest('button,input,#pin,#pq')){ctlShow();return}
  const c=$('player');if(c.classList.contains('off'))ctlShow();else{c.classList.add('off');clearTimeout(ctT)}
}
function togglePlay(){const v=$('video');if(v.paused)v.play().catch(()=>{});else v.pause();ctlShow()}
function volSet(x){const v=$('video');v.volume=+x;v.muted=+x===0;muteIco()}
function muteT(){const v=$('video');v.muted=!v.muted;if(!v.muted&&v.volume===0){v.volume=.5;$('pvol').value=.5}muteIco();ctlShow()}
function pstat(t,err){$('pload').classList.remove('hide');$('pst').textContent=t;$('psp').style.display=err?'none':'block';$('pbt').style.display=err?'flex':'none'}
function pready(){$('pload').classList.add('hide')}
function retry(){if(cur>=0)play(cur);else if(RADIO>=0)playRadio(RADIO)}
function posTxt(){const v=vw().map(x=>x.i),k=v.indexOf(cur);return k>=0?(k+1)+' / '+v.length:(cur+1)+' / '+list.length}
function freeVideo(){const v=$('video');clearTimeout(wd);v.onplaying=v.onwaiting=v.onerror=null;try{v.pause()}catch(e){}if(hls){try{hls.destroy()}catch(e){}hls=null}v.removeAttribute('src');v.load()}
function openP(radio){
  const P=$('player');if(!P.classList.contains('open')){try{history.pushState({p:1},'')}catch(e){}}
  P.classList.add('open');P.classList.toggle('radio',!!radio);$('player').classList.remove('off');$('pin').classList.remove('show');$('pq').classList.remove('show');$('msg').textContent='';
}
function logo(u){const lg=$('plogo');if(u&&u.startsWith('https://')){lg.src=u;lg.style.display='block';lg.onerror=()=>{lg.style.display='none'}}else lg.style.display='none'}
async function play(i,tried){
  tried=tried||[];
  try{const P=$('player');if(window.matchMedia('(min-width:900px)').matches&&!document.fullscreenElement&&P.requestFullscreen)P.requestFullscreen().catch(()=>{})}catch(e){}
  const c=list[i];if(!c)return;
  const tk=++PT,v=$('video');cur=i;RADIO=-1;
  S.hist=[c.url,...S.hist.filter(x=>x!==c.url)].slice(0,20);save();
  openP(false);$('ptitle').textContent=c.name;$('ppos').textContent=posTxt()+' · '+c.category+(tried.length?' · source '+(tried.length+1):'');logo(c.logo);$('pfav').textContent=S.fav.includes(c.url)?'★':'☆';
  pstat('Chargement de la chaîne…');freeVideo();
  let ok=false,netTry=0,medTry=0,stT=null;
  const fail=(t,hard)=>{if(tk!==PT)return;clearTimeout(wd);
    if(hard)markBad(c.url);else{S.sf=S.sf||{};S.sf[c.url]=Date.now();save()}
    refreshRank();const alt=altList(c).find(a=>!tried.includes(a.url)&&!SB.has(a.url));
    if(alt){const j=list.indexOf(alt);if(j>=0){pstat('Essai d’une autre source ('+(tried.length+2)+')…');setTimeout(()=>{if(tk===PT)play(j,[...tried,c.url])},500);return}}
    pstat(t||'Cette chaîne est temporairement indisponible.',1)};
  const ready=()=>{S.ok=[c.url,...(S.ok||[]).filter(x=>x!==c.url)].slice(0,2500);S.bad=(S.bad||[]).filter(x=>x!==c.url);if(S.fl)delete S.fl[c.url];if(S.sf)delete S.sf[c.url];if(c.hid){c.hid=false;buildCats()}save();ok=true;clearTimeout(wd);pready();icoPlay();ctlShow()};
  v.onplaying=()=>{if(tk!==PT)return;clearTimeout(stT);ready();$('msg').textContent=''};
  v.onwaiting=()=>{if(tk!==PT||!ok)return;$('msg').textContent='⏳ Connexion lente : chargement…';clearTimeout(stT);stT=setTimeout(()=>{if(hls&&hls.levels.length>1){const l=hls.currentLevel<0?hls.loadLevel:hls.currentLevel;hls.currentLevel=Math.max(0,l-1)}},7000)};
  wd=setTimeout(()=>{if(tk===PT&&!ok)fail(navigator.onLine?'':'Connexion Internet interrompue.')},30000);
  setTimeout(()=>{if(tk===PT&&!ok&&$('pbt').style.display!=='flex')pstat('Connexion au serveur…')},2500);
  if(!navigator.onLine)pstat('Connexion Internet interrompue.',1);
  const cx=navigator.connection,slow=cx&&(cx.saveData||/2g/.test(cx.effectiveType||'')),q=(S.save||slow)?'low':S.q,start=()=>{if(S.auto)v.play().catch(()=>{});else ready()};
  const isHls=/\.m3u8(\?|#|$)/i.test(c.url)||!/\.(mp4|webm|ogv|mp3|aac|m4a)(\?|#|$)/i.test(c.url);
  if(/^https?:\/\/([^/]*\.)?(youtube\.com|youtu\.be)\//i.test(c.url)){clearTimeout(wd);pstat('',1);$('pst').innerHTML='Cette chaîne est diffusée sur YouTube : elle ne peut pas être lue ici.<br><a class="pbtn" style="display:inline-block;margin-top:10px;text-decoration:none" href="'+esc(c.url)+'" target="_blank" rel="noopener">▶ Ouvrir sur YouTube</a>';return}
  if(isHls&&!window.Hls)await loadHls();
  if(tk!==PT)return;
  if(isHls&&window.Hls&&Hls.isSupported()){
    hls=new Hls({startLevel:0,maxBufferSize:2e7,maxBufferLength:S.save?20:30,maxMaxBufferLength:60,backBufferLength:30,manifestLoadingTimeOut:15000,levelLoadingTimeOut:15000,fragLoadingTimeOut:25000,startFragPrefetch:true,capLevelToPlayerSize:true,abrEwmaDefaultEstimate:500000,lowLatencyMode:false,
      manifestLoadingMaxRetry:4,manifestLoadingRetryDelay:1000,levelLoadingMaxRetry:4,levelLoadingRetryDelay:1000,fragLoadingMaxRetry:6,fragLoadingRetryDelay:1000});
    hls.loadSource(c.url);hls.attachMedia(v);
    hls.on(Hls.Events.MANIFEST_PARSED,()=>{const n=hls.levels.length;hls.currentLevel=q==='low'?0:q==='mid'?Math.floor(n/2):-1;start()});
    hls.on(Hls.Events.FRAG_LOADED,()=>{netTry=0});
    hls.on(Hls.Events.ERROR,(e,d)=>{
      if(tk!==PT||!d.fatal)return;
      const hard=(['manifestLoadError','levelLoadError'].includes(d.details)&&!!d.response&&d.response.code>=400)||d.details==='manifestParsingError';
      if(!hard&&d.type===Hls.ErrorTypes.NETWORK_ERROR&&netTry<4){netTry++;const t='Connexion Internet interrompue. Tentative de reconnexion… ('+netTry+'/4)';if(ok)$('msg').textContent=t;else pstat(t);setTimeout(()=>{if(hls&&tk===PT)hls.startLoad()},1500*netTry);return}
      if(d.type===Hls.ErrorTypes.MEDIA_ERROR&&medTry<2){medTry++;hls.recoverMediaError();return}
      fail(hard?'Cette chaîne est bloquée ou n’existe plus chez son diffuseur.':(d.type===Hls.ErrorTypes.NETWORK_ERROR?'Connexion Internet interrompue.':''),hard);
    });
  }else{v.src=c.url;v.onerror=()=>fail('Impossible de lire ce flux.');start()}
}
function playRadio(i){
  const r=radios[i],v=$('video'),tk=++PT;cur=-1;RADIO=i;
  openP(true);$('ptitle').textContent='📻 '+r.name.trim();$('ppos').textContent='Radio';logo(r.favicon);$('pfav').textContent='☆';
  pstat('Chargement de la radio…');freeVideo();
  let ok=false,rt=0;
  const fail=(t,hard)=>{if(tk===PT){clearTimeout(wd);pstat(t||'Cette radio est temporairement indisponible.',1);if(hard){S.rf=S.rf||{};S.rf[r.url_resolved]=(S.rf[r.url_resolved]||0)+1;save()}}};
  v.onplaying=()=>{if(tk!==PT)return;ok=true;clearTimeout(wd);pready();icoPlay();ctlShow()};
  v.onerror=()=>fail('Impossible de lire ce flux.',true);
  if(/\.m3u8/i.test(r.url_resolved)&&window.Hls&&Hls.isSupported()){
    hls=new Hls();hls.loadSource(r.url_resolved);hls.attachMedia(v);
    hls.on(Hls.Events.ERROR,(e,d)=>{if(tk!==PT||!d.fatal)return;if(d.type===Hls.ErrorTypes.NETWORK_ERROR&&rt++<3){$('msg').textContent='Tentative de reconnexion…';setTimeout(()=>{if(hls)hls.startLoad()},1500*rt)}else fail()});
  }else v.src=r.url_resolved;
  v.play().catch(()=>{});
  wd=setTimeout(()=>{if(tk===PT&&!ok)fail()},20000);
}
function closePlayer(fromPop){
  const t=++PT;
  $('pload').classList.remove('hide');$('pst').textContent='';$('psp').style.display='none';$('pbt').style.display='none';
  $('player').classList.add('off');$('pin').classList.remove('show');$('pq').classList.remove('show');
  freeVideo();exitFS();
  if(fromPop!==true&&history.state&&history.state.p){try{history.back()}catch(e){}}
  setTimeout(()=>{if(t===PT)$('player').classList.remove('open')},120);
}
addEventListener('popstate',()=>{if($('player').classList.contains('open'))closePlayer(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&$('player').classList.contains('open'))$('video').pause()});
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
function exitFS(){try{if(document.fullscreenElement)document.exitFullscreen();screen.orientation.unlock()}catch(e){}}
document.addEventListener('fullscreenchange',()=>{$('pfs').innerHTML=document.fullscreenElement?IC.fsx:IC.fs;if(!document.fullscreenElement){try{screen.orientation.unlock()}catch(e){}}});
function qualT(){
  const p=$('pq');if(p.classList.contains('show')){p.classList.remove('show');return}
  if(!hls||!hls.levels||hls.levels.length<2){$('msg').textContent="Cette chaîne ne propose qu'une seule qualité : elle ne peut pas être réduite depuis le lecteur.";ctlShow();return}
  p.innerHTML='<b style="padding:6px 12px">Qualité vidéo</b><button class="qi" onclick="qSet(-1)">Auto (recommandé)</button>'+hls.levels.map((l,i)=>`<button class="qi" onclick="qSet(${i})">${l.height?l.height+'p':Math.round(l.bitrate/1000)+' kb/s'}</button>`).join('');
  p.classList.add('show');
}
function qSet(i){if(hls){hls.currentLevel=i;$('msg').textContent=i<0?'Qualité : automatique':'Qualité choisie : '+(hls.levels[i].height?hls.levels[i].height+'p':'manuelle')}$('pq').classList.remove('show');ctlShow()}
let speedIndex=0,sleepTimer=null;const speeds=[1,1.25,1.5,1.75,2,0.75];
function speedT(){const v=$('video');speedIndex=(speedIndex+1)%speeds.length;v.playbackRate=speeds[speedIndex];const b=document.querySelector('[aria-label="Vitesse"]');if(b)b.textContent=speeds[speedIndex]+'×';$('msg').textContent='Vitesse de lecture : '+speeds[speedIndex]+'×';ctlShow()}
async function pipT(){const v=$('video');try{if(document.pictureInPictureElement)await document.exitPictureInPicture();else if(v.requestPictureInPicture)await v.requestPictureInPicture();else $('msg').textContent='Le mini lecteur n’est pas pris en charge par ce navigateur.'}catch(e){$('msg').textContent='Mini lecteur indisponible pour cette chaîne ou ce navigateur.'}ctlShow()}
function sleepT(){const m=prompt('Arrêt programmé : entrez le nombre de minutes (ex. 30). Entrez 0 pour annuler.');if(m===null)return;const n=Number(m);if(!Number.isFinite(n)||n<0){alert('Entrez un nombre de minutes valide.');return}clearTimeout(sleepTimer);if(n===0){$('msg').textContent='Minuterie annulée.';return}sleepTimer=setTimeout(()=>{ $('video').pause();closePlayer();alert('Arrêt programmé : lecture arrêtée.');},n*60000);$('msg').textContent='Arrêt programmé dans '+n+' minute(s).';ctlShow()}
async function rotateT(){try{if(screen.orientation&&screen.orientation.lock){await screen.orientation.lock(screen.orientation.type.startsWith('landscape')?'portrait':'landscape');$('msg').textContent='Orientation modifiée. Tournez aussi votre téléphone si nécessaire.'}else $('msg').textContent='Tournez votre téléphone : rotation automatique selon les réglages Android.'}catch(e){$('msg').textContent='Autorisation de rotation refusée par le navigateur. Activez la rotation automatique du téléphone.'}ctlShow()}
/* Panneau d'informations : disparaît après 1 seconde, sauf si on le touche */
function pinShow(h){const p=$('pin');infoPin=false;p.innerHTML=h;p.classList.add('show');clearTimeout(infoT);infoT=setTimeout(()=>{if(!infoPin)p.classList.remove('show')},INFO_MS)}
function pinKeep(){infoPin=true;clearTimeout(infoT)}
function pinClose(){infoPin=true;$('pin').classList.remove('show');ctlShow()}
function paysOf(c){const code=((c.id||'').split('@')[0].split('.').pop()||'').toUpperCase();try{if(/^[A-Z]{2}$/.test(code))return new Intl.DisplayNames(['fr'],{type:'region'}).of(code)}catch(e){}return ''}
async function info(){
  const c=list[cur];if(!c)return;
  const pays=paysOf(c),rows=[['Catégorie',c.category],pays&&['Pays',pays],c.lang&&['Langue (selon la liste)',c.lang],c.q&&['Qualité annoncée',c.q]].filter(Boolean);
  const notes=(c.nt?'<br>⚠️ Pas toujours en direct (24h/24).':'')+(c.geo?'<br>🌍 Peut être bloquée hors de son pays.':'');
  const sport=/sport/i.test(c.category)||/sport|foot|fifa|\bcaf\b/i.test(c.name);
  pinShow(`<button class="pb" style="float:right;width:38px;height:38px;flex:0 0 38px" onclick="pinClose()">✕</button>${c.logo&&c.logo.startsWith('https://')?`<img src="${esc(c.logo)}" alt="" style="height:42px;background:#fff;border-radius:8px;padding:3px" onerror="this.remove()"><br>`:''}<b style="font-size:18px">${esc(c.name)}</b><br>${rows.map(r=>r[0]+' : '+esc(r[1])).join('<br>')}${notes}<br><span style="color:#8fb4ff">Programme et description détaillés : non disponibles (les listes publiques n'en contiennent pas ; rien n'est inventé).</span><div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button class="pbtn" onclick="moreInfo()">🔎 Détails officiels (données)</button><button class="pbtn" onclick="shareCh()">⤴ Partager</button></div><div id="pmore"></div>`);
  if(sport){
    const m=await matchesHTML(),el=$('pmore');
    if(el&&list[cur]===c)el.innerHTML='<p><b>Prochains matchs</b> (heure UTC)</p>'+m;
  }
}
async function moreInfo(){
  const c=list[cur],el=$('pmore');if(!c||!el)return;pinKeep();el.innerHTML='<p style="color:#8fb4ff">Chargement…</p>';
  try{
    const U='https://iptv-org.github.io/api/channels.json',k=await cacheGet(U);let txt=k&&k.x;
    if(!txt){txt=await (await fx(U,25000,2)).text();cachePut(U,txt)}
    const id=(c.id||'').split('@')[0],j=JSON.parse(txt).find(x=>x.id===id);
    el.innerHTML=j?`<p>${j.network?'Réseau : '+esc(j.network)+'<br>':''}${(j.owners||[]).length?'Propriétaire : '+esc(j.owners.join(', '))+'<br>':''}${j.launched?'Lancée : '+esc(j.launched)+'<br>':''}${(j.categories||[]).length?'Catégories : '+esc(j.categories.join(', '))+'<br>':''}${j.website&&/^https?:/i.test(j.website)?'Site : <a style="color:#7db2ff" target="_blank" rel="noopener" href="'+esc(j.website)+'">'+esc(j.website)+'</a>':''}</p>`:'<p style="color:#8fb4ff">Aucun détail officiel trouvé pour cette chaîne.</p>';
  }catch(e){el.innerHTML='<p style="color:#8fb4ff">Détails indisponibles pour le moment (connexion).</p>'}
}
async function shareCh(){
  const c=list[cur];if(!c)return;const pays=paysOf(c);
  const d={title:c.name,text:c.name+' — '+c.category+(pays?' ('+pays+')':'')+'\nÀ regarder sur MATONDO BAMBA ESPÉRANCE TV NET',url:location.origin+location.pathname+'?ch='+encodeURIComponent(c.name)};
  try{
    if(c.logo&&c.logo.startsWith('https://')&&navigator.canShare){try{const b=await (await fetch(c.logo)).blob(),f=new File([b],'logo.png',{type:b.type||'image/png'});if(navigator.canShare({files:[f]}))d.files=[f]}catch(e){}}
    if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(d.text+'\n'+d.url);$('msg').textContent='Lien copié.';ctlShow()}
  }catch(e){if(e&&e.name!=='AbortError'&&d.files){delete d.files;try{await navigator.share(d)}catch(_){}}}
}

function netUI(){const n=$('net');if(!navigator.onLine){n.style.background='#b71c1c';n.textContent='📡 Connexion perdue : reprise automatique dès que le réseau revient.';n.style.display='block'}else if(n.style.display==='block'){n.style.background='#2e7d32';n.textContent='✅ Connexion rétablie';setTimeout(()=>{n.style.display='none'},2500)}}
addEventListener('offline',netUI);
addEventListener('online',()=>{netUI();if($('player').classList.contains('open')&&$('pbt').style.display==='flex'){retry();return}if(hls)hls.startLoad();if($('player').classList.contains('open'))$('video').play().catch(()=>{});if(!list.length)loadChannels()});
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
/* ===== TBV TV · CONGO CENTRAL : espace d'informations de l'équipe ===== */
const TBVK='📣 TBV TV · Congo Central',MTVK='Les réseaux sociaux de Mathy';
const TBVDEF={logo:'',msg:'',links:{facebook:'https://www.facebook.com/profile.php?id=61590317762746'},pages:[{p:'fb',u:'https://www.facebook.com/profile.php?id=61590317762746',t:'TBV TV · Facebook'}],news:[]};
let TBV=Object.assign({ok:false,at:0},TBVDEF),TBC='all';
const PF={fb:['Facebook','#1877f2','f'],yt:['YouTube','#e62117','▶'],tt:['TikTok','#111','♪'],web:['le site','#555','↗']};
const TBCAT=[['all','Tout'],['nouvelles','Nouvelles'],['infos','Informations'],['publications','Publications'],['historique','Historique'],['decouvertes','Découvertes']];
const TBMSG='Cet espace est réservé à l’équipe de TBV TV. Ici, nous partageons nos nouvelles, nos informations, nos publications, notre histoire et nos découvertes du Congo Central. Restez connectés !';
function detP(u){return /facebook\.com|fb\.watch|fb\.com/i.test(u)?'fb':/youtube\.com|youtu\.be/i.test(u)?'yt':/tiktok\.com/i.test(u)?'tt':'web'}
function ytId(u){const m=String(u).match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/live\/|\/shorts\/)([\w-]{11})/);return m?m[1]:''}
async function loadTbv(){
  const j=await jget('tbv.json');
  if(j&&typeof j==='object'&&!Array.isArray(j)){TBV=Object.assign({},TBVDEF,j,{ok:true})}
  TBV.at=Date.now();
}
function tbvTv(small){
  return `<div class="tvx"><div class="tvx-bez"><div class="tvx-scr" style="${small?'height:110px':''}"><div class="tvx-bars"></div><div class="tvx-txt">${TBV.logo&&/^https:\/\//.test(TBV.logo)?`<img src="${esc(TBV.logo)}" alt="TBV TV" style="max-height:${small?60:90}px;max-width:200px">`:'<b style="font-size:'+(small?28:40)+'px;letter-spacing:3px">TBV TV</b>'}<span>CONGO CENTRAL</span></div><div class="tvx-lines"></div><div class="tvx-live">● EN DIRECT</div></div></div><div class="tvx-film"></div><div class="tvx-tag"><span>Nouvelles</span><span>Informations</span><span>Publications</span><span>Historique</span><span>Découvertes</span></div></div>`;
}
function openTbv(){
  let o=$('tbv');
  if(!o){o=document.createElement('div');o.id='tbv';o.className='full';o.style.cssText='display:none;z-index:55';document.body.appendChild(o)}
  o.style.display='block';o.scrollTop=0;tbvR();
  if(!TBV.ok||Date.now()-TBV.at>3e5)loadTbv().then(tbvR);
}
function tbvF(k){TBC=k;tbvR()}
function tbvR(){
  const o=$('tbv');if(!o)return;
  const L=TBV.links||{},LK={fb:'facebook',yt:'youtube',tt:'tiktok'},btn=(k,t)=>{const u=L[LK[k]]||L[k]||'';return /^https:\/\//.test(u)?`<a class="btn" style="background:${PF[k][1]};color:#fff;text-decoration:none;display:inline-flex;align-items:center;gap:8px;margin:3px 6px 3px 0" href="${esc(u)}" target="_blank" rel="noopener"><b style="background:#fff;color:${PF[k][1]};border-radius:50%;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center">${PF[k][2]}</b>${t}</a>`:''};
  const pages=(TBV.pages||[]).filter(p=>p&&(/^https:\/\//.test(p.u||'')||p.c)).map((p,i)=>{const P=PF[p.p]||PF[detP(p.u||'')];return `<div class="card" style="padding:12px;margin:10px 0" id="tbp-${i}"><b>${esc(p.t||P[0])}</b><p class="mu" style="margin:4px 0 8px">📡 En direct depuis notre page ${P[0]}</p><button class="btn" style="background:${P[1]};color:#fff" onclick="tbvPage(${i})">▶ Voir ici</button> ${/^https:\/\//.test(p.u||'')?`<a class="btn" style="background:#ffffff14;color:var(--tx);text-decoration:none" href="${esc(p.u)}" target="_blank" rel="noopener">↗ Ouvrir</a>`:''}</div>`}).join('');
  const news=(TBV.news||[]).filter(n=>n&&/^https:\/\//.test(n.u||'')).slice().sort((a,b)=>String(b.d||'').localeCompare(String(a.d||''))).filter(n=>TBC==='all'||n.k===TBC);
  const cards=news.map((n,i)=>{
    const pf=n.p||detP(n.u),P=PF[pf]||PF.web,vid=pf==='yt'?ytId(n.u):'',d=n.d?new Date(n.d).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}):'';
    return `<div class="card tbn" style="padding:0;margin:12px 0;overflow:hidden" id="tbn-${i}">${n.i&&/^https:\/\//.test(n.i)?`<img src="${esc(n.i)}" alt="" loading="lazy" style="width:100%;max-height:220px;object-fit:cover" onerror="this.remove()">`:''}<div style="padding:12px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span style="background:${P[1]};color:#fff;border-radius:10px;padding:2px 9px;font-size:12px;font-weight:bold">${P[2]} ${P[0]}</span><small class="mu">${esc(d)}</small></div><h3 style="margin:8px 0 4px">${esc(n.t||'Publication')}</h3>${n.x?`<p class="mu" style="margin:0 0 8px">${esc(n.x)}</p>`:''}<div id="tbm-${i}"></div><div style="display:flex;gap:8px;flex-wrap:wrap">${vid?`<button class="btn" onclick="tbvEmbed(${i},'${vid}')">▶ Regarder ici</button>`:''}<a class="btn" style="background:${P[1]};color:#fff;text-decoration:none" href="${esc(n.u)}" target="_blank" rel="noopener">${P[2]} Ouvrir sur ${P[0]}</a></div></div></div>`}).join('');
  window.__tbn=news;
  o.innerHTML=`<div style="display:flex;gap:8px;margin-bottom:8px"><button class="btn" onclick="goHome()">🏠 Accueil</button><button class="btn red" style="margin-left:auto" onclick="goHome()">✖ Quitter</button></div>
  ${tbvTv(false)}
  <div class="card" style="padding:14px;text-align:center"><h2 class="serif" style="margin:0 0 6px;color:var(--acc)">TBV TV · Congo Central</h2><p style="margin:0;line-height:1.5">${esc(TBV.msg||TBMSG)}</p><div style="margin-top:10px">${btn('fb','Suivre sur Facebook')}${btn('yt','S’abonner sur YouTube')}${btn('tt','Suivre sur TikTok')}</div></div>
  ${pages?`<h3 class="serif" style="margin:16px 0 0">📡 En direct de nos pages</h3>${pages}`:''}
  <h3 class="serif" style="margin:16px 0 6px">📰 Nos publications</h3>
  <div class="chips" style="padding:0 0 8px">${TBCAT.map(([k,t])=>`<button class="${TBC===k?'on':''}" onclick="tbvF('${k}')">${t}</button>`).join('')}</div>
  ${cards||`<div class="card" style="padding:16px;text-align:center"><p style="margin:0">🎬 ${TBV.ok?'Aucune publication dans cette rubrique pour le moment. Revenez bientôt !':'Les premières publications de TBV TV arrivent très bientôt. Restez avec nous !'}</p></div>`}
  <p class="mu" style="text-align:center;margin-top:16px">© TBV TV · Congo Central — MATONDO BAMBA ESPÉRANCE TV NET</p>`;
}
function tbvEmbed(i,vid){const e=$('tbm-'+i);if(e)e.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0" style="width:100%;height:210px;border:0;border-radius:10px;margin-bottom:8px;background:#000" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`}
function tbvPage(i){
  const p=(TBV.pages||[]).filter(p=>p&&(/^https:\/\//.test(p.u||'')||p.c))[i],b=$('tbp-'+i);if(!p||!b)return;
  const pf=p.p||detP(p.u||'');let src='';
  if(pf==='fb')src='https://www.facebook.com/plugins/page.php?href='+encodeURIComponent(p.u)+'&tabs=timeline&width=340&height=520&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false';
  else if(pf==='yt'&&/^UC[\w-]{20,}$/.test(p.c||''))src='https://www.youtube-nocookie.com/embed/videoseries?list=UU'+p.c.slice(2);
  if(!src){if(p.u)window.open(p.u,'_blank','noopener');return}
  b.insertAdjacentHTML('beforeend',`<iframe src="${esc(src)}" style="width:100%;height:520px;border:0;border-radius:10px;margin-top:10px;background:#fff" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"></iframe>`);
}
/* ===== État des chaînes, statistiques et espace fondateur ===== */
const hh=u=>{let h=2166136261;for(let i=0;i<u.length;i++){h^=u.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)};
let ETAT={ok:new Set(),ko:new Set(),d:''};
async function jget(u){try{const r=await fx(u+'?t='+Math.floor(Date.now()/36e5),6000,1);return await r.json()}catch(e){return null}}
/* etat.json : liste (facultative) des chaînes qui ont déjà marché chez la fondatrice */
async function loadFounder(){
  const e=await jget('etat.json');
  if(e&&Array.isArray(e.ok))ETAT={ok:new Set(e.ok),ko:new Set(),d:e.d||''};
}
function rankOf(c,so,sb){const u=c.url;if(so.has(u))return 0;if(sb.has(u))return 2;const h=hh(u);if(ETAT.ok.has(h))return 0;if(ETAT.ko.has(h))return 2;return c.hid?2:1}
function stats(){
  const so=new Set(S.ok||[]),sb=new Set(S.bad||[]);let ok=0,ko=0,tot=0;const okL=[],koL=[];
  list.forEach((c,i)=>{if(c.category==='Monde entier'||gone(c,so,sb))return;tot++;const r=rankOf(c,so,sb);if(r===0){ok++;okL.push(i)}else if(r===2){ko++;koL.push(i)}});
  return{tot,ok,ko,un:tot-ok-ko,okL,koL};
}
const MSG="🌱 MBE TV est ma toute première plateforme : je suis débutante et j’apprends chaque jour. Nous allons l’améliorer petit à petit : restez avec nous ! Films, séries, musique, dessins animés, sport… regardez vos chaînes préférées gratuitement. — Matondo Bamba Espérance";
function statsUI(){}
function showL(k){
  const s=stats(),ix=k==='ok'?s.okL:s.koL;
  let o=$('lst');if(!o){o=document.createElement('div');o.id='lst';o.className='full';o.style.cssText='display:none;z-index:55';document.body.appendChild(o)}
  o.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b class="serif" style="flex:1">${k==='ok'?'✅ Chaînes qui fonctionnent':'⚠️ Chaînes cachées / en panne'} (${ix.length})</b><button class="btn red" onclick="goHome()">✖ Quitter</button></div><p class="mu">${k==='ok'?'Touchez ▶ pour regarder.':'Ces chaînes ont échoué récemment. Touchez ▶ pour réessayer : si elles marchent, elles passent dans la liste des chaînes qui fonctionnent.'}</p>`+(ix.slice(0,400).map(i=>`<div class="row"><div class="rl">${img(list[i].logo,'📺')}</div><div style="flex:1;min-width:0"><b>${esc(list[i].name)}</b><br><small class="mu">${esc(list[i].category)}</small></div><button class="btn" onclick="$('lst').style.display='none';play(${i})">▶</button></div>`).join('')||'<p class="mu">Aucune chaîne dans cette liste pour le moment.</p>');
  o.style.display='block';
}
function renderSp(){
  const s=stats();
  $('sp').innerHTML=`<button class="btn fw" onclick="go('pl')">➕ Ajouter une playlist</button><button class="btn fw" onclick="openTab()">📊 Tableau de toutes les chaînes</button><button class="btn fw" onclick="showL('ok')">✅ Chaînes qui fonctionnent (${s.ok})</button><button class="btn fw" onclick="showL('ko')">⚠️ Chaînes indisponibles (${s.ko})</button><button class="btn fw" onclick="resetSt()">♻️ Réinitialiser les statuts des chaînes</button>`;
}
function resetSt(){if(!confirm('Effacer les statuts des chaînes sur ce téléphone ?'))return;S.ok=[];S.bad=[];S.fl={};S.ft={};S.sf={};save();list.forEach(c=>{c.hid=false});render();renderSp()}
/* Protection simple : la page ne s'ouvre pas dans le cadre d'un autre site */
try{if(window.top!==window.self)window.top.location=window.location.href}catch(e){}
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

['v-radio','v-mtv','v-fav','v-set','v-pl'].forEach(id=>{const p=$(id);if(!p)return;const b=document.createElement('button');b.className='btn';b.textContent='🏠 Accueil';b.style.marginBottom='10px';b.onclick=goHome;p.insertBefore(b,p.firstChild)});
(function(){
  const f=$('mt-f');if(f){
    const a=document.createElement('a');a.href='https://www.facebook.com/profile.php?id=61596831315218';a.target='_blank';a.rel='noopener';
    a.style.cssText='display:flex;align-items:center;justify-content:center;gap:10px;background:#1877f2;color:#fff;text-decoration:none;font-weight:bold;border-radius:12px;padding:14px;margin:10px 0;font-size:16px';
    a.innerHTML='<span style="background:#fff;color:#1877f2;border-radius:50%;width:26px;height:26px;display:inline-flex;align-items:center;justify-content:center;font:900 18px Arial">f</span> Suivre sur Facebook';
    f.parentNode.insertBefore(a,f)}
  const tb=document.querySelector('#player .ptopbar');
  if(tb){const h=document.createElement('button');h.className='pb';h.title='Accueil';h.setAttribute('aria-label','Accueil');h.textContent='🏠';h.onclick=goHome;tb.appendChild(h)}
})();
/* ---------- message d'accueil : affiché à l'ouverture du site ---------- */
const CANALAF='https://www.canalplus-afrique.com/';
function wmClose(){const o=$('wm');if(o)o.remove()}
function wmCountry(v){S.region=v;save();$('region').value=v;loadChannels();const n=$('wm-n');if(n)n.textContent='✅ Pays enregistré. Les chaînes se mettent à jour.'}
function wmShow(){
  if($('wm'))return;
  const s=stats(),N=ETAT.ok.size||s.ok,o=document.createElement('div');
  o.id='wm';o.style.cssText='position:fixed;inset:0;z-index:70;background:#000d;overflow:auto;display:flex;padding:14px';
  const opts='<option value="fra">Chaînes en français (par défaut)</option>'+CTRY.map(c=>`<option value="${c[1]}"${S.region===c[1]?' selected':''}>${c[0]}</option>`).join('');
  o.innerHTML=`<div style="max-width:440px;width:100%;margin:auto;background:var(--pan);border:1px solid #d4af3766;border-radius:18px;padding:18px;line-height:1.55">
  <h2 class="serif" style="margin:0 0 6px;color:var(--acc);text-align:center">👋 Bienvenue</h2>
  <p style="margin:0 0 12px;text-align:center;color:var(--acc)">${MSG}</p>
  <div style="background:#ffffff10;border-radius:12px;padding:10px;margin-bottom:12px">📊 <b>${s.tot}</b> chaînes au total<br>✅ <b>${s.ok}</b> fonctionnent · ⚠️ <b>${s.ko}</b> indisponibles · ⏳ <b>${s.un}</b> à essayer</div>
  <label style="font-weight:bold">🌍 Choisissez votre pays</label>
  <select id="wm-c" onchange="wmCountry(this.value)">${opts}</select><p id="wm-n" class="notice" style="margin:4px 0 8px"></p>
  <p style="margin:0 0 10px">ℹ️ <b>Pourquoi certaines chaînes ne marchent pas ?</b> Chaque chaîne est diffusée par son propriétaire, et beaucoup sont <b>bloquées selon la région (le pays)</b> ou ont des serveurs surchargés. Dans votre région, seule une partie des chaînes fonctionne (d’après nos essais, environ <b>${N}</b> chaînes chez nous). Ce n’est <b>pas la faute de Mathy ni de la plateforme</b> : c’est le système des serveurs de chaque région. Si votre pays a un serveur disponible, vous pouvez regarder les chaînes en direct gratuitement.</p>
  <p style="margin:0 0 10px">📺 Pour avoir encore plus de chaînes, vous pouvez vous abonner directement chez <b>Canal+</b> (site officiel, séparé de la plateforme). Touchez « Ouvrir » : vous reviendrez ensuite ici avec le bouton retour de votre téléphone.</p>
  <a class="btn fw" style="display:block;text-align:center;text-decoration:none" href="${CANALAF}" target="_blank" rel="noopener">↗ Ouvrir Canal+ (s’abonner)</a>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px"><button class="btn" onclick="wmClose()">⏭ Ignorer</button><button class="btn" onclick="wmClose()">📍 Rester ici</button><button class="btn" onclick="wmClose()">✅ Compris</button><button class="btn" onclick="wmClose();openTab()">📊 Voir toutes les chaînes</button></div></div>`;
  document.body.appendChild(o);
}
let WMOK=false,WMT=0;
setInterval(()=>{
  if(WMOK)return;WMT++;
  const hid=id=>{const e=$(id);return !e||getComputedStyle(e).display==='none'};
  if(hid('welcome')&&hid('qz')&&hid('boot')&&(list.length||WMT>50)){WMOK=true;wmShow()}
},700);
/* entrée directe dans la plateforme (sans questions) */
function enter(){$('welcome').style.display='none';chime(1.6);S.done=1;save();renderSp();startBoot(4000)}
(function(){
  const b=document.querySelector('#welcome button');if(b)b.textContent='Entrer dans la plateforme ▶';
  const p=document.querySelector('#welcome p');if(p){p.textContent='MATONDO BAMBA ESPÉRANCE TV NET';p.style.letterSpacing='2px'}
  const h=$('v-mtv')&&$('v-mtv').querySelector('h2');if(h)h.textContent='🎬 Les réseaux sociaux de Mathy';
  const n=document.querySelector('#n-mtv span');if(n)n.textContent='Réseaux Mathy';
})();
setTimeout(loadHls,1500);
if(!S.v4){S.v4=1;S.q='low';S.auto=true;save()}
if(!S.v5){S.v5=1;S.bad=[];S.fl={};S.ft={};save()}
if(!S.v6){S.v6=1;S.q='high';save()}
$('region').innerHTML='<option value="fra">Chaînes en français (par défaut)</option>'+CTRY.map(c=>`<option value="${c[1]}">${c[0]}</option>`).join('');
$('region').value=S.region;$('save').checked=S.save;$('auto').checked=S.auto;$('q').value=S.q;
applyTheme();applyLang();loadChannels();renderSp();
;document.head.appendChild(Object.assign(document.createElement('script'),{src:'tbv-tv.js'}));
;document.head.appendChild(Object.assign(document.createElement('script'),{src:'connexion.js'}));
