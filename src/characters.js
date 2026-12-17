// ===== 캐릭터 데이터: 스탯, 몸 비율, 색, 기술(프레임/히트박스/애니메이션 키프레임) =====
// 각도 규칙(캐릭터가 오른쪽을 볼 때): 0=아래, 90=앞, 180=위, -90=뒤
const BASE_POSE={lean:6,head:0,fa1:35,fa2:125,ba1:15,ba2:110,fl1:16,fl2:-4,bl1:-16,bl2:-10,rot:0,flip:0,butt:0};
const POSE_KEYS=['lean','head','fa1','fa2','ba1','ba2','fl1','fl2','bl1','bl2','rot'];
const P=o=>Object.assign({},BASE_POSE,o||{});
// 히트박스: x,y는 발 기준(앞쪽이 +x, 위쪽이 -y)
const HB=(f0,f1,x,y,w,h,dmg,kb,kbg,ang,ex)=>Object.assign({f0,f1,x,y,w,h,dmg,kb,kbg,ang,g:0},ex||{});
const K=(f,o)=>[f,P(o)];

// --- 안드류 포즈 ---
const A_UP={lean:-8,fa1:172,fa2:178,ba1:-20,ba2:40,fl1:70,fl2:-30,bl1:-5,bl2:-5};
const A_UPB={lean:-8,ba1:172,ba2:178,fa1:-20,fa2:40,fl1:70,fl2:-30,bl1:-5,bl2:-5};
const A_CR={lean:25,fa1:70,fa2:20,ba1:30,ba2:90,fl1:65,fl2:-15,bl1:-15,bl2:-50};
// --- 베니토 포즈 ---
const B_BUTT={flip:1,butt:1,lean:50,fl1:25,fl2:0,bl1:-30,bl2:-10,fa1:150,fa2:165,ba1:140,ba2:160};
// --- 하린 포즈 ---
const H_SPIN={lean:-10,fl1:92,fl2:92,bl1:-10,bl2:-10,fa1:60,fa2:90,ba1:-60,ba2:-90};

