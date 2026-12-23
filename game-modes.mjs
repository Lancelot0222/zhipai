import {moves} from './engine.mjs?v=30-modes-4';
export const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export function seedOf(text){let n=2166136261;for(const c of String(text)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
function rng(seed){let n=seed>>>0||1;return()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return(n>>>0)/4294967296;};}
export function deal(seed,drawCount=1){let random=rng(seed),deck=[];for(let s=0;s<4;s++)for(let r=1;r<=13;r++)deck.push({s,r,up:false});for(let i=51;i>0;i--){let j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}let t=Array.from({length:7},(_,p)=>{let a=deck.splice(0,p+1);a.at(-1).up=true;return a;});return{f:[0,0,0,0],t,stock:deck,w:[],drawCount};}
export function classicDeal(seed,difficulty='Standard',drawCount=1){if(difficulty==='Standard')return deal(seed,drawCount);let best=null,value=difficulty==='Easy'?-Infinity:Infinity;for(let i=0;i<20;i++){let s=deal((seed+Math.imul(i,2654435761))>>>0,drawCount),ms=moves(s).filter(m=>m.k!=='draw'),score=ms.length+ms.filter(m=>m.b.k==='f').length*3;if(!best||(difficulty==='Easy'?score>value:score<value)){best=s;value=score;}}return best;}
export const dailyDeal=day=>deal(seedOf('SolitaireDaily-v1:'+day),1);
