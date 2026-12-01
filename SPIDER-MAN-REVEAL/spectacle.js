/* SPECTACLE ENGINE V5 — motion across every page section. */
(()=>{
"use strict";
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse=matchMedia("(pointer: coarse)").matches;
const canvas=document.createElement("canvas");
canvas.id="cinemaFX"; canvas.setAttribute("aria-hidden","true");
document.body.appendChild(canvas);
const ctx=canvas.getContext("2d",{alpha:true,desynchronized:true});
const scan=document.createElement("div"); scan.id="cinemaScan"; scan.setAttribute("aria-hidden","true");
const flash=document.createElement("div"); flash.id="cinemaFlash"; flash.setAttribute("aria-hidden","true");
const halo=document.createElement("div"); halo.className="cinema-cursor"; halo.setAttribute("aria-hidden","true");
document.body.append(scan,flash,halo);
const mode=document.createElement("button");
mode.className="fx-mode"; mode.type="button"; mode.setAttribute("aria-pressed","true");
mode.textContent="MODO INSANO / ON";
document.body.appendChild(mode);
let lite=reduced;
if(lite){document.body.classList.add("fx-lite");mode.textContent="EFEITOS / REDUZIDOS";mode.setAttribute("aria-pressed","false")}
mode.addEventListener("click",()=>{
  lite=!lite;
  document.body.classList.toggle("fx-lite",lite);
  mode.setAttribute("aria-pressed",String(!lite));
  mode.textContent=lite?"MODO LEVE / ON":"MODO INSANO / ON";
  if(!lite){scenePulse(innerWidth*.5,innerHeight*.6,1);scanSweep()}
});
let W=1,H=1,dpr=1,visible=true,frame=0,lastFrame=performance.now(),mouseX=W/2,mouseY=H/2;
let lastSpawn=0,lastScroll=scrollY,scrollSpeed=0;
const sparks=[],moters=[],shockwaves=[],webLines=[],cursorPath=[];
const sprites=[];
function makeSprite(rgb){
  const c=document.createElement("canvas");c.width=c.height=128;
  const x=c.getContext("2d"),g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,"rgba("+rgb+",1)");
  g.addColorStop(.13,"rgba("+rgb+",.65)");
  g.addColorStop(.34,"rgba("+rgb+",.14)");
  g.addColorStop(1,"rgba("+rgb+",0)");
  x.fillStyle=g;x.fillRect(0,0,128,128);return c;
}
sprites.push(makeSprite("255,78,106"),makeSprite("244,18,62"),makeSprite("182,123,212"));
let seed=51375;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function resize(){
  W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,1.45);
  canvas.width=Math.max(1,Math.round(W*dpr));canvas.height=Math.max(1,Math.round(H*dpr));
  ctx.setTransform(dpr,0,0,dpr,0,0);
  for(let i=moters.length;i<90;i++)moters.push({x:rnd()*W,y:rnd()*H,dx:(rnd()-.5)*.25,dy:-(.09+rnd()*.25),size:.65+rnd()*1.9,phase:rnd()*6});
}
resize();addEventListener("resize",resize,{passive:true});
document.addEventListener("visibilitychange",()=>visible=!document.hidden);
function emit(x,y,count=4,force=1){
 if(lite)return;
 for(let i=0;i<count;i++){
   if(sparks.length>210)sparks.shift();
   const a=rnd()*Math.PI*2;
   sparks.push({x,y,vx:Math.cos(a)*(1+rnd()*2.8)*force,vy:Math.sin(a)*(1+rnd()*2.8)*force,
     life:430+rnd()*680,age:0,size:13+rnd()*33,opacity:.32+rnd()*.46,spin:(rnd()-.5)*.04,
     texture:sprites[Math.floor(rnd()*sprites.length)]});
 }
}
function scenePulse(x,y,magnitude=1){
 if(lite)return;
 shockwaves.push({x,y,radius:5,age:0,life:1150*magnitude,force:magnitude});
 emit(x,y,Math.floor(22*magnitude),1.5);
 for(let k=0;k<13;k++){
   const a=k*Math.PI/6.5;
   webLines.push({x1:x,y1:y,x2:x+Math.cos(a)*(120+rnd()*120)*magnitude,
     y2:y+Math.sin(a)*(120+rnd()*120)*magnitude,age:0,life:680+rnd()*500});
 }
 if(webLines.length>80)webLines.splice(0,webLines.length-80);
}
function scanSweep(){
 scan.classList.remove("scan");
 void scan.offsetWidth;
 scan.classList.add("scan");
}
function flashOnce(){
 flash.classList.remove("active");
 void flash.offsetWidth;
 flash.classList.add("active");
 setTimeout(()=>flash.classList.remove("active"),730);
}
let lastPointerY=0,lastPointerX=0;
document.addEventListener("pointermove",e=>{
 if(e.pointerType==="touch")return;
 mouseX=e.clientX;mouseY=e.clientY;
 const inHero=!!e.target.closest("#portraitStage");
 halo.classList.toggle("visible",!inHero && !lite);
 halo.style.transform="translate3d("+(mouseX-17)+"px,"+(mouseY-17)+"px,0)";
 if(lite)return;
 const now=performance.now();
 const dist=Math.hypot(e.clientX-lastPointerX,e.clientY-lastPointerY);
 lastPointerX=e.clientX;lastPointerY=e.clientY;
 cursorPath.push({x:mouseX,y:mouseY,at:now});
 if(cursorPath.length>20)cursorPath.shift();
 if(now-lastSpawn>26 && dist>2){
   emit(mouseX,mouseY,Math.min(4,Math.ceil(dist/13)),.38);
   lastSpawn=now;
 }
},{passive:true});
window.addEventListener("scroll",()=>{
 const next=scrollY;
 scrollSpeed=Math.min(26,Math.abs(next-lastScroll));
 lastScroll=next;
 if(scrollSpeed>9 && !lite && !reduced){
   for(let i=0;i<Math.min(5,Math.ceil(scrollSpeed/5));i++)
      emit(rnd()*W,H*(.12+rnd()*.75),1,1.15);
 }
},{passive:true});

