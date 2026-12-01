/* Scroll art direction — lightweight native requestAnimationFrame */
(()=> {
 "use strict";
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const topbar=document.createElement("div");
 topbar.className="top-progress";
 topbar.setAttribute("aria-hidden","true");
 topbar.innerHTML='<i></i>';
 document.body.appendChild(topbar);
 const bar=topbar.querySelector("i");
 const hero=document.getElementById("inicio");
 const giant=hero?.querySelector(".giant-number");
 const ambient=hero?.querySelector(".hero-ambient");
 const story=document.getElementById("historia");
 const storyPhoto=story?.querySelector(".story-photo");
 const webverse=document.getElementById("multiverso");
 const lab=document.getElementById("laboratorio");
 const orbits=document.querySelectorAll(".orbit-text");
 const headline=document.querySelector(".webverse-title");
 const webbar=document.querySelector(".webverse-progress i");
 const nav=document.querySelector(".site-header");
 let y=scrollY,targetY=scrollY,dirty=true,lastY=scrollY;
 const ease=.14,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
 const register=()=>{targetY=window.scrollY;dirty=true;};
 window.addEventListener("scroll",register,{passive:true});
 window.addEventListener("resize",register,{passive:true});
 function enter(el, progress){
   if(!el)return;
   const io=el.getBoundingClientRect();
   return clamp((innerHeight-io.top)/(innerHeight+io.height));
 }
 function tick(){
   requestAnimationFrame(tick);
   if(!dirty && Math.abs(y-targetY)<.12)return;
   y+=(targetY-y)*ease;
   if(Math.abs(y-targetY)<.12){y=targetY;dirty=false}
   let max=document.documentElement.scrollHeight-innerHeight;
   bar.style.transform="scaleX("+clamp(y/Math.max(1,max))+")";
   if(nav)nav.classList.toggle("scrolled",y>45);
   if(!reduced){
     if(giant)giant.style.transform="translate3d(0,"+(y*.13)+"px,0) rotate(-2deg)";
     if(ambient)ambient.style.translate="0 "+(y*.10)+"px";
     if(storyPhoto){
       const rect=story.getBoundingClientRect();
       const p=clamp((innerHeight-rect.top)/(innerHeight+rect.height));
       storyPhoto.style.transform="translate3d(0,"+((p-.5)*-70)+"px,0) scale(1.11)";
     }
   }
   if(webverse){
     const rect=webverse.getBoundingClientRect();
     const length=Math.max(1,rect.height-innerHeight);
     const progress=clamp(-rect.top/length);
     if(webbar)webbar.style.transform="scaleY("+(progress+.018)+")";
     if(headline)headline.style.setProperty("--web-slide",((1-progress)*48)+"px");
     orbits.forEach((el,i)=>{
       el.style.transform="rotate("+(progress*90*(i%2?-1:1))+"deg)";
     });
     window.__spider3dSetScroll?.(progress);
     webverse.style.setProperty("--scroll-3d",progress.toFixed(3));
   }
   if(lab){
     const rect=lab.getBoundingClientRect();
     lab.style.setProperty("--lab-progress",clamp((innerHeight-rect.top)/(innerHeight+rect.height)).toFixed(3));
   }
   lastY=y;
 }
 requestAnimationFrame(tick);
 const io=new IntersectionObserver(entries=>{
   entries.forEach(e=>{
     if(e.isIntersecting){ e.target.classList.add("entered"); io.unobserve(e.target);}
   });
 },{threshold:.13,rootMargin:"0px 0px -35px 0px"});
 document.querySelectorAll("[data-animate]").forEach(el=>io.observe(el));
 // Hover interaction with card depth and a reactive glow cursor.
 document.querySelectorAll("[data-tilt]").forEach(el=>{
   if(reduced)return;
   el.addEventListener("pointermove",e=>{
     const r=el.getBoundingClientRect();
     const x=(e.clientX-r.left)/r.width-.5;
     const y=(e.clientY-r.top)/r.height-.5;
     el.style.transform="perspective(1000px) rotateY("+(x*8)+"deg) rotateX("+(-y*6)+"deg) translateY(-7px)";
     el.style.setProperty("--pointer-x",((x+.5)*100)+"%");
     el.style.setProperty("--pointer-y",((y+.5)*100)+"%");
   },{passive:true});
   el.addEventListener("pointerleave",()=>{el.style.transform=""});
 });
 // Red scan line follows the sections while scrolling.
 const line=document.createElement("span");
 line.className="page-scan";
 line.setAttribute("aria-hidden","true");
 document.body.appendChild(line);
 function scan(){const h=Math.max(1,document.documentElement.scrollHeight-innerHeight);line.style.opacity=scrollY>10?"1":"0";line.style.top=((scrollY/h)*100)+"%"}
 addEventListener("scroll",scan,{passive:true});scan();
})();
