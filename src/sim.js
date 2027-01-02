// ===== 게임 시뮬레이션 (방장/로컬에서만 돌아감) =====
const W=800,H=450;
// 맵 목록. main=본 무대(벽 붙기 가능), plats=아래에서 뚫고 올라갈 수 있는 발판
// th=배경 테마(0 노을,1 얼음,2 벚꽃,3 사막,4 도시), s=맵 크기 배율(1.5면 화면이 1.5배 넓게 보임, 3~4인용 big:1)
const STAGES=[
 // ---- 1대1 맵 (v1.9: 1.4배 크기, 화면이 내 캐릭터를 따라감). sp=시작/부활 위치(x), my=발판 위아래 움직임 폭 ----
 // 노을 쌍둥이 신전: 땅 2개 사이 낙사 구멍 + 구멍 한참 위를 좌우로 오가는 발판
 {name:'노을 쌍둥이 신전',th:0,s:1.4,main:{x0:170,x1:500,y:440,b:550},ex:[{x0:620,x1:950,y:440,b:550}],
  plats:[{x0:250,x1:370,y:350},{x0:750,x1:870,y:350},{x0:500,x1:620,y:240,mx:150,mp:360}],sp:[330,790,230,890]},
 // 얼음 호수: 가운데 큰 얼음판 + 양옆 낮은 얼음 조각(사이 틈은 낙사) + 위아래로 떠다니는 얼음 발판
 {name:'얼음 호수',th:1,s:1.4,main:{x0:300,x1:820,y:450,b:560},ex:[{x0:120,x1:240,y:500,b:610},{x0:880,x1:1000,y:500,b:610}],
  plats:[{x0:360,x1:470,y:365},{x0:650,x1:760,y:365},{x0:505,x1:615,y:290,my:55,mp:300}],sp:[420,700,180,940]},
 // 벚꽃 성: 가운데 성벽 블록(올라서거나 벽에 붙을 수 있음) + 무대 밖 양쪽 떠 있는 정자 발판
 {name:'벚꽃 성',th:2,s:1.4,main:{x0:240,x1:880,y:450,b:560},ex:[{x0:505,x1:615,y:375,b:450,rest:1}],
  plats:[{x0:310,x1:420,y:360},{x0:700,x1:810,y:360},{x0:490,x1:630,y:270},{x0:95,x1:195,y:390},{x0:925,x1:1025,y:390}],sp:[360,760,280,840]},
 // 사막 오아시스: 발판 없는 넓고 평평한 땅
 {name:'사막 오아시스',th:3,s:1.4,main:{x0:160,x1:960,y:455,b:565},plats:[],sp:[470,650,230,890]},
 // 네온 시티 옥상: 빌딩 3채(가운데가 더 높음, 빌딩 사이 틈은 낙사) + 같은 높이에서 반대로 움직이는 발판 2개
 {name:'네온 시티 옥상',th:4,s:1.4,main:{x0:450,x1:670,y:400,b:520},ex:[{x0:130,x1:370,y:465,b:575},{x0:750,x1:990,y:465,b:575}],
  plats:[{x0:300,x1:400,y:300,mx:70,mp:330},{x0:720,x1:820,y:300,mx:-70,mp:330}],sp:[250,870,500,620]},
 // ---- 3~4인용 큰 맵 (1.8배). ex=추가 땅(벽 붙기 가능, 뚫고 못 지나감), rest=다른 땅 위에 얹힌 블록 ----
 // 노을 대신전: 오른쪽으로 올라가는 신전 계단 + 양옆 떠 있는 유적 바위
 {name:'노을 대신전',th:0,s:1.8,big:1,kz:1.36,k:1.2,main:{x0:290,x1:910,y:500,b:590},ex:[{x0:70,x1:220,y:425,b:470},{x0:980,x1:1130,y:425,b:470}],
  plats:[{x0:330,x1:450,y:425},{x0:480,x1:600,y:355},{x0:630,x1:750,y:285},{x0:780,x1:880,y:400}]},
 // 얼음 대빙하: 갈라진 빙하 두 덩어리(오른쪽이 더 높음) + 틈 위를 오가는 얼음 조각
 {name:'얼음 대빙하',th:1,s:1.8,big:1,kz:1.36,k:1.2,main:{x0:150,x1:575,y:520,b:610},ex:[{x0:715,x1:1050,y:480,b:560}],
  plats:[{x0:585,x1:705,y:430,mx:95,mp:400},{x0:250,x1:390,y:420},{x0:800,x1:960,y:375}],sp:[300,450,800,950]},
 // 사막 대피라미드: 계단식 피라미드(단단한 땅 3층) + 양 끝 발판
 {name:'사막 대피라미드',th:3,s:1.8,big:1,kz:1.36,k:1.2,main:{x0:190,x1:1010,y:520,b:600},ex:[{x0:410,x1:790,y:455,b:520,rest:1},{x0:520,x1:680,y:390,b:455,rest:1}],
  plats:[{x0:235,x1:355,y:420},{x0:845,x1:965,y:420}]}
];
// 큰 맵은 좌표를 k배로 키우고, 날아가 죽는 경계(blast)는 땅 끝에서 일정 거리로 자동 계산
for(const S of STAGES){const k=S.k||1;
 if(k!==1){const sc=o=>{o.x0*=k;o.x1*=k;o.y*=k;if(o.b)o.b*=k;if(o.mx)o.mx*=k};sc(S.main);(S.ex||[]).forEach(sc);S.plats.forEach(sc);if(S.sp)S.sp=S.sp.map(x=>x*k)}
 const sol=[S.main,...(S.ex||[])],x0=Math.min(...sol.map(m=>m.x0)),x1=Math.max(...sol.map(m=>m.x1)),y=Math.min(...sol.map(m=>m.y)),yb=Math.max(...sol.map(m=>m.y));
 const mg=S.big?1.3:1;S.blast={l:x0-260*mg,r:x1+260*mg,t:y-560*mg,b:yb+220*mg};
}
let STAGE=STAGES[0];
function setStage(i){STAGE=STAGES[i]||STAGES[0];platsAt(0)}
// 땅 목록: 본 무대 + 추가 땅
function solids(){return STAGE.sol||(STAGE.sol=[STAGE.main,...(STAGE.ex||[])])}
function groundAt(x){let y=null;for(const m of solids())if(x>=m.x0&&x<=m.x1&&(y===null||m.y<y))y=m.y;return y===null?STAGE.main.y:y}
function stageCx(){const sol=solids();return (Math.min(...sol.map(m=>m.x0))+Math.max(...sol.map(m=>m.x1)))/2}
function overSolid(x){return solids().some(m=>x>=m.x0-5&&x<=m.x1+5)}
// 움직이는 발판 위치는 프레임 번호로 정해짐 (방장/손님 화면이 똑같이 그림)
function platsAt(fr){for(const p of STAGE.plats)if(p.mx||p.my){if(p.ox===undefined){p.ox=p.x0;p.ow=p.x1-p.x0;p.oy=p.y}const t=Math.sin(fr*2*Math.PI/p.mp);p.x0=p.ox+Math.round((p.mx||0)*t*10)/10;p.x1=p.x0+p.ow;p.y=p.oy+Math.round((p.my||0)*t*10)/10}}
function movePlats(G){
 const mv=STAGE.plats.filter(p=>p.mx||p.my);if(!mv.length)return;
 const riders=mv.map(p=>G.fighters.filter(F=>F.gr&&!F.gone&&F.st!=='dead'&&Math.abs(F.y-p.y)<0.5&&F.x>=p.x0&&F.x<=p.x1));
 const rI=mv.map(p=>G.items.filter(I=>I.gr===p));
 const old=mv.map(p=>[p.x0,p.y]);platsAt(G.pf);
 mv.forEach((p,i)=>{const dx=p.x0-old[i][0],dy=p.y-old[i][1];for(const F of riders[i]){F.x+=dx;F.y+=dy}for(const I of rI[i]){I.x+=dx;I.y+=dy}});
}
const WALL_JUMPS=3,WALL_TIME=240; // v1.9.3: 벽에 4초까지 붙어 있음
const GRAV=0.5,HITGRAV=0.38,MAXFALL=8,FASTFALL=11;
const ROUND_SEC=90,INTRO=110,OUTRO=170,WIN_ROUNDS=2,STOCKS=3,GAUGE_MAX=200; // 필살기 게이지 2칸
// 입력 비트
const IN={L:1,R:2,U:4,D:8,A1:16,A2:32,A3:64,A4:128,SP:256,J:512,AT:1024,EM:2048,IT:4096};

