// ===== 입력: 키보드/마우스 키 설정 + 모바일 터치 =====
const ACTIONS=[
 ['left','왼쪽 이동',IN.L],['right','오른쪽 이동',IN.R],['up','위 (위 공격 방향)',IN.U],['down','아래 (아래 공격, 길게: 발판 내려가기)',IN.D],
 ['jump','점프 (W/↑와 따로)',IN.J],['attack','공격 (방향 + 공격 = 기술 4개)',IN.AT],['special','필살기',IN.SP],
 ['s1','기술 1 바로 쓰기',IN.A1],['s2','기술 2 바로 쓰기',IN.A2],['s3','기술 3 바로 쓰기',IN.A3],['s4','기술 4 바로 쓰기',IN.A4],['item','아이템칸 사용 (회복제/카운터)',IN.IT],['emote','세레머니 (춤)',IN.EM]
];
const DEFAULT_KEYS={
 p1:{left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],up:['KeyW','ArrowUp'],down:['KeyS','ArrowDown'],jump:['Space',''],attack:['KeyJ','Mouse0'],special:['KeyK','Mouse2'],s1:['Digit1',''],s2:['Digit2',''],s3:['Digit3',''],s4:['Digit4',''],item:['KeyL','KeyQ'],emote:['KeyE','']},
 p2:{left:['ArrowLeft',''],right:['ArrowRight',''],up:['ArrowUp',''],down:['ArrowDown',''],jump:['Numpad0','ShiftRight'],attack:['Numpad1','Period'],special:['Numpad2','Slash'],s1:['',''],s2:['',''],s3:['',''],s4:['',''],item:['Numpad4','Semicolon'],emote:['Numpad3','Comma']}
};
// 2인 대전일 때 1P는 방향키를 쓰지 않는다(2P와 겹침)
let KEYS=JSON.parse(JSON.stringify(DEFAULT_KEYS));
try{const s=JSON.parse(localStorage.getItem('pxKeys3')||'null');if(s&&s.p1&&s.p2){for(const pl of ['p1','p2'])for(const a of ACTIONS)if(Array.isArray(s[pl][a[0]]))KEYS[pl][a[0]]=s[pl][a[0]].slice(0,2)}}catch(_){}
const saveKeys=()=>localStorage.setItem('pxKeys3',JSON.stringify(KEYS));
function keyName(c){
 if(!c)return '-';
 const M={Space:'Space',ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Mouse0:'마우스 왼쪽',Mouse1:'마우스 휠',Mouse2:'마우스 오른쪽',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",ShiftLeft:'왼쪽 Shift',ShiftRight:'오른쪽 Shift',ControlLeft:'왼쪽 Ctrl',ControlRight:'오른쪽 Ctrl',AltLeft:'Alt',Enter:'Enter',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Tab:'Tab'};
 if(M[c])return M[c];if(c.startsWith('Key'))return c.slice(3);if(c.startsWith('Digit'))return c.slice(5);if(c.startsWith('Numpad'))return '숫자패드 '+c.slice(6);return c;
}
const pressedCodes=new Set(),tappedCodes=new Set(); // tapped: 한 프레임보다 짧게 눌린 키도 놓치지 않게
function maskFor(pl,noArrows){
 let m=0;const K=KEYS[pl];
 for(const [id,,bit] of ACTIONS)for(const c of K[id])if(c&&(pressedCodes.has(c)||tappedCodes.has(c))&&!(noArrows&&c.startsWith('Arrow')))m|=bit;
 return m;
}
let rebinding=null;
addEventListener('keydown',e=>{
 if(rebinding){e.preventDefault();finishRebind(e.code==='Escape'?null:e.code==='Backspace'||e.code==='Delete'?'':e.code);return}
 if(document.activeElement&&document.activeElement.tagName==='INPUT')return;
 if(running&&(e.code.startsWith('Arrow')||e.code==='Space'||e.code==='Slash'||e.code==='Quote'))e.preventDefault();
 pressedCodes.add(e.code);if(!e.repeat)tappedCodes.add(e.code);
});
addEventListener('keyup',e=>pressedCodes.delete(e.code));
addEventListener('blur',()=>pressedCodes.clear());
addEventListener('mousedown',e=>{
 if(rebinding){if(e.target.closest&&e.target.closest('.kslot'))return;e.preventDefault();finishRebind('Mouse'+e.button);return}
 if(running&&e.target===cv){pressedCodes.add('Mouse'+e.button);tappedCodes.add('Mouse'+e.button)}
});
addEventListener('mouseup',e=>pressedCodes.delete('Mouse'+e.button));
addEventListener('contextmenu',e=>{if(running||rebinding)e.preventDefault()});

// --- 키 설정 화면 ---
let keyTab='p1';
function renderKeys(){
 const box=$('keyList');box.innerHTML='';
 for(const [id,label] of ACTIONS){
  const row=document.createElement('div');row.className='krow';
  row.innerHTML='<span class="kl">'+label+'</span>';
  for(let i=0;i<2;i++){
   const b=document.createElement('button');b.className='kslot gray';
   const c=KEYS[keyTab][id][i];
   b.textContent=rebinding&&rebinding.id===id&&rebinding.i===i?'키를 누르세요…':keyName(c);
   if(rebinding&&rebinding.id===id&&rebinding.i===i)b.classList.add('wait');
   b.onclick=e=>{e.stopPropagation();rebinding={id,i};renderKeys()};
   row.appendChild(b);
  }
  box.appendChild(row);
 }
 for(const t of document.querySelectorAll('.ktab'))t.classList.toggle('on',t.dataset.t===keyTab);
}
function finishRebind(code){
 const r=rebinding;rebinding=null;
 if(code!==null){
  // 같은 플레이어 안에서 겹치는 키는 지운다 (점프/위처럼 일부러 겹친 기본값은 허용)
  if(code)for(const [id] of ACTIONS)for(let i=0;i<2;i++)if(KEYS[keyTab][id][i]===code&&!(id===r.id&&i===r.i))KEYS[keyTab][id][i]='';
  KEYS[keyTab][r.id][r.i]=code;saveKeys();sfx('ui');
 }
 renderKeys();
}
function openKeys(){keyTab='p1';rebinding=null;renderKeys();show('keys')}

// --- 모바일 터치 ---
// 주 입력이 손가락인 기기만 모바일로 본다 (터치 화면 노트북은 PC로 취급)
const isTouch=matchMedia('(pointer: coarse)').matches&&!matchMedia('(pointer: fine)').matches;
const touch={mask:0,joy:null,btn:{}};
function touchMask(){
 let m=0;const j=touch.joy;
 if(j){const dx=j.x-j.ox,dy=j.y-j.oy;if(dx<-16)m|=IN.L;if(dx>16)m|=IN.R;if(dy<-26)m|=IN.U;if(dy>26)m|=IN.D}
 for(const k in touch.btn)if(touch.btn[k])m|=touch.btn[k];
 m|=touch.tap||0;touch.tap=0; // 아주 짧게 누른 버튼도 놓치지 않게
 return m;
}
// 모바일 기술 단축 버튼 (메뉴에서 켜기/끄기)
// 모바일 조작 방식: 단순(공격 버튼 1개 + 방향) 또는 기술 버튼(기술 1~4 버튼, 공격 버튼 대신)
let skillBtns=localStorage.getItem('pxMobMode')==='skill';
function applySkillBtns(){document.body.classList.toggle('noskill',!skillBtns);const b=$('bSkill');if(b)b.textContent=skillBtns?'🎮 모바일 조작: 기술 버튼 4개':'🎮 모바일 조작: 단순 (공격+방향)'}
function setSkillLabels(ch){const C=CHARS[ch];if(!C)return;for(const b of document.querySelectorAll('.tbtn.sk')){const id=+b.dataset.bit.slice(1);b.textContent=id+'. '+C.moves[id].name}}
function setupTouch(){
 const T=$('touch');if(!isTouch){T.style.display='none';return}
 applySkillBtns();$('bSkill').onclick=()=>{skillBtns=!skillBtns;localStorage.setItem('pxMobMode',skillBtns?'skill':'simple');toast(skillBtns?'기술 버튼 4개로 조작해요 (공격 버튼 대신)':'공격 버튼 하나 + 방향으로 조작해요',2500);applySkillBtns();sfx('ui')};
 const knob=$('knob'),base=$('joyBase');
 const zone=$('joyZone');
 const upd=()=>{const j=touch.joy;if(!j){base.style.display='none';return}
  base.style.display='block';base.style.left=(j.ox-55)+'px';base.style.top=(j.oy-55)+'px';
  let dx=j.x-j.ox,dy=j.y-j.oy;const d=Math.hypot(dx,dy),mx=45;if(d>mx){dx*=mx/d;dy*=mx/d}
  knob.style.transform='translate('+dx+'px,'+dy+'px)'};
 zone.addEventListener('touchstart',e=>{e.preventDefault();const t=e.changedTouches[0];if(!touch.joy){touch.joy={id:t.identifier,ox:t.clientX,oy:t.clientY,x:t.clientX,y:t.clientY};upd();ac()}},{passive:false});
 zone.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(touch.joy&&t.identifier===touch.joy.id){touch.joy.x=t.clientX;touch.joy.y=t.clientY;upd()}},{passive:false});
 const end=e=>{for(const t of e.changedTouches)if(touch.joy&&t.identifier===touch.joy.id){touch.joy=null;upd()}};
 zone.addEventListener('touchend',end);zone.addEventListener('touchcancel',end);
 for(const b of document.querySelectorAll('.tbtn')){
  const bit=IN[b.dataset.bit];
  b.addEventListener('touchstart',e=>{e.preventDefault();touch.btn[b.dataset.bit]=bit;touch.tap=(touch.tap||0)|bit;b.classList.add('on');ac()},{passive:false});
  const off=e=>{e.preventDefault();touch.btn[b.dataset.bit]=0;b.classList.remove('on')};
  b.addEventListener('touchend',off,{passive:false});b.addEventListener('touchcancel',off,{passive:false});
 }
}
