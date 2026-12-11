function markBad(u){S.fl=S.fl||{};S.ft=S.ft||{};S.bad=S.bad||[];const n=Date.now();if(n-(S.ft[u]||0)>48*3600e3)S.fl[u]=0;S.ft[u]=n;S.fl[u]=(S.fl[u]||0)+1;if(S.fl[u]>=2&&!S.bad.includes(u))S.bad.push(u);save()}
/* Les échecs sont oubliés après 48 h : une chaîne n'est jamais perdue pour toujours */
function pruneBad(){const n=Date.now();S.ft=S.ft||{};S.bad=(S.bad||[]).filter(u=>n-(S.ft[u]||0)<48*3600e3);Object.keys(S.fl||{}).forEach(u=>{if(n-(S.ft[u]||0)>=48*3600e3)delete S.fl[u]});save()}
/* Ordre d'affichage : chaînes qui marchent d'abord, inconnues ensuite, en panne à la fin */
function vw(){
  const ok=new Set(S.ok||[]),bad=new Set(S.bad||[]);
  return list.map((c,i)=>({c,i})).filter(({c})=>flt(c)).map((x,n)=>({...x,n,r:ok.has(x.c.url)?0:(bad.has(x.c.url)||x.c.hid?2:1)})).sort((a,b)=>a.r-b.r||a.n-b.n);
}
async function loadChannels(){
  pruneBad();SPW=false;WLD=false;AFS=null;AFSU=new Set();
  const FRA='https://iptv-org.github.io/iptv/languages/fra.m3u',FT='https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8';
  let fra=[],cd=[],ctr=[],ex=[],ft=[];
  const M=[['Sports'],['Action','Films','Séries','Novelas'],['Musique'],['Infos'],['Religion'],['Enfants','Dessins animés']],pr=new Set(((S.ans&&S.ans.fav)||[]).flatMap(i=>M[i]));
  const so=a=>[...a].sort((x,y)=>pr.has(y.category)-pr.has(x.category));
  const build=()=>{const seen=new Set();list=[...manualChannels,...so(fra),...so(cd),...so(ctr),...so(ex.flat()),...ft].sort((a,b)=>(a.geo?1:0)-(b.geo?1:0)).filter(c=>!seen.has(c.url)&&seen.add(c.url)).map(c=>(S.bad||[]).includes(c.url)?{...c,hid:true}:c)};
  const fraP=getM3U(FRA),others=Promise.all([getM3U('https://iptv-org.github.io/iptv/countries/cd.m3u','RDC 🇨🇩'),S.region!=='fra'?getM3U(`https://iptv-org.github.io/iptv/countries/${S.region}.m3u`):[],Promise.all(S.pl.map(p=>p.ch?p.ch:getM3U(p.u,p.n,true))),getM3U(FT,'Free-TV')]);
  $('channels').innerHTML='<p class="mu">⏳ Chargement des chaînes… (connexion lente : patientez, ça continue en arrière-plan)</p>';
  fra=(await fraP).map(c=>({...c,lang:'Français'}));build();selected='Tous';buildCats();heading();stories();render();
  {const qch=new URLSearchParams(location.search).get('ch');if(qch&&!window.CHD){window.CHD=1;$('search').value=qch;render()}}
  [cd,ctr,ex,ft]=await others;build();buildCats();stories();render();
  if(!list.length)$('channels').innerHTML='<p>Impossible de charger les chaînes (réseau trop faible).</p><button class="btn" onclick="loadChannels()">🔄 Réessayer</button>';
  scheduleCheck();
}
function buildCats(){
  const cs=[...new Set(['Tous','Mathy TV','Canal+','Sport Afrique','Sport Monde','Monde entier',...list.map(c=>c.category).filter(c=>c!=='Sports')]),...(list.some(c=>c.hid)?['Cachées']:[])];
  $('cats').innerHTML=cs.map(c=>`<button class="${c===selected?'on':''}" onclick="pickCat(this.dataset.c)" data-c="${esc(c)}">${c==='Premium'?'⭐ ':''}${esc(c)}</button>`).join('');
}
function heading(){$('heading').textContent=selected==='Tous'?(T[S.lang]||T.fr).home:selected}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const img=(l,f)=>l&&l.startsWith('https://')?`<img src="${esc(l)}" alt="" loading="lazy" decoding="async" onerror="this.replaceWith(document.createTextNode('${f}'))">`:f;
function stories(){
  $('stories').innerHTML=list.map((c,i)=>({c,i})).filter(({c})=>!c.hid&&c.logo.startsWith('https://')).slice(0,14)
   .map(({c,i})=>`<div class="st" onclick="play(${i})"><div class="ring"><div>${img(c.logo,'📺')}</div></div><span>${esc(c.name)}</span></div>`).join('');
}
function card(c,i){
  const f=S.fav.includes(c.url);
  return `<div class="card"><div class="th" onclick="play(${i})">${img(c.logo,'📺')}<span class="pl">▶</span></div>
  <div class="mt"><div><h3>${esc(c.name)}</h3><p>${esc(c.category)}${c.geo?' · ⚠️ Géo-bloquée':''}</p></div><button class="star" onclick="toggleFav(${i})">${f?'★':'☆'}</button></div></div>`;
}
let AFS=null,AFSU=new Set();
function flt(c){const q=$('search').value.toLowerCase();
  if(selected==='Cachées')return !!c.hid&&c.name.toLowerCase().includes(q);
  const ok=selected==='Tous'?c.category!=='Monde entier':(selected==='Canal+'?/canal\s?(\+|plus)/i.test(c.name):selected==='Sport Afrique'?(AFSU.has(c.url)||c.category==='Sport Afrique'):selected==='Sport Monde'?(c.category==='Sports'||c.category==='Sport Monde'):c.category===selected);
  return ok&&c.name.toLowerCase().includes(q)}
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
/* Test léger d'une chaîne : on vérifie seulement que la liste de lecture s'ouvre */
function testCh(u,ms){return new Promise(res=>{
  if(!/\.m3u8(\?|#|$)/i.test(u)&&/\.(mp4|webm|ogv|mp3|aac|m4a)(\?|#|$)/i.test(u))return res(true);
  if(!window.Hls||!Hls.isSupported())return res(true);
  let h,done=false;
  const end=ok=>{if(done)return;done=true;clearTimeout(t);try{h.destroy()}catch(e){}res(ok)};
  const t=setTimeout(()=>end(false),ms||9000);
  try{h=new Hls({autoStartLoad:false,manifestLoadingMaxRetry:0,levelLoadingMaxRetry:0});
    h.on(Hls.Events.MANIFEST_PARSED,()=>end(true));
    h.on(Hls.Events.ERROR,(e,d)=>{if(d.fatal)end(false)});
    h.loadSource(u)}catch(e){end(true)}
})}
async function loadWorld(){
  if(WLD)return;WLD=true;
  const L=await getM3U('https://iptv-org.github.io/iptv/index.m3u','Monde entier');
  const have=new Set(list.map(c=>c.url));
  L.forEach(c=>{if(!have.has(c.url)){have.add(c.url);list.push((S.bad||[]).includes(c.url)?{...c,hid:true}:c)}});
}
/* Vérification discrète : teste en arrière-plan les premières chaînes inconnues et les classe */
let CHK={busy:false,t:null};
function scheduleCheck(){clearTimeout(CHK.t);CHK.t=setTimeout(autoCheck,2500)}
async function autoCheck(){
  const pl=()=>$('player').classList.contains('open')||!$('v-home').classList.contains('show')||document.hidden;
  if(CHK.busy||pl())return;
  const cx=navigator.connection;if(cx&&cx.saveData)return;
  const ok=new Set(S.ok||[]),bad=new Set(S.bad||[]),sel=selected;
  const todo=vw().filter(({c})=>/\.m3u8(\?|#|$)/i.test(c.url)&&!ok.has(c.url)&&!bad.has(c.url)&&!(S.fl&&S.fl[c.url])).slice(0,24);
  if(!todo.length)return;
  CHK.busy=true;
  try{
    if(!window.Hls)await loadHls();
    if(window.Hls&&Hls.isSupported()){
      let i=0;
      const w=async()=>{while(i<todo.length&&selected===sel&&!pl()){
        const c=todo[i++].c,g=await testCh(c.url,8000);
        if(g)S.ok=[c.url,...(S.ok||[]).filter(x=>x!==c.url)].slice(0,500);else markBad(c.url)}};
      await Promise.all([w(),w(),w()]);
      save();
      if(selected===sel&&window.scrollY<300&&!pl())render();
    }
  }catch(e){}
  CHK.busy=false;
}
async function pickCat(c){
  if(c==='Mathy TV')return go('mtv');
  selected=c;buildCats();heading();render();
  if(c==='Sport Monde'&&!SPW){$('channels').insertAdjacentHTML('beforeend','<p class="mu">Chargement des chaînes de sport du monde…</p>');await loadSportWorld();if(selected===c){buildCats();render()}}
  if(c==='Monde entier'&&!WLD){$('channels').insertAdjacentHTML('beforeend','<p class="mu">Chargement de toutes les chaînes du monde… (gros fichier, patientez)</p>');await loadWorld();if(selected===c){buildCats();render()}}
  scheduleCheck();
  if(c==='Sport Afrique'&&AFSU.size===0){$('channels').insertAdjacentHTML('beforeend','<p class="mu">Chargement des chaînes sportives africaines…</p>');await loadAfSport();if(selected===c)render()}
}
function render(){
  const P=(t,h,b)=>`<div class="card" style="grid-column:1/-1;padding:16px"><h3>${t}</h3><p class="mu">${h}</p>${b}</div>`,B='style="display:inline-block;text-decoration:none;margin:2px 6px 2px 0" target="_blank" rel="noopener"';
  let ex='';
  if(selected==='Tous')ex=P('🎬 Mathy TV','Mes vidéos YouTube, Facebook et TikTok, à regarder ici gratuitement.','<button class="btn" onclick="go(\'mtv\')">▶ Voir mes vidéos</button>');
  if(selected==='Canal+')ex=P('Canal+',"Canal+ est une chaîne payante : elle ne peut pas être diffusée gratuitement ici. Pour la regarder légalement, utilisez le site ou l'application officiels.",`<a class="btn" ${B} href="https://www.canalplus.com/">Ouvrir Canal+ (officiel)</a>`);
  if(selected==='Sport Afrique')ex=P('⚽ Sport Afrique',"Les grands matchs (Real Madrid, Ligue des champions, grands championnats) sont diffusés en Afrique par des chaînes payantes : Canal+ Afrique, beIN SPORTS, SuperSport, DAZN. Ici : les chaînes sportives gratuites et les télévisions nationales africaines, qui diffusent parfois des matchs (équipes nationales, compétitions locales). Les flux changent : si une chaîne ne marche pas, essayez la suivante.",`<a class="btn" ${B} href="https://www.plus.fifa.com/">FIFA+ (officiel)</a><a class="btn" ${B} href="https://www.cafonline.com/">CAF (officiel)</a>`);
  if(selected==='Sport Monde')ex=P('🌍 Sport Monde',"Chaînes de sport gratuites du monde entier. Les matchs des grandes ligues (Premier League, Liga, Ligue des champions, CAF…) sont sous droits payants : pour les voir légalement, utilisez les diffuseurs officiels.",`<a class="btn" ${B} href="https://www.plus.fifa.com/">FIFA+ (officiel)</a><a class="btn" ${B} href="https://www.cafonline.com/">CAF (officiel)</a><a class="btn" ${B} href="https://supersport.com/">SuperSport (officiel)</a>`);
  if(selected==='Monde entier')ex=P('🌐 Monde entier',"Toutes les chaînes publiques de la liste iptv-org. C'est un gros fichier : le premier chargement peut durer plusieurs minutes avec une connexion lente. Utilisez la recherche en haut de l'accueil pour trouver une chaîne. Beaucoup peuvent être indisponibles.",'');
  if(selected==='Cachées')ex=P('⚠️ Chaînes en panne',"Ces chaînes n'ont pas fonctionné récemment. Elles sont aussi placées à la fin de chaque catégorie. Touchez-en une pour réessayer : si elle marche, elle revient en premier.",'');
  $('channels').innerHTML=ex+(vw().slice(0,selected==='Sport Monde'?300:150).map(({c,i})=>card(c,i)).join('')||'<p>Aucune chaîne trouvée.</p>');
}
function renderFavs(){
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
  radios=(await Promise.all(qs)).flat().filter(r=>r&&(r.url_resolved||'').startsWith('https://')&&!seen.has(r.url_resolved)&&seen.add(r.url_resolved))
    .sort((a,b)=>(b.clickcount||0)-(a.clickcount||0)).slice(0,q?60:150);
  $('rl').innerHTML=radios.length?`<p class="mu">${radios.length} radios disponibles (seules les radios en https peuvent être lues ici).</p>`+radios.map((r,i)=>`<div class="row"><div class="rl">${img(r.favicon,'📻')}</div><div><b>${esc(r.name.trim())}</b><br><small style="color:var(--mu)">${esc(r.country||'')} ${esc((r.tags||'').split(',')[0])}</small></div><button class="btn" onclick="playRadio(${i})">▶</button></div>`).join(''):"<p>Aucune radio trouvée ou réseau trop faible. Réessayez.</p>";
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
async function play(i){
  const c=list[i];if(!c)return;
  const tk=++PT,v=$('video');cur=i;RADIO=-1;
  S.hist=[c.url,...S.hist.filter(x=>x!==c.url)].slice(0,20);save();
  openP(false);$('ptitle').textContent=c.name;$('ppos').textContent=posTxt();logo(c.logo);$('pfav').textContent=S.fav.includes(c.url)?'★':'☆';
  pstat('Chargement de la chaîne…');freeVideo();
  let ok=false,netTry=0,medTry=0,stT=null;
  const fail=t=>{if(tk!==PT)return;clearTimeout(wd);pstat(t||'Cette chaîne est temporairement indisponible.',1);markBad(c.url)};
  const ready=()=>{S.ok=[c.url,...(S.ok||[]).filter(x=>x!==c.url)].slice(0,500);S.bad=(S.bad||[]).filter(x=>x!==c.url);if(S.fl)delete S.fl[c.url];if(c.hid){c.hid=false;buildCats()}save();ok=true;clearTimeout(wd);pready();icoPlay();ctlShow()};
  v.onplaying=()=>{if(tk!==PT)return;clearTimeout(stT);ready();$('msg').textContent=''};
  v.onwaiting=()=>{if(tk!==PT||!ok)return;$('msg').textContent='⏳ Connexion lente : chargement…';clearTimeout(stT);stT=setTimeout(()=>{if(hls&&hls.levels.length>1){const l=hls.currentLevel<0?hls.loadLevel:hls.currentLevel;hls.currentLevel=Math.max(0,l-1)}},7000)};
  wd=setTimeout(()=>{if(tk===PT&&!ok)fail(navigator.onLine?'':'Connexion Internet interrompue.')},20000);
  setTimeout(()=>{if(tk===PT&&!ok&&$('pbt').style.display!=='flex')pstat('Connexion au serveur…')},2500);
  if(!navigator.onLine)pstat('Connexion Internet interrompue.',1);
  const cx=navigator.connection,slow=cx&&(cx.saveData||/2g/.test(cx.effectiveType||'')),q=(S.save||slow)?'low':S.q,start=()=>{if(S.auto)v.play().catch(()=>{});else ready()};
  const isHls=/\.m3u8(\?|#|$)/i.test(c.url)||!/\.(mp4|webm|ogv|mp3|aac|m4a)(\?|#|$)/i.test(c.url);
  if(isHls&&!window.Hls)await loadHls();
  if(tk!==PT)return;
  if(isHls&&window.Hls&&Hls.isSupported()){
    hls=new Hls({startLevel:0,maxBufferSize:2e7,maxBufferLength:S.save?20:30,maxMaxBufferLength:60,backBufferLength:30,startFragPrefetch:true,capLevelToPlayerSize:true,abrEwmaDefaultEstimate:500000,lowLatencyMode:false,
      manifestLoadingMaxRetry:4,manifestLoadingRetryDelay:1000,levelLoadingMaxRetry:4,levelLoadingRetryDelay:1000,fragLoadingMaxRetry:6,fragLoadingRetryDelay:1000});
    hls.loadSource(c.url);hls.attachMedia(v);
    hls.on(Hls.Events.MANIFEST_PARSED,()=>{const n=hls.levels.length;hls.currentLevel=q==='low'?0:q==='mid'?Math.floor(n/2):-1;start()});
    hls.on(Hls.Events.FRAG_LOADED,()=>{netTry=0});
    hls.on(Hls.Events.ERROR,(e,d)=>{
      if(tk!==PT||!d.fatal)return;
      if(d.type===Hls.ErrorTypes.NETWORK_ERROR&&netTry<4){netTry++;const t='Connexion Internet interrompue. Tentative de reconnexion… ('+netTry+'/4)';if(ok)$('msg').textContent=t;else pstat(t);setTimeout(()=>{if(hls&&tk===PT)hls.startLoad()},1500*netTry);return}
      if(d.type===Hls.ErrorTypes.MEDIA_ERROR&&medTry<2){medTry++;hls.recoverMediaError();return}
      fail(d.type===Hls.ErrorTypes.NETWORK_ERROR?'Connexion Internet interrompue.':'');
    });
  }else{v.src=c.url;v.onerror=()=>fail('Impossible de lire ce flux.');start()}
}
function playRadio(i){
  const r=radios[i],v=$('video'),tk=++PT;cur=-1;RADIO=i;
  openP(true);$('ptitle').textContent='📻 '+r.name.trim();$('ppos').textContent='Radio';logo(r.favicon);$('pfav').textContent='☆';
  pstat('Chargement de la radio…');freeVideo();
  let ok=false,rt=0;
  const fail=t=>{if(tk===PT){clearTimeout(wd);pstat(t||'Cette radio est temporairement indisponible.',1)}};
  v.onplaying=()=>{if(tk!==PT)return;ok=true;clearTimeout(wd);pready();icoPlay();ctlShow()};
  v.onerror=()=>fail('Impossible de lire ce flux.');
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
  try{
    if(document.fullscreenElement){await document.exitFullscreen();try{screen.orientation.unlock()}catch(e){}}
    else{await $('player').requestFullscreen();try{await screen.orientation.lock('landscape')}catch(e){}}
  }catch(e){$('msg').textContent="Le plein écran n'est pas disponible ici : tournez simplement le téléphone."}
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
setTimeout(loadHls,1500);
$('region').value=S.region;$('save').checked=S.save;$('auto').checked=S.auto;$('q').value=S.q;
applyTheme();applyLang();loadChannels();renderSp();
