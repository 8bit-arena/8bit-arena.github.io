let RV=null;
// ===== 픽셀 렌더러: 관절 포즈 → 픽셀 팔다리, 이펙트, HUD =====
const SLOT_COL=['#ff4d4d','#4d8dff','#3ddc6a','#ffd23c'];
const OL='#160f1e';
const D2R=Math.PI/180;
function shade(hex,amt){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(amt<0?v*(1+amt):v+(255-v)*amt)));return '#'+((1<<24)|(f(r)<<16)|(f(g)<<8)|f(b)).toString(16).slice(1)}
for(const id of CHAR_IDS){const c=CHARS[id].col;c.dark={};for(const k in c)if(typeof c[k]==='string'&&c[k][0]==='#')c.dark[k]=shade(c[k],-0.3)}

// --- 픽셀 그리기 도구 ---
function seg(ctx,x0,y0,x1,y1,w,col){
 ctx.fillStyle=col;const dx=x1-x0,dy=y1-y0,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)));const o=Math.floor(w/2);
 for(let i=0;i<=n;i++){const t=i/n;ctx.fillRect(Math.round(x0+dx*t)-o,Math.round(y0+dy*t)-o,w,w)}
}
function disc(ctx,cx,cy,r,col){
 ctx.fillStyle=col;cx=Math.round(cx);cy=Math.round(cy);
 for(let y=-r;y<=r;y++){const w=Math.round(Math.sqrt(Math.max(0,r*r-y*y)));ctx.fillRect(cx-w,cy+y,w*2+1,1)}
}
function rect(ctx,x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),w,h)}

// --- 포즈 계산 ---
const ease=t=>t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function lerpPose(a,b,t){const o={};for(const k of POSE_KEYS)o[k]=a[k]+(b[k]-a[k])*t;o.flip=b.flip&&t>0.5?b.flip:a.flip;o.butt=t>0.5?b.butt:a.butt;return o}
function movePose(M,f){
 const kf=M.kf;
 if(f<=kf[0][0])return kf[0][1];
 for(let i=1;i<kf.length;i++){
  if(f<=kf[i][0]){const [f0,p0]=kf[i-1],[f1,p1]=kf[i];const t=(f-f0)/Math.max(1,f1-f0);
   // 휘두르는 순간(짧은 구간)은 빠르게, 긴 구간은 부드럽게
   const e=f1-f0<=3?Math.min(1,t*1.3):ease(t);
   const o=lerpPose(p0,p1,e);o.flip=t>=0.5?p1.flip:p0.flip;o.butt=t>=0.5?p1.butt:p0.butt;return o}
 }
 return kf[kf.length-1][1];
}
// 세레머니 춤 (나라별)
function emotePose(ch,a){
 const S=Math.sin,b=a*0.15,s=S(b),c=Math.cos(b),q=S(a*0.3);
 if(ch==='andrew'){ // 텍사스: 한 손으로 올가미를 머리 위에서 돌리며 골반 흔들기
  return P({lean:4+s*6,head:-6,fa1:165+S(a*0.35)*20,fa2:175+Math.cos(a*0.35)*40,ba1:40,ba2:150,fl1:20+s*12,fl2:-10,bl1:-20+s*12,bl2:-15});
 }
 if(ch==='harin'){ // K-팝: 좌우로 스텝하며 손가락 하트, 박자마다 포인트 안무
  const beat=Math.floor(a/20)%4;
  if(beat===3)return P({lean:-5,head:-10,fa1:150,fa2:200,ba1:150,ba2:160,fl1:25,fl2:-5,bl1:-15,bl2:-30});
  return P({lean:s*8,head:s*10,fa1:100+q*30,fa2:160,ba1:80-q*30,ba2:160,fl1:15+Math.max(0,s)*40,fl2:-10-Math.max(0,s)*40,bl1:-15+Math.min(0,s)*40,bl2:-10+Math.min(0,s)*40});
 }
 if(ch==='benito'){ // 타란텔라: 두 손 번쩍 들고 번갈아 발 차기 + 셰프 키스
  const beat=Math.floor(a/24)%3;
  if(beat===2)return P({lean:10,head:-8,fa1:150,fa2:60,ba1:20,ba2:100,fl1:16,fl2:-4,bl1:-16,bl2:-10});
  return P({lean:-4,fa1:160+q*15,fa2:170,ba1:150-q*15,ba2:165,fl1:20+Math.max(0,q)*70,fl2:-5,bl1:-20+Math.min(0,q)*-70*0,bl2:-10+Math.min(0,q)*-30});
 }
 if(ch==='sergei'){ // 코사크 춤: 팔짱 끼고 쪼그려 앉아 다리를 번갈아 앞으로 뻗기
  const k=q>0;
  return P({lean:5,head:0,fa1:70,fa2:-80,ba1:70,ba2:-70,fl1:k?80:120,fl2:k?82:-50,bl1:k?120:80,bl2:k?-50:82});
 }
 if(ch==='kimura'){ // 봉오도리: 두 손을 머리 위에서 번갈아 흔들며 옆걸음, 박자마다 박수
  const beat=Math.floor(a/30)%2;
  if(beat&&a%30<8)return P({lean:8,fa1:95,fa2:110,ba1:95,ba2:70,fl1:16,fl2:-4,bl1:-16,bl2:-10});
  return P({lean:s*6,head:s*-8,fa1:140+s*30,fa2:170+s*30,ba1:140-s*30,ba2:170-s*30,fl1:16+s*15,fl2:-6,bl1:-16+s*15,bl2:-10});
 }
 if(ch==='rodrigo'){ // 플라멩코: 두 팔을 머리 위로 둥글게, 뒤꿈치로 바닥을 번갈아 구르고 박자마다 박수
  const beat=Math.floor(a/16)%4;
  if(beat===3)return P({lean:-8,head:-10,fa1:120,fa2:200,ba1:120,ba2:200,fl1:30,fl2:-10,bl1:-20,bl2:-10});
  return P({lean:-10+s*4,head:-12,fa1:165+s*10,fa2:230,ba1:150-s*10,ba2:220,fl1:q>0?45:10,fl2:q>0?-40:-5,bl1:q>0?-10:-35,bl2:q>0?-5:-45});
 }
 if(ch==='george'){ // 티타임: 찻잔을 들어 한 모금, 박자마다 모자를 살짝 들며 정중하게 인사
  const beat=Math.floor(a/40)%2;
  if(beat)return P({lean:30+Math.max(0,s)*10,head:10,fa1:150,fa2:175,ba1:-10,ba2:60,fl1:10,fl2:-6,bl1:-10,bl2:-10});
  return P({lean:-2,head:-6+q*4,fa1:70,fa2:160+q*10,ba1:30,ba2:90,fl1:12,fl2:-4,bl1:-12,bl2:-10});
 }
 if(ch==='cleo'){ // 이집트 벽화 춤: 팔을 각지게 꺾고 목을 좌우로, 옆걸음
  const k=q>0;
  return P({lean:0,head:k?8:-8,fa1:k?90:-90,fa2:k?180:0,ba1:k?-90:90,ba2:k?0:180,fl1:16+s*14,fl2:-6,bl1:-16+s*14,bl2:-10});
 }
 if(ch==='khalid'){ // 돈 뿌리기: 양손을 번갈아 머리 위로 휘저으며 지폐를 뿌리고 어깨를 들썩임
  return P({lean:-4+s*3,head:-8,fa1:150+s*25,fa2:200+s*20,ba1:150-s*25,ba2:200-s*20,fl1:14,fl2:-4,bl1:-14,bl2:-10});
 }
 if(ch==='somchai'){ // 와이크루: 두 손 모아 합장하며 인사, 이어서 한 발 들고 새처럼 팔을 펼치는 의식 춤
  const beat=Math.floor(a/45)%2;
  if(beat)return P({lean:-5+s*4,fa1:120+s*10,fa2:100,ba1:-100,ba2:-80,fl1:90,fl2:0,bl1:-10,bl2:-10});
  return P({lean:20+Math.max(0,s)*15,head:10,fa1:150,fa2:210,ba1:150,ba2:210,fl1:16,fl2:-6,bl1:-16,bl2:-10});
 }
 if(ch==='carlos'){ // 마리아치: 기타를 치며 좌우로 스텝, 박자마다 '아이아이아이' 하고 고개를 젖힘
  const beat=Math.floor(a/24)%4;
  return P({lean:beat===3?-14:s*5,head:beat===3?-20:0,fa1:60+q*20,fa2:120,ba1:40,ba2:150,fl1:16+Math.max(0,s)*30,fl2:-6-Math.max(0,s)*30,bl1:-16+Math.min(0,s)*30,bl2:-10+Math.min(0,s)*30});
 }
 if(ch==='zorp'){ // 외계인 인사: 한 손을 들어 손가락을 벌리고 흔들며 둥실둥실
  return P({lean:s*6,head:s*-10,fa1:160+q*10,fa2:150+q*30,ba1:-30,ba2:-60,fl1:20+s*10,fl2:-20,bl1:-20+s*10,bl2:-20});
 }
 if(ch==='wei'){ // 쿵후 인사: 주먹을 손바닥에 대고 인사했다가, 학 자세(한 발 들고 팔 펼치기)로 바꿈
  const beat=Math.floor(a/40)%2;
  if(beat)return P({lean:-4,head:-4,fa1:150+s*10,fa2:60,ba1:-130,ba2:-160,fl1:95,fl2:-20,bl1:-6,bl2:-6});
  return P({lean:14+Math.max(0,s)*10,head:8,fa1:100,fa2:170,ba1:100,ba2:190,fl1:16,fl2:-6,bl1:-16,bl2:-10});
 }
 if(ch==='ananda'){ // 명상: 가부좌를 틀고 합장한 채 둥실둥실, 박자마다 고개 숙여 인사
  const beat=Math.floor(a/60)%2;
  return P({lean:beat?10:-4,head:beat?14:-6,fa1:60,fa2:150,ba1:60,ba2:150,fl1:80,fl2:-80,bl1:80,bl2:-100});
 }
 return P({fa1:160+s*20,fa2:170,ba1:160-s*20,ba2:170});
}
function poseOf(F,t){
 const C=CHARS[F.ch];
 if(F.st==='move'&&C.moves[F.mv])return movePose(C.moves[F.mv],F.mf);
 const a=F.an;
 if(F.st==='emote')return emotePose(F.ch,a);
 if(F.st==='throw'){ // 아이템 던지기 준비: 팔을 뒤로 젖힘 (오래 누를수록 더 크게, 떨림)
  const k=Math.min(1,(F.thrT||0)/60),sh=k>0.6?Math.sin(a*1.5)*2:0;
  return P({lean:-8-14*k+sh,head:-4,fa1:-95-55*k,fa2:-120-50*k,ba1:55,ba2:95,fl1:32,fl2:-8,bl1:-30,bl2:-24});
 }
 if(F.st==='tend')return P({lean:18,fa1:105,fa2:100,ba1:-25,ba2:-15,fl1:20,fl2:-10,bl1:-35,bl2:-30}); // 던진 직후
 if(F.st==='lag'){ // 헛친 뒤 숨 고르는 자세
  const b=Math.sin(a*0.2)*3;
  return P({lean:30+b,head:18,fa1:8,fa2:12,ba1:-6,ba2:4,fl1:28,fl2:-22,bl1:-22,bl2:-32});
 }
 if(F.st==='hit'&&F.pz==='sit')return P(SP2_POSE.sit); // 죠지 초필살: 티 테이블에 앉음
 if(F.st==='hit'&&F.pz==='wrap')return P({lean:0,head:0,fa1:6,fa2:2,ba1:-6,ba2:-2,fl1:3,fl2:0,bl1:-3,bl2:0}); // 클레오 초필살: 붕대에 묶임
 if(F.st==='hit'){
  const s=Math.sin(a*0.6);
  return P({lean:-25,fa1:150+20*s,fa2:175,ba1:-140-20*s,ba2:-170,fl1:40+10*s,fl2:-30,bl1:-40,bl2:-60,head:-15,rot:F.tum?(a*24*(F.face>0?-1:1)):-12});
 }
 if(F.st==='run'||(F.gr&&Math.abs(F.vx)>0.6&&F.st!=='idle')){
  const sp=Math.abs(F.vx)/C.spd,ph=a*0.32*Math.max(0.6,sp*1.1),s=Math.sin(ph),c=Math.cos(ph);
  return P({lean:16,fl1:12+38*s,fl2:-10-35*Math.max(0,-c),bl1:12-38*s,bl2:-10-35*Math.max(0,c),fa1:20-40*s,fa2:100-20*s,ba1:20+40*s,ba2:100+20*s,head:-4});
 }
 if(F.wl&&F.st==='air'){ // 벽에 붙은 자세
  const b=Math.sin(a*0.15)*4;
  return P({lean:-8,head:-10,fa1:150+b,fa2:165,ba1:125-b,ba2:150,fl1:75,fl2:-5,bl1:35,bl2:-30});
 }
 if(!F.gr&&F.st!=='idle'){
  if(F.vy<0)return P({lean:0,fl1:70,fl2:-10,bl1:20,bl2:-45,fa1:130,fa2:160,ba1:-40,ba2:-10});
  return P({lean:4,fl1:30,fl2:-5,bl1:-25,bl2:-35,fa1:100,fa2:140,ba1:-90,ba2:-70});
 }
 const b=Math.sin(a*0.08);
 return P({lean:6+b*1.5,fa1:35+b*4,fa2:125+b*6,ba1:15+b*3,ba2:110+b*5,fl1:18,fl2:-6,bl1:-18,bl2:-12});
}
function jointsOf(C,p){
 const b=C.body;
 const L=(s,a,len)=>({x:s.x+Math.sin(a*D2R)*len,y:s.y+Math.cos(a*D2R)*len});
 const hip={x:0,y:0};
 const neck={x:Math.sin(p.lean*D2R)*b.torso,y:-Math.cos(p.lean*D2R)*b.torso};
 const ha=(p.lean+p.head)*D2R;
 const head={x:neck.x+Math.sin(ha)*(b.headR+1),y:neck.y-Math.cos(ha)*(b.headR+1)};
 const sh={x:neck.x-Math.sin(p.lean*D2R)*2,y:neck.y+Math.cos(p.lean*D2R)*2};
 const fe=L(sh,p.fa1,b.uarm),fh=L(fe,p.fa2,b.farm),be=L(sh,p.ba1,b.uarm),bh=L(be,p.ba2,b.farm);
 const fk=L(hip,p.fl1,b.thigh),ff=L(fk,p.fl2,b.shin),bk=L(hip,p.bl1,b.thigh),bf=L(bk,p.bl2,b.shin);
 const J={hip,neck,head,sh,fe,fh,be,bh,fk,ff,bk,bf};
 if(p.rot){const c={x:neck.x*0.45,y:neck.y*0.45},r=p.rot*D2R,cs=Math.cos(r),sn=Math.sin(r);
  for(const k in J){const v=J[k],dx=v.x-c.x,dy=v.y-c.y;J[k]={x:c.x+dx*cs-dy*sn,y:c.y+dx*sn+dy*cs}}}
 let low=-1e9;for(const k of ['ff','bf','fk','bk','hip','fh','bh'])low=Math.max(low,J[k].y);
 if(p.rot)low=Math.max(low,J.head.y+b.headR);
 J.oy=-(low+2);
 return J;
}

