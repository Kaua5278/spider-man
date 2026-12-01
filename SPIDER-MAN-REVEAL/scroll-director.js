/* Spider-Man V16: GSAP ScrollTrigger + Lenis, single orchestrated scroll director. */
(()=>{'use strict';
if(!window.gsap||!window.ScrollTrigger){console.error('Scroll motion libraries unavailable');return}
gsap.registerPlugin(ScrollTrigger);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile=matchMedia('(max-width: 720px)').matches;
const coarse=matchMedia('(pointer:coarse)').matches;
const $=(s)=>document.querySelector(s);
const $$=(s)=>[...document.querySelectorAll(s)];
const clamp=(x)=>Math.max(0,Math.min(1,x));
const mm=gsap.matchMedia();
const root=document.documentElement;
root.dataset.motionEngine='gsap-v16';
gsap.defaults({ease:'power3.out',duration:.9});
ScrollTrigger.config({ignoreMobileResize:true,limitCallbacks:true});
let lenis=null;
if(!reduce&&!coarse&&window.Lenis){
 lenis=new Lenis({duration:1.12,smoothWheel:true,wheelMultiplier:1.0,touchMultiplier:1.0,autoRaf:false});
 lenis.on('scroll',ScrollTrigger.update);
 gsap.ticker.add(time=>lenis.raf(time*1000));
 gsap.ticker.lagSmoothing(0);
}
const mark=(el,kind)=>{if(el)el.dataset.motion=kind};
const lines=el=>{
 if(!el||el.dataset.split)return [];
 el.dataset.split='lines';
 // Preserve inline semantic tags while splitting on BR boundaries.
 const nodes=[...el.childNodes],fragments=[document.createDocumentFragment()];
 nodes.forEach(node=>{
  if(node.nodeName==='BR'){fragments.push(document.createDocumentFragment());return}
  fragments[fragments.length-1].appendChild(node);
 });
 const result=[];
 for(const frag of fragments){
  const clip=document.createElement('span');clip.className='sm-line-clip';
  const inner=document.createElement('span');inner.className='sm-line-inner';
  inner.appendChild(frag);clip.appendChild(inner);el.appendChild(clip);result.push(inner);
 }
 return result;
};
function prepHeadline(el){
 if(!el)return;
 // Remove legacy scroll word wrappers only inside this element to prevent transform conflicts.
 el.querySelectorAll('.scroll-line').forEach(span=>span.replaceWith(...span.childNodes));
 el.classList.remove('scroll-lines','scroll-words','reveal-in','entered');
 el.style.opacity='1';
 const inners=lines(el);mark(el,'headline');
 if(reduce)return;
 gsap.fromTo(inners,{yPercent:115,rotateX:-13,opacity:.15},{yPercent:0,rotateX:0,opacity:1,duration:1.2,stagger:.11,ease:'power4.out',scrollTrigger:{trigger:el,start:'top 87%',end:'bottom 39%',scrub:1.15,invalidateOnRefresh:true}});
}
$$('.section-display,.sense-title,.silk-title,.webverse-title,.lab-copy .section-display,.outro h2').forEach(prepHeadline);
function words(el){
 if(!el||el.dataset.wordSplit)return;
 el.dataset.wordSplit='true';
 // The original copy has plain text; preserve whitespace and accessible text.
 const original=el.textContent;
 el.setAttribute('aria-label',original.trim());
 el.textContent='';
 const parts=original.split(/(\s+)/);
 for(const part of parts){
  if(!part)continue;
  if(/^\s+$/.test(part)){el.appendChild(document.createTextNode(part));continue}
  const w=document.createElement('span');w.className='sm-word';w.setAttribute('aria-hidden','true');w.textContent=part;el.appendChild(w);
 }
 mark(el,'words');
 if(reduce)return;
 const all=$$('.sm-word').filter(w=>w.parentElement===el);
 gsap.fromTo(all,{opacity:.16,y:13,filter:'blur(3px)'},{opacity:1,y:0,filter:'blur(0px)',stagger:.035,ease:'none',scrollTrigger:{trigger:el,start:'top 92%',end:'bottom 40%',scrub:true}});
}
$$('.section-description,.silk-desc,.webverse-description,.sense-intro p,.hero-intro-line p').forEach(words);
if(!reduce){
 const hero=$('#inicio'),giant=$('.giant-number'),portrait=$('#portraitStage'),copy=$('.hero-copy');
 if(hero){
  const tl=gsap.timeline({scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:1}});
  if(giant)tl.to(giant,{yPercent:35,rotation:-5,ease:'none'},0);
  if(copy)tl.to(copy,{yPercent:16,opacity:.52,ease:'none'},0);
  if(portrait)tl.to(portrait,{yPercent:-8,scale:.965,ease:'none'},0);
 }
 const frame=$('#identityFrame');
 // Important: only animate the FRAME; never animate the two overlapping photos separately.
 if(frame){
  mark(frame,'mask-photo');
  gsap.fromTo(frame,{clipPath:'inset(9% 10% 9% 10%)',scale:.95},{clipPath:'inset(0% 0% 0% 0%)',scale:1,ease:'none',scrollTrigger:{trigger:'#historia',start:'top 92%',end:'center 55%',scrub:1}});
 }
 const photo=$('.story-photo');
 // Intentionally do not move the photo: Peter/Spider-Man comparison must stay pixel-aligned.
 if(photo)photo.style.transform='none';
 const sense=$('#sentido');
 if(sense){
  $$('.sense-card').forEach((el,i)=>{
   mark(el,'web-hang');
   gsap.fromTo(el,{y:105,rotate:i===1?0:(i===0?-5:5),opacity:.1,transformOrigin:'50% -80px'},{y:0,rotate:0,opacity:1,stagger:.12,ease:'none',scrollTrigger:{trigger:'.sense-cards',start:'top 90%',end:'bottom 64%',scrub:1}});
  });
 }
 const silk=$('#teias'),silkPlay=$('#silkPlay');
 if(silk&&silkPlay){
  mark(silkPlay,'web-cinema');
  gsap.fromTo(silkPlay,{clipPath:'inset(0 48% 0 48%)',scale:.92},{clipPath:'inset(0 0% 0 0%)',scale:1,ease:'none',scrollTrigger:{trigger:silk,start:'top 83%',end:'center 45%',scrub:1}});
 }
 const webverse=$('#multiverso'),view=$('#webverseView');
 if(webverse&&view){
  mark(view,'3d-depth');
  gsap.fromTo(view,{scale:.89,rotateY:mobile?0:-5,rotateX:mobile?0:4,transformPerspective:1300},{scale:1,rotateY:0,rotateX:0,ease:'none',scrollTrigger:{trigger:webverse,start:'top 90%',end:'center 50%',scrub:1}});
 }
 const panel=$('.settings-panel');
 if(panel){
  mark(panel,'control-panel');
  gsap.fromTo(panel,{y:95,rotateY:mobile?0:6,opacity:.3},{y:0,rotateY:0,opacity:1,ease:'none',scrollTrigger:{trigger:'#laboratorio',start:'top 89%',end:'center 57%',scrub:1}});
 }
 $$('.chapter-heading .rule').forEach(el=>{
  mark(el,'rule');
  gsap.fromTo(el,{scaleX:0,transformOrigin:'left center'},{scaleX:1,ease:'none',scrollTrigger:{trigger:el,start:'top 92%',end:'top 57%',scrub:true}});
 });
 $$('.mini-label,.silk-kicker,.webverse-eyebrow,.sense-intro,.fact-row,.webverse-specs,.webverse-commands,.silk-controls,.outro-link').forEach((el,i)=>{
  if(el.closest('.hero')||el.closest('.cine-loader'))return;
  mark(el,'detail');
  gsap.fromTo(el,{opacity:.1,y:22},{opacity:1,y:0,ease:'none',scrollTrigger:{trigger:el,start:'top 92%',end:'top 69%',scrub:1}});
 });
 // Color transitions are applied to the backdrop, not to the site sections.
 const wash=document.createElement('div');wash.className='sm-color-wash';wash.setAttribute('aria-hidden','true');document.body.prepend(wash);
 [['#historia','#591d2b'],['#sentido','#28263b'],['#teias','#122a3b'],['#multiverso','#502338'],['#laboratorio','#27212b']].forEach(([selector,color])=>{
  const el=$(selector);if(!el)return;
  gsap.to(wash,{backgroundColor:color,ease:'none',scrollTrigger:{trigger:el,start:'top 75%',end:'bottom 40%',scrub:2}});
 });
 // Sticky spider universe already exists in CSS. ScrollTrigger controls the 3D camera via progress.
 if(webverse){
  ScrollTrigger.create({trigger:webverse,start:'top top',end:'bottom bottom',onUpdate:self=>{
   window.__spider3dSetScroll?.(self.progress);
   webverse.style.setProperty('--scroll-3d',self.progress.toFixed(4));
  }});
 }
}
const progress=document.createElement('div');progress.className='sm-scroll-progress';progress.setAttribute('aria-hidden','true');progress.innerHTML='<span></span>';document.body.appendChild(progress);
const bar=progress.firstElementChild;
ScrollTrigger.create({start:0,end:'max',onUpdate:self=>{bar.style.transform='scaleX('+self.progress+')'}});
if(!reduce&&!coarse){
 $$('.action-primary,.action-secondary,.webverse-commands button,.silk-buttons button').forEach(el=>{
  const move=e=>{
   const b=el.getBoundingClientRect();
   gsap.to(el,{x:(e.clientX-b.left-b.width/2)*.10,y:(e.clientY-b.top-b.height/2)*.13,duration:.35,overwrite:'auto'});
  };
  el.addEventListener('pointermove',move,{passive:true});
  el.addEventListener('pointerleave',()=>gsap.to(el,{x:0,y:0,duration:.5,ease:'elastic.out(1,.6)',overwrite:'auto'}));
 });
}
window.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
setTimeout(()=>ScrollTrigger.refresh(),500);
window.__spiderScrollDirector={version:16,refresh:()=>ScrollTrigger.refresh(),lenis};
})();