function newGame(players,stage,opt){
 setStage(stage|0);
 const G={pf:0,sfz:0,itemsOn:!(opt&&opt.items===false),items:[],itemT:0,stage:stage|0,frame:0,round:1,phase:'intro',pt:0,timer:ROUND_SEC*60,fighters:[],projs:[],events:[],roundWins:{},hitstop:0,winner:null,roundWinner:null,pid:0};
 players.forEach(p=>{G.roundWins[p.id]=0;G.fighters.push(newFighter(p))});
 placeFighters(G);
 return G;
}
function newFighter(p){
 return {id:p.id,name:p.name,ch:p.ch,slot:p.slot,x:0,y:0,vx:0,vy:0,face:1,gr:true,jumps:0,dmg:0,gauge:0,st:'idle',mv:null,mf:0,stun:0,inv:0,score:0,stock:STOCKS,out:false,lastBy:-1,lastT:-9999,dead:0,airUp:0,an:0,tum:0,drop:0,hitMap:{},mvAir:false,gone:false,prev:0,pend:0,held:0};
}
function placeFighters(G){
 const n=G.fighters.length;
 G.fighters.forEach((F,i)=>{
  const C=CHARS[F.ch];
  F.x=STAGE.main.x0+60+i*((STAGE.main.x1-STAGE.main.x0-120)/Math.max(1,n-1));
  const cx=stageCx();if(n===1)F.x=cx;
  if(STAGE.sp)F.x=STAGE.sp[F.slot%STAGE.sp.length];
  F.y=groundAt(F.x);F.vx=F.vy=0;F.face=F.x<cx?1:-1;F.gr=true;F.jumps=C.jumps-1;
  F.dmg=0;F.buff=0;F.pow=0;F.st='idle';F.mv=null;F.mf=0;F.stun=0;F.inv=0;F.dead=0;F.score=0;F.stock=STOCKS;F.out=false;F.lastBy=-1;F.airUp=0;F.tum=0;
  F.gauge=0;F.hold=null;F.bag=null;F.ctr=0;F.atkH=0;F.icd=0; // 라운드마다 필살기 게이지/아이템 초기화
 });
 G.projs=[];G.items=[];G.itemT=itemDelay();
}
// ===== 아이템 =====
// 무기류(레이저총)/투척류(폭탄): 손에 듦 → 다른 기술 못 씀, 공격 짧게=사용, 공격 꾹=버리기(던짐)
// 사용류(카운터 어택/회복제): 아이템칸(1칸)에 들어감 → 아이템 키로 사용
const ITEM_MAX=3,ITEM_KINDS=['bomb','laser','counter','heal'],HAND_ITEMS={bomb:1,laser:1},TOSS_HOLD=8; // v1.6: 꾹 누르면 0.13초 만에 던지기 준비
const itemDelay=()=>600+Math.floor(Math.random()*601); // 10~20초
function spawnItem(G){
 const surf=[...solids(),...STAGE.plats.filter(p=>!p.mx)];const s=surf[Math.random()*surf.length|0];
 const k=ITEM_KINDS[Math.random()*ITEM_KINDS.length|0];
 G.items.push({id:++G.pid,k,x:s.x0+20+Math.random()*Math.max(1,s.x1-s.x0-40),y:-30,vy:0,gr:false});
 G.events.push({e:'item'});
}
function stepItems(G){
 if(G.itemsOn&&G.phase==='fight'&&--G.itemT<=0){if(G.items.length<ITEM_MAX)spawnItem(G);G.itemT=itemDelay()}
 for(const I of G.items){
  if(!I.gr){const py=I.y;I.vy=Math.min(I.vy+0.3,6);I.y+=I.vy;
   for(const m of [...solids(),...STAGE.plats])if(I.x>=m.x0&&I.x<=m.x1&&py<=m.y+0.01&&I.y>=m.y){I.y=m.y;I.vy=0;I.gr=m}}
  else if(I.gr.mx!==undefined&&I.gr.ox!==undefined){/* 움직이는 발판 위 */}
  if(I.gr&&!(I.x>=I.gr.x0&&I.x<=I.gr.x1))I.gr=false;
  if(I.y>STAGE.blast.b)I.dead=1;
  // 줍기: 몸에 닿으면 자동
  if(!I.dead)for(const F of G.fighters){if(F.gone||F.st==='dead'||F.st==='hit')continue;const C=CHAR(F);
   if(Math.abs(F.x-I.x)<C.hurt.w/2+10&&I.y>F.y-C.hurt.h-8&&I.y<F.y+8){
    if(HAND_ITEMS[I.k]&&!F.hold){F.hold={k:I.k,ammo:1};F.atkH=0;F.icd=6}
    else if(!HAND_ITEMS[I.k]&&!F.bag)F.bag=I.k;else continue;
    I.dead=1;G.events.push({e:'pick',x:I.x,y:I.y-10,k:I.k});break}}
 }
 G.items=G.items.filter(I=>!I.dead);
}
const ATK_BITS=IN.AT|IN.A1|IN.A2|IN.A3|IN.A4;
// 조준 방향: aim(도, 마우스/모바일 조이스틱)이 있으면 그쪽, 없으면 바라보는 방향
function aimVec(F,up){if(F.aim===null||F.aim===undefined||isNaN(F.aim)){ // 방향키 8방향 (위/아래/좌/우, 두 키 대각선), 없으면 바라보는 방향
  const b=F.aimB||0,dx=((b&IN.R)?1:0)-((b&IN.L)?1:0),dy=((b&IN.D)?1:0)-((b&IN.U)?1:0);
  if(dy){const l=Math.hypot(dx,dy);return {x:dx/l,y:dy/l}}
  return {x:Math.cos(up)*(dx||F.face),y:-Math.sin(up)}}const r=F.aim*Math.PI/180;return {x:Math.cos(r),y:Math.sin(r)}}
