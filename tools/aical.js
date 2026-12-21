// 컴퓨터 AI용 기술 측정표 만들기: node tools/aical.js → src/aidata.js
// 모든 캐릭터의 모든 기술을 상대 위치(앞뒤 거리 dx, 높이 차 dy)마다 실제로 시뮬레이션해서
// 첫 타격 프레임, 준 피해, 날리는 힘을 기록한다.
const fs=require('fs'),vm=require('vm'),path=require('path');const D=path.join(__dirname,'..','src');
const code=fs.readFileSync(D+'/characters.js','utf8')+fs.readFileSync(D+'/sim.js','utf8').replace(/^if\(typeof module.*$/m,'')+';this.out={newGame,step,CHARS,CHAR_IDS,startMove,STAGES};';
const ctx={Math,console,Object,JSON,Array,Error};vm.createContext(ctx);vm.runInContext(code,ctx);const o=ctx.out;
// 측정 전용 평평한 맵 (맵 디자인이 바뀌어도 측정값이 같도록)
const CAL=o.STAGES.push({name:'cal',th:3,main:{x0:-3000,x1:3600,y:345,b:410},plats:[],blast:{l:-5000,r:5000,t:-3000,b:3000}})-1;
const DX=[];for(let x=-60;x<=330;x+=15)DX.push(x);
const DY=[-120,-80,-45,-15,0,30];
const KEYS=['1','2','3','4','sp','sp2'];
const enc=v=>String.fromCharCode(48+Math.max(0,Math.min(63,Math.round(v)))); // 0~63 → '0'~'o'
function trial(ch,mk,dx,dy){
 const G=o.newGame([{id:0,name:'a',ch,slot:0},{id:1,name:'b',ch:'andrew',slot:1}],CAL);while(G.phase!=='fight')o.step(G,{});G.itemsOn=false;G.items=[];
 const A=G.fighters[0],T=G.fighters[1];const gy=345;A.x=330;A.y=gy;A.gr=true;A.face=1;A.vx=A.vy=0;
 const tx=A.x+dx,ty=gy+dy;T.x=tx;T.y=ty;T.gr=dy===0;T.inv=0;T.face=-1;const hp=o.CHARS.andrew.hp;T.dmg=hp*0.7;const d0=T.dmg;
 if(dy===30){A.y=gy-30;A.gr=false} // 상대가 아래: 내가 공중(살짝 위)에 있음
 A.gauge=mk==='sp2'?200:mk==='sp'?100:0;
 o.startMove(G,A,mk);let first=0,pw=0;
 for(let f=1;f<=220;f++){
  if(!first){T.x=tx;T.y=ty;T.vx=T.vy=0;if(dy<0)T.gr=false;if(T.st!=='hit'){T.st=dy===0?'idle':'air'}}
  const before=T.dmg;o.step(G,{});
  if(T.dmg>before+0.01&&!first)first=f;
  if(first)pw=Math.max(pw,Math.hypot(T.vx,T.vy));
  if(A.st!=='move'&&A.st!=='lag'&&f>4&&(!first||f>first+30))break;
 }
 return [first,T.dmg-d0,pw];
}
function selfMove(ch,mk){ // 공중에서 썼을 때 내 몸이 움직이는 거리 (복귀 판단용)
 const G=o.newGame([{id:0,name:'a',ch,slot:0},{id:1,name:'b',ch:'andrew',slot:1}],CAL);while(G.phase!=='fight')o.step(G,{});G.items=[];
 const A=G.fighters[0],T=G.fighters[1];T.x=40;A.x=400;A.y=150;A.gr=false;A.face=1;A.vx=A.vy=0;A.gauge=mk==='sp2'?200:mk==='sp'?100:0;
 const x0=A.x,y0=A.y;o.startMove(G,A,mk);let up=0;
 for(let f=0;f<120&&A.st==='move';f++){o.step(G,{});up=Math.max(up,y0-A.y)}
 const air=[Math.round(A.x-x0),Math.round(up),Math.round(A.y-y0)];
 // 땅에서 썼을 때 이동 거리
 const G2=o.newGame([{id:0,name:'a',ch,slot:0},{id:1,name:'b',ch:'andrew',slot:1}],CAL);while(G2.phase!=='fight')o.step(G2,{});G2.items=[];
 const B=G2.fighters[0];G2.fighters[1].x=40;B.x=330;B.y=345;B.gr=true;B.face=1;B.vx=B.vy=0;B.gauge=A.gauge=mk==='sp2'?200:mk==='sp'?100:0;
 o.startMove(G2,B,mk);let mxg=0;for(let f=0;f<140&&(B.st==='move'||B.st==='lag');f++){o.step(G2,{});mxg=Math.max(mxg,Math.abs(B.x-330))}
 air.push(Math.round(mxg));return air;
}
const out={DX,DY,t:{},m:{}};
for(const ch of o.CHAR_IDS){out.t[ch]={};out.m[ch]={};
 for(const mk of KEYS){let s='';
  for(const dy of DY)for(const dx of DX){const [h,d,p]=trial(ch,mk,dx,dy);s+=enc(Math.ceil(h/2))+enc(d)+enc(p*2.5)}
  const M=o.CHARS[ch].moves[mk];const sm=selfMove(ch,mk);
  out.t[ch][mk]=s;out.m[ch][mk]={len:M.len,wl:M.whiff?M.whiff.lag+M.whiff.at:0,up:M.up?1:0,mx:sm[0],my:sm[1],dn:sm[2],gx:sm[3]};
 }
 process.stdout.write(ch+' ');
}
fs.writeFileSync(D+'/aidata.js','// 자동 생성: node tools/aical.js (기술별 위치 측정표)\nconst AI_DATA='+JSON.stringify(out)+';\n');
console.log('\nwrote',fs.statSync(D+'/aidata.js').size,'bytes');
