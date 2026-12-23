import {search} from './search.mjs?v=30-modes-4';
import {copy,apply,moves} from './engine.mjs?v=30-modes-4';
const ready=fetch('levels.json?v=30-modes-4').then(r=>r.json()).then(ls=>{let cache=new Map;for(const l of ls){let s=copy(l.state);for(const m of l.solution){cache.set(JSON.stringify(s),m);s=apply(s,m);}}return cache;});
self.onmessage=async e=>{try{let s=e.data.state,move;if(e.data.mode==='endgame'){const cache=await ready;move=cache.get(JSON.stringify(s))||search(s,12000,220).solution?.[0]||null;}else{let ms=moves(s);move=ms.find(m=>m.b?.k==='f')||ms.find(m=>m.a?.k==='t'&&m.a.i>0&&!s.t[m.a.p][m.a.i-1].up)||ms.find(m=>m.a?.k==='w')||ms.find(m=>m.k==='draw')||ms[0]||null;}self.postMessage({move});}catch{self.postMessage({move:null});}};