// --- 캐릭터 그리기 ---
// FX: 화면용 기억(잔상, 머리카락)
// 화면 밖 그림(선택창 미리보기, 필살기 띠, 잔상 등)에서 생긴 파티클이 게임 화면 왼쪽 위에 찍히던 버그 방지: 게임 화면에 그릴 때만 파티클을 남김
function drawFighter(ctx,F,opt){if(opt&&opt.world)return drawFighterRaw(ctx,F,opt);const keep=FX.parts;FX.parts=[];try{return drawFighterRaw(ctx,F,opt)}finally{FX.parts=keep}}
function drawFighterRaw(ctx,F,opt){
 opt=opt||{};
 const C=CHARS[F.ch],c=C.col,b=C.body;
 const p=opt.pose||poseOf(F);
 const J=jointsOf(C,p);
 const dir=F.face*(p.flip?-1:1);
 const X=F.x,Y=F.y+J.oy;
 const T=v=>({x:X+v.x*dir,y:Y+v.y});
 const W={};for(const k in J)if(J[k].x!==undefined)W[k]=T(J[k]);
 const flash=opt.flash;
 const col=k=>flash?'#ffffff':c[k],dk=k=>flash?'#dddddd':c.dark[k];
 const limb=(a,m,e,wU,wL,cu,cl)=>{seg(ctx,a.x,a.y,m.x,m.y,wU+2,OL);seg(ctx,m.x,m.y,e.x,e.y,wL+2,OL);seg(ctx,a.x,a.y,m.x,m.y,wU,cu);seg(ctx,m.x,m.y,e.x,e.y,wL,cl)};
 const foot=(k,f,a2,back)=>{const a=(a2+90)*D2R,fx=f.x+Math.sin(a)*4*dir,fy=f.y+Math.cos(a)*4;seg(ctx,f.x,f.y,fx,fy,5,OL);seg(ctx,f.x,f.y,fx,fy,3,back?dk('foot'):col('foot'))};
 const hand=(h,back)=>{disc(ctx,h.x,h.y,3,OL);disc(ctx,h.x,h.y,2,back?dk('hand'):col('hand'))};
 if(F.st==='move'&&C.moves[F.mv]&&C.moves[F.mv].prop==='wings')drawWings(ctx,F,W,dir,flash);
 // 뒷팔, 뒷다리
 limb(W.sh,W.be,W.bh,b.limbW,b.limbW,dk('armU'),dk('armL'));hand(W.bh,1);
 limb(W.hip,W.bk,W.bf,b.legW,b.legW,dk('legU'),dk('legL'));foot('b',W.bf,p.bl2,1);
 // 몸통
 if(b.pants){ // 바지 입은 맨몸 캐릭터: 몸통 아래쪽을 바지 모양(허리에서 엉덩이로 살짝 좁아지는 사다리꼴)으로 그려 몸통과 한 덩어리로
  const ax=W.neck.x-W.hip.x,ay=W.neck.y-W.hip.y,al=Math.hypot(ax,ay)||1,ux=ax/al,uy=ay/al,nx=-uy,ny=ux,hw=b.torsoW/2;
  const at=t=>({x:W.hip.x+ax*t,y:W.hip.y+ay*t}),wa=at(b.pants),lo={x:W.hip.x-ux*4,y:W.hip.y-uy*4};
  const quad=(e,cl)=>{ctx.fillStyle=cl;ctx.beginPath();ctx.moveTo(wa.x+nx*(hw+e),wa.y+ny*(hw+e));ctx.lineTo(wa.x-nx*(hw+e),wa.y-ny*(hw+e));ctx.lineTo(lo.x-nx*(hw-1+e)-ux*e,lo.y-ny*(hw-1+e)-uy*e);ctx.lineTo(lo.x+nx*(hw-1+e)-ux*e,lo.y+ny*(hw-1+e)-uy*e);ctx.closePath();ctx.fill()};
  const tb=at(Math.min(0.6,b.pants+(hw-1)/al)); // 몸통(맨살)의 아래 끝이 바지 허리선에 딱 맞게
  seg(ctx,tb.x,tb.y,W.neck.x,W.neck.y,b.torsoW+2,OL);quad(1,OL);
  seg(ctx,tb.x,tb.y,W.neck.x,W.neck.y,b.torsoW,col('top'));quad(0,col('legU'));
  const wb=at(b.pants);ctx.fillStyle=flash?'#fff':(c.waist||c.legU);ctx.beginPath();ctx.moveTo(wb.x+nx*hw,wb.y+ny*hw);ctx.lineTo(wb.x-nx*hw,wb.y-ny*hw);ctx.lineTo(wb.x-nx*hw-ux*3,wb.y-ny*hw-uy*3);ctx.lineTo(wb.x+nx*hw-ux*3,wb.y+ny*hw-uy*3);ctx.fill();
 }else{
 seg(ctx,W.hip.x,W.hip.y,W.neck.x,W.neck.y,b.torsoW+2,OL);
 seg(ctx,W.hip.x,W.hip.y,W.neck.x,W.neck.y,b.torsoW,col('top'));
 }
 const mid={x:(W.hip.x+W.neck.x)/2,y:(W.hip.y+W.neck.y)/2};
 if(F.ch==='benito'){
  if(p.butt){disc(ctx,W.hip.x-dir*4,W.hip.y-1,8,OL);disc(ctx,W.hip.x-dir*4,W.hip.y-1,7,col('legU'));rect(ctx,W.hip.x-dir*4,W.hip.y-6,1,9,dk('legU'))}
  disc(ctx,mid.x+dir*4,mid.y+2,8,OL);disc(ctx,mid.x+dir*4,mid.y+2,7,col('top'));
  for(let i=-1;i<=1;i++)rect(ctx,mid.x+dir*4-6,mid.y+2+i*4,13,1,flash?'#fff':c.topAcc);
  seg(ctx,W.neck.x,W.neck.y+1,W.neck.x+dir*3,W.neck.y+3,3,flash?'#fff':'#2f9a4a');
 }else if(F.ch==='andrew'){
  disc(ctx,mid.x+dir*1,mid.y-1,2,flash?'#fff':'#ffffff');
  seg(ctx,W.hip.x,W.hip.y,W.hip.x+(W.neck.x-W.hip.x)*0.15,W.hip.y+(W.neck.y-W.hip.y)*0.15,b.torsoW,flash?'#fff':'#5a3a20');
 }else if(F.ch==='sergei'){ // 소련 군복: 가슴 주머니 + 붉은 깃 + 가죽 허리띠와 별 버클 + 어깨띠
  const at=t=>({x:W.hip.x+(W.neck.x-W.hip.x)*t,y:W.hip.y+(W.neck.y-W.hip.y)*t});
  const pk=at(0.66);rect(ctx,pk.x+dir*1-(dir<0?5:0),pk.y-1,5,4,flash?'#fff':'#4a5630');rect(ctx,pk.x+dir*1-(dir<0?5:0),pk.y-1,5,1,flash?'#fff':'#3a4424');
  seg(ctx,W.neck.x-dir*3,W.neck.y+2,W.neck.x+dir*4,W.neck.y+2,3,flash?'#fff':c.topAcc);
  const s1=at(0.95),s2=at(0.12);seg(ctx,s1.x-dir*5,s1.y,s2.x+dir*5,s2.y,2,flash?'#fff':'#6a4422');
  const bl=at(0.12);seg(ctx,bl.x-dir*8,bl.y,bl.x+dir*8,bl.y,5,OL);seg(ctx,bl.x-dir*7,bl.y,bl.x+dir*7,bl.y,3,flash?'#fff':'#6a4422');
  rect(ctx,bl.x+dir*2-2,bl.y-2,4,4,flash?'#fff':'#e8c040');rect(ctx,bl.x+dir*2-1,bl.y-1,2,2,flash?'#fff':'#c82020');
 }else if(F.ch==='kimura'){ // 붉은 허리띠 + 칼집
  const bx=W.hip.x+(W.neck.x-W.hip.x)*0.18,by=W.hip.y+(W.neck.y-W.hip.y)*0.18;
  seg(ctx,bx-dir*5,by,bx+dir*5,by,3,flash?'#fff':c.topAcc);
  seg(ctx,W.neck.x-dir*2,W.neck.y+1,W.neck.x+dir*3,W.neck.y+7,2,flash?'#fff':'#c8c0a8');
  seg(ctx,bx-dir*16,by+9,bx+dir*10,by-4,4,OL);seg(ctx,bx-dir*16,by+9,bx+dir*10,by-4,2,flash?'#fff':'#3a1a2a');
  if(!(F.st==='move'&&CHARS[F.ch].moves[F.mv]&&CHARS[F.ch].moves[F.mv].prop==='katana')){seg(ctx,bx+dir*10,by-4,bx+dir*15,by-6,4,OL);seg(ctx,bx+dir*10,by-4,bx+dir*15,by-6,2,flash?'#fff':'#d8c070')}
 }else if(F.ch==='rodrigo'){ // 맨몸 + 가슴 근육선 + 챔피언 벨트
  const t1=0.62,x1=W.hip.x+(W.neck.x-W.hip.x)*t1,y1=W.hip.y+(W.neck.y-W.hip.y)*t1;
  seg(ctx,x1-dir*6,y1,x1+dir*6,y1+1,1,flash?'#fff':'#a86a40');seg(ctx,x1+dir*0,y1-4,x1+dir*0,y1+2,1,flash?'#fff':'#a86a40');
  const bx=W.hip.x+(W.neck.x-W.hip.x)*0.21,by=W.hip.y+(W.neck.y-W.hip.y)*0.21; // 챔피언 벨트 버클 (벨트 띠는 바지 허리에)
  disc(ctx,bx+dir*2,by,4,OL);disc(ctx,bx+dir*2,by,3,flash?'#fff':'#fff0a0');rect(ctx,bx+dir*2-1,by-1,2,2,flash?'#fff':'#c81e28');
 }else if(F.ch==='george'){ // 연미복: 흰 셔츠 앞섶 + 빨간 나비넥타이 + 뒤로 늘어진 연미복 꼬리
  const tx=W.hip.x-dir*3,ty=W.hip.y;seg(ctx,tx,ty-2,tx-dir*7,ty+10,5,OL);seg(ctx,tx,ty-2,tx-dir*7,ty+10,3,flash?'#fff':c.top);
  const ax=W.hip.x+(W.neck.x-W.hip.x)*0.35,ay=W.hip.y+(W.neck.y-W.hip.y)*0.35;seg(ctx,ax+dir*3,ay,W.neck.x+dir*3,W.neck.y+2,3,flash?'#fff':'#ffffff');
  rect(ctx,W.neck.x+dir*3-2,W.neck.y+1,5,3,flash?'#fff':'#c82020');
 }else if(F.ch==='cleo'){ // 황금 목걸이(넓은 칼라) + 황금 허리띠 + 늘어진 띠
  disc(ctx,W.neck.x,W.neck.y+3,6,OL);disc(ctx,W.neck.x,W.neck.y+3,5,flash?'#fff':c.topAcc);disc(ctx,W.neck.x,W.neck.y+3,2,flash?'#fff':'#2a8ab8');
  const bx=W.hip.x+(W.neck.x-W.hip.x)*0.12,by=W.hip.y+(W.neck.y-W.hip.y)*0.12;
  seg(ctx,bx-dir*6,by,bx+dir*6,by,3,flash?'#fff':c.topAcc);seg(ctx,bx+dir*1,by,bx+dir*2,by+10,3,OL);seg(ctx,bx+dir*1,by,bx+dir*2,by+10,1,flash?'#fff':'#2a8ab8');
 }else if(F.ch==='khalid'){ // 하얀 토브 + 금목걸이
  seg(ctx,W.neck.x-dir*4,W.neck.y+2,W.neck.x+dir*4,W.neck.y+5,2,flash?'#fff':c.topAcc);disc(ctx,W.neck.x+dir*4,W.neck.y+6,2,flash?'#fff':c.topAcc);
  const mx=(W.hip.x+W.neck.x)/2;seg(ctx,mx+dir*2,W.neck.y+3,W.hip.x+dir*2,W.hip.y,1,flash?'#fff':'#d8d8d0');
 }else if(F.ch==='somchai'){ // 맨몸 + 복근 + 금색 허리띠의 파란 무에타이 바지
  const at=t=>({x:W.hip.x+(W.neck.x-W.hip.x)*t,y:W.hip.y+(W.neck.y-W.hip.y)*t});
  for(const t of [0.3,0.45]){const q=at(t);rect(ctx,q.x-3,q.y,2,1,flash?'#fff':'#a86a40');rect(ctx,q.x+1,q.y,2,1,flash?'#fff':'#a86a40')}
  const q=at(0.66);seg(ctx,q.x-dir*5,q.y,q.x+dir*5,q.y+1,1,flash?'#fff':'#a86a40');
 }else if(F.ch==='carlos'){ // 줄무늬 세라페(망토 같은 담요) + 은 단추
  const at=t=>({x:W.hip.x+(W.neck.x-W.hip.x)*t,y:W.hip.y+(W.neck.y-W.hip.y)*t});
  for(const [t,cl] of [[0.25,'#2aa85a'],[0.42,'#ffd23c'],[0.58,'#2aa85a'],[0.75,'#f4ecd8']]){const q=at(t);seg(ctx,q.x-dir*6,q.y,q.x+dir*6,q.y,2,flash?'#fff':cl)}
  const lo=at(0.02);for(let i=-1;i<=1;i++)rect(ctx,lo.x+dir*i*4-1,lo.y+1,1,4,flash?'#fff':'#ffd23c');
 }else if(F.ch==='zorp'){ // 은색 우주복 + 가슴의 빛나는 동그라미 + 허리띠
  const at=t=>({x:W.hip.x+(W.neck.x-W.hip.x)*t,y:W.hip.y+(W.neck.y-W.hip.y)*t});
  const q=at(0.62);disc(ctx,q.x+dir*1,q.y,3,OL);disc(ctx,q.x+dir*1,q.y,2,flash?'#fff':c.topAcc);
  const b2=at(0.12);seg(ctx,b2.x-dir*5,b2.y,b2.x+dir*5,b2.y,2,flash?'#fff':'#5a6478');
 }else if(F.ch==='wei'){ // 붉은 당장(중국식 윗옷): 금색 매듭 단추 + 선 깃 + 검은 허리띠 (등에 곤)
  const at=t=>({x:W.hip.x+(W.neck.x-W.hip.x)*t,y:W.hip.y+(W.neck.y-W.hip.y)*t});
  const M=F.st==='move'&&CHARS.wei.moves[F.mv];if(!(M&&M.prop&&M.prop.startsWith('staff'))){const a0=at(0.9),a1=at(0.05);seg(ctx,a0.x-dir*12,a0.y-14,a1.x+dir*10,a1.y+12,4,OL);seg(ctx,a0.x-dir*12,a0.y-14,a1.x+dir*10,a1.y+12,2,flash?'#fff':'#a8743a')}
  for(const t of [0.35,0.52,0.69]){const q=at(t);seg(ctx,q.x+dir*0,q.y,q.x+dir*4,q.y,2,flash?'#fff':c.topAcc)}
  seg(ctx,W.neck.x-dir*3,W.neck.y+1,W.neck.x+dir*3,W.neck.y+1,3,flash?'#fff':c.topAcc);
  const bl=at(0.12);seg(ctx,bl.x-dir*6,bl.y,bl.x+dir*6,bl.y,3,flash?'#fff':'#1a1a24');
 }else if(F.ch==='ananda'){ // 주황 가사 + 한쪽 어깨를 가로지르는 적갈색 띠 + 나무 염주
  const at=t=>({x:W.hip.x+(W.neck.x-W.hip.x)*t,y:W.hip.y+(W.neck.y-W.hip.y)*t});
  const s1=at(0.98),s2=at(0.1);seg(ctx,s1.x-dir*5,s1.y,s2.x+dir*6,s2.y,4,flash?'#fff':c.topAcc);
  for(let i=0;i<7;i++){const a=(i/6)*Math.PI,bx=W.neck.x+dir*Math.cos(a)*5,by=W.neck.y+3+Math.sin(a)*7;disc(ctx,bx,by,1.6,flash?'#fff':'#5a3418')}
  disc(ctx,W.neck.x+dir*1,W.neck.y+11,2,flash?'#fff':'#c83020');
 }else if(F.ch==='harin'){
  const bx=W.hip.x+(W.neck.x-W.hip.x)*0.22,by=W.hip.y+(W.neck.y-W.hip.y)*0.22;
  seg(ctx,bx-dir*4,by,bx+dir*4,by,2,flash?'#fff':'#111');seg(ctx,bx+dir*2,by,bx+dir*4,by+5,2,flash?'#fff':'#111');
  seg(ctx,W.neck.x,W.neck.y+1,W.neck.x+dir*3,W.neck.y+5,2,flash?'#fff':'#111');
 }
 // 머리
 const hx=W.head.x,hy=W.head.y,hr=b.headR;
 if(F.ch==='harin'){ // 포니테일(머리 뒤로 흩날림)
  const sw=Math.sin((F.an||0)*0.15)*2,trail=Math.max(-4,Math.min(4,-(F.vx||0)*1.2));
  const t1={x:hx-dir*(hr+3),y:hy-2},t2={x:t1.x-dir*(5+Math.abs(trail))+trail*0,y:t1.y+5+sw+Math.min(3,(F.vy||0)*-0.6)};
  seg(ctx,t1.x,t1.y,t2.x,t2.y,5,OL);seg(ctx,t1.x,t1.y,t2.x,t2.y,3,flash?'#fff':c.hair);
 }
 disc(ctx,hx,hy,hr+1,OL);disc(ctx,hx,hy,hr,col('skin'));
 const px=(dx,dy,w,h,cl)=>{const x=dir>0?hx+dx:hx-dx-w+1;rect(ctx,x,hy+dy,w,h,flash?'#fff':cl)};
 if(F.ch==='benito'){
  px(-6,-hr-8,12,8,OL);px(-5,-hr-7,10,7,'#ffffff');px(-7,-hr-11,14,5,OL);px(-6,-hr-10,12,4,'#ffffff');px(-5,-hr-1,10,2,'#d8d8d8');
  px(1,-3,4,1,'#2a1a10');px(2,-2,2,2,'#111');px(5,-1,3,3,'#e09a6a');px(0,2,8,2,'#2a1a10');px(-1,3,3,1,'#2a1a10');px(6,3,2,1,'#2a1a10');
 }else if(F.ch==='andrew'){
  px(-6,-hr-2,11,4,OL);px(-5,-hr-1,10,3,'#d03030');px(-10,-hr+1,6,2,'#a01f1f');px(-5,-2,2,4,c.hair);px(1,-3,4,1,c.hair);px(2,-1,2,2,'#111');px(3,3,2,1,'#8a5030');
 }else if(F.ch==='sergei'){ // 소련 우샨카(털모자, 귀덮개 내림) + 붉은 별 + 짧은 콧수염과 턱수염 그림자
  px(-9,-hr-6,17,9,OL);px(-8,-hr-5,15,7,'#8a7a64');px(-8,-hr-5,15,2,'#a89880');px(-8,-hr-1,15,2,'#6e604c');
  px(-10,-hr+1,5,10,OL);px(-9,-hr+1,4,9,'#8a7a64');px(-9,-hr+6,4,3,'#6e604c');
  px(2,-hr-4,5,5,OL);px(3,-hr-3,3,3,'#d82828');px(4,-hr-4,1,1,'#d82828');
  px(1,-3,4,1,'#5a3a1a');px(2,-1,2,2,'#111');px(5,0,2,2,'#e09a7a');px(1,3,7,1,c.hair);px(0,4,8,3,'#d8b090');px(2,6,5,1,'#c09878');
 }else if(F.ch==='kimura'){ // 상투 + 머리띠
  px(-5,-hr-1,10,3,c.hair);px(-6,-hr+1,4,6,c.hair);px(-3,-hr-4,4,3,c.hair);px(-8,-hr-3,4,2,c.hair);
  px(-6,-hr+1,12,2,'#e8e2d0');px(-9,-hr+2,4,1,'#e8e2d0');px(1,-2,4,1,'#151515');px(2,-1,2,2,'#111');px(3,3,2,1,'#a06a50');
 }else if(F.ch==='rodrigo'){ // 짧은 스포츠머리 + 굵은 눈썹 + 콧수염
  px(-6,-hr-1,12,3,c.hair);px(-6,-hr+1,3,4,c.hair);px(0,-3,6,2,c.hair);px(2,-1,2,2,'#111');px(1,2,7,2,c.hair);px(6,0,2,2,'#c07a50');px(-3,1,2,3,'#a86a40');
 }else if(F.ch==='george'){ // 실크해트 + 콧수염 + 외알 안경
  if(F.id===undefined||!HAT_OUT.has(F.id)){px(-6,-hr-1,13,2,OL);px(-4,-hr-10,9,10,OL);px(-3,-hr-9,7,8,'#16161c');px(-3,-hr-3,7,2,'#7a1a1a');px(-5,-hr,11,1,'#16161c');}
  else{px(-6,-hr-1,12,3,c.hair);px(-4,-hr-2,8,1,c.hair)} // 모자를 던진 동안은 가르마 탄 머리가 보임
  px(-6,-hr+1,3,4,c.hair);px(1,-3,4,1,c.hair);px(2,-1,2,2,'#111');px(1,2,7,2,c.hair);px(7,1,1,2,c.hair);
  if(!flash){ctx.strokeStyle='#e8c860';ctx.lineWidth=1;ctx.beginPath();ctx.arc(hx+dir*3,hy,2.5,0,7);ctx.stroke();rect(ctx,dir>0?hx+3:hx-4,hy+2,1,5,'#e8c860')}
 }else if(F.ch==='cleo'){ // 단발 흑발 + 황금 머리띠와 코브라 장식 + 진한 눈화장
  px(-6,-hr-1,12,4,c.hair);px(-7,-hr+1,6,10,c.hair);px(3,-hr+1,3,3,c.hair);
  px(-6,-hr+1,12,2,'#e8b830');px(5,-hr-2,2,4,'#e8b830');px(6,-hr-3,2,2,'#2a8ab8');
  px(1,-2,5,1,'#111');px(2,-1,2,2,'#111');px(6,-1,1,1,'#111');px(3,3,2,1,'#a8402a');
 }else if(F.ch==='khalid'){ // 붉은 체크 슈마그 + 검은 아갈 + 선글라스 + 수염
  px(-8,-hr-3,15,6,OL);px(-7,-hr-2,13,5,'#f4f4f0');for(let i=0;i<13;i+=2)px(-7+i,-hr-2+(i%4?0:2),1,1,'#c82020');px(-7,-hr,13,1,'#c82020');
  px(-11,-hr+1,6,13,OL);px(-10,-hr+1,5,12,'#f4f4f0');px(-10,-hr+3,5,1,'#c82020');px(-10,-hr+7,5,1,'#c82020');px(-8,-hr+1,1,12,'#c82020');
  px(-7,-hr-4,13,2,'#111');
  px(0,-3,8,3,'#111');px(5,-3,2,1,'#5a5a6a');px(-1,1,9,5,c.hair);px(2,1,5,1,'#c89060');px(6,0,2,2,'#b07848');
 }else if(F.ch==='somchai'){ // 몽콘(머리띠) + 짧은 머리
  px(-5,-hr-1,10,3,c.hair);px(-6,-hr+1,3,4,c.hair);
  px(-6,-hr+1,12,2,'#f4f4f4');px(-3,-hr+1,1,2,'#d82020');px(1,-hr+1,1,2,'#d82020');px(4,-hr+1,1,2,'#d82020');px(-9,-hr+2,3,3,'#f4f4f4');
  px(1,-3,4,1,c.hair);px(2,-1,2,2,'#111');px(3,3,2,1,'#8a4a30');
 }else if(F.ch==='carlos'){ // 커다란 솜브레로 + 굵은 콧수염
  px(1,-3,4,1,c.hair);px(2,-1,2,2,'#111');px(0,2,8,2,c.hair);px(-1,3,3,2,c.hair);px(6,3,2,2,c.hair);px(5,0,2,2,'#b07848');px(-6,-hr+1,3,4,c.hair);
  px(-16,-hr-1,32,4,OL);px(-15,-hr,30,2,'#e8c060');px(-15,-hr+1,30,1,'#d83a3a');px(-17,-hr-3,3,3,OL);px(14,-hr-3,3,3,OL);px(-16,-hr-2,2,1,'#e8c060');px(15,-hr-2,2,1,'#e8c060');
  px(-6,-hr-9,12,9,OL);px(-5,-hr-8,10,8,'#e8c060');px(-5,-hr-3,10,2,'#2aa85a');px(-4,-hr-8,8,1,'#f4dc90');
 }else if(F.ch==='zorp'){ // 커다란 초록 머리 + 검은 아몬드 눈 + 안테나
  px(1,-4,6,5,'#111');px(2,-3,2,2,'#5a5a6a');px(4,3,3,1,'#3a7a2a');px(-5,-hr+2,3,2,'#5ab83a');
  const tip={x:hx-dir*2,y:hy-hr-9},bob=Math.sin((F.an||0)*0.2)*1.5;seg(ctx,hx-dir*1,hy-hr+1,tip.x,tip.y+bob,1,OL);disc(ctx,tip.x,tip.y+bob,3,OL);disc(ctx,tip.x,tip.y+bob,2,flash?'#fff':c.topAcc);
 }else if(F.ch==='wei'){ // 상투(붉은 끈) + 경극 분장(눈가 색 = 변검 가면 색)
 const mk=(FX.mask&&F.id!==undefined&&FX.mask[F.id])||null;
  px(-6,-hr-1,12,3,c.hair);px(-7,-hr+1,4,5,c.hair);px(-3,-hr-5,6,4,OL);px(-2,-hr-4,4,3,c.hair);px(-3,-hr-2,6,1,'#e02828');
  if(mk){const mc={red:'#d82828',blue:'#2a5ad8',gold:'#f0b820'}[mk.m]; // 변검 가면: 얼굴 앞쪽을 덮는 경극 가면
   px(-1,-hr+1,9,11,OL);px(0,-hr+2,8,9,mc);px(1,-4,6,1,'#111');px(2,-3,4,3,'#ffffff');px(3,-2,2,2,'#111');px(0,1,8,1,'#ffffff');px(3,3,3,1,'#111');px(1,-hr+2,1,3,'#ffffff')}
  else{px(1,-3,2,1,'#111');px(3,-4,3,1,'#111');px(2,-1,2,2,'#111');px(3,3,3,1,'#a84a3a')} // 치켜 올라간 눈썹
 }else if(F.ch==='ananda'){ // 민머리(빛 반사) + 지그시 감은 눈 + 온화한 미소 + 큰 귓불
  px(-3,-hr+1,4,1,'#c8906a');px(-2,-hr+2,2,1,'#c8906a');
  px(1,-3,4,1,'#2a1a10');px(2,-1,3,1,'#2a1a10');px(3,3,3,1,'#7a3a2a');px(5,2,1,1,'#7a3a2a');
  px(-4,-2,3,6,OL);px(-3,-1,2,5,'#a8704a');
 }else if(F.ch==='harin'){
  px(-5,-hr-1,10,4,c.hair);px(-6,-hr+1,4,6,c.hair);px(2,-hr+1,4,2,c.hair);px(-7,-3,2,2,'#e8508a');px(2,-1,2,2,'#111');px(3,3,1,1,'#c0606a');
 }
 // 앞다리, 앞팔
 limb(W.hip,W.fk,W.ff,b.legW,b.legW,col('legU'),col('legL'));foot('f',W.ff,p.fl2,0);
 if(F.ch==='khalid'){ // 발목까지 내려오는 토브 자락
  const lo=Math.max(W.fk.y,W.bk.y)+5,xs=[W.fk.x,W.bk.x,W.hip.x];const l=Math.min(...xs)-6,r=Math.max(...xs)+6;
  ctx.fillStyle=OL;ctx.beginPath();ctx.moveTo(W.hip.x-8,W.hip.y-3);ctx.lineTo(W.hip.x+8,W.hip.y-3);ctx.lineTo(r+1,lo+1);ctx.lineTo(l-1,lo+1);ctx.fill();
  ctx.fillStyle=flash?'#fff':c.top;ctx.beginPath();ctx.moveTo(W.hip.x-7,W.hip.y-3);ctx.lineTo(W.hip.x+7,W.hip.y-3);ctx.lineTo(r,lo);ctx.lineTo(l,lo);ctx.fill();
 }
 limb(W.sh,W.fe,W.fh,b.limbW,b.limbW,col('armU'),col('armL'));hand(W.fh,0);
 if(F.ch==='somchai'){const m=(a,b2)=>({x:(a.x+b2.x)/2,y:(a.y+b2.y)/2});const p1=m(W.sh,W.fe);disc(ctx,p1.x,p1.y,3,OL);disc(ctx,p1.x,p1.y,2,flash?'#fff':c.topAcc)}
 if(F.ch==='khalid'&&!flash){rect(ctx,W.fh.x-2,W.fh.y-4,4,2,'#e8c040')}
 if(F.buff>0||(F.pow&&F.st==='move'))drawRamMuay(ctx,F,W);
 // 소품
 drawProp(ctx,F,W,dir,flash);
 if(F.st==='emote'&&F.ch==='andrew'){const a=(F.an||0)*0.35,cx=W.fh.x,cy=W.fh.y-6;ctx.strokeStyle=OL;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx+Math.cos(a)*3,cy,14,4,0,0,7);ctx.stroke();ctx.strokeStyle='#d8a050';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(cx+Math.cos(a)*3,cy,14,4,0,0,7);ctx.stroke()}
 return W;
}
// ===== 아이템 그림 =====
const holdK=F=>F.hold&&typeof F.hold==='object'?F.hold.k:F.hold;
function drawItemIcon(ctx,k,x,y,t){ // x,y = 아랫면 가운데
 x=Math.round(x);y=Math.round(y);
 if(k==='bomb'){disc(ctx,x,y-6,7,OL);disc(ctx,x,y-6,6,'#2a2a38');rect(ctx,x-3,y-10,2,2,'#6a6a80');rect(ctx,x+1,y-15,3,3,OL);rect(ctx,x+2,y-14,1,2,'#c8a060');
  if(((t||0)>>2)%2)rect(ctx,x+2,y-17,2,2,'#ffd23c');else rect(ctx,x+3,y-18,1,1,'#ff6a3c')}
 else if(k==='laser'){rect(ctx,x-10,y-12,20,7,OL);rect(ctx,x-9,y-11,18,5,'#e8e8f0');rect(ctx,x-9,y-11,18,1,'#ffffff');rect(ctx,x+5,y-10,4,3,'#ff2030');rect(ctx,x-6,y-10,6,2,'#ff6a70');rect(ctx,x-9,y-6,6,7,OL);rect(ctx,x-8,y-5,4,5,'#3a3a48');rect(ctx,x-2,y-6,3,3,OL)}
 else if(k==='revolver'){rect(ctx,x-9,y-11,18,6,OL);rect(ctx,x-8,y-10,16,4,'#a8b0c0');rect(ctx,x-8,y-10,16,1,'#e0e4f0');rect(ctx,x-3,y-11,5,6,'#7a8090');rect(ctx,x-9,y-6,6,7,OL);rect(ctx,x-8,y-5,4,5,'#8a5a30');rect(ctx,x-2,y-6,3,3,OL)}
 else if(k==='counter'){ctx.fillStyle=OL;ctx.beginPath();ctx.moveTo(x-8,y-15);ctx.lineTo(x+8,y-15);ctx.lineTo(x+8,y-7);ctx.lineTo(x,y);ctx.lineTo(x-8,y-7);ctx.fill();
  ctx.fillStyle='#3a8adf';ctx.beginPath();ctx.moveTo(x-7,y-14);ctx.lineTo(x+7,y-14);ctx.lineTo(x+7,y-7);ctx.lineTo(x,y-1);ctx.lineTo(x-7,y-7);ctx.fill();
  ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(x+2,y-13);ctx.lineTo(x-3,y-7);ctx.lineTo(x,y-7);ctx.lineTo(x-2,y-2);ctx.lineTo(x+3,y-9);ctx.lineTo(x,y-9);ctx.fill()}
 else if(k==='heal'){rect(ctx,x-6,y-15,12,15,OL);rect(ctx,x-5,y-12,10,11,'#f4f0f0');rect(ctx,x-3,y-17,6,3,OL);rect(ctx,x-2,y-16,4,2,'#c03030');rect(ctx,x-1,y-10,2,7,'#e02838');rect(ctx,x-4,y-7,8,2,'#e02838')}
}
function drawProp(ctx,F,W,dir,flash){
 if(F.st!=='move')return;
 const M=CHARS[F.ch].moves[F.mv],f=F.mf;
 if(M.prop==='pizza'&&f<9){disc(ctx,W.fh.x+dir*2,W.fh.y-2,6,OL);disc(ctx,W.fh.x+dir*2,W.fh.y-2,5,'#f0b040');disc(ctx,W.fh.x+dir*2,W.fh.y-2,3,'#e05a2a');rect(ctx,W.fh.x+dir*2-1,W.fh.y-3,2,2,'#a01818')}
 if(M.prop==='noodle'&&f>=6&&f<=24){
  let len=f<11?10:f<=16?62:Math.max(8,62-(f-16)*7);
  const ax=W.fh.x,ay=W.fh.y;let px=ax,py=ay;
  for(let i=1;i<=len;i+=2){const x=ax+dir*i,y=ay+Math.sin(i*0.35+f*0.9)*(f<11?3:2)+(f<11?i*0.4:0);seg(ctx,px,py,x,y,3,OL);px=x;py=y}
  px=ax;py=ay;for(let i=1;i<=len;i+=2){const x=ax+dir*i,y=ay+Math.sin(i*0.35+f*0.9)*(f<11?3:2)+(f<11?i*0.4:0);seg(ctx,px,py,x,y,1,'#f6dc6a');px=x;py=y}
  if(f>=11&&f<=16){disc(ctx,px,py,3,OL);disc(ctx,px,py,2,'#c83020')}
 }
 if(M.prop==='guitar'&&f<42){
  const hx=(W.fh.x+W.bh.x)/2,hy=(W.fh.y+W.bh.y)/2;
  const ax=W.fh.x-W.fe.x,ay=W.fh.y-W.fe.y,l=Math.hypot(ax,ay)||1,ux=ax/l,uy=ay/l;
  const ex=hx+ux*14,ey=hy+uy*14,bx=hx+ux*20,by=hy+uy*20;
  seg(ctx,hx-ux*3,hy-uy*3,ex,ey,4,OL);seg(ctx,hx-ux*3,hy-uy*3,ex,ey,2,'#5a3420');
  disc(ctx,bx,by,8,OL);disc(ctx,bx,by,7,'#c8782a');disc(ctx,bx+ux*5,by+uy*5,6,'#c8782a');disc(ctx,bx,by,2,'#3a2010');
 }
 if(M.prop==='katana'){const b=bladeOf(W),ux=b.ux,uy=b.uy,h0={x:W.fh.x-ux*5,y:W.fh.y-uy*5};
  seg(ctx,h0.x,h0.y,b.x,b.y,4,OL);seg(ctx,W.fh.x+ux*3,W.fh.y+uy*3,b.x,b.y,2,flash?'#fff':'#e8eef8');seg(ctx,h0.x,h0.y,W.fh.x+ux*2,W.fh.y+uy*2,2,flash?'#fff':'#3a1a2a');
  seg(ctx,W.fh.x+ux*3-uy*3,W.fh.y+uy*3+ux*3,W.fh.x+ux*3+uy*3,W.fh.y+uy*3-ux*3,2,flash?'#fff':'#d8c070')}
 if(M.prop==='umbrella'||(M.prop==='umbrellaUp'&&f<4)){const b=bladeOf(W),ux=b.ux,uy=b.uy,h0={x:W.fh.x-ux*6,y:W.fh.y-uy*6},t={x:W.fh.x+ux*30,y:W.fh.y+uy*30};
  const open=F.mv==='sp'&&f>=62&&f<=86;
  if(open)drawCanopy(ctx,W.fh.x+ux*18,W.fh.y+uy*18,ux,uy,15,flash);
  else{seg(ctx,W.fh.x+ux*4,W.fh.y+uy*4,W.fh.x+ux*22,W.fh.y+uy*22,6,OL);seg(ctx,W.fh.x+ux*4,W.fh.y+uy*4,W.fh.x+ux*22,W.fh.y+uy*22,4,flash?'#fff':'#1e2438')}
  seg(ctx,h0.x,h0.y,t.x,t.y,3,OL);seg(ctx,h0.x,h0.y,t.x,t.y,1,flash?'#fff':'#c8c8d0');
  seg(ctx,h0.x,h0.y,h0.x-uy*dir*0+(-ux*2+uy*3),h0.y+(-uy*2-ux*3),3,OL);seg(ctx,h0.x,h0.y,h0.x+(-ux*2+uy*3),h0.y+(-uy*2-ux*3),2,flash?'#fff':'#8a5a2a')}
 if(M.prop==='umbrellaUp'&&f>=4){const x=W.fh.x,y=W.fh.y;seg(ctx,x,y+4,x,y-14,3,OL);seg(ctx,x,y+4,x,y-14,1,'#c8c8d0');drawCanopy(ctx,x,y-12,0,-1,18,flash)}
 if(M.prop==='cobra'&&f>=4&&f<=16){
  const len=f<6?14:f<=11?60:Math.max(10,60-(f-11)*10),ax=W.fh.x,ay=W.fh.y;let qx=ax,qy=ay;const pts=[];
  for(let i=0;i<=len;i+=3)pts.push({x:ax+dir*i,y:ay+Math.sin(i*0.3+f)*2.5});
  for(const w of [[6,OL],[4,'#3a8a3a']]){qx=ax;qy=ay;for(const p of pts){seg(ctx,qx,qy,p.x,p.y,w[0],flash?'#fff':w[1]);qx=p.x;qy=p.y}}
  disc(ctx,qx,qy,5,OL);disc(ctx,qx,qy,4,flash?'#fff':'#3a8a3a');rect(ctx,qx+dir*1,qy-2,2,2,'#ffe040');rect(ctx,qx+dir*4-(dir<0?1:0),qy+1,2,1,'#e03030')}
 if(M.prop==='guitar'||M.prop==='guitarPlay'){ // 후려칠 땐 목(넥) 끝을 손에 쥐고 몸통이 바깥쪽, 연주할 땐 몸통을 배 앞에 안고 넥은 앞쪽 위로
  let bx,by,ux,uy;
  if(M.prop==='guitar'){const ax=W.fh.x-W.fe.x,ay=W.fh.y-W.fe.y,l=Math.hypot(ax,ay)||1,ox=ax/l,oy=ay/l;bx=W.fh.x+ox*27;by=W.fh.y+oy*27;ux=-ox;uy=-oy}
  else{bx=W.hip.x*0.7+W.neck.x*0.3+dir*5;by=W.hip.y*0.7+W.neck.y*0.3;ux=dir*0.84;uy=-0.54}
  drawGuitar(ctx,bx,by,ux,uy,flash);
  if(M.prop==='guitarPlay'&&f%10===0)FX.parts.push({x:bx+dir*6,y:by-14,vx:dir*0.6,vy:-0.9,life:30,ml:30,note:1,c:['#ff8a1e','#ffd23c','#d83aa8'][(f/10|0)%3]})}
 if(M.prop==='chili'){ // 할라피뇨: 크고 또렷하게 (초록 몸통 + 하이라이트 + 꼭지)
  if(f>=2&&f<13){const x=W.fh.x+dir*2,y=W.fh.y-6;ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.rotate(-0.5);
   ctx.fillStyle=OL;ctx.beginPath();ctx.ellipse(0,0,9,5,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(6,-3);ctx.lineTo(13,2);ctx.lineTo(6,3);ctx.fill();
   ctx.fillStyle=flash?'#fff':'#2ec43a';ctx.beginPath();ctx.ellipse(0,0,8,4,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(6,-2);ctx.lineTo(11,2);ctx.lineTo(6,2);ctx.fill();
   rect(ctx,-5,-3,7,2,'#9af08a');rect(ctx,-12,-3,4,5,OL);rect(ctx,-11,-2,3,3,'#6a4a1a');rect(ctx,-14,-5,3,3,OL);rect(ctx,-13,-4,2,2,'#3a8a2a');ctx.restore();
   if(f>=8&&f%2===0)FX.parts.push({x:W.head.x+(Math.random()-0.5)*10,y:W.head.y-8,vx:(Math.random()-0.5),vy:-1.2,life:14,ml:14,c:'#ff5030',s:2})}
  if(f>=13&&f<36){const hx2=W.head.x+dir*6,hy2=W.head.y+2;for(let i=0;i<4;i++){const sp=3+Math.random()*4;FX.parts.push({x:hx2,y:hy2,vx:dir*sp,vy:(Math.random()-0.5)*1.6,life:12+Math.random()*6,ml:18,c:['#ff3020','#ffb030','#fff0a0','#ff6a20'][i],s:3+(i%2)})}}}
 if(M.prop==='trumpet'&&f>=2&&f<32){ // 트럼펫: 금색 관 + 피스톤 3개 + 크게 벌어진 나팔
  const x=W.head.x+dir*4,y=W.head.y+3,bl=y+26;
  rect(ctx,x-3,y-1,6,4,OL);seg(ctx,x,y,x,bl-6,6,OL);seg(ctx,x,y,x,bl-6,4,flash?'#fff':'#ffcc30');seg(ctx,x-dir*1,y+2,x-dir*1,bl-8,1,'#fff4b0');
  for(let i=0;i<3;i++){rect(ctx,x+dir*3-(dir>0?0:5),y+6+i*4,6,3,OL);rect(ctx,x+dir*4-(dir>0?0:3),y+7+i*4,4,1,flash?'#fff':'#e8e0c0')}
  ctx.fillStyle=OL;ctx.beginPath();ctx.moveTo(x-10,bl+1);ctx.lineTo(x+10,bl+1);ctx.lineTo(x+3,bl-9);ctx.lineTo(x-3,bl-9);ctx.fill();
  ctx.fillStyle=flash?'#fff':'#ffcc30';ctx.beginPath();ctx.moveTo(x-8,bl);ctx.lineTo(x+8,bl);ctx.lineTo(x+2,bl-8);ctx.lineTo(x-2,bl-8);ctx.fill();rect(ctx,x-8,bl-2,16,2,'#c88a10');rect(ctx,x-4,bl-7,2,5,'#fff4b0');
  if(f>=6&&f<26&&f%3===0)FX.parts.push({x,y:bl+4,ring:1,r:5,c:'#ffd040',life:10,ml:10})}
 if(M.prop&&M.prop.startsWith('staff')){ // 웨이룽의 곤 (나무 봉 + 양끝 금 장식)
  const stf=(x0,y0,x1,y1)=>{seg(ctx,x0,y0,x1,y1,5,OL);seg(ctx,x0,y0,x1,y1,3,flash?'#fff':'#a8743a');const e=(x,y)=>{disc(ctx,x,y,3,OL);disc(ctx,x,y,2,flash?'#fff':'#ffd040')};e(x0,y0);e(x1,y1)};
  const hx=W.fh.x,hy=W.fh.y;
  if(M.prop==='staffSpin'&&f>=3&&f<=20){const a=f*0.9,L=30;stf(hx+Math.cos(a)*L,hy+Math.sin(a)*L,hx-Math.cos(a)*L,hy-Math.sin(a)*L);if(f<18){ctx.save();ctx.globalAlpha=0.35;ctx.strokeStyle='#ffe8b0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(hx,hy,L,0,7);ctx.stroke();ctx.restore()}}
  else if(M.prop==='staffVault'&&f>=3&&f<=16){const gx=hx+dir*(18-f*1.5),gy=F.y+2;stf(hx-(gx-hx)*0.2,hy-(gy-hy)*0.2,gx,gy)}
  else if(M.prop==='staffPole'&&f>=4&&f<=26){const ext=Math.min(1,(f-4)/6),top=hy-24;stf(hx,top,hx,Math.min(hy+14+ext*70*(f<20?1:Math.max(0,(26-f)/6)),hy+90))}
  else{const ax=W.fh.x-W.fe.x,ay=W.fh.y-W.fe.y,l=Math.hypot(ax,ay)||1,ux=ax/l,uy=ay/l;stf(hx-ux*24,hy-uy*24,hx+ux*34,hy+uy*34)}
 }
 if(M.prop==='bowl'&&f>=3&&f<=34){ // 싱잉볼: 앞손에 든 금빛 그릇 + 뒷손의 나무 막대
  const bx=W.fh.x+dir*3,by=W.fh.y;ctx.fillStyle=OL;ctx.beginPath();ctx.arc(bx,by-1,8,0,Math.PI);ctx.fill();ctx.fillStyle=flash?'#fff':'#e8b030';ctx.beginPath();ctx.arc(bx,by-1,7,0,Math.PI);ctx.fill();rect(ctx,bx-8,by-2,16,2,flash?'#fff':'#fff0a0');
  seg(ctx,W.bh.x,W.bh.y,W.bh.x+dir*8,W.bh.y-6,3,OL);seg(ctx,W.bh.x,W.bh.y,W.bh.x+dir*8,W.bh.y-6,1,'#8a5a2a')}
 if(M.prop==='mala'&&f>=3&&f<=30){ // 108 염주: 앞손에서 머리 뒤 → 앞 아래로 반원을 그리며 휘두름
  const ph=f<=7?-0.9:f>=18?2.0:-0.9+(f-7)/11*2.9,L=f<=7?40:58;
  for(let i=1;i<=11;i++){const k=i/11,a=ph-(1-k)*0.35*(f>7&&f<18?1:0),bx=W.fh.x+dir*Math.sin(a)*L*k,by=W.fh.y-Math.cos(a)*L*k;disc(ctx,bx,by,2.6,OL);disc(ctx,bx,by,1.8,flash?'#fff':(i===11?'#c83020':'#6a3a1a'))}
  if(f>8&&f<19)for(let i=0;i<3;i++){const a=ph-0.25*(i+1);ctx.save();ctx.globalAlpha=0.3-i*0.08;ctx.strokeStyle='#ffd040';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(W.fh.x,W.fh.y);ctx.lineTo(W.fh.x+dir*Math.sin(a)*L,W.fh.y-Math.cos(a)*L);ctx.stroke();ctx.restore()}}
 if(M.prop==='float'&&f>=4&&f<=50){ // 공중 부양: 황금 기운 + 발밑 연꽃
  const cx=(W.hip.x+W.neck.x)/2,cy=(W.hip.y+W.neck.y)/2;ctx.save();ctx.globalAlpha=0.35+0.15*Math.sin(f*0.4);ctx.fillStyle='#ffd040';ctx.beginPath();ctx.ellipse(cx,cy+4,26,32,0,0,7);ctx.fill();ctx.restore();
  const ly=F.y+4;for(let i=-2;i<=2;i++){ctx.fillStyle=OL;ctx.beginPath();ctx.ellipse(F.x+i*6,ly-Math.abs(i)*-1,5,3,i*0.4,0,7);ctx.fill();ctx.fillStyle=i%2?'#ff8ac0':'#ffc0dc';ctx.beginPath();ctx.ellipse(F.x+i*6,ly-Math.abs(i)*-1,4,2,i*0.4,0,7);ctx.fill()}
  if(f%5===0)FX.parts.push({x:cx+(Math.random()-0.5)*30,y:cy+20,vx:0,vy:-0.8,life:20,ml:20,c:'#ffe070',s:2,g:0})}
 if(M.prop==='stretch'&&f>=5&&f<=13){const k=f<=7?(f-4)/3:f<=10?1:(13-f)/3,L=46*k,ax=W.fh.x,ay=W.fh.y;seg(ctx,ax,ay,ax+dir*L,ay+1,5,OL);seg(ctx,ax,ay,ax+dir*L,ay+1,3,flash?'#fff':CHARS[F.ch].col.skin);disc(ctx,ax+dir*L,ay+1,4,OL);disc(ctx,ax+dir*L,ay+1,3,flash?'#fff':CHARS[F.ch].col.skin)}
 if(M.prop==='zap'&&f>=4&&f<=26){const cx=(W.hip.x+W.neck.x)/2,cy=(W.hip.y+W.neck.y)/2-4;ctx.save();ctx.strokeStyle=f%4<2?'#7ae0ff':'#ffffff';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<=12;i++){const a=i/12*Math.PI*2,r=24+((i*7+f)%3)*4;const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*1.3;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();ctx.restore()}
 if(M.prop==='teacup'){
  if(f<16){const ax=W.fh.x-W.fe.x,ay=W.fh.y-W.fe.y,l=Math.hypot(ax,ay)||1,ux=ax/l,uy=ay/l;seg(ctx,W.fh.x-ux*6,W.fh.y-uy*6,W.fh.x+ux*30,W.fh.y+uy*30,4,OL);seg(ctx,W.fh.x-ux*5,W.fh.y-uy*5,W.fh.x+ux*29,W.fh.y+uy*29,2,'#1e2438')}
  else if(f>=18&&f<98){const x=W.fh.x+dir*2,y=W.fh.y-3;rect(ctx,x-5,y-3,10,7,OL);rect(ctx,x-4,y-2,8,5,'#ffffff');rect(ctx,x-4,y-2,8,1,'#3a6ad8');rect(ctx,x+dir*4-(dir>0?0:2),y-1,3,3,OL);rect(ctx,x-6,y+3,12,2,OL);
   if(f%4===0)FX.parts.push({x:x+(Math.random()-0.5)*4,y:y-4,vx:(Math.random()-0.5)*0.3,vy:-0.6,life:20,ml:20,c:'#f4f4f4',s:2})}}
 if(M.prop==='bandage2'&&f>=4&&f<=24){ // 클레오 초필살: 붕대를 길게 던짐 (끌어오지 않음)
  const tgt=RV&&RV.f.find(q=>q.pz==='wrap'),ax=W.fh.x,ay=W.fh.y;
  let ex,ey;if(tgt&&f>=8){ex=tgt.x;ey=tgt.y-26}else{const len=f<=14?Math.min(140,(f-4)*15):Math.max(0,140-(f-14)*20);ex=ax+dir*len;ey=F.y-30}
  if(Math.abs(ex-ax)>2){seg(ctx,ax,ay,ex,ey,4,OL);seg(ctx,ax,ay,ex,ey,2,flash?'#fff':'#f0e8d0');for(let k=1;k<5;k++){const t=k/5;rect(ctx,ax+(ex-ax)*t-1,ay+(ey-ay)*t-1+((k+f)%2),2,2,'#c8b890')}}}
 if(M.prop==='cash'&&f<14){const x=W.fh.x,y=W.fh.y;rect(ctx,x-5,y-4,10,7,OL);rect(ctx,x-4,y-3,8,5,'#5aa85a');rect(ctx,x-1,y-3,2,5,'#e8e0a0');rect(ctx,x-4,y-1,8,1,'#3a883a')}
 if(M.prop==='phone'&&f<20){rect(ctx,W.fh.x-2,W.fh.y-5,4,7,OL);rect(ctx,W.fh.x-1,W.fh.y-4,2,5,'#4a4a5a')}
 if(M.prop==='heli'&&f>=4&&f<=40){const x=W.fh.x,y=W.fh.y-38,rw=Math.abs(Math.sin(f*1.3))*26+4;
  seg(ctx,W.fh.x,W.fh.y,x,y+8,1,'#c8a060');for(let k=8;k<38;k+=6)seg(ctx,x-3,W.fh.y-k,x+3,W.fh.y-k,1,'#c8a060');
  seg(ctx,x-dir*10,y,x-dir*26,y-3,4,OL);seg(ctx,x-dir*10,y,x-dir*26,y-3,2,'#e8c040');
  disc(ctx,x,y,10,OL);disc(ctx,x,y,9,'#e8c040');disc(ctx,x+dir*4,y-2,4,'#8ad0f0');rect(ctx,x-1,y-13,2,4,OL);
  seg(ctx,x-rw,y-13,x+rw,y-13,3,OL);seg(ctx,x-rw,y-13,x+rw,y-13,1,'#d8d8e0')}
 if(M.prop==='pyramid'&&f>=8&&f<=32){const h=f<14?(f-8)*7:f<=24?42:Math.max(0,42-(f-24)*6),x=F.x+dir*56,y=F.y;
  if(h>0){for(let i=0;i<h;i++){const w=Math.round((i/42)*22)+1;rect(ctx,x-w,y-h+i,w*2,1,i===0?OL:((i%6===0)?'#b88a30':'#e0b860'))}rect(ctx,x-23,y-1,46,2,OL)}}
 if(M.prop==='bandage'&&f>=4&&f<=88){
  const hit=f>=16,len=f<=14?Math.min(100,(f-4)*11):hit?(f<30?Math.max(24,100-(f-16)*6):24):0,ax=W.fh.x,ay=W.fh.y;
  if(len>0&&f<78){seg(ctx,ax,ay,ax+dir*len,F.y-24,4,OL);seg(ctx,ax,ay,ax+dir*len,F.y-24,2,flash?'#fff':'#f0e8d0')}
  if(hit&&f>=30&&f<78){const x=F.x+dir*24;for(let i=0;i<6;i++){const yy=F.y-40+i*7+((f>>2)%2);seg(ctx,x-10,yy,x+10,yy+3,4,OL);seg(ctx,x-10,yy,x+10,yy+3,2,'#f0e8d0')}}}
 if(M.prop==='meatball'&&f<22){const hx=(W.fh.x+W.bh.x)/2,hy=Math.min(W.fh.y,W.bh.y)-12;drawMeatball(ctx,hx-dir*2,hy-4,14,f*0.1)}
}
// 이시스의 황금 날개 (몸 뒤에 그림)
function drawWings(ctx,F,W,dir,flash){
 const f=F.mf;if(f<3||f>40)return;const down=(f>=6&&f<=10)||(f>=15&&f<=20),o=W.sh;
 ctx.globalAlpha=f>30?Math.max(0.2,(40-f)/10):1;
 for(const s of [-1,1])for(let i=4;i>=0;i--){const a=-Math.PI/2+s*(down?1.3+0.28*i:0.22+0.26*i),L=15+i*4;
  const ex=o.x+dir*Math.cos(a)*L,ey=o.y+Math.sin(a)*L;seg(ctx,o.x,o.y,ex,ey,6,OL);seg(ctx,o.x,o.y,ex,ey,4,flash?'#fff':(i%2?'#ffd040':'#e8b830'));disc(ctx,ex,ey,2,'#2a8ab8')}
 ctx.globalAlpha=1;
}
// 기타: (bx,by)=몸통 가운데, (ux,uy)=몸통에서 헤드 쪽 방향
function drawGuitar(ctx,bx,by,ux,uy,flash){
 const at=d=>({x:bx+ux*d,y:by+uy*d}),nx=-uy,ny=ux;
 const nk0=at(8),nk1=at(25),hd=at(29);
 seg(ctx,nk0.x,nk0.y,nk1.x,nk1.y,5,OL);seg(ctx,nk0.x,nk0.y,nk1.x,nk1.y,3,flash?'#fff':'#5a3418'); // 넥
 for(const d of [12,16,20,24]){const q=at(d);seg(ctx,q.x-nx*1.5,q.y-ny*1.5,q.x+nx*1.5,q.y+ny*1.5,1,'#d8d0c0')} // 프렛
 seg(ctx,nk1.x,nk1.y,hd.x,hd.y,7,OL);seg(ctx,nk1.x,nk1.y,hd.x,hd.y,5,flash?'#fff':'#3a2010'); // 헤드
 for(const d of [26,28.5]){const q=at(d);for(const sd of [-1,1])disc(ctx,q.x+nx*sd*4,q.y+ny*sd*4,1.5,flash?'#fff':'#e8e0c0')} // 줄감개
 const lo=at(-4),up=at(4); // 아래(큰) 둥근 부분 + 위(작은) 둥근 부분 = 8자 몸통
 disc(ctx,lo.x,lo.y,9,OL);disc(ctx,up.x,up.y,7,OL);disc(ctx,lo.x,lo.y,8,flash?'#fff':'#e8962a');disc(ctx,up.x,up.y,6,flash?'#fff':'#e8962a');
 disc(ctx,lo.x-nx*2-ux*2,lo.y-ny*2-uy*2,4,flash?'#fff':'#f4b450'); // 하이라이트
 const sh=at(1.5);disc(ctx,sh.x,sh.y,3,OL);disc(ctx,sh.x,sh.y,2,'#2a1408'); // 울림구멍
 const br=at(-7);seg(ctx,br.x-nx*3,br.y-ny*3,br.x+nx*3,br.y+ny*3,2,OL); // 브리지
 seg(ctx,br.x,br.y,hd.x,hd.y,1,'rgba(240,240,230,0.8)'); // 줄
}
function drawCanopy(ctx,x,y,ux,uy,r,flash){
 const a=Math.atan2(uy,ux);ctx.fillStyle=OL;ctx.beginPath();ctx.arc(x,y,r+1,a-Math.PI/2,a+Math.PI/2);ctx.closePath();ctx.fill();
 ctx.fillStyle=flash?'#fff':'#1e2438';ctx.beginPath();ctx.arc(x,y,r,a-Math.PI/2,a+Math.PI/2);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#3a4468';ctx.lineWidth=1;for(const k of [-0.9,0,0.9]){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a+k)*r,y+Math.sin(a+k)*r);ctx.stroke()}
}
// 스카라브(쇠똥구리)를 옆에서 본 모습: 둥근 황금 등껍질 + 청록 날개 무늬 + 머리 뿔 + 움직이는 다리 여섯 개
function drawScarab(ctx,x,y,d,spin){
 const st=Math.floor(spin*3)%2;
 for(let i=0;i<3;i++){const lx=x+(i-1)*6*d,o=(i+st)%2?2:-2;seg(ctx,lx,y+1,lx+o,y+7,3,OL);seg(ctx,lx,y+1,lx+o,y+7,1,'#5a3a10')}
 ctx.fillStyle=OL;ctx.beginPath();ctx.ellipse(x,y-1,11,8,0,Math.PI,0);ctx.lineTo(x+11,y+2);ctx.lineTo(x-11,y+2);ctx.fill();
 ctx.fillStyle='#e8b830';ctx.beginPath();ctx.ellipse(x,y-1,10,7,0,Math.PI,0);ctx.lineTo(x+10,y+1);ctx.lineTo(x-10,y+1);ctx.fill();
 ctx.fillStyle='#2a8ab8';ctx.beginPath();ctx.ellipse(x-d*2,y-2,6,4.5,0,Math.PI,0);ctx.fill();
 rect(ctx,x-d*2-(d>0?0:0),y-6,1,7,OL);rect(ctx,x-6,y-6,3,2,'#fff6c0');
 disc(ctx,x+d*12,y-1,5,OL);disc(ctx,x+d*12,y-1,4,'#8a6a1a');rect(ctx,x+d*13-(d<0?1:0),y-3,2,2,'#ffe040');
 seg(ctx,x+d*15,y-3,x+d*19,y-8,3,OL);seg(ctx,x+d*15,y-3,x+d*19,y-8,1,'#e8b830');
}
const i3=()=>Math.floor(Math.random()*3);
function bladeOf(W){const ax=W.fh.x-W.fe.x,ay=W.fh.y-W.fe.y,l=Math.hypot(ax,ay)||1,ux=ax/l,uy=ay/l;return {x:W.fh.x+ux*30,y:W.fh.y+uy*30,ux,uy}}
function drawMeatball(ctx,x,y,r,spin){
 disc(ctx,x,y,r+1,OL);disc(ctx,x,y,r,'#7a3a1c');disc(ctx,x-r*0.3,y-r*0.35,r*0.45,'#9a5028');
 for(let i=0;i<5;i++){const a=spin+i*1.26;disc(ctx,x+Math.cos(a)*r*0.6,y+Math.sin(a)*r*0.6,2,'#5a2810')}
 for(let i=0;i<3;i++){const a=spin*0.5+i*2.1;rect(ctx,x+Math.cos(a)*r*0.4,y+Math.sin(a)*r*0.4-1,3,2,'#d03020')}
}

// --- 배경 ---
let BG=null;
function makeBG(){
 let c=document.createElement('canvas');c.width=W;c.height=H;let g=c.getContext('2d');
 const th=STAGE.th||0;
 let s=7+th*13;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 let pal;
 if(th===1){ // 얼음 호수: 밤하늘 + 오로라 + 눈 덮인 산 + 침엽수
  const sky=['#0a1030','#0f1a44','#142656','#1a3466','#204476','#2a5688','#3a6a98'];
  g.fillStyle=sky[sky.length-1];g.fillRect(0,0,W,H);for(let i=0;i<sky.length;i++){g.fillStyle=sky[i];g.fillRect(0,i*43,W,44)}
  for(let i=0;i<120;i++){g.fillStyle=rnd()>0.6?'#ffffff':'#a8c8ff';g.fillRect(rnd()*W|0,rnd()*200|0,1,1)}
  for(let band=0;band<3;band++)for(let x=0;x<W;x+=2){const y=60+band*22+Math.sin(x*0.012+band*1.7)*26+Math.sin(x*0.035)*8,h=18+Math.sin(x*0.02+band)*8;
   g.fillStyle=['rgba(80,255,170,0.18)','rgba(90,220,255,0.14)','rgba(170,120,255,0.12)'][band];g.fillRect(x,y,2,h)}
  disc(g,640,80,20,'#e8f0ff');disc(g,646,76,17,'#0f1a44');
  for(const [x0,w,h] of [[-40,260,150],[180,300,190],[430,280,160],[650,260,170]]){
   for(let x=0;x<w;x++){const t=x/w,hh=h*(1-Math.abs(t-0.5)*2);g.fillStyle='#3a5070';g.fillRect(x0+x,380-hh,1,hh);
    if(hh>h*0.55){g.fillStyle='#e8f4ff';g.fillRect(x0+x,380-hh,1,Math.min(hh-h*0.55,22))}}}
  for(let i=0;i<16;i++){const x=i*52+(rnd()*20|0),h=40+rnd()*30;g.fillStyle='#14283a';for(let y=0;y<h;y++){const w=Math.floor((y/h)*14)+1;g.fillRect(x-w,392-h+y,w*2,1)}g.fillRect(x-1,392,3,6)}
  g.fillStyle='#bfe0f4';g.fillRect(0,392,W,H-392);g.fillStyle='#9ac8e8';for(let i=0;i<40;i++)g.fillRect(rnd()*W|0,398+rnd()*50|0,20+rnd()*40|0,1);
  pal={top:'#f4faff',top2:'#c8e4f8',edge:'#a8d0ec',wallA:'#5a7a9a',wallB:'#4e6e8e',brick:'#3e5e7e',rim:'#8ab0d0',grass:'#ffffff',plat:'#a8dcf4',plat2:'#6aa8d0',platLine:'#4a88b0'};
 }else if(th===2){ // 벚꽃 성: 분홍 하늘 + 성 + 벚나무
  const sky=['#ffd8c8','#ffccc8','#ffc0c8','#f8b4c8','#eaa8c4','#d898bc','#c488b0'];
  g.fillStyle=sky[sky.length-1];g.fillRect(0,0,W,H);for(let i=0;i<sky.length;i++){g.fillStyle=sky[i];g.fillRect(0,i*43,W,44)}
  disc(g,160,90,34,'#fff4e0');disc(g,160,90,28,'#fffaf0');
  for(const [cx,cy,w] of [[420,60,110],[620,110,80],[60,170,70]]){g.fillStyle='#fff0f4';g.fillRect(cx,cy,w,6);g.fillRect(cx+10,cy-4,w-24,4)}
  g.fillStyle='#b080a0';for(let x=0;x<W;x++){const h=40+Math.sin(x*0.013+1)*20;g.fillRect(x,380-h,1,h+80)}
  // 성(천수각) 실루엣
  const cx=400;g.fillStyle='#6a4060';g.fillRect(cx-70,250,140,130);
  for(const [y,w] of [[250,180],[205,140],[165,100],[132,64]]){g.fillStyle='#4a2a44';g.fillRect(cx-w/2,y-6,w,8);g.fillRect(cx-w/2-8,y-2,8,4);g.fillRect(cx+w/2,y-2,8,4);g.fillStyle='#6a4060';if(y>132)g.fillRect(cx-w/2+18,y-40,w-36,34)}
  g.fillStyle='#4a2a44';g.fillRect(cx-22,96,44,36);g.fillRect(cx-34,92,68,6);g.fillStyle='#d8b060';g.fillRect(cx-30,88,6,6);g.fillRect(cx+24,88,6,6);
  for(let y=270;y<370;y+=22)for(let x=cx-60;x<cx+60;x+=20){g.fillStyle='#ffe0a0';g.fillRect(x,y,4,6)}
  // 벚나무
  for(const tx of [60,190,610,740]){g.fillStyle='#4a2a2a';g.fillRect(tx-3,300,6,90);g.fillRect(tx-14,310,12,3);g.fillRect(tx+3,320,12,3);
   for(let k=0;k<26;k++){const a=rnd()*Math.PI*2,r=rnd()*34;disc(g,tx+Math.cos(a)*r*1.3,290+Math.sin(a)*r*0.7,7+rnd()*5,rnd()>0.5?'#ffa8c8':'#ffc8dc')}}
  for(let i=0;i<60;i++){g.fillStyle=rnd()>0.5?'#ffb8d0':'#fff0f6';g.fillRect(rnd()*W|0,rnd()*H|0,2,1)}
  g.fillStyle='#8a5a70';g.fillRect(0,388,W,H-388);
  pal={top:'#c8a868',top2:'#a08048',edge:'#b03030',wallA:'#8a8478',wallB:'#7a7468',brick:'#5a5448',rim:'#a8a090',grass:'#e8c880',plat:'#3a2a2a',plat2:'#b03030',platLine:'#1a1010'};
 }else if(th===3){ // 사막: 뜨거운 하늘 + 큰 해 + 피라미드 + 모래 언덕 + 야자수
  const sky=['#f8c060','#f8b458','#f4a450','#f09448','#e88440','#e07438','#d86430'];
  g.fillStyle=sky[sky.length-1];g.fillRect(0,0,W,H);for(let i=0;i<sky.length;i++){g.fillStyle=sky[i];g.fillRect(0,i*43,W,44)}
  disc(g,610,110,46,'#fff0b0');disc(g,610,110,40,'#fff8d8');
  for(const [px0,pw,ph,cl] of [[60,220,130,'#c88a48'],[300,170,100,'#b87a40'],[520,260,150,'#c88a48']]){for(let y=0;y<ph;y++){const w=Math.round(pw/2*(y/ph));g.fillStyle=y%10<1?'#a86a38':cl;g.fillRect(px0+pw/2-w,380-ph+y,w*2,1)}g.fillStyle='#e0a860';for(let y=0;y<ph;y++){const w=Math.round(pw/2*(y/ph));g.fillRect(px0+pw/2-w,380-ph+y,Math.max(1,w*0.5),1)}}
  g.fillStyle='#e8b060';for(let x=0;x<W;x++){const h=30+Math.sin(x*0.011)*16+Math.sin(x*0.04)*5;g.fillRect(x,392-h,1,h+80)}
  g.fillStyle='#d89a50';for(let x=0;x<W;x++){const h=18+Math.sin(x*0.02+2)*10;g.fillRect(x,412-h,1,h+60)}
  for(const tx of [40,720]){g.fillStyle='#5a3a20';for(let i=0;i<50;i++)g.fillRect(tx+Math.round(Math.sin(i*0.05)*6),340+i,4,1);g.fillStyle='#3a8a3a';for(let k=0;k<5;k++){const a=-2.6+k*0.55;for(let r=0;r<26;r++)g.fillRect(tx+2+Math.round(Math.cos(a)*r),340+Math.round(Math.sin(a)*r*0.7+r*r*0.012),3,2)}}
  pal={top:'#f0d090',top2:'#d8b070',edge:'#c89858',wallA:'#c08850',wallB:'#b07c48',brick:'#906038',rim:'#d8a868',grass:'#f8e0a0',plat:'#e0b870',plat2:'#b88a48',platLine:'#8a6030'};
 }else if(th===4){ // 네온 시티: 보랏빛 밤하늘 + 빌딩 숲 + 불 켜진 창문 + 네온 간판
  const sky=['#120a28','#1a0e36','#221244','#2a1650','#341a5c','#3e1e66','#4a2270'];
  g.fillStyle=sky[sky.length-1];g.fillRect(0,0,W,H);for(let i=0;i<sky.length;i++){g.fillStyle=sky[i];g.fillRect(0,i*43,W,44)}
  for(let i=0;i<70;i++){g.fillStyle='#d8c8ff';g.fillRect(rnd()*W|0,rnd()*140|0,1,1)}
  disc(g,120,80,22,'#f0e8ff');disc(g,128,74,20,'#221244');
  for(const [layer,base,cl,win] of [[0,300,'#2a1a48','#6a5a9a'],[1,360,'#1a1030','#6e5c34']]){let x=-10;while(x<W){const w=40+rnd()*60|0,h=(layer?80:140)+rnd()*(layer?90:110)|0;g.fillStyle=cl;g.fillRect(x,base-h+(layer?60:0),w,h+200);
    for(let wy=base-h+(layer?66:8);wy<base+(layer?60:0)-6;wy+=9)for(let wx=x+5;wx<x+w-5;wx+=8)if(rnd()<0.45){g.fillStyle=win;g.fillRect(wx,wy,3,4)}
    if(layer&&rnd()<0.35){const nc=['#ff3c8a','#3cf0ff','#ffe03c'][rnd()*3|0];g.fillStyle=nc;g.fillRect(x+6,base-h+50,w-12,3);g.fillRect(x+6,base-h+50,3,12)}
    x+=w+2}}
  g.fillStyle='#0e0820';g.fillRect(0,400,W,H-400);
  pal={top:'#8a8a9a',top2:'#6a6a7a',edge:'#3cf0ff',wallA:'#4a4a5a',wallB:'#40404e',brick:'#30303c',rim:'#6a6a7a',grass:'#ff3c8a',plat:'#9a9aae',plat2:'#6a6a80',platLine:'#3cf0ff'};
 }else{ // 노을 신전
  const sky=['#2a1b4a','#3b2460','#5a2f72','#86407a','#b85a70','#e07a5f','#f2a65a'];
  g.fillStyle=sky[sky.length-1];g.fillRect(0,0,W,H);for(let i=0;i<sky.length;i++){g.fillStyle=sky[i];g.fillRect(0,i*43,W,44)}
  g.fillStyle='#f2a65a';g.fillRect(0,300,W,H-300);
  disc(g,590,238,36,'#ffd37a');disc(g,590,238,29,'#ffe9a8');
  for(let i=0;i<80;i++){g.fillStyle=rnd()>0.5?'#ffffff':'#d8c8ff';g.fillRect(rnd()*W|0,rnd()*150|0,1,1)}
  for(const [cx,cy,w] of [[100,88,70],[320,50,95],[690,112,60],[500,150,85],[40,180,50]]){g.fillStyle='#c87090';g.fillRect(cx,cy,w,7);g.fillRect(cx+9,cy-5,w-22,5);g.fillStyle='#e8a0a8';g.fillRect(cx+4,cy,w-10,2)}
  g.fillStyle='#6a3a6a';for(let x=0;x<W;x++){const h=50+Math.sin(x*0.016)*22+Math.sin(x*0.06)*7;g.fillRect(x,375-h,1,h+80)}
  g.fillStyle='#4a2a58';for(let x=0;x<W;x++){const h=30+Math.sin(x*0.028+2)*16+Math.sin(x*0.09)*5;g.fillRect(x,400-h,1,h+80)}
  g.fillStyle='#3a2048';for(let i=0;i<9;i++){const x=25+i*94;g.fillRect(x,288,12,100);g.fillRect(x-4,283,20,6)}
  g.fillRect(0,378,W,H-378);
  pal={top:'#4caf50',top2:'#2e7d32',edge:'#8a7a9a',wallA:'#6a5a7a',wallB:'#5a4a6a',brick:'#4a3a5a',rim:'#8a7a9a',grass:'#66c26a',plat:'#b07840',plat2:'#7a4e28',platLine:'#5a3a20'};
 }
 // 큰 맵(3~4인용): 배경 풍경을 맵 배율만큼 키운 뒤 그 위에 무대를 그림
 const SC=STAGE.s||1;if(SC!==1){const big=document.createElement('canvas');big.width=Math.round(W*SC);big.height=Math.round(H*SC);const bg=big.getContext('2d');bg.imageSmoothingEnabled=false;bg.drawImage(c,0,0,big.width,big.height);c=big;g=bg}
 // 땅(본 무대 + 추가 땅): 윗면 + 매달릴 수 있는 곧은 절벽 벽 + 아래로 좁아지는 바위(얹힌 블록은 생략)
 for(const m0 of solids()){
 // 얹힌 블록(rest)은 아래 땅의 윗면 띠까지 벽 무늬를 이어서 그려서 땅과 한 덩어리로 보이게
 const m=m0.rest?{...m0,b:m0.b+10}:m0;
 g.fillStyle=OL;g.fillRect(m.x0-1,m.y-1,m.x1-m.x0+2,m.b-m.y+(m0.rest?1:2));
 for(let y=m.y+10;y<m.b;y++){g.fillStyle=((y-m.y)%12<6)?pal.wallA:pal.wallB;g.fillRect(m.x0,y,m.x1-m.x0,1)}
 for(let y=m.y+10;y<m.b;y+=12)for(let x=m.x0+((y/12|0)%2?8:0);x<m.x1;x+=16){g.fillStyle=pal.brick;g.fillRect(x,y,1,6)}
 g.fillStyle=pal.rim;g.fillRect(m.x0,m.y+10,2,m.b-m.y-10);g.fillRect(m.x1-2,m.y+10,2,m.b-m.y-10);
 if(!m.rest){const dep=m===STAGE.main?60:Math.min(40,(m.x1-m.x0)/3);for(let y=0;y<dep;y++){const inset=Math.floor(y*y/(dep/2))+1;const x0=m.x0+inset,x1=m.x1-inset;if(x1<=x0)break;g.fillStyle=OL;g.fillRect(x0-1,m.b+y,x1-x0+2,1);g.fillStyle=y%9<5?pal.wallB:pal.brick;g.fillRect(x0,m.b+y,x1-x0,1)}}
 g.fillStyle=pal.top;g.fillRect(m.x0,m.y,m.x1-m.x0,4);g.fillStyle=pal.top2;g.fillRect(m.x0,m.y+4,m.x1-m.x0,2);
 g.fillStyle=pal.edge;g.fillRect(m.x0,m.y+6,m.x1-m.x0,4);
 for(let x=m.x0;x<m.x1;x+=14){g.fillStyle=pal.brick;g.fillRect(x,m.y+6,1,4)}
 for(let x=m.x0+3;x<m.x1;x+=7){g.fillStyle=pal.grass;g.fillRect(x,m.y-1,2,1)}
 if(th===1)for(let x=m.x0;x<m.x1;x+=9){g.fillStyle='#e8f6ff';g.fillRect(x,m.y+10,2,3+((x*7)%5))} // 고드름
 }
 c.pal=pal;c.th=th;
 c.stage=STAGE;BG=c;
}
// 발판은 움직일 수 있어서 매 프레임 그림
function drawPlats(g,fr){platsAt(fr||0);const pal=BG.pal,th=BG.th;
 for(const p of STAGE.plats){
  g.fillStyle=OL;g.fillRect(p.x0-1,p.y-1,p.x1-p.x0+2,7);
  g.fillStyle=pal.plat;g.fillRect(p.x0,p.y,p.x1-p.x0,3);g.fillStyle=pal.plat2;g.fillRect(p.x0,p.y+3,p.x1-p.x0,2);
  for(let x=p.x0+10;x<p.x1;x+=20){g.fillStyle=pal.platLine;g.fillRect(x,p.y,1,5)}
  g.fillStyle=pal.platLine;g.fillRect(p.x0+6,p.y+5,2,6);g.fillRect(p.x1-8,p.y+5,2,6);
  if(th===2){g.fillStyle='#b03030';g.fillRect(p.x0-4,p.y-2,p.x1-p.x0+8,2)}
  if(p.mx){g.fillStyle=th===4?'#3cf0ff':pal.platLine;g.fillRect(p.x0+2,p.y+6,p.x1-p.x0-4,1)}
 }
}

// --- 이펙트 ---
const FX={parts:[],texts:[],trails:{},shake:0,flash:0,spFlash:null,banner:null,sp2:null,sfin:null};
const SP2_COL={fire:['#ff3020','#ffb030','#fff0a0'],wind:['#bfe8ff','#ffffff','#7ad8ff'],cheese:['#ffd23c','#e05a2a','#fff0c0'],ice:['#bfe8ff','#ffffff','#5ab0ff'],petal:['#ffb0d0','#ffffff','#ff6aa0'],gold:['#ffd040','#fff0a0','#e8a020'],storm:['#a0b8ff','#ffffff','#ffe066'],sand:['#e8c070','#ffe0a0','#40d0c0'],money:['#5ae070','#ffd040','#ffffff'],tea:['#c87a3a','#fff4e0','#3a6ad8'],fiesta:['#ff8a1e','#ffd23c','#d83aa8'],void:['#a060ff','#ffffff','#7ae0ff'],muay:['#ff2a40','#ffd0a0','#ffffff'],dragon:['#ffd040','#ff3a2a','#fff0a0'],zen:['#ffd040','#ff9a1e','#fff6d0']};
function fxReset(){FX.mask={};FX.slow=null;FX.dragon=null;FX.bell=null;FX.hands=null;FX.cal=[];FX.ufo=null;FX.bhole=null;FX.tea=null;FX.sun=null;FX.cash=null;FX.parts=[];FX.texts=[];FX.trails={};FX.shake=0;FX.flash=0;FX.spFlash=null;FX.sp2=null;FX.sfin=null}
function burst(x,y,n,cols,spd,life,size,grav){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=spd*(0.3+Math.random()*0.7);FX.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:life*(0.6+Math.random()*0.4),ml:life,c:cols[i%cols.length],s:size,g:grav||0})}}
function onEvent(ev,view){
 const F=id=>view.f.find(f=>f.id===id);
 switch(ev.e){
  case 'hit':{
   const p=ev.p;FX.shake=Math.max(FX.shake,Math.min(10,p*0.6));
   burst(ev.x,ev.y,8+Math.floor(p*1.5),['#ffffff','#ffe066','#ffb030'],2+p*0.35,14,2);
   FX.parts.push({x:ev.x,y:ev.y,ring:1,r:3,life:10,ml:10,c:'#ffffff'});
   if(p>9)FX.parts.push({x:ev.x,y:ev.y,ring:1,r:5,life:16,ml:16,c:'#ffd23c'});
   FX.texts.push({x:ev.x,y:ev.y-8,s:String(ev.dm),c:'#ffffff',life:40,vy:-0.6,sz:9});
   sfx('hit',p);break}
  case 'ko':{
   FX.shake=14;FX.flash=8;
   const ang=Math.atan2(-ev.dy||0,-ev.dx||0);
   for(let i=0;i<40;i++){const a=ang+(Math.random()-0.5)*1.2,s=3+Math.random()*7;FX.parts.push({x:ev.x,y:ev.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:40,ml:40,c:['#ffffff','#ffe066','#ff6040','#ff3080'][i%4],s:3})}
   FX.parts.push({x:ev.x,y:ev.y,beam:1,a:ang,life:30,ml:30,c:'#ffffff'});
   FX.texts.push({x:Math.max(40,Math.min(W*(STAGE.s||1)-40,ev.x)),y:Math.max(30,Math.min(H*(STAGE.s||1)-60,ev.y)),s:'KO!',c:'#ff5050',life:70,vy:-0.3,sz:22});
   sfx('ko');break}
  case 'jump':burst(ev.x,ev.y,5,['#e8d8c8'],1.2,14,2,-0.02);sfx('jump');break;
  case 'djump':FX.parts.push({x:ev.x,y:ev.y,ring:1,r:2,life:12,ml:12,c:'#ffffff'});sfx('jump');break;
  case 'land':burst(ev.x,ev.y,ev.p>1?10:5,['#e8d8c8','#c8b8a8'],1.5*ev.p,16,2,-0.02);break;
  case 'txt':FX.texts.push({x:ev.x,y:ev.y,s:ev.s,c:ev.c,life:ev.l||45,vy:ev.l?-0.25:-0.5,sz:11});sfx('boing');break;
  case 'shake':FX.shake=Math.max(FX.shake,ev.p);break;
  case 'boom':burst(ev.x,ev.y,26,['#ffffff','#ffd23c','#ff6a3c','#5a5a6a'],5,26,4,0.05);FX.parts.push({x:ev.x,y:ev.y,ring:1,r:44,c:'#ffb040',life:14,ml:14});FX.flash=Math.max(FX.flash,3);sfx('boom');break;
  case 'pick':burst(ev.x,ev.y,8,['#fff6c0','#ffffff'],2,14,2,-0.03);sfx('pick');break;
  case 'laser':FX.parts.push({lz:1,x0:ev.x0,y0:ev.y0,x1:ev.x1,y1:ev.y1,life:16,ml:16});burst(ev.x0,ev.y0,8,['#ff2030','#ffffff','#ff8a90'],3,12,2,0);FX.flash=Math.max(FX.flash,2);FX.shake=Math.max(FX.shake,4);sfx('laser');break;
  case 'shot':burst(ev.x,ev.y,5,['#ffffff','#ffe066'],2.5,8,2,0);sfx('shot');break;
  case 'shield':FX.parts.push({x:ev.x,y:ev.y,ring:1,r:34,c:'#7ad8ff',life:16,ml:16});burst(ev.x,ev.y,16,['#7ad8ff','#ffffff','#3a8adf'],3.5,18,2,0);FX.flash=Math.max(FX.flash,2);sfx('shield');break;
  case 'heal':burst(ev.x,ev.y,14,['#60ff80','#c0ffd0','#ffffff'],2,24,2,-0.06);sfx('heal');break;
  case 'sp2':{const f=F(ev.id),M=f&&CHARS[f.ch].moves.sp2;FX.sp2={id:ev.id,t:16,e:0,th:M?M.th:'fire',ch:f?f.ch:'andrew'};FX.flash=6;FX.shake=Math.max(FX.shake,8);sfx('sp2');
   const cols=SP2_COL[FX.sp2.th];for(let i=0;i<3;i++)FX.parts.push({x:ev.x,y:ev.y,ring:1,r:10+i*14,c:cols[i],life:20+i*4,ml:20+i*4});burst(ev.x,ev.y,30,cols,6,30,3,0);break}
  case 'ghost':{const f=F(ev.id);if(f)FX.parts.push({ghost:1,f:{...f,x:ev.x,y:ev.y,face:ev.face},life:14,ml:14});break}
  case 'warn':FX.parts.push({warn:1,x:ev.x,y:ev.y,c:ev.c,life:ev.t||12,ml:ev.t||12});break;
  case 'pillar':FX.parts.push({pillar:1,x:ev.x,y:ev.y,w:ev.w,h:ev.h,big:ev.big,life:40,ml:40});burst(ev.x,ev.y-ev.h/2,ev.big?24:10,SP2_COL.ice,ev.big?6:3,24,3,0.1);FX.shake=Math.max(FX.shake,ev.big?12:6);sfx('hit',ev.big?14:6);break;
  case 'slashline':FX.parts.push({sline:1,x0:ev.x0,x1:ev.x1,y:ev.y,life:30,ml:30});FX.flash=Math.max(FX.flash,4);sfx('shot');break;
  case 'xslash':FX.parts.push({xs:1,x:ev.x,y:ev.y,life:18,ml:18});burst(ev.x,ev.y,18,SP2_COL.petal,4,30,3,0.03);break;
  case 'storm':FX.storm={t:ev.t||80};break;
  case 'bolt':FX.parts.push({bolt:1,x:ev.x,y:ev.y,w:ev.w,big:ev.big,life:14,ml:14,seed:Math.random()*1000|0});FX.flash=Math.max(FX.flash,ev.big?8:4);FX.shake=Math.max(FX.shake,ev.big?14:6);burst(ev.x,ev.y,12,SP2_COL.storm,4,18,2,0);sfx('shot');break;
  case 'calavera':(FX.cal=FX.cal||[]).push({x:ev.x,y:ev.y,i:ev.i,t:ev.t||84,ml:ev.t||84});burst(ev.x,ev.y,10,['#8a6a4a','#5a4a3a'],3,20,3,0.2);break;
  case 'marigold':burst(ev.x,ev.y,14,['#ff8a1e','#ffb030','#ffd23c','#d83aa8'],3.5,30,3,0.06);sfx('hit',4);break;
  case 'gfield':for(let i=0;i<3;i++)FX.parts.push({x:ev.x,y:ev.y,gring:1,r:110-i*30,life:ev.t||24,ml:ev.t||24});sfx('shield');break;
  case 'blink':burst(ev.x,ev.y,14,['#7ae0ff','#ffffff','#7ad85a'],ev.b?4:2.5,16,2,0);FX.parts.push({x:ev.x,y:ev.y,ring:1,r:6,c:'#7ae0ff',life:12,ml:12});if(ev.b)sfx('shot');break;
  case 'cpop':burst(ev.x,ev.y,ev.s?6:10,['#ffe066','#ff3a2a','#ffffff'],ev.s?2.5:3.5,12,2,0.05);sfx('shot');break;
  case 'fwork':{const n=ev.big?5:3;for(let i=0;i<n;i++){const ox=(i-(n-1)/2)*(ev.big?40:26),oy=-Math.abs(ox)*0.4;burst(ev.x+ox,ev.y+oy,ev.big?24:16,[['#ff3a2a','#ffd040','#ffffff'],['#3ad0ff','#ffffff','#ffd040'],['#7ae05a','#ffd040','#ff3a8a']][i%3],ev.big?5:4,34,3,0.06);FX.parts.push({x:ev.x+ox,y:ev.y+oy,ring:1,r:12,c:'#ffd040',life:16,ml:16})}FX.flash=Math.max(FX.flash,4);FX.shake=Math.max(FX.shake,ev.big?16:8);sfx('hit',8);break}
  case 'mask':{(FX.mask=FX.mask||{})[ev.id]={m:ev.m,t:60};const f=F(ev.id);if(f)burst(f.x,f.y-52,10,[{red:'#e02828',blue:'#2a6ae0',gold:'#ffc820'}[ev.m],'#ffffff'],3,16,2,0);break}
  case 'petal':burst(ev.x,ev.y,12,['#ffb0d0','#ff5a9a','#fff0f6','#ff8a1e'],2.6,34,2,0.04);break;
  case 'bowlring':FX.parts.push({x:ev.x,y:ev.y,ring:1,r:ev.r||50,c:'#ffd040',life:16,ml:16});FX.parts.push({x:ev.x,y:ev.y,ring:1,r:(ev.r||50)*0.7,c:'#fff0a0',life:12,ml:12});sfx('shield');break;
  case 'hands':FX.hands={id:ev.id,t:ev.t||60};break;
  case 'palm':FX.parts.push({palm:1,x:ev.x,y:ev.y,d:ev.d,big:ev.big,life:ev.big?22:10,ml:ev.big?22:10});burst(ev.x,ev.y,ev.big?20:5,['#ffd040','#fff0a0'],ev.big?5:2,14,2,0);sfx('hit',ev.big?8:3);if(ev.big)FX.hands=null;break;
  case 'bellring':for(let i=0;i<(ev.big?4:2);i++)FX.parts.push({x:ev.x,y:ev.y,ring:1,r:30+i*26,c:i%2?'#fff0a0':'#ffd040',life:20+i*4,ml:20+i*4});FX.shake=Math.max(FX.shake,ev.big?18:6);if(FX.bell)FX.bell.ring=10;sfx('shield');break;
  case 'dragon':FX.dragon={id:ev.id,x:ev.x,y:ev.y,d:ev.d,t:0,ml:ev.t||80};sfx('sp');break;
  case 'bell':FX.bell={id:ev.id,x:ev.x,y:ev.y,t:0,ml:ev.t||104,ring:0};break;
  case 'ufo':FX.ufo={x:ev.x,y:ev.y,gy:ev.gy,t:ev.t||70,ml:ev.t||70};break;
  case 'bhole':FX.bhole={x:ev.x,y:ev.y,t:ev.t||84,ml:ev.t||84};FX.flash=Math.max(FX.flash,3);break;
  case 'nova':FX.bhole=null;FX.flash=12;FX.shake=Math.max(FX.shake,20);for(let i=0;i<5;i++)FX.parts.push({x:ev.x,y:ev.y,ring:1,r:10+i*16,c:SP2_COL.void[i%3],life:26+i*4,ml:26+i*4});burst(ev.x,ev.y,70,['#ffffff','#a060ff','#7ae0ff','#ffd23c'],10,40,4,0);sfx('boom');break;
  case 'tea':FX.tea={x:ev.x,y:ev.y,a:ev.a,b:ev.b,t:ev.t||60};break;
  case 'tableflip':FX.tea=null;FX.parts.push({tflip:1,x:ev.x,y:ev.y-20,vx:ev.face*7,vy:-7,g:0.5,d:ev.face,life:40,ml:40});burst(ev.x,ev.y-28,16,['#ffffff','#f4f4f4','#c87a3a','#3a6ad8'],6,28,3,0.25);FX.shake=Math.max(FX.shake,12);sfx('boom');break;
  case 'sun':FX.sun={x:ev.x,y:ev.y,t:ev.t||66,ml:ev.t||66};FX.flash=Math.max(FX.flash,4);break;
  case 'cashstorm':FX.cash={x:ev.x,t:ev.t||70};break;
  case 'eye':FX.eye={x:ev.x,y:ev.y,t:ev.t||70,ml:ev.t||70};break;
  case 'sunbeam':FX.parts.push({sbeam:1,x:ev.x,y:ev.y,w:ev.w,life:3,ml:3});if(Math.random()<0.6)burst(ev.x,ev.y,3,SP2_COL.sand,2.5,14,2,-0.05);break;
  case 'geyser':FX.parts.push({geyser:1,x:ev.x,y:ev.y,life:34,ml:34});burst(ev.x,ev.y,16,['#202020','#3a3a3a','#ffd040'],5,26,3,0.15);FX.shake=Math.max(FX.shake,10);sfx('boom');break;
  case 'goldburst':burst(ev.x,ev.y,40,['#ffd040','#fff0a0','#e8a020'],7,40,3,0.12);FX.parts.push({x:ev.x,y:ev.y,ring:1,r:20,c:'#ffd040',life:20,ml:20});break;
  case 'sth':{const cols=SP2_COL[ev.th]||SP2_COL.fire;burst(ev.x,ev.y,10,cols,4,16,3,0);FX.shake=Math.max(FX.shake,4);sfx('hit',6);break}
  case 'sfin':{const cols=SP2_COL[ev.th]||SP2_COL.fire;if(FX.sp2){FX.sp2.t=Math.min(FX.sp2.t,14);FX.sp2.done=1}FX.sfin={t:40,th:ev.th,x:ev.x,y:ev.y,s:ev.s};FX.flash=10;FX.shake=Math.max(FX.shake,18);
   for(let i=0;i<4;i++)FX.parts.push({x:ev.x,y:ev.y,ring:1,r:12+i*10,c:cols[i%3],life:22+i*5,ml:22+i*5});
   FX.parts.push({x:ev.x,y:ev.y+20,wave:1,r:120,c:cols[0],life:28,ml:28});burst(ev.x,ev.y,60,cols,9,40,4,0.05);
   FX.texts.push({x:ev.x,y:ev.y-50,s:ev.s||'피니시!',c:cols[0],life:80,vy:-0.4,sz:26});sfx('sfin');break}
  case 'sp':{const f=F(ev.id);FX.spFlash={id:ev.id,t:40,ch:f?f.ch:'andrew'};FX.flash=4;sfx('sp');break}
  case 'fight':sfx('fight');break;
  case 'atk':sfx('attack');break;
  case 'wave':FX.parts.push({x:ev.x,y:ev.y,wave:1,r:ev.r,c:ev.c,life:24,ml:24});FX.flash=Math.max(FX.flash,2);burst(ev.x,ev.y-4,14,['#e8d8c8',ev.c,'#ffffff'],4,20,3,0.12);sfx('hit',10);break;
 }
}
function updateFX(view){
 for(const p of FX.parts)if(p.wave&&p.life%3===0){const t=1-p.life/p.ml,rad=p.r*(1-(1-t)*(1-t));for(const sd of [-1,1])FX.parts.push({x:p.x+sd*rad,y:p.y-2,vx:sd*0.6+(Math.random()-0.5),vy:-2-Math.random()*2.5,life:18,ml:18,c:Math.random()<0.5?p.c:'#8a7a6a',s:3,g:0.25})}
 for(const p of FX.parts){p.life--;if(p.vx!==undefined){p.x+=p.vx;p.y+=p.vy;p.vx*=0.92;p.vy=p.vy*0.92+(p.g||0)}if(p.ring)p.r+=2}
 FX.parts=FX.parts.filter(p=>p.life>0);if(FX.parts.length>450)FX.parts.splice(0,FX.parts.length-450); // 파티클이 너무 많이 쌓이지 않게
 for(const t of FX.texts){t.life--;t.y+=t.vy}
 FX.texts=FX.texts.filter(t=>t.life>0);
 FX.shake*=0.85;if(FX.shake<0.3)FX.shake=0;
 if(FX.flash>0)FX.flash--;
 if(FX.spFlash&&--FX.spFlash.t<=0)FX.spFlash=null;
 if(FX.sp2){const s=FX.sp2,f=view.f.find(q=>q.id===s.id);s.e++; // 초필살 동작 중에는 화면 효과 유지, 끝나거나 헛치면 바로 사라짐
  if(f&&f.st==='move'&&f.mv==='sp2'&&!s.done&&s.e<240)s.t=16;else if(--s.t<=0)FX.sp2=null}
 if(FX.storm&&--FX.storm.t<=0)FX.storm=null;
 if(FX.eye&&--FX.eye.t<=0)FX.eye=null;
 if(FX.sun&&--FX.sun.t<=0)FX.sun=null;
 if(FX.cal&&FX.cal.length){for(const k of FX.cal)k.t--;FX.cal=FX.cal.filter(k=>k.t>0)}
 if(FX.ufo&&--FX.ufo.t<=0)FX.ufo=null;
 if(FX.hands&&--FX.hands.t<=0)FX.hands=null;
 if(FX.bell&&FX.bell.ring>0)FX.bell.ring--;
 for(const k of ['dragon','bell'])if(FX[k]){const D=FX[k],f=view.f.find(q=>q.id===D.id); // 초필살 동작 프레임에 맞춰 움직임 (멈춤 연출과 어긋나지 않게)
  if(f&&f.st==='move'&&f.mv==='sp2')D.t=Math.max(D.t,f.mf-6);else D.t++;if(D.t>=D.ml)FX[k]=null}
 if(FX.mask)for(const k in FX.mask)if(--FX.mask[k].t<=0)delete FX.mask[k];
 if(FX.bhole){if(--FX.bhole.t<=0)FX.bhole=null;else{const b=FX.bhole;for(let i=0;i<3;i++){const a=Math.random()*7,r=60+Math.random()*80;FX.parts.push({x:b.x+Math.cos(a)*r,y:b.y+Math.sin(a)*r,vx:-Math.cos(a)*r/14,vy:-Math.sin(a)*r/14,life:14,ml:14,c:Math.random()<0.5?'#a060ff':'#7ae0ff',s:2})}}}
 if(FX.tea&&--FX.tea.t<=0)FX.tea=null;
 if(FX.cash){if(--FX.cash.t<=0)FX.cash=null;else for(let i=0;i<2;i++)FX.parts.push({x:FX.cash.x+(Math.random()-0.5)*340,y:-10+Math.random()*60,vx:(Math.random()-0.5)*1.5,vy:2+Math.random()*2,g:0.15,life:70,ml:70,c:Math.random()<0.6?'#5aa85a':'#ffd040',s:3})}
 if(FX.storm&&Math.random()<0.9){const SC=STAGE.s||1;for(let i=0;i<4;i++)FX.parts.push({rain:1,x:Math.random()*W*SC,y:-10,vx:-2,vy:11,life:60,ml:60,c:'#a0b8ff',s:1})}
 if(FX.sfin&&--FX.sfin.t<=0)FX.sfin=null;
 if(FX.sp2){const f=view.f.find(q=>q.id===FX.sp2.id);if(f){const cols=SP2_COL[FX.sp2.th];for(let i=0;i<3;i++)FX.parts.push({x:f.x+(Math.random()-0.5)*50,y:f.y-Math.random()*60,vx:(Math.random()-0.5)*1.5,vy:-1.5-Math.random()*2,life:22,ml:22,c:cols[i],s:3})}}
 // 불꽃/바람 파티클
 for(const F of view.f){
  if(F.st==='emote'&&F.ch==='khalid'&&Math.random()<0.4)FX.parts.push({x:F.x+(Math.random()-0.5)*30,y:F.y-60,vx:(Math.random()-0.5)*1.5,vy:0.5+Math.random()*0.6,life:36,ml:36,c:['#5aa85a','#8ad08a'][Math.random()<0.5?0:1],s:3});
  if(F.st==='emote'&&!F.gone&&(F.an||0)%36===1)FX.texts.push({x:F.x+(Math.random()-0.5)*24,y:F.y-50,s:Math.random()<0.5?'♪':'♫',c:CHARS[F.ch].col.main,life:40,vy:-0.6,sz:12});
  if(F.st!=='move'||F.gone)continue;const M=CHARS[F.ch].moves[F.mv];if(!M)continue;
  if(M.fire&&F.mf>=3&&F.mf<60&&Math.random()<0.9)FX.parts.push({x:F.x+(Math.random()-0.5)*10+F.face*4,y:F.y-30-Math.random()*20,vx:(Math.random()-0.5)*0.8,vy:1+Math.random(),life:16,ml:16,c:['#ffe066','#ff9030','#ff4020'][Math.random()*3|0],s:3,g:0});
  if(M.petal&&F.mf>=12&&F.mf<=72&&Math.random()<0.8)FX.parts.push({x:F.x+(Math.random()-0.5)*90,y:F.y-70+Math.random()*30,vx:(Math.random()-0.5)*1.2,vy:0.6+Math.random()*0.8,life:40,ml:40,c:['#ffb0d0','#ff8ab8','#fff0f6'][Math.random()*3|0],s:2,g:0});
  if(M.ice&&F.mf>=58&&F.mf<=66)for(let i=0;i<3;i++)FX.parts.push({x:F.x+(Math.random()-0.5)*260,y:F.y-Math.random()*6,vx:(Math.random()-0.5)*1,vy:-1-Math.random()*2.5,life:24,ml:24,c:['#bfe8ff','#ffffff','#7ac8f0'][Math.random()*3|0],s:3,g:0.05});
  if(M.rain&&F.mf>=12&&F.mf<=70)for(let i=0;i<2;i++)FX.parts.push({x:F.x+(Math.random()-0.5)*160,y:F.y-110+Math.random()*20,vx:-0.4,vy:5+Math.random()*2,life:20,ml:20,c:'#8ab0ff',s:2});
  if(M.sand&&F.mf>=16&&F.mf<=90){const a=Math.random()*Math.PI*2,r=18+Math.random()*24;FX.parts.push({x:F.x+F.face*24+Math.cos(a)*r,y:F.y-22+Math.sin(a)*r*0.5,vx:-Math.sin(a)*2.2,vy:Math.cos(a)*0.8,life:14,ml:14,c:['#f0d080','#e0b860','#c8a050'][i3()],s:2})}
  if(M.sun&&F.mf>=4&&F.mf<=24){const a=Math.random()*Math.PI*2;FX.parts.push({x:F.x+Math.cos(a)*20,y:F.y-28+Math.sin(a)*26,vx:Math.cos(a)*0.8,vy:Math.sin(a)*0.8,life:12,ml:12,c:['#fff4a0','#ffd040','#ffa020'][i3()],s:2})}
  if(M.cash&&F.mf>=3&&F.mf<=(F.mv==='sp'?56:14)&&Math.random()<0.7)FX.parts.push({x:F.x+F.face*(10+Math.random()*30)+(F.mv==='sp'?(Math.random()-0.5)*60:0),y:F.y-40-Math.random()*(F.mv==='sp'?60:10),vx:(Math.random()-0.5)*1.5,vy:0.4+Math.random()*0.8,life:30,ml:30,c:['#5aa85a','#8ad08a','#e8e0a0'][i3()],s:3});
  if(M.wind&&F.mf>=10&&F.mf<=50){const a=Math.random()*Math.PI*2;FX.parts.push({x:F.x+Math.cos(a)*22,y:F.y-22+Math.sin(a)*10,vx:-Math.sin(a)*2,vy:Math.cos(a)*0.6,life:12,ml:12,c:'#d8f0ff',s:2})}
 }
}
function tipPoint(F,W){
 const M=F.st==='move'?CHARS[F.ch].moves[F.mv]:null;if(!M||!M.tip)return null;
 if(M.tip==='hip')return W.hip;if(M.tip==='blade')return bladeOf(W);if(M.tip==='prop')return {x:(W.fh.x+W.bh.x)/2+(W.fh.x-W.fe.x)*2.2,y:(W.fh.y+W.bh.y)/2+(W.fh.y-W.fe.y)*2.2};
 return W[M.tip];
}
function isActive(F){if(F.st!=='move')return false;const M=CHARS[F.ch].moves[F.mv];if(!M)return false;
 if(M.hits.some(h=>F.mf>=h.f0-1&&F.mf<=h.f1))return true;return M.tip&&F.mf>=(M.kf[1]?M.kf[1][0]:0)&&F.mf<=(M.kf[3]?M.kf[3][0]:0)}

// --- 전체 그리기 ---
let HAT_OUT=new Set();
let WC=null,CAM={x:0,y:0,st:null};
function render(ctx0,view,meId){
 RV=view;HAT_OUT=new Set(view.p.filter(P=>P.k==='hat').map(P=>P.own));
 if(!BG||BG.stage!==STAGE)makeBG();
 // 큰 맵은 넓은 세계 캔버스에 그린 뒤 화면 크기로 줄여서 보여줌
 const SC=STAGE.s||1,WW=W*SC,WH=H*SC;
 if(SC!==1&&(!WC||WC.width!==Math.round(WW))){WC=document.createElement('canvas');WC.width=Math.round(WW);WC.height=Math.round(WH)}
 const ctx=SC!==1?WC.getContext('2d'):ctx0;
 ctx.imageSmoothingEnabled=false;ctx0.imageSmoothingEnabled=false;
 ctx.save();
 const sx=FX.shake?Math.round((Math.random()-0.5)*FX.shake):0,sy=FX.shake?Math.round((Math.random()-0.5)*FX.shake):0;
 ctx.translate(sx,sy);
 ctx.drawImage(BG,0,0);
 drawPlats(ctx,view.pf??view.fr);
 if(FX.spFlash){ctx.fillStyle='rgba(10,0,20,'+(0.55*Math.min(1,FX.spFlash.t/12))+')';ctx.fillRect(-20,-20,WW+40,WH+40)}
 if(FX.sp2){ // 강화 필살기: 화면 전체가 테마 색으로 물들고, 캐릭터에서 뻗어 나가는 집중선
  const s=FX.sp2,f=view.f.find(q=>q.id===s.id),cols=SP2_COL[s.th],a=Math.min(1,s.t/15);
  ctx.fillStyle='rgba(8,0,16,'+(0.62*a)+')';ctx.fillRect(-20,-20,WW+40,WH+40);
  ctx.globalAlpha=0.22*a;ctx.fillStyle=cols[0];ctx.fillRect(-20,-20,WW+40,WH+40);ctx.globalAlpha=1;
  if(f){const cx=f.x,cy=f.y-30;ctx.save();ctx.globalAlpha=0.55*a;
   for(let i=0;i<36;i++){const ang=i*Math.PI/18+(view.fr||0)*0.02,r0=60+((i*37+(view.fr||0)*9)%80),len=200+((i*53)%300);
    ctx.strokeStyle=cols[i%3];ctx.lineWidth=1+(i%3);ctx.beginPath();ctx.moveTo(cx+Math.cos(ang)*r0,cy+Math.sin(ang)*r0);ctx.lineTo(cx+Math.cos(ang)*(r0+len),cy+Math.sin(ang)*(r0+len));ctx.stroke()}
   ctx.restore();ctx.globalAlpha=0.35*a;disc(ctx,cx,cy,46+Math.sin((view.fr||0)*0.3)*6,cols[1]);ctx.globalAlpha=1}
 }
 if(FX.storm){ctx.fillStyle='rgba(20,24,50,'+(0.45*Math.min(1,FX.storm.t/10))+')';ctx.fillRect(-20,-20,WW+40,WH+40)}
 if(FX.eye){const e=FX.eye,k=Math.min(1,(e.ml-e.t)/10,e.t/10),x=e.x,y=e.y,bl=Math.sin((view.fr||0)*0.15)*2; // 라의 눈
  ctx.save();ctx.globalAlpha=k;disc(ctx,x,y,46,'rgba(255,224,120,0.35)');ctx.fillStyle=OL;ctx.beginPath();ctx.ellipse(x,y,38,16+bl,0,0,7);ctx.fill();ctx.fillStyle='#fff6d0';ctx.beginPath();ctx.ellipse(x,y,35,13+bl,0,0,7);ctx.fill();
  disc(ctx,x,y,10,OL);disc(ctx,x,y,9,'#2060c0');disc(ctx,x,y,4,'#000');rect(ctx,x-3,y-5,3,3,'#fff');
  ctx.strokeStyle=OL;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-38,y-18);ctx.quadraticCurveTo(x,y-34,x+40,y-16);ctx.stroke();ctx.strokeStyle='#ffd040';ctx.lineWidth=2;ctx.stroke();
  ctx.strokeStyle=OL;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-6,y+16);ctx.lineTo(x-10,y+38);ctx.quadraticCurveTo(x-14,y+46,x-22,y+40);ctx.stroke();ctx.strokeStyle='#ffd040';ctx.lineWidth=2;ctx.stroke();
  ctx.beginPath();ctx.moveTo(x+14,y+14);ctx.lineTo(x+30,y+34);ctx.strokeStyle=OL;ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle='#ffd040';ctx.lineWidth=2;ctx.stroke();ctx.restore()}
 if(FX.ufo){const u=FX.ufo,el=u.ml-u.t,k=Math.min(1,el/10,u.t/8),x=u.x,y=u.y-(1-k)*60,fr=view.fr||0; // UFO + 견인 광선
  ctx.save();if(el>=14&&el<58){ctx.globalAlpha=0.28+0.08*Math.sin(fr*0.5);ctx.fillStyle='#7ae0ff';ctx.beginPath();ctx.moveTo(x-12,y+8);ctx.lineTo(x+12,y+8);ctx.lineTo(x+34,u.gy);ctx.lineTo(x-34,u.gy);ctx.fill();ctx.globalAlpha=0.5;for(let i=0;i<4;i++){const yy=y+10+((fr*3+i*30)%(u.gy-y-10));const w=12+(yy-y)/(u.gy-y)*22;rect(ctx,x-w,yy,w*2,2,'#ffffff')}}
  ctx.globalAlpha=1;ctx.fillStyle=OL;ctx.beginPath();ctx.ellipse(x,y,34,10,0,0,7);ctx.fill();ctx.fillStyle='#a8b0c8';ctx.beginPath();ctx.ellipse(x,y,32,8,0,0,7);ctx.fill();rect(ctx,x-30,y,60,2,'#6a7088');
  ctx.fillStyle=OL;ctx.beginPath();ctx.ellipse(x,y-6,15,11,0,Math.PI,0);ctx.fill();ctx.fillStyle='#7ae0ff';ctx.beginPath();ctx.ellipse(x,y-6,13,9,0,Math.PI,0);ctx.fill();disc(ctx,x-4,y-10,2,'#ffffff');
  for(let i=0;i<5;i++)disc(ctx,x-24+i*12,y+2,2,(fr>>2)%5===i?'#ffe066':'#ff6aa0');ctx.restore()}
 if(FX.sun){const e=FX.sun,k=Math.min(1,(e.ml-e.t)/12,e.t/8),x=e.x,y=e.y,fr=view.fr||0; // 하늘의 태양
  ctx.save();ctx.globalAlpha=k;disc(ctx,x,y,58+Math.sin(fr*0.2)*4,'rgba(255,200,80,0.3)');
  for(let i=0;i<12;i++){const a=i*Math.PI/6+fr*0.03;seg(ctx,x+Math.cos(a)*36,y+Math.sin(a)*36,x+Math.cos(a)*(50+(i%2)*8),y+Math.sin(a)*(50+(i%2)*8),5,'#ffb020')}
  disc(ctx,x,y,34,OL);disc(ctx,x,y,32,'#ffb020');disc(ctx,x,y,26,'#ffd860');disc(ctx,x-8,y-8,8,'#fff6c0');ctx.restore()}
 if(FX.tea){const T=FX.tea,tx=T.x,ty=T.y; // 티 테이블 (캐릭터 앞)
  rect(ctx,tx-2,ty-20,4,20,OL);rect(ctx,tx-1,ty-19,2,18,'#6a3a1a');rect(ctx,tx-10,ty-2,20,3,OL);
  rect(ctx,tx-20,ty-24,40,6,OL);rect(ctx,tx-19,ty-23,38,4,'#ffffff');rect(ctx,tx-19,ty-20,38,1,'#d8d0e0');for(let i=-18;i<19;i+=6)rect(ctx,tx+i,ty-19,3,2,'#d84a6a');
  rect(ctx,tx-7,ty-32,10,8,OL);rect(ctx,tx-6,ty-31,8,6,'#f4f4f4');rect(ctx,tx-6,ty-29,8,1,'#3a6ad8');rect(ctx,tx+3,ty-30,4,2,OL);rect(ctx,tx-4,ty-34,4,2,OL);
  rect(ctx,tx+8,ty-28,7,4,OL);rect(ctx,tx+9,ty-27,5,2,'#e8c080')}
 // 투사체
 for(const P of view.p){
  if(P.k==='pizza'){const a=P.spin;disc(ctx,P.x,P.y,7,OL);disc(ctx,P.x,P.y,6,'#f0b040');disc(ctx,P.x,P.y,4,'#e05a2a');for(let i=0;i<3;i++)rect(ctx,P.x+Math.cos(a+i*2.1)*2.5-1,P.y+Math.sin(a+i*2.1)*2.5-1,2,2,'#a01818')}
  else if(P.k==='slash'){const d=P.vx>=0?1:-1;
   for(let i=-12;i<=12;i+=2){const t=i/12,x=P.x+d*(6-t*t*12);rect(ctx,x-1-(d>0?2:0),P.y+i-1,5,3,OL)}
   for(let i=-11;i<=11;i+=2){const t=i/11,x=P.x+d*(6-t*t*12);rect(ctx,x-(d>0?2:0),P.y+i,3,2,Math.abs(t)<0.5?'#ffffff':'#d8b8ff')}
   if(Math.random()<0.6)FX.parts.push({x:P.x-d*4,y:P.y+(Math.random()-0.5)*20,vx:-d*0.8,vy:0,life:10,ml:10,c:'#b890ff',s:2})}
  else if(P.k==='scarab'){drawScarab(ctx,P.x,P.y,P.vx>=0?1:-1,P.spin)}
  else if(P.k==='hat'){const sq=Math.cos(P.spin*2.5);const w=Math.max(2,Math.abs(sq)*9);
   rect(ctx,P.x-11,P.y+3,22,4,OL);rect(ctx,P.x-10,P.y+4,20,2,'#16161c');rect(ctx,P.x-w/2-1,P.y-9,w+2,13,OL);rect(ctx,P.x-w/2,P.y-8,w,11,'#16161c');rect(ctx,P.x-w/2,P.y,w,2,'#7a1a1a');
   if(Math.random()<0.4)FX.parts.push({x:P.x,y:P.y,vx:-P.vx*0.2,vy:0,life:8,ml:8,c:'#a8b0c8',s:2})}
  else if(P.k==='falcon'){const d=P.vx>=0?1:-1,w=Math.sin(P.spin*4);
   ctx.fillStyle=OL;ctx.beginPath();ctx.moveTo(P.x-d*2,P.y);ctx.lineTo(P.x-d*10,P.y-10*w-2);ctx.lineTo(P.x+d*4,P.y-1);ctx.fill();
   disc(ctx,P.x,P.y,5,OL);disc(ctx,P.x,P.y,4,'#8a5a30');disc(ctx,P.x+d*5,P.y-2,3,OL);disc(ctx,P.x+d*5,P.y-2,2,'#f0e8d8');rect(ctx,P.x+d*7-(d<0?2:0),P.y-2,3,2,'#ffc030');
   seg(ctx,P.x-d*4,P.y+1,P.x-d*11,P.y+3,4,OL);seg(ctx,P.x-d*4,P.y+1,P.x-d*11,P.y+3,2,'#6a4020');
   ctx.fillStyle='#a87040';ctx.beginPath();ctx.moveTo(P.x-d*1,P.y);ctx.lineTo(P.x-d*9,P.y-9*w-1);ctx.lineTo(P.x+d*3,P.y-1);ctx.fill()}
  else if(P.k==='car'){const d=P.vx>=0?1:-1,x=P.x,y=P.y+4;
   rect(ctx,x-17,y-7,34,10,OL);rect(ctx,x-16,y-6,32,8,'#e8c040');rect(ctx,x-8+d*0,y-12,15,6,OL);rect(ctx,x-7,y-11,13,5,'#e8c040');rect(ctx,x-5+d*2,y-10,8,3,'#8ad0f0');
   rect(ctx,x+d*14-(d>0?1:0),y-5,2,2,'#fff8c0');rect(ctx,x-d*16-(d>0?0:1),y-5,2,2,'#e03030');
   for(const k of [-10,10]){disc(ctx,x+k,y+3,4,OL);disc(ctx,x+k,y+3,3,'#222');disc(ctx,x+k,y+3,1,'#bbb')}
   if(Math.random()<0.7)FX.parts.push({x:x-d*18,y:y,vx:-d*1.5,vy:-0.3,life:10,ml:10,c:'#c8c8c8',s:3})}
  else if(P.k==='coin'){const w=Math.max(1,Math.abs(Math.cos(P.y*0.12))*5);rect(ctx,P.x-w-1,P.y-6,w*2+2,12,OL);rect(ctx,P.x-w,P.y-5,w*2,10,'#ffd040');rect(ctx,P.x-w,P.y-5,Math.max(1,w-1),3,'#fff0a0')}
  else if(P.k==='goldbar'){ctx.fillStyle=OL;ctx.beginPath();ctx.moveTo(P.x-15,P.y+7);ctx.lineTo(P.x+15,P.y+7);ctx.lineTo(P.x+10,P.y-6);ctx.lineTo(P.x-10,P.y-6);ctx.fill();
   ctx.fillStyle='#ffd040';ctx.beginPath();ctx.moveTo(P.x-13,P.y+6);ctx.lineTo(P.x+13,P.y+6);ctx.lineTo(P.x+9,P.y-5);ctx.lineTo(P.x-9,P.y-5);ctx.fill();rect(ctx,P.x-8,P.y-4,16,2,'#fff0a0');
   if(Math.random()<0.5)FX.parts.push({x:P.x+(Math.random()-0.5)*20,y:P.y-8,vx:0,vy:-0.6,life:12,ml:12,c:'#fff0a0',s:2})}
  else if(P.k==='cactus'){const x=P.x,y=P.y+P.r;rect(ctx,x-4,y-26,8,26,OL);rect(ctx,x-3,y-25,6,25,'#3a9a3a');rect(ctx,x-11,y-18,7,4,OL);rect(ctx,x-11,y-24,4,10,OL);rect(ctx,x-10,y-23,2,8,'#3a9a3a');rect(ctx,x-10,y-17,6,2,'#3a9a3a');rect(ctx,x+4,y-14,7,4,OL);rect(ctx,x+7,y-21,4,10,OL);rect(ctx,x+8,y-20,2,8,'#3a9a3a');rect(ctx,x+4,y-13,6,2,'#3a9a3a');
   for(const [dx,dy] of [[-1,-22],[1,-16],[-1,-10],[1,-5]])rect(ctx,x+dx,y+dy,1,1,'#f4f4d0');if(P.life<40&&P.life%6<3)ctx.globalAlpha=1;disc(ctx,x,y-27,2,'#ff6aa0')}
  else if(P.k==='cracker'){const x=P.x,y=P.y+P.r-4;for(let i=-2;i<=2;i++){const xx=x+i*6,yy=y-Math.abs(i)*1.5;rect(ctx,xx-3,yy-7,6,9,OL);rect(ctx,xx-2,yy-6,4,7,'#d82020');rect(ctx,xx-2,yy-6,4,1,'#ffd040')}seg(ctx,x-14,y-6,x+14,y-6,1,'#ffd040');
   if(Math.random()<0.5)FX.parts.push({x:x+(Math.random()-0.5)*26,y:y-8,vx:(Math.random()-0.5)*2,vy:-1-Math.random()*2,life:10,ml:10,c:['#ffe066','#ff6a3c','#ffffff'][Math.random()*3|0],s:2,g:0.1})}
  else if(P.k==='bpalm'){drawBPalm(ctx,P.x,P.y,P.vx>=0?1:-1,P.life);if(Math.random()<0.6)FX.parts.push({x:P.x-Math.sign(P.vx)*(34+Math.random()*10),y:P.y+(Math.random()-0.5)*90,vx:-Math.sign(P.vx)*0.8,vy:-0.3,life:20,ml:20,c:['#ffd040','#fff0a0','#ff9a1e'][Math.random()*3|0],s:2,g:0})}
  else if(P.k==='lotus'){const d=P.vx>=0?1:-1,x=P.x,y=P.y;ctx.save();ctx.globalAlpha=0.35;disc(ctx,x,y,16,'#ffd040');ctx.restore(); // 연꽃 기운
   for(const [a,l] of [[-1.2,10],[-0.6,12],[0,13],[0.6,12],[1.2,10]]){ctx.save();ctx.translate(x,y+4);ctx.rotate(a);ctx.fillStyle=OL;ctx.beginPath();ctx.ellipse(0,-l/2,4,l/2+1,0,0,7);ctx.fill();ctx.fillStyle=Math.abs(a)>1?'#ff8ac0':'#ffc0dc';ctx.beginPath();ctx.ellipse(0,-l/2,3,l/2,0,0,7);ctx.fill();ctx.restore()}
   disc(ctx,x,y+3,3,'#ffd040');if(Math.random()<0.5)FX.parts.push({x:x-d*10,y:y+(Math.random()-0.5)*10,vx:-d*0.5,vy:-0.3,life:16,ml:16,c:['#ffd040','#ffc0dc'][Math.random()*2|0],s:2,g:0})}
  else if(P.k==='note'){const r=(P.big||P.r>=16)?1.5:1,x=P.x,y=P.y+Math.sin(((view.fr||0)+P.id*5)*0.4)*3,big=P.big||P.r>=16;ctx.save();ctx.globalAlpha=0.35;disc(ctx,x,y,P.r+4,big?'#ff8a1e':'#ffd23c');ctx.restore();
   disc(ctx,x-3*r,y+5*r,5*r,OL);disc(ctx,x-3*r,y+5*r,4*r,'#2a1a3a');rect(ctx,x+1*r,y-10*r,3*r,16*r,OL);rect(ctx,x+1.5*r,y-9*r,2*r,14*r,'#2a1a3a');rect(ctx,x+2*r,y-10*r,7*r,4*r,OL);rect(ctx,x+2.5*r,y-9.5*r,6*r,3*r,'#2a1a3a');
   if(Math.random()<0.5)FX.parts.push({x:x+(Math.random()-0.5)*12,y:y+(Math.random()-0.5)*12,vx:0,vy:-0.4,life:10,ml:10,c:big?'#ff8a1e':'#ffd23c',s:2})}
  else if(P.k==='bill'){const w=Math.max(2,Math.abs(Math.cos(P.y*0.08))*8);rect(ctx,P.x-w-1,P.y-5,w*2+2,10,OL);rect(ctx,P.x-w,P.y-4,w*2,8,'#5aa85a');rect(ctx,P.x-1,P.y-4,2,8,'#e8e0a0');rect(ctx,P.x-w,P.y-1,w*2,1,'#3a883a')}
  else if(P.k==='mbar'){const r=P.r;ctx.fillStyle=OL;ctx.beginPath();ctx.moveTo(P.x-r-2,P.y+r*0.5+2);ctx.lineTo(P.x+r+2,P.y+r*0.5+2);ctx.lineTo(P.x+r*0.66+2,P.y-r*0.45-2);ctx.lineTo(P.x-r*0.66-2,P.y-r*0.45-2);ctx.fill();
   ctx.fillStyle='#ffd040';ctx.beginPath();ctx.moveTo(P.x-r,P.y+r*0.5);ctx.lineTo(P.x+r,P.y+r*0.5);ctx.lineTo(P.x+r*0.66,P.y-r*0.45);ctx.lineTo(P.x-r*0.66,P.y-r*0.45);ctx.fill();
   rect(ctx,P.x-r*0.6,P.y-r*0.4,r*1.2,4,'#fff0a0');rect(ctx,P.x-r,P.y+r*0.5-4,r*2,4,'#c88a10');ctx.font='bold 14px monospace';ctx.textAlign='center';ctx.fillStyle='#a06a00';ctx.fillText('999',P.x,P.y+6);
   for(let i=0;i<2;i++)FX.parts.push({x:P.x+(Math.random()-0.5)*r*2,y:P.y-r*0.5,vx:0,vy:-1,life:14,ml:14,c:'#fff0a0',s:3})}
  else if(P.k==='gpizza'){ctx.save();ctx.translate(P.x,P.y);ctx.rotate(P.spin*0.2);disc(ctx,0,0,48,OL);disc(ctx,0,0,46,'#e8a040');disc(ctx,0,0,39,'#ffd860');disc(ctx,0,0,36,'#e85a2a');
   for(let i=0;i<9;i++){const a=i*0.7,r=8+(i*13)%26;disc(ctx,Math.cos(a)*r,Math.sin(a)*r,4,'#a01818');disc(ctx,Math.cos(a)*r-1,Math.sin(a)*r-1,1,'#ff7060')}
   for(let i=0;i<5;i++){const a=i*1.3+0.4,r=14+(i*7)%18;rect(ctx,Math.cos(a)*r-2,Math.sin(a)*r-1,4,2,'#3a8a3a')}ctx.restore();if(Math.random()<0.8)FX.parts.push({x:P.x+(Math.random()-0.5)*80,y:P.y-30,vx:0,vy:-1,life:12,ml:12,c:'#fff0c0',s:3})}
  else if(P.k==='bomb'){ctx.save();ctx.translate(P.x,P.y);ctx.rotate(P.spin);drawItemIcon(ctx,'bomb',0,7,view.fr);ctx.restore();if(Math.random()<0.6)FX.parts.push({x:P.x,y:P.y-6,vx:0,vy:-0.3,life:8,ml:8,c:'#ffb040',s:2})}
  else if(P.k==='toss'){ctx.save();ctx.translate(P.x,P.y);ctx.rotate(P.spin);drawItemIcon(ctx,P.it||'bomb',0,7,0);ctx.restore()}
  else if(P.k==='bullet'){const d=P.vx>=0?1:-1;rect(ctx,P.x-(d>0?10:0),P.y-2,10,4,OL);rect(ctx,P.x-(d>0?9:-1),P.y-1,8,2,'#ffe066');rect(ctx,P.x-(d>0?2:-1),P.y-1,2,2,'#ffffff')}
  else if(P.k==='meatball'){drawMeatball(ctx,P.x,P.y,P.r,P.spin);if(Math.random()<0.5)FX.parts.push({x:P.x-Math.sign(P.vx)*P.r,y:P.y+P.r-2,vx:-Math.sign(P.vx)*1,vy:-0.5,life:14,ml:14,c:'#c83020',s:2})}
 }
 // 맵에 떨어진 아이템
 for(const I of view.it||[]){const b=Math.round(Math.sin((view.fr||0)*0.12+I.id)*2);ctx.globalAlpha=0.35;disc(ctx,I.x,I.y-8+b,12,'#fff6c0');ctx.globalAlpha=1;drawItemIcon(ctx,I.k,I.x,I.y+b,view.fr)}
 if(FX.bhole){const b=FX.bhole,k=Math.min(1,(b.ml-b.t)/12),fr=view.fr||0;ctx.save();ctx.fillStyle='rgba(10,0,30,'+(0.4*k)+')';ctx.fillRect(-20,-20,W*(STAGE.s||1)+40,H*(STAGE.s||1)+40); // 블랙홀
  for(let i=0;i<3;i++){ctx.strokeStyle=['#a060ff','#7ae0ff','#ffffff'][i];ctx.lineWidth=3-i;ctx.globalAlpha=k*0.8;ctx.beginPath();ctx.ellipse(b.x,b.y,(56-i*10)*k,(20-i*3)*k,fr*0.05+i,0,7);ctx.stroke()}
  ctx.globalAlpha=k;disc(ctx,b.x,b.y,30*k,'#a060ff');disc(ctx,b.x,b.y,26*k,'#000000');ctx.restore()}
 for(const k of FX.cal||[]){const up=Math.min(1,(k.ml-k.t)/12),dn=Math.min(1,k.t/8),h=up*dn,x=k.x,y=k.y,bob=Math.sin(((view.fr||0)+k.i*7)*0.3)*2; // 해골 마리아치 악단
  ctx.save();ctx.beginPath();ctx.rect(x-30,y-80,60,80);ctx.clip();const oy=y+(1-h)*70+bob;
  rect(ctx,x-7,oy-38,14,26,OL);rect(ctx,x-6,oy-37,12,24,'#1a1a22');for(let r=0;r<4;r++)rect(ctx,x-5,oy-34+r*5,10,1,'#e8e0d0');rect(ctx,x-5,oy-12,3,12,OL);rect(ctx,x+2,oy-12,3,12,OL);rect(ctx,x-4,oy-12,1,11,'#e8e0d0');rect(ctx,x+3,oy-12,1,11,'#e8e0d0');
  disc(ctx,x,oy-46,9,OL);disc(ctx,x,oy-46,8,'#f4f0e4');disc(ctx,x-3,oy-47,3,'#111');disc(ctx,x+3,oy-47,3,'#111');disc(ctx,x-3,oy-47,1,['#ff8a1e','#d83aa8','#3a8adf'][k.i%3]);disc(ctx,x+3,oy-47,1,['#ff8a1e','#d83aa8','#3a8adf'][k.i%3]);rect(ctx,x-1,oy-44,2,2,'#111');for(let i=-3;i<=3;i+=2)rect(ctx,x+i,oy-41,1,2,'#111');
  rect(ctx,x-15,oy-56,30,3,OL);rect(ctx,x-14,oy-55,28,1,'#1a1a22');rect(ctx,x-6,oy-62,12,7,OL);rect(ctx,x-5,oy-61,10,5,'#1a1a22');rect(ctx,x-5,oy-57,10,1,'#d83aa8');
  if(k.i===1){rect(ctx,x+4,oy-30,14,3,OL);rect(ctx,x+5,oy-29,12,1,'#ffd040');rect(ctx,x+16,oy-33,4,9,OL);rect(ctx,x+17,oy-32,2,7,'#ffd040')}else{ctx.fillStyle=OL;ctx.beginPath();ctx.ellipse(x+(k.i?9:-9),oy-26,8,6,0,0,7);ctx.fill();ctx.fillStyle=k.i?'#c87a3a':'#e8a040';ctx.beginPath();ctx.ellipse(x+(k.i?9:-9),oy-26,7,5,0,0,7);ctx.fill()}
  ctx.restore();for(let i=0;i<2&&Math.random()<0.4;i++)FX.parts.push({x:x+(Math.random()-0.5)*40,y:oy-50,vx:(Math.random()-0.5),vy:-0.8,life:24,ml:24,note:1,c:['#ff8a1e','#ffd23c','#d83aa8'][(Math.random()*3)|0]})}
 if(FX.tea){const T=FX.tea; // 티 타임: 의자 두 개 (캐릭터 뒤)
  for(const cx of [T.a,T.b]){const d=cx<T.x?-1:1;rect(ctx,cx-8,T.y-12,16,4,OL);rect(ctx,cx-7,T.y-11,14,2,'#8a4a24');rect(ctx,cx+d*8-(d>0?2:0),T.y-34,4,24,OL);rect(ctx,cx+d*8-(d>0?1:-1),T.y-33,2,22,'#8a4a24');rect(ctx,cx-7,T.y-9,2,9,OL);rect(ctx,cx+5,T.y-9,2,9,OL)}}
 if(FX.hands){const f=view.f.find(q=>q.id===FX.hands.id);if(f){const k=Math.min(1,FX.hands.t/8),fr=view.fr||0; // 천수장: 등 뒤로 부채처럼 펼쳐진 황금 손
  ctx.save();ctx.globalAlpha=0.55*k;for(let i=0;i<11;i++){const a=-Math.PI/2+(i-5)*0.26+Math.sin(fr*0.2+i)*0.04,L=34+(i%2)*8,hx=f.x-f.face*6+Math.cos(a)*L,hy=f.y-34+Math.sin(a)*L;
   seg(ctx,f.x-f.face*6,f.y-34,hx,hy,3,'#ffd040');ctx.fillStyle='#fff0a0';ctx.beginPath();ctx.ellipse(hx,hy,4,6,a+Math.PI/2,0,7);ctx.fill()}ctx.restore()}}
 // 캐릭터
 if(FX.dragon)drawDragon(ctx,FX.dragon,view.fr||0,0);
 if(FX.bell)drawBell(ctx,FX.bell,view.fr||0);
 const order=view.f.filter(F=>F.st!=='dead'&&!F.gone).sort((a,b)=>(a.id===meId)-(b.id===meId));
 for(const F of order){
  const Wj={};
  if(F.inv>0&&F.st!=='move'&&(F.an%8<4)){ctx.globalAlpha=0.55}
  const flash=F.st==='hit'&&F.an<3;
  if((F.gauge||0)>=100)drawAura(ctx,F,view.fr||0);
  const W2=drawFighter(ctx,F,{flash,world:1});
  if(F.st==='hit'&&F.pz==='wrap'){const Cw=CHARS[F.ch],hh=Cw.hurt.h,hw=Cw.hurt.w/2+2;for(let i=0;i<8;i++){const yy=F.y-hh+4+i*(hh-6)/8+((view.fr>>3)%2);seg(ctx,F.x-hw,yy+(i%2?3:0),F.x+hw,yy+(i%2?0:3),5,OL);seg(ctx,F.x-hw,yy+(i%2?3:0),F.x+hw,yy+(i%2?0:3),3,'#f0e8d0')}}
  {const hk=holdK(F);if(hk&&W2&&W2.fh){if(hk==='laser'){ctx.save();ctx.translate(W2.fh.x,W2.fh.y);ctx.scale(F.face||1,1);drawItemIcon(ctx,'laser',3,6,0);ctx.restore()}else drawItemIcon(ctx,hk,W2.fh.x,W2.fh.y+5,view.fr)}}
  if(F.st==='throw'){const k=Math.min(1,(F.thrT||0)/60),C3=CHARS[F.ch],bx=Math.round(F.x-14),by=Math.round(F.y-C3.hurt.h-40);rect(ctx,bx,by,28,4,OL);rect(ctx,bx+1,by+1,Math.round(26*k),2,k>=1?'#ff6a3c':'#ffd23c')}
  if((F.ctr||0)>0){const C2=CHARS[F.ch];ctx.save();ctx.globalAlpha=0.45+0.3*Math.sin((view.fr||0)*0.6);ctx.strokeStyle='#7ad8ff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(F.x,F.y-C2.hurt.h/2,C2.hurt.w/2+10,C2.hurt.h/2+8,0,0,7);ctx.stroke();ctx.restore()}
  ctx.globalAlpha=1;
  // 잔상(공격 궤적)
  const tr=FX.trails[F.id]||(FX.trails[F.id]=[]);
  const tp=isActive(F)?tipPoint(F,W2):null;
  if(tp)tr.push({x:tp.x,y:tp.y,l:6});
  for(const t of tr)t.l--;
  FX.trails[F.id]=tr.filter(t=>t.l>0).slice(-7);
  const t2=FX.trails[F.id];
  for(let i=1;i<t2.length;i++){const a=t2[i-1],b=t2[i];const w=Math.max(1,Math.round(t2[i].l*0.9));seg(ctx,a.x,a.y,b.x,b.y,w,i>t2.length-3?'#ffffff':(CHARS[F.ch].col.main))}
  // 이름표
  const C=CHARS[F.ch],top=F.y-C.hurt.h-14;
  const tag=(F.name||((F.slot+1)+'P')).slice(0,10); // 머리 위에 플레이어가 정한 닉네임
  ctx.font='9px Galmuri9, monospace';ctx.textAlign='center';ctx.fillStyle=OL;
  for(const [ox,oy] of [[-1,0],[1,0],[0,-1],[0,1]])ctx.fillText(tag,Math.round(F.x)+ox,Math.round(top)+oy);
  ctx.fillStyle=SLOT_COL[F.slot];ctx.fillText(tag,Math.round(F.x),Math.round(top));
  rect(ctx,F.x-2,top+2,5,1,SLOT_COL[F.slot]);rect(ctx,F.x-1,top+3,3,1,SLOT_COL[F.slot]);
  { // 머리 위 작은 체력바 (PC/모바일 모두)
   const k=Math.max(0,C.hp-F.dmg)/C.hp,bx=Math.round(F.x-14),by=Math.round(top-16);
   rect(ctx,bx,by,28,5,OL);rect(ctx,bx+1,by+1,Math.round(26*k),3,k>0.5?'#46d36a':k>0.25?'#f2c23c':'#f24c3c');
  }
  // 기절 별
  if(F.st==='hit'&&F.stun>40){for(let i=0;i<3;i++){const a=F.an*0.2+i*2.1;rect(ctx,F.x+Math.cos(a)*9-1,F.y-C.hurt.h-4+Math.sin(a)*3,3,3,'#ffe066')}}
  // 부활 발판
  if(F.inv>60&&F.st==='air'){rect(ctx,F.x-12,F.y+2,24,3,OL);rect(ctx,F.x-11,F.y+2,22,2,SLOT_COL[F.slot])}
 }
 // 파티클
 for(const p of FX.parts){
  const k=p.life/p.ml;
  if(p.wave){const t=1-k,rad=p.r*(1-(1-t)*(1-t)),h=Math.round(30*(1-t)+4);
   rect(ctx,p.x-rad,p.y-1,rad*2,3,OL);rect(ctx,p.x-rad,p.y,rad*2,1,p.c);
   ctx.globalAlpha=Math.min(1,k*1.6);
   for(const sd of [-1,1])for(let dx=0;dx<16;dx+=2){const hh=Math.round(h*Math.sin(Math.PI*dx/16)),x=p.x+sd*(rad-dx);rect(ctx,x-1,p.y-hh-1,4,hh+1,OL);rect(ctx,x,p.y-hh,2,hh,dx<6?'#ffffff':p.c)}
   ctx.globalAlpha=1;continue}
 if(p.ghost){ctx.globalAlpha=0.45*k;drawFighter(ctx,p.f,{});ctx.globalAlpha=1;continue}
  if(p.warn){const r=14+Math.sin(p.life*0.8)*3;ctx.strokeStyle=p.c;ctx.lineWidth=2;ctx.globalAlpha=0.9;ctx.beginPath();ctx.arc(p.x,p.y-24,r,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(p.x-r-5,p.y-24);ctx.lineTo(p.x+r+5,p.y-24);ctx.moveTo(p.x,p.y-24-r-5);ctx.lineTo(p.x,p.y-24+r+5);ctx.stroke();ctx.globalAlpha=1;continue}
  if(p.pillar){const g=Math.min(1,(p.ml-p.life)/5),h=p.h*g,w=p.w;ctx.globalAlpha=Math.min(1,k*2);
   ctx.fillStyle=OL;ctx.beginPath();ctx.moveTo(p.x-w/2-2,p.y);ctx.lineTo(p.x-w/6,p.y-h-4);ctx.lineTo(p.x+w/6,p.y-h-4);ctx.lineTo(p.x+w/2+2,p.y);ctx.fill();
   ctx.fillStyle='#9ad4f4';ctx.beginPath();ctx.moveTo(p.x-w/2,p.y);ctx.lineTo(p.x-w/6,p.y-h);ctx.lineTo(p.x+w/6,p.y-h);ctx.lineTo(p.x+w/2,p.y);ctx.fill();
   ctx.fillStyle='#e8f8ff';ctx.beginPath();ctx.moveTo(p.x-w/4,p.y);ctx.lineTo(p.x-w/10,p.y-h);ctx.lineTo(p.x,p.y-h);ctx.lineTo(p.x-w/12,p.y);ctx.fill();ctx.globalAlpha=1;continue}
  if(p.sline){const a=Math.min(1,k*1.5),lo=Math.min(p.x0,p.x1),hi=Math.max(p.x0,p.x1),hh=Math.max(1,Math.round(6*k));rect(ctx,lo,p.y-hh/2-1,hi-lo,hh+2,OL);ctx.globalAlpha=a;rect(ctx,lo,p.y-hh/2,hi-lo,hh,'#ffffff');rect(ctx,lo,p.y-1,hi-lo,2,'#ffb0d0');ctx.globalAlpha=1;continue}
  if(p.xs){const r=26*(1-k*0.3);ctx.strokeStyle='#ffffff';ctx.lineWidth=3*k+1;ctx.globalAlpha=k;ctx.beginPath();ctx.moveTo(p.x-r,p.y-r);ctx.lineTo(p.x+r,p.y+r);ctx.moveTo(p.x+r,p.y-r);ctx.lineTo(p.x-r,p.y+r);ctx.stroke();ctx.globalAlpha=1;continue}
  if(p.bolt){let s=p.seed,yy=p.y-480,xx=p.x;const pts=[[xx,yy]];while(yy<p.y){yy+=24;s=(s*16807)%2147483647;xx=p.x+((s%100)/100-0.5)*p.w*1.6;pts.push([xx,Math.min(yy,p.y)])}
   ctx.globalAlpha=k;for(const [lw,c] of [[p.big?16:9,'rgba(160,184,255,0.5)'],[p.big?8:4,'#fff6a0'],[p.big?3:2,'#ffffff']]){ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(const q of pts)ctx.lineTo(q[0],q[1]);ctx.stroke()}ctx.globalAlpha=1;continue}
  if(p.sbeam){const top=(FX.sun?FX.sun.y:FX.eye?FX.eye.y:p.y-300)+10,k=p.w||1;ctx.globalAlpha=0.35;rect(ctx,p.x-30*k,top,60*k,p.y-top+8,'#ffe080');ctx.globalAlpha=0.7;rect(ctx,p.x-16*k,top,32*k,p.y-top+8,'#fff0b0');ctx.globalAlpha=1;rect(ctx,p.x-6*k,top,12*k,p.y-top+8,'#ffffff');continue}
  if(p.gring){const t=1-p.life/p.ml,r=p.r*(1-t);ctx.save();ctx.globalAlpha=0.6*(1-t)+0.2;ctx.strokeStyle='#a060ff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*0.7,0,0,7);ctx.stroke();ctx.restore();continue}
  if(p.note){ctx.globalAlpha=Math.min(1,p.life/10);rect(ctx,p.x-2,p.y,4,3,OL);rect(ctx,p.x+1,p.y-7,2,8,OL);rect(ctx,p.x-1,p.y+1,2,1,p.c);ctx.globalAlpha=1;continue}
  if(p.lz){const k=p.life/p.ml;ctx.save();ctx.lineCap='round';ctx.globalAlpha=0.35*k;ctx.strokeStyle='#ff2030';ctx.lineWidth=14*k+2;ctx.beginPath();ctx.moveTo(p.x0,p.y0);ctx.lineTo(p.x1,p.y1);ctx.stroke();ctx.globalAlpha=k;ctx.lineWidth=6*k+1;ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=2*k+1;ctx.stroke();ctx.restore();continue}
  if(p.tflip){const a=(p.ml-p.life)*0.35*p.d;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);rect(ctx,-21,-4,42,7,OL);rect(ctx,-20,-3,40,5,'#ffffff');for(let i=-18;i<19;i+=6)rect(ctx,i,0,3,2,'#d84a6a');rect(ctx,-2,3,4,16,OL);rect(ctx,-1,3,2,15,'#6a3a1a');ctx.restore();continue}
  if(p.geyser){const g=Math.min(1,(p.ml-p.life)/6),h=180*g*(0.6+0.4*k),w=34;ctx.globalAlpha=Math.min(1,k*2);
   rect(ctx,p.x-w/2-2,p.y-h-2,w+4,h+2,OL);rect(ctx,p.x-w/2,p.y-h,w,h,k>0.5?'#1a1a1a':'#c89a20');rect(ctx,p.x-w/4,p.y-h,w/4,h,k>0.5?'#3a3a3a':'#ffd040');disc(ctx,p.x,p.y-h,w*0.7,k>0.5?'#2a2a2a':'#ffd040');ctx.globalAlpha=1;continue}
  if(p.rain){rect(ctx,p.x,p.y,1,6,'rgba(170,190,255,0.7)');continue}
  if(p.palm){const k2=p.life/p.ml,sz=p.big?22:9;ctx.save();ctx.globalAlpha=Math.min(1,k2*1.5);ctx.translate(p.x,p.y);ctx.scale(p.d,1);ctx.fillStyle=OL;ctx.beginPath();ctx.ellipse(0,0,sz*0.7+1,sz+1,0,0,7);ctx.fill();ctx.fillStyle='#ffd040';ctx.beginPath();ctx.ellipse(0,0,sz*0.7,sz,0,0,7);ctx.fill();for(let i=0;i<4;i++){ctx.fillStyle='#ffd040';ctx.fillRect(-sz*0.5+i*sz*0.33,-sz*1.7,sz*0.25,sz*0.9)}ctx.fillStyle='#fff0a0';ctx.fillRect(-sz*0.3,-sz*0.3,sz*0.6,sz*0.6);ctx.restore();continue}
  if(p.ring){ctx.strokeStyle=p.c;ctx.globalAlpha=k;ctx.lineWidth=2;ctx.beginPath();ctx.arc(Math.round(p.x),Math.round(p.y),p.r,0,7);ctx.stroke();ctx.globalAlpha=1}
  else if(p.beam){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.globalAlpha=k;ctx.fillStyle=p.c;const w=Math.round(24*k)+2;ctx.fillRect(0,-w/2,800,w);ctx.fillStyle='#ffe066';ctx.fillRect(0,-w/4,800,w/2);ctx.restore();ctx.globalAlpha=1}
  else rect(ctx,p.x,p.y,Math.max(1,Math.round(p.s*Math.min(1,k*1.5))),Math.max(1,Math.round(p.s*Math.min(1,k*1.5))),p.c);
 }
 for(const t of FX.texts){ctx.font=t.sz+'px Galmuri11, monospace';ctx.textAlign='center';ctx.fillStyle=OL;ctx.fillText(t.s,Math.round(t.x)+1,Math.round(t.y)+1);ctx.fillStyle=t.c;ctx.globalAlpha=Math.min(1,t.life/15);ctx.fillText(t.s,Math.round(t.x),Math.round(t.y));ctx.globalAlpha=1}
 ctx.restore();
 // 모든 맵: 화면이 내 캐릭터를 따라 움직임 (원래 크기 그대로)
 let cx=0,cy=0;CAM.cx=0;CAM.cy=0;
 if(SC!==1){
  const me=view.f.find(F=>F.id===meId&&!F.gone);let tx,ty;
  const al2=view.f.filter(F=>F.st!=='dead'&&!F.gone);
  if(typeof mode!=='undefined'&&mode==='local'&&al2.length){tx=al2.reduce((a,F)=>a+F.x,0)/al2.length;ty=al2.reduce((a,F)=>a+F.y,0)/al2.length-50} // 한 화면 2인: 두 사람 가운데
  else if(me&&me.st!=='dead'){tx=me.x;ty=me.y-50}
  else if(me&&!me.out){tx=stageCx();ty=STAGE.main.y-200}
  else{const al=view.f.filter(F=>F.st!=='dead'&&!F.gone);tx=al.length?al.reduce((a,F)=>a+F.x,0)/al.length:WW/2;ty=al.length?al.reduce((a,F)=>a+F.y,0)/al.length-50:WH/2}
  tx=Math.max(0,Math.min(WW-W,tx-W/2));ty=Math.max(0,Math.min(WH-H,ty-H/2-30)); // 캐릭터가 화면 가운데보다 살짝 아래에 오게
  if(CAM.st!==STAGE||Math.abs(CAM.x-tx)>W){CAM.x=tx;CAM.y=ty;CAM.st=STAGE}
  CAM.x+=(tx-CAM.x)*0.14;CAM.y+=(ty-CAM.y)*0.14;cx=Math.round(CAM.x);cy=Math.round(CAM.y);CAM.cx=cx;CAM.cy=cy;
  ctx0.drawImage(WC,cx,cy,W,H,0,0,W,H);
 }
 {const ctx=ctx0;
 // 화면 밖 표시
 for(const F of view.f){
  if(F.st==='dead'||F.gone)continue;
  if(F.x<cx||F.x>cx+W||F.y<cy||F.y>cy+H+10){
   const ex=Math.max(14,Math.min(W-14,F.x-cx)),ey=Math.max(14,Math.min(H-60,F.y-20-cy));
   disc(ctx,ex,ey,11,OL);disc(ctx,ex,ey,10,SLOT_COL[F.slot]);disc(ctx,ex,ey,8,'#2a1b4a');
   const mini={...F,x:ex,y:ey+7};ctx.save();ctx.beginPath();ctx.arc(ex,ey,8,0,7);ctx.clip();drawFighter(ctx,mini,{pose:P({})});ctx.restore();
  }
 }
 if(FX.flash>0){ctx.fillStyle='rgba(255,255,255,'+(FX.flash/10)+')';ctx.fillRect(0,0,W,H)}
 if(FX.sp2)drawSp2Banner(ctx,view);
 if(FX.sfin){const s=FX.sfin,cols=SP2_COL[s.th]||SP2_COL.fire,k=s.t/40; // 마무리 일격: 색 번쩍 + 화면 테두리 빛
  ctx.globalAlpha=0.45*k*k;ctx.fillStyle=cols[0];ctx.fillRect(0,0,W,H);ctx.globalAlpha=Math.min(1,k*1.5);
  ctx.strokeStyle=cols[2];ctx.lineWidth=10*k;ctx.strokeRect(0,0,W,H);ctx.globalAlpha=1}
 if(FX.spFlash)drawSpBanner(ctx,view);
 drawHUD(ctx,view,meId);
 }
}
// 필살기 게이지가 가득 차면 몸 주위로 넘실거리는 노란 오라
// 캐릭터 실루엣을 노랗게 칠해 여러 방향으로 살짝 밀어 겹쳐 그림 → 몸 모양을 따라 끊김 없이 일렁임
let AURA=null;
// 솜차이 람무아이 강화: 주먹/발에 붉은 불꽃 + 발밑 붉은 링 + 머리 위 남은 횟수 (필살기의 노란 전신 오라와 구분)
function drawRamMuay(ctx,F,W){
 const t=F.an||0,hot=F.pow&&F.st==='move',big=hot?2:1.4;
 const cols=['#7a0a1a','#e0182c','#ff5a2a','#ffd0a0'];
 for(const P of [W.fh,W.bh,W.ff,W.bf]){if(!P)continue;
  for(let k=0;k<4;k++){const ph=(t*0.5+k*1.3+P.x*0.1)%4,rise=ph*3*big,w=Math.max(1,Math.round((4-ph)*1.4*big));
   rect(ctx,P.x-w/2+Math.sin(t*0.4+k)*1.5,P.y-3-rise,w,w,cols[Math.min(3,k)])}
  disc(ctx,P.x,P.y,hot?6:4,'rgba(255,40,60,0.4)');
  if(t%6===0&&Math.random()<0.7)FX.parts.push({x:P.x,y:P.y-3,vx:(Math.random()-0.5)*0.8,vy:-1-Math.random(),life:14,ml:14,c:Math.random()<0.5?'#ff3040':'#ffb070',s:2});
 }
 // 발밑 링
 const pr=0.5+0.5*Math.sin(t*0.2),rw=16+pr*4;
 ctx.save();ctx.globalAlpha=0.55+0.25*pr;ctx.strokeStyle='#ff2a40';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(Math.round(F.x),Math.round(F.y)+1,rw,4,0,0,7);ctx.stroke();
 ctx.strokeStyle='#ffd0a0';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(Math.round(F.x),Math.round(F.y)+1,rw-4,2.5,0,0,7);ctx.stroke();ctx.restore();
 // 남은 강화 횟수 (붉은 다이아)
 const n=F.buff||0;if(n>0){const y=Math.round(F.y-CHARS[F.ch].hurt.h)-42+Math.round(Math.sin(t*0.15)*1.5);for(let i=0;i<n;i++){const x=Math.round(F.x)+(i-(n-1)/2)*9;
  ctx.fillStyle=OL;ctx.beginPath();ctx.moveTo(x,y-5);ctx.lineTo(x+4,y);ctx.lineTo(x,y+5);ctx.lineTo(x-4,y);ctx.fill();
  ctx.fillStyle='#ff2a40';ctx.beginPath();ctx.moveTo(x,y-4);ctx.lineTo(x+3,y);ctx.lineTo(x,y+4);ctx.lineTo(x-3,y);ctx.fill();rect(ctx,x-1,y-2,1,2,'#ffd0a0')}}
}
function drawAura(ctx,F,fr){
 const acol=(F.gauge||0)>=200?'#ff5af0':'#ffd23c';
 if(!AURA){AURA=document.createElement('canvas');AURA.width=120;AURA.height=110}
 const g=AURA.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,120,110);
 drawFighter(g,Object.assign({},F,{x:60,y:96,buff:0,pow:0}),{});
 g.globalCompositeOperation='source-in';g.fillStyle=acol;g.fillRect(0,0,120,110);g.globalCompositeOperation='source-over';
 const t=(F.an||0)+fr*0.5,ox=Math.round(F.x)-60,oy=Math.round(F.y)-96;
 const rings=[[4,0.18],[3,0.26],[2,0.34]];
 for(const [r,al] of rings){
  ctx.globalAlpha=al+0.08*Math.sin(t*0.25+r);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,wob=Math.sin(t*0.3+i*1.7)*1.2;
   const dx=Math.round(Math.cos(a)*(r+wob)),dy=Math.round(Math.sin(a)*(r+wob)-(Math.sin(a)<0?1.5+Math.sin(t*0.4+i)*1.5:0));
   ctx.drawImage(AURA,ox+dx,oy+dy);
  }
 }
 // 위로 피어오르는 불꽃 혀
 ctx.globalAlpha=0.22+0.1*Math.sin(t*0.5);
 ctx.drawImage(AURA,ox,oy-4-Math.round(2+2*Math.sin(t*0.35)));
 ctx.globalAlpha=1;
 const C=CHARS[F.ch];
 if(Math.round(t)%3===0)FX.parts.push({x:F.x+(Math.random()-0.5)*(C.hurt.w+12),y:F.y-Math.random()*C.hurt.h,vx:(Math.random()-0.5)*0.3,vy:-0.7-Math.random()*0.7,life:20,ml:20,c:Math.random()<0.5?'#ffd23c':'#fff6b0',s:2,g:0});
}
function drawSpBanner(ctx,view){
 const s=FX.spFlash,F=view.f.find(f=>f.id===s.id);if(!F)return;
 const C=CHARS[F.ch],k=s.t/40,slide=Math.min(1,(40-s.t)/6);
 const y=120;ctx.fillStyle=C.col.main;ctx.globalAlpha=Math.min(1,k*3);
 ctx.fillRect(0,y,W*slide,46);ctx.fillStyle=OL;ctx.fillRect(0,y,W*slide,2);ctx.fillRect(0,y+44,W*slide,2);
 for(let i=0;i<12;i++)rect(ctx,((i*61+(40-s.t)*14)%W),y+6+(i*7)%34,18,1,'rgba(255,255,255,0.6)');
 ctx.font='18px Galmuri14, Galmuri11, monospace';ctx.textAlign='left';ctx.fillStyle=OL;ctx.fillText(C.moves.sp.name+'!',112,y+31);ctx.fillStyle='#ffffff';ctx.fillText(C.moves.sp.name+'!',111,y+30);
 const big={...F,x:60,y:y+44,face:1,st:'idle',an:0};
 ctx.save();ctx.translate(60,y+44);ctx.scale(1,1);ctx.restore();
 drawFighter(ctx,big,{pose:movePose(C.moves.sp,30)});
 ctx.globalAlpha=1;
}
function drawSp2Banner(ctx,view){ // 강화 필살기: 위아래 검은 띠 + 대각선 큰 띠 + 클로즈업
 const s=FX.sp2,F=view.f.find(f=>f.id===s.id);if(!F)return;
 const C=CHARS[F.ch],M=C.moves.sp2,cols=SP2_COL[s.th],e=s.e,a=Math.min(1,s.t/12),bar=Math.min(1,e/8)*38;
 ctx.globalAlpha=a;ctx.fillStyle='#000';ctx.fillRect(0,0,W,bar);ctx.fillRect(0,H-bar,W,bar);
 if(e<56){const sl=Math.min(1,e/7);ctx.save();ctx.translate(W/2,H/2-40);ctx.rotate(-0.12);
  ctx.fillStyle=OL;ctx.fillRect(-W*sl,-34,W*2*sl,68);ctx.fillStyle=cols[0];ctx.fillRect(-W*sl,-30,W*2*sl,60);ctx.fillStyle=cols[1];ctx.fillRect(-W*sl,-30,W*2*sl,4);ctx.fillRect(-W*sl,26,W*2*sl,4);
  for(let i=0;i<16;i++)rect(ctx,-W+((i*97+e*22)%(W*2)),-24+(i*11)%48,26,2,'rgba(255,255,255,0.7)');
  ctx.font='12px Galmuri11, monospace';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText('초필살',-W/2+140,-10);
  ctx.font='26px Galmuri14, Galmuri11, monospace';ctx.fillStyle=OL;ctx.fillText(M.name+'!!',-W/2+142,22);ctx.fillStyle='#ffffff';ctx.fillText(M.name+'!!',-W/2+140,20);
  ctx.restore();
  const big={...F,x:100,y:H/2+14,face:1,st:'idle',an:0};ctx.save();ctx.translate(100,H/2+14);ctx.scale(1.8,1.8);ctx.translate(-100,-(H/2+14));drawFighter(ctx,big,{pose:movePose(M,M.finF||56)});ctx.restore()}
 ctx.globalAlpha=1;
}
function touchHud(){return typeof isTouch!=='undefined'&&isTouch}
function drawHUD(ctx,view,meId){
 // 모바일은 아래쪽이 조작 버튼에 가려서 체력 패널을 화면 위쪽에 그림
 const top=touchHud(),n=view.f.length,pw=Math.min(150,(W-20)/n-6),y0=top?46:H-44,py0=top?y0+42:y0-9;
 view.f.forEach((F,i)=>{
  const x0=Math.round(W/2-(n*(pw+6))/2+i*(pw+6)),C=CHARS[F.ch];
  ctx.fillStyle='rgba(20,10,30,0.78)';ctx.fillRect(x0,y0,pw,40);
  rect(ctx,x0,y0,pw,2,SLOT_COL[F.slot]);
  if(F.id===meId){ctx.strokeStyle='#ffffff';ctx.lineWidth=1;ctx.strokeRect(x0+0.5,y0+0.5,pw-1,39)}
  ctx.font='9px Galmuri9, monospace';ctx.textAlign='left';ctx.fillStyle=SLOT_COL[F.slot];
  ctx.fillText((F.slot+1)+'P '+(F.name||'').slice(0,8),x0+4,y0+12);
  ctx.fillStyle='#bba8d0';ctx.textAlign='right';ctx.fillText(C.name,x0+pw-4,y0+12);
  // 체력
  const hp=Math.max(0,C.hp-F.dmg),k=hp/C.hp;
  rect(ctx,x0+4,y0+16,pw-8,6,OL);
  rect(ctx,x0+5,y0+17,Math.round((pw-10)*k),4,k>0.5?'#46d36a':k>0.25?'#f2c23c':'#f24c3c');
  ctx.textAlign='right';ctx.fillStyle=hp<=0?'#ff5050':'#ffffff';
  // 필살기 게이지
  { // 2칸: 1칸 차면 필살기, 2칸 모두 차면 강화 필살기
   const gv=F.gauge||0,sw=Math.floor((pw-52)/2);
   for(let s=0;s<2;s++){const bx=x0+4+s*(sw+2);rect(ctx,bx,y0+25,sw+2,4,OL);const k=Math.max(0,Math.min(1,(gv-s*100)/100));
    const c=gv>=200?((view.fr>>2)%2?'#ff7af0':'#c040ff'):k>=1?((view.fr>>2)%2?'#fff27a':'#ffb030'):'#f2a030';rect(ctx,bx+1,y0+26,Math.round(sw*k),2,c)}
   const full=gv>=100,max=gv>=200;
   ctx.font='9px Galmuri9, monospace';ctx.textAlign='left';ctx.fillStyle=max?'#ff7af0':full?'#fff27a':'#9a88b0';ctx.fillText(max?'초필살!':full?'필살!':'SP',x0+pw-44,y0+31);
  }
  // 남은 목숨 (하트)
  for(let s=0;s<STOCKS;s++){const hx=x0+pw-11-s*9,hy=y0+32,on=s<(F.stock??STOCKS);const hc=on?SLOT_COL[F.slot]:'#3a2c48';
   rect(ctx,hx,hy,3,2,hc);rect(ctx,hx+4,hy,3,2,hc);rect(ctx,hx,hy+2,7,2,hc);rect(ctx,hx+1,hy+4,5,1,hc);rect(ctx,hx+2,hy+5,3,1,hc);rect(ctx,hx+3,hy+6,1,1,hc)}
  ctx.font='9px Galmuri9, monospace';ctx.fillStyle=hp<=0?'#ff5050':'#ffffff';ctx.textAlign='left';
  ctx.fillText(hp<=0?'위험!':Math.ceil(hp)+'/'+C.hp,x0+4,y0+38);
  // 라운드 승리 표시
  const rw=view.rw[F.id]||0;
  ctx.fillStyle='rgba(20,10,30,0.78)';ctx.fillRect(x0,py0,14+WIN_ROUNDS*9,9);
  for(let r=0;r<WIN_ROUNDS;r++){const px=x0+4+r*9,py=py0+2;rect(ctx,px,py,6,5,OL);rect(ctx,px+1,py+1,4,3,r<rw?'#ffd23c':'#4a3a5a')}
  // 아이템칸 (사용류) + 든 무기
  {const bx=x0+pw-16,by=top?py0:py0-6; // 모바일(위쪽 상태창)은 상태창 아래로 내려서 하트·체력 숫자를 안 가림
  ctx.fillStyle='rgba(20,10,30,0.85)';ctx.fillRect(bx,by,16,16);ctx.strokeStyle=F.bag?'#5ae0c8':'#4a3a5a';ctx.lineWidth=1;ctx.strokeRect(bx+0.5,by+0.5,15,15);
   if(F.bag){ctx.save();ctx.translate(bx+8,by+15);ctx.scale(0.8,0.8);drawItemIcon(ctx,F.bag,0,0,0);ctx.restore()}
   const hk=holdK(F);if(hk){ctx.save();ctx.translate(bx-12,by+15);ctx.scale(0.8,0.8);drawItemIcon(ctx,hk,0,0,0);ctx.restore();
   }}
  if(F.gone||F.out){ctx.fillStyle='rgba(0,0,0,0.6)';ctx.fillRect(x0,y0,pw,40);ctx.fillStyle=F.gone?'#fff':'#ff6060';ctx.textAlign='center';ctx.fillText(F.gone?'나감':'탈락',x0+pw/2,y0+24)}
 });
 // 타이머
 const sec=Math.max(0,Math.ceil(view.tm/60));
 ctx.fillStyle='rgba(20,10,30,0.7)';ctx.fillRect(W/2-34,4,68,26);
 ctx.font='18px Galmuri14, Galmuri11, monospace';ctx.textAlign='center';ctx.fillStyle=view.sfz?'#7ad8ff':sec<=10&&view.ph==='fight'?'#ff6060':'#ffffff'; // 필살기 시간 정지 중엔 하늘색
 ctx.fillText(sec,W/2,24);ctx.font='9px Galmuri9, monospace';ctx.fillStyle='#bba8d0';ctx.fillText('ROUND '+view.rd,W/2,40);
 // 배너
 let b=null,c='#ffffff';
 if(view.ph==='intro'){b=view.pt<70?'ROUND '+view.rd:'FIGHT!';c=view.pt<70?'#ffffff':'#ffd23c'}
 else if(view.ph==='fight'&&view.pt<30){b='FIGHT!';c='#ffd23c'}
 else if(view.ph==='outro'){const w=view.f.find(f=>f.id===view.rwn);const fin=view.tm>0;b=view.pt<60?(fin?'GAME SET!':'TIME!'):(w?(w.name+' 라운드 승리!'):'무승부!');c=view.pt<60?'#ff6060':'#ffd23c'}
 if(b){
  const sc=view.ph==='intro'&&view.pt>=70?1+Math.max(0,(80-view.pt))*0.05:1;
  ctx.save();ctx.translate(W/2,H/2-20);ctx.scale(sc,sc);
  ctx.font='28px Galmuri14, Galmuri11, monospace';ctx.textAlign='center';
  ctx.fillStyle=OL;for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2],[2,2]])ctx.fillText(b,dx,dy);
  ctx.fillStyle=c;ctx.fillText(b,0,0);ctx.restore();
 }
}

