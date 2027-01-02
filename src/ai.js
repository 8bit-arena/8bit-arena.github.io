// ===== 컴퓨터 AI (v1.8) =====
// AI_DATA(기술 측정표: 상대 위치마다 첫 타격 프레임/피해/날리는 힘)를 보고
// 거리·높이·상대 상태·내 게이지·목숨을 따져서 그때그때 가장 좋은 행동을 고른다.
// 캐릭터마다 성향(돌진형/견제형/잡기형/균형형)과 고유 습관(함정 깔기, 기 모으기 등)이 있다.
const AI_STYLE={
 andrew:{st:'rush',ideal:42,agg:0.8},
 harin:{st:'rush',ideal:44,agg:0.85},
 benito:{st:'zone',ideal:150,agg:0.55},
 sergei:{st:'rush',ideal:48,agg:0.7},
 kimura:{st:'bal',ideal:70,agg:0.7},
 rodrigo:{st:'grab',ideal:34,agg:0.75},
 george:{st:'bal',ideal:72,agg:0.65},
 cleo:{st:'zone',ideal:105,agg:0.6},
 khalid:{st:'zone',ideal:165,agg:0.5},
 somchai:{st:'rush',ideal:40,agg:0.85},
 carlos:{st:'zone',ideal:95,agg:0.6},
 zorp:{st:'bal',ideal:85,agg:0.75},
 wei:{st:'bal',ideal:60,agg:0.75},
 ananda:{st:'bal',ideal:70,agg:0.6}
};
// 초필살이 필살기보다 얼마나 센지 (측정표의 평균 피해 비율, 1이면 같음)
const AI_SP2V=(()=>{const r={};for(const ch in AI_DATA.t){let a=0,b=0;for(const dx of [0,30,60,90,150])for(const dy of [0,-15]){const x=aiCell(ch,'sp',dx,dy),y=aiCell(ch,'sp2',dx,dy);a+=x?x.d:0;b+=y?y.d:0}r[ch]=Math.max(0.6,Math.min(2,(b+1)/(a*2+1)*1.6))}return r})();
const AI_KEY={1:IN.A1,2:IN.A2,3:IN.A3,4:IN.A4,sp:IN.SP,sp2:IN.SP};
function aiCell(ch,mk,dx,dy){ // 측정표에서 (dx: 내가 보는 방향 기준 거리, dy: 상대 발 - 내 발)
 const D=AI_DATA,s=D.t[ch]&&D.t[ch][mk];if(!s)return null;
 const i=Math.round((dx-D.DX[0])/15);if(i<0||i>=D.DX.length)return null;
 let j=0,bd=1e9;for(let k=0;k<D.DY.length;k++){const d=Math.abs(D.DY[k]-dy);if(d<bd){bd=d;j=k}}if(bd>28)return null;
 const k=(j*D.DX.length+i)*3,h=(s.charCodeAt(k)-48)*2;if(!h)return null;
 return {h,d:s.charCodeAt(k+1)-48,p:(s.charCodeAt(k+2)-48)/2.5};
}
function aiNearestFoe(G,F){let best=null,bd=1e9;for(const o of G.fighters){if(o===F||o.st==='dead'||o.gone||o.out)continue;const d=Math.abs(o.x-F.x)+Math.abs(o.y-F.y)*0.6;if(d<bd){bd=d;best=o}}return best}
function aiRecMove(ch){ // 위로 가장 많이 올라가는 복귀기
 const m=AI_DATA.m[ch];let best=null,b=40;for(const k of ['1','2','3','4'])if(m[k].up&&m[k].my>b){b=m[k].my;best=k}return best}
