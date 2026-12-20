// ===== 메뉴, 입력, 게임 루프, 온라인(PeerJS) =====
const VERSION='1.7.3';
const $=id=>document.getElementById(id);
const cv=$('c'),ctx=cv.getContext('2d');
let mode='menu'; // menu | local | cpu | host | client
let G=null,view=null,meId=0,running=false;

// ---------- 입력 (input.js) ----------
const edge={};
function readInput(tag,m){const p=m&~(edge[tag]||0);edge[tag]=m;return {held:m,pressed:p}}
const myMask=()=>maskFor('p1',mode==='local')|touchMask();
// 조준(도): PC는 마우스 포인터 쪽, 모바일은 조이스틱 방향. 없으면 null(바라보는 방향)
const mouseAim={x:0,y:0,seen:false};
addEventListener('mousemove',e=>{if(e.target===cv){mouseAim.x=e.clientX;mouseAim.y=e.clientY;mouseAim.seen=true}});
function myAim(){
 if(isTouch){const j=touch.joy;if(!j)return null;const dx=j.x-j.ox,dy=j.y-j.oy;if(Math.hypot(dx,dy)<20)return null;return Math.round(Math.atan2(dy,dx)*180/Math.PI)}
 return null; // PC는 방향키로 조준 (sim에서 처리)
 if(!mouseAim.seen)return null;
 const F=mode==='client'?(view&&view.f.find(f=>f.id===meId)):(G&&G.fighters.find(f=>f.id===meId));if(!F)return null;
 const r=cv.getBoundingClientRect(),wx=(mouseAim.x-r.left)*W/r.width+(CAM.cx||0),wy=(mouseAim.y-r.top)*H/r.height+(CAM.cy||0);
 return Math.round(Math.atan2(wy-(F.y-33),wx-F.x)*180/Math.PI);
}
// ---------- 컴퓨터(연습 상대) ----------
const cpuMem={};
function cpuInput(F){
 const me=cpuMem[F.id]||(cpuMem[F.id]={t:0,held:0,cool:30,prev:0});me.t++;
 let m=0,p=0;
 const foes=G.fighters.filter(o=>o!==F&&o.st!=='dead'&&!o.gone);
 const T=foes.sort((a,b)=>Math.abs(a.x-F.x)-Math.abs(b.x-F.x))[0];
  if(F.bag&&F.st!=='hit'&&F.st!=='move'&&me.t%15===0){ // 컴퓨터도 아이템칸 사용
  if(F.bag==='heal'&&F.dmg>45)p|=IN.IT;
  if(F.bag==='counter'&&T&&Math.abs(T.x-F.x)<50&&T.st==='move'&&Math.random()<0.5)p|=IN.IT}
 const m0=STAGE.main;
 if(!overSolid(F.x)&&!(F.gr)){ // 복귀
  m|=F.x<(m0.x0+m0.x1)/2?IN.R:IN.L;
  if(F.vy>0&&me.t%12===0)p|=IN.J;
  if(F.vy>1&&F.y>m0.y-10&&CHARS[F.ch].moves[4].up&&F.ch!=='harin')p|=IN.A4;
 }else if(T&&F.st!=='hit'){
  const dx=T.x-F.x,dy=T.y-F.y;
  if(Math.abs(dx)>34)m|=dx>0?IN.R:IN.L;
  else if(me.t%20===0)m|=dx>0?IN.R:IN.L;
  if(dy<-40&&F.gr&&me.t%30===0)p|=IN.J;
  if(dy>20&&F.gr&&me.t%40===0)m|=IN.D;
  if(--me.cool<=0&&Math.abs(dx)<46&&Math.abs(dy)<40){
   if(F.gauge>=100)p|=IN.SP;else p|=[IN.A1,IN.A2,IN.A3,IN.A4][Math.random()*4|0];
   me.cool=25+Math.random()*40;
   if(Math.sign(dx)!==F.face)m|=dx>0?IN.R:IN.L;
  }
 }
 if(F.gr&&(((m&IN.L)&&F.x<m0.x0+16)||((m&IN.R)&&F.x>m0.x1-16)))m&=~(IN.L|IN.R);
 return {held:m|p,pressed:p};
}

// ---------- 화면 크기 ----------
function fit(){const s=Math.min(innerWidth/W,innerHeight/H);cv.style.width=Math.floor(W*s)+'px';cv.style.height=Math.floor(H*s)+'px'}
addEventListener('resize',fit);fit();

// ---------- 화면 전환 ----------
function show(id){for(const s of document.querySelectorAll('.screen'))s.classList.toggle('on',s.id===id);bgmUpdate(id==='game'?'battle':'lobby')} // 게임 화면은 전투 음악, 나머지는 로비 음악
function toast(t,ms){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('on'),ms||2500)}
const myName=()=>($('name').value.trim()||'플레이어').slice(0,10);
$('name').value=localStorage.getItem('pxName')||'';
$('name').addEventListener('change',()=>localStorage.setItem('pxName',$('name').value));

