export const xmasAsset=name=>'assets/christmas/'+name+'.png';
export const backAsset=n=>Number(n)===0?xmasAsset('card-back'):Number(n)===1?'assets/back.png':'assets/apk/customize/icon_card_back_'+n+'.png';
export const faceChoices=[['Christmas',0],['Classic',1],['Parchment',2],['Ice Blue',3],['Emerald',4],['Lilac',5],['High Contrast',6]];
export const effectChoices=[['Snow',4],['Off',0],['Rain',1],['Petals',2],['Autumn Leaves',3]];
export const skinStyles=[['Christmas','christmas'],['Classic Blue','classic']];
export function chooseStyle(prefs,style){prefs.style=style;if(style==='christmas')Object.assign(prefs,{background:0,face:0,back:0,effect:4});else Object.assign(prefs,{background:2,face:1,back:1,effect:0});}
export function applySkinDOM(prefs){
 const root=document.documentElement;root.dataset.skin=prefs.style==='christmas'?'christmas':'classic';root.dataset.face=String(prefs.face);root.dataset.back=String(prefs.back);document.body.dataset.theme='classic';
 const colors=[['#fff5d9','#eddfb9'],['#fffdf3','#f0e7ce'],['#fff2d0','#e9d1a0'],['#effaff','#c7e4ef'],['#f0fff2','#d2e7d4'],['#faf0ff','#e6d5ee'],['#fff','#fff']][Number(prefs.face)]||['#fffdf3','#f0e7ce'];root.style.setProperty('--face-light',colors[0]);root.style.setProperty('--face-dark',colors[1]);root.style.setProperty('--chosen-back','url("'+backAsset(prefs.back)+'")');
 let snow=document.querySelector('#christmas-snow');if(!snow){snow=document.createElement('div');snow.id='christmas-snow';snow.setAttribute('aria-hidden','true');snow.innerHTML=Array.from({length:27},(_,i)=>`<i style="--x:${(i*37.31)%100}%;--delay:${-(i*1.37)%15}s;--duration:${9+(i%7)*1.6}s;--drift:${-30+(i*19)%68}px;--size:${1.8+(i%4)*.8}px"></i>`).join('');document.body.append(snow);}snow.hidden=Number(prefs.effect)!==4;
}