function aiSideMove(ch){const m=AI_DATA.m[ch];let best=null,b=60;for(const k of ['1','2','3','4'])if(Math.abs(m[k].mx)>b&&!m[k].wl){b=Math.abs(m[k].mx);best=k}return best}
function aiHomeSolid(F){let best=null,bd=1e9;for(const m of solids()){if(m.rest)continue;const gx=F.x<m.x0?m.x0-F.x:F.x>m.x1?F.x-m.x1:0;const d=gx+Math.max(0,F.y-m.y)*0.5;if(d<bd){bd=d;best=m}}return best||STAGE.main}
function aiEdgeSafe(F,dir){return overSolid(F.x+dir*26)}
// 기술을 쓰고 난 뒤 위치가 무대 위인지 (돌진기/내려찍기로 자멸 방지)
function aiMoveSafe(F,k,dir){
 const md=AI_DATA.m[F.ch][k];if(!md)return true;
 // 기술 동안 지나갈 길(앞으로 가는 거리 + 지금 속도)이 전부 땅 위인지 30px 간격으로 확인 (구멍 위로 돌진 금지)
 const reach=Math.max(Math.abs(md.mx||0),md.gx||0),sl=F.vx*(F.gr?12:Math.min(md.len,40)),end=dir*(reach+(reach>25?30:12))+sl;
 const n=Math.max(1,Math.ceil(Math.abs(end)/30));
 for(let i=0;i<=n;i++)if(!overSolid(F.x+end*i/n))return false;
 if(!F.gr&&sl*dir<0&&!overSolid(F.x+sl+(sl>0?20:-20)))return false; // 공중에서 밀려가는 쪽도 확인
 if(F.gr)return true;
 const hs=aiHomeSolid(F);
 if(F.y>hs.y-10)return md.dn<60&&F.jumps>0; // 땅 높이보다 아래(무대 옆)면 떨어지는 기술 금지
 return true;
}
// 상대 기술이 나를 곧 때릴지 (위협) 계산
function aiThreat(G,F){
 let worst=null;
 for(const T of G.fighters){if(T===F||T.st==='dead'||T.gone)continue;
  if(T.st==='move'&&T.mv){const c=aiCell(T.ch,T.mv,(F.x-T.x)*T.face,F.y-T.y);if(c&&c.h>T.mf){const left=c.h-T.mf;if(!worst||left<worst.left)worst={left,T,d:c.d}}}}
 for(const P of G.projs){if(P.own===F.id)continue;const dx=F.x-P.x,dy=(F.y-24)-P.y;if(Math.abs(dy)<46&&Math.abs(dx)<110&&(Math.sign(P.vx||0)===Math.sign(dx)||Math.abs(dx)<30)){const left=Math.abs(P.vx)>0.5?Math.max(1,(Math.abs(dx)-20)/Math.abs(P.vx)):6;if(left<16&&(!worst||left<worst.left))worst={left,proj:P,d:P.dmg||6}}}
 return worst;
}
function aiInput(G,F,mem){
 const me=mem[F.id]||(mem[F.id]={t:0,q:[],react:8,cool:0,lastAtk:-99,usedSide:0,plan:null,dropT:0,jumpCd:0});me.t++;
 const out=(h,p,aim)=>({held:h|p,pressed:p,aim});
 if(F.gr){me.usedSide=0}
 if(me.q.length){const s=me.q.shift();return out(s.h|(s.hh||0),s.p,s.a)}
 const S=AI_STYLE[F.ch]||{st:'bal',ideal:60,agg:0.7},C=CHAR(F),m0=STAGE.main;
 const T=aiNearestFoe(G,F);
 const busy=F.st!=='idle'&&F.st!=='air'&&F.st!=='run'&&F.st!=='walk';
 // 1) 복귀: 무대 밖이거나 땅보다 아래로 떨어지는 중
 // 돌아갈 땅: 가장 가까운 땅 (땅이 여러 개인 맵 대응)
 const tg=aiHomeSolid(F),cx=(tg.x0+tg.x1)/2,offX=!overSolid(F.x),below=F.y>tg.y+6;
 if(!F.gr&&F.st!=='hit'&&F.st!=='move'&&(offX||below)){
  let h=F.x<cx?IN.R:IN.L;const edgeX=F.x<cx?tg.x0:tg.x1,hd=Math.abs(edgeX-F.x);
  let p=0;
  me.rjc=(me.rjc||0)-1;
  if(F.wl&&me.rjc<=0){p|=IN.J;me.rjc=6} // 벽에 붙었으면 벽 점프
  else if(me.rjc<=0&&F.jumps>0&&(F.vy>0.5||F.y>tg.y-30)){p|=IN.J;me.rjc=10}
  else if(F.jumps<=0&&F.vy>0&&F.hold&&F.y<tg.y+30){ // 손에 아이템이 있으면 복귀기를 못 쓰므로 먼저 써버림
   if(F.hold.k==='laser')p|=IN.A1;else{me.q=[];for(let i=0;i<9;i++)me.q.push({h,p:0,hh:IN.A1});me.q.push({h,p:0});return out(h|IN.A1,IN.A1)}
  }
  else if(F.jumps<=0&&F.vy>0){
   const side=aiSideMove(F.ch),rec=aiRecMove(F.ch),md=AI_DATA.m[F.ch];
   if(side&&!me.usedSide&&hd>md[side].mx*0.5&&F.y<tg.y+60){p|=AI_KEY[side];me.usedSide=1}
   else if(rec&&!(F.airUp&(1<<rec))&&(F.y>tg.y-50||hd<md[rec].mx+60)&&(md[rec].dn<120||hd<Math.abs(md[rec].mx)+30))p|=AI_KEY[rec];
  }
  if(F.wl&&!(p&IN.J))h=F.wl>0?IN.R:IN.L; // 벽에 붙어 있으면 벽 쪽 유지
  return out(h,p);
 }
 if(busy||!T||G.phase!=='fight')return out(0,0);
 // 2) 아이템칸
 if(F.bag&&me.t%6===0){if(F.bag==='heal'&&F.dmg>C.hp*0.45)return out(0,IN.IT);}
 const dxRaw=T.x-F.x,adx=Math.abs(dxRaw),dir=dxRaw>=0?1:-1,dy=T.y-F.y;
 const pct=T.dmg/CHAR(T).hp*100,myPct=F.dmg/C.hp*100;
 // 3) 위험 회피 (반응 속도만큼 늦게 알아챔)
 const th=aiThreat(G,F);
 if(th&&(th.proj||th.T.mf>=me.react)){
  if(F.bag==='counter'&&th.left<=10)return out(0,IN.IT);
  // 내가 더 빨리 때릴 수 있으면 끊어 치기
  if(th.T){let fast=null;for(const k of ['1','2','3','4']){if(!aiMoveSafe(F,k,dir))continue;const c=aiCell(F.ch,k,adx,dy);if(c&&c.h+2<th.left&&(!fast||c.h<fast.h))fast={k,h:c.h}}
   if(fast&&Math.random()<0.7){me.react=6+Math.random()*8|0;return out(dir>0?IN.R:IN.L,AI_KEY[fast.k])}}
  if(Math.random()<0.75){me.react=6+Math.random()*8|0;
   if(F.gr&&th.left>=3){const away=-dir;if(Math.random()<0.55||!aiEdgeSafe(F,away))return out(0,IN.J);me.q=[{h:away>0?IN.R:IN.L,p:0},{h:away>0?IN.R:IN.L,p:0},{h:away>0?IN.R:IN.L,p:0}];return out(away>0?IN.R:IN.L,0)}
   if(!F.gr&&F.jumps>0&&th.left>=4)return out(0,IN.J);
  }
 }
 // 4) 손에 든 아이템
 if(F.hold){
  const aim=Math.atan2((T.y-24)-(F.y-33),dxRaw)*180/Math.PI;
  if(F.hold.k==='laser'&&adx<480&&Math.abs(dy)<150&&me.t%4===0&&Math.random()<0.5){me.q=[{h:0,p:0,a:aim}];return out(IN.A1,IN.A1,aim)}
  if(F.hold.k==='bomb'&&adx>50&&adx<300&&Math.random()<0.08){const n=Math.max(2,Math.min(30,Math.round((adx-40)/9)));const a2=Math.atan2(-0.55,dir)*180/Math.PI;me.q=[];for(let i=0;i<n;i++)me.q.push({h:IN.A1,p:0,a:a2});me.q.push({h:0,p:0,a:a2});return out(IN.A1,IN.A1,a2)}
 }
 // 5) 공격 고르기
 const cands=[];const tStun=T.st==='hit'&&!T.lock&&!T.frz?T.stun:0,tOpen=T.st==='lag'||(T.st==='move'&&T.mv&&CHARS[T.ch].moves[T.mv]&&T.mf>CHARS[T.ch].moves[T.mv].len*0.55);
 const keys=['1','2','3','4'];
 if(F.gauge>=200)keys.push('sp2');else if(F.gauge>=100)keys.push('sp');
 const myStock=F.stock,tStock=T.stock,late=G.timer<60*20;
 // 라운드마다 게이지 계획: 1칸 찼을 때 초필살까지 모을지 정함 (상대 목숨/시간/내 성향)
 if(F.gauge<100){me.plan=null}
 else if(!me.plan){const sv=AI_SP2V[F.ch]||1,left=G.timer/60;
  let save=0.55+0.25*(sv-1)-(S.agg-0.7)*0.6;
  if(left<35)save-=0.35;if(myStock<tStock)save-=0.3;if(myStock>tStock)save+=0.1;
  me.plan=Math.random()<save?'sp2':'sp'}
 for(const k of keys){
  if(T.inv>0&&!tStun)continue;
  if(F.hold&&k!=='sp'&&k!=='sp2')continue;
  if(k==='2'&&F.ch==='somchai')continue; // 람무아이는 따로
  if(k==='2'&&F.ch==='carlos')continue; // 선인장은 따로
  if(k==='2'&&F.ch==='wei'&&G.projs.some(P=>P.k==='cracker'&&P.own===F.id))continue;
  const md=AI_DATA.m[F.ch][k];if(md.up&&F.airUp&(1<<k))continue;
  if(!aiMoveSafe(F,k,dir))continue; // 기술 쓰고 무대 밖으로 떨어지면 안 씀
  let c=aiCell(F.ch,k,adx,dy);if(!c)continue;
  // 상대가 움직이는 걸 감안한 예상 위치로 한 번 더 확인
  const lead=Math.min(c.h,18)*(T.st==='hit'?0.5:0.8),px=adx+T.vx*dir*lead,py=dy+(T.gr?0:Math.max(-20,Math.min(40,T.vy*Math.min(c.h,12)*0.5)));
  const c2=aiCell(F.ch,k,px,py);if(!c2)continue;c=c2;
  let v=c.d+0.6;
  const killW=pct>=55?(pct/100)*(pct/100)*2.2:0;v+=c.p*killW;
  v/=1+c.h/14;
  const sure=tStun>=c.h-1||tOpen;
  if(sure)v*=1.8;else v-=(md.len-c.h)*0.03+(md.wl?md.wl*0.05:0);
  if(k==='sp'){
   // 필살기 1칸: 지금 쓸지, 초필살(2칸)까지 모을지 판단
   const kills=pct>=72&&c.p>8.5,lastStock=tStock===1&&pct>=55;
   const urgent=late||myStock<tStock||(myPct>=95&&F.gauge<170)||(kills&&(sure||c.h<14))||(lastStock&&sure);
   if(me.plan==='sp2'&&!urgent)continue;
   if(me.plan==='sp'&&!sure&&!kills&&c.h>16)continue; // 지금 쓰기로 했어도 맞힐 각일 때만
   v*=sure?1.6:1.15;if(kills)v+=4;
  }
  if(k==='sp2'){v=v*1.9+6;if(!sure&&T.st==='move'&&T.mf<6)v*=0.6}
  v*=0.85+Math.random()*0.3;
  cands.push({k,v,c});
 }
 cands.sort((a,b)=>b.v-a.v);
 const best=cands[0];
 const want=best?(best.k==='sp2'||best.k==='sp'?3:(tStun?1.2:3.2-S.agg*1.6)):99;
 if(best&&best.v>want&&me.t-me.lastAtk>(tStun?0:4+(1-S.agg)*10)){
  me.lastAtk=me.t;me.react=6+Math.random()*8|0;
  // 같은 프레임에 방향 + 공격 (보는 방향 바꾸기)
  return out(dir>0?IN.R:IN.L,AI_KEY[best.k]);
 }
 // 5.5) 공중에서 상대 머리 위로 떨어질 때: 그대로 내려가면 대공기에 맞으므로 착지를 섞음
 if(F.gr||F.st!=='air'||dy<20||adx>120)me.land=null;
 else if(T.st!=='hit'||T.stun<10){
  if(!me.land){const r=Math.random(),aw=-dir;
   let pl=r<0.45?'away':r<0.65?'cross':r<0.85&&F.jumps>0?'delay':'away';
   if(pl==='away'&&!overSolid(F.x+aw*90))pl='cross';
   if(pl==='cross'&&!overSolid(T.x+dir*70))pl=overSolid(F.x+aw*90)?'away':'delay';
   me.land={pl,d:pl==='cross'?dir:aw,j:pl==='delay'?1:0}}
  const L=me.land;let lh=L.d>0?IN.R:IN.L,lp=0;
  if(L.j&&F.jumps>0&&F.vy>-1){lp|=IN.J;L.j=0} // 공중 점프로 타이밍 늦추고 옆으로
  const side=(F.x-T.x)*L.d;
  if(side>40&&F.vy>0)lh|=IN.D; // 충분히 비켜났으면 빨리 내려앉기
  if(!overSolid(F.x+L.d*40)&&side>20)lh&=~(IN.L|IN.R); // 무대 밖으로는 안 나감
  return out(lh,lp);
 }
 // 6) 캐릭터 고유 습관
 if(F.gr&&T.st!=='hit'){
  if(F.ch==='somchai'&&!F.buff&&adx>150&&Math.random()<0.04)return out(0,IN.A2);
  if(F.ch==='carlos'&&aiMoveSafe(F,'2',dir)&&adx>70&&adx<220&&!G.projs.some(P=>P.k==='cactus'&&P.own===F.id)&&Math.random()<0.05)return out(dir>0?IN.R:IN.L,IN.A2);
  if(F.ch==='wei'&&adx>80&&adx<200&&!G.projs.some(P=>P.k==='cracker'&&P.own===F.id)&&Math.random()<0.04)return out(dir>0?IN.R:IN.L,IN.A2); // 폭죽 깔기
  if(F.ch==='ananda'&&adx>40&&adx<95&&Math.abs(dy)<90&&Math.random()<0.05)return out(dir>0?IN.R:IN.L,IN.A3); // 염주 휘두르기 (점프로 다가오는 상대 견제)
  if(F.ch==='zorp'&&aiMoveSafe(F,'3',dir)&&adx>140&&adx<200&&Math.random()<0.02)return out(dir>0?IN.R:IN.L,IN.A3);
 }
 // 7) 주변 아이템 줍기 (상대가 멀 때)
 let h=0,p=0;
 if((!F.hold||!F.bag)&&G.items&&G.items.length&&adx>120){const I=G.items.find(I=>Math.abs(I.x-F.x)<220&&Math.abs(I.y-F.y)<60&&((HAND_ITEMS[I.k]&&!F.hold)||(!HAND_ITEMS[I.k]&&!F.bag)));
  if(I){const d=I.x>F.x?1:-1;if(aiEdgeSafe(F,d))h|=d>0?IN.R:IN.L;return out(h,0)}}
 // 8) 거리 조절 (성향별 이상적인 거리)
 let ideal=S.ideal;if(pct>90&&S.st==='zone')ideal*=0.7;if(myPct>110)ideal*=1.2;
 if(F.gauge>=200)ideal=Math.min(ideal,70);
 const err=adx-ideal;
 if(err>18){if(aiEdgeSafe(F,dir)||!F.gr)h|=dir>0?IN.R:IN.L;
  else if(F.gr&&F.jumps>0){ // 앞에 낙사 구멍: 건너편 땅이 가까우면 점프 + 공중 점프로 건너감
   let g=1e9;for(const m of solids()){const e=dir>0?m.x0-F.x:F.x-m.x1;if(e>0&&e<g)g=e}
   if(g<230&&adx>g){const d=dir>0?IN.R:IN.L;me.q=[];for(let i=0;i<18;i++)me.q.push({h:d,p:0});me.q.push({h:d,p:IN.J});for(let i=0;i<26;i++)me.q.push({h:d,p:0});return out(d,IN.J)}
  }}
 else if(err<-22&&S.st!=='rush'&&S.st!=='grab'){if(aiEdgeSafe(F,-dir))h|=dir>0?IN.L:IN.R;else if(F.gr&&Math.random()<0.05)p|=IN.J}
 else if(me.t%30<4&&Math.random()<0.5){h|=(Math.random()<0.5?IN.L:IN.R)} // 살짝 흔들기
 // 앞에 벽(높은 땅/블록)이 막고 있으면 점프로 넘기
 if(F.gr&&(h&(IN.L|IN.R))&&--me.jumpCd<=0){const d=(h&IN.R)?1:-1;if(solids().some(m=>m.y<F.y-4&&(d>0?m.x0-F.x:F.x-m.x1)>0&&(d>0?m.x0-F.x:F.x-m.x1)<40)){p|=IN.J;me.jumpCd=20}}
 // 높이: 위에 있으면 점프, 아래 발판이면 내려가기
 if(F.gr&&dy<-50&&adx<130&&--me.jumpCd<=0){p|=IN.J;me.jumpCd=24}
 if(F.gr&&dy>40&&adx<160&&onPlatOnly(F)){h|=IN.D}
 // 돌진형: 가끔 점프로 파고들기
 if(F.gr&&S.st==='rush'&&adx>90&&adx<200&&Math.random()<0.015)p|=IN.J;
 // 공중에서: 상대 쪽으로
 if(!F.gr&&adx>10&&(overSolid(F.x+dir*50)||(F.jumps>0&&F.y<aiHomeSolid(F).y-80)))h|=dir>0?IN.R:IN.L;
 if(F.gr&&(((h&IN.L)&&!aiEdgeSafe(F,-1))||((h&IN.R)&&!aiEdgeSafe(F,1))))h&=~(IN.L|IN.R);
 return out(h,p);
}