function paint(now){
 requestAnimationFrame(paint);
 if(!visible)return;
 const dt=Math.min(38,now-lastFrame||16.6);
 if(now-lastFrame<17)return;
 lastFrame=now;frame++;
 ctx.clearRect(0,0,W,H);
 if(lite)return;
 ctx.globalCompositeOperation="screen";
 const idleCount=W<650?34:85;
 for(let i=0;i<idleCount;i++){
   const p=moters[i];
   p.x+=p.dx; p.y+=p.dy;
   if(p.y<0){p.y=H+5;p.x=rnd()*W}
   if(p.x>W+10)p.x=-5;if(p.x<0)p.x=W+5;
   const a=.08+.13*Math.sin(now*.0009+p.phase)**2;
   ctx.globalAlpha=a;
   ctx.fillStyle=i%7===0?"#f6bdc6":"#c92d4b";
   ctx.fillRect(p.x,p.y,p.size,p.size);
 }
 ctx.globalAlpha=1;
 for(let i=sparks.length-1;i>=0;i--){
   const p=sparks[i];p.age+=dt;
   if(p.age>p.life){sparks.splice(i,1);continue}
   const t=p.age/p.life;
   p.x+=p.vx*dt*.045;p.y+=p.vy*dt*.045;
   p.vx*=.984;p.vy*=.984;
   const w=p.size*(.7+t*.75);
   ctx.globalAlpha=p.opacity*(1-t)**1.7;
   ctx.drawImage(p.texture,p.x-w*.5,p.y-w*.5,w,w);
 }
 const cutoff=now-340;
 while(cursorPath.length&&cursorPath[0].at<cutoff)cursorPath.shift();
 if(cursorPath.length>1){
   ctx.save();ctx.beginPath();
   for(let i=0;i<cursorPath.length;i++){
     const p=cursorPath[i];
     if(i===0)ctx.moveTo(p.x,p.y);
     else ctx.lineTo(p.x,p.y);
   }
   const alpha=Math.max(0,1-(now-cursorPath[cursorPath.length-1].at)/340);
   ctx.globalAlpha=.25*alpha;
   ctx.lineWidth=1.3;
   ctx.strokeStyle="#ff445d";ctx.shadowColor="#ff163f";ctx.shadowBlur=12;
   ctx.stroke();ctx.restore();
 }
 for(let i=webLines.length-1;i>=0;i--){
   const w=webLines[i];w.age+=dt;
   if(w.age>w.life){webLines.splice(i,1);continue}
   const t=w.age/w.life;
   ctx.globalAlpha=(1-t)*.62;
   ctx.lineWidth=1.2*(1-t)+.25;
   ctx.strokeStyle="#ffe5e9";
   ctx.beginPath();ctx.moveTo(w.x1,w.y1);
   ctx.quadraticCurveTo((w.x1+w.x2)*.5+Math.sin(t*Math.PI)*28,(w.y1+w.y2)*.5-22,w.x1+(w.x2-w.x1)*Math.min(1,t*4),w.y1+(w.y2-w.y1)*Math.min(1,t*4));
   ctx.stroke();
 }
 for(let i=shockwaves.length-1;i>=0;i--){
   const s=shockwaves[i];s.age+=dt;
   if(s.age>s.life){shockwaves.splice(i,1);continue}
   const t=s.age/s.life;
   ctx.globalAlpha=(1-t)*.38;
   ctx.strokeStyle="#ff2444";ctx.lineWidth=2.4*(1-t)+.4;
   ctx.beginPath();ctx.arc(s.x,s.y,s.radius+t*260*s.force,0,Math.PI*2);ctx.stroke();
   ctx.lineWidth=.5;ctx.beginPath();ctx.arc(s.x,s.y,(s.radius+t*260*s.force)*.72,0,Math.PI*2);ctx.stroke();
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
}
requestAnimationFrame(paint);

// Kinetic typography: genuine word-by-word arrival in every content chapter.
const headlineTargets=document.querySelectorAll(".section-display,.sense-title,.webverse-title,.outro h2");
const kineticObserver=new IntersectionObserver(entries=>{
 for(const entry of entries){
   if(entry.isIntersecting){
     entry.target.classList.add("kinetic-loaded");
     kineticObserver.unobserve(entry.target);
   }
 }
},{threshold:.12,rootMargin:"0px 0px -8% 0px"});
headlineTargets.forEach(heading=>{
 if(reduced){heading.classList.add("kinetic-loaded");return}
 const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);
 const nodes=[];
 while(walker.nextNode()) if(walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
 let k=0;
 for(const text of nodes){
   const frag=document.createDocumentFragment();
   const pieces=text.nodeValue.split(/(\s+)/);
   for(const part of pieces){
     if(!part)continue;
     if(/^\s+$/.test(part)){frag.appendChild(document.createTextNode(part));continue}
     const span=document.createElement("span");span.className="kinetic-word";
     span.style.setProperty("--word-index",Math.min(k++,15));span.textContent=part;frag.appendChild(span);
   }
   text.parentNode.replaceChild(frag,text);
 }
 kineticObserver.observe(heading);
});
if(!reduced)scanSweep();

// Hover links subtly follow the pointer without overriding hover transforms.
const magnetic=document.querySelectorAll(".action-primary,.header-cta,.sense-card-footer,.webverse-commands button,.outro-link");
for(const element of magnetic){
 element.addEventListener("pointermove",e=>{
   if(lite)return;
   const r=element.getBoundingClientRect();
   const x=((e.clientX-r.left)/r.width-.5)*9;
   const y=((e.clientY-r.top)/r.height-.5)*6;
   element.style.translate=x.toFixed(1)+"px "+y.toFixed(1)+"px";
 },{passive:true});
 element.addEventListener("pointerleave",()=>{element.style.translate=""});
}
// Each card reports real state and triggers a distinct visual response.
const senseCopy={
 danger:"ALERTA VERMELHO: possível ameaça identificada em um raio de 360°.",
 web:"TEIAS ATIVADAS: trajetória calculada. Um novo ponto de apoio foi conectado.",
 shadow:"IDENTIDADE ENCONTRADA: Peter Parker. O herói por trás da máscara."
};
document.querySelectorAll(".sense-card").forEach(card=>{
 card.addEventListener("click",()=>{
   document.querySelectorAll(".sense-card").forEach(c=>{
     const active=c===card;c.classList.toggle("active",active);
     c.setAttribute("aria-pressed",String(active));
   });
   const label=document.querySelector("#senseReadout");
   if(label)label.textContent=senseCopy[card.dataset.sense]||senseCopy.danger;
   const r=card.getBoundingClientRect();
   scenePulse(r.left+r.width/2,r.top+r.height/2,1.15);
   if(card.dataset.sense==="danger")flashOnce();
   if(card.dataset.sense==="web")scanSweep();
   if(card.dataset.sense==="shadow"){
     setTimeout(()=>{
       document.querySelector("#revealDemo")?.classList.add("attention");
       setTimeout(()=>document.querySelector("#revealDemo")?.classList.remove("attention"),750);
     },200);
   }
 });
});
document.querySelector("#explodeWeb")?.addEventListener("click",()=>{
 const rect=document.querySelector("#webverseView")?.getBoundingClientRect();
 scenePulse(rect?rect.left+rect.width/2:innerWidth/2,rect?rect.top+rect.height/2:innerHeight/2,1.7);
 flashOnce();
});
document.querySelector("#spinWeb")?.addEventListener("click",()=>{
 const rect=document.querySelector("#webverseView")?.getBoundingClientRect();
 scenePulse(rect?rect.left+rect.width/2:innerWidth/2,rect?rect.top+rect.height/2:innerHeight/2,1);
});
document.querySelector("#revealDemo")?.addEventListener("click",()=>{
 const s=document.querySelector("#portraitStage")?.getBoundingClientRect();
 if(s)scenePulse(s.left+s.width*.5,s.top+s.height*.42,1.15);
});
const rippleSelector=".action-primary,.sense-card,.webverse-commands button";
document.querySelectorAll(rippleSelector).forEach(el=>el.addEventListener("pointerdown",e=>{
 if(lite)return;
 const rect=el.getBoundingClientRect();
 emit(e.clientX,e.clientY,7,.65);
}));
document.documentElement.dataset.spectacle="active-v5";
})();