// ---------- 기술 설명 창 (카드 더블클릭 또는 📖 버튼) ----------
function showMoveInfo(ch){
 const C=CHARS[ch],I=MOVE_INFO[ch]||{},box=$('mvInfo');sfx('ui');
 box.querySelector('.hd').innerHTML='<span style="color:'+C.col.main+'">'+C.name+'</span><small>'+C.from+' · 기술 설명</small>';
 box.querySelector('ul').innerHTML=[1,2,3,4,'sp','sp2'].map((k,i)=>'<li'+(k==='sp'||k==='sp2'?' class="sp"':'')+'><b><kbd>'+['공격','↓+공격','→+공격','↑+공격','필살','초필살'][i]+'</kbd>'+C.moves[k].name+'</b>'+(I[k]||'')+'</li>').join('');
 box.classList.add('on');
}
$('mvInfoX').onclick=()=>$('mvInfo').classList.remove('on');
$('mvInfo').onclick=e=>{if(e.target.id==='mvInfo')$('mvInfo').classList.remove('on')};
addEventListener('keydown',e=>{if(e.code==='Escape')$('mvInfo').classList.remove('on')});
// ---------- 캐릭터 카드 (미리보기 애니메이션) ----------
const previews=[];
// 모든 버튼 클릭 효과음 (준비/시작 버튼은 따로 준비 소리)
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&!b.disabled&&!b.dataset.nosnd&&!b.classList.contains('kslot'))sfx('ui')},true);
// 랜덤 픽: 게임 시작할 때 캐릭터가 정해짐
const rndCh=()=>CHAR_IDS[Math.random()*CHAR_IDS.length|0];
const realCh=ch=>CHARS[ch]?ch:rndCh();
const chName=ch=>CHARS[ch]?CHARS[ch].name:'🎲 랜덤';
function makeRandomCard(onPick){
 const d=document.createElement('div');d.className='card rnd';d.dataset.ch='random';
 d.innerHTML='<div class="pv"><div class="q">?</div></div><div class="nm" style="color:#ffd23c">랜덤 <small>누가 나올까?</small></div><div class="ds">게임이 시작될 때 '+CHAR_IDS.length+'명 중 한 명이 무작위로 골라져요.</div>';
 d.onclick=()=>{sfx('ui');onPick('random')};
 return d;
}
function makeCard(ch,onPick){
 const C=CHARS[ch],d=document.createElement('div');d.className='card';d.dataset.ch=ch;
 const pc=document.createElement('canvas');pc.width=168;pc.height=136;
 const bars=['hp','atk','def','spd'].map((k,i)=>'<div class="bar"><span>'+['체력','공격','방어','속도'][i]+'</span><i>'+'<b></b>'.repeat(C.bars[k])+'<u></u>'.repeat(STAT_MAX-C.bars[k])+'</i></div>').join('');
 const mv=[1,2,3,4].map(i=>'<li><kbd>'+['공격','↓+공격','→+공격','↑+공격'][i-1]+'</kbd>'+C.moves[i].name+'</li>').join('')+'<li class="sp"><kbd>필살</kbd>'+C.moves.sp.name+'</li><li class="sp"><kbd>초필살</kbd>'+C.moves.sp2.name+'</li>';
 d.innerHTML='<div class="pv"></div><div class="nm" style="color:'+C.col.main+'">'+C.name+' <small>'+C.from+'</small></div><div class="mvn"></div><div class="ds">'+C.desc+'</div>'+bars+'<div class="tot">스탯 총합 '+STAT_TOTAL+'</div><ul>'+mv+'</ul>';
 d.querySelector('.pv').appendChild(pc);
 d.onclick=()=>{sfx('ui');onPick(ch)};
 d.ondblclick=e=>{e.preventDefault();showMoveInfo(ch)};
 const ib=document.createElement('button');ib.className='gray info';ib.textContent='📖 기술 설명';ib.onclick=e=>{e.stopPropagation();showMoveInfo(ch)};d.querySelector('.pv').appendChild(ib);
 previews.push({cv:pc,ch,t:Math.random()*60|0,label:d.querySelector('.mvn')});
 return d;
}
const PV_SEQ=['idle',1,'idle',2,'idle',3,'idle',4,'idle','sp','idle','sp2'];
function tickPreviews(){
 for(let i=previews.length-1;i>=0;i--)if(!previews[i].cv.isConnected)previews.splice(i,1);
 for(const p of previews){
  if(!p.cv.isConnected)continue;
  const g=p.cv.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,168,136);
  p.t++;
  if(p.si===undefined){p.si=0;p.f=0}
  const cur=PV_SEQ[p.si],C=CHARS[p.ch];
  const len=cur==='idle'?50:C.moves[cur].len;
  p.f++;if(p.f>len){p.f=0;p.si=(p.si+1)%PV_SEQ.length}
  const F={ch:p.ch,x:34,y:72,face:1,st:cur==='idle'?'idle':'move',mv:cur==='idle'?null:cur,mf:p.f,an:p.t,gr:true,vx:0,vy:0};
  g.save();g.scale(1,1);
  // 2배 확대해서 그림
  const off=tickPreviews.off||(tickPreviews.off=document.createElement('canvas'));off.width=84;off.height=68;
  const og=off.getContext('2d');og.clearRect(0,0,84,68);F.x=30;F.y=64;
  drawFighter(og,F,{});
  g.drawImage(off,0,0,168,136);g.restore();
  p.label.textContent=cur==='idle'?'':(cur==='sp'?'★ ':cur==='sp2'?'★★ ':cur+'. ')+C.moves[cur].name;
 }
}

// ---------- 맵 고르기 (-1 = 랜덤) ----------
let stageSel=+(localStorage.getItem('pxStage')||-1);if(!(stageSel>=-1&&stageSel<STAGES.length))stageSel=-1;
// 3명 이상이면 3~4인용 큰 맵(big)만, 2명 이하면 작은 맵만 고를 수 있음
function stageCount(){return (mode==='host'||mode==='client')&&NET.players?NET.players.length:2}
function stageOk(i,n){const big=!!STAGES[i].big;return (n||stageCount())>=3?big:!big}
function pickStage(n){n=n||stageCount();if(stageSel>=0&&stageOk(stageSel,n))return stageSel;const ok=STAGES.map((_,i)=>i).filter(i=>stageOk(i,n));return ok[Math.random()*ok.length|0]}
let itemsOn=localStorage.getItem('pxItems')!=='0'; // 아이템 소환 (기본 켜짐)
function drawStageRows(){
 for(const el of document.querySelectorAll('.stageRow')){
  const can=!(el.dataset.online&&mode==='client');
  const n=stageCount();
  el.innerHTML='<span>맵'+(n>=3?' (3~4인용)':'')+'</span>'+[-1,...STAGES.map((_,i)=>i).filter(i=>stageOk(i,n))].map(i=>'<button class="stg'+(i===stageSel||(i<0&&stageSel>=0&&!stageOk(stageSel,n))?' on':'')+'" data-i="'+i+'"'+(can?'':' disabled')+'>'+(i<0?'🎲 랜덤':STAGES[i].name)+'</button>').join('')+'<button class="stg itm'+(itemsOn?' on':'')+'"'+(can?'':' disabled')+'>🎁 아이템 '+(itemsOn?'켜짐':'꺼짐')+'</button>'+(can?'':'<small>방장이 골라요</small>');
  for(const b of el.querySelectorAll('button'))b.onclick=()=>{if(b.classList.contains('itm')){itemsOn=!itemsOn;localStorage.setItem('pxItems',itemsOn?'1':'0');sfx('ui');drawStageRows();if(mode==='host'&&el.dataset.online)NET.broadcastLobby();return}stageSel=+b.dataset.i;localStorage.setItem('pxStage',stageSel);sfx('ui');drawStageRows();if(mode==='host'&&el.dataset.online)NET.broadcastLobby()};
 }
}