function itemControl(G,F,h,p,dir){ // 손에 아이템을 든 동안 공격 키 처리
 F.icd=F.icd||0;F.atkH=F.atkH||0;if(F.icd>0)F.icd--;
 const down=!!(h&ATK_BITS)||!!(p&ATK_BITS);
 if(F.hold.k==='bomb'){if((p&ATK_BITS)&&F.icd<=0)startThrow(G,F,dir);return} // 폭탄: 누르는 순간부터 던지기 준비
 // 레이저총: 짧게 누르면 붉은 레이저 한 발(꿰뚫음), 꾹 누르면 던져 버리기 준비
 if(down){if(F.atkH>=0)F.atkH++;if(F.atkH>=TOSS_HOLD){F.atkH=-1;startThrow(G,F,dir)}}
 else{
  if(F.atkH>0&&F.icd<=0){const v=aimVec(F,0);if(Math.abs(v.x)>0.15)F.face=v.x>0?1:-1;
   fireLaser(G,F,v);F.hold=null;F.icd=10;F.st='tend';F.lag=14;F.an=0}
  F.atkH=0}
}
function fireLaser(G,F,v){ // 붉은 레이저: 조준 방향으로 즉시 뻗어 나가는 광선, 닿은 상대 모두 맞음
 const L=520,x0=F.x+v.x*18,y0=F.y-33+v.y*18,x1=x0+v.x*L,y1=y0+v.y*L;
 G.events.push({e:'laser',x0,y0,x1,y1});
 for(const T of G.fighters){if(T===F||T.st==='dead'||T.gone)continue;const h=hurtRect(T);
  let hit=false;for(let i=0;i<=52&&!hit;i++){const px=x0+(x1-x0)*i/52,py=y0+(y1-y0)*i/52;if(px>h.x-5&&px<h.x+h.w+5&&py>h.y-5&&py<h.y+h.h+5)hit=true}
  if(!hit)continue;if(T.ctr>0){T.ctr=0;T.inv=Math.max(T.inv,20);shieldStun(G,T,F);continue}if(T.inv>0)continue;
  applyHit(G,F,T,{dmg:16,kb:8.5,kbg:10,ang:Math.round(Math.max(10,Math.min(80,-Math.atan2(v.y,Math.abs(v.x))*180/Math.PI+20)))},v.x>=0?1:-1,T.x,T.y-26,false)}
}
// 던지기: 준비하는 동안 제자리에 멈춤(공중이면 수직 낙하), 방향만 바꿀 수 있고 취소 불가. 오래 누를수록 빨리 날아감
function startThrow(G,F,dir){if(dir)F.face=dir;F.st='throw';F.thrT=0;F.an=0;F.vx=0;F.mv=null}
function stepThrow(G,F,h,dir,act){
 if(dir&&act)F.face=dir;F.vx=0;F.thrT++;
 physics(G,F,GRAV,0);F.vx=0;
 const down=!!(h&ATK_BITS);
 if((!down&&F.thrT>=2)||F.thrT>=90){ // 손을 떼면 던짐 (너무 오래 누르면 자동으로 던짐)
  const k=Math.min(F.thrT,30)/30,spd=7+k*7,v=aimVec(F,0.35);if(Math.abs(v.x)>0.15)F.face=v.x>0?1:-1;
  const it=F.hold?F.hold.k:'bomb',bomb=it==='bomb';
  spawnProj(G,F,{k:bomb?'bomb':'toss',dx:12,dy:-34,vx:0,vy:0,gr:bomb?0.32:0.3,life:150,r:bomb?7:8,dmg:bomb?16:5,kb:bomb?8:3,kbg:bomb?11:3,ang:bomb?50:35});
  const P=G.projs[G.projs.length-1];P.x=F.x+v.x*14;P.y=F.y-34+v.y*14;P.vx=v.x*spd;P.vy=v.y*spd;if(!bomb)P.it=it;
  F.hold=null;F.atkH=0;F.icd=10;F.st='tend';F.lag=12;F.an=0;G.events.push({e:'atk',id:F.id});
 }
}
function useBag(G,F){ // 아이템칸 사용
 const k=F.bag;F.bag=null;
 if(k==='heal'){F.dmg=Math.max(0,F.dmg-20);G.events.push({e:'txt',x:F.x,y:F.y-60,s:'+20',c:'#60ff80'});G.events.push({e:'heal',x:F.x,y:F.y-30})}
 else if(k==='counter'){F.ctr=30;G.events.push({e:'txt',x:F.x,y:F.y-60,s:'에너지 쉴드!',c:'#7ad8ff'})}
}
function shieldStun(G,T,A){
 G.events.push({e:'shield',x:T.x,y:T.y-30});G.events.push({e:'txt',x:T.x,y:T.y-64,s:'에너지 쉴드!',c:'#7ad8ff'});
 if(!A||A.st==='dead'||A.gone)return;
 A.st='hit';A.mv=null;A.mf=0;A.an=0;A.stun=60;A.vx=0;A.vy=Math.min(A.vy,0);A.tum=0;A.lock=null;A.shStun=1;A.thrT=0; // 1초 행동불능 (맞으면 바로 풀림)
 for(const o of G.fighters)if(o.lock&&o.lock.by===A.id){o.lock=null;o.stun=12}
 G.events.push({e:'txt',x:A.x,y:A.y-60,s:'기절!',c:'#ffe066'});
}
function explode(G,P){ // 폭탄 폭발: 주변 모두(던진 사람 제외)
 P.life=0;const A=G.fighters.find(f=>f.id===P.own);
 G.events.push({e:'boom',x:P.x,y:P.y});G.events.push({e:'shake',p:10});
 for(const T of G.fighters){if(T===A||T.st==='dead'||T.gone)continue;const C=CHAR(T);
  const dx=T.x-P.x,dy=(T.y-C.hurt.h/2)-P.y;if(dx*dx+dy*dy>52*52)continue;
  if(T.ctr>0){T.ctr=0;T.inv=Math.max(T.inv,20);shieldStun(G,T,A);continue}
  if(T.inv>0)continue;
  applyHit(G,A||T,T,{dmg:16,kb:8,kbg:11,ang:55},dx>=0?1:-1,T.x,T.y-C.hurt.h/2,false)}
}
function spawnProj(G,F,o){
 G.projs.push({id:++G.pid,k:o.k,own:F.id,x:F.x+o.dx*F.face,y:F.y+o.dy,vx:o.vx*F.face,vy:o.vy,gr:o.gr||0,life:o.life,r:o.r,dmg:o.dmg,kb:o.kb,kbg:o.kbg,ang:o.ang,roll:o.roll||0,re:o.re||0,sp:F.st==='move'&&(F.mv==='sp'||F.mv==='sp2')?1:0,boom:o.boom||0,age:0,hitMap:{},spin:0});
}
const CHAR=F=>CHARS[F.ch];
const hurtRect=F=>{const h=CHAR(F).hurt;return {x:F.x-h.w/2,y:F.y-h.h,w:h.w,h:h.h}};
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function hbRect(F,hb){const x=F.face>0?F.x+hb.x:F.x-hb.x-hb.w;return {x,y:F.y+hb.y,w:hb.w,h:hb.h}}

