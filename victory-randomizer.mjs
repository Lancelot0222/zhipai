// Adapted from the user-supplied victory animation archive.
export function createVictoryPicker(allIds,storage,random=Math.random){
  const key='solitaire-victory-shuffle-v2',valid=new Set(allIds);
  let pool=[...allIds],remaining=[],last=null,round=0;
  const unique=a=>Array.isArray(a)&&a.length===new Set(a).size&&a.every(v=>valid.has(v));
  try{
    const saved=JSON.parse(storage?.getItem(key)||'null');
    if(saved&&unique(saved.pool)&&saved.pool.length>1&&unique(saved.remaining)&&saved.remaining.every(v=>saved.pool.includes(v))&&(saved.last===null||valid.has(saved.last))&&!saved.remaining.includes(saved.last)&&Number.isInteger(saved.round)&&saved.round>=0){
      ({pool,remaining,last,round}=saved);
    }
  }catch{}
  function save(){try{storage?.setItem(key,JSON.stringify({pool,remaining,last,round}));}catch{}}
  function refill(){
    remaining=[...pool];
    for(let i=remaining.length-1;i>0;i--){const j=Math.min(i,Math.floor(random()*(i+1)));[remaining[i],remaining[j]]=[remaining[j],remaining[i]];}
    if(remaining.at(-1)===last){const j=Math.floor(random()*(remaining.length-1));[remaining[j],remaining[remaining.length-1]]=[remaining.at(-1),remaining[j]];}
    round++;
  }
  return {
    next(){if(!remaining.length)refill();last=remaining.pop();save();return last;},
    setPool(ids){
      if(!unique(ids)||ids.length<2)throw Error('Random pool needs at least two unique, known effect IDs');
      if(ids.join('|')!==pool.join('|')){pool=[...ids];remaining=[];round=0;save();}
    },
    observe(id){if(!valid.has(id))throw Error('Unknown effect ID');last=id;remaining=[];round=0;save();},
    inspect(){return {pool:[...pool],remaining:[...remaining],last,round};}
  };
}