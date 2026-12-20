// ===== 효과음 (WebAudio로 즉석 합성) =====
let AC=null,MUTE=false;
function ldVol(k,d){const v=parseInt(typeof localStorage!=='undefined'?localStorage.getItem(k):'',10);return isNaN(v)?d:Math.max(0,Math.min(100,Math.round(v/5)*5))}
let VOL_BGM=ldVol('pxVolBgm',40),VOL_SFX=ldVol('pxVolSfx',100);
const LOBBY_K=0.55,SFX_K=0.7; // 로비 음악과 효과음 기본 크기 (바 100%일 때 실제 크기 비율)
function setVol(kind,v){v=Math.max(0,Math.min(100,Math.round(v/5)*5));if(kind==='bgm'){VOL_BGM=v;if(BGM)BGM.volume=v/100*LOBBY_K;if(BAT)BAT.volume=v/100*LOBBY_K*0.5;bgmUpdate()}else VOL_SFX=v;try{localStorage.setItem(kind==='bgm'?'pxVolBgm':'pxVolSfx',v)}catch(e){}return v}
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();loadSounds()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
// 녹음된 효과음 (sounds 폴더). 못 불러오면 합성음으로 대신함
const SND={},SND_FILES={attack:'attack',fight:'fight',ko:'ko',ready:'ready',sp:'ultimate_skill',ui1:'ui_click1.wav',ui2:'ui_click2.wav',pick:'get_item'};
function loadSounds(){if(!AC||loadSounds.done)return;loadSounds.done=1;
 for(const k in SND_FILES)fetch('sounds/'+SND_FILES[k]+(SND_FILES[k].includes('.')?'':'.mp3')).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))).then(buf=>{SND[k]=buf}).catch(()=>{})}
function playS(k,vol){const a=ac();if(!a)return true;if(MUTE||!VOL_SFX)return true;if(!SND[k])return false;
 const s=a.createBufferSource(),g=a.createGain();s.buffer=SND[k];g.gain.value=(vol||1)*VOL_SFX/100*SFX_K;s.connect(g);g.connect(a.destination);s.start();return true}
// 로비/대기실 배경 음악 (반복) + 게임 중 전투 음악 (랜덤, 끝나면 다시 랜덤)
const HAS_AUDIO=typeof Audio!=='undefined';
const BGM=HAS_AUDIO?new Audio('sounds/lobby_bgm.mp3'):null;if(BGM){BGM.loop=true;BGM.volume=VOL_BGM/100*LOBBY_K;BGM.preload='auto'}
const BAT_N=5,BAT=HAS_AUDIO?new Audio():null;let batLast=-1;
function batNext(){if(!BAT)return;let i=Math.floor(Math.random()*BAT_N);if(BAT_N>1&&i===batLast)i=(i+1+Math.floor(Math.random()*(BAT_N-1)))%BAT_N;batLast=i;BAT.src='sounds/battle_bgm'+(i+1)+'.mp3';BAT.volume=VOL_BGM/100*LOBBY_K*0.5} // 게임 중 음악은 로비 음악의 절반 크기
if(BAT){BAT.addEventListener('ended',()=>{batNext();bgmUpdate()})}
let bgmWant=false; // false | 'lobby'(true) | 'battle'
function bgmUpdate(want){if(want!==undefined){const w=want===true?'lobby':want;if(w==='battle'&&bgmWant!=='battle')batNext();bgmWant=w}
 if(!BGM)return;const on=!MUTE&&VOL_BGM>0,cur=bgmWant==='battle'?BAT:bgmWant?BGM:null;
 for(const el of [BGM,BAT])if(el&&el!==cur&&!el.paused)el.pause();
 if(cur&&on){const p=cur.play();if(p&&p.catch)p.catch(()=>sndTip(true))}else{if(cur)cur.pause();sndTip(false)}}
