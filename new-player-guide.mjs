export const lessons={
 zh:[
  ['收齐四种花色','把全部 52 张牌移入四个基础牌位即可获胜。'],
  ['在牌列间移牌','降序排列，红黑交替。可移动单张或排好的牌串。'],
  ['从库存翻牌','需要新牌时点击库存，使用翻出的最上面一张。'],
  ['从 A 收到 K','每个基础牌位按同一花色，从 A 排到 K。']
 ],
 en:[
  ['Collect all four suits','Move all 52 cards to the four foundations to win.'],
  ['Move cards','Build down in alternating colors. Move one card or a sequence.'],
  ['Draw from the stock','Tap the stock for more cards. Play the top face-up card.'],
  ['Start with Aces','Build each foundation in one suit, from Ace to King.']
 ]
};
export function createNewPlayerGuide({eligible,key,context,showLesson,finishLessons}){
 let phase='idle',root=null,lesson=0,raf=0,focusFrame=0;
 const active=()=>!['idle','done'].includes(phase);
 const save=()=>{try{localStorage.setItem(key,'complete');}catch{}};
 function remove(){cancelAnimationFrame(raf);cancelAnimationFrame(focusFrame);document.querySelectorAll('.guide-target').forEach(t=>t.classList.remove('guide-target'));root?.remove();root=null;}
 function spec(){
  const c=context(),en=c.language==='en';
  if(phase==='options')return{step:1,target:'#options',title:en?'Open Options':'打开选项',copy:en?'Change your background and game settings here.':'在这里更换桌布、调整操作设置。',note:''};
  if(phase==='background')return c.screen==='customize'
   ?{step:2,target:'.custom-grid',title:en?'Pick a background':'选择桌布',copy:en?'Tap one to apply it.':'点击桌布即可应用。',note:en?'Saved automatically. Tap outside to skip.':'自动保存；点击空白可跳过。',optional:true}
   :{step:2,target:'[data-action="skins"]',title:en?'Change background':'更换背景',copy:en?'Tap Customize to choose a background.':'点击「换肤」选择桌布。',note:en?'Optional. Tap outside to skip.':'非必选，点击空白可跳过。',optional:true};
  if(phase==='back')return{step:3,target:c.screen==='customize'?'[data-action="customize-back"]':'[data-action="settings-back"]',title:en?(c.screen==='customize'?'Go back':'Back to game'):(c.screen==='customize'?'返回上一级':'回到牌桌'),copy:en?(c.screen==='customize'?'Tap Back to return to Options.':'Tap Back to return to your game.'):(c.screen==='customize'?'点击返回，回到设置。':'点击返回，继续了解残局。'),note:en?(c.screen==='customize'?'Your choice is saved.':'Your deal stays the same.'):(c.screen==='customize'?'桌布已自动保存。':'返回不会重新发牌。')};
  if(phase==='endgame')return{step:4,target:'.bottom [data-play-mode="endgame"]',title:en?'Try Endgame':'试试残局',copy:en?'Solve a preset deal. Clear all four suits to win.':'从预设牌面继续解局，收齐四种花色即可通关。',note:en?'Tap the trophy. Your Classic Game stays saved.':'点击奖杯进入当前关，普通牌局进度保留。'};
  if(phase==='endgame-tip')return{step:4,target:'.metrics',title:en?'Endgame Challenge':'开始残局挑战',copy:en?'Clear all four suits to advance. Unlimited hints and undos.':'收齐四种花色进入下一关，提示与撤销不限次数。',note:en?'Re-entering restarts this level.':'退出再进入，本关会从头开始。',button:en?'Learn the rules':'学习移牌规则'};
 }

 function render(){
  if(!active()||phase==='lesson')return;
  remove();const s=spec();if(!s)return;
  root=document.createElement('div');root.id='new-player-guide';root.dataset.phase=phase;
  root.innerHTML='<svg class="guide-spotlight" aria-hidden="true"><path class="guide-shade" fill-rule="evenodd"></path><path class="guide-highlight"></path></svg><section class="guide-coach" role="dialog" aria-modal="false" aria-labelledby="guide-title" aria-describedby="guide-copy"><div class="guide-step">'+(context().language==='en'?'Quick tour':'功能引导')+' <b>'+s.step+' / 4</b></div><h2 id="guide-title">'+s.title+'</h2><p id="guide-copy">'+s.copy+'</p>'+(s.note?'<p class="guide-note">'+s.note+'</p>':'')+(s.button?'<button class="guide-continue" data-guide-continue>'+s.button+'</button>':'')+'</section>';
  document.body.append(root);position();
  focusFrame=requestAnimationFrame(()=>{const t=document.querySelector(s.target);const focus=s.button?root.querySelector('button'):t?.matches('button')?t:t?.querySelector('button:not(:disabled)');focus?.focus({preventScroll:true});});
 }
 function position(){
  if(!root)return;const s=spec(),target=document.querySelector(s.target);if(!target)return;
  const w=innerWidth,h=innerHeight,pad=3,style=getComputedStyle(target),scale=target.offsetWidth?target.getBoundingClientRect().width/target.offsetWidth:1;
  let r=target.getBoundingClientRect();
  const radius=(value,size)=>value.endsWith('%')?parseFloat(value)*size/100:parseFloat(value)*scale||0;
  let corners=['borderTopLeftRadius','borderTopRightRadius','borderBottomRightRadius','borderBottomLeftRadius'].map(name=>{const values=style[name].split(' ');return[radius(values[0],r.width),radius(values[1]||values[0],r.height)];});
  if(target.matches('[data-action=settings-back],[data-action=customize-back]'))corners=Array.from({length:4},()=>[r.width/2,r.height/2]);
  const capsule=target.parentElement.closest('.capsule'),wide=document.documentElement.dataset.layout==='wide';
  if(capsule&&!(wide&&target.closest('.bottom'))){
   const p=capsule.getBoundingClientRect(),buttons=[...capsule.querySelectorAll(':scope > button')],first=buttons[0]===target,last=buttons.at(-1)===target;
   const left=first?p.left:r.left,right=last?p.right:r.right;
   r={left,right,top:p.top,bottom:p.bottom,width:right-left,height:p.height};
   const round=p.height/2;corners=[[first?round:0,first?round:0],[last?round:0,last?round:0],[last?round:0,last?round:0],[first?round:0,first?round:0]];
  }
  // Expand the actual control contour slightly, keeping its ellipse or end cap.
  const left=Math.max(1,r.left-pad),top=Math.max(1,r.top-pad),right=Math.min(w-1,r.right+pad),bottom=Math.min(h-1,r.bottom+pad),rw=right-left,rh=bottom-top;
  corners=corners.map(([x,y])=>[x?x+pad:pad,y?y+pad:pad]);
  const factor=Math.min(1,rw/(corners[0][0]+corners[1][0]),rw/(corners[3][0]+corners[2][0]),rh/(corners[0][1]+corners[3][1]),rh/(corners[1][1]+corners[2][1]));
  const [[tlx,tly],[trx,try_],[brx,bry],[blx,bly]]=corners.map(c=>c.map(n=>n*factor));
  const hole='M '+(left+tlx)+' '+top+' H '+(right-trx)+' A '+trx+' '+try_+' 0 0 1 '+right+' '+(top+try_)+' V '+(bottom-bry)+' A '+brx+' '+bry+' 0 0 1 '+(right-brx)+' '+bottom+' H '+(left+blx)+' A '+blx+' '+bly+' 0 0 1 '+left+' '+(bottom-bly)+' V '+(top+tly)+' A '+tlx+' '+tly+' 0 0 1 '+(left+tlx)+' '+top+' Z';
  const spotlight=root.querySelector('.guide-spotlight');spotlight.setAttribute('viewBox','0 0 '+w+' '+h);
  root.querySelector('.guide-shade').setAttribute('d','M 0 0 H '+w+' V '+h+' H 0 Z '+hole);
  root.querySelector('.guide-highlight').setAttribute('d',hole);target.classList.add('guide-target');
  const coach=root.querySelector('.guide-coach'),cw=Math.min(w-32,w>=640?350:330);coach.style.width=cw+'px';const ch=coach.getBoundingClientRect().height;
  let x=Math.min(w-cw-16,Math.max(16,(left+right-cw)/2)),y=bottom+18;
  if(w>=640&&left>cw+32){x=Math.max(16,left-cw-22);y=Math.max(16,Math.min(h-ch-16,(top+bottom-ch)/2));}
  else if(y+ch>h-16)y=top-ch-18;
  if(y<16)y=Math.max(16,Math.min(h-ch-16,bottom+12));
  Object.assign(coach.style,{left:x+'px',top:y+'px',maxHeight:(h-32)+'px'});
 }
 function schedule(){cancelAnimationFrame(raf);raf=requestAnimationFrame(position);}
 function startLessons(){remove();phase='lesson';lesson=0;showLesson(lesson);}
 function blank(){if(phase!=='background')return;phase='back';render();}
 function afterTarget(original,target){
  if(phase!==original)return;const c=context();
  if(phase==='options'&&c.screen==='settings')phase='background';
  else if(phase==='background'&&c.screen==='customize'&&target.closest('[data-skin-choice]'))phase='back';
  else if(phase==='back'&&c.screen==='play')phase='endgame';
  else if(phase==='endgame'&&c.screen==='play'&&c.mode==='endgame')phase='endgame-tip';
  render();
 }
 document.addEventListener('click',e=>{
  if(!active())return;
  if(phase==='lesson'){
   if(e.target.closest('[data-action="guide-next"]'))return;
   e.preventDefault();e.stopImmediatePropagation();return;
  }
  if(e.target.closest('[data-guide-continue]')){e.preventDefault();e.stopImmediatePropagation();startLessons();return;}
  if(root?.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();if(e.target.closest('.guide-shade'))blank();return;}
  const s=spec(),target=document.querySelector(s.target);
  if(target?.contains(e.target)){
   if(phase==='endgame-tip'){e.preventDefault();e.stopImmediatePropagation();return;}
   const original=phase,clicked=e.target;setTimeout(()=>afterTarget(original,clicked),0);return;
  }
  e.preventDefault();e.stopImmediatePropagation();if(s.optional)blank();
 },true);
 document.addEventListener('keydown',e=>{
  if(!active())return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(phase==='background')blank();return;}
  if(e.key!=='Tab'||phase==='lesson')return;
  const target=document.querySelector(spec().target),controls=[...(target?.matches('button')?[target]:target?.querySelectorAll('button:not(:disabled)')||[]),...root.querySelectorAll('button')];
  if(!controls.length)return;e.preventDefault();const i=controls.indexOf(document.activeElement),next=(i+(e.shiftKey?-1:1)+controls.length)%controls.length;controls[next].focus();
 },true);
 addEventListener('resize',schedule);addEventListener('scroll',schedule,true);
 return{
  maybeStart(){if(eligible&&phase==='idle'&&context().screen==='play'&&context().mode==='regular'){phase='options';try{localStorage.setItem(key,'in-progress');}catch{}render();}},
  get isBackgroundStep(){return phase==='background';},
  get isLesson(){return phase==='lesson';},
  get isActive(){return active();},
  nextLesson(){if(phase!=='lesson')return;if(++lesson<lessons.zh.length)showLesson(lesson);else{phase='done';save();finishLessons();}},
  position:schedule
 };
}
