// ===== 효과음 (WebAudio로 즉석 합성) =====
let AC=null,MUTE=false;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(type,f0,f1,dur,vol,delay){
 const a=ac();if(!a||MUTE)return;const t=a.currentTime+(delay||0);
 const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+0.02);
}
function noise(dur,vol,freq,delay){
 const a=ac();if(!a||MUTE)return;const t=a.currentTime+(delay||0);
 const n=Math.floor(a.sampleRate*dur),buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
 const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=buf;f.type='lowpass';f.frequency.value=freq;g.gain.value=vol;s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);
}
let lastHit=0;
function sfx(k,p){
 if(typeof window==='undefined')return;
 const now=performance.now();
 switch(k){
  case 'hit':if(now-lastHit<30)return;lastHit=now;noise(0.08+p*0.01,0.25+Math.min(0.3,p*0.02),1200+p*200);tone('square',180+p*10,50,0.08+p*0.008,0.12);break;
  case 'ko':noise(0.5,0.4,2500);tone('sawtooth',400,40,0.6,0.15);break;
  case 'jump':tone('square',260,520,0.08,0.05);break;
  case 'boing':tone('triangle',500,120,0.25,0.15);tone('square',90,60,0.2,0.08);break;
  case 'sp':tone('sawtooth',200,900,0.35,0.1);tone('square',300,1200,0.35,0.06,0.05);break;
  case 'fight':tone('square',523,523,0.1,0.08);tone('square',784,784,0.18,0.08,0.1);break;
  case 'ui':tone('square',660,880,0.05,0.05);break;
 }
}