// ---------- 로컬 대전 ----------
let pick={1:null,2:null},localKind='local';
function openLocal(kind){
 localKind=kind;pick={1:null,2:null};
 for(const s of [1,2]){
  const box=$('sel'+s);box.innerHTML='';
  if(kind==='cpu'&&s===2){$('selT2').textContent='컴퓨터 (상대)'}else $('selT2').textContent='2P (방향키 · 숫자패드0 점프 · 1 공격 · 2 필살)';
  const onP=c=>{pick[s]=c;for(const e of box.children)e.classList.toggle('picked',e.dataset.ch===c);$('localGo').disabled=!(pick[1]&&pick[2])};box.appendChild(makeRandomCard(onP));
  for(const ch of CHAR_IDS)box.appendChild(makeCard(ch,c=>{pick[s]=c;for(const e of box.children)e.classList.toggle('picked',e.dataset.ch===c);$('localGo').disabled=!(pick[1]&&pick[2])}));
 }
 $('localGo').disabled=true;drawStageRows();show('local');
}
$('bLocal').onclick=()=>openLocal('local');
$('bCpu').onclick=()=>openLocal('cpu');
$('localBack').onclick=()=>show('menu');
$('localGo').onclick=()=>{
 sfx('ready'); // 컴퓨터/로컬 대전도 시작 버튼에서 준비 소리
 mode=localKind==='cpu'?'cpu':'local';
 const ps=[{id:0,name:myName(),ch:realCh(pick[1]),slot:0},{id:1,name:mode==='cpu'?'컴퓨터':'2P',ch:realCh(pick[2]),slot:1}];
 startGame(ps,0,pickStage());
};

