// Trajectories and timings from the user-supplied animation archive.
export const modes=[
  {
    "id": "ribbons",
    "name": "双弧交织",
    "description": "聚成一叠，再展开为两条交错牌带，分流回到四个牌位。",
    "duration": 5000,
    "isNew": false
  },
  {
    "id": "arch",
    "name": "半圆开屏",
    "description": "牌叠从下方打开成一道拱形扇面，再按花色依次归位。",
    "duration": 4800,
    "isNew": false
  },
  {
    "id": "cascade",
    "name": "折页瀑布",
    "description": "聚拢后铺成四行，连续翻面形成波浪，最后逐行回收。",
    "duration": 5200,
    "isNew": false
  },
  {
    "id": "heart",
    "name": "爱心绽放",
    "description": "牌叠向外展开成完整爱心，短暂停留后汇回牌位。",
    "duration": 5000,
    "isNew": false
  },
  {
    "id": "spiral",
    "name": "螺旋星河",
    "duration": 5300,
    "description": "由中心向外旋开成螺旋，顺着弧线回到牌位。",
    "isNew": true
  },
  {
    "id": "fountain",
    "name": "四路喷泉",
    "duration": 5200,
    "description": "四束牌流向两侧抛起，沿高低不同的弧线落回。",
    "isNew": true
  },
  {
    "id": "butterfly",
    "name": "蝶翼舒展",
    "duration": 5400,
    "description": "展开成四片对称蝶翼，轻轻振翅后合拢归位。",
    "isNew": true
  },
  {
    "id": "shuffle",
    "name": "交错洗牌",
    "duration": 5700,
    "description": "分为左右两叠，逐张穿插成一道倾斜的长牌桥。",
    "isNew": true
  },
  {
    "id": "starburst",
    "name": "星芒绽放",
    "duration": 5000,
    "description": "从中心铺开为八束星芒，停留后逐张收回。",
    "isNew": true
  },
  {
    "id": "serpent",
    "name": "蛇形游龙",
    "duration": 5400,
    "description": "连成一条起伏的长牌龙，波浪向前传递后归位。",
    "isNew": true
  }
];
const settings=modes,W=1280,H=900,PI=Math.PI,TAU=2*PI;
export const cards=Array.from({length:52},(_,id)=>({s:Math.floor(id/13),r:id%13+1,id}));
const slotBySuit=[{x:530,y:155},{x:390,y:155},{x:110,y:155},{x:250,y:155}];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t<.5?4*t*t*t:1-(-2*t+2)**3/2},out=t=>1-(1-clamp(t))**3;
function mix(a,b,t){return {x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),rotation:lerp(a.rotation||0,b.rotation||0,t),scale:lerp(a.scale??1,b.scale??1,t),flip:lerp(a.flip??1,b.flip??1,t)};}
function origin(c){return {x:slotBySuit[c.s].x+(c.r-1)*.18,y:slotBySuit[c.s].y+(c.r-1)*.18,rotation:0,scale:1,flip:1};}
function hub(c,m){return {x:W/2+(c.r-7)*.36+(c.s-1.5)*1.5,y:m===1?610:m===5?700:490,rotation:(c.s-1.5)*.006,scale:.72,flip:1};}
function shape(c,m,secs){let i=c.id,u=i/51,x,y,rotation=0,flip=1,scale=.72;
 if(m===0){let side=c.s%2?1:-1,j=(c.s>>1)*13+(c.r-1),q=j/25; x=210+860*q;y=480+side*(120*Math.sin(q*TAU)+24*Math.sin(secs*1.8+q*TAU));rotation=side*.2*Math.cos(q*TAU);}
 else if(m===1){let a=PI+.15+u*(PI-.3);x=640+480*Math.cos(a);y=640+290*Math.sin(a);rotation=a-PI*1.5;scale=.76;}
 else if(m===2){x=184+(c.r-1)*76;y=354+c.s*116;let wave=clamp((secs-2.4)-(c.r-1)*.025-c.s*.075,0,.58)/.58;flip=Math.cos(wave*TAU);rotation=.025*Math.sin(c.r*.5+secs*2);}
 else if(m===3){let a=i/52*TAU;x=640+16*Math.sin(a)**3*25;y=495-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*18;rotation=.19*Math.sin(a);}
 else if(m===4){const a=-PI/2+u*TAU*2.1+.22*Math.sin((secs-2.32)*1.3),r=65+365*u;x=640+r*Math.cos(a);y=520+r*.62*Math.sin(a);rotation=a+PI/2;scale=.61+.1*u;}
 else if(m===5){const q=(c.r-1)/12,side=c.s%2?1:-1,height=c.s<2?430:275;x=640+side*(45+470*q);y=746-height*Math.sin(PI*q)-75*q-9*Math.sin(PI*q)*Math.sin((secs-2.32)*2);rotation=side*(.18+.88*q);scale=.65;}
 else if(m===6){const side=c.s%2?1:-1,lower=c.s>=2,a=(c.r-1)/13*TAU-PI/2,flap=.87+.1*Math.cos((secs-2.32)*3),cx=lower?150:230,rx=lower?150:230,ry=lower?90:130,cy=lower?655:430;x=640+side*(cx+rx*Math.cos(a))*flap;y=cy+ry*Math.sin(a);rotation=side*.17*Math.sin(a);scale=.64;flip=flap;}
 else if(m===7){const side=c.s%2?1:-1,n=(c.s>>1)*13+c.r-1,order=2*n+(side>0?1:0),p=ease((secs-2.65-n*.018)/.8);const a={x:640+side*(260+(n-12.5)*4),y:520+(n-12.5)*9,rotation:-side*.22,scale:.77},b={x:640+(order-25.5)*9.5,y:520+(order-25.5)*2.5,rotation:-.12,scale:.8};return mix(a,b,p);}
 else if(m===8){const ray=i%8,n=Math.floor(i/8),q=n/(ray<4?6:5),a=-PI/2+ray*TAU/8+.08*Math.sin((secs-2.32)*1.5),r=120+290*q+8*Math.sin((secs-2.32)*2)*q;x=640+r*Math.cos(a);y=520+r*.62*Math.sin(a);rotation=a+PI/2;scale=.6+.08*q;}
 else{const a=u*PI*3-(secs-2.32)*.65;x=180+920*u;y=520+155*Math.sin(a);rotation=.28*Math.cos(a);scale=.67;}
 return {x,y,rotation,scale,flip};}
