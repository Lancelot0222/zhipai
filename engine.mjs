export const suits=['♠','♥','♣','♦'];
export const red=c=>c.s%2===1;
export const rank=r=>['','A','2','3','4','5','6','7','8','9','10','J','Q','K'][r];
export const copy=s=>JSON.parse(JSON.stringify(s));
export const won=s=>s.f.every(x=>x===13);
export function cardAt(s,a){return a.k==='t'?s.t[a.p][a.i]:a.k==='w'?s.w.at(-1):a.k==='f'&&s.f[a.p]?{s:a.p,r:s.f[a.p],up:true}:null;}
export function legal(s,a,b){
 if(a.k==='f')return false;
 let c=cardAt(s,a);if(!c||!c.up)return false;
 if(a.k==='t'){let tail=s.t[a.p].slice(a.i);if(tail.some((v,i)=>!v.up||(i&& (tail[i-1].r!==v.r+1||red(tail[i-1])===red(v)))))return false;}
 if(b.k==='f')return a.k!=='f'&&c.s===b.p&&c.r===s.f[b.p]+1&&(a.k!=='t'||a.i===s.t[a.p].length-1);
 if(b.k==='t'){if(a.k==='t'&&a.p===b.p)return false;let top=s.t[b.p].at(-1);return top?top.up&&top.r===c.r+1&&red(top)!==red(c):c.r===13;}
 return false;
}
export function apply(s,m){let n=copy(s);if(m.k==='draw'){if(n.stock.length){for(let i=0,nDraw=Math.min(n.drawCount||1,n.stock.length);i<nDraw;i++){let c=n.stock.pop();c.up=true;n.w.push(c);}}else{n.stock=n.w.reverse().map(c=>({...c,up:false}));n.w=[];}return n;}
 let {a,b}=m;if(!legal(s,a,b))throw Error('illegal move');let cards;
 if(a.k==='t'){cards=n.t[a.p].splice(a.i);let top=n.t[a.p].at(-1);if(top)top.up=true;}
 else if(a.k==='w')cards=[n.w.pop()];else{cards=[{s:a.p,r:n.f[a.p],up:true}];n.f[a.p]--;}
 if(b.k==='f')n.f[b.p]++;else n.t[b.p].push(...cards);return n;
}
export function moves(s){let from=[];for(let p=0;p<7;p++)for(let i=0;i<s.t[p].length;i++)if(s.t[p][i].up)from.push({k:'t',p,i});if(s.w.length)from.push({k:'w'});let out=[];
 for(let a of from){let c=cardAt(s,a);let b={k:'f',p:c.s};if(legal(s,a,b))out.push({a,b});}
 for(let a of from)for(let p=0;p<7;p++){let b={k:'t',p};if(legal(s,a,b)){if(a.k==='t'&&a.i===0&&!s.t[p].length)continue;out.push({a,b});}}
 if(s.stock.length||s.w.length)out.push({k:'draw'});
 for(let p=0;p<4;p++)if(s.f[p])for(let q=0;q<7;q++){let a={k:'f',p},b={k:'t',p:q};if(legal(s,a,b))out.push({a,b});}
 return out;
}
function key(s){return s.f.join(',')+'|'+s.stock.map(c=>c.s*13+c.r).join(',')+'|'+s.w.map(c=>c.s*13+c.r).join(',')+'|'+s.t.map(p=>p.map(c=>(c.s*13+c.r)*(c.up?1:-1)).join(',')).sort().join(';');}
export function solve(s,limit=50000){let seen=new Set(),nodes=0;function search(s,path){if(won(s))return path;if(path.length>85||++nodes>limit)return null;let k=key(s);if(seen.has(k))return null;seen.add(k);let ms=moves(s);ms.sort((x,y)=>score(s,y)-score(s,x));for(let m of ms){let r=search(apply(s,m),[...path,m]);if(r)return r;}return null;}return search(s,[]);}
function score(s,m){if(m.k==='draw')return 0;if(m.b.k==='f')return 100;if(m.a.k==='f')return -100;let a=m.a;return a.k==='t'&&a.i>0&&!s.t[a.p][a.i-1].up?40:a.k==='w'?20:5;}
export function validate(s){if(s.t.length!==7||s.f.length!==4)throw Error('shape');let all=[];s.f.forEach((r,s)=>{for(let i=1;i<=r;i++)all.push(s*13+i);});for(let c of [...s.t.flat(),...s.stock,...s.w])all.push(c.s*13+c.r);if(all.length!==52||new Set(all).size!==52||all.some(x=>x<1||x>52))throw Error('deck');for(let p of s.t){if(p.length&&!p.at(-1).up)throw Error('hidden top');let exposed=p.filter(c=>c.up);for(let i=1;i<exposed.length;i++)if(exposed[i-1].r!==exposed[i].r+1||red(exposed[i-1])===red(exposed[i]))throw Error('invalid sequence');}if(won(s))throw Error('already won');return true;}