// ---------- 게임 시작/루프 ----------
function goFull(){
 if(!isTouch)return;
 try{const el=document.documentElement;if(!document.fullscreenElement&&el.requestFullscreen)el.requestFullscreen().then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(_){}}).catch(()=>{})}catch(_){}
}
function startGame(players,me,stage){
 G=newGame(players,stage,{items:itemsOn});meId=me;fxReset();{const p=players.find(q=>q.id===me);if(p)setSkillLabels(p.ch)}running=true;show('game');ac();goFull();
 for(const k in edge)delete edge[k];
}
let acc=0,last=performance.now(),netTick=0;
// 시뮬레이션은 rAF와 워커 타이머 둘 다에서 돌린다 (방장 탭이 뒤로 가도 멈추지 않게)
function simTick(){
 const now=performance.now(),dt=Math.min(250,now-last);last=now;
 if(!running)return;
 acc+=dt;
 let n=0;
 while(acc>=1000/60&&n<15){
  acc-=1000/60;n++;
  if(mode==='local'||mode==='cpu'||mode==='host'){
   const inputs={};
   if(mode==='host'){
    inputs[0]=readInput('me',myMask());inputs[0].aim=myAim();
    for(const id in NET.inp){const I=NET.inp[id];inputs[id]={held:I.held,pressed:I.pend|(I.held&~I.prevHeld),aim:I.aim};I.prevHeld=I.held;I.pend=0}
   }else{
    inputs[0]=readInput('p1',myMask());inputs[0].aim=myAim();
    inputs[1]=mode==='cpu'?cpuInput(G.fighters[1]):readInput('p2',maskFor('p2'));
   }
   tappedCodes.clear();
   G.events=[];
   step(G,inputs);NET.tkc=(NET.tkc||0)+1; // 방장 시계(멈춤 프레임 포함 매 틱 +1): 참가자가 일정한 속도로 재생하는 기준
   const v=viewOf(G);
   for(const ev of G.events)onEvent(ev,v);
   updateFX(v);
   if(mode==='host'){NET.stEv.push(...G.events);NET.stDirty=true}
   if(G.phase==='over'){if(mode==='host'){NET.stDirty=false;NET.sendState(snapshot(G))}gameOver();break}
  }else if(mode==='client'){
   const I=readInput('me',myMask());tappedCodes.clear();
   netTick++;
   const am=myAim();
   const nowMs=performance.now(),silent=NET.lastRx&&nowMs-NET.lastRx>1500;
   if(silent&&nowMs-(NET.lastRs||0)>1000){NET.lastRs=nowMs;NET.toHost({t:'rs'})} // 1.5초 넘게 상태가 안 오면 방장에게 '일반 통로로 다시 보내 줘' 요청
   if(fastOk(NET.host)&&!silent){ // 빠른 통로: 매 프레임 현재 입력 + 최근 누름 기록(빠져도 다음에 다시 감)
    NET.seq=(NET.seq||0)+1;NET.pq=(NET.pq||[]).filter(e=>NET.seq-e[0]<20);if(I.pressed)NET.pq.push([NET.seq,I.pressed]);
    try{NET.host.fast.send(JSON.stringify({t:'in',s:NET.seq,m:I.held,ps:NET.pq,a:am}))}catch(_){}
   }else if(I.pressed||I.held!==NET.lastSent||am!==NET.lastAim||netTick%15===0){NET.toHost({t:'in',m:I.held,p:I.pressed,a:am});NET.lastSent=I.held;NET.lastAim=am}
   try{clientPull();if(view)updateFX(view)}catch(e){netErr(e)}
  }
 }
 if(acc>1000)acc=0;
 if(mode==='host'&&NET.stDirty&&G){NET.stDirty=false;NET.sendState(snapshot(G))} // 화면 한 번에 상태는 한 번만 보냄
}
// 방장 창이 최소화/다른 탭이면 화면 갱신(requestAnimationFrame)이 멈춰서 모두 멈추던 문제: 워커 타이머로 게임은 계속 진행
try{const tw=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'],{type:'text/javascript'})));tw.onmessage=()=>{if(document.hidden&&running&&mode==='host')simTick()}}catch(_){}
function frame(){
 requestAnimationFrame(frame);
 tickPreviews();
 simTick();
 if(!running)return;
 if(mode==='client'){if(view)try{render(ctx,view,meId)}catch(e){netErr(e)}
  if(NET.err&&performance.now()-NET.errT<8000){ctx.save();ctx.font='10px monospace';ctx.textAlign='left';ctx.fillStyle='rgba(0,0,0,0.7)';ctx.fillRect(4,H-18,W-8,14);ctx.fillStyle='#ff8080';ctx.fillText('오류(캡처해서 알려주세요): '+NET.err,8,H-8);ctx.restore()}
  if(view&&NET.lastRx&&performance.now()-NET.lastRx>700){ctx.save();ctx.font='14px Galmuri9, monospace';ctx.textAlign='center';ctx.fillStyle='rgba(0,0,0,0.6)';ctx.fillRect(W/2-90,60,180,24);ctx.fillStyle='#ffe066';ctx.fillText('방장과 연결 지연 중...',W/2,77);ctx.restore()}}
 else if(G)render(ctx,viewOf(G),meId);
}
requestAnimationFrame(frame);
try{
 const wk=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'],{type:'text/javascript'})));
 wk.onmessage=()=>{if(document.hidden)simTick()};
}catch(_){setInterval(()=>{if(document.hidden)simTick()},16)}

function gameOver(){
 running=false;
 const v=G?viewOf(G):view;
 NET.votes={};
 showResult(v);
 if(mode==='host')NET.send({t:'over'});
}
function showResult(v){
 const ws=v.f.slice().sort((a,b)=>(v.rw[b.id]||0)-(v.rw[a.id]||0));
 const w=v.f.find(f=>f.id===v.w)||ws[0];
 $('resT').textContent=(w?w.name:'?')+' 승리!';
 $('resL').innerHTML=ws.map(f=>'<li><b style="color:'+SLOT_COL[f.slot]+'">'+(f.slot+1)+'P</b> '+f.name+' ('+CHARS[f.ch].name+') : 라운드 '+(v.rw[f.id]||0)+'승</li>').join('');
 $('resAgain').disabled=false;$('resAgain').textContent='다시 하기';
 $('resVote').textContent=(mode==='host'||mode==='client')?'모두 다시 하기를 누르면 대기실로 돌아가 캐릭터를 다시 골라요':'';
 show('result');
}
// 온라인 다시하기 투표: 방에 있는 사람이 모두 누르면 다 같이 대기실로 (캐릭터 다시 고르고 준비하면 시작)
function voteStatus(){const ids=NET.players.map(p=>p.id);const n=ids.filter(id=>NET.votes&&NET.votes[id]).length;return {n,m:ids.length}}
function hostCheckVotes(){
 const {n,m}=voteStatus();
 NET.send({t:'votes',n,m});showVotes(n,m);
 if(n>=m||(m<2&&NET.votes&&NET.votes[0]))backToLobby();
 else if(m<2){$('resVote').textContent='다른 사람이 모두 나갔어요. 다시 하기를 누르면 대기실로 가요.'}
}
function showVotes(n,m){$('resVote').textContent='다시 하기 동의 '+n+' / '+m+' 명'+(n<m?' · 모두 누르면 대기실로 가요':'')}
$('resAgain').onclick=()=>{
 if(mode==='host'){NET.votes=NET.votes||{};NET.votes[0]=true;$('resAgain').disabled=true;$('resAgain').textContent='동의함 ✔';hostCheckVotes()}
 else if(mode==='client'){NET.toHost({t:'again'});$('resAgain').disabled=true;$('resAgain').textContent='동의함 ✔'}
 else openLocal(mode==='cpu'?'cpu':'local');
};
function backToLobby(){NET.votes={};for(const p of NET.players)p.ready=false;openLobby();NET.broadcastLobby();NET.send({t:'lobbyBack'})}
let netGen=0;function userLeave(){netGen++;leaveOnline();show('menu')} // 사람이 직접 나간 경우: 예약된 재접속도 모두 취소
$('resMenu').onclick=()=>userLeave();
$('quit').onclick=()=>{if(confirmQuit()){running=false;userLeave()}};
function confirmQuit(){return true}
addEventListener('keydown',e=>{if(e.code==='Escape'&&running){running=false;userLeave()}});

// ---------- 온라인 (PeerJS, 방장 브라우저가 서버 역할) ----------
const STUN=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}];
const TURN_URL=''; // 다른 통신망끼리 연결이 안 되면 Metered 같은 TURN 서버 주소를 넣는다
let iceCache=null;
async function getIce(){if(iceCache)return iceCache;let list=STUN.slice();if(TURN_URL){try{const r=await fetch(TURN_URL);const t=await r.json();if(Array.isArray(t))list=list.concat(t)}catch(_){}}return iceCache=list}
const peerOpts=()=>({config:{iceServers:iceCache||STUN}});
const ROOM_PREFIX='pxnanto-';
const NET={peer:null,conns:{},host:null,players:[],nextId:1,inp:{},lastSent:-1,
 stEv:[],stDirty:false,
 // 게임 상태 전송: 연결이 밀려 있으면(버퍼가 쌓이면) 이번 상태는 건너뛰고 이벤트만 모아 다음에 보냄 → 렉이 점점 쌓이는 것 방지
 // v1.5.2 참가자 화면 멈춤 대책: 게임 중에는 '꼭 도착하는 통로'를 쓰지 않음(와이파이가 흔들리면 재전송 대기 때문에 연결 전체가 몇 초씩 멈출 수 있음).
 // 이벤트는 번호를 붙여 최근 6개 묶음을 매 상태에 같이 실어 보냄(하나 빠져도 다음 상태에 또 있음). 상태는 작게 줄여 패킷 1개에 들어가게 하고, 밀려 있으면 쌓지 않고 건너뜀.
 evSeq:0,evRing:[],sendN:0,
 resetStream(){this.tkc=0;this.evSeq=0;this.evRing=[];this.sendN=0;this.stEv=[]},
 sendState(snap){const ev=this.stEv;this.stEv=[];let fs=null;
  if(ev.length){this.evRing.push([++this.evSeq,ev]);if(this.evRing.length>6)this.evRing.shift()}
  this.sendN++;
  for(const id in this.conns){const c=this.conns[id];if(!c.open)continue;
  if(fastOk(c)){
   if(c.fast.bufferedAmount<6000){c._stuck=0;if(!fs)fs=JSON.stringify(packSnap(snap,this.evRing,this.sendN%30===1));try{c.fast.send(fs)}catch(_){}}
   else if(++c._stuck>240){c.fastPeer=false;c._stuck=0} // 빠른 통로가 4초 넘게 막혀 있으면 일반 통로로 바꿈
   continue}
  c._ev=(c._ev||[]).concat(ev);if(c._ev.length>120)c._ev=c._ev.slice(-120);
  const dc=c.dataChannel;if(dc&&dc.bufferedAmount>48000)continue;
  try{c.send(Object.assign({t:'s'},snap,{ev:c._ev}));c._ev=[]}catch(_){}}},
 send(msg){for(const id in this.conns){const c=this.conns[id];if(c.open)try{c.send(msg)}catch(_){}}},
 toHost(msg){if(this.host&&this.host.open)try{this.host.send(msg)}catch(_){}},
 broadcastLobby(){const pl=this.players;for(const id in this.conns){const c=this.conns[id];if(c.open)c.send({t:'lobby',players:pl,you:+id,stage:stageSel,items:itemsOn})}renderLobby()}
};
// 빠른 통로: 순서/재전송 없는 데이터 채널 (게임 상태·입력용). 늦게 온 건 버리고 최신 것만 씀 → 와이파이가 잠깐 끊겨도 줄 서서 밀리지 않음
function makeFast(conn,onMsg){
 try{const pc=conn.peerConnection;if(!pc||conn.fast)return;
  const ch=pc.createDataChannel('fast',{negotiated:true,id:9,ordered:false,maxRetransmits:0});
  ch.onmessage=e=>{try{onMsg(JSON.parse(e.data))}catch(_){}};conn.fast=ch;try{conn.send({t:'fastok'})}catch(_){}
 }catch(_){}
}
const fastOk=c=>c&&c.fast&&c.fastPeer&&c.fast.readyState==='open'; // 상대도 빠른 통로를 만들었다고 알려준 뒤에만 씀
function leaveOnline(){
 // 먼저 상태를 지우고 나서 연결을 끊는다 (끊김 이벤트가 '방장이 나감'으로 오해해 다시 들어가는 것 방지)
 const old=NET.peer;
 NET.peer=null;NET.conns={};NET.host=null;NET.players=[];NET.inp={};NET.code=null;NET.fixed=null;
 if(mode==='host'||mode==='client')mode='menu';
 try{old&&old.destroy()}catch(_){}
}
function genCode(){const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=a[Math.random()*a.length|0];return s}
function needPeer(){if(typeof Peer==='undefined'){toast('온라인 모듈(PeerJS)을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.',4000);return false}return true}