function sndTip(on){const e=typeof document!=='undefined'&&document.getElementById('sndTip');if(e)e.classList.toggle('on',!!on)}
for(const el of [BGM,BAT])if(el)el.addEventListener('playing',()=>sndTip(false));
if(typeof window!=='undefined'){const kick=()=>{sndTip(false);ac();bgmUpdate()};addEventListener('pointerdown',kick);addEventListener('keydown',kick);addEventListener('touchstart',kick)}
function tone(type,f0,f1,dur,vol,delay){
 const a=ac();if(!a||MUTE||!VOL_SFX)return;vol*=VOL_SFX/100*SFX_K;const t=a.currentTime+(delay||0);
 const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+0.02);
}
const NOISE={};
function noise(dur,vol,freq,delay){
 const a=ac();if(!a||MUTE||!VOL_SFX)return;vol*=VOL_SFX/100*SFX_K;const t=a.currentTime+(delay||0);
 const key=Math.round(dur*50);let buf=NOISE[key];if(!buf){const n=Math.floor(a.sampleRate*dur);buf=a.createBuffer(1,n,a.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);NOISE[key]=buf} // 잡음 버퍼는 한 번 만들고 재사용
 const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=buf;f.type='lowpass';f.frequency.value=freq;g.gain.value=vol;s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);
}
let lastHit=0;
function sfx(k,p){
 if(typeof window==='undefined')return;
 const now=performance.now();
 switch(k){
  case 'hit':if(now-lastHit<30)return;lastHit=now;noise(0.08+p*0.01,0.25+Math.min(0.3,p*0.02),1200+p*200);tone('square',180+p*10,50,0.08+p*0.008,0.12);break;
  case 'ko':playS('ko',1.4);noise(0.5,0.55,2500);noise(0.9,0.7,700,0.02);tone('sawtooth',400,40,0.6,0.2);tone('sine',140,28,0.9,0.6);tone('square',90,30,0.7,0.12,0.04);break; // 강렬한 KO: 샘플 + 폭발음 + 저음 붐
  case 'jump':tone('square',260,520,0.08,0.05);break;
  case 'boing':tone('triangle',500,120,0.25,0.15);tone('square',90,60,0.2,0.08);break;
  case 'sp':if(playS('sp'))break;tone('sawtooth',200,900,0.35,0.1);tone('square',300,1200,0.35,0.06,0.05);break;
  case 'fight':if(playS('fight'))break;tone('square',523,523,0.1,0.08);tone('square',784,784,0.18,0.08,0.1);break;
  case 'attack':if(now-(sfx.la||0)<40)return;sfx.la=now;if(!playS('attack',0.6))noise(0.05,0.12,3000);break;
  case 'ready':if(!playS('ready',0.5))tone('square',523,1046,0.15,0.04);break;
  case 'boom':noise(0.6,0.6,900);tone('sine',120,30,0.6,0.5);break;
  case 'pick':if(playS('pick',0.8))break;tone('square',700,1400,0.08,0.05);tone('square',1050,1600,0.08,0.04,0.06);break;
  case 'laser':noise(0.1,0.25,6000);tone('sawtooth',1800,200,0.25,0.12);tone('square',900,120,0.3,0.06,0.02);break;
  case 'shot':noise(0.12,0.4,4000);tone('square',300,60,0.1,0.12);break;
  case 'shield':tone('sine',900,300,0.3,0.12);tone('square',1400,700,0.15,0.05);break;
  case 'heal':tone('triangle',520,780,0.15,0.1);tone('triangle',780,1170,0.2,0.08,0.12);break;
  case 'sp2':playS('sp',1);tone('sawtooth',120,900,0.6,0.12);tone('square',240,1800,0.5,0.06,0.1);noise(0.5,0.3,3000,0.05);break;
  case 'sfin':noise(0.9,0.8,1200);tone('sine',90,25,1.0,0.7);tone('sawtooth',600,40,0.8,0.2);tone('square',1200,200,0.4,0.08,0.05);break;
  case 'ui':if(now-(sfx.lu||0)<60)return;sfx.lu=now;if(!playS(Math.random()<0.5?'ui1':'ui2'))tone('square',660,880,0.05,0.05);break; // 버튼 소리 2개 중 랜덤
 }
}