const KB_ZERO=36; // 체력 0일 때 최소 넉백 (큰 맵은 더 크게)
function applyHit(G,A,T,hb,dirX,hx,hy,melee){
 const CA=CHAR(A),CT=CHAR(T);
 let dmg=hb.dmg*CA.atk/CT.def;
 const pw=melee&&A.pow&&A.st==='move';if(pw)dmg*=2; // 람무아이로 강해진 공격: 데미지 2배
 // 버팀(세르게이 돌진 등): 맞으면 끊기지만 피해가 절반
 if(T.st==='move'&&!hb.lock){const TM=CT.moves[T.mv];if(TM&&TM.armor&&T.mf>=TM.armor[0]&&T.mf<=TM.armor[1]){
  dmg*=0.5;G.events.push({e:'txt',x:T.x,y:T.y-56,s:'버팀!',c:'#bfe8ff'})}}
 T.dmg+=dmg;
 T.shStun=0; // 쉴드 기절 중이면 한 대 맞는 순간 풀림 (기절 시간은 이번 타격 기준으로)
 // 필살기를 맞히면 (미트볼 같은 투사체 포함) 공중 점프 1번과 ↑기술을 다시 쓸 수 있음
 const fromSp=(melee!==false&&A.st==='move'&&(A.mv==='sp'||A.mv==='sp2'))||!!hb.sp;
 if(fromSp){A.jumps=Math.max(A.jumps,1);A.airUp=0;G.sfzT=Math.max(G.sfzT||0,45)} // 필살기가 맞으면 잠깐 시간 정지 (투사체 포함)
 // 필살기 마무리타(붙잡는 타격이 아니고 날려보내는 타격)가 맞으면 후딜 없이 바로 행동 가능
 if(fromSp&&!hb.lock&&!hb.nofin&&hb.k!=='coin'&&A.st==='move'&&(A.mv==='sp'||(A.mv==='sp2'&&hb.sfin)))A.spDone=1; // 초필살은 마무리 일격(sfin)이 맞았을 때만
 const pct=T.dmg/CT.hp*100;
 // 체력이 줄수록 넉백이 가파르게 커짐 (체력이 적을 때 마무리가 잘 되게)
 const r100=Math.min(pct,130)/100;
 let kb=(hb.kb+hb.kbg*r100*(1+0.7*r100))/CT.wt;
 if(hb.fin&&pct>=90)kb=Math.max(kb,(6+12*r100*(1+0.7*r100))/CT.wt); // 마무리 강화(죠지 실크해트): 남은 체력 10% 이하면 멀리 날림
 if(pct>=100)kb*=1.3;
 const zero=pct>=100&&!hb.lock&&(hb.kb>0||hb.kbg>0); // 체력 0: 어떤 공격(약한 공격 포함)이든 크게 날아감
 if(zero)kb=Math.max(kb,KB_ZERO*(STAGE.kz||1)/CT.wt);
 if(pw)kb*=1.15;
 let ang=hb.ang;
 if(hb.air!==undefined&&A.mvAir)ang=hb.air;
 if(zero&&ang>=0&&ang<38)ang=38; // 바닥에 끌리지 않게 비스듬히 위로
 if(ang<0&&T.gr)ang=Math.abs(ang)*0.6;
 const r=ang*Math.PI/180;
 T.vx=Math.cos(r)*kb*dirX;T.vy=-Math.sin(r)*kb;
 if(T.vy<-0.5)T.gr=false;
 // 연속으로 맞는 횟수 (같은 사람에게 기절 중이거나 막 풀린 직후 또 맞으면 +1)
 T.cmb=(T.lastBy===A.id&&(T.st==='hit'||G.frame-T.lastT<24))?(T.cmb||0)+1:0;
 T.st='hit';T.mv=null;T.mf=0;T.an=0;
 // 기절 시간: 체력이 줄수록 서서히 늘지만 최대 40프레임(0.67초)까지만
 T.stun=Math.max(8,Math.min(40,Math.round(6+kb*1.3+pct*0.12)));
 const dec=Math.max(0.5,1-0.15*T.cmb);T.stun=Math.max(6,Math.round(T.stun*dec)); // 연속으로 맞을수록 기절이 짧아짐
 // 이득 프레임: 평타 2대까지는 때린 쪽 이득, 3대째부터는 맞은 쪽이 먼저 풀림 (무한 콤보 방지)
 if(melee&&A.st==='move'&&!hb.lock){const M=CA.moves[A.mv];if(M&&!M.hits.some(h=>h.lock)){const la=M.hits.reduce((a,h)=>Math.max(a,h.f1),0),rem=Math.max(0,la-A.mf)+Math.max(0,M.len-Math.max(A.mf,la))*0.5;const adv=[5,4,0,-3,-5][Math.min(T.cmb,4)];if(kb<9)T.stun=Math.max(6,Math.min(T.stun,Math.ceil(rem)+adv))}}
 T.jumps=Math.max(T.jumps,1);T.airUp=0; // 맞으면 공중 점프 1회와 복귀기를 돌려줌
 // 연타 필살기: 첫 타가 맞으면 상대를 붙잡아 마무리까지 확정
 if(hb.lock){T.lock={by:A.id,mv:A.mv,dx:hb.lock[0],dy:hb.lock[1]};T.vx=T.vy=0;T.stun=999;T.tum=0}
 else T.lock=null;
 T.tum=kb>9?1:0;T.face=-dirX||T.face;
 T.lastBy=A.id;T.lastT=G.frame;
 if(!fromSp)A.gauge=Math.min(GAUGE_MAX,A.gauge+dmg*1.3); // 필살기로 맞히면 게이지가 안 참
 T.gauge=Math.min(GAUGE_MAX,T.gauge+dmg*0.6);
 G.hitstop=Math.max(G.hitstop,Math.min(14,3+Math.floor(hb.dmg/2))+(hb.hs||0)); // hs: 라주 히어로 펀치 등 더 길게 멈추는 연출
 G.events.push({e:'hit',x:hx,y:hy,p:kb,d:dirX,dm:Math.round(dmg)});
}
function checkHits(G,A,src,rect,hb,dirX,key){
 for(const T of G.fighters){
  if(T===A||T.st==='dead'||T.gone)continue;
  if(T.ctr>0){if(hb.gnd&&!T.gr||hb.ao&&T.gr)continue;const hr0=hurtRect(T);if(!overlap(rect,hr0))continue; // 에너지 쉴드: 피해 무시 + 공격한 상대 1초 기절
   T.ctr=0;T.inv=Math.max(T.inv,20);if(src!==A)src.life=0;shieldStun(G,T,A);continue}
  if(T.inv>0)continue;
  if(hb.gnd&&!T.gr)continue; // 땅 위의 상대만 맞는 기술
  if(hb.ao&&T.gr)continue; // 공중 상대만 맞는 기술
  const hr=hurtRect(T);if(!overlap(rect,hr))continue;
  const k=T.id+':'+key,last=src.hitMap[k];
  if(last!==undefined&&(!hb.re||G.frame-last<hb.re))continue;
  src.hitMap[k]=G.frame;
  const hx=(Math.max(rect.x,hr.x)+Math.min(rect.x+rect.w,hr.x+hr.w))/2,hy=(Math.max(rect.y,hr.y)+Math.min(rect.y+rect.h,hr.y+hr.h))/2;
  applyHit(G,A,T,hb,dirX,hx,hy,src===A);
  if(hb.stunF&&T.st==='hit'){T.stun=Math.max(T.stun,hb.stunF);T.vx*=0.15;T.vy=Math.min(T.vy,-1);G.events.push({e:'txt',x:T.x,y:T.y-60,s:'수줍..♡',c:'#ff8ac8'})} // 라주 화환: 잠깐 멈춤
 }
}
function startMove(G,F,id){
 const M=CHAR(F).moves[id];
 F.spDone=0;F.s2t=undefined;F.s2m=null;F.s2x=null;F.s2h=null;
 if(M.up){const b=1<<id;if(F.airUp&b)return;if(!F.gr)F.airUp|=b} // 공중에서 착지 전 1번만
 if(id==='sp'){F.gauge=Math.max(0,F.gauge-100);G.events.push({e:'sp',id:F.id,x:F.x,y:F.y-30});G.hitstop=Math.max(G.hitstop,16)}
 if(id==='sp2'){F.gauge=0;G.events.push({e:'sp2',id:F.id,x:F.x,y:F.y-30});G.hitstop=Math.max(G.hitstop,28)} // 강화 필살기
 F.st='move';F.mv=id;F.mf=0;F.hitMap={};F.an=0;
 if(F.buff>0&&!(F.ch==='somchai'&&id==='2')){F.pow=1;F.buff--}else F.pow=0; // 솜차이 람무아이: 강해진 공격
 if(id!=='sp'&&id!=='sp2')G.events.push({e:'atk',id:F.id});
}
function landCheck(F,prevY){
 if(F.vy<0)return false;
 for(const m of solids())if(F.x>=m.x0-6&&F.x<=m.x1+6&&prevY<=m.y+0.01&&F.y>=m.y){F.y=m.y;return true}
 if(F.drop>0)return false;
 if(F.hD)return false; // 공중에서 ↓를 누르고 있으면 발판을 그냥 통과
for(const p of STAGE.plats)if(F.x>=p.x0&&F.x<=p.x1&&prevY<=p.y+0.01&&F.y>=p.y){F.y=p.y;return true}
 return false;
}
function onGround(F){
 for(const m of solids())if(Math.abs(F.y-m.y)<0.5&&F.x>=m.x0-4&&F.x<=m.x1+4)return true;
 if(F.drop>0)return false;
 for(const p of STAGE.plats)if(Math.abs(F.y-p.y)<0.5&&F.x>=p.x0&&F.x<=p.x1)return true;
 return false;
}
function onPlatOnly(F){return F.gr&&!solids().some(m=>Math.abs(F.y-m.y)<1&&F.x>=m.x0-4&&F.x<=m.x1+4)}

