
/* Narrative silk paths — actual SVG strokes scrubbed by ScrollTrigger. */
(()=>{
 if(!window.gsap||!window.ScrollTrigger||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const motifs=[
  {id:'historia',path:'M 0 0 C 110 35, 70 150, 190 220 S 290 370, 170 470 S 90 610, 210 740'},
  {id:'sentido',path:'M 0 0 C 130 100, 45 210, 185 300 S 85 470, 200 650'},
  {id:'teias',path:'M 0 0 Q 170 115, 80 240 T 190 470 T 90 700'},
  {id:'laboratorio',path:'M 0 0 C 80 170, 205 230, 100 370 S 175 530, 70 700'}
 ];
 for(const motif of motifs){
  const section=document.getElementById(motif.id);if(!section)continue;
  section.classList.add('sm-silk-section');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 240 760');svg.setAttribute('preserveAspectRatio','none');
  svg.classList.add('sm-scroll-silk');svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d',motif.path);svg.appendChild(path);section.appendChild(svg);
  const length=path.getTotalLength();
  gsap.set(path,{strokeDasharray:length,strokeDashoffset:length});
  gsap.to(path,{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:section,start:'top 90%',end:'bottom 15%',scrub:1}});
 }
 // Hero letter entrance is a one-time cinematic intro, not a scrub competing with the pointer reveal.
 const h=document.querySelector('.hero-copy h1');
 if(h && !h.dataset.heroKinetic){
  h.dataset.heroKinetic='true';
  const original=h.innerHTML;
  // Animate its existing lines without destroying <em> and <span>.
  const children=[...h.childNodes].filter(n=>n.nodeType===1);
  gsap.fromTo(children,{y:55,opacity:0,filter:'blur(9px)'},{y:0,opacity:1,filter:'blur(0px)',duration:1.3,stagger:.15,ease:'power4.out',delay:.15,clearProps:'filter'});
 }
})();