const CHARS={
 benito:{
  name:'베니토',from:'이탈리아',desc:'피자 가게 주인. 진지하게 싸우는 법을 모르는 병맛 아저씨. 느리지만 한 방이 무겁다.',
  jump:9.2,jumps:2,hurt:{w:24,h:38},
  bars:{hp:5,atk:4,def:3,spd:2},
  body:{thigh:7,shin:7,torso:13,uarm:7,farm:7,headR:6,limbW:5,legW:5,torsoW:13},
  col:{skin:'#f2c28f',top:'#f4f1ea',topAcc:'#d23c3c',armU:'#f4f1ea',armL:'#f2c28f',legU:'#2f6b3a',legL:'#2f6b3a',hand:'#f2c28f',foot:'#5a3420',hair:'#2a1a10',main:'#d23c3c'},
  moves:{
   1:{name:'피자 던지기',len:28,tip:'fh',prop:'pizza',
      kf:[K(0),K(9,{lean:-12,fa1:-130,fa2:-160,ba1:40,ba2:80}),K(11,{lean:15,fa1:100,fa2:95,ba1:-20,ba2:-10}),K(15,{lean:15,fa1:100,fa2:95,ba1:-20,ba2:-10}),K(28)],
      hits:[],fx:(F,f,G)=>{if(f===11)spawnProj(G,F,{k:'pizza',dx:14,dy:-30,vx:6.5,vy:-1,gr:0.06,life:80,r:6,dmg:6,kb:3,kbg:6,ang:30})}},
   2:{name:'엉덩이 박치기',len:32,tip:'hip',
      kf:[K(0),K(4,{flip:1,lean:20,fa1:-20,fa2:-40,ba1:-30,ba2:-60,fl1:40,fl2:-10,bl1:-10,bl2:-30}),K(9,Object.assign({},B_BUTT,{lean:35})),K(10,B_BUTT),K(18,B_BUTT),K(32)],
      hits:[HB(10,15,-2,-30,28,22,11,5.5,10,38)],
      fx:(F,f,G)=>{if(f===10){F.vx=5*F.face;G.events.push({e:'txt',x:F.x+F.face*16,y:F.y-34,s:'뿌웅!',c:'#ffd23c'})}}},
   3:{name:'스파게티 채찍',len:34,tip:'fh',prop:'noodle',
      kf:[K(0),K(10,{lean:-15,fa1:-150,fa2:-175}),K(12,{lean:18,fa1:95,fa2:95}),K(18,{lean:18,fa1:95,fa2:95}),K(34)],
      hits:[HB(11,16,16,-36,58,14,8,4.5,7.5,28)]},
   4:{name:'기타 내려찍기',len:46,tip:'prop',prop:'guitar',
      kf:[K(0),K(14,{lean:-22,fa1:175,fa2:190,ba1:170,ba2:185,fl1:10,bl1:-25}),K(17,{lean:35,fa1:75,fa2:60,ba1:70,ba2:55,fl1:40,fl2:0,bl1:-35,bl2:-20}),K(26,{lean:35,fa1:75,fa2:60,ba1:70,ba2:55,fl1:40,fl2:0,bl1:-35,bl2:-20}),K(46)],
      hits:[HB(17,22,8,-46,44,48,16,6.5,13,48)],fx:(F,f,G)=>{if(f===17)G.events.push({e:'shake',p:6})}},
   sp:{name:'거대 미트볼 굴리기',len:50,prop:'meatball',inv:[0,22],
      kf:[K(0),K(18,{lean:-10,fa1:165,fa2:175,ba1:160,ba2:170}),K(22,{lean:20,fa1:90,fa2:85,ba1:85,ba2:80}),K(30,{lean:20,fa1:90,fa2:85,ba1:85,ba2:80}),K(50)],
      hits:[],fx:(F,f,G)=>{if(f===22)spawnProj(G,F,{k:'meatball',dx:20,dy:-40,vx:4.5,vy:-2,gr:0.4,life:220,r:18,dmg:20,kb:9,kbg:12,ang:45,roll:1})}}
  }},
 andrew:{
  name:'안드류',from:'미국',desc:'텍사스 출신 길거리 격투가. 하늘로 솟구치는 승룡권이 주특기. 균형 잡힌 기본형.',
  jump:10,jumps:2,hurt:{w:18,h:40},
  bars:{hp:4,atk:3,def:3,spd:4},
  body:{thigh:9,shin:9,torso:14,uarm:8,farm:8,headR:5,limbW:4,legW:5,torsoW:10},
  col:{skin:'#e0a878',top:'#2f5fd0',topAcc:'#ffffff',armU:'#e0a878',armL:'#e0a878',legU:'#34507a',legL:'#34507a',hand:'#f4f4f4',foot:'#f4f4f4',hair:'#6b3d1e',main:'#2f5fd0'},
  moves:{
   1:{name:'잽',len:14,tip:'fh',
      kf:[K(0),K(2,{fa1:60,fa2:80,lean:10}),K(3,{fa1:90,fa2:90,lean:18,ba1:5,ba2:150}),K(6,{fa1:90,fa2:90,lean:18,ba1:5,ba2:150}),K(14)],
      hits:[HB(3,5,8,-38,34,12,5,3.8,3.5,30)],fx:(F,f)=>{if(f===2&&F.gr)F.vx=3.5*F.face}},
   2:{name:'로우킥',len:18,tip:'ff',
      kf:[K(0),K(4,{fl1:75,fl2:10,lean:-8,fa1:20,fa2:140}),K(5,{fl1:72,fl2:74,lean:-18,bl1:-10,bl2:-10,fa1:20,fa2:140}),K(9,{fl1:72,fl2:74,lean:-18,bl1:-10,bl2:-10,fa1:20,fa2:140}),K(18)],
      hits:[HB(5,8,6,-20,36,16,7,4,6,25)],fx:(F,f)=>{if(f===4&&F.gr)F.vx=3*F.face}},
   3:{name:'대시 펀치',len:30,tip:'fh',
      kf:[K(0),K(6,{lean:-12,fa1:-50,fa2:-80,ba1:40,ba2:120,fl1:35,fl2:0,bl1:-35,bl2:-30}),K(8,{lean:28,fa1:92,fa2:92,ba1:-50,ba2:-40,fl1:55,fl2:35,bl1:-55,bl2:-70}),K(16,{lean:28,fa1:92,fa2:92,ba1:-50,ba2:-40,fl1:55,fl2:35,bl1:-55,bl2:-70}),K(30)],
      hits:[HB(8,15,6,-40,26,18,10,6,8.5,35)],fx:(F,f)=>{if(f===8){F.vx=10*F.face;if(!F.gr)F.vy=Math.min(F.vy,-1)}}},
   4:{name:'승룡권',len:40,tip:'fh',fire:1,up:1,inv:[1,6],
      kf:[K(0),K(3,A_CR),K(5,A_UP),K(16,A_UP),K(40,{fa1:120,fa2:140,lean:0,fl1:30,fl2:-20})],
      hits:[HB(4,7,0,-54,30,50,16,7.5,12,78),HB(8,14,0,-62,24,32,6,4,4,72)],
      fx:(F,f)=>{if(f===4){F.vy=-11;F.vx=3.2*F.face;F.gr=false}if(f>12)F.vx*=0.88}},
   sp:{name:'버닝 승룡 콤보',len:102,tip:'fh',fire:1,inv:[0,60],
      kf:[K(0),K(6,A_CR),K(9,A_UP),K(20,A_UP),K(24,A_CR),K(27,A_UPB),K(40,A_UPB),K(44,A_CR),K(47,A_UP),K(72,A_UP),K(102,{fa1:120,fa2:140})],
      whiff:{at:14,lag:62},hits:[HB(8,13,-6,-58,36,56,6,7.5,0,86,{g:1,lock:[18,-6]}),HB(26,31,-6,-58,36,56,6,7.5,0,86,{g:2,lock:[18,-6]}),HB(46,53,-6,-62,38,60,18,9.5,13,70,{g:3})],
      fx:(F,f)=>{if(f===8||f===26){F.vy=-8;F.vx=3.5*F.face;F.gr=false}if(f===46){F.vy=-10;F.vx=4.5*F.face;F.gr=false}if(f<60)F.vy-=0.12}}
  }},
 harin:{
  name:'하린',from:'한국',desc:'태권도 국가대표 출신. 가볍고 빠른 발차기 연타로 상대를 몰아붙인다. 3단 점프 가능.',
  jump:10.5,jumps:3,hurt:{w:16,h:40},
  bars:{hp:2,atk:4,def:3,spd:5},
  body:{thigh:9,shin:10,torso:13,uarm:7,farm:7,headR:5,limbW:4,legW:4,torsoW:8},
  col:{skin:'#f0c8a0',top:'#f6f6f0',topAcc:'#1a1a1a',armU:'#f6f6f0',armL:'#f6f6f0',legU:'#f6f6f0',legL:'#f6f6f0',hand:'#f0c8a0',foot:'#f0c8a0',hair:'#1a1420',main:'#e8508a'},
  moves:{
   // 앞차기: 무릎을 들었다가 배 높이로 곧게 밀어 차며 반 발짝 전진 (낮고 짧고 빠름)
   1:{name:'앞차기',len:15,tip:'ff',
      kf:[K(0),K(2,{fl1:85,fl2:-25,lean:2,fa1:50,fa2:140,ba1:30,ba2:130}),K(4,{fl1:80,fl2:82,lean:-10,bl1:-25,bl2:-15,fa1:45,fa2:135,ba1:25,ba2:125}),K(7,{fl1:80,fl2:82,lean:-10,bl1:-25,bl2:-15,fa1:45,fa2:135,ba1:25,ba2:125}),K(10,{fl1:85,fl2:-20}),K(15)],
      hits:[HB(4,6,6,-30,36,16,5,4,5,30)],fx:(F,f)=>{if(f===3&&F.gr)F.vx=3.5*F.face}},
   // 돌려차기: 몸을 크게 뒤로 젖히며 발등이 아래→머리 위로 크게 돌아가는 상단 발차기 (상대를 띄움)
   2:{name:'돌려차기',len:24,tip:'ff',
      kf:[K(0),K(3,{fl1:55,fl2:-45,lean:-10,bl1:-10,bl2:-5,fa1:-30,fa2:20,ba1:60,ba2:120}),K(5,{fl1:120,fl2:70,lean:-35,bl1:-15,bl2:-10,fa1:-50,fa2:-20,ba1:95,ba2:120,rot:-8}),K(6,{fl1:140,fl2:150,lean:-50,bl1:-18,bl2:-12,fa1:-60,fa2:-30,ba1:100,ba2:110,rot:-12}),K(10,{fl1:140,fl2:150,lean:-50,bl1:-18,bl2:-12,fa1:-60,fa2:-30,ba1:100,ba2:110,rot:-12}),K(14,{fl1:70,fl2:20,lean:-15}),K(24)],
      hits:[HB(6,9,2,-60,38,28,9,5,9,58)],fx:(F,f)=>{if(f===4&&F.gr)F.vx=2.5*F.face}},
   // 뒤후리기: 등을 보이며 한 바퀴 돌고, 곧게 편 뒷다리가 뒤쪽 아래→앞쪽 위로 크게 휘두르며 살짝 뜀
   3:{name:'뒤후리기',len:34,tip:'bf',
      kf:[K(0),K(4,{flip:1,lean:20,head:-25,fl1:10,fl2:-10,bl1:-25,bl2:-25,fa1:-40,fa2:-20,ba1:40,ba2:80}),K(8,{flip:1,lean:30,head:-35,fl1:5,fl2:-5,bl1:-40,bl2:-40,fa1:-60,fa2:-40,ba1:60,ba2:90}),K(9,{lean:-20,bl1:-95,bl2:-95,fl1:0,fl2:-5,fa1:60,fa2:90,ba1:-60,ba2:-90}),K(11,{lean:-35,bl1:30,bl2:30,fl1:-5,fl2:-5,fa1:-30,fa2:-10,ba1:-80,ba2:-100}),K(13,{lean:-45,bl1:125,bl2:125,fl1:-8,fl2:-8,fa1:-70,fa2:-50,ba1:-100,ba2:-120}),K(17,{lean:-45,bl1:125,bl2:125,fl1:-8,fl2:-8,fa1:-70,fa2:-50,ba1:-100,ba2:-120}),K(22,{lean:-15,bl1:40,bl2:0}),K(34)],
      hits:[HB(11,15,0,-52,46,34,12,7,11,38)],fx:(F,f,G)=>{if(f===9&&F.gr){F.vy=-3.2;F.vx=2.5*F.face;F.gr=false}if(f===11)G.events.push({e:'shake',p:3})}},
   // 내려찍기: 한 다리를 접고 위로 솟구쳤다가, 뻗은 발로 앞쪽 대각선 아래로 내리꽂음 (공중 상대는 아래로 꽂힘)
   // 착지하면 바로 끝나고 충격파 + 후딜. 공중에서는 착지 전까지 1번만.
   4:{name:'내려찍기',len:46,tip:'ff',up:1,
      kf:[K(0),K(3,{lean:-10,fl1:20,fl2:-20,bl1:-10,bl2:-20,fa1:-20,fa2:30,ba1:30,ba2:80}),K(6,{lean:-20,fl1:150,fl2:110,bl1:-20,bl2:-60,fa1:170,fa2:175,ba1:-60,ba2:-30,head:-15}),K(10,{lean:-25,fl1:170,fl2:150,bl1:-30,bl2:-70,fa1:160,fa2:170,ba1:-80,ba2:-40,head:-20}),K(13,{lean:25,fl1:55,fl2:50,bl1:-60,bl2:-100,fa1:-60,fa2:-40,ba1:110,ba2:140,head:10}),K(34,{lean:25,fl1:55,fl2:50,bl1:-60,bl2:-100,fa1:-60,fa2:-40,ba1:110,ba2:140,head:10}),K(36,{lean:30,fl1:70,fl2:-40,bl1:-50,bl2:-60,fa1:40,fa2:80,ba1:-40,ba2:-20}),K(46)],
      hits:[HB(12,34,8,-30,36,32,11,6,10,-55)],
      fx:(F,f,G)=>{
        if(f===1)F.mvAir=!F.gr;
        if(f===2){F.vy=-8;F.vx=1.5*F.face;F.gr=false}
        if(f>2&&f<11)F.vx=1.5*F.face;
        if(f>=11&&f<=34){
          if(F.gr){F.mf=35;F.vx*=0.2;G.events.push({e:'shake',p:4});G.events.push({e:'land',x:F.x+F.face*14,y:F.y,p:2})}
          else{F.vy=8.5;F.vx=5*F.face}
        }}},
   sp:{name:'회오리 연속 발차기',len:94,tip:'ff',inv:[0,12],wind:1,
      kf:[K(0),K(8,{lean:-20,fl1:100,fl2:40,fa1:60,fa2:120}),K(10,Object.assign({},H_SPIN,{rot:0})),K(48,Object.assign({},H_SPIN,{rot:1440})),K(51,{lean:-30,fl1:40,fl2:0,bl1:-20,bl2:-20,rot:1440}),K(53,{lean:-42,fl1:118,fl2:122,bl1:-5,bl2:-5,fa1:-60,fa2:-40,ba1:-70,ba2:-60,rot:1440}),K(60,{lean:-42,fl1:118,fl2:122,bl1:-5,bl2:-5,fa1:-60,fa2:-40,ba1:-70,ba2:-60,rot:1440}),K(94,{rot:1440})],
      whiff:{at:18,lag:62},hits:[HB(10,48,-22,-44,48,40,2,3.2,0,72,{g:1,re:6,lock:[18,-6]}),HB(52,57,-4,-48,38,32,11,9,12,40,{g:2})],
      fx:(F,f)=>{if(f>=10&&f<=48){F.vx=3.5*F.face;F.vy=-0.7;F.gr=false}}}
  }}
};
const CHAR_IDS=['benito','andrew','harin'];
// 스탯은 포인트(1~5칸)로만 정한다. 모든 캐릭터의 포인트 합은 STAT_TOTAL로 같다.
const STAT_TOTAL=14;
for(const id of CHAR_IDS){const C=CHARS[id],b=C.bars;
 const sum=b.hp+b.atk+b.def+b.spd;if(sum!==STAT_TOTAL)throw new Error(id+' 스탯 합 '+sum);
 C.hp=70+15*b.hp;        // 85 ~ 145
 C.atk=0.7+0.1*b.atk;    // 0.8 ~ 1.2
 C.def=0.7+0.1*b.def;    // 0.8 ~ 1.2
 C.spd=1.6+0.5*b.spd;    // 2.1 ~ 4.1
 C.wt=0.8+0.08*b.hp;     // 무거울수록 덜 날아감 (체력과 같이 감)
}