function physics(G,F,grav,drag){
 const prevY=F.y,C=CHAR(F);
 F.vy=Math.min(F.vy+grav,F.st==='hit'?14:(F.ff?FASTFALL:MAXFALL));
 if(drag){F.vx*=drag;if(F.vy<0)F.vy*=0.985}
 F.x+=F.vx;F.y+=F.vy;
 const was=F.gr;
 const landed=landCheck(F,prevY);
 // 본 무대 옆면/아랫면 (위에서 내려온 경우는 착지로 처리, 이미 무대 높이 아래에 있던 경우만 밀어냄)
 const hw=C.hurt.w/2;
 for(const m of solids())if(prevY>m.y+1&&F.y>m.y+2&&F.y-C.hurt.h<m.b&&F.x+hw>m.x0&&F.x-hw<m.x1){
  if(prevY-C.hurt.h>=m.b-2&&F.vy<0){F.y=m.b+C.hurt.h;F.vy=0}
  else if(F.x<(m.x0+m.x1)/2){F.x=m.x0-hw;if(F.st==='hit')F.vx=-Math.abs(F.vx)*0.5;else F.vx=Math.min(F.vx,0)}
  else{F.x=m.x1+hw;if(F.st==='hit')F.vx=Math.abs(F.vx)*0.5;else F.vx=Math.max(F.vx,0)}
 }
 if(landed&&F.gx&&F.st==='hit'){ // 땅에 꽂히면 폭발 (안드류 메테오)
  const g=F.gx;F.gx=null;const A=G.fighters.find(o=>o.id===g.by);F.vy=0;
  applyHit(G,A||F,F,{dmg:g.dmg,kb:g.kb,kbg:g.kbg,ang:g.ang,sp:1},A&&A.x>F.x?-1:1,F.x,F.y-10,false);G.events.push({e:'sfin',th:g.th,x:F.x,y:F.y-10,s:g.s});G.hitstop=Math.max(G.hitstop,22);return}
 if(landed){
  if(F.st==='hit'&&F.vy>5){F.vy=-F.vy*0.45;F.vx*=0.7;F.gr=false;G.events.push({e:'land',x:F.x,y:F.y,p:2})}
  else{
   if(!was&&F.vy>3)G.events.push({e:'land',x:F.x,y:F.y,p:1});
   F.vy=0;F.gr=true;F.jumps=C.jumps-1;F.airUp=0;F.ff=0;F.wj=0;F.wt=0;F.wl=0;
  }
 }else if(F.gr&&!onGround(F)){F.gr=false}
 if(F.drop>0)F.drop--;
}
// 벽 붙기: 본 무대 옆 벽에 공중에서 벽 쪽으로 누르고 있으면 천천히 미끄러짐
// 무한 벽타기 방지: 착지 전까지 벽 점프 WALL_JUMPS번, 붙어있는 시간 WALL_TIME프레임
function wallSide(F){
 const C=CHAR(F),hw=C.hurt.w/2;
 if(!F.gr)for(const m of solids())if(F.y>m.y+6&&F.y-C.hurt.h<m.b-4){
  if(Math.abs(F.x-(m.x0-hw))<1.5)return 1;if(Math.abs(F.x-(m.x1+hw))<1.5)return -1;
 }
 return 0;
}
function wallCheck(F,dir,h){
 if(F.wcd>0)F.wcd--;
 const side=wallSide(F);
 if(!side||dir===-side||(h&IN.D))F.wstk=0; // 한 번 붙으면 방향키를 떼도 붙어 있음: 반대 방향/↓/점프로만 떨어짐
 const ok=side&&(dir===side||F.wstk||F.wl===side)&&dir!==-side&&!(h&IN.D)&&!(F.wcd>0)&&(F.wj||0)<WALL_JUMPS&&(F.wt||0)<WALL_TIME;
 if(ok){if(!F.wl)F.an=0;F.wl=side;F.wstk=1;F.face=side;F.wt=(F.wt||0)+1;F.vx=side*0.6}else{F.wl=0;F.wstk=0}
}
// v1.9: 기술 쓰는 중/후딜 중에도 벽에 닿으면 붙어서 천천히 미끄러짐 (기술이 끝나도 계속 붙어 있음)
function wallStickMove(F){
 const side=wallSide(F);
 if(!side||(F.wt||0)>=WALL_TIME||(F.wj||0)>=WALL_JUMPS){F.mwl=0;return false}
 F.mwl=side;F.wstk=1;F.wt=(F.wt||0)+1;F.ff=0;
 if(F.vy>0.65)F.vy=0.65; // 올라가는 복귀기는 그대로, 떨어지는 건 천천히
 if(F.vx*side>0)F.vx=side*0.3;
 return true;
}
function koCheck(G,F){
 const b=STAGE.blast;
 if(F.x<b.l||F.x>b.r||F.y<b.t||F.y>b.b){
  const sc=STAGE.s||1,ex=Math.max(0,Math.min(W*sc,F.x)),ey=Math.max(0,Math.min(H*sc,F.y-20));
  G.events.push({e:'ko',x:ex,y:ey,id:F.id,dx:F.x<b.l?-1:F.x>b.r?1:0,dy:F.y<b.t?-1:F.y>b.b?1:0});
  const A=F.lastBy>=0&&G.frame-F.lastT<480?G.fighters.find(o=>o.id===F.lastBy&&o!==F):null;
  if(A)A.score+=1; // 처치 기록(승부에는 안 씀)
  F.stock=Math.max(0,F.stock-1);if(F.stock<=0)F.out=true; // 목숨 하나 잃음, 0이면 탈락
  F.hold=null;F.ctr=0;F.gx=null;F.frz=0;F.pz=null;
  F.st='dead';F.dead=75;F.mv=null;F.vx=F.vy=0;F.lastBy=-1;F.lock=null;
 }
}
function respawn(F){
 F.buff=0;F.pow=0;
 const C=CHAR(F);
 const sc=STAGE.s||1;F.x=STAGE.sp?STAGE.sp[F.slot%STAGE.sp.length]:(STAGE.main.x0+STAGE.main.x1)/2+(F.slot%2?-36:36)*(F.slot>>1?2:1)*sc;F.y=groundAt(F.x)-290*sc;F.vx=0;F.vy=0;F.st='air';F.gr=false;F.inv=120;F.dmg=0;F.jumps=C.jumps-1;F.airUp=0;F.wj=0;F.wt=0;F.wl=0;F.mv=null;F.an=0;
}