// 방 열기: peerId로 방장이 된다. onTaken: 그 id를 이미 누가 쓰고 있을 때
function hostRoom(peerId,label,onTaken){
 leaveOnline();mode='host';meId=0;NET.fixed=onTaken?label:null;
 NET.players=[{id:0,name:myName(),ch:'andrew',slot:0,ready:false}];NET.nextId=1;
 const peer=NET.peer=new Peer(peerId,peerOpts());
 peer.on('open',()=>{if(NET.code===label)return;NET.code=label;openLobby();toast(onTaken?"고정방 '"+label+"'을 열었어요. 같은 이름으로 들어오면 바로 만나요.":'방이 만들어졌어요! 코드를 친구에게 알려주세요.')});
 peer.on('disconnected',()=>{if(NET.peer===peer&&!peer.destroyed)setTimeout(()=>{try{peer.reconnect()}catch(_){}},500)});
 peer.on('connection',conn=>{
  conn.on('open',()=>makeFast(conn,d=>hostFast(conn,d)));
  conn.on('data',d=>hostData(conn,d));
  conn.on('close',()=>hostDrop(conn));
  conn.on('error',()=>hostDrop(conn));
 });
 peer.on('error',e=>{
  if(e.type==='unavailable-id'){if(onTaken){try{peer.destroy()}catch(_){}NET.peer=null;onTaken()}else toast('코드가 겹쳤어요. 다시 눌러주세요.')}
  else toast('연결 오류: '+e.type,4000);
 });
}
$('bHost').onclick=async()=>{
 if(!needPeer())return;await getIce();
 toast('방을 만드는 중...');const code=genCode();hostRoom(ROOM_PREFIX+code,code,null);
};
// 고정방: 같은 이름이면 같은 방. 먼저 온 사람이 방장, 나중 사람은 자동 입장 (종족전쟁 방식)
const fixedId=n=>{n=n.trim().toLowerCase();let a=0x811c9dc5,b=0x9e3779b9;for(const ch of n){const c=ch.codePointAt(0);a=Math.imul(a^c,16777619)>>>0;b=Math.imul(b^c,2246822519)>>>0}return ROOM_PREFIX+'r-'+a.toString(36)+b.toString(36)};
function fixedRoom(name,tries,gen){
 if(gen===undefined)gen=netGen;else if(gen!==netGen)return; // 그 사이 직접 나갔으면 다시 들어가지 않음
 const id=fixedId(name);
 toast("고정방 '"+name+"'에 들어가는 중...");
 hostRoom(id,name,()=>{ // 이미 방장이 있으면 손님으로
  joinRoom(id,name,()=>{if(tries<4)setTimeout(()=>fixedRoom(name,tries+1,gen),400+Math.random()*600);else{toast('고정방에 들어가지 못했어요. 잠시 후 다시 해주세요.',4000);show('menu')}});
 });
}
$('bRoom').onclick=async()=>{
 const n=$('room').value.trim();
 if(!n){toast('고정방 이름을 입력해 주세요');return}
 localStorage.setItem('pxRoom',n);
 if(!needPeer())return;await getIce();
 fixedRoom(n,0);
};
$('room').value=localStorage.getItem('pxRoom')||'';
function hostFast(conn,d){ // 빠른 통로로 온 입력 (순서가 뒤바뀌거나 빠질 수 있어서 번호로 정리)
 const I=NET.inp[conn.pid];if(!I||d.t!=='in')return;
 if(d.s<(I.ls||0)-300){I.ls=0;I.lps=0} // 번호가 크게 줄었으면 참가자 쪽이 새로 시작한 것: 기록 초기화
 I.lps=I.lps||0;let mx=I.lps;for(const [s,p] of d.ps||[])if(s>I.lps){I.pend|=p;if(s>mx)mx=s}I.lps=mx;
 if(d.s>(I.ls||0)){I.ls=d.s;I.held=d.m|0;I.aim=typeof d.a==='number'?d.a:null}
}
function hostData(conn,d){
 if(d.t==='fastok'){conn.fastPeer=true;return}
 if(d.t==='hello'){
  if(d.v!==VERSION){conn.send({t:'err',m:'게임 버전이 달라요. 새로고침(Ctrl+F5) 해주세요.'});setTimeout(()=>conn.close(),300);return}
  if(running){conn.send({t:'err',m:'이미 게임이 진행 중이에요.'});setTimeout(()=>conn.close(),300);return}
  if(NET.players.length>=4){conn.send({t:'err',m:'방이 가득 찼어요 (최대 4명).'});setTimeout(()=>conn.close(),300);return}
  const used=NET.players.map(p=>p.slot);let slot=0;while(used.includes(slot))slot++;
  const id=NET.nextId++;conn.pid=id;NET.conns[id]=conn;
  NET.players.push({id,name:String(d.name||'플레이어').slice(0,10),ch:CHAR_IDS[id%CHAR_IDS.length],slot,ready:false});
  NET.inp[id]={held:0,pend:0,prevHeld:0};
  NET.broadcastLobby();toast(d.name+' 님이 들어왔어요');sfx('ui');
 }else if(d.t==='pick'&&conn.pid!==undefined){
  const p=NET.players.find(p=>p.id===conn.pid);if(p&&(CHARS[d.ch]||d.ch==='random')&&!running){p.ch=d.ch;NET.broadcastLobby()}
 }else if(d.t==='ready'&&conn.pid!==undefined){
  const p=NET.players.find(p=>p.id===conn.pid);if(p&&!running){p.ready=!!d.v;NET.broadcastLobby();hostCheckReady()}
 }else if(d.t==='again'&&conn.pid!==undefined){
  if(!running){NET.votes=NET.votes||{};NET.votes[conn.pid]=true;hostCheckVotes()}
 }else if(d.t==='in'&&conn.pid!==undefined){
  const I=NET.inp[conn.pid];if(I){I.held=d.m|0;I.pend|=d.p|0;I.aim=typeof d.a==='number'?d.a:null}
 }else if(d.t==='rs'&&conn.pid!==undefined){conn.fastPeer=false;conn._ev=[];conn._stuck=0} // 참가자 화면이 멈춤: 이 참가자는 일반 통로로 상태를 보냄

}
function hostDrop(conn){
 if(conn.pid===undefined||!NET.conns[conn.pid])return;
 const id=conn.pid;delete NET.conns[id];delete NET.inp[id];
 const p=NET.players.find(p=>p.id===id);
 NET.players=NET.players.filter(p=>p.id!==id);
 if(running&&G){const F=G.fighters.find(f=>f.id===id);if(F){F.gone=true;F.st='dead';F.dead=1e9}}
 if(p)toast(p.name+' 님이 나갔어요');
 if(!running){NET.broadcastLobby();hostCheckReady();if(NET.votes&&$('result').classList.contains('on'))hostCheckVotes()}
}
function joinRoom(peerId,label,onMissing){
 leaveOnline();mode='client';NET.fixed=onMissing?label:null;
 const peer=NET.peer=new Peer(peerOpts());
 let opened=false;
 const myPeer=peer;
 setTimeout(()=>{if(!opened&&NET.peer===myPeer&&mode==='client'){toast('방장과 연결이 안 돼요. 데이터(LTE/5G)끼리는 통신사에 따라 막힐 수 있어요. 같은 와이파이로 접속해 보세요.',7000);leaveOnline();show('menu')}},15000);
 peer.on('open',()=>{
  const conn=NET.host=peer.connect(peerId,{serialization:'json',reliable:true});
  conn.on('open',()=>{opened=true;makeFast(conn,clientState);conn.send({t:'hello',name:myName(),v:VERSION});NET.code=label});
  conn.on('data',clientData);
  conn.on('close',()=>{if(mode==='client'&&NET.peer===myPeer){
   running=false;const fx=NET.fixed;leaveOnline();
   if(fx){toast('방장이 나갔어요. 고정방에 다시 들어가는 중...',3000);const g=netGen;setTimeout(()=>fixedRoom(fx,0,g),300+Math.random()*900)}
   else{toast('방장과 연결이 끊겼어요',4000);show('menu')}
  }});
 });
 peer.on('error',e=>{
  if(e.type==='peer-unavailable'&&onMissing){try{peer.destroy()}catch(_){}if(NET.peer===myPeer)NET.peer=null;onMissing();return}
  if(e.type==='peer-unavailable')toast('그런 방이 없어요. 코드를 확인해 주세요.',4000);else toast('연결 오류: '+e.type,4000);
  if(!running){leaveOnline();show('menu')}
 });
}
$('bJoin').onclick=async()=>{
 const code=$('code').value.trim().toUpperCase();
 if(code.length<4){toast('방 코드를 입력해 주세요');return}
 if(!needPeer())return;await getIce();
 toast('방에 접속하는 중...');joinRoom(ROOM_PREFIX+code,code,null);
};
let lblCh=null;
// 받은 상태는 바로 그리지 않고 2~3프레임 정도 줄을 세워 일정한 속도로 꺼냄 (도착이 들쭉날쭉해도 부드럽게)
// 상태 줄이기: 이름/캐릭터는 가끔만, 0·false·null 값은 빼고 보냄
const SNAP_Z=['lag','inv','stun','tum','gone','mvAir','wl','buff','pow','ammo','ctr','thrT','out','score','pz','hold','bag','mv','gr'];
function packSnap(snap,ring,full){
 const f=snap.f.map(F=>{const o={};for(const k in F){const v=F[k];if((k==='name'||k==='ch'||k==='slot')&&!full)continue;if(SNAP_Z.includes(k)&&!v)continue;o[k]=v}return o});
 return Object.assign({t:'s'},snap,{f,ev:undefined,E:ring,tk:NET.tkc||0});
}
function clientState(d){if(d.t!=='s'||!running)return;
 NET.lastRx=performance.now();
 if(d.E){const evs=[];for(const [n,ev] of d.E)if(n>(NET.evN||0)){NET.evN=n;evs.push(...ev)}if(evs.length){if(view)for(const ev of evs)onEvent(ev,view);else NET.evq=(NET.evq||[]).concat(evs)}}
 if(d.f){NET.fi=NET.fi||{};for(const F of d.f){if(F.ch!==undefined)NET.fi[F.id]={name:F.name,ch:F.ch,slot:F.slot};else{const i=NET.fi[F.id];if(!i)return;F.name=i.name;F.ch=i.ch;F.slot=i.slot}}}
 if(d.tk!==undefined){ // v1.6.1: 도착 시간 기록 → 와이파이가 몰아서 보내도 일정한 속도로 재생
  if(NET.lastTk!==undefined&&d.tk<=NET.lastTk)return;NET.lastTk=d.tk;
  const now=performance.now()/(1000/60),late=now-d.tk;(NET.lh=NET.lh||[]).push([now,late]);while(NET.lh.length&&NET.lh[0][0]<now-150)NET.lh.shift();
  (NET.sq=NET.sq||[]).push(d);if(NET.sq.length>40)NET.sq.shift();return}
 if(NET.lastFr!==undefined&&d.fr<=NET.lastFr)return;NET.lastFr=d.fr;(NET.sq=NET.sq||[]).push(d)}
