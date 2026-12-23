import {legal,cardAt} from './engine.mjs?v=30-modes-4';

// Same destination order as the APK's GameController._firstLegalDestination.
export function tapDestination(state,source){
 if(!state||!source||source.k==='f'||!cardAt(state,source)?.up)return null;
 for(let p=0;p<state.f.length;p++){const target={k:'f',p};if(legal(state,source,target))return target;}
 for(let p=0;p<state.t.length;p++){const target={k:'t',p};if(legal(state,source,target))return target;}
 return null;
}

export function createCardInput({board,app,getState,canInteract,tapEnabled,onStart,onMove,onStock,onRejectedDrop}){
 let gesture=null,flight=null,suppressedClick=null,revision=0;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const scale=()=>app.getBoundingClientRect().width/app.offsetWidth;
 const sourceOf=el=>{try{return JSON.parse(el.dataset.source);}catch{return null;}};
 const sourceElement=a=>board.querySelector(a.k==='t'?`#c-t-${a.p}-${a.i}`:a.k==='w'?'#c-w':`#c-f-${a.p}`);
 function removeFlight(){if(!flight)return;flight.animation?.cancel();for(const [el,visibility]of flight.hidden)el.style.visibility=visibility;flight.layer.remove();flight=null;}
 function cancel(){revision++;if(gesture){try{board.releasePointerCapture(gesture.id);}catch{}gesture=null;}removeFlight();}
 function startFlight(source){
  const first=sourceElement(source);if(!first)return null;
  const elements=source.k==='t'?[...first.parentElement.querySelectorAll('.card')].filter(el=>Number(sourceOf(el)?.i)>=source.i):[first];
  const factor=scale(),origin=app.getBoundingClientRect(),r=first.getBoundingClientRect(),layer=document.createElement('div'),group=document.createElement('div');
  layer.id='card-motion-layer';layer.setAttribute('aria-hidden','true');group.className='card-flight';layer.append(group);
  group.style.cssText=`left:${(r.left-origin.left)/factor}px;top:${(r.top-origin.top)/factor}px;width:${r.width/factor}px;`;
  const hidden=[];
  for(const el of elements){const rect=el.getBoundingClientRect(),clone=el.cloneNode(true);clone.removeAttribute('id');clone.removeAttribute('data-source');clone.removeAttribute('draggable');clone.removeAttribute('aria-label');clone.tabIndex=-1;clone.classList.remove('hinted','selected');clone.style.cssText=`left:0;top:${(rect.top-r.top)/factor}px;width:${rect.width/factor}px;height:${rect.height/factor}px;`;group.append(clone);hidden.push([el,el.style.visibility]);el.style.visibility='hidden';}
  app.append(layer);flight={source,layer,group,hidden,from:r,factor,state:getState(),dx:0,dy:0,animation:null};return flight;
 }
 function destinationPoint(source,target){
  const el=board.querySelector(target.k==='f'?`#f-${target.p}`:`.pile[data-p="${target.p}"]`);if(!el)return null;
  const r=el.getBoundingClientRect();if(target.k!=='t')return{x:r.left,y:r.top};
  const top=el.querySelector('.card:last-child');if(!top)return{x:r.left,y:r.top};
  const tr=top.getBoundingClientRect(),cards=[...el.querySelectorAll('.card')],factor=scale();
  // Match the current tableau compression rather than assuming a screen size.
  let maxOffsets=0;for(const pile of getState().t){let offsets=0;for(const c of pile.slice(0,-1))offsets+=tr.height*(c.up?.30:.17);maxOffsets=Math.max(maxOffsets,offsets);}
  const wide=document.documentElement.dataset.layout==='wide',available=(app.offsetHeight-(wide?256:350))*factor;
  const compression=maxOffsets?Math.min(1,Math.max(.08,(available-tr.height)/maxOffsets)):1;
  const last=getState().t[target.p].at(-1);return{x:tr.left,y:tr.top+tr.height*(last?.up?.30:.17)*compression};
 }
 function settle(target,{shake=false,released=false}={}){
  const f=flight;if(!f)return;const token=++revision,point=target?destinationPoint(f.source,target):null;
  const dx=point?(point.x-f.from.left)/f.factor:0,dy=point?(point.y-f.from.top)/f.factor:0;
  const collecting=target?.k==='f';
  const finish=()=>{if(token!==revision||flight!==f)return;const unchanged=f.state===getState();removeFlight();if(unchanged&&target&&canInteract())onMove({a:f.source,b:target});};
  if(reduced()){finish();return;}
  let frames;
  if(shake){frames=Array.from({length:19},(_,i)=>{const p=i/18;return{transform:`translate(${Math.sin(p*6*Math.PI)*Math.min(7,f.from.width/f.factor*.12)*(1-p)}px,0)`,offset:p};});}
  else{frames=[{transform:`translate(${f.dx}px,${f.dy}px) scale(1)`},...(collecting?[{transform:`translate(${(f.dx+dx)/2}px,${(f.dy+dy)/2}px) scale(1.08)`,offset:.5}]:[]),{transform:`translate(${dx}px,${dy}px) scale(1)`}];}
  f.animation=f.group.animate(frames,{duration:shake?280:released?179:210,easing:collecting?'ease-in-out':'cubic-bezier(.215,.61,.355,1)',fill:'forwards'});
  f.animation.finished.then(finish).catch(()=>{});
 }
 function tap(source){
  if(!tapEnabled()||source.k==='f')return;onStart();const destination=tapDestination(getState(),source);
  if(!startFlight(source))return;settle(destination,{shake:!destination});
 }
 function click(e){
  if(suppressedClick&&performance.now()<suppressedClick.until&&Math.hypot(e.clientX-suppressedClick.x,e.clientY-suppressedClick.y)<8){suppressedClick=null;e.preventDefault();return;}
  suppressedClick=null;if(!canInteract()||flight||gesture)return;
  if(e.target.closest('#stock')){onStart();onStock();return;}
  const card=e.target.closest('[data-source]');if(!card)return;const source=sourceOf(card);if(source&&cardAt(getState(),source)?.up)tap(source);
 }
 function down(e){
  if(!e.isPrimary||e.button!==0||!canInteract()||flight||gesture)return;
  const card=e.target.closest('[data-source]');if(!card||card.disabled)return;
  const source=sourceOf(card);if(!source||source.k==='f'||!cardAt(getState(),source)?.up)return;
  gesture={id:e.pointerId,source,startX:e.clientX,startY:e.clientY,dragging:false};
 }
 function drag(e){
  const g=gesture;if(!g||g.id!==e.pointerId)return;
  if(!canInteract()){cancel();return;}
  const distance=Math.hypot(e.clientX-g.startX,e.clientY-g.startY);
  if(!g.dragging&&distance<(e.pointerType==='touch'?8:5))return;
  if(!g.dragging){onStart();if(!startFlight(g.source)){cancel();return;}g.dragging=true;board.setPointerCapture(e.pointerId);}
  e.preventDefault();flight.dx=(e.clientX-g.startX)/flight.factor;flight.dy=(e.clientY-g.startY)/flight.factor;flight.group.style.transform=`translate(${flight.dx}px,${flight.dy}px)`;
 }
 function up(e){
  const g=gesture;if(!g||g.id!==e.pointerId)return;gesture=null;try{board.releasePointerCapture(e.pointerId);}catch{}
  if(!g.dragging)return;
  e.preventDefault();suppressedClick={until:performance.now()+240,x:e.clientX,y:e.clientY};
  const zone=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-zone]');const target=zone&&board.contains(zone)?{k:zone.dataset.zone,p:Number(zone.dataset.p)}:null;
  if(target&&legal(getState(),g.source,target))settle(target,{released:true});else{onRejectedDrop?.();settle(null,{released:true});}
 }
 board.addEventListener('click',click);
 board.addEventListener('pointerdown',down);
 board.addEventListener('pointermove',drag,{passive:false});
 board.addEventListener('pointerup',up);
 board.addEventListener('pointercancel',e=>{if(gesture?.id===e.pointerId)cancel();});
 board.addEventListener('lostpointercapture',e=>{if(e.target===board&&gesture?.id===e.pointerId)cancel();});
 board.addEventListener('dragstart',e=>{if(e.target.closest('.card'))e.preventDefault();});
 addEventListener('blur',cancel);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
 return{cancel,get busy(){return!!flight||!!gesture?.dragging;}};
}