function stepFighter(G,F,inp){
 const C=CHAR(F),h=inp.held,p=inp.pressed;
 if(F.gone)return;
 if(F.st==='dead'){if(F.out)return;if(--F.dead<=0)respawn(F);return}
 F.hD=!!(h&IN.D)&&F.st==='air';
 F.aim=inp.aim;F.aimB=h&(IN.L|IN.R|IN.U|IN.D);
 if(F.inv>0)F.inv--;
 if(F.ctr>0)F.ctr--;
 F.an++;
 const act=G.phase==='fight';
 const dir=((h&IN.R)?1:0)-((h&IN.L)?1:0);
 if(F.st==='hit'&&F.lock){
  const A=G.fighters.find(o=>o.id===F.lock.by);
  if(!A||A.st!=='move'||A.mv!==F.lock.mv){F.lock=null;F.stun=18}
  else{F.x=A.x+A.face*F.lock.dx;F.y=A.y+F.lock.dy;F.vx=F.vy=0;F.gr=false;F.face=-A.face;koCheck(G,F);return}
 }
 if(F.st==='throw'){if(!F.hold){F.st=F.gr?'idle':'air'}else{stepThrow(G,F,h,dir,act);koCheck(G,F);return}}
 if(F.st==='tend'){F.lag--;physics(G,F,GRAV,0);F.vx*=0.8;if(F.lag<=0)F.st=F.gr?'idle':'air';koCheck(G,F);return}
 if(F.st==='hit'&&F.frz>0){F.frz--;if(!F.frz)F.pz=null;F.vx=0;F.vy=0;F.stun=Math.max(F.stun,2);F.an++;koCheck(G,F);return} // 초필살로 그 자리에 묶임
 if(F.st==='hit'){
  F.stun--;F.wl=0;
  physics(G,F,HITGRAV,0.95);
  if(F.gr)F.vx*=0.8;
  if(F.stun<=0){F.st=F.gr?'idle':'air';F.tum=0}
 }else if(F.st==='move'){
  const M=C.moves[F.mv];F.mf++;
  if(M.inv&&F.mf>=M.inv[0]&&F.mf<=M.inv[1])F.inv=Math.max(F.inv,1);
  // 기술이 맞았으면 마지막 공격 판정 뒤 후딜이 2배 빨리 끝남 (잡기/연타 고정 기술 제외)
  if(M._la===undefined){M._la=M.hits.reduce((a,h)=>Math.max(a,h.f1),0);M._lk=M.hits.some(h=>h.lock)}
  if(!M._lk&&M.hits.length&&F.mf>M._la+1&&F.mf<M.len-1&&Object.keys(F.hitMap).length)F.mf++;
  if(M.fx)M.fx(F,F.mf,G);
  if(!F.gr&&act)F.vx+=dir*0.15;
  physics(G,F,GRAV,0);
  if(F.gr||Math.abs(F.vx)>C.spd*1.1)F.vx*=0.88;else F.vx*=0.99; // 공중 돌진도 땅에서와 같은 거리만 가게
  const mx=C.spd*1.0;if(!F.gr&&Math.abs(F.vx)>Math.max(mx,10))F.vx*=0.95;
  const onW=!M.hits.some(h=>h.lock)&&wallStickMove(F);
  // 벽에 붙은 채로 마지막 공격 판정이 끝났으면 후딜 없이 벽 붙기로 (필살기 제외)
  if(onW&&F.mv!=='sp'&&F.mv!=='sp2'&&!M.up&&M.hits.length&&F.mf>M._la+1){F.st='air';F.mv=null;F.wl=F.mwl;F.face=F.mwl;F.an=0;koCheck(G,F);return}
  for(const hb of M.hits)if(F.mf>=hb.f0&&F.mf<=hb.f1)checkHits(G,F,F,hbRect(F,hb),hb,F.face,hb.g);
  // 연타 필살기: 첫 타가 빗나가면 후속타 없이 후딜레이
  if(M.whiff&&F.mf===M.whiff.at&&!Object.keys(F.hitMap).length){F.st='lag';F.lag=M.whiff.lag;F.an=0;F.inv=0;G.events.push({e:'txt',x:F.x,y:F.y-50,s:'헛침!',c:'#9ab0c8'})}
  else if((F.mv==='sp'||F.mv==='sp2')&&F.spDone){F.spDone=0;F.jumps=Math.max(F.jumps,1);F.airUp=0;F.st=F.gr?'idle':'air';F.mv=null}
  else if(F.mf>=M.len){if((F.mv==='sp'||F.mv==='sp2')&&!F.gr&&Object.keys(F.hitMap).length){F.jumps=Math.max(F.jumps,1);F.airUp=0} // 필살기 맞힌 뒤 공중이면 복귀용 점프 돌려줌
   F.st=F.gr?'idle':'air';F.mv=null;if(F.mwl&&!F.gr){F.wl=F.mwl;F.face=F.mwl}}
 }else if(F.st==='emote'){ // 세레머니 춤: 다른 키를 누르면 바로 멈춤
  physics(G,F,GRAV,0);F.vx*=0.7;
  if(--F.emT<=0||!F.gr||(act&&(h&~IN.EM)))F.st=F.gr?'idle':'air';
 }else if(F.st==='lag'){
  F.lag--;
  physics(G,F,GRAV,0);
  if(F.gr)F.vx*=0.8;else F.vx*=0.97;
  if(wallStickMove(F)){F.st='air';F.mv=null;F.lag=0;F.wl=F.mwl;F.face=F.mwl;F.an=0} // 헛친 후딜도 벽에 닿으면 바로 벽 붙기
  else if(F.lag<=0){F.st=F.gr?'idle':'air';F.mv=null}
 }else{
  if(act){
   if(F.gr){
    if(dir){F.vx+=(dir*C.spd-F.vx)*0.35;F.face=dir}else F.vx*=0.7;
   }else{
    if(dir){F.vx+=dir*0.32;const lim=C.spd*0.95;if(Math.abs(F.vx)>lim)F.vx*=0.94;if(!F.wl)F.face=dir}else F.vx*=0.985; // 공중에서도 좌우 방향 전환
   }
   if((p&IN.J)&&F.wl&&!F.gr){ // 벽 점프 (공중에 있는 동안 최대 WALL_JUMPS번)
    F.vy=-C.jump*0.95;F.vx=-F.wl*2.2;F.face=-F.wl;F.ff=0;F.wj=(F.wj||0)+1;F.wl=0;F.wcd=8;
    G.events.push({e:'djump',x:F.x,y:F.y});
   }else if(p&IN.J){
    if(F.gr){F.vy=-C.jump;F.gr=false;G.events.push({e:'jump',x:F.x,y:F.y})}
    else if(F.jumps>0){F.jumps--;F.vy=-C.jump*0.9;F.ff=0;if(dir)F.vx=dir*C.spd*0.8;G.events.push({e:'djump',x:F.x,y:F.y})}
   }
   F.dh=(h&IN.D)?(F.dh||0)+1:0;
   if(F.dh===5&&onPlatOnly(F)){F.drop=12;F.gr=false;F.y+=1}
   if((h&IN.D)&&!F.gr){F.ff=1;if(p&IN.D)F.vy=Math.max(F.vy,5)}
   if((p&IN.IT)&&F.bag)useBag(G,F);
   if((p&IN.SP)&&F.gauge>=100){if(dir)F.face=dir;startMove(G,F,F.gauge>=GAUGE_MAX?'sp2':'sp')} // 게이지 2칸 꽉 차면 무조건 초필살 (아이템을 들고 있어도 필살기는 나감)
   else if(F.hold)itemControl(G,F,h,p,dir); // 아이템을 들고 있으면 기술 대신 아이템
   else if(p&IN.AT){ // 간단 조작: 공격 버튼 + 방향
    const id=(h&IN.U)?4:(h&IN.D)?2:dir?3:1;
    if(dir)F.face=dir;startMove(G,F,id);
   }
   else for(const [bit,id] of [[IN.A1,1],[IN.A2,2],[IN.A3,3],[IN.A4,4]])if(p&bit){if(dir)F.face=dir;startMove(G,F,id);break}
  }else F.vx*=0.7;
  if((p&IN.EM)&&F.gr&&F.st!=='move'){F.st='emote';F.an=0;F.emT=180;F.vx=0;G.events.push({e:'txt',x:F.x,y:F.y-58,s:C.cheer||'♪',c:C.col.main})}
  if(F.st==='emote'){physics(G,F,GRAV,0);koCheck(G,F);return}
  if(F.st==='throw'){F.vx=0}
  else if(F.st!=='move'){
   if(F.wl){F.vy=Math.min(F.vy,0.15);F.ff=0} // 벽에서는 천천히 (한 프레임 0.65px)
   physics(G,F,GRAV,0);
   F.st=F.gr?(Math.abs(F.vx)>0.4&&dir&&act?'run':'idle'):'air';
   wallCheck(F,act?dir:0,h);
  }else F.wl=0;
 }
 koCheck(G,F);
}
function stepProjs(G){
 for(const P of G.projs){
  P.life--;P.vy+=P.gr;P.x+=P.vx;P.y+=P.vy;P.spin+=P.vx*0.12;
  if(P.roll){
   for(const m of solids())if(P.x>=m.x0&&P.x<=m.x1&&P.y+P.r>=m.y&&P.y+P.r-P.vy<=m.y+1){P.y=m.y-P.r;P.vy=P.vy>2?-P.vy*0.35:0}
  }
  // 피자는 본 무대(바닥/옆벽)에 닿으면 터짐 - 땅을 통과하지 않음
  if(P.k==='pizza'||P.k==='coin'||P.k==='bill'||P.k==='goldbar'){const m=solids().find(m=>P.x+P.r>m.x0&&P.x-P.r<m.x1&&P.y+P.r>m.y&&P.y-P.r<m.b);if(m&&P.x+P.r>m.x0&&P.x-P.r<m.x1&&P.y+P.r>m.y&&P.y-P.r<m.b){P.life=0;G.events.push({e:'land',x:P.x,y:Math.max(m.y,P.y),p:P.k==='goldbar'?3:1});if(P.k==='goldbar'){G.events.push({e:'shake',p:8});G.events.push({e:'wave',x:P.x,y:m.y,r:50,c:'#ffd040'})}continue}}
  if(P.k==='cracker'&&P.vy===0)P.vx*=0.8; // 폭죽은 바닥에서 멈춤
  if(P.k==='cracker'&&!P.arm&&P.life%9===0)G.events.push({e:'cpop',x:P.x+(Math.random()-0.5)*20,y:P.y-4,s:1});
  if(P.k==='bill')P.vx=Math.sin((P.age=(P.age||0)+1)*0.15)*1.2; // 지폐: 하늘하늘 흔들리며 떨어짐
  if(P.k==='mbar'){ // 칼리드 초필살: 초대형 금괴
   const touch=G.fighters.some(T=>T.id!==P.own&&T.st!=='dead'&&!T.gone&&overlap({x:P.x-P.r,y:P.y-P.r,w:P.r*2,h:P.r*2},hurtRect(T)));
   const ground=P.vy>0&&solids().some(m=>P.x>=m.x0-P.r&&P.x<=m.x1+P.r&&P.y+P.r*0.6>=m.y&&P.y<m.b);
   if(touch||ground||P.life<=1){P.life=0;const A=G.fighters.find(f=>f.id===P.own);G.events.push({e:'goldburst',x:P.x,y:P.y});G.events.push({e:'wave',x:P.x,y:P.y+P.r,r:110,c:'#ffd040'});
    let hit=0;for(const T of G.fighters){if(T===A||T.st==='dead'||T.gone||T.inv>0)continue;const dx=T.x-P.x,dy=(T.y-25)-P.y;if(dx*dx+dy*dy>90*90)continue;
     if(T.ctr>0){T.ctr=0;shieldStun(G,T,A);continue}
     applyHit(G,A||T,T,{dmg:P.dmg,kb:P.kb,kbg:P.kbg,ang:P.ang,sp:1},dx>=0?1:-1,T.x,T.y-25,false);hit=1}
    if(hit){G.events.push({e:'sfin',th:'money',x:P.x,y:P.y,s:'잭팟!!'});G.hitstop=Math.max(G.hitstop,20)}else G.events.push({e:'shake',p:12});
    continue}
  }
  if(P.k==='bpalm'){ // 아난다 초필살: 천천히 날아가는 황금 여래신장. 닿으면 붙어서 5프레임마다 도트 피해, 10번 맞으면 마무리 (끝날 때 붙어 있어도 마무리)
   const A=G.fighters.find(f=>f.id===P.own);P.hc=P.hc||{};P.ht=P.ht||{};const NT=10,box={x:P.x-40,y:P.y-50,w:80,h:100};
   const end=P.life<=1||P.x<STAGE.blast.l||P.x>STAGE.blast.r;if(end)P.life=0;
   for(const T of G.fighters){if(T.id===P.own||T.st==='dead'||T.gone)continue;let c=P.hc[T.id]||0;if(c<0)continue;
    if(c===0){if(end||!overlap(box,hurtRect(T)))continue;if(T.ctr>0){T.ctr=0;T.inv=Math.max(T.inv,20);shieldStun(G,T,A||T);P.hc[T.id]=-1;continue}if(T.inv>0)continue}
    else{T.x+=P.vx;T.x+=((P.x+Math.sign(P.vx)*4)-T.x)*0.15;T.vx=0;T.vy=0}
    if(!end&&(P.ht[T.id]=(P.ht[T.id]||0)-1)>0)continue;P.ht[T.id]=5;c++;P.hc[T.id]=c;
    const d=P.vx>=0?1:-1;
    if(c<NT&&!end){applyHit(G,A||T,T,{dmg:2.5,kb:0,kbg:0,ang:0,sp:1,nofin:1},d,T.x,T.y-26,false);T.lock=null;T.st='hit';T.mv=null;T.frz=10;T.vx=0;T.vy=0;G.events.push({e:'palm',x:P.x+d*28,y:T.y-20-(c%3)*8,d})}
    else{P.hc[T.id]=-1;T.frz=0;applyHit(G,A||T,T,{dmg:16,kb:13.5,kbg:16,ang:45,sp:1,sfin:1},d,T.x,T.y-26,false);G.events.push({e:'palm',x:P.x+d*20,y:T.y-30,d,big:1});G.events.push({e:'sfin',th:'zen',x:T.x,y:T.y-30,s:'해탈!!'});G.hitstop=Math.max(G.hitstop,24)}}
   continue}
  if(P.k==='gpizza'){ // 베니토 초필살: 하늘에서 떨어지는 거대 피자
   const touch=G.fighters.some(T=>T.id!==P.own&&T.st!=='dead'&&!T.gone&&overlap({x:P.x-P.r,y:P.y-P.r,w:P.r*2,h:P.r*2},hurtRect(T)));
   const ground=P.vy>0&&solids().some(m=>P.x>=m.x0-P.r&&P.x<=m.x1+P.r&&P.y+P.r*0.5>=m.y&&P.y<m.b);
   if(touch||ground||P.life<=1){P.life=0;const A=G.fighters.find(f=>f.id===P.own);G.events.push({e:'sfin',th:'cheese',x:P.x,y:P.y,s:'맘마미아!!'});G.hitstop=Math.max(G.hitstop,20);
    for(const T of G.fighters){if(T===A||T.st==='dead'||T.gone||T.inv>0)continue;const dx=T.x-P.x,dy=(T.y-25)-P.y;if(dx*dx+dy*dy>100*100)continue;
     if(T.ctr>0){T.ctr=0;shieldStun(G,T,A);continue}
     applyHit(G,A||T,T,{dmg:30,kb:12.5,kbg:16,ang:72,sp:1},dx>=0?1:-1,T.x,T.y-25,false)}
    continue}
  }
  if(P.k==='bomb'||P.k==='bullet'||P.k==='toss'){ // 아이템 투사체
   const ground=[...solids(),...(P.k==='bullet'?[]:STAGE.plats)].some(m=>P.x>=m.x0&&P.x<=m.x1&&P.y+P.r>=m.y&&P.y-P.r<(m.b||m.y+6));
   if(P.k==='bomb'){const hitF=G.fighters.some(T=>T.id!==P.own&&T.st!=='dead'&&!T.gone&&overlap({x:P.x-P.r,y:P.y-P.r,w:P.r*2,h:P.r*2},hurtRect(T)));
    if(hitF||ground||P.life<=1){explode(G,P);continue}}
   else if(ground){P.life=0;G.events.push({e:'land',x:P.x,y:P.y,p:1});continue}
  }
  const A=G.fighters.find(f=>f.id===P.own);
  if(P.boom&&A){ // 부메랑: 잠깐 날아간 뒤 주인에게 되돌아옴, 주인 손에 닿으면 사라짐
   P.age++;if(P.age>14){const tx=A.x,ty=A.y-30;P.vx+=Math.sign(tx-P.x)*0.6;P.vx=Math.max(-7,Math.min(7,P.vx));P.vy=(ty-P.y)*0.1;
    if(Math.abs(tx-P.x)<14&&Math.abs(ty-P.y)<26){P.life=0;continue}}else P.vx*=0.96}
  if(P.arm>0){P.arm--;if(!P.arm)G.events.push({e:'cpop',x:P.x,y:P.y})}
  else if(A){const rect={x:P.x-P.r,y:P.y-P.r,w:P.r*2,h:P.r*2};checkHits(G,A,P,rect,P,P.vx>=0?1:-1,'p'+P.id);if((P.k==='pizza'||P.k==='cactus'||P.k==='slash'||P.k==='scarab'||P.k==='coin'||P.k==='bill'||P.k==='bullet'||P.k==='toss'||P.k==='lotus')&&Object.keys(P.hitMap).length)P.life=0}
  if(P.y>STAGE.blast.b||P.x<STAGE.blast.l||P.x>STAGE.blast.r)P.life=0;
 }
 G.projs=G.projs.filter(P=>P.life>0);
}
// inputs: {id:{held,pressed}}
function step(G,inputs){
 if(G.phase==='over')return;
 if(G.hitstop>0){G.hitstop--;return}
 G.frame++;G.pt++;
 // 필살기/초필살이 맞는 동안은 시간 정지: 남은 시간, 움직이는 발판, 아이템(생성/낙하)이 멈춤
 if(G.sfzT>0)G.sfzT--;
 G.sfz=G.phase==='fight'&&(G.sfzT>0||G.fighters.some(F=>(F.st==='move'&&(F.mv==='sp'||F.mv==='sp2')&&Object.keys(F.hitMap).length)||(F.st==='hit'&&(F.frz>0||(F.lock&&(F.lock.mv==='sp'||F.lock.mv==='sp2'))))))?1:0;
 if(!G.sfz){G.pf++;movePlats(G)}
 const none={held:0,pressed:0};
 if(G.phase==='intro'&&G.pt>=INTRO){G.phase='fight';G.pt=0;G.events.push({e:'fight'})}
 if(G.phase==='fight'){
  if(!G.sfz)G.timer--;
  const alive=G.fighters.filter(f=>!f.gone&&!f.out);
  if(G.timer<=0||alive.length<2)endRound(G);
 }
 if(G.phase==='outro'&&G.pt>=OUTRO){
  const best=Math.max(...Object.values(G.roundWins));
  if(best>=WIN_ROUNDS||G.fighters.filter(f=>!f.gone).length<2){G.phase='over';G.winner=G.fighters.filter(f=>!f.gone).sort((a,b)=>G.roundWins[b.id]-G.roundWins[a.id])[0].id;G.events.push({e:'over'});return}
  G.round++;G.phase='intro';G.pt=0;G.timer=ROUND_SEC*60;placeFighters(G);
 }
 for(const F of G.fighters)stepFighter(G,F,inputs[F.id]||none);
 stepProjs(G);
 if(!G.sfz)stepItems(G);
}
function endRound(G){
 G.phase='outro';G.pt=0;
 const alive=G.fighters.filter(f=>!f.gone);
 const top=Math.max(...alive.map(f=>f.stock)); // 남은 목숨이 가장 많은 사람
 const best=alive.filter(f=>f.stock===top);
 let w=null;
 if(best.length===1)w=best[0];
 else{ // 동점이면 받은 피해가 적은 쪽
  const lost=f=>f.st==='dead'?0:f.dmg/CHAR(f).hp; // 죽어서 부활 대기 중이면 목숨은 이미 잃었고 체력은 가득 찬 상태로 계산
  const lo=Math.min(...best.map(lost));const b2=best.filter(f=>lost(f)===lo);if(b2.length===1)w=b2[0];
 }
 if(alive.length===1)w=alive[0];
 const live=alive.filter(f=>!f.out);if(live.length===1)w=live[0];
 G.roundWinner=w?w.id:-1;
 if(w)G.roundWins[w.id]++;
 G.events.push({e:'roundEnd',w:G.roundWinner});
}
// 네트워크 전송용 상태
function snapshot(G){
 const r=v=>Math.round(v*10)/10;
 return {sg:G.stage,fr:G.frame,pf:G.pf,sfz:G.sfz,rd:G.round,ph:G.phase,pt:G.pt,tm:G.timer,rw:G.roundWins,w:G.winner,rwn:G.roundWinner,hs:G.hitstop,
  f:G.fighters.map(F=>({lag:F.lag,id:F.id,name:F.name,ch:F.ch,slot:F.slot,x:r(F.x),y:r(F.y),vx:r(F.vx),vy:r(F.vy),face:F.face,gr:F.gr,st:F.st,mv:F.mv,mf:F.mf,an:F.an,dmg:r(F.dmg),gauge:Math.round(F.gauge),score:F.score,stock:F.stock,out:F.out,inv:F.inv,stun:F.stun,tum:F.tum,gone:F.gone,mvAir:F.mvAir,wl:F.wl,buff:F.buff||0,pow:F.pow||0,hold:F.hold?F.hold.k:null,ammo:F.hold?F.hold.ammo:0,bag:F.bag||null,ctr:F.ctr||0,thrT:F.st==='throw'?F.thrT:0,pz:F.st==='hit'?(F.pz||null):null})),
  it:G.items.map(I=>({id:I.id,k:I.k,x:Math.round(I.x),y:Math.round(I.y)})),
  p:G.projs.map(P=>({id:P.id,k:P.k,own:P.own,x:r(P.x),y:r(P.y),r:P.r,spin:r(P.spin),vx:r(P.vx),it:P.it})),
  ev:G.events};
}
function viewOf(G){ // 로컬/방장도 같은 모양으로 그림
 return {fr:G.frame,pf:G.pf,sfz:G.sfz,rd:G.round,ph:G.phase,pt:G.pt,tm:G.timer,rw:G.roundWins,w:G.winner,rwn:G.roundWinner,hs:G.hitstop,f:G.fighters,p:G.projs,it:G.items};
}
if(typeof module!=='undefined')module.exports={newGame,step,snapshot,IN,STAGES,solids,overSolid};
