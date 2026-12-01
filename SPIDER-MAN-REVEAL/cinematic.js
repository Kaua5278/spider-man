/* V12 — lightweight opening sequence + scroll typography */
(()=>{"use strict";
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const body=document.body;
const loader=document.createElement("div");
loader.className="cine-loader";
loader.setAttribute("role","status");
loader.setAttribute("aria-label","Carregando experiência Homem-Aranha");
loader.innerHTML='<div class="cine-core"><div class="cine-emblem"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6L57 32L77 14L68 42L94 37L73 52L88 73L61 63L50 92L39 63L12 73L27 52L6 37L32 42L23 14L43 32Z"/><path d="M50 26V78M28 42L50 54L72 42M20 58L50 67L80 58"/></svg></div><div class="cine-sub">EARTH 616 • SYSTEM ONLINE</div><div class="cine-title">BEHIND <em>THE MASK</em></div><div class="cine-track"><div class="cine-fill"></div></div><div class="cine-number">00%</div></div>';
if(!reduced && scrollY<150){body.classList.add("cine-loading");body.appendChild(loader)}else{loader.remove();body.classList.add("cine-ready")}
let done=false;
const fill=loader.querySelector(".cine-fill"),label=loader.querySelector(".cine-number");
const started=performance.now();
function finish(){
 if(done||!loader.isConnected)return;
 done=true;fill.style.width="100%";label.textContent="100%";
 setTimeout(()=>{body.classList.remove("cine-loading");body.classList.add("cine-ready");loader.classList.add("finished");setTimeout(()=>loader.remove(),850)},180);
}
if(loader.isConnected){
 let progress=0;
 const timer=setInterval(()=>{
   if(done){clearInterval(timer);return}
   const elapsed=performance.now()-started;
   progress=Math.min(96,Math.round(elapsed/15));
   fill.style.width=progress+"%";label.textContent=String(progress).padStart(2,"0")+"%";
   if(elapsed>=1450){clearInterval(timer);finish()}
 },45);
 window.addEventListener("pageshow",()=>{if(performance.now()-started>2100)finish()},{once:true});
 setTimeout(finish,2800);
}
// Use an IntersectionObserver plus one lightweight scroll listener for progress.
// Preserve existing markup and interactive elements.
const targets=[...document.querySelectorAll(".section-display,.sense-title,.silk-title,.webverse-title,.lab-title,.section-description,.silk-desc,.webverse-description")];
const items=[];
for(const el of targets){
 if(el.closest(".hero")||el.querySelector("button,input,a"))continue;
 if(el.classList.contains("section-description")||el.classList.contains("silk-desc")||el.classList.contains("webverse-description")){
   const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
   const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
   for(const node of nodes){
     const text=node.textContent;if(!text.trim())continue;
     const frag=document.createDocumentFragment();
     for(const part of text.split(/(\s+)/)){
       if(!part)continue;
       if(/^\s+$/.test(part)){frag.appendChild(document.createTextNode(part));continue}
       const span=document.createElement("span");span.className="scroll-word";span.textContent=part;frag.appendChild(span);
     }
     node.replaceWith(frag);
   }
   el.classList.add("scroll-words");
   items.push({el,kind:"words",children:[...el.querySelectorAll(".scroll-word")]});
 }else{
   // Split only explicit <br> lines to preserve the original typography.
   const html=el.innerHTML;
   const lines=html.split(/<br\s*\/?>/i);
   if(lines.length>1){
     el.innerHTML=lines.map(s=>'<span class="scroll-line">'+s+'</span>').join("");
     el.classList.add("scroll-lines");
     items.push({el,kind:"lines",children:[...el.querySelectorAll(".scroll-line")]});
   }else{
     el.classList.add("scroll-lines");
     const content=el.innerHTML;
     el.innerHTML='<span class="scroll-line">'+content+'</span>';
     items.push({el,kind:"lines",children:[...el.querySelectorAll(".scroll-line")]});
   }
 }
}
if(reduced){items.forEach(i=>i.children.forEach(c=>c.classList.add("lit")));return}
let ticking=false;
const update=()=>{
 ticking=false;
 const vh=innerHeight;
 for(const item of items){
  const rect=item.el.getBoundingClientRect();
  if(rect.top>vh*1.25||rect.bottom<0)continue;
  const start=vh*.93,end=vh*.27;
  const p=Math.max(0,Math.min(1,(start-rect.top)/(start-end)));
  const count=item.children.length;
  const visible=Math.ceil(p*(count+1));
  item.children.forEach((c,i)=>c.classList.toggle("lit",i<visible));
 }
};
const onScroll=()=>{if(!ticking){ticking=true;requestAnimationFrame(update)}};
window.addEventListener("scroll",onScroll,{passive:true});
window.addEventListener("resize",onScroll,{passive:true});
requestAnimationFrame(update);
document.documentElement.dataset.cinematic="v12";
})();

/* Replay control, useful for demonstrating the intro without reloading. */
(()=>{
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(reduced)return;
 const btn=document.createElement("button");
 btn.className="cine-repeat";btn.type="button";btn.textContent="↻ REVER INTRODUÇÃO";
 btn.setAttribute("aria-label","Reproduzir a animação inicial");
 document.body.appendChild(btn);
 let playing=false;
 btn.addEventListener("click",()=>{
  if(playing)return;
  playing=true;
  const old=document.querySelector(".cine-loader");
  if(old)old.remove();
  const original=document.createElement("div");
  original.className="cine-loader";
  original.setAttribute("role","status");
  original.innerHTML='<div class="cine-core"><div class="cine-emblem"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6L57 32L77 14L68 42L94 37L73 52L88 73L61 63L50 92L39 63L12 73L27 52L6 37L32 42L23 14L43 32Z"/><path d="M50 26V78M28 42L50 54L72 42M20 58L50 67L80 58"/></svg></div><div class="cine-sub">EARTH 616 • SYSTEM ONLINE</div><div class="cine-title">BEHIND <em>THE MASK</em></div><div class="cine-track"><div class="cine-fill"></div></div><div class="cine-number">00%</div></div>';
  document.body.appendChild(original);
  document.body.classList.remove("cine-ready");
  const fill=original.querySelector(".cine-fill");
  const label=original.querySelector(".cine-number");
  let step=0;
  const timer=setInterval(()=>{
   step=Math.min(100,step+8);
   fill.style.width=step+"%";label.textContent=step+"%";
   if(step>=100){
    clearInterval(timer);
    setTimeout(()=>{
      original.classList.add("finished");
      document.body.classList.add("cine-ready");
      setTimeout(()=>{original.remove();playing=false},800);
    },180);
   }
  },90);
 });
})();
