// Icons follow the represented mode, because the existing two game buttons swap labels.
const icons={
regular:`<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><defs><linearGradient id="nav-card-paper" x2="0" y2="1"><stop stop-color="#fff8df"/><stop offset="1" stop-color="#e9d59c"/></linearGradient></defs><rect x="5" y="12" width="23" height="30" rx="3" transform="rotate(-17 16 27)" fill="url(#nav-card-paper)" stroke="#b78d39" stroke-width="1.5"/><rect x="21" y="11" width="22" height="30" rx="3" transform="rotate(16 32 26)" fill="url(#nav-card-paper)" stroke="#b78d39" stroke-width="1.5"/><rect x="13" y="5" width="23" height="33" rx="3" fill="url(#nav-card-paper)" stroke="#cda74e" stroke-width="1.5"/><path d="M24.5 14c-2.5 3.6-6.8 5.6-6.8 9.1 0 4 4.1 4.7 6.8 2.4 2.7 2.3 6.8 1.6 6.8-2.4 0-3.5-4.3-5.5-6.8-9.1Z" fill="#153e2b" stroke="none"/><path d="m24.5 24-3 7h6z" fill="#153e2b" stroke="none"/><path d="m17 9 1 2-1 2-1-2z" fill="#af1f27" stroke="none"/></svg>`,
endgame:`<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><defs><linearGradient id="nav-cup-gold" x2=".8" y2="1"><stop stop-color="#fff0ae"/><stop offset=".5" stop-color="#e8ba4e"/><stop offset="1" stop-color="#ae751d"/></linearGradient></defs><path d="M12 10H5v7c0 7 6 10 12 10M36 10h7v7c0 7-6 10-12 10" fill="none" stroke="#edc969" stroke-width="3" stroke-linejoin="round"/><path d="M12 6h24v12c0 8-4.5 13-12 13S12 26 12 18Z" fill="url(#nav-cup-gold)" stroke="#ffe7a2" stroke-width="1.2"/><path d="M21 30h6v8h-6zM15 39h18v4H15z" fill="url(#nav-cup-gold)" stroke="#f6d588" stroke-width="1.2"/><path d="m24 12 5 7-5 7-5-7z" fill="#a81923" stroke="#ffe9a0" stroke-width="1"/></svg>`
};
export function updateModeNavigation(mode,language='zh'){
 document.getElementById('app').dataset.mode=mode;
 const other=mode==='endgame'?'regular':'endgame',center=mode==='endgame'?'endgame':'regular';
 for(const[id,represented]of [['regular',other],['daily','daily'],['menu',center]]){
  const button=document.getElementById(id),active=represented===mode;
  button.dataset.playMode=represented;button.classList.toggle('mode-active',active);button.setAttribute('aria-pressed',String(active));
  if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');
  if(id!=='daily'){
   let icon=button.querySelector('.play-mode-icon');
   if(!icon){icon=document.createElement('span');icon.className='play-mode-icon';icon.setAttribute('aria-hidden','true');button.prepend(icon);}
   if(icon.dataset.icon!==represented){icon.innerHTML=icons[represented];icon.dataset.icon=represented;}
  }
 }
 document.querySelector('.bottom').setAttribute('aria-label',language==='en'?'Game modes, current: '+({regular:'Classic Game',endgame:'Endgame',daily:'Daily Challenge'}[mode]):mode==='endgame'?'玩法切换，当前为残局':mode==='daily'?'玩法切换，当前为每日挑战':'玩法切换，当前为牌局');
}
export function acknowledgeModeSwitch(mode,detail='',language='zh'){
 const feedback=document.getElementById('mode-feedback');
 feedback.textContent=(language==='en'?({endgame:'Endgame',daily:'Daily Challenge',regular:'Classic Game'}[mode]):(mode==='endgame'?'已切换到残局':mode==='daily'?'每日挑战':'已切换到牌局'))+detail;
 feedback.hidden=false;clearTimeout(acknowledgeModeSwitch.timer);
 acknowledgeModeSwitch.timer=setTimeout(()=>{feedback.hidden=true;},1600);
}

