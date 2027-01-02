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
 benito:{cheer:'맘마미아~!',
  name:'베니토',from:'이탈리아',desc:'피자 가게 주인. 진지하게 싸우는 법을 모르는 병맛 아저씨. 느리지만 맷집이 단단하고 한 방이 무겁다.',
  jump:9.2,jumps:2,hurt:{w:24,h:38},
  bars:{hp:8,atk:7,def:10,spd:3},
  body:{thigh:7,shin:7,torso:13,uarm:7,farm:7,headR:6,limbW:5,legW:5,torsoW:13},
  col:{skin:'#f2c28f',top:'#f4f1ea',topAcc:'#d23c3c',armU:'#f4f1ea',armL:'#f2c28f',legU:'#2f6b3a',legL:'#2f6b3a',hand:'#f2c28f',foot:'#5a3420',hair:'#2a1a10',main:'#d23c3c'},
  moves:{
   1:{name:'피자 던지기',len:28,tip:'fh',prop:'pizza',
      kf:[K(0),K(9,{lean:-12,fa1:-130,fa2:-160,ba1:40,ba2:80}),K(11,{lean:15,fa1:100,fa2:95,ba1:-20,ba2:-10}),K(15,{lean:15,fa1:100,fa2:95,ba1:-20,ba2:-10}),K(28)],
      hits:[],fx:(F,f,G)=>{if(f===11)spawnProj(G,F,{k:'pizza',dx:14,dy:-30,vx:6.5,vy:-1,gr:0.06,life:80,r:6,dmg:6,kb:3,kbg:6,ang:30})}},
   2:{name:'엉덩이 박치기',len:32,tip:'hip',
      kf:[K(0),K(4,{flip:1,lean:20,fa1:-20,fa2:-40,ba1:-30,ba2:-60,fl1:40,fl2:-10,bl1:-10,bl2:-30}),K(9,Object.assign({},B_BUTT,{lean:35})),K(10,B_BUTT),K(18,B_BUTT),K(32)],
      hits:[HB(10,15,-2,-30,28,22,11,5.5,10,38)],
      fx:(F,f,G)=>{if(f===10){F.vx=11*F.face;G.events.push({e:'txt',x:F.x+F.face*16,y:F.y-34,s:'뿌웅!',c:'#ffd23c'})}}},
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
 andrew:{cheer:'Yeehaw!',
  name:'안드류',from:'미국',desc:'텍사스 출신 길거리 격투가. 하늘로 솟구치는 승룡권이 주특기. 균형 잡힌 기본형.',
  jump:10,jumps:2,hurt:{w:18,h:40},
  bars:{hp:7,atk:7,def:6,spd:8},
  body:{thigh:9,shin:9,torso:14,uarm:8,farm:8,headR:5,limbW:4,legW:5,torsoW:10},
  col:{skin:'#e0a878',top:'#2f5fd0',topAcc:'#ffffff',armU:'#e0a878',armL:'#e0a878',legU:'#34507a',legL:'#34507a',hand:'#f4f4f4',foot:'#f4f4f4',hair:'#6b3d1e',main:'#2f5fd0'},
  moves:{
   1:{name:'잽',len:14,tip:'fh',
      kf:[K(0),K(2,{fa1:60,fa2:80,lean:10}),K(3,{fa1:90,fa2:90,lean:18,ba1:5,ba2:150}),K(6,{fa1:90,fa2:90,lean:18,ba1:5,ba2:150}),K(14)],
      hits:[HB(3,6,8,-42,48,18,5,3.8,3.5,30)],fx:(F,f)=>{if(f===2&&F.gr)F.vx=4.5*F.face}},
   // 텍사스 수플렉스: 바로 앞 상대를 붙잡아 머리 위로 들어 올린 뒤 등 뒤로 메다꽂음. 놓치면 빈틈
   2:{name:'텍사스 수플렉스',len:44,tip:'fh',
      kf:[K(0),K(4,{lean:22,fa1:85,fa2:90,ba1:80,ba2:95,fl1:40,fl2:-10,bl1:-30,bl2:-40}),K(9,{lean:22,fa1:85,fa2:90,ba1:80,ba2:95,fl1:40,fl2:-10,bl1:-30,bl2:-40}),K(15,{lean:-10,fa1:165,fa2:175,ba1:160,ba2:175,fl1:25,fl2:-5,bl1:-20,bl2:-25}),K(22,{lean:-60,head:-30,fa1:215,fa2:220,ba1:210,ba2:220,fl1:35,fl2:-40,bl1:-5,bl2:-50}),K(30,{lean:-60,head:-30,fa1:215,fa2:220,ba1:210,ba2:220,fl1:35,fl2:-40,bl1:-5,bl2:-50}),K(44)],
      whiff:{at:10,lag:18},
      hits:[HB(4,9,4,-40,46,34,3,0,0,0,{lock:[18,-4]})],
      fx:(F,f,G)=>{
        if(f===3&&F.gr)F.vx=9*F.face;
        if(f>22)return;
        const T=G.fighters.find(o=>o.lock&&o.lock.by===F.id);if(!T)return;
        F.vx*=0.6; // 잡으면 돌진을 멈춤
        if(f<9)return;
        if(f<22){const t=(f-8)/14;T.lock.dx=18*Math.cos(Math.PI*t);T.lock.dy=-4-40*Math.sin(Math.PI*t)}
        else{T.lock=null;T.x=F.x-F.face*16;T.y=Math.min(T.y,F.y);
          applyHit(G,F,T,{dmg:12,kb:6.5,kbg:11,ang:42},-F.face,T.x,F.y-10);
          G.events.push({e:'shake',p:6});G.events.push({e:'land',x:T.x,y:F.y,p:2});
          G.events.push({e:'txt',x:F.x,y:F.y-58,s:'수플렉스!',c:'#ffd23c'})}
      }},
   3:{name:'대시 펀치',len:36,tip:'fh',
      kf:[K(0),K(6,{lean:-12,fa1:-50,fa2:-80,ba1:40,ba2:120,fl1:35,fl2:0,bl1:-35,bl2:-30}),K(8,{lean:28,fa1:92,fa2:92,ba1:-50,ba2:-40,fl1:55,fl2:35,bl1:-55,bl2:-70}),K(16,{lean:28,fa1:92,fa2:92,ba1:-50,ba2:-40,fl1:55,fl2:35,bl1:-55,bl2:-70}),K(36)],
      hits:[HB(8,15,6,-40,26,18,10,6,8.5,35)],fx:(F,f)=>{if(f===8){F.vx=10*F.face;if(!F.gr)F.vy=Math.min(F.vy,-1)}}},
   4:{name:'승룡권',len:40,tip:'fh',fire:1,up:1,inv:[1,6],
      kf:[K(0),K(3,A_CR),K(5,A_UP),K(16,A_UP),K(40,{fa1:120,fa2:140,lean:0,fl1:30,fl2:-20})],
      hits:[HB(4,7,0,-54,30,50,16,7.5,12,78),HB(8,14,0,-62,24,32,6,4,4,72)],
      fx:(F,f)=>{if(f===4){F.vy=-11;F.vx=3.2*F.face;F.gr=false}if(f>12)F.vx*=0.88}},
   // 버닝 승룡 콤보: 먼저 불꽃 주먹으로 앞으로 돌진. 돌진이 맞으면 상대를 붙잡고 승룡권 2연타 + 마무리 대승룡
   // 돌진이 빗나가면 후속타 없이 큰 빈틈
   sp:{name:'버닝 승룡 콤보',len:112,tip:'fh',fire:1,inv:[16,70],
      kf:[K(0),K(3,{lean:30,fa1:90,fa2:90,ba1:-40,ba2:-20,fl1:60,fl2:-20,bl1:-50,bl2:-60}),K(14,{lean:30,fa1:90,fa2:90,ba1:-40,ba2:-20,fl1:60,fl2:-20,bl1:-50,bl2:-60}),K(16,A_CR),K(19,A_UP),K(30,A_UP),K(34,A_CR),K(37,A_UPB),K(50,A_UPB),K(54,A_CR),K(57,A_UP),K(82,A_UP),K(112,{fa1:120,fa2:140})],
      whiff:{at:16,lag:62},
      hits:[HB(3,14,4,-42,32,32,5,3,0,30,{g:1,lock:[18,-6]}),HB(18,23,-6,-58,36,56,6,7.5,0,86,{g:2,lock:[18,-6]}),HB(36,41,-6,-58,36,56,6,7.5,0,86,{g:3,lock:[18,-6]}),HB(56,63,-6,-62,38,60,18,9.5,9,70,{g:4})],
      fx:(F,f)=>{
        if(f===3)F.vx=15*F.face;if(f>3&&f<=14){if(Object.keys(F.hitMap).length)F.vx*=0.5;else F.vx*=0.9;if(!F.gr)F.vy=Math.min(F.vy,0)}
        if(f===18||f===36){F.vy=-6.5;F.vx=3.5*F.face;F.gr=false}
        if(f===56){F.vy=-8;F.vx=4.5*F.face;F.gr=false}
        if(f>=18&&f<70)F.vy-=0.12}}
  }},
 harin:{cheer:'하트 뿅♡',
  name:'하린',from:'한국',desc:'태권도 국가대표 출신. 가볍고 빠른 발차기 연타로 상대를 몰아붙인다. 3단 점프 가능.',
  jump:10.5,jumps:3,hurt:{w:16,h:40},
  bars:{hp:5,atk:8,def:5,spd:10},
  body:{thigh:9,shin:10,torso:13,uarm:7,farm:7,headR:5,limbW:4,legW:4,torsoW:8},
  col:{skin:'#f0c8a0',top:'#f6f6f0',topAcc:'#1a1a1a',armU:'#f6f6f0',armL:'#f6f6f0',legU:'#f6f6f0',legL:'#f6f6f0',hand:'#f0c8a0',foot:'#f0c8a0',hair:'#1a1420',main:'#e8508a'},
  moves:{
   // 앞차기: 무릎을 들었다가 배 높이로 곧게 밀어 차며 반 발짝 전진 (낮고 짧고 빠름)
   1:{name:'앞차기',len:15,tip:'ff',
      kf:[K(0),K(2,{fl1:85,fl2:-25,lean:2,fa1:50,fa2:140,ba1:30,ba2:130}),K(4,{fl1:80,fl2:82,lean:-10,bl1:-25,bl2:-15,fa1:45,fa2:135,ba1:25,ba2:125}),K(7,{fl1:80,fl2:82,lean:-10,bl1:-25,bl2:-15,fa1:45,fa2:135,ba1:25,ba2:125}),K(10,{fl1:85,fl2:-20}),K(15)],
      hits:[HB(4,7,6,-34,50,20,5,4,5,30)],fx:(F,f)=>{if(f===3&&F.gr)F.vx=3.5*F.face}},
   // 나래차기: 살짝 떠올라 공중에 머문 채 양발을 번갈아 앞으로 3번 차고, 마지막 발로 날려 보냄 (착지 전 1번)
   2:{name:'나래차기',len:38,tip:'ff',up:1,
      kf:[K(0),K(3,{lean:-5,fl1:40,fl2:-60,bl1:-10,bl2:-40,fa1:40,fa2:100,ba1:-30,ba2:60}),
          K(6,{lean:-25,fl1:100,fl2:95,bl1:-20,bl2:-50,fa1:-20,fa2:30,ba1:60,ba2:110}),K(9,{lean:-20,fl1:30,fl2:-50,bl1:-30,bl2:-40,fa1:-20,fa2:30,ba1:60,ba2:110}),
          K(12,{lean:-25,bl1:100,bl2:95,fl1:-20,fl2:-50,fa1:60,fa2:110,ba1:-20,ba2:30}),K(15,{lean:-20,bl1:30,bl2:-50,fl1:-30,fl2:-40,fa1:60,fa2:110,ba1:-20,ba2:30}),
          K(18,{lean:-35,fl1:110,fl2:110,bl1:-25,bl2:-60,fa1:-40,fa2:-10,ba1:70,ba2:120}),K(24,{lean:-35,fl1:110,fl2:110,bl1:-25,bl2:-60,fa1:-40,fa2:-10,ba1:70,ba2:120}),K(38)],
      hits:[HB(6,8,4,-40,36,22,4,2.5,0,55,{g:1}),HB(12,14,4,-40,36,22,4,2.5,0,55,{g:2}),HB(18,22,4,-44,40,24,8,6,10,35,{g:3})],
      fx:(F,f,G)=>{
        if(f===2){F.vy=F.gr?-5:Math.min(F.vy,-2.5);F.gr=false}
        if(f>=5&&f<=23){F.vy=Math.min(F.vy,0.2);F.vx=2.2*F.face}
        if(f===18)G.events.push({e:'shake',p:2});
      }},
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
   sp:{name:'회오리 연속 발차기',len:72,tip:'ff',inv:[0,12],wind:1,
      kf:[K(0),K(8,{lean:-20,fl1:100,fl2:40,fa1:60,fa2:120}),K(10,Object.assign({},H_SPIN,{rot:0})),K(48,Object.assign({},H_SPIN,{rot:1440})),K(51,{lean:-30,fl1:40,fl2:0,bl1:-20,bl2:-20,rot:1440}),K(53,{lean:-42,fl1:118,fl2:122,bl1:-5,bl2:-5,fa1:-60,fa2:-40,ba1:-70,ba2:-60,rot:1440}),K(60,{lean:-42,fl1:118,fl2:122,bl1:-5,bl2:-5,fa1:-60,fa2:-40,ba1:-70,ba2:-60,rot:1440}),K(72,{rot:1440})],
      whiff:{at:18,lag:62},hits:[HB(10,48,-22,-44,48,40,2,3.2,0,72,{g:1,re:6,lock:[18,-6]}),HB(52,57,-4,-48,38,32,11,9,12,40,{g:2})],
      fx:(F,f)=>{if(f>=10&&f<=48){F.vx=3.5*F.face;F.vy=-0.7;F.gr=false}if(f>48){F.vx*=0.85;F.vy=Math.min(F.vy,1.2)}}}
  }},
 sergei:{cheer:'하라쇼!',
  name:'세르게이',from:'러시아',desc:'붉은 별 털모자를 쓴 옛 소련 군인 출신 상남자. 웬만한 공격은 몸으로 받아내며 밀고 들어간다. 느리지만 한 방이 가장 세다.',
  jump:9,jumps:2,hurt:{w:26,h:44},
  bars:{hp:10,atk:10,def:5,spd:3},
  body:{thigh:9,shin:8,torso:16,uarm:9,farm:9,headR:6,limbW:6,legW:6,torsoW:15},
  col:{skin:'#f0c8a8',top:'#5e6b3c',topAcc:'#c82020',armU:'#5e6b3c',armL:'#5e6b3c',legU:'#4a5530',legL:'#1c1c1c',hand:'#f0c8a8',foot:'#141414',hair:'#b08850',main:'#4aa8e8'},
  moves:{
   // 곰 훅: 어깨를 크게 뒤로 젖혔다가 옆으로 후려치는 묵직한 훅
   1:{name:'곰 훅',len:34,tip:'fh',
      kf:[K(0),K(8,{lean:-12,fa1:-70,fa2:-20,ba1:60,ba2:100,fl1:30,bl1:-30}),K(11,{lean:28,fa1:95,fa2:88,ba1:-40,ba2:-20,fl1:45,fl2:-10,bl1:-35,bl2:-30}),K(17,{lean:28,fa1:95,fa2:88,ba1:-40,ba2:-20,fl1:45,fl2:-10,bl1:-35,bl2:-30}),K(34)],
      hits:[HB(11,14,6,-48,54,30,12,6.5,9,32)],fx:(F,f,G)=>{if(f===10&&F.gr)F.vx=2.5*F.face;if(f===11)G.events.push({e:'shake',p:2})}},
   // 대지 밟기: 한 발을 높이 들었다가 땅을 쾅 밟아 양옆 땅 위의 상대를 띄움 (공중 상대는 안 맞음)
   2:{name:'대지 밟기',len:42,tip:'ff',
      kf:[K(0),K(10,{lean:-12,fl1:115,fl2:20,bl1:-10,bl2:-5,fa1:150,fa2:170,ba1:140,ba2:160}),K(14,{lean:18,fl1:25,fl2:-5,bl1:-30,bl2:-40,fa1:60,fa2:30,ba1:40,ba2:20}),K(22,{lean:18,fl1:25,fl2:-5,bl1:-30,bl2:-40,fa1:60,fa2:30,ba1:40,ba2:20}),K(42)],
      hits:[HB(14,17,-55,-16,110,18,9,5.5,9,80,{gnd:1})],
      fx:(F,f,G)=>{if(f===14&&F.gr){G.events.push({e:'shake',p:7});G.events.push({e:'wave',x:F.x,y:F.y,r:60,c:'#ffe0a0'})}}},
   // 불곰 돌진: 어깨로 들이받으며 돌진. 돌진하는 동안은 맞아도 밀리지 않음(데미지는 받음)
   3:{name:'불곰 돌진',len:46,tip:'sh',armor:[4,22],
      kf:[K(0),K(5,{lean:35,head:10,fa1:20,fa2:60,ba1:-30,ba2:20,fl1:50,fl2:-20,bl1:-40,bl2:-50}),K(22,{lean:40,head:10,fa1:20,fa2:60,ba1:-30,ba2:20,fl1:60,fl2:-30,bl1:-50,bl2:-60}),K(30,{lean:15}),K(46)],
      hits:[HB(7,22,4,-42,26,34,11,7,10,30)],
      fx:(F,f,G)=>{if(f>=6&&f<=20){F.vx=6.5*F.face}if(f===6)G.events.push({e:'txt',x:F.x,y:F.y-56,s:'우라!',c:'#4aa8e8'})}},
   // 잡아 던지기: 머리부터 솟구치며 박치기(공중 상대만 맞음). 가장 높이 올라간 순간 두 팔로 상대를 붙잡아
   // 머리 위에서 한 바퀴 돌린 뒤 아래로 내리꽂음 (잡기는 점프 높이 80%부터, 공중 상대만, 착지 전 1번)
   4:{name:'잡아 던지기',len:50,tip:'head',up:1,
      kf:[K(0),K(4,{lean:20,fa1:-40,fa2:-20,ba1:-50,ba2:-30,fl1:60,fl2:-40,bl1:-20,bl2:-60}),K(7,{lean:-5,head:-15,fa1:-140,fa2:-160,ba1:-130,ba2:-150,fl1:5,fl2:-5,bl1:-5,bl2:-5}),K(14,{lean:-5,head:-15,fa1:-140,fa2:-160,ba1:-130,ba2:-150,fl1:5,fl2:-5,bl1:-5,bl2:-5}),K(18,{lean:-5,head:-10,fa1:160,fa2:140,ba1:150,ba2:130,fl1:20,fl2:-20,bl1:-10,bl2:-30}),K(24,{lean:-5,head:-10,fa1:160,fa2:175,ba1:150,ba2:170,fl1:20,fl2:-20,bl1:-10,bl2:-30}),K(30,{lean:30,head:10,fa1:60,fa2:40,ba1:50,ba2:30,fl1:40,fl2:-40,bl1:-20,bl2:-50}),K(38,{lean:30,head:10,fa1:60,fa2:40,ba1:50,ba2:30,fl1:40,fl2:-40,bl1:-20,bl2:-50}),K(50,{fl1:30,fl2:-20})],
      hits:[HB(5,12,-12,-62,34,26,8,5,7,85,{ao:1}),HB(13,24,-16,-70,42,36,0,0,0,85,{ao:1,lock:[6,-58]})], // 잡기는 점프 높이 80%(13프레임)부터, 잡을 때는 데미지 없음. 같은 그룹이라 박치기와 잡기는 둘 중 하나만 맞음
      fx:(F,f,G)=>{
        if(f===1)F.gf=0;
        if(f===5){F.vy=-8;F.vx=1.2*F.face;F.gr=false}
        const T=G.fighters.find(o=>o.lock&&o.lock.by===F.id);if(!T)return;
        if(!F.gf){F.gf=f;F.vy=Math.min(F.vy,-1.5)}
        const k=f-F.gf;F.vy=Math.min(F.vy,0.5);
        if(k<10){T.lock.dx=Math.cos(k*0.63)*14;T.lock.dy=-58+Math.sin(k*0.63)*6}
        else{T.lock=null;T.x=F.x+F.face*16;T.y=F.y-20;F.mf=Math.max(F.mf,29);
          applyHit(G,F,T,{dmg:11,kb:8,kbg:12,ang:-80},F.face,T.x,T.y-10);
          G.events.push({e:'shake',p:6});G.events.push({e:'txt',x:F.x,y:F.y-60,s:'내리꽂기!',c:'#4aa8e8'})}
      }},
   // 시베리아 블리자드: 하늘 높이 뛰어올랐다가 그대로 내리꽂아 무대 위 넓은 범위에 얼음 충격파 (한 방)
   sp:{name:'시베리아 블리자드',len:84,tip:'ff',inv:[0,40],ice:1,
      kf:[K(0),K(5,{lean:25,fa1:40,fa2:20,ba1:30,ba2:10,fl1:70,fl2:-40,bl1:-20,bl2:-70}),K(9,{lean:-5,fa1:170,fa2:175,ba1:165,ba2:175,fl1:10,fl2:-5,bl1:-10,bl2:-10}),K(28,{lean:-10,fa1:175,fa2:180,ba1:170,ba2:180,fl1:40,fl2:-60,bl1:-30,bl2:-70}),K(32,{lean:10,fa1:150,fa2:150,ba1:140,ba2:150,fl1:10,fl2:0,bl1:-10,bl2:0}),K(58,{lean:10,fa1:150,fa2:150,ba1:140,ba2:150,fl1:10,fl2:0,bl1:-10,bl2:0}),K(62,{lean:40,fa1:60,fa2:10,ba1:50,ba2:10,fl1:70,fl2:-50,bl1:-40,bl2:-80}),K(72,{lean:40,fa1:60,fa2:10,ba1:50,ba2:10,fl1:70,fl2:-50,bl1:-40,bl2:-80}),K(84)],
      hits:[HB(32,59,-16,-22,32,26,10,6,8,-70,{nofin:1})], // 떨어지며 맞혀도 필살기가 끝나지 않고 착지 파동까지 나감
      fx:(F,f,G)=>{
        if(f===6){F.vy=-13;F.vx=0;F.gr=false}
        if(f>6&&f<30)F.vx*=0.9;
        if(f>=31&&f<60){
          if(F.gr){F.mf=60;F.vx=0;
            G.events.push({e:'shake',p:12});G.events.push({e:'wave',x:F.x,y:F.y,r:135,c:'#bfe8ff'});
            G.events.push({e:'txt',x:F.x,y:F.y-60,s:'쾅!!',c:'#bfe8ff'});
            const hb={dmg:24,kb:9,kbg:13,ang:62,gnd:0};
            checkHits(G,F,F,{x:F.x,y:F.y-50,w:130,h:52},hb,1,'ice');checkHits(G,F,F,{x:F.x-130,y:F.y-50,w:130,h:52},hb,-1,'ice');
          }else F.vy=14;
        }}}
  }},
 kimura:{cheer:'요오~!',
  name:'기무라',from:'일본',desc:'떠돌이 사무라이. 칼이 길어서 멀리서 먼저 벤다. 빠르고 날카롭지만 몸이 약하다.',
  jump:10,jumps:2,hurt:{w:18,h:41},
  bars:{hp:5,atk:9,def:5,spd:9},
  body:{thigh:9,shin:9,torso:14,uarm:8,farm:8,headR:5,limbW:4,legW:6,torsoW:10},
  col:{skin:'#e8c098',top:'#e8e2d0',topAcc:'#8a1c1c',armU:'#e8e2d0',armL:'#e8e2d0',legU:'#2a2a48',legL:'#2a2a48',hand:'#e8c098',foot:'#d8d0c0',hair:'#151515',main:'#8a5ad8'},
  moves:{
   // 발도: 칼집에서 칼을 뽑으며 그대로 앞을 길게 베는 가장 빠른 기술 (사거리 김, 넉백 약함)
   1:{name:'발도 베기',len:24,tip:'blade',prop:'katana',
      kf:[K(0),K(3,{lean:20,fa1:-30,fa2:20,ba1:-20,ba2:40,fl1:40,fl2:-10,bl1:-30,bl2:-40}),K(5,{lean:15,fa1:92,fa2:90,ba1:-50,ba2:-30,fl1:55,fl2:-20,bl1:-40,bl2:-50}),K(10,{lean:15,fa1:92,fa2:90,ba1:-50,ba2:-30,fl1:55,fl2:-20,bl1:-40,bl2:-50}),K(24)],
      hits:[HB(4,7,6,-40,62,16,6,3.5,5,30)],fx:(F,f)=>{if(f===3&&F.gr)F.vx=2*F.face}},
   // 검기 날리기: 칼을 위에서 아래로 크게 내려 베어 초승달 모양 검기를 앞으로 날림 (칼 판정 없이 검기만 맞음, 한 명 맞히면 사라짐)
   2:{name:'검기 날리기',len:34,tip:'blade',prop:'katana',
      kf:[K(0),K(6,{lean:-10,fa1:170,fa2:175,ba1:150,ba2:170,fl1:30,fl2:-10,bl1:-25,bl2:-30}),K(9,{lean:30,fa1:70,fa2:60,ba1:60,ba2:50,fl1:60,fl2:-30,bl1:-40,bl2:-60}),K(16,{lean:30,fa1:70,fa2:60,ba1:60,ba2:50,fl1:60,fl2:-30,bl1:-40,bl2:-60}),K(34)],
      hits:[], // 칼 자체에는 판정 없음, 검기만 맞음
      fx:(F,f,G)=>{if(f===9)spawnProj(G,F,{k:'slash',dx:18,dy:-24,vx:7.5,vy:0,gr:0,life:34,r:12,dmg:7,kb:4.5,kbg:7,ang:45})}},
   // 섬광 일섬: 눈 깜짝할 새 상대를 지나쳐 뒤로 빠지며 벰. 지나가는 동안 무적
   3:{name:'섬광 일섬',len:42,tip:'blade',prop:'katana',inv:[6,14],
      kf:[K(0),K(5,{lean:30,fa1:-20,fa2:10,ba1:-10,ba2:30,fl1:60,fl2:-30,bl1:-40,bl2:-60}),K(7,{lean:35,fa1:100,fa2:95,ba1:-60,ba2:-40,fl1:75,fl2:-10,bl1:-60,bl2:-80}),K(16,{lean:35,fa1:100,fa2:95,ba1:-60,ba2:-40,fl1:75,fl2:-10,bl1:-60,bl2:-80}),K(22,{lean:20,fa1:40,fa2:-30,ba1:-40,ba2:-20,fl1:50,fl2:-20,bl1:-40,bl2:-40}),K(42)],
      hits:[HB(6,14,-24,-42,56,34,10,6,8.5,40)],
      fx:(F,f,G)=>{if(f===6){F.vx=12*F.face;G.events.push({e:'djump',x:F.x,y:F.y})}if(f>14)F.vx*=0.7;if(f>=6&&f<=14&&!F.gr)F.vy=Math.min(F.vy,0)}},
   // 초승달 베기: 뛰어오르며 칼을 아래에서 머리 위로 크게 휘둘러 위쪽을 벰 (복귀기, 착지 전 1번)
   4:{name:'초승달 베기',len:40,tip:'blade',prop:'katana',up:1,
      kf:[K(0),K(3,{lean:25,fa1:30,fa2:20,ba1:-30,ba2:0,fl1:60,fl2:-40,bl1:-30,bl2:-60}),K(6,{lean:0,fa1:110,fa2:120,ba1:-50,ba2:-30,fl1:30,fl2:-30,bl1:-10,bl2:-40}),K(10,{lean:-20,fa1:190,fa2:200,ba1:-60,ba2:-40,fl1:40,fl2:-50,bl1:-10,bl2:-40}),K(16,{lean:-20,fa1:190,fa2:200,ba1:-60,ba2:-40,fl1:40,fl2:-50,bl1:-10,bl2:-40}),K(40)],
      hits:[HB(4,8,0,-56,44,44,9,6,9,80),HB(9,13,-26,-80,48,30,6,5,7.5,95,{g:1})],
      fx:(F,f)=>{if(f===4){F.vy=-9.5;F.vx=1.2*F.face;F.gr=false}}},
   // 천본 벚꽃 베기: 돌진 베기가 맞으면 벚꽃이 흩날리며 사방에서 연속으로 베고, 칼을 집어넣는 순간 마무리
   sp:{name:'천본 벚꽃 베기',len:104,tip:'blade',prop:'katana',inv:[0,12],petal:1,
      kf:(()=>{const a=[K(0),K(5,{lean:30,fa1:-20,fa2:10,fl1:60,fl2:-30,bl1:-40,bl2:-60}),K(8,{lean:35,fa1:100,fa2:95,ba1:-60,ba2:-40,fl1:75,fl2:-10,bl1:-60,bl2:-80})];
        for(let f=14,i=0;f<=60;f+=5,i++)a.push(K(f,i%2?{flip:1,lean:-5,fa1:160,fa2:130,ba1:-60,ba2:-20,fl1:50,fl2:-30,bl1:-40,bl2:-50}:{lean:25,fa1:60,fa2:40,ba1:-40,ba2:-20,fl1:60,fl2:-20,bl1:-50,bl2:-60}));
        a.push(K(64,{lean:10,fa1:-30,fa2:60,ba1:20,ba2:80,fl1:30,fl2:-10,bl1:-30,bl2:-30}),K(80,{lean:10,fa1:-30,fa2:60,ba1:20,ba2:80,fl1:30,fl2:-10,bl1:-30,bl2:-30}),K(104));return a})(),
      whiff:{at:14,lag:62},
      hits:[HB(6,12,0,-44,46,36,4,4,0,30,{g:1,lock:[24,-4]}),HB(14,60,-10,-56,60,60,1.5,3,0,70,{g:2,re:6,lock:[24,-4]}),HB(66,69,-10,-56,60,60,14,9,13,40,{g:3})],
      fx:(F,f,G)=>{if(f===6)F.vx=10*F.face;if(f>12&&f<66){F.vx=0;if(!F.gr)F.vy=-0.5}if(f===66)G.events.push({e:'txt',x:F.x,y:F.y-58,s:'칭!',c:'#ffb0d0'})}}
  }},
 rodrigo:{cheer:'바모스!',
  name:'로드리고',from:'스페인',desc:'무패의 종합격투기 챔피언. 붙잡히면 끝이다. 잡고, 메치고, 내리꽂는 잡기의 달인.',
  jump:9.2,jumps:2,hurt:{w:28,h:46},
  bars:{hp:8,atk:8,def:7,spd:5},
  body:{thigh:9,shin:8,torso:17,uarm:10,farm:9,headR:6,limbW:7,legW:7,torsoW:17,pants:0.22},
  col:{waist:'#d8a020',skin:'#d89a6a',top:'#d89a6a',topAcc:'#f0c030',armU:'#d89a6a',armL:'#d89a6a',legU:'#c81e28',legL:'#d89a6a',hand:'#1a1a1a',foot:'#c88a5a',hair:'#1a1010',main:'#e8a020'},
  moves:{
   // 스피닝 백피스트: 몸을 한 바퀴 돌리며 뒷손 주먹등으로 옆머리를 후려침 (빠르고 사거리 긴 견제기)
   1:{name:'스피닝 백피스트',len:26,tip:'bh',
      kf:[K(0),K(3,{flip:1,lean:8,fa1:30,fa2:60,ba1:-60,ba2:-40,fl1:25,fl2:-10,bl1:-25,bl2:-15}),K(6,{flip:1,lean:2,fa1:20,fa2:40,ba1:-100,ba2:-95,fl1:30,fl2:-10,bl1:-30,bl2:-20}),K(8,{lean:-6,head:-6,fa1:40,fa2:80,ba1:95,ba2:92,fl1:30,fl2:-12,bl1:-30,bl2:-20}),K(12,{lean:-6,head:-6,fa1:40,fa2:80,ba1:95,ba2:92,fl1:30,fl2:-12,bl1:-30,bl2:-20}),K(26)],
      hits:[HB(7,11,2,-48,48,22,7,4.5,7,32)],
      fx:(F,f,G)=>{if(f===2&&F.gr)F.vx=2.5*F.face;if(f===8)G.events.push({e:'txt',x:F.x+F.face*30,y:F.y-52,s:'퍽!',c:'#e8a020'})}},
   // 테이크다운 태클: 낮게 파고들어 다리를 붙잡고 그대로 밀고 가서 바닥에 메침 (상대가 튀어 오름)
   2:{name:'테이크다운',len:50,tip:'sh',
      kf:[K(0),K(4,{lean:60,head:20,fa1:70,fa2:40,ba1:60,ba2:30,fl1:70,fl2:-40,bl1:-60,bl2:-80}),K(14,{lean:60,head:20,fa1:70,fa2:40,ba1:60,ba2:30,fl1:70,fl2:-40,bl1:-60,bl2:-80}),K(24,{lean:55,head:15,fa1:120,fa2:100,ba1:110,ba2:100,fl1:60,fl2:-30,bl1:-60,bl2:-70}),K(28,{lean:70,head:20,fa1:20,fa2:10,ba1:10,ba2:0,fl1:80,fl2:-60,bl1:-50,bl2:-90}),K(36,{lean:70,head:20,fa1:20,fa2:10,ba1:10,ba2:0,fl1:80,fl2:-60,bl1:-50,bl2:-90}),K(50)],
      whiff:{at:16,lag:20},
      hits:[HB(5,15,2,-30,38,30,2,0,0,0,{lock:[20,-4]})],
      fx:(F,f,G)=>{
        if(f===4&&F.gr)F.vx=10*F.face;
        const T=G.fighters.find(o=>o.lock&&o.lock.by===F.id);
        if(!T){if(f>4&&f<15)F.vx*=0.95;return}
        if(f<27){F.vx=2.5*F.face;T.lock.dy=-4-Math.max(0,f-18)*3}
        if(f===27){T.lock=null;T.x=F.x+F.face*20;T.y=F.y;F.vx=0;
          applyHit(G,F,T,{dmg:12,kb:6,kbg:9,ang:78},F.face,T.x,F.y-6);
          G.events.push({e:'shake',p:7});G.events.push({e:'land',x:T.x,y:F.y,p:3})}
      }},
   // 자이언트 스윙: 상대를 붙잡아 빙글빙글 두 바퀴 돌린 뒤 앞으로 멀리 던져버림
   3:{name:'자이언트 스윙',len:52,tip:'fh',
      kf:[K(0),K(4,{lean:15,fa1:95,fa2:110,ba1:85,ba2:100,fl1:35,fl2:-10,bl1:-25,bl2:-30}),K(9,{lean:15,fa1:95,fa2:110,ba1:85,ba2:100,fl1:35,fl2:-10,bl1:-25,bl2:-30}),K(12,{lean:-25,fa1:100,fa2:100,ba1:95,ba2:95,fl1:30,fl2:-10,bl1:-30,bl2:-20}),K(32,{lean:-25,fa1:100,fa2:100,ba1:95,ba2:95,fl1:30,fl2:-10,bl1:-30,bl2:-20}),K(36,{lean:20,fa1:110,fa2:100,ba1:-40,ba2:-20,fl1:50,fl2:-20,bl1:-40,bl2:-50}),K(52)],
      whiff:{at:9,lag:20},
      hits:[HB(5,8,4,-44,34,38,2,0,0,0,{lock:[20,-14]})],
      fx:(F,f,G)=>{
        if(f===3&&F.gr)F.vx=3*F.face;
        const T=G.fighters.find(o=>o.lock&&o.lock.by===F.id);if(!T)return;
        if(f>=10&&f<34){const a=(f-10)/24*Math.PI*4;T.lock.dx=Math.cos(a)*24;T.lock.dy=-18-Math.sin(a)*4;if(f%6===0)G.events.push({e:'djump',x:F.x,y:F.y})}
        if(f===34){T.lock=null;T.x=F.x+F.face*22;applyHit(G,F,T,{dmg:13,kb:9,kbg:13,ang:24},F.face,T.x,T.y-20);
          G.events.push({e:'txt',x:F.x,y:F.y-62,s:'날아가라!',c:'#e8a020'})}
      }},
   // 스카이 슬램: 두 팔을 번쩍 들고 수직으로 솟구쳐 머리 위 상대를 붙잡은 뒤, 같이 떨어지며 바닥에 내리꽂음
   // (복귀기, 착지 전 1번. 바닥이 없으면 잠시 뒤 아래로 던져버림)
   4:{name:'스카이 슬램',len:56,tip:'fh',up:1,
      kf:[K(0),K(3,{lean:25,fl1:60,fl2:-50,bl1:-30,bl2:-60,fa1:40,fa2:20,ba1:30,ba2:10}),K(6,{lean:-6,head:-15,fa1:170,fa2:178,ba1:160,ba2:175,fl1:20,fl2:-10,bl1:-10,bl2:-20}),K(16,{lean:-6,head:-15,fa1:170,fa2:178,ba1:160,ba2:175,fl1:20,fl2:-10,bl1:-10,bl2:-20}),K(22,{lean:30,head:10,fa1:120,fa2:100,ba1:110,ba2:90,fl1:40,fl2:-40,bl1:-30,bl2:-50}),K(40,{lean:30,head:10,fa1:120,fa2:100,ba1:110,ba2:90,fl1:40,fl2:-40,bl1:-30,bl2:-50}),K(44,{lean:55,head:20,fa1:60,fa2:20,ba1:50,ba2:10,fl1:80,fl2:-60,bl1:-40,bl2:-90}),K(50,{lean:55,head:20,fa1:60,fa2:20,ba1:50,ba2:10,fl1:80,fl2:-60,bl1:-40,bl2:-90}),K(56)],
      hits:[HB(4,16,-12,-84,44,54,3,0,0,0,{lock:[6,-58]})],
      fx:(F,f,G)=>{
        if(f===1)F.gf=0;
        if(f===4){F.vy=-10.5;F.vx=1.2*F.face;F.gr=false}
        if(f>4&&f<16)F.vx*=0.9;
        const T=G.fighters.find(o=>o.lock&&o.lock.by===F.id);if(!T)return;
        if(!F.gf){F.gf=f;F.gk=0;F.vy=Math.min(F.vy,-2);G.events.push({e:'txt',x:F.x,y:F.y-70,s:'잡았다!',c:'#e8a020'})}
        const k=F.gk++; // 프레임 번호(mf)는 자세 때문에 묶어두므로 잡은 뒤 시간은 따로 셈
        if(k<8){T.lock.dx=6+k*1.2;T.lock.dy=-58+k*3;F.vy=Math.min(F.vy,0.5);F.mf=Math.min(F.mf,20)}
        else{F.vy=Math.max(F.vy,9);F.vx=1.5*F.face;T.lock.dx=18;T.lock.dy=-20;F.mf=Math.min(F.mf,40);
          if(F.gr||k>=34){T.lock=null;T.x=F.x+F.face*18;T.y=F.y-(F.gr?0:20);F.mf=44;F.vx=0;
            applyHit(G,F,T,F.gr?{dmg:13,kb:7.5,kbg:11,ang:80}:{dmg:11,kb:8,kbg:12,ang:-80},F.face,T.x,T.y-8);
            G.events.push({e:'shake',p:F.gr?10:6});if(F.gr){G.events.push({e:'wave',x:T.x,y:F.y,r:70,c:'#ffd070'});G.events.push({e:'land',x:T.x,y:F.y,p:3})}
            G.events.push({e:'txt',x:F.x,y:F.y-60,s:'슬램!',c:'#e8a020'})}}
      }},
   // 타이틀 매치: 달려들어 붙잡으면 뒤로 한 번, 앞으로 한 번 메친 뒤 높이 뛰어올라 챔피언 파워밤으로 마무리
   sp:{name:'타이틀 매치',len:110,tip:'fh',inv:[16,96],
      kf:[K(0),K(4,{lean:40,head:10,fa1:90,fa2:100,ba1:80,ba2:95,fl1:60,fl2:-30,bl1:-50,bl2:-70}),K(14,{lean:40,head:10,fa1:90,fa2:100,ba1:80,ba2:95,fl1:60,fl2:-30,bl1:-50,bl2:-70}),K(20,{lean:-10,fa1:165,fa2:175,ba1:160,ba2:175,fl1:30,fl2:-10,bl1:-30,bl2:-20}),K(30,{lean:-50,head:-20,fa1:220,fa2:220,ba1:215,ba2:220,fl1:40,fl2:-30,bl1:-10,bl2:-40}),K(36,{lean:-10,fa1:165,fa2:175,ba1:160,ba2:175,fl1:30,fl2:-10,bl1:-30,bl2:-20}),K(44,{lean:40,fa1:80,fa2:40,ba1:70,ba2:30,fl1:60,fl2:-40,bl1:-40,bl2:-60}),K(50,{lean:-5,fa1:170,fa2:178,ba1:165,ba2:178,fl1:40,fl2:-50,bl1:-20,bl2:-60}),K(94,{lean:-5,fa1:170,fa2:178,ba1:165,ba2:178,fl1:40,fl2:-50,bl1:-20,bl2:-60}),K(98,{lean:50,head:15,fa1:60,fa2:10,ba1:50,ba2:10,fl1:80,fl2:-60,bl1:-40,bl2:-90}),K(110)],
      whiff:{at:16,lag:62},
      hits:[HB(4,14,4,-44,34,38,3,0,0,0,{g:1,lock:[18,-4]})],
      fx:(F,f,G)=>{
        if(f===4)F.vx=8*F.face;
        if(f===1)F.gf=0;
        const T=G.fighters.find(o=>o.lock&&o.lock.by===F.id);
        if(!T){if(f>4&&f<16)F.vx*=0.92;return}
        if(!F.gf){F.gf=f;F.mf=16;f=16}
        F.vx*=0.6;
        const L=T.lock;
        if(f<30){const t=(f-16)/14;L.dx=18*Math.cos(Math.PI*t);L.dy=-4-46*Math.sin(Math.PI*t)}
        if(f===30){applyHit(G,F,T,{dmg:7,kb:0,kbg:0,ang:0,lock:[-18,-2]},F.face,F.x-F.face*18,F.y-6);G.events.push({e:'shake',p:6});G.events.push({e:'land',x:F.x-F.face*18,y:F.y,p:2})}
        if(f>30&&f<44){const t=(f-30)/14;T.lock.dx=-18*Math.cos(Math.PI*t);T.lock.dy=-4-46*Math.sin(Math.PI*t)}
        if(f===44){applyHit(G,F,T,{dmg:7,kb:0,kbg:0,ang:0,lock:[18,-2]},F.face,F.x+F.face*18,F.y-6);G.events.push({e:'shake',p:6});G.events.push({e:'land',x:F.x+F.face*18,y:F.y,p:2})}
        if(f>=46&&f<94){T.lock.dx=4;T.lock.dy=-58}
        if(f===50){F.vy=-12;F.gr=false;G.events.push({e:'txt',x:F.x,y:F.y-70,s:'챔피언!',c:'#e8a020'})}
        if(f>56&&f<94&&!F.gr)F.vy=Math.max(F.vy,4);
        if((f>56&&F.gr)||f===93){T.lock=null;T.x=F.x+F.face*14;T.y=F.y;F.mf=Math.max(F.mf,95);
          applyHit(G,F,T,{dmg:20,kb:10,kbg:14,ang:62},F.face,T.x,F.y-10);
          G.events.push({e:'shake',p:12});G.events.push({e:'wave',x:F.x,y:F.y,r:90,c:'#ffd070'})}
      }}
  }},
 george:{cheer:'치어리오~!',
  name:'죠지',from:'영국',desc:'런던의 우산 신사. 실크해트와 장우산이 트레이드마크. 우아한 펜싱 솜씨로 멀리서 찌르고, 우산을 펴서 하늘을 난다.',
  jump:9.6,jumps:2,hurt:{w:20,h:44},
  bars:{hp:6,atk:7,def:7,spd:8},
  body:{thigh:9,shin:9,torso:15,uarm:8,farm:8,headR:5,limbW:4,legW:4,torsoW:11},
  col:{skin:'#f4d4b8',top:'#1e2438',topAcc:'#ffffff',armU:'#1e2438',armL:'#1e2438',legU:'#5a5a66',legL:'#5a5a66',hand:'#f4f4f4',foot:'#111111',hair:'#8a6a4a',main:'#3a6ad8'},
  moves:{
   // 우산 찌르기: 펜싱 자세로 장우산을 쭉 뻗어 찌름 (빠르고 사거리 김, 넉백 약함)
   1:{name:'우산 찌르기',len:24,tip:'blade',prop:'umbrella',
      kf:[K(0),K(3,{lean:-5,fa1:60,fa2:40,ba1:-110,ba2:-160,fl1:40,fl2:-10,bl1:-30,bl2:-30}),K(5,{lean:22,fa1:94,fa2:90,ba1:-110,ba2:-160,fl1:70,fl2:-10,bl1:-40,bl2:-30}),K(11,{lean:22,fa1:94,fa2:90,ba1:-110,ba2:-160,fl1:70,fl2:-10,bl1:-40,bl2:-30}),K(24)],
      hits:[HB(4,8,8,-38,64,12,6,3.5,5,35)],fx:(F,f)=>{if(f===3&&F.gr)F.vx=2.5*F.face}},
   // 우산 갈고리: 우산 손잡이로 상대 발목을 걸어 앞으로 끌어당긴 뒤 살짝 띄움 (놓치면 짧은 빈틈)
   2:{name:'우산 갈고리',len:40,tip:'blade',prop:'umbrella',
      kf:[K(0),K(4,{lean:15,fa1:60,fa2:70,ba1:-30,ba2:-10}),K(6,{lean:28,fa1:100,fa2:110,ba1:-40,ba2:-20,fl1:55,fl2:-20,bl1:-40,bl2:-40}),K(10,{lean:28,fa1:100,fa2:110,ba1:-40,ba2:-20,fl1:55,fl2:-20,bl1:-40,bl2:-40}),K(20,{lean:-15,fa1:30,fa2:60,ba1:-30,ba2:-20,fl1:30,fl2:-10,bl1:-30,bl2:-20}),K(24,{lean:10,fa1:130,fa2:160,ba1:-20,ba2:-10}),K(40)],
      whiff:{at:10,lag:14},
      hits:[HB(5,9,10,-28,64,24,2,0,0,0,{lock:[54,-2]})],
      fx:(F,f,G)=>{
        const T=G.fighters.find(o=>o.lock&&o.lock.by===F.id);if(!T)return;
        if(f>=10&&f<20)T.lock.dx=Math.max(18,54-(f-9)*3.6);
        if(f===22){T.lock=null;applyHit(G,F,T,{dmg:7,kb:5,kbg:7,ang:85},F.face,T.x,T.y-10);G.events.push({e:'txt',x:F.x,y:F.y-58,s:'이리 오시게!',c:'#3a6ad8'})}
      }},
   // 실크해트 부메랑: 쓰고 있던 실크해트를 휙 던지면 빙글빙글 날아갔다가 죠지에게 되돌아옴 (가고 올 때 둘 다 맞음)
   3:{name:'실크해트 부메랑',len:34,tip:'fh',
      kf:[K(0),K(5,{lean:-10,head:-5,fa1:150,fa2:200,ba1:-30,ba2:-10,fl1:30,fl2:-10,bl1:-25,bl2:-25}),K(9,{lean:20,fa1:96,fa2:80,ba1:-40,ba2:-20,fl1:50,fl2:-15,bl1:-35,bl2:-35}),K(16,{lean:20,fa1:96,fa2:80,ba1:-40,ba2:-20,fl1:50,fl2:-15,bl1:-35,bl2:-35}),K(34)],
      hits:[],fx:(F,f,G)=>{if(f===9){spawnProj(G,F,{k:'hat',dx:14,dy:-40,vx:7,vy:0,gr:0,life:90,r:9,dmg:6,kb:4,kbg:6,ang:40,re:18,boom:1});G.projs[G.projs.length-1].fin=1}}},
   // 우산 활강: 우산을 활짝 펴서 위로 솟구치며 우산으로 올려치고, 그 뒤엔 천천히 내려옴 (복귀기, 착지 전 1번)
   4:{name:'우산 활강',len:56,tip:'fh',prop:'umbrellaUp',up:1,
      kf:[K(0),K(3,{lean:10,fa1:120,fa2:150,ba1:-20,ba2:-10,fl1:40,fl2:-30,bl1:-20,bl2:-40}),K(6,{lean:-4,head:-10,fa1:172,fa2:178,ba1:-30,ba2:-20,fl1:30,fl2:-30,bl1:-10,bl2:-30}),K(56,{lean:-4,head:-10,fa1:172,fa2:178,ba1:-30,ba2:-20,fl1:30,fl2:-30,bl1:-10,bl2:-30})],
      hits:[HB(4,14,-22,-86,44,30,9,6.5,9,88)],
      fx:(F,f)=>{if(f===4){F.vy=-9.5;F.vx=1*F.face;F.gr=false}if(f>16&&!F.gr)F.vy=Math.min(F.vy,1.4);if(F.gr&&f>16)F.mf=Math.max(F.mf,52)}},
   // 신사의 품격: 첫 찌르기가 맞으면 쉴 새 없이 우산으로 연속 찌르기, 마지막에 우산을 활짝 펴서 바람으로 날려버림
   sp:{name:'신사의 품격',len:100,tip:'blade',prop:'umbrella',inv:[0,12],rain:1,
      kf:[K(0),K(3,{lean:-5,fa1:60,fa2:40,ba1:-110,ba2:-160,fl1:40,fl2:-10,bl1:-30,bl2:-30}),K(5,{lean:22,fa1:94,fa2:90,ba1:-110,ba2:-160,fl1:70,fl2:-10,bl1:-40,bl2:-30}),K(12,{lean:22,fa1:94,fa2:90,ba1:-110,ba2:-160,fl1:70,fl2:-10,bl1:-40,bl2:-30}),K(16,{lean:5,fa1:60,fa2:30,ba1:-110,ba2:-160,fl1:55,fl2:-15,bl1:-35,bl2:-35}),K(18,{lean:22,fa1:94,fa2:90,ba1:-110,ba2:-160,fl1:70,fl2:-10,bl1:-40,bl2:-30}),K(21,{lean:5,fa1:60,fa2:30,ba1:-110,ba2:-160,fl1:55,fl2:-15,bl1:-35,bl2:-35}),K(23,{lean:22,fa1:94,fa2:90,ba1:-110,ba2:-160,fl1:70,fl2:-10,bl1:-40,bl2:-30}),K(26,{lean:5,fa1:60,fa2:30,ba1:-110,ba2:-160,fl1:55,fl2:-15,bl1:-35,bl2:-35}),K(28,{lean:22,fa1:94,fa2:90,ba1:-110,ba2:-160,fl1:70,fl2:-10,bl1:-40,bl2:-30}),K(31,{lean:5,fa1:60,fa2:30,ba1:-110,ba2:-160,fl1:55,fl2:-15,bl1:-35,bl2:-35}),K(33,{lean:22,fa1:94,fa2:90,ba1:-110,ba2:-160,fl1:70,fl2:-10,bl1:-40,bl2:-30}),K(36,{lean:5,fa1:60,fa2:30,ba1:-110,ba2:-160,fl1:55,fl2:-15,bl1:-35,bl2:-35}),K(38,{lean:22,fa1:94,fa2:90,ba1:-110,ba2:-160,fl1:70,fl2:-10,bl1:-40,bl2:-30}),K(41,{lean:5,fa1:60,fa2:30,ba1:-110,ba2:-160,fl1:55,fl2:-15,bl1:-35,bl2:-35}),K(43,{lean:22,fa1:94,fa2:90,ba1:-110,ba2:-160,fl1:70,fl2:-10,bl1:-40,bl2:-30}),K(46,{lean:5,fa1:60,fa2:30,ba1:-110,ba2:-160,fl1:55,fl2:-15,bl1:-35,bl2:-35}),K(48,{lean:22,fa1:94,fa2:90,ba1:-110,ba2:-160,fl1:70,fl2:-10,bl1:-40,bl2:-30}),K(51,{lean:5,fa1:60,fa2:30,ba1:-110,ba2:-160,fl1:55,fl2:-15,bl1:-35,bl2:-35}),K(53,{lean:22,fa1:94,fa2:90,ba1:-110,ba2:-160,fl1:70,fl2:-10,bl1:-40,bl2:-30}),K(56,{lean:5,fa1:60,fa2:30,ba1:-110,ba2:-160,fl1:55,fl2:-15,bl1:-35,bl2:-35}),K(58,{lean:22,fa1:94,fa2:90,ba1:-110,ba2:-160,fl1:70,fl2:-10,bl1:-40,bl2:-30}),K(62,{lean:-10,fa1:60,fa2:30,ba1:-60,ba2:-90,fl1:30,bl1:-30}),K(66,{lean:30,fa1:96,fa2:92,ba1:-110,ba2:-160,fl1:80,fl2:-5,bl1:-50,bl2:-20}),K(78,{lean:30,fa1:96,fa2:92,ba1:-110,ba2:-160,fl1:80,fl2:-5,bl1:-50,bl2:-20}),K(100)],
      whiff:{at:14,lag:60},
      hits:[HB(4,12,8,-40,58,20,3,0,0,0,{g:1,lock:[30,-4]})],
      fx:(F,f,G)=>{
        if(f===3&&F.gr)F.vx=3*F.face;
        const T=G.fighters.find(o=>o.lock&&o.lock.by===F.id);if(!T)return;
        if(f>=18&&f<=54&&(f-18)%6===0)applyHit(G,F,T,{dmg:3,kb:0,kbg:0,ang:0,lock:[30,-4]},F.face,T.x,T.y-24);
        if(f===40)G.events.push({e:'txt',x:F.x,y:F.y-62,s:'실례하겠소!',c:'#3a6ad8'});
        if(f===66){T.lock=null;applyHit(G,F,T,{dmg:16,kb:9.5,kbg:13,ang:38},F.face,T.x,T.y-24);
          G.events.push({e:'shake',p:10});G.events.push({e:'wave',x:F.x+F.face*30,y:F.y,r:80,c:'#a8c8ff'})}
      }}
  }},
 cleo:{cheer:'파라오의 축복을!',
  name:'클레오파트라',from:'이집트',desc:'나일강의 여왕. 코브라와 황금 스카라브를 부리고 사막의 모래로 피라미드를 세운다. 빠르고 영리하지만 몸이 약하다.',
  jump:10,jumps:2,hurt:{w:18,h:42},
  bars:{hp:5,atk:8,def:6,spd:9},
  body:{thigh:9,shin:9,torso:14,uarm:8,farm:7,headR:5,limbW:4,legW:5,torsoW:11},
  col:{skin:'#c8905a',top:'#f4f0e4',topAcc:'#e8b830',armU:'#c8905a',armL:'#c8905a',legU:'#f4f0e4',legL:'#c8905a',hand:'#c8905a',foot:'#e8b830',hair:'#111111',main:'#e8b830'},
  moves:{
   // 코브라 채찍: 팔에 감긴 코브라가 앞으로 쭉 튀어나가 물어뜯음 (빠르고 사거리 김)
   1:{name:'코브라 채찍',len:26,tip:'fh',prop:'cobra',
      kf:[K(0),K(3,{lean:-5,fa1:40,fa2:80,ba1:-20,ba2:30}),K(6,{lean:15,fa1:92,fa2:90,ba1:-40,ba2:-20,fl1:45,fl2:-10,bl1:-30,bl2:-30}),K(13,{lean:15,fa1:92,fa2:90,ba1:-40,ba2:-20,fl1:45,fl2:-10,bl1:-30,bl2:-30}),K(26)],
      hits:[HB(6,9,10,-36,58,14,6,3.5,5,30)]},
   // 스카라브 소환: 황금 쇠똥구리를 바닥에 풀어 앞으로 기어가게 함. 맞으면 살짝 뜸 (한 명 맞히면 사라짐)
   2:{name:'스카라브 소환',len:34,
      kf:[K(0),K(6,{lean:45,head:10,fa1:120,fa2:160,ba1:30,ba2:60,fl1:80,fl2:-80,bl1:-20,bl2:-90}),K(10,{lean:50,head:10,fa1:30,fa2:20,ba1:30,ba2:60,fl1:80,fl2:-80,bl1:-20,bl2:-90}),K(18,{lean:50,head:10,fa1:30,fa2:20,ba1:30,ba2:60,fl1:80,fl2:-80,bl1:-20,bl2:-90}),K(34)],
      hits:[],fx:(F,f,G)=>{if(f===10)spawnProj(G,F,{k:'scarab',dx:16,dy:-8,vx:3.6,vy:0,gr:0.5,life:90,r:8,dmg:7,kb:4,kbg:7,ang:72,roll:1})}},
   // 피라미드 솟기: 손을 들어 올리면 앞쪽 땅에서 피라미드가 솟아올라 상대를 위로 띄움
   3:{name:'피라미드 솟기',len:42,prop:'pyramid',
      kf:[K(0),K(6,{lean:-5,fa1:60,fa2:120,ba1:50,ba2:110,fl1:30,bl1:-30}),K(10,{lean:-12,head:-8,fa1:130,fa2:160,ba1:120,ba2:150,fl1:30,bl1:-30}),K(24,{lean:-12,head:-8,fa1:130,fa2:160,ba1:120,ba2:150,fl1:30,bl1:-30}),K(42)],
      hits:[HB(10,16,34,-40,44,40,10,6,9,84)],fx:(F,f,G)=>{if(f===10)G.events.push({e:'land',x:F.x+F.face*56,y:F.y,p:3})}},
   // 이시스의 날개: 황금 날개를 펼쳐 두 번 크게 날갯짓하며 솟구침. 날갯짓마다 머리 위를 넓게 후려침 (복귀기, 착지 전 1번)
   4:{name:'이시스의 날개',len:48,tip:'head',up:1,prop:'wings',
      kf:[K(0),K(3,{lean:15,fl1:50,fl2:-40,bl1:-20,bl2:-50,fa1:30,fa2:10,ba1:20,ba2:10}),K(6,{lean:-4,head:-12,fa1:150,fa2:170,ba1:140,ba2:160,fl1:10,fl2:-10,bl1:-15,bl2:-20}),K(10,{lean:4,head:-6,fa1:70,fa2:60,ba1:60,ba2:50,fl1:25,fl2:-20,bl1:-15,bl2:-30}),K(14,{lean:-4,head:-12,fa1:150,fa2:170,ba1:140,ba2:160,fl1:10,fl2:-10,bl1:-15,bl2:-20}),K(18,{lean:4,head:-12,fa1:170,fa2:178,ba1:165,ba2:178,fl1:25,fl2:-20,bl1:-15,bl2:-30}),K(24,{lean:4,head:-12,fa1:170,fa2:178,ba1:165,ba2:178,fl1:25,fl2:-20,bl1:-15,bl2:-30}),K(48,{fl1:30,fl2:-20})],
      hits:[HB(5,9,-30,-66,60,26,5,4,4,88),HB(15,20,-34,-80,68,32,8,6.5,9,86,{g:1})],
      fx:(F,f)=>{if(f===4){F.vy=-7;F.vx=1.2*F.face;F.gr=false}if(f===15){F.vy=-7.5;F.gr=false}}},
   // 미라의 저주: 붕대를 멀리 쏘아 상대를 휘감아 끌어오고, 미라로 만든 뒤 모래 폭풍으로 날려버림
   sp:{name:'미라의 저주',len:104,tip:'fh',prop:'bandage',inv:[0,14],sand:1,
      kf:[K(0),K(3,{lean:-8,fa1:40,fa2:80,ba1:-20,ba2:30}),K(6,{lean:15,fa1:92,fa2:90,ba1:-40,ba2:-20,fl1:45,fl2:-10,bl1:-30,bl2:-30}),K(16,{lean:15,fa1:92,fa2:90,ba1:-40,ba2:-20,fl1:45,fl2:-10,bl1:-30,bl2:-30}),K(30,{lean:-20,fa1:40,fa2:70,ba1:-40,ba2:-20,fl1:30,fl2:-10,bl1:-30,bl2:-20}),K(36,{lean:-5,head:-10,fa1:150,fa2:200,ba1:150,ba2:200}),K(72,{lean:-5,head:-10,fa1:170,fa2:200,ba1:170,ba2:200}),K(78,{lean:25,fa1:96,fa2:92,ba1:90,ba2:88,fl1:60,fl2:-20,bl1:-40,bl2:-40}),K(88,{lean:25,fa1:96,fa2:92,ba1:90,ba2:88,fl1:60,fl2:-20,bl1:-40,bl2:-40}),K(104)],
      whiff:{at:16,lag:60},
      hits:[HB(4,14,10,-40,100,22,2,0,0,0,{g:1,lock:[100,-4]})],
      fx:(F,f,G)=>{
        const T=G.fighters.find(o=>o.lock&&o.lock.by===F.id);if(!T)return;
        if(f>=16&&f<30){T.lock.dx=Math.max(24,T.lock.dx-6)}
        if(f===32)G.events.push({e:'txt',x:F.x,y:F.y-62,s:'미라가 되어라!',c:'#e8b830'});
        if(f>=36&&f<=72&&(f-36)%8===0)applyHit(G,F,T,{dmg:3,kb:0,kbg:0,ang:0,lock:[24,-4]},F.face,T.x,T.y-24);
        if(f===78){T.lock=null;applyHit(G,F,T,{dmg:16,kb:9.5,kbg:13,ang:52},F.face,T.x,T.y-24);
          G.events.push({e:'shake',p:10});G.events.push({e:'wave',x:F.x+F.face*24,y:F.y,r:90,c:'#f0d080'})}
      }}
  }}
,
khalid:{cheer:'마샬라~!',
  name:'칼리드',from:'사우디아라비아',desc:'사막의 석유 재벌. 직접 싸우기보다 돈과 부하(?)를 부른다. 송골매, 슈퍼카, 헬기까지 동원하는 재력이 무기.',
  jump:9,jumps:2,hurt:{w:24,h:44},
  bars:{hp:8,atk:7,def:8,spd:5},
  body:{thigh:8,shin:9,torso:15,uarm:8,farm:8,headR:6,limbW:5,legW:6,torsoW:13},
  col:{skin:'#c89060',top:'#f8f8f2',topAcc:'#e8c040',armU:'#f8f8f2',armL:'#f8f8f2',legU:'#f8f8f2',legL:'#f0f0ea',hand:'#c89060',foot:'#6a4a2a',hair:'#1a1a1a',main:'#e8c040'},
  moves:{
   // 돈다발 싸대기: 두툼한 돈다발로 상대 뺨을 후려침. 지폐가 흩날림 (빠름)
   1:{name:'돈다발 싸대기',len:22,tip:'fh',prop:'cash',cash:1,
      kf:[K(0),K(3,{lean:-8,fa1:-40,fa2:20,ba1:20,ba2:60}),K(5,{lean:12,fa1:100,fa2:125,ba1:-10,ba2:20,fl1:30,fl2:-8,bl1:-25,bl2:-14}),K(10,{lean:12,fa1:100,fa2:125,ba1:-10,ba2:20,fl1:30,fl2:-8,bl1:-25,bl2:-14}),K(22)],
      hits:[HB(4,7,4,-46,54,24,6,3.5,5,40)],fx:(F,f)=>{if(f===3&&F.gr)F.vx=2.5*F.face}},
   // 송골매 부르기: 팔을 들면 하늘에서 송골매가 내리꽂히듯 앞쪽으로 날아와 낮게 스치고 다시 솟아오름 (뚫고 지나감)
   2:{name:'송골매 부르기',len:36,
      kf:[K(0),K(4,{lean:-5,head:-15,fa1:150,fa2:170,ba1:20,ba2:60}),K(20,{lean:-5,head:-15,fa1:150,fa2:170,ba1:20,ba2:60}),K(26,{lean:10,fa1:100,fa2:95,ba1:10,ba2:40}),K(36)],
      hits:[],fx:(F,f,G)=>{if(f===8)spawnProj(G,F,{k:'falcon',dx:-6,dy:-100,vx:5.5,vy:5,gr:-0.2,life:52,r:10,dmg:8,kb:5,kbg:8,ang:55})}},
   // 슈퍼카 호출: 휴대폰으로 전화하면 황금 슈퍼카가 뒤에서 달려와 앞으로 쭉 지나가며 들이받음 (느리지만 멀리까지)
   3:{name:'슈퍼카 호출',len:46,prop:'phone',
      kf:[K(0),K(3,{head:5,fa1:20,fa2:175,ba1:20,ba2:60}),K(16,{head:5,fa1:20,fa2:175,ba1:20,ba2:60}),K(20,{lean:-10,fa1:110,fa2:110,ba1:20,ba2:60}),K(34,{lean:-10,fa1:110,fa2:110,ba1:20,ba2:60}),K(46)],
      hits:[],fx:(F,f,G)=>{if(f===16)spawnProj(G,F,{k:'car',dx:-60,dy:-12,vx:10,vy:0,gr:0,life:44,r:13,dmg:12,kb:7.5,kbg:10,ang:35})}},
   // 헬기 탈출: 머리 위에 개인 헬기가 나타나 줄사다리를 잡고 위로 끌려 올라감. 회전 날개가 위쪽을 여러 번 때림 (복귀기, 착지 전 1번)
   4:{name:'헬기 탈출',len:50,prop:'heli',up:1,
      kf:[K(0),K(4,{lean:-4,head:-10,fa1:172,fa2:178,ba1:165,ba2:178,fl1:30,fl2:-30,bl1:-10,bl2:-30}),K(34,{lean:-4,head:-10,fa1:172,fa2:178,ba1:165,ba2:178,fl1:30,fl2:-30,bl1:-10,bl2:-30}),K(50)],
      hits:[HB(6,26,-28,-98,56,20,2,2,2,85,{re:5}),HB(27,31,-28,-102,56,26,6,6,9,80,{g:1})],
      fx:(F,f)=>{if(f>=6&&f<=26){F.vy=-4.8;F.gr=false;F.vx*=0.9}}},
   // 오일 머니 레인: 하늘에서 금화를 비처럼 쏟아붓고, 마지막에 거대한 금괴를 떨어뜨림 (앞쪽 넓은 범위, 여러 명 맞음)
   sp:{name:'오일 머니 레인',len:84,inv:[0,20],cash:1,
      kf:[K(0),K(6,{lean:-10,head:-15,fa1:165,fa2:200,ba1:150,ba2:200}),K(12,{lean:-6,head:-15,fa1:140,fa2:150,ba1:170,ba2:210}),K(18,{lean:-10,head:-15,fa1:165,fa2:200,ba1:150,ba2:200}),K(24,{lean:-6,head:-15,fa1:140,fa2:150,ba1:170,ba2:210}),K(30,{lean:-10,head:-15,fa1:165,fa2:200,ba1:150,ba2:200}),K(56,{lean:-10,head:-15,fa1:165,fa2:200,ba1:150,ba2:200}),K(60,{lean:12,fa1:100,fa2:95,ba1:20,ba2:60}),K(72,{lean:12,fa1:100,fa2:95,ba1:20,ba2:60}),K(84)],
      hits:[],fx:(F,f,G)=>{
        const D=[40,130,80,170,20,110,150,60,190,95,30,140];
        if(f>=10&&f<54&&(f-10)%4===0){const i=(f-10)/4;spawnProj(G,F,{k:'coin',dx:D[i],dy:-170-(i%3)*20,vx:0,vy:3,gr:0.22,life:70,r:6,dmg:3,kb:3,kbg:3,ang:75})}
        if(f===12)G.events.push({e:'txt',x:F.x,y:F.y-64,s:'돈 받아라!',c:'#e8c040'});
        if(f===58)spawnProj(G,F,{k:'goldbar',dx:100,dy:-210,vx:0,vy:4,gr:0.35,life:70,r:15,dmg:15,kb:9,kbg:12,ang:62});
      }}
  }},
 somchai:{cheer:'촉디~!',
  name:'솜차이',from:'태국',desc:'방콕의 무에타이 챔피언. 주먹, 팔꿈치, 무릎, 정강이까지 여덟 개의 무기를 쓴다. 경기 전 의식 춤으로 힘을 끌어올린다.',
  jump:9.8,jumps:2,hurt:{w:20,h:52}, // 가장 키가 큰 캐릭터
  bars:{hp:6,atk:9,def:5,spd:8},
  body:{thigh:11,shin:11,torso:17,uarm:10,farm:9,headR:5,limbW:5,legW:5,torsoW:13,pants:0.22},
  col:{waist:'#e8c040',skin:'#c8885a',top:'#c8885a',topAcc:'#d82020',armU:'#c8885a',armL:'#c8885a',legU:'#1e3ca8',legL:'#c8885a',hand:'#d82020',foot:'#c8885a',hair:'#111111',main:'#ff5a3c'},
  moves:{
   // 팔꿈치 베기: 팔을 접어 팔꿈치 끝으로 짧고 날카롭게 가로 베기 (아주 빠르고 짧음)
   1:{name:'팔꿈치 베기',len:18,tip:'fe',
      kf:[K(0),K(2,{lean:-5,fa1:60,fa2:170,ba1:30,ba2:155}),K(4,{lean:25,fa1:105,fa2:-110,ba1:40,ba2:160,fl1:36,fl2:-8,bl1:-30,bl2:-14}),K(9,{lean:25,fa1:105,fa2:-110,ba1:40,ba2:160,fl1:36,fl2:-8,bl1:-30,bl2:-14}),K(18)],
      hits:[HB(3,6,2,-58,36,22,6,3,4.5,40)],fx:(F,f)=>{if(f===2&&F.gr)F.vx=2*F.face}},
   // 람무아이: 경기 전 의식 춤을 추며 기를 모음. 끝까지 추면 다음 공격 2번이 데미지 2배 (빈틈 큼)
   2:{name:'람무아이',len:48,
      kf:[K(0),K(6,{lean:-5,fa1:120,fa2:100,ba1:-100,ba2:-80,fl1:90,fl2:0,bl1:-10,bl2:-10}),K(14,{lean:-5,fa1:120,fa2:100,ba1:-100,ba2:-80,fl1:90,fl2:0,bl1:-10,bl2:-10}),K(20,{lean:15,head:10,fa1:150,fa2:210,ba1:150,ba2:210,fl1:16,bl1:-16}),K(28,{lean:15,head:10,fa1:150,fa2:210,ba1:150,ba2:210,fl1:16,bl1:-16}),K(32,{lean:-10,head:-15,fa1:170,fa2:178,ba1:165,ba2:178,fl1:20,bl1:-20}),K(40,{lean:-10,head:-15,fa1:170,fa2:178,ba1:165,ba2:178,fl1:20,bl1:-20}),K(48)],
      hits:[],fx:(F,f,G)=>{if(f===32){F.buff=2;G.events.push({e:'txt',x:F.x,y:F.y-60,s:'기합!',c:'#ff5a3c'});G.events.push({e:'wave',x:F.x,y:F.y,r:40,c:'#ffd040'})}}},
   // 헥토파스칼 킥: 뒷발로 땅을 박차고 앞으로 비스듬히 날아오르며 옆차기를 길게 뻗은 채 날아감 (거리를 벌리거나 좁힐 때)
   3:{name:'헥토파스칼 킥',len:40,tip:'ff',
      kf:[K(0),K(4,{lean:20,fl1:60,fl2:-50,bl1:-30,bl2:-60,fa1:40,fa2:160,ba1:30,ba2:150}),K(8,{lean:-35,head:10,fl1:100,fl2:100,bl1:20,bl2:-60,fa1:-40,fa2:-20,ba1:60,ba2:150}),K(24,{lean:-35,head:10,fl1:100,fl2:100,bl1:20,bl2:-60,fa1:-40,fa2:-20,ba1:60,ba2:150}),K(30,{lean:5,fl1:40,fl2:-20,bl1:-20,bl2:-40}),K(40)],
      hits:[HB(8,22,6,-44,46,24,10,6.5,9.5,35)],
      fx:(F,f)=>{if(f===7){F.vx=7*F.face;F.vy=Math.min(F.vy,-4);F.gr=false}if(f>7&&f<24)F.vy=Math.min(F.vy,1.5)}},
   // 카오 로이: 무릎을 세우고 앞쪽 대각선 위로 날아오르며 올려친 뒤, 가장 높은 곳에서 팔꿈치로 내려찍음 (공중 상대는 아래로 꽂힘, 착지 전 1번)
   4:{name:'카오 로이',len:46,tip:'fk',up:1,
      kf:[K(0),K(3,{lean:22,fl1:60,fl2:-50,bl1:-30,bl2:-60,fa1:40,fa2:160,ba1:30,ba2:150}),K(6,{lean:-12,fa1:150,fa2:200,ba1:140,ba2:200,fl1:125,fl2:-30,bl1:-10,bl2:-10}),K(12,{lean:-12,fa1:150,fa2:200,ba1:140,ba2:200,fl1:125,fl2:-30,bl1:-10,bl2:-10}),K(16,{lean:30,head:10,fa1:160,fa2:20,ba1:60,ba2:150,fl1:40,fl2:-30,bl1:-20,bl2:-40}),K(22,{lean:30,head:10,fa1:160,fa2:20,ba1:60,ba2:150,fl1:40,fl2:-30,bl1:-20,bl2:-40}),K(46)],
      hits:[HB(4,10,0,-70,34,56,9,6,9,82),HB(16,20,4,-40,40,34,8,6,8,-65,{g:1})],
      fx:(F,f)=>{if(f===4){F.vy=-9.2;F.vx=4.6*F.face;F.gr=false}}},
   // 제트킥: 밀어차기가 맞으면 상대는 그 자리에서 기절. 다리를 크게 접었다가 상대 머리에 강력한 하이킥 한 방
   sp:{name:'제트킥',len:62,tip:'ff',inv:[0,12],
      kf:[K(0),K(4,{lean:-18,fl1:95,fl2:92,bl1:-10,bl2:-10,fa1:60,fa2:150,ba1:40,ba2:140}),K(12,{lean:-18,fl1:95,fl2:92,bl1:-10,bl2:-10,fa1:60,fa2:150,ba1:40,ba2:140}),K(16,{lean:5,fa1:40,fa2:160,ba1:30,ba2:155,fl1:22,fl2:-6,bl1:-22,bl2:-12}),K(20,{lean:22,head:-5,fa1:50,fa2:150,ba1:-20,ba2:30,fl1:-40,fl2:-110,bl1:20,bl2:-10}),K(26,{lean:24,head:-5,fa1:50,fa2:150,ba1:-20,ba2:30,fl1:-50,fl2:-120,bl1:20,bl2:-10}),K(29,{lean:-48,head:12,fl1:160,fl2:158,bl1:-8,bl2:-4,fa1:-80,fa2:-50,ba1:85,ba2:150}),K(48,{lean:-48,head:12,fl1:160,fl2:158,bl1:-8,bl2:-4,fa1:-80,fa2:-50,ba1:85,ba2:150}),K(62)],
      whiff:{at:12,lag:60},
      hits:[HB(4,10,6,-46,56,30,3,0,0,0,{g:1,lock:[28,-4]})],
      fx:(F,f,G)=>{
        if(f===3&&F.gr)F.vx=3*F.face;
        const T=G.fighters.find(o=>o.lock&&o.lock.by===F.id);if(!T)return;
        T.lock.dx=28;T.lock.dy=-4;
        if(f===12)G.events.push({e:'txt',x:T.x,y:T.y-58,s:'기절!',c:'#ffe060'});
        if(f===20)G.events.push({e:'txt',x:F.x,y:F.y-70,s:'하압!',c:'#ff5a3c'});
        if(f===29){T.lock=null;applyHit(G,F,T,{dmg:26,kb:10,kbg:14,ang:45},F.face,T.x,T.y-40);G.hitstop=Math.max(G.hitstop,22);
          G.events.push({e:'shake',p:16});G.events.push({e:'wave',x:T.x,y:T.y-36,r:46,c:'#ffd040'});G.events.push({e:'txt',x:F.x,y:F.y-70,s:'촉디!!',c:'#ff5a3c'})}
      }}
  }},
 carlos:{cheer:'아리바~!',
  name:'카를로스',from:'멕시코',desc:'과달라하라의 마리아치 기타리스트. 큰 솜브레로를 쓰고 기타와 트럼펫, 매운 할라피뇨로 싸운다. 무대 위 축제 분위기를 그대로 싸움터로 가져온다.',
  jump:9.6,jumps:2,hurt:{w:22,h:46},
  bars:{hp:7,atk:7,def:6,spd:8},
  body:{thigh:9,shin:9,torso:15,uarm:8,farm:8,headR:6,limbW:4,legW:5,torsoW:12},
  col:{skin:'#c88a5a',top:'#d83a3a',topAcc:'#2aa85a',armU:'#f4ecd8',armL:'#f4ecd8',legU:'#1a1a22',legL:'#1a1a22',hand:'#c88a5a',foot:'#5a3a1a',hair:'#1a1210',main:'#ff8a1e'},
  moves:{
   // 기타 후려치기: 등에 멘 기타를 휙 돌려 가로로 후려침
   1:{name:'기타 후려치기',len:26,tip:'fh',prop:'guitar',
      kf:[K(0),K(4,{lean:-10,fa1:-60,fa2:-20,ba1:-50,ba2:-10,fl1:20,bl1:-24}),K(7,{lean:18,fa1:95,fa2:95,ba1:85,ba2:90,fl1:36,fl2:-8,bl1:-30,bl2:-14}),K(12,{lean:18,fa1:95,fa2:95,ba1:85,ba2:90,fl1:36,fl2:-8,bl1:-30,bl2:-14}),K(26)],
      hits:[HB(6,9,6,-50,60,30,7,4,5.5,38)],fx:(F,f)=>{if(f===4&&F.gr)F.vx=2*F.face}},
   // 선인장 심기: 앞쪽 땅에 선인장을 꽂아 둠 (닿은 상대를 찌름, 한 번에 1개, 약 3초)
   2:{name:'선인장 심기',len:34,
      kf:[K(0),K(6,{lean:40,head:10,fa1:110,fa2:150,ba1:40,ba2:80,fl1:70,fl2:-70,bl1:-20,bl2:-80}),K(10,{lean:48,head:10,fa1:40,fa2:30,ba1:30,ba2:60,fl1:80,fl2:-80,bl1:-20,bl2:-90}),K(20,{lean:48,head:10,fa1:40,fa2:30,ba1:30,ba2:60,fl1:80,fl2:-80,bl1:-20,bl2:-90}),K(34)],
      hits:[],fx:(F,f,G)=>{if(f===10){for(const P of G.projs)if(P.k==='cactus'&&P.own===F.id)P.life=0;
        spawnProj(G,F,{k:'cactus',dx:44,dy:-14,vx:0,vy:0,gr:0.5,life:190,r:12,dmg:10,kb:6.5,kbg:11,ang:72,roll:1});G.projs[G.projs.length-1].fin=1}}},
   // 할라피뇨 화염: 할라피뇨를 한 입 깨물고 앞으로 불을 내뿜음 (여러 번 맞고 마지막에 밀려남)
   3:{name:'할라피뇨 화염',len:46,prop:'chili',
      kf:[K(0),K(4,{lean:-6,head:-6,fa1:150,fa2:200,ba1:20,ba2:60}),K(10,{lean:-12,head:-14,fa1:150,fa2:200,ba1:20,ba2:60}),K(13,{lean:20,head:12,fa1:40,fa2:90,ba1:-20,ba2:30,fl1:30,fl2:-10,bl1:-30,bl2:-20}),K(36,{lean:20,head:12,fa1:40,fa2:90,ba1:-20,ba2:30,fl1:30,fl2:-10,bl1:-30,bl2:-20}),K(46)],
      hits:[HB(13,33,10,-56,72,26,2.5,1.5,1,25,{re:6}),HB(34,34,10,-58,92,30,6,8.5,12,38,{re:1})]},
   // 트럼펫 부스트: 트럼펫을 아래로 힘껏 불어 그 반동으로 솟구침. 발밑 음파가 아래 상대를 때림 (복귀기, 착지 전 1번)
   4:{name:'트럼펫 부스트',len:48,prop:'trumpet',up:1,
      kf:[K(0),K(3,{lean:10,head:20,fa1:60,fa2:20,ba1:40,ba2:20,fl1:40,fl2:-40,bl1:-20,bl2:-40}),K(6,{lean:-4,head:30,fa1:30,fa2:-10,ba1:20,ba2:-10,fl1:30,fl2:-30,bl1:-10,bl2:-30}),K(26,{lean:-4,head:30,fa1:30,fa2:-10,ba1:20,ba2:-10,fl1:30,fl2:-30,bl1:-10,bl2:-30}),K(48,{fl1:30,fl2:-20})],
      hits:[HB(6,22,-26,-4,52,36,3,3,2,-70,{re:6}),HB(8,24,-22,-60,44,26,3,5,6,88,{re:8})],
      fx:(F,f,G)=>{if(f===6){F.vy=-10;F.vx=0.8*F.face;F.gr=false;G.events.push({e:'wave',x:F.x,y:F.y+6,r:46,c:'#ffd040'})}if(f>6&&f<22&&f%5===0)F.vy=Math.min(F.vy,-6)}},
   // 엘 마리아치 세레나데: 기타를 힘껏 긁으면 커다란 음표가 세 번 앞으로 날아감 (뚫고 나감, 마지막 음표가 세게 날림)
   sp:{name:'엘 마리아치 세레나데',len:70,prop:'guitarPlay',inv:[0,16],
      kf:[K(0),K(6,{lean:-6,head:-10,fa1:60,fa2:120,ba1:40,ba2:150}),K(12,{lean:6,head:5,fa1:90,fa2:60,ba1:40,ba2:150}),K(16,{lean:-6,head:-10,fa1:60,fa2:120,ba1:40,ba2:150}),K(20,{lean:6,head:5,fa1:90,fa2:60,ba1:40,ba2:150}),K(26,{lean:-6,head:-10,fa1:60,fa2:120,ba1:40,ba2:150}),K(32,{lean:10,head:8,fa1:100,fa2:40,ba1:40,ba2:150}),K(52,{lean:10,head:8,fa1:100,fa2:40,ba1:40,ba2:150}),K(70)],
      hits:[],fx:(F,f,G)=>{
        if(f===6)G.events.push({e:'txt',x:F.x,y:F.y-64,s:'♪ 아이 아이 아이~',c:'#ff8a1e'});
        if(f===12||f===20){spawnProj(G,F,{k:'note',dx:20,dy:-36,vx:6.5,vy:0,gr:0,life:80,r:11,dmg:5,kb:3.5,kbg:2,ang:30});G.projs[G.projs.length-1].nofin=1}
        if(f===32){spawnProj(G,F,{k:'note',dx:20,dy:-36,vx:7,vy:0,gr:0,life:80,r:16,dmg:13,kb:9,kbg:12,ang:38});G.projs[G.projs.length-1].big=1;G.events.push({e:'shake',p:6})}
      }}
  }},
 zorp:{cheer:'뷔리리~?',
  name:'조프',from:'안드로메다',desc:'지구 관광을 왔다가 길을 잃은 외계인. 고무처럼 늘어나는 팔, 중력 조작, 순간이동까지 지구 상식이 통하지 않는다. 몸은 가볍고 약하지만 엄청 빠르다.',
  jump:10.4,jumps:2,hurt:{w:18,h:42},
  bars:{hp:4,atk:9,def:5,spd:10},
  body:{thigh:8,shin:8,torso:13,uarm:9,farm:9,headR:8,limbW:3,legW:4,torsoW:10},
  col:{skin:'#7ad85a',top:'#b8c4d8',topAcc:'#7ae0ff',armU:'#b8c4d8',armL:'#7ad85a',legU:'#b8c4d8',legL:'#b8c4d8',hand:'#7ad85a',foot:'#5a6478',hair:'#111111',main:'#7ae0ff'},
  moves:{
   // 고무팔 찌르기: 팔이 고무처럼 쭉 늘어나 멀리 있는 상대를 찌름 (사거리 아주 김, 끝에 닿아야 셈)
   1:{name:'고무팔 찌르기',len:28,tip:'fh',prop:'stretch',
      kf:[K(0),K(3,{lean:-6,fa1:40,fa2:80,ba1:-20,ba2:30}),K(6,{lean:12,fa1:92,fa2:90,ba1:-40,ba2:-20,fl1:40,fl2:-10,bl1:-30,bl2:-30}),K(13,{lean:12,fa1:92,fa2:90,ba1:-40,ba2:-20,fl1:40,fl2:-10,bl1:-30,bl2:-30}),K(28)],
      hits:[HB(6,11,40,-44,48,14,7,4,5,30)]},
   // 중력장: 주변에 중력장을 펼쳐 가까운 상대를 끌어당긴 뒤, 한가운데서 위로 튕겨냄
   2:{name:'중력장',len:46,
      kf:[K(0),K(6,{lean:0,head:-10,fa1:120,fa2:150,ba1:120,ba2:150,fl1:30,fl2:-20,bl1:-30,bl2:-20}),K(28,{lean:0,head:-10,fa1:120,fa2:150,ba1:120,ba2:150,fl1:30,fl2:-20,bl1:-30,bl2:-20}),K(32,{lean:-10,head:-16,fa1:170,fa2:180,ba1:165,ba2:180,fl1:20,bl1:-20}),K(46)],
      hits:[HB(30,34,-48,-64,96,70,9,7,9,86)],
      fx:(F,f,G)=>{if(f===8)G.events.push({e:'gfield',x:F.x,y:F.y-24,t:24});
        if(f>=8&&f<30)for(const T of S2.foes(G,F)){if(T.inv>0)continue;const dx=F.x-T.x,dy=(F.y-24)-(T.y-24);if(dx*dx+dy*dy<120*120&&Math.abs(dx)>8)T.x+=Math.sign(dx)*Math.min(2.6,Math.abs(dx)*0.12)}}},
   // 순간이동: 그 자리에서 사라졌다가 앞쪽에 나타나며 전기 충격을 터뜨림 (공중에서도 됨)
   3:{name:'순간이동',len:36,
      kf:[K(0),K(4,{lean:-8,head:-10,fa1:150,fa2:200,ba1:150,ba2:200,fl1:20,bl1:-20}),K(9,{lean:-8,head:-10,fa1:150,fa2:200,ba1:150,ba2:200,fl1:20,bl1:-20}),K(12,{lean:20,fa1:100,fa2:90,ba1:-100,ba2:-90,fl1:40,fl2:-20,bl1:-30,bl2:-30}),K(18,{lean:20,fa1:100,fa2:90,ba1:-100,ba2:-90,fl1:40,fl2:-20,bl1:-30,bl2:-30}),K(36)],
      hits:[HB(11,15,-34,-56,68,60,8,6,8,55)],
      fx:(F,f,G)=>{if(f===9){G.events.push({e:'blink',x:F.x,y:F.y-24});F.x+=F.face*120;F.vx=0;F.vy=Math.min(F.vy,0);G.events.push({e:'blink',x:F.x,y:F.y-24,b:1})}}},
   // 반중력 쇼크: 반중력으로 몸을 띄워 솟구치며 몸 주위에 전기를 두름 (여러 번 맞음, 복귀기, 착지 전 1번)
   4:{name:'반중력 쇼크',len:50,prop:'zap',up:1,
      kf:[K(0),K(4,{lean:0,head:-10,fa1:150,fa2:200,ba1:150,ba2:200,fl1:20,fl2:-30,bl1:-20,bl2:-30}),K(26,{lean:0,head:-10,fa1:150,fa2:200,ba1:150,ba2:200,fl1:20,fl2:-30,bl1:-20,bl2:-30}),K(50)],
      hits:[HB(5,22,-28,-70,56,74,2,2,2,85,{re:5}),HB(23,26,-32,-74,64,80,6,6,8.5,82)],
      fx:(F,f)=>{if(f===4){F.vy=-9.8;F.vx=0.8*F.face;F.gr=false}if(f>4&&f<24)F.vy=Math.min(F.vy,-3.4)}},
   // 애브덕션: 앞쪽 하늘에 UFO를 불러 견인 광선을 쏨. 광선 속 상대는 위로 빨려 올라갔다가 멀리 내던져짐 (정해진 위치)
   sp:{name:'애브덕션',len:88,inv:[0,22],
      kf:[K(0),K(6,{lean:-8,head:-14,fa1:160,fa2:190,ba1:40,ba2:120}),K(64,{lean:-8,head:-14,fa1:160,fa2:190,ba1:40,ba2:120}),K(70,{lean:15,fa1:100,fa2:90,ba1:-60,ba2:-40}),K(88)],
      hits:[],fx:(F,f,G)=>{
        if(f===4){F.s2x=[F.x+F.face*100,F.y];G.events.push({e:'ufo',x:F.s2x[0],y:F.y-150,gy:F.y,t:70});G.events.push({e:'txt',x:F.x,y:F.y-64,s:'지구인 샘플 채집!',c:'#7ae0ff'})}
        if(!F.s2x)return;const [ux,gy]=F.s2x;
        if(f>=18&&f<62){F.s2m=F.s2m||[];
         for(const T of S2.foes(G,F))if(!F.s2m.includes(T.id)&&S2.inZone(T,ux-30,gy-150,ux+30,gy+10)){if(T.ctr>0){T.ctr=0;T.inv=Math.max(T.inv,20);shieldStun(G,T,F);continue}if(T.inv>0)continue;F.s2m.push(T.id)}
         for(const id of F.s2m){const T=G.fighters.find(q=>q.id===id);if(!T||T.st==='dead')continue;S2.freeze(T,12);T.x+=(ux-T.x)*0.2;T.y+=((gy-112)-T.y)*0.06;if((f-18)%10===0)applyHit(G,F,T,{dmg:2,kb:0,kbg:0,ang:0,nofin:1},F.face,T.x,T.y-26);S2.freeze(T,12)}}
        if(f===62&&F.s2m){for(const id of F.s2m){const T=G.fighters.find(q=>q.id===id);if(!T||T.st==='dead')continue;T.frz=0;applyHit(G,F,T,{dmg:13,kb:10,kbg:12,ang:55,nofin:1},F.face,T.x,T.y-26);G.events.push({e:'wave',x:T.x,y:T.y-20,r:50,c:'#7ae0ff'})}F.s2m=null}
        if(f===64)F.s2x=null}}
  }}
};
// ===== v2.0 신규: 웨이룽(중국), 라주(인도) =====
// 웨이룽: 경극 무대 출신 쿵후 고수. 긴 곤(봉)과 폭죽, 변검(얼굴 가면 바꾸기)
const WEI_SW={lean:10,fa1:80,fa2:100,ba1:60,ba2:100,fl1:30,fl2:-10,bl1:-30,bl2:-20};
CHARS.wei={cheer:'하오~!',
 name:'웨이룽',from:'중국',desc:'경극 무대에서 곤봉 묘기를 하던 배우 출신 쿵후 고수. 긴 곤을 빙글빙글 돌리고, 장대처럼 짚고 날아오르고, 폭죽까지 던진다. 얼굴의 경극 분장이 순식간에 바뀐다.',
 jump:9.8,jumps:2,hurt:{w:20,h:44},
 bars:{hp:6,atk:8,def:6,spd:8},
 body:{thigh:9,shin:9,torso:14,uarm:8,farm:8,headR:6,limbW:4,legW:5,torsoW:12},
 col:{skin:'#f0c898',top:'#c8202a',topAcc:'#ffd040',armU:'#c8202a',armL:'#c8202a',legU:'#1a1a24',legL:'#1a1a24',hand:'#f0c898',foot:'#101010',hair:'#101010',main:'#e8302a'},
 moves:{
  // 곤 회전 치기: 앞에서 곤을 바람개비처럼 빠르게 돌려 여러 번 때리고 마지막에 밀어냄
  1:{name:'곤 회전 치기',len:30,tip:'fh',prop:'staffSpin',
     kf:[K(0),K(3,{lean:6,fa1:90,fa2:95,ba1:70,ba2:95,fl1:24,bl1:-26}),K(18,{lean:10,fa1:95,fa2:95,ba1:75,ba2:95,fl1:30,fl2:-8,bl1:-30,bl2:-14}),K(22,{lean:16,fa1:100,fa2:90,ba1:80,ba2:90,fl1:36,fl2:-8,bl1:-30,bl2:-14}),K(30)],
     hits:[HB(4,16,6,-58,48,46,2,1.2,0.8,40,{re:4}),HB(18,19,6,-60,54,48,4,5,7,38,{re:1})]},
  // 폭죽 던지기: 폭죽 한 줄을 앞으로 던지면 바닥에 떨어져 타닥타닥 여러 번 터짐 (한 번에 1개)
  2:{name:'폭죽 던지기',len:32,
     kf:[K(0),K(7,{lean:-14,fa1:-120,fa2:-150,ba1:30,ba2:70,fl1:20,bl1:-24}),K(11,{lean:16,fa1:110,fa2:90,ba1:-30,ba2:-10,fl1:30,bl1:-30}),K(18,{lean:16,fa1:110,fa2:90,ba1:-30,ba2:-10,fl1:30,bl1:-30}),K(32)],
     hits:[],fx:(F,f,G)=>{if(f===11){for(const P of G.projs)if(P.k==='cracker'&&P.own===F.id)P.life=0;
       spawnProj(G,F,{k:'cracker',dx:16,dy:-40,vx:4.2,vy:-3.5,gr:0.32,life:110,r:16,dmg:2,kb:2,kbg:1.5,ang:70,roll:1,re:9});G.projs[G.projs.length-1].arm=16}}},
  // 장대 도약 차기: 곤을 앞 땅에 짚고 장대높이뛰기처럼 날아올라 두 발로 내려 차기 (공중에서도 됨)
  3:{name:'장대 도약 차기',len:42,prop:'staffVault',
     kf:[K(0),K(4,{lean:20,fa1:130,fa2:110,ba1:120,ba2:110,fl1:30,fl2:-20,bl1:-40,bl2:-40}),K(8,{lean:-20,fa1:150,fa2:170,ba1:140,ba2:170,fl1:60,fl2:20,bl1:40,bl2:10}),K(16,{lean:-40,fa1:170,fa2:200,ba1:160,ba2:200,fl1:100,fl2:95,bl1:95,bl2:90}),K(28,{lean:-40,fa1:170,fa2:200,ba1:160,ba2:200,fl1:100,fl2:95,bl1:95,bl2:90}),K(34,{lean:10,fl1:40,fl2:-10,bl1:-20,bl2:-20}),K(42)],
     hits:[HB(14,28,6,-36,40,30,9,6.5,9,40)],
     fx:(F,f,G)=>{if(f===7){F.vy=F.gr?-7.4:-4;F.vx=4.6*F.face;F.gr=false;G.events.push({e:'land',x:F.x+F.face*20,y:F.y,p:1})}}},
  // 천장봉: 곤을 발밑에 세우면 쭉 늘어나며 몸을 하늘로 밀어 올리고, 곤 끝이 머리 위 상대를 때림 (복귀기, 착지 전 1번)
  4:{name:'천장봉',len:46,prop:'staffPole',up:1,
     kf:[K(0),K(4,{lean:0,head:-10,fa1:170,fa2:180,ba1:165,ba2:180,fl1:10,fl2:-6,bl1:-10,bl2:-10}),K(22,{lean:0,head:-10,fa1:170,fa2:180,ba1:165,ba2:180,fl1:6,fl2:-4,bl1:-6,bl2:-6}),K(30,{lean:-10,fa1:150,fa2:170,ba1:140,ba2:160,fl1:30,fl2:-20,bl1:-20,bl2:-30}),K(46)],
     hits:[HB(6,20,-12,-96,24,48,3,3,3,88,{re:5}),HB(21,24,-16,-104,32,44,5,6,8.5,85,{re:1})],
     fx:(F,f,G)=>{if(f===5){F.vy=-11;F.vx=0.6*F.face;F.gr=false}if(f>5&&f<20)F.vy=Math.min(F.vy,-4.2)}},
  // 변검 연무: 곤을 크게 휘둘러 맞으면, 경극 가면이 붉은색→푸른색→금색으로 바뀔 때마다 곤 연타 → 마지막 가면에서 폭죽과 함께 크게 날림
  sp:{name:'변검 연무',len:92,tip:'fh',prop:'staff',inv:[0,70],
     kf:[K(0),K(3,{lean:-14,fa1:-60,fa2:-40,ba1:-40,ba2:-20,fl1:24,bl1:-26}),K(8,{lean:24,fa1:95,fa2:95,ba1:80,ba2:95,fl1:40,fl2:-10,bl1:-40,bl2:-20}),K(20,{lean:24,fa1:95,fa2:95,ba1:80,ba2:95,fl1:40,fl2:-10,bl1:-40,bl2:-20}),
        K(26,{lean:-10,fa1:160,fa2:175,ba1:150,ba2:175}),K(30,WEI_SW),K(38,{lean:-10,fa1:160,fa2:175,ba1:150,ba2:175}),K(42,WEI_SW),K(50,{lean:-10,fa1:160,fa2:175,ba1:150,ba2:175}),K(54,WEI_SW),K(62,{lean:-20,fa1:170,fa2:185,ba1:165,ba2:185,fl1:30,bl1:-30}),K(68,{lean:30,fa1:100,fa2:80,ba1:90,ba2:80,fl1:45,fl2:-10,bl1:-45,bl2:-30}),K(80,{lean:30,fa1:100,fa2:80,ba1:90,ba2:80,fl1:45,fl2:-10,bl1:-45,bl2:-30}),K(92)],
     whiff:{at:14,lag:50},
     hits:[HB(6,13,4,-56,58,44,4,0,0,0,{g:1,lock:[30,-4]})],
     fx:(F,f,G)=>{if(f===5)F.vx=5*F.face;
       const T=G.fighters.find(o=>o.lock&&o.lock.by===F.id);if(!T)return;F.vx*=0.5;
       for(const [ff,m] of [[24,'red'],[36,'blue'],[48,'gold']])if(f===ff){G.events.push({e:'mask',id:F.id,m});G.events.push({e:'txt',x:F.x,y:F.y-66,s:m==='red'?'홍!':m==='blue'?'청!':'금!',c:m==='red'?'#ff4040':m==='blue'?'#5a9aff':'#ffd040'})}
       if(f===30||f===42||f===54){applyHit(G,F,T,{dmg:5,kb:0,kbg:0,ang:0,lock:[30,-4]},F.face,T.x,T.y-30);G.events.push({e:'cpop',x:T.x,y:T.y-34})}
       if(f===68){T.lock=null;applyHit(G,F,T,{dmg:16,kb:10,kbg:13,ang:42},F.face,T.x,T.y-34);G.events.push({e:'fwork',x:T.x,y:T.y-40});G.events.push({e:'shake',p:12})}}}
 }};
// 라주: 발리우드 영화 스타. 모든 기술이 영화 장면처럼 과장됨 (꽃잎, 색 가루, 화환, 군무)
CHARS.raju={cheer:'발리우드~!',
 name:'라주',from:'인도',desc:'뭄바이 영화판의 국민 배우. 싸움도 영화처럼! 주먹 한 방에 꽃잎이 날리고, 색색의 홀리 가루를 뿌리고, 위기에는 백댄서들이 나타나 군무를 춘다.',
 jump:9.6,jumps:2,hurt:{w:20,h:46},
 bars:{hp:7,atk:7,def:7,spd:7},
 body:{thigh:9,shin:10,torso:15,uarm:8,farm:8,headR:6,limbW:4,legW:5,torsoW:12},
 col:{skin:'#b47850',top:'#f8f4ec',topAcc:'#ff7a1e',armU:'#f8f4ec',armL:'#f8f4ec',legU:'#243a78',legL:'#243a78',hand:'#b47850',foot:'#3a2414',hair:'#0c0808',main:'#ff5ac8'},
 moves:{
  // 히어로 펀치: 영화 속 주인공처럼 크게 젖혔다 내지르는 주먹 (맞으면 잠깐 슬로모션처럼 멈춤)
  1:{name:'히어로 펀치',len:26,tip:'fh',
     kf:[K(0),K(4,{lean:-14,fa1:-50,fa2:-20,ba1:40,ba2:80,fl1:20,bl1:-30}),K(7,{lean:18,fa1:92,fa2:92,ba1:-30,ba2:-10,fl1:40,fl2:-10,bl1:-34,bl2:-24}),K(13,{lean:18,fa1:92,fa2:92,ba1:-30,ba2:-10,fl1:40,fl2:-10,bl1:-34,bl2:-24}),K(26)],
     hits:[HB(6,9,8,-54,40,22,7,4.5,6.5,35,{hs:5})],fx:(F,f)=>{if(f===5&&F.gr)F.vx=2.4*F.face}},
  // 홀리 컬러 파우더: 색 가루를 한 움큼 뿌리면 색 구름이 천천히 앞으로 떠가며 안에 있는 상대를 여러 번 때림
  2:{name:'홀리 컬러 파우더',len:34,
     kf:[K(0),K(6,{lean:-8,fa1:30,fa2:60,ba1:20,ba2:60,fl1:20,bl1:-20}),K(10,{lean:14,fa1:120,fa2:150,ba1:-20,ba2:10,fl1:30,bl1:-30}),K(20,{lean:14,fa1:120,fa2:150,ba1:-20,ba2:10,fl1:30,bl1:-30}),K(34)],
     hits:[],fx:(F,f,G)=>{if(f===10){spawnProj(G,F,{k:'holi',dx:26,dy:-40,vx:2,vy:0,gr:0,life:56,r:22,dmg:2,kb:1.5,kbg:1,ang:60,re:10});G.events.push({e:'holi',x:F.x+F.face*26,y:F.y-40})}}},
  // 화환 던지기: 마리골드 화환을 던져 상대 목에 걸면 상대가 수줍어하며 잠깐 멈춤 (한 명 맞히면 사라짐)
  3:{name:'화환 던지기',len:36,
     kf:[K(0),K(6,{lean:-10,fa1:-100,fa2:-80,ba1:20,ba2:60,fl1:20,bl1:-24}),K(10,{lean:18,fa1:95,fa2:100,ba1:-20,ba2:0,fl1:36,bl1:-30}),K(20,{lean:18,fa1:95,fa2:100,ba1:-20,ba2:0,fl1:36,bl1:-30}),K(36)],
     hits:[],fx:(F,f,G)=>{if(f===10){spawnProj(G,F,{k:'garland',dx:18,dy:-44,vx:6,vy:-0.4,gr:0.02,life:42,r:11,dmg:4,kb:0.5,kbg:0,ang:60});const P=G.projs[G.projs.length-1];P.stunF=42}}},
  // 두파타 회오리: 주황 스카프를 휘날리며 빙글빙글 돌며 솟구침, 주변 상대를 여러 번 때림 (복귀기, 착지 전 1번)
  4:{name:'두파타 회오리',len:48,prop:'scarfSpin',up:1,
     kf:[K(0),K(4,{lean:0,head:-8,fa1:170,fa2:190,ba1:-170,ba2:-190,fl1:10,bl1:-10}),K(10,{lean:0,head:-8,fa1:170,fa2:190,ba1:-170,ba2:-190,fl1:10,bl1:-10,flip:1}),K(16,{lean:0,head:-8,fa1:170,fa2:190,ba1:-170,ba2:-190,fl1:10,bl1:-10}),K(22,{lean:0,head:-8,fa1:170,fa2:190,ba1:-170,ba2:-190,fl1:10,bl1:-10,flip:1}),K(28,{lean:0,fa1:120,fa2:150,ba1:-120,ba2:-150,fl1:30,fl2:-20,bl1:-20,bl2:-30}),K(48)],
     hits:[HB(5,24,-30,-66,60,70,2,2,2,80,{re:5}),HB(25,28,-34,-74,68,78,5,6,8.5,78,{re:1})],
     fx:(F,f,G)=>{if(f===4){F.vy=-9.6;F.vx=0.8*F.face;F.gr=false}if(f>4&&f<24)F.vy=Math.min(F.vy,-3.6);if(f%6===0&&f<26)G.events.push({e:'petal',x:F.x,y:F.y-30})}},
  // 슬로모션 액션: 달려들어 주먹이 맞으면 화면이 슬로모션이 되고 꽃잎 속에서 3연타 → "끝!" 하고 날아차기로 마무리
  sp:{name:'슬로모션 액션',len:96,tip:'fh',inv:[0,74],
     kf:[K(0),K(3,{lean:-14,fa1:-50,fa2:-20,ba1:40,ba2:80}),K(8,{lean:22,fa1:92,fa2:92,ba1:-30,ba2:-10,fl1:40,fl2:-10,bl1:-34,bl2:-24}),K(20,{lean:22,fa1:92,fa2:92,ba1:-30,ba2:-10,fl1:40,fl2:-10,bl1:-34,bl2:-24}),
        K(28,SP2_POSE_WIND()),K(32,{lean:16,fa1:30,fa2:120,ba1:92,ba2:92,fl1:25,bl1:-38}),K(40,SP2_POSE_WIND()),K(44,{lean:12,fa1:92,fa2:92,ba1:30,ba2:120,fl1:22,bl1:-28}),K(52,SP2_POSE_WIND()),K(56,{lean:-14,fa1:165,fa2:178,ba1:20,ba2:100,fl1:30,bl1:-30}),K(64,{lean:-30,fa1:40,fa2:100,ba1:-40,ba2:-20,fl1:150,fl2:0,bl1:-10}),K(80,{lean:-30,fa1:40,fa2:100,ba1:-40,ba2:-20,fl1:150,fl2:0,bl1:-10}),K(96)],
     whiff:{at:14,lag:52},
     hits:[HB(5,13,6,-54,52,36,4,0,0,0,{g:1,lock:[28,-2]})],
     fx:(F,f,G)=>{if(f===4)F.vx=8*F.face;
       const T=G.fighters.find(o=>o.lock&&o.lock.by===F.id);if(!T)return;F.vx*=0.4;
       if(f===20){G.events.push({e:'slowmo',t:46});G.events.push({e:'txt',x:F.x,y:F.y-70,s:'슬로모션~',c:'#ff5ac8',l:40})}
       if(f===32||f===44||f===56){applyHit(G,F,T,{dmg:5,kb:0,kbg:0,ang:0,lock:[28,-2]},F.face,T.x,T.y-32);G.events.push({e:'petal',x:T.x,y:T.y-34})}
       if(f===64){T.lock=null;applyHit(G,F,T,{dmg:16,kb:10,kbg:13,ang:40},F.face,T.x,T.y-38);G.events.push({e:'txt',x:T.x,y:T.y-64,s:'끝!',c:'#ffd040',l:50});G.events.push({e:'shake',p:12});G.events.push({e:'holi',x:T.x,y:T.y-38,big:1})}}}
 }};
function SP2_POSE_WIND(){return {lean:-12,fa1:-60,fa2:-30,ba1:-40,ba2:-10,fl1:24,bl1:-24}}
const CHAR_IDS=['andrew','harin','benito','sergei','kimura','rodrigo','george','cleo','khalid','somchai','carlos','zorp','wei','raju'];
// 스탯은 포인트(1~10칸)로만 정한다. 모든 캐릭터의 포인트 합은 STAT_TOTAL로 같다.
const STAT_MAX=10,STAT_TOTAL=28;
for(const id of CHAR_IDS){const C=CHARS[id],b=C.bars;
 const sum=b.hp+b.atk+b.def+b.spd;if(sum!==STAT_TOTAL)throw new Error(id+' 스탯 합 '+sum);
 C.hp=Math.round((70+7.5*b.hp)*0.8); // v1.5.2: 기본 체력 20% 감소 (1칸 62 ~ 10칸 116)
 C.atk=0.7+0.05*b.atk;   // 0.75 ~ 1.2
 C.def=0.7+0.05*b.def;   // 0.75 ~ 1.2
 C.spd=1.6+0.25*b.spd;   // 1.85 ~ 4.1
 C.wt=0.8+0.04*b.hp;     // 무거울수록 덜 날아감 (체력과 같이 감)
}
// 캐릭터 선택창에서 카드를 더블클릭하면 보여주는 기술 설명 (데미지 수치 없이 효과만)
const MOVE_INFO={
 andrew:{1:'주먹을 짧고 빠르게 내지르며 반 발짝 나아갑니다. 가장 빠른 기본기라 연속으로 맞히기 좋아요.',
  2:'바로 앞 상대를 붙잡아 머리 위로 들어 올린 뒤 등 뒤로 메다꽂습니다. 붙잡지 못하면 잠깐 빈틈이 생겨요.',
  3:'앞으로 빠르게 미끄러지며 주먹을 꽂습니다. 거리를 단숨에 좁힐 때 좋아요.',
  4:'불꽃 주먹으로 대각선 위로 솟구치며 올려칩니다. 막 솟구치는 순간은 무적이고, 착지 전에 한 번 쓸 수 있는 복귀기예요.',
  sp:'불꽃 주먹으로 앞으로 돌진합니다. 돌진이 맞으면 상대를 붙잡고 승룡권 두 번에 이어 대승룡으로 하늘 높이 날려요. 돌진이 빗나가면 큰 빈틈이 생겨요.'},
 harin:{1:'배 높이로 곧게 밀어 차며 반 발짝 나아갑니다. 낮고 짧고 빠른 기본기예요.',
  2:'살짝 떠올라 공중에 머문 채 양발을 번갈아 세 번 차고, 마지막 발로 날려 보냅니다. 착지 전에 한 번 쓸 수 있어요.',
  3:'등을 보이며 한 바퀴 돌아 곧게 편 다리를 아래에서 위로 크게 휘두릅니다. 뒤쪽에서 앞쪽까지 넓게 맞아요.',
  4:'한 다리를 접고 위로 솟구쳤다가, 땅이나 적에게 닿을 때까지 대각선 아래로 내리찍습니다. 공중의 상대는 아래로 꽂히고, 착지하면 충격파가 퍼져요.',
  sp:'제자리에서 회오리처럼 돌며 앞으로 나아가 발차기를 연속으로 퍼붓습니다. 첫 발이 맞으면 마지막 돌려차기까지 다 들어가요.'},
 benito:{1:'피자를 앞으로 던집니다. 무대 바닥이나 벽에 닿으면 터지고, 한 명 맞히면 사라져요.',
  2:'"뿌웅!" 방귀 힘으로 엉덩이부터 앞으로 튕겨 나가며 들이받습니다. 생각보다 꽤 아파요.',
  3:'스파게티 면을 채찍처럼 길게 휘둘러 멀리 있는 상대를 때립니다.',
  4:'기타를 머리 위로 들었다가 앞쪽으로 힘껏 내리찍습니다. 느리지만 아주 묵직해요.',
  sp:'거대한 미트볼을 굴려 보냅니다. 무대 위를 굴러가며 닿는 상대를 크게 날려요.'},
 sergei:{1:'어깨를 크게 젖혔다가 옆으로 후려치는 묵직한 훅입니다.',
  2:'한 발을 높이 들었다가 땅을 쾅 밟아 양옆에 충격파를 냅니다. 땅 위의 상대만 맞고 띄워요.',
  3:'어깨로 들이받으며 앞으로 돌진합니다. 돌진 중에 맞으면 끊기지만 "버팀"으로 받는 피해가 절반이 돼요.',
  4:'머리부터 위로 솟구치며 박치기합니다. 점프 높이의 80%쯤부터는 공중의 상대를 두 팔로 붙잡아 머리 위에서 돌린 뒤 아래로 내리꽂아요. 박치기와 잡기는 둘 중 하나만 맞아요. 공중의 상대만 맞고, 착지 전에 한 번 쓸 수 있어요.',
  sp:'하늘 높이 뛰어올랐다가 그대로 내리꽂아 무대 위 넓은 범위에 얼음 충격파를 일으킵니다.'},
 kimura:{1:'칼집에서 칼을 뽑으며 앞을 길게 벱니다. 가장 빠르고 사거리가 길지만 넉백은 약해요.',
  2:'칼을 내려 베며 초승달 모양 검기를 앞으로 날립니다. 칼에는 판정이 없고 검기만 맞아요.',
  3:'눈 깜짝할 사이에 상대를 지나쳐 뒤로 빠지며 벱니다. 지나가는 동안은 무적이에요.',
  4:'뛰어오르며 칼을 아래에서 머리 위로 크게 휘둘러 위쪽을 벱니다. 착지 전에 한 번 쓸 수 있는 복귀기예요.',
  sp:'돌진 베기가 맞으면 벚꽃이 흩날리며 사방에서 연속으로 베고, 칼을 집어넣는 순간 마무리 일격이 터져요.'},
 rodrigo:{1:'몸을 한 바퀴 휙 돌리며 주먹 등으로 상대 옆머리를 후려칩니다. 빠르고 사거리가 길어서 견제하기 좋아요.',
  2:'낮게 파고드는 태클로 다리를 붙잡고, 밀고 가서 바닥에 메칩니다. 메쳐진 상대는 위로 튀어 올라요.',
  3:'상대를 붙잡아 빙글빙글 두 바퀴 돌린 뒤 앞으로 멀리 던져버립니다.',
  4:'두 팔을 번쩍 들고 위로 솟구쳐 머리 위 상대를 붙잡고, 같이 떨어지며 바닥에 내리꽂습니다. 바닥이 없으면 잠시 뒤 아래로 던져요. 착지 전에 한 번 쓸 수 있는 복귀기예요.',
  sp:'달려들어 붙잡으면 뒤로 한 번, 앞으로 한 번 메친 뒤 높이 뛰어올라 챔피언 파워밤으로 마무리합니다. 붙잡지 못하면 큰 빈틈이 생겨요.'},
 george:{1:'펜싱 자세로 장우산을 쭉 뻗어 찌릅니다. 빠르고 사거리가 길지만 넉백은 약해요.',
  2:'우산 손잡이로 멀리 있는 상대를 걸어 앞으로 끌어당긴 뒤 살짝 띄웁니다. 걸지 못하면 잠깐 빈틈이 생겨요.',
  3:'실크해트를 던지면 빙글빙글 날아갔다가 되돌아옵니다. 날아갈 때와 돌아올 때 모두 맞힐 수 있어요. 상대 체력이 10% 이하면 멀리 날려보내 마무리할 수 있어요.',
  4:'우산을 활짝 펴고 솟구치며 머리 위를 올려친 뒤 천천히 내려옵니다. 내려오는 동안 좌우로 움직일 수 있는 복귀기예요.',
  sp:'첫 찌르기가 맞으면 비가 쏟아지는 가운데 우산으로 연속 찌르기를 하고, 마지막에 우산을 펴서 바람으로 날려버립니다.'},
 cleo:{1:'팔에 감긴 코브라가 앞으로 쭉 튀어나가 물어뜯습니다. 빠르고 사거리가 길어요.',
  2:'황금 스카라브를 바닥에 풀어 앞으로 기어가게 합니다. 맞은 상대는 살짝 뜨고, 한 명 맞히면 사라져요.',
  3:'앞쪽 땅에서 피라미드가 솟아올라 상대를 위로 띄웁니다. 조금 떨어진 거리에서 써야 맞아요.',
  4:'황금 날개를 펼쳐 두 번 날갯짓하며 솟구칩니다. 날갯짓마다 머리 위를 넓게 후려치는 복귀기예요.',
  sp:'붕대를 멀리 쏘아 상대를 휘감아 끌어오고, 미라로 만든 뒤 모래 폭풍으로 날려버립니다. 붕대가 빗나가면 큰 빈틈이 생겨요.'}
};
MOVE_INFO.khalid={1:'두툼한 돈다발로 상대 뺨을 후려칩니다. 지폐가 흩날리는 빠른 기본기예요.',
 2:'팔을 들어 송골매를 부릅니다. 송골매가 하늘에서 앞쪽으로 내리꽂히듯 날아와 낮게 스치고 다시 솟아오르며, 지나가는 길의 상대를 모두 때려요.',
 3:'휴대폰으로 전화하면 잠시 뒤 황금 슈퍼카가 뒤에서 달려와 앞으로 쭉 지나갑니다. 느리지만 멀리까지 닿고 세게 날려요.',
 4:'머리 위에 개인 헬기가 나타나 줄사다리를 잡고 위로 끌려 올라갑니다. 회전 날개가 위쪽 상대를 여러 번 때리는 복귀기예요.',
 sp:'하늘에서 금화를 비처럼 쏟아붓고, 마지막에 거대한 금괴를 떨어뜨립니다. 앞쪽 넓은 범위를 덮어서 여러 명을 한꺼번에 맞힐 수 있어요.'};
MOVE_INFO.somchai={1:'팔을 접어 팔꿈치 끝으로 짧고 날카롭게 벱니다. 아주 빠르지만 사거리가 짧아요.',
 2:'경기 전 의식 춤을 춥니다. 끝까지 추면 몸에 기가 돌고, 다음 공격 2번의 데미지가 2배가 되고 더 멀리 날려요. 공격을 쓸 때마다(헛쳐도) 1번씩 강화가 사라지고, 상대에게 맞아도 강화는 그대로 유지돼요. 춤추는 동안은 빈틈이 커요.',
 3:'뒷발로 땅을 박차고 앞쪽 비스듬히 위로 날아오르며 옆차기를 길게 뻗은 채 날아갑니다. 멀리 있는 상대에게 단숨에 닿고, 공중에서도 쓸 수 있어요.',
 4:'무릎을 세우고 앞쪽 대각선 위로 날아오르며 올려친 뒤, 가장 높은 곳에서 팔꿈치로 내려찍습니다. 공중의 상대는 아래로 꽂혀요. 착지 전에 한 번 쓸 수 있어요.',
 sp:'밀어차기가 맞으면 상대는 그 자리에서 기절합니다. 솜차이가 다리를 크게 접었다가 상대 머리에 강력한 하이킥 한 방을 날려 크게 날려버려요. 밀어차기가 빗나가면 큰 빈틈이 생겨요.'};

MOVE_INFO.carlos={1:'등에 멘 기타를 휙 돌려 가로로 후려칩니다. 사거리가 적당하고 쓰기 편한 기본기예요.',
 2:'앞쪽 땅에 선인장을 꽂아 둡니다. 약 3초 동안 남아서 닿은 상대를 찔러 띄워요. 상대 체력이 10% 이하면 멀리 날려 마무리할 수 있어요. 선인장은 한 번에 하나만 둘 수 있고, 상대를 한 번 찌르면 사라져요.',
 3:'할라피뇨를 한 입 깨물고 앞으로 불을 내뿜습니다. 불 속의 상대는 여러 번 맞고, 마지막 불길에 세게 날아가요.',
 4:'트럼펫을 아래로 힘껏 불어 그 반동으로 솟구칩니다. 발밑 음파는 아래 상대를 때리고, 몸 위쪽도 맞힐 수 있는 복귀기예요. 착지 전에 한 번 쓸 수 있어요.',
 sp:'기타를 힘껏 긁어 커다란 음표를 세 번 앞으로 날립니다. 음표는 상대를 뚫고 지나가고, 마지막 큰 음표가 세게 날려버려요.'};
MOVE_INFO.zorp={1:'팔이 고무처럼 쭉 늘어나 멀리 있는 상대를 찌릅니다. 사거리가 아주 길지만 팔 끝에 닿아야 맞아요.',
 2:'주변에 중력장을 펼쳐 가까운 상대를 끌어당긴 뒤, 한가운데서 위로 튕겨냅니다.',
 3:'그 자리에서 사라졌다가 앞쪽에 나타나며 전기 충격을 터뜨립니다. 공중에서도 쓸 수 있어서 이동과 공격을 한 번에 할 수 있어요.',
 4:'반중력으로 몸을 띄워 솟구치며 몸 주위에 전기를 두릅니다. 닿은 상대는 여러 번 맞는 복귀기예요. 착지 전에 한 번 쓸 수 있어요.',
 sp:'앞쪽 하늘에 UFO를 불러 견인 광선을 쏩니다. 광선 속의 상대는 위로 빨려 올라갔다가 멀리 내던져져요. 광선 위치는 정해져 있어서 잘 노려야 해요.'};

MOVE_INFO.wei={1:'앞에서 곤을 바람개비처럼 빠르게 돌려 여러 번 때리고, 마지막에 밀어냅니다. 빠르고 앞을 넓게 막아요.',
 2:'폭죽 한 줄을 앞으로 던집니다. 바닥에 떨어지면 잠시 뒤 타닥타닥 여러 번 터지며 그 자리의 상대를 계속 때려요. 한 번에 한 줄만 깔 수 있어요.',
 3:'곤을 앞 땅에 짚고 장대높이뛰기처럼 앞으로 날아올라 두 발로 내려 찹니다. 거리를 좁히면서 위를 넘어갈 수 있고, 공중에서도 쓸 수 있어요.',
 4:'곤을 발밑에 세우면 쭉 늘어나며 몸을 하늘로 밀어 올립니다. 곤 끝이 머리 위 상대를 여러 번 때리는 복귀기예요. 착지 전에 한 번 쓸 수 있어요.',
 sp:'곤을 크게 휘둘러 맞으면 경극 가면이 붉은색, 푸른색, 금색으로 순식간에 바뀔 때마다 곤으로 내려치고, 마지막엔 폭죽과 함께 크게 날려버립니다. 빗나가면 큰 빈틈이 생겨요.'};
MOVE_INFO.raju={1:'영화 주인공처럼 크게 젖혔다가 주먹을 내지릅니다. 맞으면 화면이 잠깐 멈춰서 더 시원해요.',
 2:'홀리 축제의 색 가루를 뿌립니다. 알록달록한 색 구름이 천천히 앞으로 떠가며 안에 있는 상대를 여러 번 때려요.',
 3:'마리골드 화환을 앞으로 던집니다. 목에 화환이 걸린 상대는 수줍어하며 잠깐 멈춰요. 그 틈에 다른 공격을 넣으세요. 한 명 맞히면 사라져요.',
 4:'주황 스카프를 휘날리며 빙글빙글 돌아 솟구칩니다. 주변 상대를 여러 번 때리는 복귀기예요. 착지 전에 한 번 쓸 수 있어요.',
 sp:'앞으로 달려들며 주먹을 날립니다. 맞으면 화면이 슬로모션이 되고 꽃잎이 흩날리는 가운데 3연타, 마지막에 "끝!" 하고 날아차기로 날려버려요. 빗나가면 큰 빈틈이 생겨요.'};

// ===== 강화 필살기 (필살기 게이지 2칸을 모두 쓰는 초필살기) =====
// 공통 흐름: 순간 돌진 → 붙잡으면 연속 공격(상대 고정) → 화면이 번쩍이는 마무리 일격. 못 잡으면 큰 빈틈
const SP2_POSE={
 wind:{lean:-12,fa1:-60,fa2:-30,ba1:-40,ba2:-10,fl1:24,bl1:-24},
 jab:{lean:12,fa1:92,fa2:92,ba1:30,ba2:120,fl1:22,bl1:-28},
 cross:{lean:20,fa1:30,fa2:120,ba1:92,ba2:92,fl1:25,bl1:-38},
 upper:{lean:-14,fa1:165,fa2:178,ba1:20,ba2:100,fl1:30,bl1:-30},
 hikick:{lean:-28,fa1:40,fa2:100,ba1:-40,ba2:-20,fl1:150,fl2:0,bl1:-10},
 midkick:{lean:-16,fa1:50,fa2:110,ba1:-30,ba2:-10,fl1:95,fl2:-5,bl1:-12},
 knee:{lean:12,fa1:100,fa2:150,ba1:90,ba2:145,fl1:115,fl2:-20,bl1:-20,bl2:-10},
 elbow:{lean:16,fa1:80,fa2:200,ba1:30,ba2:110,fl1:25,bl1:-30},
 slashDn:{lean:22,fa1:110,fa2:100,ba1:100,ba2:95,fl1:35,bl1:-35},
 slashUp:{lean:-16,fa1:170,fa2:180,ba1:165,ba2:175,fl1:25,bl1:-25},
 thrust:{lean:14,fa1:90,fa2:90,ba1:-60,ba2:-30,fl1:40,bl1:-40},
 bothUp:{lean:-12,head:-10,fa1:170,fa2:180,ba1:-170,ba2:-180,fl1:20,bl1:-20},
 slam:{lean:38,fa1:80,fa2:40,ba1:70,ba2:30,fl1:40,fl2:-20,bl1:-30,bl2:-30},
 sit:{lean:-4,fa1:40,fa2:120,ba1:20,ba2:60,fl1:88,fl2:0,bl1:82,bl2:4},
 sip:{lean:-10,head:-16,fa1:28,fa2:172,ba1:30,ba2:90,fl1:88,fl2:0,bl1:82,bl2:4},
 butt:B_BUTT
};
// 초필살 공용 도우미
const S2={
 lockT:(G,F)=>G.fighters.find(q=>q.lock&&q.lock.by===F.id),
 foes:(G,F)=>G.fighters.filter(q=>q!==F&&q.st!=='dead'&&!q.gone),
 inZone:(T,x0,y0,x1,y1)=>{const h=hurtRect(T);return h.x<x1&&h.x+h.w>x0&&h.y<y1&&h.y+h.h>y0},
 hit:(G,F,T,o,dir)=>{if(T.ctr>0){T.ctr=0;T.inv=Math.max(T.inv,20);shieldStun(G,T,F);return false}if(T.inv>0)return false;applyHit(G,F,T,o,dir||(T.x>=F.x?1:-1),T.x,T.y-26);return true},
 freeze:(T,n)=>{T.lock=null;T.st='hit';T.mv=null;T.frz=n;T.vx=0;T.vy=0},
 whiff:(G,F,lag)=>{F.st='lag';F.lag=lag;F.an=0;F.inv=0;F.mv=null;G.events.push({e:'txt',x:F.x,y:F.y-50,s:'헛침!',c:'#9ab0c8'})},
 fin:(G,x,y,th,s)=>{G.events.push({e:'sfin',th,x,y,s});G.hitstop=Math.max(G.hitstop,24)}
};
// 웨이룽 초필살 용의 머리 위치 (뒤쪽 하늘에서 나타나 앞쪽을 물결치며 지나감, 정해진 길). t=용이 나타난 뒤 프레임
function weiDragonAt(x0,gy,d,t){t=Math.max(0,t);return {x:x0+d*(-90+t*5.2),y:gy-150+Math.min(1,t/14)*110-Math.sin(t*0.16)*46}}
const kfs=list=>list.map(([f,p])=>K(f,typeof p==='string'?SP2_POSE[p]:p));
const SUPERS={
 // 안드류: 붙잡고 불꽃 어퍼로 하늘 끝까지 솟구친 뒤, 꼭대기에서 땅으로 내리꽂음 → 땅에 닿는 순간 운석 폭발
 andrew:{name:'텍사스 메테오',th:'fire',len:70,finF:52,inv:[0,56],
  kf:kfs([[0,{}],[4,'wind'],[8,'jab'],[14,'upper'],[20,'wind'],[24,'upper'],[30,'wind'],[34,'upper'],[40,'wind'],[44,'bothUp'],[52,'slam'],[62,'slam'],[70,{}]]),
  whiff:{at:16,lag:40},hits:[HB(5,14,0,-52,60,52,4,0,0,0,{g:1,lock:[16,-44]})],
  fx:(F,f,G)=>{if(f===4)F.vx=9*F.face;const T=S2.lockT(G,F);if(!T)return;
   if(f>=14&&f<50){F.vx=0;F.gr=false;F.vy=f<44?-5.2:-0.3}
   if(f===20||f===28||f===36||f===44){applyHit(G,F,T,{dmg:4,kb:0,kbg:0,ang:0,lock:[16,-44]},F.face,T.x,T.y-26);G.events.push({e:'sth',th:'fire',x:T.x,y:T.y-20})}
   if(f===52){T.lock=null;applyHit(G,F,T,{dmg:10,kb:15,kbg:4,ang:-82,sfin:1},F.face,T.x,T.y-26);T.gx={by:F.id,dmg:20,kb:12.5,kbg:16,ang:82,th:'fire',s:'메테오!!'};F.vy=3;
    G.events.push({e:'txt',x:T.x,y:T.y-60,s:'떨어져라!',c:'#ffb030'});G.events.push({e:'meteor',id:T.id})}}},
 // 하린: 상대를 그 자리에 묶어 두고 좌우로 순간이동하며 분신 발차기 6연타 → 회오리 돌려차기
 harin:{name:'천둥 분신각',th:'wind',len:84,finF:62,inv:[0,70],tip:'ff',
  kf:kfs([[0,{}],[4,'wind'],[8,'midkick'],[18,'wind'],[20,'hikick'],[24,'wind'],[26,'midkick'],[30,'wind'],[32,'hikick'],[36,'wind'],[38,'midkick'],[42,'wind'],[44,'hikick'],[48,'wind'],[50,'midkick'],[56,'wind'],[62,{lean:-30,fa1:40,fa2:100,ba1:-40,fl1:160,fl2:10,bl1:-10,rot:-20}],[74,'hikick'],[84,{}]]),
  whiff:{at:15,lag:42},hits:[HB(5,13,0,-50,58,50,3,0,0,0,{g:1,lock:[22,-2]})],
  fx:(F,f,G)=>{if(f===4)F.vx=9*F.face;
   if(f===16){const T=S2.lockT(G,F);if(T){S2.freeze(T,60);F.s2t=T.id}}
   const T=G.fighters.find(q=>q.id===F.s2t&&F.hitMap&&Object.keys(F.hitMap).length);if(!T||f<16)return;
   F.vx=0;F.vy=0;F.gr=F.gr;
   if(f>=20&&f<=50&&(f-20)%6===0){const k=(f-20)/6,side=k%2?1:-1;G.events.push({e:'ghost',id:F.id,x:F.x,y:F.y,face:F.face});
    F.x=T.x+side*30;F.face=-side;T.frz=Math.max(T.frz,14);
    applyHit(G,F,T,{dmg:4,kb:0,kbg:0,ang:0},F.face,T.x,T.y-30);T.frz=Math.max(T.frz,14);G.events.push({e:'sth',th:'wind',x:T.x,y:T.y-30})}
   if(f===62){T.frz=0;applyHit(G,F,T,{dmg:22,kb:13,kbg:16,ang:32,sfin:1},F.face,T.x,T.y-30);S2.fin(G,T.x,T.y-30,'wind','천둥!!')}}},
 // 베니토: "맘마미아~!" 하늘에서 거대한 피자가 가장 가까운 상대 머리 위로 떨어짐 (넓은 범위 폭발)
 benito:{name:'맘마미아 피자 폭탄',th:'cheese',len:50,finF:20,inv:[0,30],
  kf:kfs([[0,{}],[6,'bothUp'],[14,'bothUp'],[20,{lean:10,fa1:120,fa2:150,ba1:-120,ba2:-150}],[34,{lean:6,fa1:90,fa2:200,ba1:20,ba2:100}],[50,{}]]),
  hits:[],
  fx:(F,f,G)=>{if(f===6)G.events.push({e:'txt',x:F.x,y:F.y-64,s:'맘마미아~!',c:'#ffd23c'});
   if(f===16){const fs=S2.foes(G,F).sort((a,b)=>Math.abs(a.x-F.x)-Math.abs(b.x-F.x));const tx=fs.length?fs[0].x:F.x+F.face*120;
    spawnProj(G,F,{k:'gpizza',dx:0,dy:0,vx:0,vy:3,gr:0.32,life:200,r:46,dmg:30,kb:12,kbg:16,ang:72});const P=G.projs[G.projs.length-1];P.x=tx;P.y=(fs.length?fs[0].y:F.y)-330;
    G.events.push({e:'warn',x:tx,y:fs.length?fs[0].y:F.y,c:'#ffd23c',t:40})}}},
 // 세르게이: 땅을 내리쳐 얼음 기둥이 앞으로 줄지어 솟아오르고, 마지막엔 거대한 빙하가 솟구침
 sergei:{name:'시베리아 빙하 대분출',th:'ice',len:64,finF:44,inv:[0,30],
  kf:kfs([[0,{}],[6,'bothUp'],[14,'slam'],[46,'slam'],[64,{}]]),hits:[],
  fx:(F,f,G)=>{if(f===14){G.events.push({e:'shake',p:10});G.events.push({e:'txt',x:F.x,y:F.y-64,s:'우라!!',c:'#bfe8ff'})}
   const P=[[18,50,40,80],[24,95,40,95],[30,140,44,110],[36,185,48,125]];
   for(const [pf,dx,w,h] of P)if(f===pf){const x=F.x+F.face*dx;G.events.push({e:'pillar',x,y:F.y,w,h});
    for(const T of S2.foes(G,F))if(S2.inZone(T,x-w/2,F.y-h,x+w/2,F.y+10)&&!(F.s2h||{})[T.id+':'+pf]){(F.s2h=F.s2h||{})[T.id+':'+pf]=1;if(S2.hit(G,F,T,{dmg:6,kb:5,kbg:1,ang:90})){S2.freeze(T,10);(F.s2m=F.s2m||[]).includes(T.id)||F.s2m.push(T.id)}}}
   if(f===44){const xs=(F.s2m&&F.s2m.length)?F.s2m.map(id=>G.fighters.find(q=>q.id===id)).filter(T=>T&&T.st!=='dead').map(T=>T.x):[F.x+F.face*230];let hit=0;
    for(const x of xs){G.events.push({e:'pillar',x,y:F.y,w:80,h:190,big:1});
     for(const T of S2.foes(G,F))if(S2.inZone(T,x-50,F.y-220,x+50,F.y+10)){T.frz=0;if(S2.hit(G,F,T,{dmg:22,kb:13,kbg:16,ang:84,sfin:1})){hit=1;S2.fin(G,x,F.y-80,'ice','대빙하!!')}}}
    F.s2h=null;F.s2m=null}}},
 // 기무라: 칼집에 손을 얹고 정신을 모은 뒤, 화면을 가로지르는 일섬. 지나간 길의 상대는 멈췄다가 벚꽃과 함께 한꺼번에 베임
 kimura:{name:'오의 · 천화일섬',th:'petal',len:62,finF:46,inv:[0,50],tip:'blade',prop:'katana',
  kf:kfs([[0,{}],[6,{lean:20,fa1:40,fa2:80,ba1:60,ba2:100,fl1:40,fl2:-30,bl1:-40,bl2:-20}],[16,{lean:24,fa1:40,fa2:80,ba1:60,ba2:100,fl1:45,fl2:-35,bl1:-45,bl2:-20}],[19,'slashDn'],[30,'slashDn'],[40,{lean:4,fa1:30,fa2:60,ba1:20,ba2:60}],[46,{lean:0,fa1:20,fa2:40,ba1:15,ba2:40}],[62,{}]]),hits:[],
  fx:(F,f,G)=>{
   if(f===18){const x0=F.x,x1=F.x+F.face*230,lo=Math.min(x0,x1),hi=Math.max(x0,x1);F.s2m=[];
    for(const T of S2.foes(G,F))if(S2.inZone(T,lo,F.y-60,hi,F.y+6)){if(T.ctr>0){T.ctr=0;shieldStun(G,T,F);continue}if(T.inv>0)continue;S2.freeze(T,32);applyHit(G,F,T,{dmg:4,kb:0,kbg:0,ang:0},F.face,T.x,T.y-26);S2.freeze(T,32);F.s2m.push(T.id)}
    G.events.push({e:'slashline',x0,x1,y:F.y-28});F.x=x1;F.vx=0}
   if(f===24&&!(F.s2m&&F.s2m.length)){S2.whiff(G,F,26);return}
   if(f===46&&F.s2m){for(const id of F.s2m){const T=G.fighters.find(q=>q.id===id);if(!T||T.st==='dead')continue;T.frz=0;G.events.push({e:'xslash',x:T.x,y:T.y-26});applyHit(G,F,T,{dmg:42,kb:14,kbg:17,ang:40,sfin:1},F.face,T.x,T.y-26)}
    S2.fin(G,F.x-F.face*100,F.y-30,'petal','일섬!!');F.s2m=null}}},
 // 로드리고: 상대를 머리 위로 번쩍 들고 앞으로 질주(길에 있는 상대도 들이받음) → 점프해서 파워밤, 착지 충격파가 주변까지
 rodrigo:{name:'챔피언 퍼레이드',th:'gold',len:100,finF:70,inv:[0,80],
  kf:kfs([[0,{}],[4,'wind'],[8,'jab'],[16,'bothUp'],[54,'bothUp'],[60,{lean:-10,fa1:175,fa2:180,ba1:-175,ba2:-180,fl1:60,fl2:-40,bl1:-50,bl2:-60}],[70,'slam'],[84,'slam'],[100,{}]]),
  whiff:{at:15,lag:42},hits:[HB(5,13,0,-50,56,50,4,0,0,0,{g:1,lock:[20,-2]})],
  fx:(F,f,G)=>{if(f===4)F.vx=8*F.face;const T=S2.lockT(G,F);if(!T)return;
   if(f<18){F.vx*=0.5;if(f>=14){T.lock.dx=20-((f-14)/4)*20;T.lock.dy=-2-((f-14)/4)*60}return}
   T.lock.dx=0;T.lock.dy=-62;
   if(f===18)G.events.push({e:'txt',x:F.x,y:F.y-110,s:'챔피언!',c:'#ffd040'});
   if(f>=20&&f<54){F.vx=4.2*F.face;for(const o of S2.foes(G,F))if(o!==T&&S2.inZone(o,F.x-20,F.y-50,F.x+20,F.y)&&!(F.s2h||{})[o.id]){(F.s2h=F.s2h||{})[o.id]=1;S2.hit(G,F,o,{dmg:8,kb:9,kbg:8,ang:40},F.face)}}
   if(f===56){F.vy=-10;F.gr=false;F.vx=1.5*F.face}
   if(f>58&&f<70&&F.gr)F.mf=f=69;
   if(f===70){T.lock=null;T.x=F.x+F.face*12;T.y=F.y;applyHit(G,F,T,{dmg:26,kb:13,kbg:17,ang:74,sfin:1},F.face,T.x,F.y-10);
    G.events.push({e:'wave',x:F.x,y:F.y,r:130,c:'#ffd040'});for(const o of S2.foes(G,F))if(o!==T&&Math.abs(o.x-F.x)<130&&Math.abs(o.y-F.y)<40)S2.hit(G,F,o,{dmg:10,kb:9,kbg:9,ang:70});
    S2.fin(G,F.x,F.y-20,'gold','파워밤!!');F.s2h=null}}},
 // 죠지: 우산 손잡이로 상대를 걸어 붙잡으면 → 둘이 티 테이블에 마주 앉음 → 죠지는 느긋하게 홍차 한 잔 → 다 마시면 테이블을 뒤집어 날려버림
 george:{name:'애프터눈 티 타임',th:'tea',len:140,finF:102,inv:[0,108],prop:'teacup',
  kf:kfs([[0,{}],[4,{lean:15,fa1:60,fa2:70,ba1:-30,ba2:-10}],[7,{lean:28,fa1:100,fa2:110,ba1:-40,ba2:-20,fl1:55,fl2:-20,bl1:-40,bl2:-40}],[14,{lean:28,fa1:100,fa2:110,ba1:-40,ba2:-20,fl1:55,fl2:-20,bl1:-40,bl2:-40}],
   [20,'sit'],[40,'sit'],[46,'sip'],[76,'sip'],[80,'sit'],[94,'sit'],[98,{lean:32,fa1:60,fa2:80,ba1:50,ba2:70,fl1:70,fl2:-50,bl1:-10,bl2:-40}],[102,{lean:-14,head:-8,fa1:160,fa2:175,ba1:150,ba2:170,fl1:30,fl2:-10,bl1:-30,bl2:-20}],[120,{lean:-14,head:-8,fa1:160,fa2:175,ba1:150,ba2:170,fl1:30,fl2:-10,bl1:-30,bl2:-20}],[140,{}]]),
  whiff:{at:15,lag:40},hits:[HB(5,14,10,-40,90,30,3,0,0,0,{g:1,lock:[60,0]})],
  fx:(F,f,G)=>{if(f===4&&F.gr)F.vx=4*F.face;
   if(f===16){const T=S2.lockT(G,F);if(!T)return;S2.freeze(T,92);T.pz='sit';T.face=-F.face;T.x=F.x+F.face*58;T.y=F.y;F.s2t=T.id;F.vx=0;
    G.events.push({e:'tea',x:F.x+F.face*29,y:F.y,a:F.x,b:T.x,t:100});G.events.push({e:'txt',x:F.x,y:F.y-62,s:'차 한잔 하시겠소?',c:'#c87a3a',l:75})}
   if(F.s2t===undefined)return;const T=G.fighters.find(q=>q.id===F.s2t);if(!T||T.st==='dead'){F.s2t=undefined;return}
   if(f<102){F.vx=0;F.vy=0;T.x=F.x+F.face*58;T.y=F.y}
   if(f===50)G.events.push({e:'txt',x:F.x,y:F.y-60,s:'후루룩...',c:'#fff4e0',l:70});
   if(f===82)G.events.push({e:'txt',x:F.x,y:F.y-60,s:'음~ 훌륭하군.',c:'#fff4e0',l:70});
   if(f===100){G.events.push({e:'tableflip',x:F.x+F.face*29,y:F.y,face:F.face});T.pz=null;T.frz=0;
    applyHit(G,F,T,{dmg:32,kb:15.5,kbg:17,ang:45,sfin:1},F.face,T.x,T.y-26);S2.fin(G,T.x,T.y-26,'tea','티 타임 끝!!');F.s2t=undefined}}},
 // 클레오파트라: 붕대를 길게 던져 맞은 상대를 그 자리에 칭칭 묶음 → 하늘에 태양을 불러 → 묶인 상대에게 태양 레이저
 cleo:{name:'태양신 라의 심판',th:'sand',len:96,finF:78,inv:[0,82],prop:'bandage2',
  kf:kfs([[0,{}],[3,{lean:-8,fa1:40,fa2:80,ba1:-20,ba2:30}],[6,{lean:15,fa1:92,fa2:90,ba1:-40,ba2:-20,fl1:45,fl2:-10,bl1:-30,bl2:-30}],[18,{lean:15,fa1:92,fa2:90,ba1:-40,ba2:-20,fl1:45,fl2:-10,bl1:-30,bl2:-30}],[24,'bothUp'],[70,'bothUp'],[78,{lean:20,fa1:100,fa2:90,ba1:-100,ba2:-90}],[96,{}]]),
  hits:[],
  fx:(F,f,G)=>{
   if(f>=6&&f<=14&&F.s2t===undefined){const reach=Math.min(140,(f-4)*15),x0=F.face>0?F.x:F.x-reach,x1=F.face>0?F.x+reach:F.x;
    const fs=S2.foes(G,F).filter(T=>S2.inZone(T,x0,F.y-50,x1,F.y-14)).sort((a,b)=>Math.abs(a.x-F.x)-Math.abs(b.x-F.x));
    if(fs.length&&S2.hit(G,F,fs[0],{dmg:4,kb:0,kbg:0,ang:0})){const T=fs[0];S2.freeze(T,80);T.pz='wrap';F.s2t=T.id;G.events.push({e:'txt',x:T.x,y:T.y-64,s:'꽁꽁!',c:'#f0e8d0'})}}
   if(f===15&&F.s2t===undefined){S2.whiff(G,F,36);return}
   if(F.s2t===undefined)return;const T=G.fighters.find(q=>q.id===F.s2t);if(!T||T.st==='dead'){F.s2t=undefined;return}
   if(f===24){G.events.push({e:'sun',x:T.x,y:T.y-250,t:66});G.events.push({e:'txt',x:F.x,y:F.y-70,s:'태양이여, 심판을!',c:'#ffe0a0'})}
   if(f>=40&&f<=74){G.events.push({e:'sunbeam',x:T.x,y:T.y,w:f<52?0.5:1});if((f-40)%6===0){applyHit(G,F,T,{dmg:3,kb:0,kbg:0,ang:0},F.face,T.x,T.y-26);S2.freeze(T,40);T.pz='wrap'}}
   if(f===76){T.frz=0;T.pz=null;G.events.push({e:'goldburst',x:T.x,y:T.y-26});applyHit(G,F,T,{dmg:22,kb:13,kbg:16,ang:80,sfin:1},T.x>=F.x?1:-1,T.x,T.y-26);S2.fin(G,T.x,T.y-26,'sand','심판!!');F.s2t=undefined}}},
 // 칼리드: 오일 머니 레인의 끝판왕 → 앞쪽 넓은 구역에 지폐와 금화가 폭우처럼 쏟아지고, 금괴 3개가 연달아 떨어진 뒤, 마지막에 초대형 금괴가 쾅!
 khalid:{name:'오일 머니 잭팟',th:'money',len:100,finF:76,inv:[0,40],cash:1,
  kf:kfs([[0,{}],[6,{lean:-10,head:-15,fa1:165,fa2:200,ba1:150,ba2:200}],[12,{lean:-6,head:-15,fa1:140,fa2:150,ba1:170,ba2:210}],[18,{lean:-10,head:-15,fa1:165,fa2:200,ba1:150,ba2:200}],[24,{lean:-6,head:-15,fa1:140,fa2:150,ba1:170,ba2:210}],[30,{lean:-10,head:-15,fa1:165,fa2:200,ba1:150,ba2:200}],[36,{lean:-6,head:-15,fa1:140,fa2:150,ba1:170,ba2:210}],[42,{lean:-10,head:-15,fa1:165,fa2:200,ba1:150,ba2:200}],[62,'bothUp'],[70,{lean:16,fa1:100,fa2:95,ba1:-100,ba2:-95}],[100,{}]]),
  hits:[],
  fx:(F,f,G)=>{if(f===4){G.events.push({e:'txt',x:F.x,y:F.y-66,s:'전부 쏟아부어라!',c:'#ffd040'});G.events.push({e:'cashstorm',x:F.x+F.face*170,y:F.y,t:70})}
   if(f>=8&&f<60&&f%2===0){const i=f/2|0,dx=24+((i*97)%290),bill=i%3!==0;
    spawnProj(G,F,{k:bill?'bill':'coin',dx,dy:-190-(i%4)*18,vx:0,vy:bill?1.6:3,gr:bill?0.06:0.2,life:110,r:bill?8:6,dmg:2,kb:1.5,kbg:1,ang:90})}
   for(const [ff,dx] of [[30,80],[40,250],[50,165]])if(f===ff)spawnProj(G,F,{k:'goldbar',dx,dy:-220,vx:0,vy:4,gr:0.35,life:70,r:15,dmg:8,kb:5,kbg:4,ang:80});
   if(f===62){G.events.push({e:'txt',x:F.x,y:F.y-70,s:'잭팟이다!',c:'#ffd040'});spawnProj(G,F,{k:'mbar',dx:165,dy:-300,vx:0,vy:5,gr:0.42,life:120,r:34,dmg:26,kb:13,kbg:16,ang:66});G.events.push({e:'warn',x:F.x+F.face*165,y:F.y,c:'#ffd040',t:18})}}},
 // 카를로스: 땅에서 해골 마리아치 악단 3명이 솟아나 연주 → 음악에 맞춰 마리골드 꽃잎이 터지며 악단 주변 상대를 묶음 → 마지막 합주에 맞춰 악단 자리마다 대폭발 (앞쪽 정해진 3곳)
 carlos:{name:'죽은 자의 날 카니발',th:'fiesta',len:96,finF:70,inv:[0,74],prop:'guitarPlay',
  kf:kfs([[0,{}],[6,{lean:-6,head:-10,fa1:60,fa2:120,ba1:40,ba2:150}],[12,{lean:6,head:5,fa1:90,fa2:60,ba1:40,ba2:150}],[18,{lean:-6,head:-10,fa1:60,fa2:120,ba1:40,ba2:150}],[24,{lean:6,head:5,fa1:90,fa2:60,ba1:40,ba2:150}],[30,{lean:-6,head:-10,fa1:60,fa2:120,ba1:40,ba2:150}],[36,{lean:6,head:5,fa1:90,fa2:60,ba1:40,ba2:150}],[42,{lean:-6,head:-10,fa1:60,fa2:120,ba1:40,ba2:150}],[48,{lean:6,head:5,fa1:90,fa2:60,ba1:40,ba2:150}],[54,{lean:-6,head:-10,fa1:60,fa2:120,ba1:40,ba2:150}],[64,'bothUp'],[72,'bothUp'],[96,{}]]),hits:[],
  fx:(F,f,G)=>{
   if(f===6){F.s2x=[70,150,230].map(d=>F.x+F.face*d);F.s2y=F.y;for(const [i,x] of F.s2x.entries())G.events.push({e:'calavera',x,y:F.y,i,t:84});G.events.push({e:'txt',x:F.x,y:F.y-66,s:'비바 라 비다!',c:'#ff8a1e'})}
   if(!F.s2x)return;
   if(f>=18&&f<=60&&(f-18)%7===0){F.s2m=F.s2m||[];
    for(const x of F.s2x){G.events.push({e:'marigold',x,y:F.s2y-50});
     for(const T of S2.foes(G,F))if(S2.inZone(T,x-34,F.s2y-110,x+34,F.s2y+8))if(S2.hit(G,F,T,{dmg:3,kb:0,kbg:0,ang:0})){S2.freeze(T,24);if(!F.s2m.includes(T.id))F.s2m.push(T.id)}}}
   if(f===70){const done={};for(const x of F.s2x){G.events.push({e:'goldburst',x,y:F.s2y-40});G.events.push({e:'wave',x,y:F.s2y,r:60,c:'#ff8a1e'});
     for(const T of S2.foes(G,F))if(!done[T.id]&&S2.inZone(T,x-44,F.s2y-130,x+44,F.s2y+10)){done[T.id]=1;T.frz=0;if(S2.hit(G,F,T,{dmg:24,kb:13,kbg:16,ang:70,sfin:1}))S2.fin(G,T.x,T.y-30,'fiesta','피에스타!!')}}
    F.s2x=null;F.s2m=null}}},
 // 조프: 앞쪽에 블랙홀을 열어 화면의 모든 상대를 빨아들임 → 블랙홀 안에서 빙글빙글 돌며 계속 맞음 → 초신성 폭발로 날려버림 (정해진 위치에 열림)
 zorp:{name:'블랙홀 초신성',th:'void',len:104,finF:84,inv:[0,86],
  kf:kfs([[0,{}],[6,{lean:-6,head:-12,fa1:100,fa2:90,ba1:-100,ba2:-90}],[70,{lean:-6,head:-12,fa1:100,fa2:90,ba1:-100,ba2:-90}],[78,'bothUp'],[90,'bothUp'],[104,{}]]),hits:[],
  fx:(F,f,G)=>{
   if(f===8){F.s2x=[F.x+F.face*170,F.y-70];G.events.push({e:'bhole',x:F.s2x[0],y:F.s2x[1],t:84});G.events.push({e:'txt',x:F.x,y:F.y-62,s:'우주의 끝으로~',c:'#c8a0ff'})}
   if(!F.s2x)return;const [hx,hy]=F.s2x;
   if(f>=14&&f<80){F.s2m=F.s2m||[];
    for(const T of S2.foes(G,F)){if(F.s2m.includes(T.id))continue;if(T.inv>0)continue;const dx=hx-T.x,dy=hy-(T.y-24),d=Math.hypot(dx,dy);
     if(d<34){if(T.ctr>0){T.ctr=0;T.inv=Math.max(T.inv,20);shieldStun(G,T,F);continue}F.s2m.push(T.id);continue}
     if(d<420){const k=Math.min(d,(f<40?3.2:5))/d;T.x+=dx*k;if(!T.gr||dy<-30)T.y+=dy*k*0.8}}
    for(const [i,id] of F.s2m.entries()){const T=G.fighters.find(q=>q.id===id);if(!T||T.st==='dead')continue;const a=f*0.35+i*2.1;S2.freeze(T,10);T.x=hx+Math.cos(a)*14;T.y=hy+24+Math.sin(a)*10;
     if(f%8===0)applyHit(G,F,T,{dmg:3,kb:0,kbg:0,ang:0},F.face,T.x,T.y-26);S2.freeze(T,10)}}
   if(f===84){G.events.push({e:'nova',x:hx,y:hy});for(const T of S2.foes(G,F)){const d=Math.hypot(T.x-hx,(T.y-24)-hy);if(d<130||(F.s2m||[]).includes(T.id)){T.frz=0;if(S2.hit(G,F,T,{dmg:24,kb:13.5,kbg:16,ang:65,sfin:1}))S2.fin(G,hx,hy,'void','초신성!!')}}
    F.s2x=null;F.s2m=null}}},
 // 웨이룽: 금빛 용이 뒤쪽 하늘에서 나타나 앞쪽을 물결치듯 휩쓸고 지나감(정해진 길) → 용에 휘감긴 상대는 같이 끌려가며 계속 맞고, 마지막에 하늘에서 폭죽이 터져 날아감
 wei:{name:'천룡 강림',th:'dragon',len:100,finF:84,inv:[0,86],prop:'staff',
  kf:kfs([[0,{}],[6,'bothUp'],[16,{lean:20,fa1:100,fa2:90,ba1:90,ba2:85,fl1:40,fl2:-10,bl1:-40,bl2:-30}],[74,{lean:20,fa1:100,fa2:90,ba1:90,ba2:85,fl1:40,fl2:-10,bl1:-40,bl2:-30}],[82,'bothUp'],[92,'bothUp'],[100,{}]]),hits:[],
  fx:(F,f,G)=>{
   if(f===6){F.s2x=[F.x,F.y,F.face];G.events.push({e:'dragon',id:F.id,x:F.x,y:F.y,d:F.face,t:80});G.events.push({e:'txt',x:F.x,y:F.y-66,s:'용이여, 내려오라!',c:'#ffd040'})}
   if(!F.s2x)return;const [x0,gy,d]=F.s2x;
   if(f>=14&&f<76){const hp=weiDragonAt(x0,gy,d,f-6);F.s2m=F.s2m||[];
    for(const T of S2.foes(G,F))if(!F.s2m.includes(T.id)&&S2.inZone(T,hp.x-30,hp.y-30,hp.x+30,hp.y+30)){if(S2.hit(G,F,T,{dmg:4,kb:0,kbg:0,ang:0})){S2.freeze(T,12);F.s2m.push(T.id)}}
    for(const [i,id] of F.s2m.entries()){const T=G.fighters.find(q=>q.id===id);if(!T||T.st==='dead')continue;const bp=weiDragonAt(x0,gy,d,f-6-6-i*4);S2.freeze(T,12);T.x+=(bp.x-T.x)*0.35;T.y+=((bp.y+20)-T.y)*0.35;
     if(f%9===0)applyHit(G,F,T,{dmg:3,kb:0,kbg:0,ang:0},d,T.x,T.y-26);S2.freeze(T,12)}}
   if(f===84){const hp=weiDragonAt(x0,gy,d,70);G.events.push({e:'fwork',x:hp.x,y:hp.y-40,big:1});
    for(const T of S2.foes(G,F)){if(!(F.s2m||[]).includes(T.id)&&!S2.inZone(T,hp.x-70,hp.y-110,hp.x+70,hp.y+60))continue;T.frz=0;if(S2.hit(G,F,T,{dmg:24,kb:13.5,kbg:16,ang:68,sfin:1},d))S2.fin(G,T.x,T.y-30,'dragon','하오!!')}
    F.s2x=null;F.s2m=null}}},
 // 라주: 조명이 켜지며 백댄서 5명이 앞쪽에 한 줄로 나타나 칼군무(다리 차기가 파도처럼 앞뒤로 지나감) → 차기에 맞은 상대는 춤에 휘말려 묶임 → 마지막 단체 포즈와 함께 꽃잎·색 가루 대폭발 (앞쪽 정해진 자리)
 raju:{name:'뮤지컬 피날레',th:'bolly',len:100,finF:80,inv:[0,82],
  kf:kfs([[0,{}],[6,{lean:-6,head:-10,fa1:150,fa2:190,ba1:-150,ba2:-190,fl1:20,bl1:-20}],[14,{lean:6,fa1:100,fa2:150,ba1:-100,ba2:-150,fl1:60,fl2:0,bl1:-20}],[22,{lean:-6,head:-10,fa1:150,fa2:190,ba1:-150,ba2:-190,fl1:20,bl1:-20}],[30,{lean:6,fa1:100,fa2:150,ba1:-100,ba2:-150,fl1:60,fl2:0,bl1:-20}],[38,{lean:-6,head:-10,fa1:150,fa2:190,ba1:-150,ba2:-190,fl1:20,bl1:-20}],[46,{lean:6,fa1:100,fa2:150,ba1:-100,ba2:-150,fl1:60,fl2:0,bl1:-20}],[54,{lean:-6,head:-10,fa1:150,fa2:190,ba1:-150,ba2:-190,fl1:20,bl1:-20}],[62,{lean:6,fa1:100,fa2:150,ba1:-100,ba2:-150,fl1:60,fl2:0,bl1:-20}],[72,{lean:-10,head:-12,fa1:130,fa2:140,ba1:-130,ba2:-140,fl1:20,fl2:-10,bl1:-20,bl2:-10}],[100,{}]]),hits:[],
  fx:(F,f,G)=>{
   if(f===6){F.s2x=[60,120,180,240,300].map(dx=>F.x+F.face*dx);F.s2y=F.y;G.events.push({e:'dancers',id:F.id,xs:F.s2x,y:F.y,d:F.face,t:92});G.events.push({e:'txt',x:F.x,y:F.y-66,s:'레츠 댄스~!',c:'#ff5ac8'})}
   if(!F.s2x)return;
   // 차기 파도: 가까운 댄서→먼 댄서→다시 가까운 쪽 (6프레임마다 한 명씩)
   if(f>=16&&f<=70&&(f-16)%6===0){const k=(f-16)/6,i=k<5?k:8-k;if(i>=0&&i<5){const x=F.s2x[i];F.s2m=F.s2m||[];
     for(const T of S2.foes(G,F))if(S2.inZone(T,x-30,F.s2y-80,x+30,F.s2y+8))if(S2.hit(G,F,T,{dmg:3,kb:0,kbg:0,ang:0})){S2.freeze(T,20);if(!F.s2m.includes(T.id))F.s2m.push(T.id)}}}
   if(f===80){const done={};for(const x of F.s2x){G.events.push({e:'holi',x,y:F.s2y-40,big:1});
     for(const T of S2.foes(G,F))if(!done[T.id]&&(S2.inZone(T,x-34,F.s2y-120,x+34,F.s2y+10)||(F.s2m||[]).includes(T.id))){done[T.id]=1;T.frz=0;if(S2.hit(G,F,T,{dmg:24,kb:13,kbg:16,ang:70,sfin:1}))S2.fin(G,T.x,T.y-30,'bolly','피날레!!')}}
    F.s2x=null;F.s2m=null}}},
 // 솜차이: 밀어차기로 잡고 목 잡기 무릎 3연타 → 회전 팔꿈치 → 상대 허벅지를 밟고 뛰어올라 턱에 날아 무릎
 somchai:{name:'무에타이 킹',th:'muay',len:96,finF:64,inv:[0,72],tip:'fk',
  kf:kfs([[0,{}],[4,'wind'],[8,{lean:-10,fl1:95,fl2:-5,fa1:40,fa2:100}],[16,'knee'],[20,'wind'],[22,'knee'],[26,'wind'],[28,'knee'],[32,'wind'],[34,'knee'],[40,{flip:1,lean:10,fa1:-30,fa2:-60,ba1:20,ba2:60}],[44,'elbow'],[52,{lean:-8,fl1:60,fl2:-90,bl1:-20,bl2:-40,fa1:60,fa2:120,ba1:-40,ba2:-20}],[58,'knee'],[64,{lean:-20,fa1:160,fa2:190,ba1:-150,ba2:-180,fl1:140,fl2:-40,bl1:-40,bl2:-60}],[80,'knee'],[96,{}]]),
  whiff:{at:15,lag:40},hits:[HB(5,13,0,-50,58,50,4,0,0,0,{g:1,lock:[24,-2]})],
  fx:(F,f,G)=>{if(f===4)F.vx=8*F.face;let T=S2.lockT(G,F);
   if(T){F.vx*=0.4;if(f===22||f===28||f===34){applyHit(G,F,T,{dmg:5,kb:0,kbg:0,ang:0,lock:[16,-2]},F.face,T.x,T.y-30);G.events.push({e:'sth',th:'muay',x:T.x,y:T.y-30})}
    if(f===44){applyHit(G,F,T,{dmg:6,kb:0,kbg:0,ang:0,lock:[18,-2]},F.face,T.x,T.y-36);G.events.push({e:'sth',th:'muay',x:T.x,y:T.y-36});G.events.push({e:'txt',x:T.x,y:T.y-64,s:'차이요!',c:'#ffd0a0'})}
    if(f===50){F.s2t=T.id;S2.freeze(T,30);F.vy=-9.5;F.gr=false;F.vx=0}}
   if(f>50&&F.s2t!==undefined){T=G.fighters.find(q=>q.id===F.s2t);if(!T)return;F.vx=(T.x-F.face*14-F.x)*0.3;
    if(f===64){T.frz=0;applyHit(G,F,T,{dmg:26,kb:13.5,kbg:17,ang:86,sfin:1},F.face,T.x,T.y-44);S2.fin(G,T.x,T.y-50,'muay','킹!!');F.s2t=undefined}}}}
};
for(const ch in SUPERS){const M=SUPERS[ch];M.sp2=1;CHARS[ch].moves.sp2=M}
const SP2_INFO={
 andrew:'상대를 붙잡고 불꽃 어퍼컷을 날리며 하늘 높이 솟구친 뒤, 꼭대기에서 땅으로 내리꽂습니다. 땅에 닿는 순간 운석처럼 폭발해요.',
 harin:'붙잡은 상대를 그 자리에 묶어 두고, 좌우로 순간이동하며 분신 발차기 6연타를 퍼부은 뒤 회오리 돌려차기로 날려요.',
 benito:'"맘마미아~!" 하늘에서 거대한 피자가 가장 가까운 상대 머리 위로 떨어집니다. 떨어진 자리 주변이 모두 치즈 폭발에 휘말려요.',
 sergei:'땅을 내리치면 얼음 기둥이 앞으로 줄지어 솟아오르고, 마지막엔 거대한 빙하가 솟구쳐 하늘로 날려버립니다.',
 kimura:'칼집에 손을 얹고 정신을 모은 뒤 화면을 가로지르는 일섬! 지나간 길에 있던 상대는 잠시 멈췄다가 벚꽃과 함께 한꺼번에 베여 날아가요.',
 rodrigo:'상대를 머리 위로 번쩍 들고 앞으로 질주합니다(가는 길의 다른 상대도 들이받아요). 그대로 뛰어올라 파워밤! 착지 충격파가 주변까지 휩쓸어요.',
 george:'우산 손잡이로 상대를 걸면 둘이 티 테이블에 마주 앉습니다. 죠지는 느긋하게 홍차를 한 잔 마시고, 다 마시면 테이블을 확 뒤집어 상대를 크게 날려버려요. (가까이에서 걸어야 해요)',
 cleo:'붕대를 앞으로 길게 던져 맞은 상대를 그 자리에 칭칭 묶습니다(끌어오지 않아요). 하늘에 태양을 불러 묶인 상대에게 태양 레이저를 퍼붓고, 마지막에 폭발시켜요.',
 khalid:'오일 머니 레인의 끝판왕! 앞쪽 넓은 구역에 지폐와 금화가 폭우처럼 쏟아지고, 금괴 3개가 연달아 떨어진 뒤 마지막에 초대형 금괴가 쾅 떨어져요.',
 carlos:'땅에서 해골 마리아치 악단 세 명이 솟아나 연주를 시작합니다. 음악에 맞춰 마리골드 꽃잎이 터지며 악단 주변 상대를 묶고, 마지막 합주에 맞춰 악단 자리마다 대폭발이 일어나요. (앞쪽 정해진 세 곳)',
 zorp:'앞쪽 공중에 블랙홀을 엽니다. 화면의 모든 상대를 빨아들여 블랙홀 안에서 빙글빙글 돌리며 계속 때리고, 마지막에 초신성 폭발로 날려버려요. 블랙홀 가까이 있던 상대도 휘말려요.',
 wei:'뒤쪽 하늘에서 금빛 용이 내려와 앞쪽을 물결치듯 휩쓸고 지나갑니다. 용에 닿은 상대는 용 몸통에 휘감겨 끌려가며 계속 맞고, 마지막에 하늘에서 폭죽이 터지며 날아가요. (용이 지나가는 길은 정해져 있어요)',
 raju:'무대 조명이 켜지며 백댄서 다섯 명이 앞쪽에 한 줄로 나타나 칼군무를 춥니다. 다리 차기가 파도처럼 앞뒤로 지나가며 닿은 상대를 춤에 묶고, 마지막 단체 포즈와 함께 꽃잎과 색 가루가 대폭발해요. (백댄서 자리는 정해져 있어요)',
 somchai:'밀어차기로 잡고 목을 잡은 채 무릎 3연타, 회전 팔꿈치! 그리고 상대 허벅지를 밟고 뛰어올라 턱에 날아 무릎을 꽂아요.'
};
for(const ch in SP2_INFO)if(MOVE_INFO[ch])MOVE_INFO[ch].sp2=SP2_INFO[ch]+' (필살기 게이지 2칸이 모두 차면 필살기 버튼으로 나가요)';
