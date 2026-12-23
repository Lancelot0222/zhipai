import {cards,modes,trajectory} from './victory-paths.mjs';
import {createVictoryPicker} from './victory-randomizer.mjs';

// An interruptible overlay; it never changes cards, score, or completion state.
export function createVictoryMotion({app,cardHTML,storage,storageKey='solitaire-victory-shuffle-v2',reduced=matchMedia('(prefers-reduced-motion: reduce)')}){
 const store={getItem:()=>storage?.getItem(storageKey),setItem:(_,v)=>storage?.setItem(storageKey,v)};
 const picker=createVictoryPicker(modes.map(m=>m.id),store);
 picker.setPool(modes.map(m=>m.id));
 let active=null;
 function geometry(run){
  const box=app.getBoundingClientRect(),sx=box.width/app.clientWidth,sy=box.height/app.clientHeight;
  const rect=el=>{const r=el.getBoundingClientRect();return{x:(r.x-box.x)/sx,y:(r.y-box.y)/sy,w:r.width/sx,h:r.height/sy};};
  const foundation=[0,1,2,3].map(s=>rect(app.querySelector('#f-'+s+' .card')));
  const board=rect(app.querySelector('#board')),nav=rect(app.querySelector('.bottom'));
  const wide=document.documentElement.dataset.layout==='wide',bottom=wide?app.clientHeight-28:nav.y-18;
  const top=Math.max(...foundation.map(p=>p.y+p.h))+12;
  const width=wide?Math.min(board.w-24,nav.x-28):app.clientWidth-20;
  const fit=Math.max(.08,Math.min(width/1280,Math.max(130,bottom-top)/680));
  const cx=wide?board.x+width/2+12:app.clientWidth/2,cy=top+Math.max(130,bottom-top)/2;
  run.geometry={fit,cx,cy,origins:foundation.map(p=>({x:640+(p.x+p.w/2-cx)/fit,y:520+(p.y+p.h/2-cy)/fit,rotation:0,flip:1,scale:p.w/(98*fit)}))};
  run.nodes.forEach(({el,c})=>{el.style.width=foundation[c.s].w+'px';el.style.height=foundation[c.s].h+'px';});
 }
 function paint(run){
  const {fit,cx,cy,origins}=run.geometry;
  run.layer.dataset.elapsed=String(Math.round(run.elapsed));
  for(const {el,c} of run.nodes){
   const p=trajectory(c,run.elapsed,run.index,run.simple,origins),o=origins[c.s];
   const x=cx+(p.x-640)*fit,y=cy+(p.y-520)*fit,scale=p.scale/o.scale;
   el.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${p.rotation}rad) scale(${scale*Math.max(.035,Math.abs(p.flip))},${scale})`;
   el.classList.toggle('down',p.flip<0);
   el.style.zIndex=String((p.landed?0:100)+c.r*4+c.s);
  }
  if(run.simple)run.layer.style.opacity=String(.9+.1*Math.sin(Math.PI*Math.min(1,run.elapsed/420)));
 }
 function stop(complete=false){
  const run=active;if(!run)return;active=null;cancelAnimationFrame(run.frame);
  document.removeEventListener('visibilitychange',run.visibility);window.removeEventListener('resize',run.resize);
  reduced.removeEventListener?.('change',run.preference);window.removeEventListener('pagehide',run.pagehide);
  run.layer.remove();app.classList.remove('victory-celebrating');
  for(const [node,inert] of run.controls)node.inert=inert;
  if(complete)run.onComplete();
 }
 function tick(ts){
  const run=active;if(!run)return;
  run.elapsed+=run.last?Math.min(64,ts-run.last):0;run.last=ts;paint(run);
  if(run.elapsed>=run.duration){stop(true);return;}
  run.frame=requestAnimationFrame(tick);
 }
 return {
  cancel(){stop();},
  play({onComplete}){
   stop();
   const id=picker.next(),index=modes.findIndex(m=>m.id===id),layer=document.createElement('div');
   layer.className='victory-motion-layer';layer.dataset.animation=id;layer.setAttribute('role','img');layer.setAttribute('aria-label','Celebrating your win');layer.tabIndex=-1;
   layer.innerHTML=cards.map(c=>cardHTML(c)).join('');
   const run={layer,index,elapsed:0,last:0,frame:0,simple:reduced.matches,duration:reduced.matches?420:modes[index].duration,onComplete,
    nodes:cards.map((c,i)=>({c,el:layer.children[i]})),controls:[...app.querySelectorAll('#board,.top,.bottom')].map(n=>[n,n.inert])};
   active=run;app.append(layer);geometry(run);paint(run);app.classList.add('victory-celebrating');
   for(const [node] of run.controls)node.inert=true;
   for(const {el} of run.nodes){el.tabIndex=-1;el.setAttribute('aria-hidden','true');el.removeAttribute('data-source');el.removeAttribute('draggable');}
   layer.focus({preventScroll:true});
   layer.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();stop(true);}else if(e.key==='Tab')e.preventDefault();});
   run.resize=()=>{if(active===run){geometry(run);paint(run);}};
   run.visibility=()=>{cancelAnimationFrame(run.frame);run.last=0;if(!document.hidden&&active===run)run.frame=requestAnimationFrame(tick);};
   run.preference=()=>{if(reduced.matches&&active===run){run.simple=true;run.duration=run.elapsed+420;paint(run);}};
   run.pagehide=()=>stop();
   window.addEventListener('resize',run.resize);document.addEventListener('visibilitychange',run.visibility);
   reduced.addEventListener?.('change',run.preference);window.addEventListener('pagehide',run.pagehide);
   if(!document.hidden)run.frame=requestAnimationFrame(tick);
   return id;
  }
 };
}