export function trajectory(c,ms,m,simple=false,origins=null){const getOrigin=()=>origins?.[c.s]||origin(c);const t=ms/1000,d=settings[m].duration/1000;if(simple)return {...getOrigin(),landed:true,phase:'简化反馈'};
 const launch=.18+(13-c.r)*.012+c.s*.018,gather=clamp((t-launch)/.75),spread=clamp((t-1.22)/1.10),returnStart=d-1.32+(c.r-1)*.026+c.s*.012,ret=clamp((t-returnStart)/.71);
 let a=getOrigin(),b=hub(c,m),p=mix(a,b,ease(gather));
 if(gather>0&&gather<1){p.y-=34*Math.sin(PI*gather);p.rotation+=Math.sin(c.id*1.17)*.12*Math.sin(PI*gather);}
 const dest=shape(c,m,t);if(spread>0){p=mix(b,dest,out(spread));if(m===5)p.y-=120*Math.sin(PI*spread)*(c.r/13);}
 if(ret>0){const start=shape(c,m,returnStart),end=getOrigin(),q=ease(ret);p=mix(start,end,q);p.y-=Math.sin(PI*q)*(m===2?70:125);p.rotation=lerp(start.rotation,0,q);}
 const landed=ret>=1;return {...p,landed,phase:t<.18?'起始':t<1.22?'聚拢':t<d-1.32?'展开':'归位'};}

