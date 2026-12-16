/* Café Vui Vẻ v1.3 — xử lý game, phòng nhiều người (cần data.js nạp trước) */
(()=>{'use strict';
const $=id=>document.getElementById(id);
['signVer','endVer'].forEach(i=>{$(i).textContent='Phiên bản '+VERSION});$('hVer').textContent='v'+VERSION;
const store={get(k,d){try{const v=localStorage.getItem('cdv_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('cdv_'+k,JSON.stringify(v))}catch(e){}}};
const money=n=>'$'+Math.floor(n).toLocaleString('vi-VN');
const rnd=(a,b)=>a+Math.random()*(b-a),ri=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- dữ liệu ---------- */
const upCost=(i,l)=>Math.round(ITEMS[i].base*12*Math.pow(l,1.8)/5)*5;
let ROOM=null;
/* ---------- cài đặt ---------- */
const cfg=Object.assign({name:'Quán của tôi',src:'sample',play:'solo',mode:'time',time:300,goal:15000,bots:3,dif:1,custom:SAMPLE},store.get('cfg',{}));
if(cfg.v!==2){cfg.v=2;cfg.src='sample';cfg.mode='time';cfg.play='solo';cfg.tc=0;cfg.time=300}
if(!(cfg.bots>=1))cfg.bots=1;
const saveCfg=()=>store.set('cfg',cfg);
$('inName').value=cfg.name;$('inCustom').value=cfg.custom;
$('inName').addEventListener('input',()=>{cfg.name=$('inName').value;saveCfg();if(ROOM)roomPush({nm:myName()})});
$('inCustom').addEventListener('input',()=>{cfg.custom=$('inCustom').value;saveCfg();checkCustom();roomPushCfg()});
function parseCustom(t){return String(t).split('\n').map(l=>l.split('|').map(s=>s.trim())).filter(p=>p.length>=3&&p[0]&&p[1]&&p.slice(2).some(Boolean)).map(p=>({q:p[0],a:p[1],w:p.slice(2,5).filter(Boolean)}))}
function checkCustom(){const n=parseCustom(cfg.custom).length,el=$('customNote');el.textContent=n?n+' câu hợp lệ.':'Chưa có câu hợp lệ. Mỗi dòng cần ít nhất: câu hỏi | đáp án đúng | một đáp án sai.';el.className='note'+(n?'':' err');return n}
function syncSetup(){document.querySelectorAll('.chips[data-k]').forEach(g=>{const k=g.dataset.k;[...g.children].forEach(b=>b.classList.toggle('on',k==='time'?(b.dataset.v==='c'?!!cfg.tc:!cfg.tc&&String(cfg.time)===b.dataset.v):String(cfg[k])===b.dataset.v))});
 $('customBox').hidden=cfg.src!=='custom';$('timeGrp').hidden=cfg.mode!=='time';$('goalGrp').hidden=cfg.mode!=='goal';if(cfg.src==='custom')checkCustom();$('tcBox').hidden=!cfg.tc;if(cfg.tc&&+$('inTime').value!==cfg.time/60)$('inTime').value=cfg.time/60;placeSign();$('roomBox').hidden=cfg.play!=='room';$('botRow').hidden=cfg.play==='room';roomUI()}
document.querySelectorAll('.chips[data-k]').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=g.dataset.k,v=b.dataset.v;if(k==='time'&&v==='c'){cfg.tc=1;cfg.time=Math.max(1,Math.min(60,Math.round(+$('inTime').value)||5))*60}else{cfg[k]=/^\d+$/.test(v)?+v:v;if(k==='time')cfg.tc=0}saveCfg();if(k==='play'&&v==='solo')roomLeave();roomPushCfg();syncSetup()}));
syncSetup();

$('inTime').addEventListener('input',()=>{const m=Math.round(+$('inTime').value);if(m>=1&&m<=60){cfg.time=m*60;saveCfg();roomPushCfg()}});
$('inTime').addEventListener('change',()=>{const m=Math.max(1,Math.min(60,Math.round(+$('inTime').value)||5));$('inTime').value=m;cfg.time=m*60;saveCfg();roomPushCfg()});
/* ---------- bảng hiệu nằm trong ô cửa sổ của ảnh nền ---------- */
function placeSign(){const el=$('sign');if(!el||$('setup').hidden)return;
 const vw=innerWidth,vh=innerHeight,s=Math.max(vw/BG.w,vh/BG.h),iw=BG.w*s,ih=BG.h*s,ox=(vw-iw)*BG.fx,oy=(vh-ih)*BG.fy;
 const fm=document.querySelector('#setup .form'),ft=fm&&vw>900?fm.getBoundingClientRect().top:vh;
 const left=Math.max(ox+iw*BG.L,10),right=Math.min(ox+iw*BG.R,vw-10),top=Math.max(oy+ih*BG.T,10),bot=Math.min(oy+ih*BG.B,ft-10),w=right-left,
  logo=el.querySelector('.logo'),cup=el.querySelector('.cup'),vt=$('signVer');
 if(vw<=900||w<200||bot-top<68){el.classList.remove('win');el.style.left=el.style.top='';logo.style.fontSize=cup.style.fontSize=vt.style.fontSize='';return}
 const fs=Math.max(16,Math.min(w/7.2,iw*.045,(bot-top)/2.6));
 logo.style.fontSize=fs+'px';cup.style.fontSize=fs*.55+'px';vt.style.fontSize=Math.max(11,fs*.27)+'px';
 el.classList.add('win');el.style.left=(left+right)/2+'px';el.style.top=top+'px'}
addEventListener('resize',placeSign);{const f=document.querySelector('#setup .form');if(f&&window.ResizeObserver)new ResizeObserver(placeSign).observe(f)}
/* ---------- âm thanh ---------- */
let ac=null,muted=!!store.get('mute',false);
const SFX={ok:[[660,.08],[880,.14]],no:[[200,.22]],serve:[[520,.05]],cash:[[784,.06],[1046,.12]],buy:[[440,.06],[660,.1]],warn:[[170,.25]],end:[[523,.12],[659,.12],[784,.12],[1046,.3]]};
function sfx(k){if(muted)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();let t=ac.currentTime;
 for(const[f,d]of SFX[k]||[]){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.02);t+=d*.85}}catch(e){}}
const muteUI=()=>{$('btnMute').textContent=muted?'🔇':'🔊'};muteUI();
$('btnMute').onclick=()=>{muted=!muted;store.set('mute',muted);muteUI()};

/* ---------- câu hỏi ---------- */
let deck=[];
function mathQ(){const op=ri(4);let a,b,ans,q;
 if(op===0){a=ri(90)+10;b=ri(90)+10;ans=a+b;q=a+' + '+b}
 else if(op===1){a=ri(80)+20;b=ri(a-5)+3;ans=a-b;q=a+' − '+b}
 else if(op===2){a=ri(11)+2;b=ri(11)+2;ans=a*b;q=a+' × '+b}
 else{b=ri(9)+2;ans=ri(11)+2;a=b*ans;q=a+' : '+b}
 const w=new Set();while(w.size<3){const d=ans+(ri(2)?1:-1)*(ri(op>=2?6:10)+1);if(d!==ans&&d>=0)w.add(d)}
 return{q:q+' = ?',a:String(ans),w:[...w].map(String)}}
function nextQ(){if(cfg.src==='math')return mathQ();if(!deck.length)deck=shuffle(parseCustom(cfg.src==='custom'?cfg.custom:cfg.src==='tin'?TIN:SAMPLE));return deck.pop()}

/* ---------- trạng thái ---------- */
let qTok=0,qCool=0;
let G=null,dirtyC=true,dirtyP=true,popI=-1,Q=null,qLock=false,shopTab='menu',lastShopCash=-1,lbT=0,hintT=0;
const val=i=>Math.round(ITEMS[i].base*MULT[G.items[i].lvl-1]);
const unl=()=>G.items.map((s,i)=>s.unlocked?i:-1).filter(i=>i>=0);
function newGame(){deck=[];
 G={hold:0,t:0,cash:0,earned:0,lv:0,cid:0,over:false,paused:false,
  items:ITEMS.map((it,i)=>({unlocked:it.cost===0,stock:it.cost===0?3:0,lvl:1})),
  cust:[],spawnT:.4,fx:{vip:0,rush:0,frozen:0,cut:0},stats:{right:0,wrong:0,served:0,lost:0},
  bots:shuffle(BOTN.slice()).slice(0,ROOM?0:cfg.bots).map(n=>({n,earned:0,off:0,skill:[.55,.85,1.15][cfg.dif]*rnd(.85,1.15)})),
  sabT:rnd(45,70),abilP:ABIL.map(a=>a.p)};
 $('btnFinish').hidden=!!ROOM&&!ROOM.host;$('btnFinish').textContent=ROOM?'Kết thúc ván cho cả phòng':'Đóng cửa sớm';$('pzMsg').textContent=ROOM?'Trận đấu vẫn tiếp tục trong lúc bạn xem menu.':'Khách và đối thủ đang đứng yên chờ bạn.';dirtyC=dirtyP=true;lbT=0;closeQ();$('shop').hidden=true;$('end').hidden=true;$('pz').hidden=true;
 $('hName').textContent=cfg.name.trim()||'Quán của tôi';$('hClockK').textContent=cfg.mode==='time'?'Còn lại':'Thời gian';
 $('goalLine').textContent=cfg.mode==='goal'?'Quán đầu tiên đạt '+money(cfg.goal)+' sẽ thắng.':'Hết '+cfg.time/60+' phút, quán có doanh thu cao nhất sẽ thắng.'}

function start(){if(cfg.src==='custom'&&!checkCustom()){$('inCustom').focus();return}
 cfg.name=$('inName').value;saveCfg();newGame();$('setup').hidden=true;$('game').hidden=false;document.body.classList.add('playing');window.scrollTo(0,0)}
function home(){if(ROOM&&G&&!G.over){if(ROOM.host)roomPush({e:Math.floor(G.earned),fin:ROOM.go});else roomPush({gi:null,e:null})}G=null;closeQ();['shop','pz','end'].forEach(i=>$(i).hidden=true);$('game').hidden=true;$('setup').hidden=false;document.body.classList.remove('playing');if(ROOM&&!ROOM.host&&!Object.keys(ROOM.peers).some(k=>ROOM.peers[k].host))roomLeave();syncSetup()}
$('btnStart').onclick=()=>cfg.play==='room'?startHost():start();

/* ---------- khách ---------- */
function spawn(){const u=unl(),maxN=Math.min(4,1+Math.floor((G.lv+u.length)/3)),n=1+ri(maxN);
 const o=Array.from({length:n},()=>({i:u[ri(u.length)],d:false})).sort((a,b)=>a.i-b.i);
 G.cust.push({id:++G.cid,face:FACES[ri(FACES.length)],o,p:PATS[G.lv],m:PATS[G.lv]});dirtyC=true}
function custEl(id){return $('seats').querySelector('[data-id="'+id+'"]')}
function floatAt(el,txt,bad){if(!el)return;const r=el.getBoundingClientRect(),f=document.createElement('div');f.className='float'+(bad?' bad':'');f.textContent=txt;f.style.left=(r.left+r.width/2)+'px';f.style.top=(r.top+r.height/3)+'px';document.body.appendChild(f);setTimeout(()=>f.remove(),1000)}
function serve(id){if(!G||G.over||G.paused||G.hold>0)return;if(G.fx.cut>0){sfx('warn');return}const c=G.cust.find(x=>x.id===id);if(!c)return;const el=custEl(id);let any=false;
 for(const e of c.o)if(!e.d&&G.items[e.i].stock>0){G.items[e.i].stock--;e.d=true;any=true}
 if(any){dirtyP=dirtyC=true}
 if(c.o.every(e=>e.d)){const pay=Math.round(c.o.reduce((s,e)=>s+val(e.i),0)*(G.fx.vip>0?2:1)*(1+LV[G.lv].tip));
  G.cash+=pay;G.earned+=pay;G.stats.served++;floatAt(el,'+'+money(pay));G.cust=G.cust.filter(x=>x!==c);sfx('cash')}
 else if(any)sfx('serve');
 else{if(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}sfx('warn');
  if(G.t-hintT>6){hintT=G.t;toast('Hết món khách cần. Trả lời câu hỏi để nhập thêm hàng.')}}}
$('seats').addEventListener('click',e=>{const b=e.target.closest('.cust');if(b)serve(+b.dataset.id)});

/* ---------- cập nhật ---------- */
function update(dt){if(G.hold>0){G.hold-=dt;if(G.hold<=0)toast('☕ Mở quán!','good');return}if(ROOM)roomTick(dt);G.t+=dt;for(const k in G.fx)G.fx[k]=Math.max(0,G.fx[k]-dt);
 for(const b of G.bots){if(b.off>0){b.off-=dt;continue}b.earned+=b.skill*(3+.06*G.t+.0009*G.t*G.t)*rnd(.6,1.4)*dt}
 if(G.bots.length&&cfg.dif>0&&(G.sabT-=dt)<=0){G.sabT=cfg.dif===2?rnd(35,55):rnd(55,85);sabotage()}
 const L=LV[G.lv];
 if(G.fx.frozen<=0){G.spawnT-=dt*(G.fx.rush>0?2:1);if(G.spawnT<=0){if(G.cust.length<L.seats){spawn();G.spawnT=L.spawn*rnd(.7,1.3)}else G.spawnT=.4}}
 for(const c of G.cust.slice()){c.p-=dt;if(c.p<=0){floatAt(custEl(c.id),'😤',true);G.cust=G.cust.filter(x=>x!==c);G.stats.lost++;dirtyC=true}}
 if(cfg.mode==='time'&&G.t>=cfg.time)finish();
 else if(cfg.mode==='goal'&&(G.earned>=cfg.goal||opp().some(o=>o.e>=cfg.goal)))finish()}
function sabotage(){const b=G.bots[ri(G.bots.length)];
 if(ri(2)){G.items.forEach(s=>{if(s.unlocked)s.stock=Math.floor(s.stock*.7)});dirtyP=dirtyC=true;toast('🙀 '+b.n+' làm đổ kho của bạn! Mất 30% hàng.','bad')}
 else{G.fx.frozen=8;toast('📣 '+b.n+' dụ khách sang quán họ. 8 giây tới không có khách mới.','bad')}sfx('warn')}

/* ---------- vẽ giao diện ---------- */
const tx=(id,t)=>{const e=$(id);t=String(t);if(e.textContent!==t)e.textContent=t};
const clock=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function renderSeats(){const L=LV[G.lv];let h='';
 for(let k=0;k<L.seats;k++){const c=G.cust[k];
  if(!c){h+='<div class="seat"><span class="cupi">☕</span>Thêm khách sau nhé!</div>';continue}
  const ready=c.o.some(e=>!e.d&&G.items[e.i].stock>0),worth=c.o.reduce((s,e)=>s+val(e.i),0);
  h+='<button class="cust'+(ready?' ready':'')+'" data-id="'+c.id+'" aria-label="Phục vụ khách"><span class="face">'+c.face+'</span><span class="bubble">'+
   c.o.map(e=>'<span class="oi'+(e.d?' done':G.items[e.i].stock>0?'':' out')+'" title="'+esc(ITEMS[e.i].n)+'"><img class="food-icon tiny" src="'+FOOD_ICONS[e.i]+'" alt="'+esc(ITEMS[e.i].n)+'"></span>').join('')+
   '</span><span class="worth">'+money(worth*(G.fx.vip>0?2:1)*(1+L.tip))+'</span><span class="pat"><i></i></span></button>'}
 $('seats').innerHTML=h}
function renderPlates(){let h='',shownLocked=false;
 G.items.forEach((s,i)=>{const it=ITEMS[i];
  if(s.unlocked)h+='<div class="plate'+(popI===-2?' pop':'')+'"><div class="dish"><img class="food-icon" src="'+FOOD_ICONS[i]+'" alt="'+esc(it.n)+'"><span class="cnt'+(s.stock?'':' zero')+'">'+s.stock+'</span></div><div class="pn">'+it.n+'</div><div class="pv">'+money(val(i))+' / phần</div></div>';
  else if(!shownLocked){shownLocked=true;h+='<button class="plate locked" data-shop="menu"><div class="dish"><img class="food-icon" src="'+FOOD_ICONS[i]+'" alt="'+esc(it.n)+'"></div><div class="pn">'+it.n+'</div><div class="pv">Mở khóa '+money(it.cost)+'</div></button>'}});
 popI=-1;$('plates').innerHTML=h}
$('plates').addEventListener('click',e=>{if(e.target.closest('[data-shop]'))openShop('menu')});
function renderLB(){const rows=[{n:$('hName').textContent,e:G.earned,me:1}].concat(opp()).sort((a,b)=>b.e-a.e);
 const top=cfg.mode==='goal'?cfg.goal:Math.max(1,rows[0].e);
 $('lb').innerHTML=rows.map((r,k)=>'<li class="'+(r.me?'me':'')+(r.off?' off':'')+'"><span class="rk">'+(k+1)+'</span><span class="nm">'+esc(r.n)+'</span><span class="mn">'+money(r.e)+'</span><span class="bar"><i style="width:'+Math.min(100,r.e/top*100).toFixed(1)+'%"></i></span></li>').join('')}
function renderFx(){const a=[];if(G.fx.vip>0)a.push(['good','💎 Khách sộp ×2 · '+Math.ceil(G.fx.vip)+'s']);if(G.fx.rush>0)a.push(['good','🔔 Giờ cao điểm · '+Math.ceil(G.fx.rush)+'s']);if(G.fx.cut>0)a.push(['bad','🔌 Bị cúp điện · '+Math.ceil(G.fx.cut)+'s']);if(G.fx.frozen>0)a.push(['bad','📣 Khách bị dụ đi · '+Math.ceil(G.fx.frozen)+'s']);
 const h=a.map(([c,t])=>'<span class="fx '+c+'">'+t+'</span>').join('');if($('fx').innerHTML!==h)$('fx').innerHTML=h}
function render(dt){
 tx('hCash',money(G.cash));tx('hEarn',money(G.earned));tx('hLv','Quán cấp '+(G.lv+1));{const nx=LV[G.lv+1];$('hLvBar').style.width=(nx?Math.min(100,G.cash/nx.cost*100):100)+'%';tx('hLvTxt',nx?Math.floor(G.cash)+' / '+nx.cost:'Tối đa')}
 tx('hClock',G.hold>0?'Sẵn sàng '+Math.ceil(G.hold):cfg.mode==='time'?clock(cfg.time-G.t):clock(G.t));
 if(dirtyP){renderPlates()}if(dirtyC||dirtyP){renderSeats();dirtyC=dirtyP=false}
 for(const c of G.cust){const el=custEl(c.id);if(!el)continue;const i=el.querySelector('.pat i'),f=c.p/c.m;i.style.width=(f*100).toFixed(1)+'%';i.style.background=f>.5?'var(--mint)':f>.25?'var(--yellow)':'var(--bad)'}
 renderFx();if((lbT-=dt)<=0){lbT=.4;renderLB()}
 if(!$('shop').hidden&&Math.floor(G.cash)!==lastShopCash)renderShop()}

/* ---------- câu hỏi nhập hàng ---------- */
function openQ(){if(!G||G.over||G.paused||G.hold>0||Q||performance.now()<qCool)return;$('shop').hidden=true;const re=!!G.retry;Q=G.retry||nextQ();if(!Q)return;Q.re=re;qTok++;{const nk=s=>String(s).trim().toLowerCase(),seen=new Set([nk(Q.a)]);Q.opts=shuffle([Q.a].concat(Q.w.filter(x=>{const k=nk(x);if(!k||seen.has(k))return false;seen.add(k);return true}).slice(0,3)))}qLock=false;
 $('qLab').textContent=re?'🔁 Làm lại câu vừa sai (lần '+((Q.tries||0)+1)+'/3)':'Câu hỏi nhập hàng';$('qText').textContent=Q.q;$('qFb').textContent='';$('qFb').className='fb';
 $('qOpts').innerHTML=Q.opts.map((o,k)=>'<button class="opt" data-k="'+k+'"><span class="key">'+(k+1)+'</span><span>'+esc(o)+'</span></button>').join('');
 $('qm').hidden=false}
function closeQ(){qTok++;Q=null;$('qm').hidden=true}
function answer(k){if(!Q||qLock||!G||k>=Q.opts.length)return;qLock=true;const ok=Q.opts[k]===Q.a,btns=[...$('qOpts').children];
 btns.forEach((b,j)=>{b.disabled=true;if(Q.opts[j]===Q.a)b.classList.add('right');else if(j===k)b.classList.add('wrong')});
 if(ok){const n=LV[G.lv].stock;G.items.forEach(s=>{if(s.unlocked)s.stock+=n});if(!Q.re)G.stats.right++;G.retry=null;popI=-2;dirtyP=true;
  $('qFb').textContent='Đúng! Mỗi món được thêm '+n+' phần.';$('qFb').className='fb ok';sfx('ok');{const tk=qTok;setTimeout(()=>{if(qTok===tk){closeQ();qCool=performance.now()+900}},500)}}
 else{if(!Q.re)G.stats.wrong++;const cur=Q,tk=qTok;cur.tries=(cur.tries||0)+1;
  if(cur.tries>=3){G.retry=null;$('qFb').textContent='Câu này khó quá! Đáp án đúng: '+cur.a+'. Mình bỏ qua câu này, bạn thử câu mới nhé.';$('qFb').className='fb no';sfx('no');setTimeout(()=>{if(qTok===tk){closeQ();qCool=performance.now()+900}},2600)}
  else{G.retry=cur;$('qFb').textContent='Chưa đúng. Đáp án đúng: '+cur.a+'. Làm lại câu này nhé!';$('qFb').className='fb no';sfx('no');setTimeout(()=>{if(qTok===tk){closeQ();openQ()}},2300)}}}
$('qOpts').addEventListener('click',e=>{const b=e.target.closest('.opt');if(b)answer(+b.dataset.k)});
$('btnRestock').onclick=()=>{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();openQ()};

/* ---------- cửa hàng ---------- */
function openShop(t){if(!G||G.over)return;if(t)shopTab=t;closeQ();$('shop').hidden=false;renderShop()}
function renderShop(){lastShopCash=Math.floor(G.cash);tx('sCash',money(G.cash));
 [...$('sTabs').children].forEach(b=>b.classList.toggle('on',b.dataset.t===shopTab));let h='';
 const row=(ic,t,d,btn)=>'<div class="it"><div class="ic">'+ic+'</div><div><div class="t">'+t+'</div><div class="d">'+d+'</div></div>'+btn+'</div>';
 const buy=(act,price,label)=>'<button class="buy" data-act="'+act+'"'+(G.cash<price?' disabled':'')+'>'+label+'</button>';
 if(shopTab==='menu'){const firstLocked=G.items.findIndex(s=>!s.unlocked);
  G.items.forEach((s,i)=>{const it=ITEMS[i];
   if(s.unlocked){const dots='●'.repeat(s.lvl)+'○'.repeat(MAXL-s.lvl);
    h+=row('<img class="food-icon shop-icon" src="'+FOOD_ICONS[i]+'" alt="'+esc(it.n)+'">',it.n+' <span class="lvdots">'+dots+'</span>',s.lvl<MAXL?'Giá bán '+money(val(i))+' → '+money(Math.round(it.base*MULT[s.lvl])):'Đã đạt cấp tối đa · '+money(val(i))+' / phần',
     s.lvl<MAXL?buy('up:'+i,upCost(i,s.lvl),'Nâng '+money(upCost(i,s.lvl))):'<button class="buy" disabled>Tối đa</button>')}
   else h+=row('<img class="food-icon shop-icon" src="'+FOOD_ICONS[i]+'" alt="'+esc(it.n)+'">',it.n,i===firstLocked?'Món mới · bán '+money(it.base)+' / phần. Khách sẽ bắt đầu gọi món này.':'Mở các món trước để mở món này.',i===firstLocked?buy('unlock:'+i,it.cost,'Mở '+money(it.cost)):'<button class="buy" disabled>🔒</button>')})}
 else if(shopTab==='cafe'){const c=LV[G.lv];
  h+=row('🏠','Quán cấp '+(G.lv+1)+' (hiện tại)',c.seats+' chỗ ngồi · mỗi câu đúng nhập '+c.stock+' phần/món · khách chờ '+PATS[G.lv]+' giây · tiền boa +'+Math.round(c.tip*100)+'%','<span></span>');
  if(G.lv<LV.length-1){const n=LV[G.lv+1];h+=row('⬆️','Lên cấp '+(G.lv+2),n.seats+' chỗ ngồi · nhập '+n.stock+' phần/món · khách đến nhanh hơn nhưng chỉ chờ '+PATS[G.lv+1]+' giây · tiền boa +'+Math.round(n.tip*100)+'%',buy('lv',n.cost,'Nâng '+money(n.cost)))}
  else h+=row('🏆','Đã đạt cấp tối đa','Quán của bạn đã to nhất phố.','<span></span>')}
 else{ABIL.forEach((a,k)=>{const p=G.abilP[k],no=a.bots&&!opp().length;h+=row(a.e,a.n,no?'Cần có quán đối thủ.':a.d,no?'<button class="buy" disabled>—</button>':buy('ab:'+k,p,money(p)))})}
 $('sList').innerHTML=h}
$('sTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){shopTab=b.dataset.t;renderShop()}});
$('sList').addEventListener('click',e=>{const b=e.target.closest('.buy');if(!b||b.disabled||!G)return;const[a,x]=b.dataset.act.split(':'),i=+x;let price=0;
 if(a==='up'){price=upCost(i,G.items[i].lvl);if(G.cash<price)return;G.items[i].lvl++;toast(ITEMS[i].e+' '+ITEMS[i].n+' giờ bán '+money(val(i))+' / phần.','good')}
 else if(a==='unlock'){price=ITEMS[i].cost;if(G.cash<price)return;G.items[i].unlocked=true;G.items[i].stock=LV[G.lv].stock;toast('Đã mở món '+ITEMS[i].e+' '+ITEMS[i].n+'!','good')}
 else if(a==='lv'){price=LV[G.lv+1].cost;if(G.cash<price)return;G.lv++;toast('Quán lên cấp '+(G.lv+1)+'!','good')}
 else if(a==='ab'){if(ABIL[i].bots&&opp().length>=1){askTarget(i);return}price=G.abilP[i];if(G.cash<price)return;useAbil(ABIL[i]);G.abilP[i]=Math.round(price*1.6/10)*10}
 G.cash-=price;dirtyP=dirtyC=true;sfx('buy');renderShop()});
function leader(){return opp().reduce((a,b)=>!a||b.e>a.e?b:a,null)}
function stealAmt(o,price){return Math.max(0,Math.min(Math.round(o.e),Math.max(Math.round(o.e*.15),Math.round(price*1.5))))}
function useAbil(a,t){
 if(a.id==='stock'){G.items.forEach(s=>{if(s.unlocked)s.stock+=5});popI=-2;toast('📦 Kho đầy ắp: mỗi món +5 phần.','good')}
 else if(a.id==='rush'){G.fx.rush+=25;toast('🔔 Giờ cao điểm bắt đầu!','good')}
 else if(a.id==='vip'){G.fx.vip+=20;toast('💎 Khách sộp đến: đơn trả gấp đôi trong 20 giây.','good')}
 else if(a.id==='cut'){const b=t||leader();if(b){if(b.uid)roomEv(b.uid,'cut',20);else b.bot.off=Math.max(b.bot.off,0)+20;toast('🔌 '+b.n+' bị cúp điện 20 giây.','good')}}
 else if(a.id==='steal'){const b=t||leader();if(b){const m=stealAmt(b,G.abilP[ABIL.indexOf(a)]);if(b.uid)roomEv(b.uid,'steal',m);else b.bot.earned-=m;G.cash+=m;G.earned+=m;toast('🕵️ Học lỏm từ '+b.n+': +'+money(m)+'.','good')}}}

/* v1.3: chọn quán đối thủ cho chiêu Cúp điện / Học lỏm */
let tgAb=-1,tgList=[];
function askTarget(i){tgAb=i;tgList=opp();const a=ABIL[i];
 $('tgTitle').textContent=a.e+' '+a.n+' — chọn quán';
 $('tgDesc').textContent=a.id==='steal'?'Lấy tiền từ quán bạn chọn (số bên phải là tiền bạn nhận được, giá chiêu '+money(G.abilP[i])+').':'Quán bạn chọn ngừng bán 20 giây.';
 const top=leader();
 $('tgList').innerHTML=tgList.map((o,k)=>'<button class="tgb" data-k="'+k+'"><span>'+esc(o.n)+(o===top||(top&&o.n===top.n&&o.uid===top.uid)?' 👑':'')+'</span><b>'+(a.id==='steal'?'+'+money(stealAmt(o,G.abilP[i])):money(Math.round(o.e)))+'</b></button>').join('');
 $('tg').hidden=false}
function closeTarget(){$('tg').hidden=true;tgAb=-1}
$('tgList').addEventListener('click',e=>{const b=e.target.closest('.tgb');if(!b||!G||tgAb<0)return;
 const i=tgAb,a=ABIL[i],old=tgList[+b.dataset.k],cur=opp().find(o=>old.uid?o.uid===old.uid:o.n===old.n);
 const price=G.abilP[i];
 if(!cur){toast('Quán đó đã rời trận.','bad');closeTarget();return}
 if(G.cash<price){toast('Chưa đủ tiền mặt.','bad');closeTarget();return}
 useAbil(a,cur);G.cash-=price;G.abilP[i]=Math.round(price*1.6/10)*10;dirtyP=dirtyC=true;sfx('buy');closeTarget();renderShop()});
$('tgX').onclick=closeTarget;
$('btnShop').onclick=()=>openShop();$('btnShopX').onclick=()=>{$('shop').hidden=true};

/* ---------- tạm dừng / kết thúc ---------- */
$('btnPause').onclick=()=>{if(!G||G.over)return;if(!ROOM)G.paused=true;$('pz').hidden=false};
$('btnResume').onclick=()=>{if(G){G.paused=false}$('pz').hidden=true};
$('btnFinish').onclick=()=>{$('pz').hidden=true;if(G){G.paused=false;finish()}};
$('btnHome').onclick=home;$('btnEndHome').onclick=home;$('btnAgain').onclick=()=>{ROOM?startHost():newGame()};
function finish(){if(!G||G.over)return;G.over=true;closeQ();$('shop').hidden=true;if(ROOM)roomPush(ROOM.host?{e:Math.floor(G.earned),fin:ROOM.go}:{e:Math.floor(G.earned)});renderEnd();sfx('end')}
function renderEnd(){if(!G)return;renderLB();
 const rows=[{n:$('hName').textContent,e:G.earned,me:1}].concat(opp()).sort((a,b)=>b.e-a.e),rank=rows.findIndex(r=>r.me)+1;
 $('endTitle').textContent=!opp().length?'Đóng cửa! Doanh thu '+money(G.earned):rank===1?'Quán bạn đứng đầu phố!':'Quán bạn xếp hạng '+rank+'/'+rows.length;
 $('endList').innerHTML=rows.map((r,k)=>'<li class="'+(r.me?'me':'')+'"><span class="r">'+(k+1)+'</span><span>'+esc(r.n)+'</span><span class="m">'+money(r.e)+'</span></li>').join('');
 const tot=G.stats.right+G.stats.wrong;
 $('endStats').innerHTML=[[G.stats.right+'/'+tot,'Câu trả lời đúng'],[tot?Math.round(G.stats.right/tot*100)+'%':'—','Tỉ lệ đúng'],[G.stats.served,'Khách đã phục vụ'],[G.stats.lost,'Khách bỏ về']].map(([b,s],k)=>'<div><i>'+['☕','⭐','👥','❤️'][k]+'</i><b>'+b+'</b><span>'+s+'</span></div>').join('');
 $('end').hidden=false;$('btnAgain').hidden=!!ROOM&&!ROOM.host}

/* ---------- phòng nhiều người (Firebase Realtime Database) ---------- */
const FB={uid:null,off:0,p:null,db:null},CODEC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',MAXP=6;
function fbInit(){if(FB.p)return FB.p;
 FB.p=(async()=>{if(!window.firebase)throw new Error('config');if(!firebase.apps.length)firebase.initializeApp(FBC);FB.db=firebase.database();const au=firebase.auth();
  try{await au.setPersistence(firebase.auth.Auth.Persistence.SESSION)}catch(e){}
  let u=au.currentUser;if(!u)u=await new Promise(r=>{const off=au.onAuthStateChanged(x=>{off();r(x)})});if(!u)u=(await au.signInAnonymously()).user;
  FB.uid=u.uid;FB.db.ref('.info/serverTimeOffset').on('value',s=>{FB.off=s.val()||0})})();
 FB.p.catch(()=>{FB.p=null});return FB.p}
function fbErr(e){const c=(e&&(e.code||e.message))||'';
 if(c==='config')return 'Không tải được Firebase. Hãy kiểm tra mạng.';
 if(/operation-not-allowed|admin-restricted/.test(c))return 'Firebase chưa bật đăng nhập Ẩn danh.';
 if(/PERMISSION_DENIED|permission/i.test(c))return 'Firebase từ chối quyền ghi. Hãy kiểm tra Rules của nhánh live.';
 return 'Không kết nối được phòng. Hãy kiểm tra mạng rồi thử lại.'}
const myName=()=>($('inName').value.trim()||'Quán của tôi').slice(0,20),nowS=()=>Date.now()+FB.off;
function roomErr(t){const e=$('rErr');e.textContent=t||'';e.hidden=!t}
function roomPush(o){const R=ROOM;if(!R)return;const flat={};
 for(const k in o){if(k.indexOf('/')<0){if(o[k]==null)delete R.mine[k];else R.mine[k]=o[k]}}
 R.me.update(o).catch(()=>{})}
const roomCfg=()=>({src:cfg.src,custom:cfg.src==='custom'?cfg.custom:'',mode:cfg.mode,time:cfg.time,tc:cfg.tc||0,goal:cfg.goal});
function roomPushCfg(){if(ROOM&&ROOM.host)roomPush({cfg:roomCfg()})}
async function roomOpen(code,host,go0){
 const ref=FB.db.ref('live/cafe-'+code),me=ref.child(FB.uid),conn=FB.db.ref('.info/connected');
 const R=ROOM={code,host,ref,me,conn,peers:{},go:go0||0,seen:{},pt:0,evN:0,mine:host?{nm:myName(),host:1,cfg:roomCfg()}:{nm:myName()}};
 R.ch=conn.on('value',s=>{if(s.val()===true&&ROOM===R){me.onDisconnect().remove();me.update(R.mine).catch(()=>{})}});
 me.onDisconnect().remove();await me.set(R.mine);
 R.vh=ref.on('value',s=>{R.peers=s.val()||{};roomPeers()})}
function roomLeave(){const R=ROOM;if(!R)return;ROOM=null;
 try{R.ref.off('value',R.vh);R.conn.off('value',R.ch);R.me.onDisconnect().cancel();R.me.remove()}catch(e){}}
async function roomCreate(){roomErr('');$('btnMk').disabled=true;
 try{await fbInit();
  for(let i=0;i<4&&!ROOM;i++){let c='';for(let k=0;k<5;k++)c+=CODEC[ri(CODEC.length)];
   const s=await FB.db.ref('live/cafe-'+c).once('value');if(!s.val())await roomOpen(c,true)}
  if(!ROOM)roomErr('Không tạo được phòng, hãy thử lại.')}
 catch(e){roomLeave();roomErr(fbErr(e))}
 $('btnMk').disabled=false;roomUI()}
async function roomJoin(){roomErr('');const c=$('inCode').value.toUpperCase().replace(/[^A-Z0-9]/g,'');
 if(c.length<4){roomErr('Nhập mã phòng gồm 5 ký tự.');return}
 $('btnJoin').disabled=true;
 try{await fbInit();const v=(await FB.db.ref('live/cafe-'+c).once('value')).val()||{},ks=Object.keys(v),h=ks.find(k=>v[k].host);
  if(!h)roomErr('Không tìm thấy phòng '+c+'. Hãy chắc chắn bạn bè đã tạo phòng và vẫn mở trang.');
  else if(ks.length>=MAXP)roomErr('Phòng đã đủ '+MAXP+' người.');
  else{const H=v[h],len=H.cfg&&H.cfg.mode==='goal'?1800:((H.cfg&&H.cfg.time)||300);
   if(H.go&&nowS()<H.go+(len+10)*1000)roomErr('Phòng đang chơi, hãy chờ ván sau.');else await roomOpen(c,false,H.go||0)}}
 catch(e){roomLeave();roomErr(fbErr(e))}
 $('btnJoin').disabled=false;roomUI()}
function opp(){
 if(ROOM){const P=ROOM.peers;return Object.keys(P).filter(u=>u!==FB.uid&&P[u].gi&&P[u].gi===ROOM.go).map(u=>({uid:u,n:P[u].nm||'Quán bạn',e:P[u].e||0}))}
 return G?G.bots.map(b=>({n:b.n,e:b.earned,off:b.off>0,bot:b})):[]}
function roomPeers(){const R=ROOM;if(!R)return;const P=R.peers,h=Object.keys(P).find(k=>P[k].host),H=h&&P[h];
 if(!H&&!R.host){if(G&&!G.over){toast('Chủ phòng đã rời phòng, ván kết thúc.','bad');finish()}else if(!G){toast('Chủ phòng đã rời phòng.','bad');roomLeave();roomUI()}return}
 if(!R.host&&H){
  if((!G||G.over)&&H.cfg){const c=Object.assign({},H.cfg);if(!c.custom)delete c.custom;Object.assign(cfg,c);if(c.custom&&$('inCustom').value!==c.custom)$('inCustom').value=c.custom;syncSetup()}
  if(H.go&&H.go!==R.go&&(!G||G.over)){startRoomGame(H.go);return}
  if(H.fin&&H.fin===R.go&&G&&!G.over){toast('Chủ phòng đã kết thúc ván.','bad');finish()}}
 roomUI();
 if(G&&R.go){
  if(!G.over)for(const u in P){if(u===FB.uid||!P[u].xe)continue;for(const k in P[u].xe){const e=P[u].xe[k],id=u+k+e.ts;if(R.seen[id])continue;R.seen[id]=1;if(e.to===FB.uid&&e.g===R.go)roomApply(e)}}
  if(G.over)renderEnd()}}
function roomEv(to,ty,a){const R=ROOM;if(!R)return;R.evN++;const o={};o['xe/'+R.evN]={to,ty,a,g:R.go,n:myName(),ts:Date.now()};o['xe/'+(R.evN-6)]=null;roomPush(o)}
function roomApply(e){
 if(e.ty==='cut'){G.fx.cut+=e.a;toast('🔌 '+e.n+' cúp điện quán bạn '+e.a+' giây!','bad');sfx('warn')}
 else if(e.ty==='steal'){const m=Math.min(e.a,G.earned);G.earned-=m;G.cash=Math.max(0,G.cash-m);dirtyC=true;toast('🕵️ '+e.n+' học lỏm công thức, bạn mất '+money(m)+'!','bad');sfx('warn')}}
function roomTick(dt){const R=ROOM;R.pt-=dt;if(R.pt<=0){R.pt=1;roomPush({e:Math.floor(G.earned)})}}
function startRoomGame(go){const R=ROOM;R.go=go;R.pt=0;cfg.name=$('inName').value;newGame();G.hold=Math.max(0,(go-nowS())/1000);
 roomPush({gi:go,e:0,nm:myName()});$('setup').hidden=true;$('game').hidden=false;document.body.classList.add('playing');window.scrollTo(0,0)}
function startHost(){const R=ROOM;if(!R||!R.host)return;
 if(Object.keys(R.peers).length<2){toast('Cần ít nhất 2 người trong phòng để bắt đầu.');return}
 if(cfg.src==='custom'&&!checkCustom()){$('inCustom').focus();return}
 const go=Math.round(nowS()+3500);roomPush({cfg:roomCfg(),go,fin:null});startRoomGame(go)}
function roomUI(){const R=ROOM,rm=cfg.play==='room';
 $('roomIdle').classList.toggle('dim',!!R);['btnMk','btnJoin','inCode'].forEach(i=>$(i).disabled=!!R);
 const ic=$('inCode');if(R){ic.value=R.code;ic.dataset.auto='1'}else if(ic.dataset.auto){ic.value='';delete ic.dataset.auto}
 $('roomIn').hidden=!R;
 $('btnStart').innerHTML='<span>▶</span> '+(rm?'Bắt đầu cho cả phòng':'Mở quán');$('btnStart').hidden=rm&&!(R&&R.host);
 document.querySelectorAll('.chips[data-k]:not([data-k=play]),#customBox,#tcBox').forEach(x=>x.classList.toggle('lockcfg',!!(R&&!R.host)));
 if(!R)return;
 const P=R.peers,ks=Object.keys(P).sort((a,b)=>(P[b].host?1:0)-(P[a].host?1:0));
 $('rCode').textContent=R.code;
 $('rList').innerHTML=ks.map(k=>'<li>'+(P[k].host?'👑 ':'☕ ')+esc(P[k].nm||'Quán bạn')+(k===FB.uid?' (bạn)':'')+'</li>').join('');
 $('rNote').textContent=R.host?'Gửi mã cho bạn bè. Chọn bộ câu hỏi và luật chơi ở trên rồi bấm Bắt đầu.':'Đang chờ chủ phòng bắt đầu…'}
$('btnMk').onclick=roomCreate;$('btnJoin').onclick=roomJoin;
$('inCode').addEventListener('keydown',e=>{if(e.key==='Enter')roomJoin()});
$('btnLeave').onclick=()=>{roomLeave();roomErr('');roomUI()};
$('btnCopy').onclick=()=>{if(ROOM&&navigator.clipboard)navigator.clipboard.writeText(ROOM.code).then(()=>toast('Đã sao chép mã '+ROOM.code,'good'),()=>{})};

/* ---------- thông báo ---------- */
function toast(t,kind){const el=document.createElement('div');el.className='toast'+(kind?' '+kind:'');el.textContent=t;const box=$('toasts');box.appendChild(el);while(box.children.length>3)box.firstChild.remove();setTimeout(()=>el.remove(),3200)}

/* ---------- bàn phím ---------- */
addEventListener('keydown',e=>{if(!G||$('game').hidden)return;const tag=(e.target.tagName||'').toLowerCase();if(tag==='input'||tag==='textarea')return;
 if(e.code==='Space'){e.preventDefault();if(e.repeat)return;if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();if(!G.over&&!G.paused&&$('shop').hidden)openQ();return}
 if(Q&&/^[1-4]$/.test(e.key)){answer(+e.key-1);return}
 if(e.key==='Escape'){if(!$('shop').hidden)$('shop').hidden=true;else if(!G.over&&!Q){if(ROOM)$('pz').hidden=!$('pz').hidden;else{G.paused=!G.paused;$('pz').hidden=!G.paused}}return}
 if((e.key==='s'||e.key==='S')&&!Q&&!G.over&&!G.paused){if($('shop').hidden)openShop();else $('shop').hidden=true}});

/* ---------- vòng lặp ---------- */
let last=performance.now();
function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;requestAnimationFrame(frame);
 if(!G||$('game').hidden)return;if(!G.over&&!G.paused)update(dt);if(G)render(dt)}
requestAnimationFrame(frame);
})();