// ===== v2.0 웨이룽 초필살: 금빛 용 (sim의 weiDragonAt과 같은 길) =====
function drawDragon(ctx,D,fr){
 const t=D.t,fade=Math.min(1,(D.ml-t)/10);ctx.save();ctx.globalAlpha=fade;
 const pts=[];for(let i=0;i<16;i++){const p=weiDragonAt(D.x,D.y,D.d,t-i*3);if(t-i*3<0)break;pts.push(p)}
 for(let i=pts.length-1;i>=1;i--){const p=pts[i],r=Math.max(5,12-i*0.45);disc(ctx,p.x,p.y,r+2,OL);disc(ctx,p.x,p.y,r,i%2?'#ffc820':'#ffe070');disc(ctx,p.x,p.y-r*0.5,r*0.45,'#e02828');
  if(i%3===0){seg(ctx,p.x,p.y+r,p.x-D.d*4,p.y+r+7,3,OL);seg(ctx,p.x,p.y+r,p.x-D.d*4,p.y+r+7,1,'#ffe070')}
  if(Math.random()<0.15)FX.parts.push({x:p.x,y:p.y,vx:(Math.random()-0.5),vy:-0.5,life:18,ml:18,c:['#ffd040','#ff3a2a','#fff0a0'][Math.random()*3|0],s:2,g:0})}
 if(pts.length){const h=pts[0],d=D.d; // 머리: 금빛 얼굴 + 붉은 갈기 + 뿔 + 수염
  disc(ctx,h.x,h.y,16,OL);disc(ctx,h.x,h.y,14,'#ffd040');
  for(let i=0;i<5;i++){const a=Math.PI*(0.55+i*0.18);disc(ctx,h.x-d*Math.cos(a)*14,h.y-Math.sin(a)*14,5,OL);disc(ctx,h.x-d*Math.cos(a)*14,h.y-Math.sin(a)*14,4,'#e02828')}
  rect(ctx,h.x+(d>0?6:-22),h.y-2,16,9,OL);rect(ctx,h.x+(d>0?7:-21),h.y-1,14,7,'#ffe070');rect(ctx,h.x+(d>0?7:-21),h.y+4,14,2,'#ffffff');
  seg(ctx,h.x-d*2,h.y-12,h.x-d*10,h.y-24,3,OL);seg(ctx,h.x-d*2,h.y-12,h.x-d*10,h.y-24,1,'#fff0a0');
  disc(ctx,h.x+d*5,h.y-5,3,OL);disc(ctx,h.x+d*5,h.y-5,2,'#ffffff');rect(ctx,h.x+d*5,h.y-6,1,2,'#111');
  const wv=Math.sin(fr*0.3)*4;seg(ctx,h.x+d*18,h.y+2,h.x+d*30,h.y-6+wv,1,'#e02828');seg(ctx,h.x+d*18,h.y+4,h.x+d*28,h.y+12-wv,1,'#e02828')}
 ctx.restore();
}
// ===== 아난다 초필살: 황금 범종 (sim과 같은 프레임: 떨어짐 18~24, 가둠 24~84, 들림 84~92) =====
function drawBell(ctx,B,fr){
 const t=B.t+6,x=B.x,gy=B.y;let oy;
 if(t<24)oy=-320*Math.pow(1-Math.max(0,(t-6))/18,2);else if(t<84)oy=0;else oy=-Math.min(1,(t-84)/8)*70;
 const sh=B.ring>0?Math.sin(B.ring*2.2)*2:0,fade=Math.min(1,(B.ml-B.t)/10),y=gy+oy;
 ctx.save();ctx.globalAlpha=fade;
 // 종 몸통 (위가 둥글고 아래로 넓어짐)
 ctx.fillStyle=OL;ctx.beginPath();ctx.moveTo(x-32+sh,y-80);ctx.quadraticCurveTo(x+sh,y-104,x+32+sh,y-80);ctx.lineTo(x+54+sh,y+1);ctx.lineTo(x-54+sh,y+1);ctx.closePath();ctx.fill();
 ctx.fillStyle='#e8b030';ctx.beginPath();ctx.moveTo(x-30+sh,y-79);ctx.quadraticCurveTo(x+sh,y-101,x+30+sh,y-79);ctx.lineTo(x+52+sh,y);ctx.lineTo(x-52+sh,y);ctx.closePath();ctx.fill();
 ctx.fillStyle='#fff0a0';ctx.beginPath();ctx.moveTo(x-18+sh,y-76);ctx.lineTo(x-12+sh,y-76);ctx.lineTo(x-30+sh,y-6);ctx.lineTo(x-32+sh,y-6);ctx.fill();
 for(const yy of [-62,-34,-10]){rect(ctx,x-48+sh+(yy+100)*0.0,y+yy,96,3,'#b07818')}
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)disc(ctx,x-14+i*14+sh,y-56+j*9,2,'#c88a20');
 rect(ctx,x-6+sh,y-112,12,10,OL);rect(ctx,x-4+sh,y-110,8,7,'#e8b030');
 ctx.restore();
 if(B.ring>0&&Math.random()<0.7)FX.parts.push({x:x+(Math.random()-0.5)*90,y:y-Math.random()*100,vx:(Math.random()-0.5)*1.5,vy:-0.8,life:18,ml:18,c:['#ffd040','#fff0a0'][Math.random()*2|0],s:2,g:0});
}
// ===== 아난다 초필살: 황금 여래신장 (손바닥이 앞을 향하고 손가락이 위로 선 거대한 손, 가로 80 세로 100) =====
function drawBPalm(ctx,x,y,d,life){
 const a=Math.min(1,life/10),t=(FX.tick||0);ctx.save();ctx.globalAlpha=a;
 // 후광: 불꽃 가장자리가 일렁이는 광배(화염 광배) + 뻗어나가는 빛살, 픽셀 느낌으로 계단지게
 ctx.save();
 const flame=(R1,R2,amp,col,al,ph)=>{ctx.globalAlpha=a*al;ctx.fillStyle=col;ctx.beginPath();const N=28;
  for(let i=0;i<=N*2;i++){const q=i/(N*2)*Math.PI*2,tip=i%2===0,w=tip?amp*(0.6+0.4*Math.sin(life*0.35+i*1.7+ph)):0,
   sx=Math.cos(q)*(R1+w),sy=Math.sin(q)*(R2+w)-(tip&&Math.sin(q)<0?w*0.5:0);
   ctx.lineTo(Math.round((x+sx)/2)*2,Math.round((y+sy)/2)*2)}ctx.closePath();ctx.fill()};
 for(let i=0;i<12;i++){const q=i/12*Math.PI*2+life*0.02,L=70+8*Math.sin(life*0.2+i);ctx.globalAlpha=a*0.22;ctx.strokeStyle='#fff0a0';ctx.lineWidth=i%2?2:4;ctx.beginPath();ctx.moveTo(x+Math.cos(q)*44,y+Math.sin(q)*54);ctx.lineTo(x+Math.cos(q)*L,y+Math.sin(q)*(L+12));ctx.stroke()}
 flame(50,60,12,'#ff7a1e',0.45,0);flame(44,54,9,'#ffb020',0.5,2);flame(36,46,6,'#fff0a0',0.35,4);
 ctx.restore();
 ctx.translate(x,y);ctx.scale(d,1);
 const G1='#f0b830',G2='#fff0a0',G3='#c88a20';
 const fing=[[-26,-50,12,38],[-12,-58,13,46],[3,-56,13,44],[18,-48,12,36]];
 for(const [fx,fy,fw,fh] of fing){ctx.fillStyle=OL;rr(ctx,fx-1,fy-1,fw+2,fh+6,6);ctx.fillStyle=G1;rr(ctx,fx,fy,fw,fh+4,5);ctx.fillStyle=G2;ctx.fillRect(fx+2,fy+3,3,fh-6);ctx.fillStyle=G3;ctx.fillRect(fx+1,fy+14,fw-2,1)}
 ctx.fillStyle=OL;rr(ctx,-30,-18,62,56,12);ctx.fillStyle=G1;rr(ctx,-29,-17,60,54,11);
 ctx.fillStyle=OL;ctx.save();ctx.translate(-30,10);ctx.rotate(-0.7);rr(ctx,-7,-24,14,30,6);ctx.fillStyle=G1;rr(ctx,-6,-23,12,28,5);ctx.restore(); // 엄지
 ctx.fillStyle=G2;ctx.fillRect(-20,-12,6,40);
 ctx.strokeStyle=G3;ctx.lineWidth=2;ctx.beginPath();ctx.arc(2,10,11,0,7);ctx.stroke();for(let i=0;i<8;i++){const q=i/8*Math.PI*2;ctx.beginPath();ctx.moveTo(2,10);ctx.lineTo(2+Math.cos(q)*11,10+Math.sin(q)*11);ctx.stroke()} // 법륜
 disc(ctx,2,10,3,G2);
 ctx.fillStyle=OL;ctx.fillRect(-22,36,48,14);ctx.fillStyle='#e8801e';ctx.fillRect(-21,37,46,12);ctx.fillStyle='#8a2a1a';ctx.fillRect(-21,37,46,3); // 가사 소매
 ctx.restore();
}
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();ctx.fill()}
