"use strict";
/* Schematic exercise figures. Side-view and front-view stick figures built from joint angles.
   Angles are degrees from "straight down", positive toward the right of the screen (the direction a side-view figure faces). */
(function(){
const D=Math.PI/180;
const mv=(b,a,l)=>[b[0]+Math.sin(a*D)*l,b[1]+Math.cos(a*D)*l];
const f1=n=>Math.round(n*10)/10;
const pt=p=>f1(p[0])+","+f1(p[1]);
const GROUND=138;

/* ----- props ----- */
const line=(a,b,w,c,o)=>`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c||"var(--muted)"}" stroke-width="${w||3}" stroke-linecap="round" ${o?`opacity="${o}"`:""}/>`;
const P={
  floor:()=>line([8,GROUND+3],[192,GROUND+3],3,"var(--line)"),
  chair:(J,back)=>{const x=J.hip[0],y=J.hip[1]+8;return line([x-24,y],[x+30,y],5)+line([x-20,y],[x-20,GROUND+2],3)+line([x+26,y],[x+26,GROUND+2],3)+(back?line([x-24,y],[x-24,y-58],4):"")},
  wall:(x,y1,y2)=>line([x,y1||10],[x,y2||GROUND+3],5,"var(--line)"),
  counter:(x,y,len)=>line([x,y],[x+(len||40),y],6)+line([x+(len||40)-6,y],[x+(len||40)-6,GROUND+2],3),
  ball:(cx,cy,r)=>`<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${r}" fill="var(--brand-soft)" stroke="var(--muted)" stroke-width="2.5"/>`,
  bolster:(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>`,
  arrow:(a,b,c)=>{const ang=Math.atan2(b[1]-a[1],b[0]-a[0]),h=7;const l=[b[0]-Math.cos(ang-.5)*h,b[1]-Math.sin(ang-.5)*h],r=[b[0]-Math.cos(ang+.5)*h,b[1]-Math.sin(ang+.5)*h];return `<g stroke="${c||"var(--accent)"}" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M${pt(a)} L${pt(b)}"/><path d="M${pt(l)} L${pt(b)} L${pt(r)}"/></g>`},
  circ:(c,r)=>{const a0=-40*D,a1=230*D;const s=[c[0]+Math.cos(a0)*r,c[1]+Math.sin(a0)*r],e=[c[0]+Math.cos(a1)*r,c[1]+Math.sin(a1)*r];return `<g stroke="var(--accent)" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M${pt(s)} A${r} ${r} 0 1 0 ${pt(e)}"/></g>`+P.arrow([e[0]+6,e[1]+4],[e[0]-1,e[1]-1])},
  dumb:(p)=>`<rect x="${f1(p[0]-6)}" y="${f1(p[1]-3)}" width="12" height="6" rx="2" fill="var(--ink)"/>`
};

/* ----- side view figure ----- */
function sideFig(p){
  const L={T:36,N:17,UA:20,FA:18,TH:28,SH:26,FT:10};
  const t=p.t||0, hip=[0,0];
  const sho=[Math.sin(t*D)*L.T,-Math.cos(t*D)*L.T];
  const hd=p.h||0, head=[sho[0]+Math.sin((t+hd)*D)*L.N, sho[1]-Math.cos((t+hd)*D)*L.N];
  const J={hip,sho,head,n:{},f:{}};
  ["n","f"].forEach((k,i)=>{
    const g=(a,def)=>a?a[i]:def;
    const el=mv(sho,g(p.ua,0),L.UA), ha=mv(el,g(p.fa,0),L.FA);
    const kn=mv(hip,g(p.th,0),L.TH), an=mv(kn,g(p.sh,0),L.SH), toe=mv(an,g(p.ft,90),L.FT);
    J[k]={el,ha,kn,an,toe};
  });
  let ox,oy;
  if(p.lie){ox=p.x||100;oy=p.y||110}
  else{const my=Math.max(J.n.an[1],J.n.toe[1],J.f.an[1],J.f.toe[1]);oy=GROUND-my;ox=(p.ax||100)-J.n.an[0]}
  const sh=q=>[q[0]+ox,q[1]+oy];
  ["hip","sho","head"].forEach(k=>J[k]=sh(J[k]));
  ["n","f"].forEach(k=>Object.keys(J[k]).forEach(j=>J[k][j]=sh(J[k][j])));
  const cv=p.curve||0, bn=[-Math.cos(t*D),-Math.sin(t*D)];
  const mid=[(J.hip[0]+J.sho[0])/2+bn[0]*cv,(J.hip[1]+J.sho[1])/2+bn[1]*cv];
  const fwd=[Math.cos(t*D),Math.sin(t*D)];
  const belly=[J.hip[0]+(J.sho[0]-J.hip[0])*.5+fwd[0]*(9-cv*.3),J.hip[1]+(J.sho[1]-J.hip[1])*.5+fwd[1]*(9-cv*.3)];
  const limb=(pts,w,o)=>`<polyline points="${pts.map(pt).join(" ")}" fill="none" stroke="var(--brand)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o?`opacity="${o}"`:""}/>`;
  let s="";
  s+=limb([J.hip,J.f.kn,J.f.an,J.f.toe],7,.4)+limb([J.sho,J.f.el,J.f.ha],6,.4);
  s+=`<path d="M${pt(J.hip)} Q${pt(mid)} ${pt(J.sho)}" fill="none" stroke="var(--brand)" stroke-width="11" stroke-linecap="round"/>`;
  s+=`<circle cx="${f1(belly[0])}" cy="${f1(belly[1])}" r="12" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>`;
  s+=limb([J.hip,J.n.kn,J.n.an,J.n.toe],8)+limb([J.sho,J.n.el,J.n.ha],7);
  s+=`<circle cx="${f1(J.head[0])}" cy="${f1(J.head[1])}" r="10" fill="var(--brand)"/>`;
  return {svg:s,J};
}

/* ----- front view figure ----- */
function frontFig(p){
  const L={T:36,N:17,SW:14,HW:8,UA:20,FA:18,TH:28,SH:26};
  const t=p.t||0, tw=p.tw||1;
  const c=[Math.sin(t*D)*L.T,-Math.cos(t*D)*L.T];
  const px=[Math.cos(t*D),Math.sin(t*D)];
  const sw=L.SW*tw;
  const J={hip:[0,0],sho:c,lS:[c[0]-px[0]*sw,c[1]-px[1]*sw],rS:[c[0]+px[0]*sw,c[1]+px[1]*sw]};
  const hd=p.h||0;
  J.head=[c[0]+Math.sin((t+hd)*D)*L.N,c[1]-Math.cos((t+hd)*D)*L.N];
  const g=(a,i,d)=>a?a[i]:d;
  J.a=[0,1].map(i=>{const sp=i?J.rS:J.lS,el=mv(sp,g(p.ua,i,0),L.UA),ha=mv(el,g(p.fa,i,0),L.FA);return {sp,el,ha}});
  J.l=[0,1].map(i=>{const hp=[(i?1:-1)*L.HW,0],kn=mv(hp,g(p.th,i,0),L.TH),an=mv(kn,g(p.sh,i,0),L.SH),toe=[an[0]+(i?8:-8),an[1]];return {hp,kn,an,toe}});
  const my=Math.max(...J.l.map(l=>Math.max(l.an[1],l.toe[1])));
  const oy=GROUND-my, ox=(p.x||100);
  const sh=q=>[q[0]+ox,q[1]+oy];
  ["hip","sho","lS","rS","head"].forEach(k=>J[k]=sh(J[k]));
  J.a.forEach(a=>{a.sp=sh(a.sp);a.el=sh(a.el);a.ha=sh(a.ha)});
  J.l.forEach(l=>{["hp","kn","an","toe"].forEach(k=>l[k]=sh(l[k]))});
  const limb=(pts,w)=>`<polyline points="${pts.map(pt).join(" ")}" fill="none" stroke="var(--brand)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let s="";
  s+=limb([J.l[0].hp,J.l[0].kn,J.l[0].an,J.l[0].toe],8)+limb([J.l[1].hp,J.l[1].kn,J.l[1].an,J.l[1].toe],8);
  s+=`<polyline points="${[J.l[0].hp,J.hip,J.l[1].hp].map(pt).join(" ")}" fill="none" stroke="var(--brand)" stroke-width="9" stroke-linecap="round"/>`;
  s+=`<path d="M${pt(J.hip)} L${pt(J.sho)}" stroke="var(--brand)" stroke-width="14" stroke-linecap="round"/>`;
  s+=`<polyline points="${[J.lS,J.rS].map(pt).join(" ")}" fill="none" stroke="var(--brand)" stroke-width="9" stroke-linecap="round"/>`;
  s+=`<ellipse cx="${f1((J.hip[0]+J.sho[0])/2)}" cy="${f1((J.hip[1]+J.sho[1])/2+2)}" rx="${12*Math.min(1,tw+.3)}" ry="13" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>`;
  s+=limb([J.a[0].sp,J.a[0].el,J.a[0].ha],7)+limb([J.a[1].sp,J.a[1].el,J.a[1].ha],7);
  s+=`<circle cx="${f1(J.head[0])}" cy="${f1(J.head[1])}" r="10" fill="var(--brand)"/>`;
  return {svg:s,J};
}

/* ----- raw lying figures (side-lying), viewed from the front of the person ----- */
function lying(kneeTop,arrow){
  let s=P.floor();
  s+=`<rect x="14" y="108" width="44" height="18" rx="9" fill="var(--brand-soft)" stroke="var(--muted)" stroke-width="2"/>`;
  s+=`<circle cx="42" cy="100" r="10" fill="var(--brand)"/>`;
  s+=`<line x1="54" y1="112" x2="112" y2="114" stroke="var(--brand)" stroke-width="12" stroke-linecap="round"/>`;
  s+=`<ellipse cx="88" cy="122" rx="14" ry="9" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>`;
  s+=`<rect x="76" y="124" width="26" height="8" rx="4" fill="var(--brand-soft)" stroke="var(--muted)" stroke-width="2"/>`;
  s+=`<polyline points="112,116 142,124 116,128" fill="none" stroke="var(--brand)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/>`;
  s+=`<polyline points="112,114 ${kneeTop[0]},${kneeTop[1]} 120,126" fill="none" stroke="var(--brand)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  s+=`<polyline points="60,116 76,108 92,110" fill="none" stroke="var(--brand)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  s+=`<rect x="130" y="112" width="12" height="14" rx="5" fill="var(--brand-soft)" stroke="var(--muted)" stroke-width="2"/>`;
  return s+(arrow||"");
}

/* ----- pose catalogue ----- */
const SIT={th:[90,90],sh:[0,0]};
const seatCat=(t,h,cv)=>({side:1,t,h,curve:cv,...SIT,ua:[10,10],fa:[17,17],pr:J=>P.floor()+P.chair(J)});
const FIG={
  breath:[{side:1,t:0,...SIT,ua:[12,12],fa:[100,100],pr:J=>P.floor()+P.chair(J)}],
  ankle:[{side:1,t:0,th:[90,90],sh:[28,0],ft:[90,90],ua:[10,10],fa:[15,15],pr:J=>P.floor()+P.chair(J)+P.circ([J.n.toe[0]+3,J.n.toe[1]+2],10)}],
  seatcat:[seatCat(14,40,9),seatCat(-4,-25,-8)],
  sidebend:[{front:1,t:0,ua:[-8,8],fa:[0,0],th:[-5,5],sh:[0,0],pr:()=>P.floor()},{front:1,t:-14,ua:[-35,196],fa:[40,205],th:[-5,5],sh:[0,0],pr:()=>P.floor()}],
  goddess:[{front:1,th:[-52,52],sh:[0,0],ua:[-28,28],fa:[35,-35],pr:()=>P.floor()+P.wall(168,40)}],
  garland:[{side:1,t:25,h:15,th:[100,100],sh:[-35,-35],ua:[70,70],fa:[75,75],pr:J=>P.floor()+line([J.n.ha[0]+5,J.n.ha[1]-8],[J.n.ha[0]+5,GROUND+2],4)+line([J.n.ha[0]+5,J.n.ha[1]+30],[J.n.ha[0]+34,J.n.ha[1]+30],4)+line([J.n.ha[0]+34,J.n.ha[1]+30],[J.n.ha[0]+34,GROUND+2],3)}],
  hipcircle:[{side:1,t:0,th:[85,85],sh:[5,5],ua:[10,10],fa:[100,100],pr:J=>P.floor()+P.ball(J.hip[0],118,21)+P.circ([J.hip[0]-30,J.hip[1]-2],10)}],
  warrior:[{front:1,th:[-58,41],sh:[5,41],ua:[-90,90],fa:[-90,90],pr:()=>P.floor()}],
  twist:[{front:1,tw:.35,t:0,h:35,th:[-28,28],sh:[0,0],ua:[-10,40],fa:[20,-30],pr:J=>P.floor()+P.chair({hip:[J.hip[0]-4,J.hip[1]]})}],
  fold:[{side:1,t:72,h:-30,th:[-12,-12],sh:[-12,-12],ua:[60,60],fa:[92,92],pr:J=>P.floor()+P.counter(J.n.ha[0]-6,J.n.ha[1]+6,36)}],
  figure4:[{front:1,t:6,th:[-12,70],sh:[0,-115],ua:[-6,6],fa:[0,0],pr:J=>P.floor()+P.chair({hip:[J.hip[0],J.hip[1]]})}],
  child:[{side:1,t:50,h:45,th:[95,95],sh:[-88,-88],ft:[-90,-90],ua:[65,65],fa:[85,85],pr:J=>P.floor()+P.bolster(J.hip[0]+18,126,66,16)}],
  calf:[{side:1,t:18,th:[40,-25],sh:[-10,-25],ft:[90,90],ua:[70,70],fa:[80,80],pr:J=>P.floor()+P.wall(J.n.ha[0]+6,10)}],
  sidelying:[],
  pfloor:[{side:1,t:0,...SIT,ua:[8,8],fa:[95,95],pr:J=>P.floor()+P.chair(J)+P.arrow([J.hip[0]-2,J.hip[1]+4],[J.hip[0]-2,J.hip[1]-14])}],
  pfrelease:[{side:1,t:0,...SIT,ua:[8,8],fa:[95,95],pr:J=>P.floor()+P.chair(J)+P.arrow([J.hip[0]-2,J.hip[1]-8],[J.hip[0]-2,J.hip[1]+8])}],
  wristreset:[{front:1,t:0,ua:[-26,26],fa:[100,-100],th:[-5,5],sh:[0,0],pr:()=>P.floor()}],
  march:[{side:1,t:0,th:[80,0],sh:[0,0],ua:[-30,30],fa:[10,10],pr:()=>P.floor()},{side:1,t:0,th:[0,80],sh:[0,0],ua:[30,-30],fa:[10,10],pr:()=>P.floor()}],
  walk:[{side:1,t:2,th:[24,-18],sh:[8,-38],ua:[-25,25],fa:[10,30],pr:()=>P.floor()},{side:1,t:2,th:[-18,24],sh:[-38,8],ua:[25,-25],fa:[30,10],pr:()=>P.floor()}],
  chest:[{front:1,t:0,ua:[-8,90],fa:[0,178],th:[-5,5],sh:[0,0],pr:J=>P.floor()+line([J.a[1].ha[0]+7,16],[J.a[1].ha[0]+7,GROUND+2],6)}],
  wallangel:[{front:1,ua:[-90,90],fa:[-178,178],th:[-5,5],sh:[0,0],pr:()=>P.floor()+`<rect x="30" y="10" width="140" height="132" rx="4" fill="var(--line)" opacity=".35"/>`},{front:1,ua:[-150,150],fa:[-170,170],th:[-5,5],sh:[0,0],pr:()=>P.floor()+`<rect x="30" y="10" width="140" height="132" rx="4" fill="var(--line)" opacity=".35"/>`}],
  sitstand:[{side:1,t:22,h:-8,th:[90,90],sh:[0,0],ua:[70,70],fa:[85,85],pr:J=>P.floor()+P.chair(J,1)},{side:1,t:6,th:[2,2],sh:[0,0],ua:[40,40],fa:[75,75],pr:J=>P.floor()+P.chair({hip:[J.hip[0],112]},1)}],
  wallsquat:[{side:1,t:0,th:[0,0],sh:[0,0],ua:[10,10],fa:[20,20],pr:J=>P.floor()+P.wall(J.hip[0]-18,20)+P.ball(J.hip[0]-9,J.sho[1]+16,13)},{side:1,t:0,th:[68,68],sh:[-30,-30],ua:[40,40],fa:[70,70],pr:J=>P.floor()+P.wall(J.hip[0]-18,20)+P.ball(J.hip[0]-9,J.hip[1]-18,13)}],
  calfraise:[{side:1,t:0,th:[0,0],sh:[0,0],ua:[28,28],fa:[62,62],pr:J=>P.floor()+P.counter(J.n.ha[0]-4,J.n.ha[1]+5,34)},{side:1,t:0,th:[0,0],sh:[0,0],ft:[30,30],ua:[28,28],fa:[62,62],pr:J=>P.floor()+P.counter(J.n.ha[0]-4,J.n.ha[1]+5+0,34)}],
  clam:[{raw:lying([140,124])},{raw:lying([148,98],P.arrow([150,116],[150,96]))}],
  hinge:[{side:1,t:2,th:[2,2],sh:[0,0],ua:[6,6],fa:[8,8],pr:()=>P.floor()},{side:1,t:52,h:-25,th:[12,12],sh:[-12,-12],ua:[40,40],fa:[10,10],pr:()=>P.floor()}],
  row:[{side:1,t:0,th:[0,0],sh:[0,0],ua:[88,88],fa:[88,88],pr:J=>P.floor()+line(J.n.ha,[188,J.n.ha[1]],2.5,"var(--accent)")+line([188,J.n.ha[1]-12],[188,J.n.ha[1]+12],5)},{side:1,t:0,th:[0,0],sh:[0,0],ua:[-35,-35],fa:[88,88],pr:J=>P.floor()+line(J.n.ha,[188,J.sho[1]+0],2.5,"var(--accent)")+line([188,J.sho[1]-12],[188,J.sho[1]+12],5)}],
  pullapart:[{front:1,ua:[-40,40],fa:[100,-100],th:[-5,5],sh:[0,0],pr:()=>P.floor()},{front:1,ua:[-88,88],fa:[-88,88],th:[-5,5],sh:[0,0],pr:J=>P.floor()+line(J.a[0].ha,J.a[1].ha,2.5,"var(--accent)")}],
  press:[{side:1,t:0,...SIT,ua:[8,8],fa:[170,170],pr:J=>P.floor()+P.chair(J,1)+P.dumb(J.n.ha)},{side:1,t:0,...SIT,ua:[170,170],fa:[178,178],pr:J=>P.floor()+P.chair(J,1)+P.dumb(J.n.ha)}],
  pushup:[{side:1,t:24,h:-12,th:[-24,-24],sh:[-24,-24],ua:[38,38],fa:[38,38],pr:J=>P.floor()+P.counter(J.n.ha[0]-6,J.n.ha[1]+5,30)},{side:1,t:24,h:-12,th:[-24,-24],sh:[-24,-24],ua:[38,38],fa:[38,38],ax:100,pr:J=>P.floor()+P.counter(J.n.ha[0]-6,J.n.ha[1]+5,30)}],
  pallof:[{front:1,ua:[-24,24],fa:[98,-98],th:[-5,5],sh:[0,0],pr:J=>P.floor()+line(J.a[1].ha,[190,J.a[1].ha[1]],2.5,"var(--accent)")+line([190,J.a[1].ha[1]-12],[190,J.a[1].ha[1]+12],5)}],
  pelvtilt:[{side:1,t:0,curve:-7,th:[0,0],sh:[0,0],ua:[6,6],fa:[8,8],pr:J=>P.floor()+P.wall(J.hip[0]-14,14)},{side:1,t:0,curve:0,th:[2,2],sh:[0,0],ua:[6,6],fa:[8,8],pr:J=>P.floor()+P.wall(J.hip[0]-14,14)}]
};
/* pushup frame B: lower the body toward the counter (rotate about the feet) */
FIG.pushup[1]={side:1,t:38,h:-18,th:[-38,-38],sh:[-38,-38],ua:[-8,-8],fa:[72,72],pr:J=>P.floor()+P.counter(J.n.ha[0]-6,J.n.ha[1]+5,30)};
/* sidelying: single frame raw */
FIG.sidelying=[{raw:lying([140,124])}];
/* some exercises reuse another figure */
FIG.neck=null; FIG.pfq=null;

window.figSVG=function(id){
  const frames=FIG[id];
  if(!frames||!frames.length)return "";
  const g=frames.map((p,i)=>{
    let inner;
    if(p.raw)inner=p.raw;
    else{const r=p.front?frontFig(p):sideFig(p);inner=(p.pr?p.pr(r.J):"")+r.svg}
    return `<g class="${i?"fb":"fa"}">${inner}</g>`}).join("");
  return `<svg class="fig ${frames.length>1?"two":""}" viewBox="0 14 200 132" role="img" aria-label="Diagram of the exercise" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
};
window.figHas=id=>!!(FIG[id]&&FIG[id].length);
})();