// Traveling icons use a shared layer, above opaque button materials. Their
// original buttons stay in place and respond immediately throughout the move.
let activeMotion=[],flying=[];
export function cancelModeNavigationMotion(){
 for(const animation of activeMotion)animation.cancel();activeMotion=[];
 for(const flight of flying){flight.target.style.visibility=flight.originalVisibility;flight.element.remove();}
 flying=[];document.getElementById('mode-motion-layer')?.remove();
}
export function runModeNavigation(action){
 const before=new Map(),wasPlaying=!document.getElementById('stage').hidden;
 if(wasPlaying)for(const icon of document.querySelectorAll('.bottom .play-mode-icon')){
  const flight=flying.find(f=>f.mode===icon.dataset.icon),visible=flight?.element||icon;
  before.set(icon.dataset.icon,{rect:visible.getBoundingClientRect(),opacity:getComputedStyle(visible).opacity});
 }
 cancelModeNavigationMotion();action();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const playing=!document.getElementById('stage').hidden,timing={duration:220,easing:'cubic-bezier(.16,1,.3,1)'};
 if(playing){
  const app=document.getElementById('app'),appRect=app.getBoundingClientRect(),scale=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui-scale'))||1;
  let layer;
  for(const icon of document.querySelectorAll('.bottom .play-mode-icon')){
   const old=before.get(icon.dataset.icon),next=icon.getBoundingClientRect();
   if(!old?.rect.width||!next.width)continue;
   const x=(old.rect.x+old.rect.width/2-next.x-next.width/2)/scale,y=(old.rect.y+old.rect.height/2-next.y-next.height/2)/scale;
   if(Math.abs(x)+Math.abs(y)<1)continue;
   if(!layer){layer=document.createElement('div');layer.id='mode-motion-layer';layer.setAttribute('aria-hidden','true');app.append(layer);}
   const clone=icon.cloneNode(true),originalVisibility=icon.style.visibility,targetOpacity=getComputedStyle(icon).opacity;
   clone.classList.add('mode-motion-icon');clone.style.cssText='left:'+((next.x-appRect.x)/scale)+'px;top:'+((next.y-appRect.y)/scale)+'px;width:'+(next.width/scale)+'px;height:'+(next.height/scale)+'px;';
   layer.append(clone);icon.style.visibility='hidden';
   const flight={mode:icon.dataset.icon,element:clone,target:icon,originalVisibility};flying.push(flight);
   const animation=clone.animate([{transform:'translate('+x+'px,'+y+'px) scale('+(old.rect.width/next.width)+','+(old.rect.height/next.height)+')',opacity:old.opacity},{transform:'none',opacity:targetOpacity}],timing);
   activeMotion.push(animation);
   animation.finished.then(()=>{if(!flying.includes(flight))return;icon.style.visibility=originalVisibility;clone.remove();flying=flying.filter(f=>f!==flight);if(!flying.length)layer.remove();}).catch(()=>{});
  }
  activeMotion.push(document.getElementById('board').animate([{opacity:.56},{opacity:1}],{duration:180,easing:'ease-out'}));
  for(const label of document.querySelectorAll('.mode-label'))activeMotion.push(label.animate([{opacity:.45},{opacity:1}],{duration:160,easing:'ease-out'}));
 }else activeMotion.push(document.getElementById('pages').animate([{opacity:.7},{opacity:1}],{duration:160,easing:'ease-out'}));
}

export function setCurvedModeLabel(label){
 const span=document.querySelector('#menu .mode-label');
 if(span.dataset.curvedLabel===label&&span.querySelector('textPath'))return;
 span.dataset.curvedLabel=label;span.classList.add('curved-label');
 span.innerHTML='<svg viewBox="0 0 84 84" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><path id="current-mode-label-arc" d="M 10 58 Q 42 82 74 58"/></defs><text><textPath href="#current-mode-label-arc" startOffset="50%" text-anchor="middle">'+label+'</textPath></text></svg>';
}