function applyView(d){
 NET.lastApply=performance.now();view=d;if(d.sg!==undefined&&STAGES[d.sg]!==STAGE)setStage(d.sg);
 {const f=d.f&&d.f.find(q=>q.id===meId);if(f&&f.ch!==lblCh){lblCh=f.ch;setSkillLabels(f.ch)}} // 랜덤 픽이면 시작 뒤에 내 캐릭터를 알게 됨
 if(d.ev)for(const ev of d.ev)onEvent(ev,view);
 if(NET.evq){for(const ev of NET.evq)onEvent(ev,view);NET.evq=null}
}
function netErr(e){NET.err=String(e&&e.message||e).slice(0,90);NET.errT=performance.now();try{console.error(e)}catch(_){}}
function clientPull(){const q=NET.sq;if(!q||!q.length)return;
 if(view&&NET.lastApply&&performance.now()-NET.lastApply>500){NET.lh=[];NET.mg=undefined;const d=q[q.length-1];q.length=0;applyView(d);return} // 감시: 상태는 오는데 0.5초 넘게 화면이 안 바뀌면 최신 상태로 바로 맞춤
 if(q[q.length-1].tk!==undefined&&NET.lh&&NET.lh.length){ // 지터 버퍼: 최근 2.5초 도착 지연 중 가장 빠른 것 기준 + 흔들림 여유만큼 늦게 재생
  const ls=NET.lh.map(e=>e[1]).sort((a,b)=>a-b),base=ls[0],j=ls[Math.floor(ls.length*0.9)]-base;
  const want=Math.max(1,Math.min(9,j+1));NET.mg=NET.mg===undefined?want:(want>NET.mg?want:NET.mg+(want-NET.mg)*0.02); // 늘릴 땐 바로, 줄일 땐 천천히
  const play=performance.now()/(1000/60)-base-NET.mg;
  let i=-1;for(let k=0;k<q.length;k++)if(q[k].tk<=play)i=k;
  if(i<0){if(view)return;i=0}
  for(let k=0;k<i;k++){const o=q[k];if(o.ev&&o.ev.length&&view)for(const ev of o.ev)onEvent(ev,view)}
  q.splice(0,i);applyView(q.shift());return}
 while(q.length>3){const o=q.shift();if(o.ev&&o.ev.length){if(view)for(const ev of o.ev)onEvent(ev,view)}} // 너무 밀렸으면 건너뛰기
 applyView(q.shift());
}
function clientData(d){
 if(d.t==='fastok'){if(NET.host)NET.host.fastPeer=true;return}
 if(d.t==='lobby'){NET.players=d.players;meId=d.you;if(d.stage!==undefined){stageSel=d.stage;if(d.items!==undefined)itemsOn=!!d.items;drawStageRows()}if(!running&&!$('result').classList.contains('on'))openLobby();else renderLobby()}
 else if(d.t==='err'){toast(d.m,5000);leaveOnline();show('menu')}
 else if(d.t==='start'){lblCh=null;NET.sq=[];NET.lastFr=undefined;NET.evq=null;NET.pq=[];NET.evN=0;NET.fi={};NET.lastApply=0;NET.err=null;NET.lastTk=undefined;NET.lh=[];NET.mg=undefined;NET.lastRx=performance.now();/* 입력 번호(seq)는 판이 바뀌어도 계속 이어감: 방장이 이전 판 번호를 기억해서 작은 번호는 무시함 */fxReset();view=null;running=true;show('game');ac();goFull()}
 else if(d.t==='s')clientState(d);
 else if(d.t==='ev'){if(view)for(const ev of d.ev)onEvent(ev,view);else NET.evq=(NET.evq||[]).concat(d.ev)}
 else if(d.t==='over'){running=false;if(view)showResult(view)}
 else if(d.t==='votes'){showVotes(d.n,d.m)}
 else if(d.t==='count'){toast('모두 준비 완료! 곧 시작해요',1500)}
 else if(d.t==='lobbyBack'){running=false;openLobby()}
}
function openLobby(){
 show('lobby');
 $('roomCode').textContent=NET.code||'-----';
 $('roomKind').textContent=NET.fixed?'고정방 이름':'방 코드';
 $('roomHint').textContent=NET.fixed?'친구가 메뉴의 고정방에 같은 이름을 넣으면 들어와요 (2~4명)':'친구가 메뉴에서 이 코드를 입력하면 들어와요 (2~4명)';
 $('lobbyStart').style.display='';
 const box=$('lobbyCards');box.innerHTML='';
 const onP=c=>{
  if(mode==='host'){NET.players[0].ch=c;NET.broadcastLobby()}else{NET.toHost({t:'pick',ch:c});const me=NET.players.find(p=>p.id===meId);if(me)me.ch=c;renderLobby()}
 };
 box.appendChild(makeRandomCard(onP));
 for(const ch of CHAR_IDS)box.appendChild(makeCard(ch,onP));
 renderLobby();drawStageRows();
}
function renderLobby(){
 drawStageRows();
 const me=NET.players.find(p=>p.id===meId);
 for(const e of $('lobbyCards').children)e.classList.toggle('picked',!!me&&e.dataset.ch===me.ch);
 $('lobbyList').innerHTML=[0,1,2,3].map(s=>{const p=NET.players.find(p=>p.slot===s);return '<li style="border-color:'+SLOT_COL[s]+'">'+(p?'<b style="color:'+SLOT_COL[s]+'">'+(s+1)+'P</b> '+p.name+(p.id===meId?' (나)':'')+(p.id===0?' 👑':'')+'<span>'+chName(p.ch)+'</span><div class="rd '+(p.ready?'on':'')+'">'+(p.ready?'✔ 준비 완료':'준비 중…')+'</div>':'<i>빈 자리</i>')+'</li>'}).join('');
 const mine=NET.players.find(p=>p.id===meId);
 $('lobbyStart').textContent=mine&&mine.ready?'준비 취소':'✔ 준비';
 const nReady=NET.players.filter(p=>p.ready).length;
 $('lobbyWait').textContent=NET.players.length<2?'친구를 기다리는 중... (2명 이상 필요)':'준비 '+nReady+' / '+NET.players.length+'명 · 모두 준비하면 자동으로 시작해요';
}
// 준비: 모두 준비하면 방장이 자동으로 시작
$('lobbyStart').onclick=()=>{
 const me=NET.players.find(p=>p.id===meId);if(!me)return;
 const v=!me.ready;sfx(v?'ready':'ui');
 if(mode==='host'){me.ready=v;NET.broadcastLobby();hostCheckReady()}
 else{me.ready=v;renderLobby();NET.toHost({t:'ready',v})}
};
let readyTimer=null;
function hostCheckReady(){
 clearTimeout(readyTimer);
 const all=NET.players.length>=2&&NET.players.every(p=>p.ready);
 if(!all)return;
 NET.send({t:'count'});toast('모두 준비 완료! 곧 시작해요',1500);
 readyTimer=setTimeout(()=>{
  if(running||!(NET.players.length>=2&&NET.players.every(p=>p.ready)))return;
  for(const p of NET.players)p.ready=false;
  NET.resetStream();NET.send({t:'start'});
  startGame(NET.players.map(p=>({...p,ch:realCh(p.ch)})),0,pickStage());
 },1500);
}
$('lobbyBack').onclick=()=>userLeave();
$('copyCode').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(NET.code||'');toast('코드를 복사했어요')};
$('help').onclick=()=>$('helpBox').classList.toggle('on');
for(const [id,k] of [['volBgm','bgm'],['volSfx','sfx']]){const el=$(id),t=$(id+'T'),cur=()=>k==='bgm'?VOL_BGM:VOL_SFX;el.value=cur();t.textContent=cur()+'%';el.oninput=()=>{t.textContent=setVol(k,+el.value)+'%'};el.onchange=()=>{if(k==='sfx')sfx('ui')}}
$('mute').onclick=()=>{MUTE=!MUTE;$('mute').textContent=MUTE?'🔇 소리 꺼짐':'🔊 소리 켜짐';bgmUpdate()};
$('bKeys').onclick=openKeys;
$('keysBack').onclick=()=>{rebinding=null;show('menu')};
$('keysReset').onclick=()=>{KEYS[keyTab]=JSON.parse(JSON.stringify(DEFAULT_KEYS[keyTab]));saveKeys();renderKeys();toast('기본값으로 되돌렸어요')};
for(const t of document.querySelectorAll('.ktab'))t.onclick=()=>{keyTab=t.dataset.t;rebinding=null;renderKeys()};
setupTouch();
if(isTouch){document.body.classList.add('touch')}
show('menu');
