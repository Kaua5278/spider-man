/* SPIDER-MAN V6 — INTERACTION LAB
  1. Pixel-exact, user-controlled Peter vs. Spider-Man wipe
  2. Animated procedural web, deformation, glowing nodes and pointer-based physics
  3. Elastic web-shot bursts on interactions across the page
  4. Additional pointer-linked cinematic effects and progress feedback.
*/
(()=> {
 "use strict";
 const $=(s)=>document.querySelector(s);
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const coarse=matchMedia("(pointer:coarse)").matches;
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const lerp=(a,b,t)=>a+(b-a)*t;
 const frame=$("#identityFrame"),slider=$("#identitySlider");
 if(frame&&slider){
   const peter=$("#storyPeter");
   const setSplit=v=>{
     const n=clamp(v,0,100);
     frame.style.setProperty("--split",n.toFixed(1)+"%");
     slider.value=String(Math.round(n));
     frame.dataset.identity=n<35?"peter":n>65?"spiderman":"transition";
   };
   setSplit(50);
   slider.addEventListener("input",e=>setSplit(Number(e.target.value)));
   let moving=false;
   function updateFrom(e){
     const box=frame.getBoundingClientRect();
     setSplit((e.clientX-box.left)/box.width*100);
   }
   frame.addEventListener("pointerdown",e=>{
     if(e.target.closest(".identity-drag"))return;
     moving=true;frame.setPointerCapture?.(e.pointerId);updateFrom(e);
   });
   frame.addEventListener("pointermove",e=>{if(moving)updateFrom(e)});
   frame.addEventListener("pointerup",()=>moving=false);
   frame.addEventListener("pointercancel",()=>moving=false);
   // Disable competing scroll transforms: both portraits must stay perfectly aligned.
   const story=$("#historia");
   let lastOffset=NaN;
   const sync=()=>{
     requestAnimationFrame(sync);
     if(!story||!peter)return;
     const r=story.getBoundingClientRect();
     if(r.bottom<0||r.top>innerHeight)return;
     const progress=clamp((innerHeight-r.top)/(innerHeight+r.height),0,1);
     const offset=(progress-.5)*-70;
     if(Math.abs(offset-lastOffset)>.05){
       peter.style.transform="translate3d(0,"+offset.toFixed(2)+"px,0) scale(1.11)";
       lastOffset=offset;
     }
   };
   // No per-frame transforms: this removes visual lag and photo misregistration.
   document.documentElement.dataset.identitySlider="active";
 }

 // Web physics station
 const stage=$("#silkPlay"),canvas=$("#silkCanvas"),counter=$("#silkCounter");
 if(stage&&canvas){
   const ctx=canvas.getContext("2d",{alpha:true});
   const mobile=innerWidth<650;
   const nodeCount=mobile?39:58;
   const countSpokes=mobile?13:14;
   const nodes=[],edges=[],impacts=[];
   let W=1,H=1,DPR=1,active=false,storm=false,drag=false,energy=false;
   let time=0,last=performance.now(),lastRender=0;
   let pointer={x:0,y:0,active:false,vx:0,vy:0};
   let pulseStrength=0, webRotation=0,oscillate=0;
   const SIZE=()=>Math.min(W,H);
   const rootTarget=$("#silkTarget");
   function resetNodes(){
     nodes.length=0;edges.length=0;impacts.length=0;
     const radial=[.12,.27,.44,.63];
     const cx=W*.5,cy=H*.52;
     const outer=Math.min(W*.44,H*.43);
     let seed=0;
     // center
     nodes.push({id:0,baseX:cx,baseY:cy,x:cx,y:cy,vx:0,vy:0,r:2.7,ring:-1});
     for(let ring=0;ring<radial.length;ring++){
       for(let i=0;i<countSpokes;i++){
         const a=(i/countSpokes)*Math.PI*2+.042*ring+webRotation;
         const r=outer*radial[ring];
         const x=cx+Math.cos(a)*r*1.24;
         const y=cy+Math.sin(a)*r*.95;
         nodes.push({id:nodes.length,baseX:x,baseY:y,x,y,vx:0,vy:0,r:ring===3?2.0:2.5,ring});
       }
     }
     const idx=(ring,i)=>1+ring*countSpokes+(i+countSpokes)%countSpokes;
     for(let ring=0;ring<radial.length;ring++){
       for(let i=0;i<countSpokes;i++){
         const thisIndex=idx(ring,i);
         edges.push([thisIndex,idx(ring,i+1),ring===3?"ring-outer":"ring"]);
         if(ring===0)edges.push([0,thisIndex,"spoke"]);
         else edges.push([idx(ring-1,i),thisIndex,"spoke"]);
       }
     }
     if(counter)counter.textContent="NÓS ATIVOS: "+String(nodes.length).padStart(3,"0");
   }
   function resize(){
     const r=stage.getBoundingClientRect();
     W=Math.max(1,r.width);H=Math.max(1,r.height);
     DPR=Math.min(devicePixelRatio||1,1.6);
     canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);
     ctx.setTransform(DPR,0,0,DPR,0,0);
     resetNodes();
   }
   resize();
   const observer=new ResizeObserver(resize);observer.observe(stage);
   function coor(e){const r=stage.getBoundingClientRect();return{x:clamp(e.clientX-r.left,0,W),y:clamp(e.clientY-r.top,0,H)}}
   stage.addEventListener("pointerenter",e=>{const p=coor(e);pointer={...pointer,...p,active:true}});
   stage.addEventListener("pointerleave",()=>{if(!drag)pointer.active=false;if(rootTarget)rootTarget.style.opacity="0"});
   stage.addEventListener("pointermove",e=>{
     const p=coor(e);pointer.vx=p.x-pointer.x;pointer.vy=p.y-pointer.y;
     pointer.x=p.x;pointer.y=p.y;pointer.active=true;
     if(rootTarget){rootTarget.style.left=p.x+"px";rootTarget.style.top=p.y+"px";rootTarget.style.opacity="1"}
   },{passive:true});
   stage.addEventListener("pointerdown",e=>{
     const p=coor(e);pointer.x=p.x;pointer.y=p.y;pointer.active=true;
     drag=true;storm=true;
     stage.setPointerCapture?.(e.pointerId);
     stage.classList.add("is-dragging");
     impacts.push({x:p.x,y:p.y,born:performance.now(),radius:0});
     if(impacts.length>8)impacts.shift();
   });
   const release=()=>{
     drag=false;storm=false;stage.classList.remove("is-dragging");
   };
   stage.addEventListener("pointerup",release);
   stage.addEventListener("pointercancel",release);
   $("#silkReset")?.addEventListener("click",()=>{
     webRotation+=Math.PI/11;
     resetNodes();
     const cx=W*.5,cy=H*.52;
     impacts.push({x:cx,y:cy,born:performance.now(),radius:0});
   });
   $("#silkEnergy")?.addEventListener("click",e=>{
     energy=!energy;const b=e.currentTarget;
     b.setAttribute("aria-pressed",String(energy));
     b.classList.toggle("active",energy);
     b.querySelector("span").textContent=energy?"ϟ":"ϟ";
     if(energy)impacts.push({x:W*.5,y:H*.5,born:performance.now(),radius:0});
   });
   $("#silkShock")?.addEventListener("click",()=>{
     impacts.push({x:W*.5,y:H*.52,born:performance.now(),radius:0});
     for(const n of nodes){
       const a=Math.atan2(n.y-H*.52,n.x-W*.5);
       n.vx+=Math.cos(a)*7;n.vy+=Math.sin(a)*7;
     }
   });
   new IntersectionObserver(es=>active=es[0].isIntersecting,{rootMargin:"180px"}).observe(stage);
   function draw(now){
     requestAnimationFrame(draw);
     if(!active||document.hidden)return;
     if(now-lastRender<(mobile?29:17))return;
     const dt=Math.min(40,now-lastRender||16);
     lastRender=now;time=now*.001;
     ctx.clearRect(0,0,W,H);
     let color=energy?[106,177,255]:[242,46,76];
     const cx=W*.5,cy=H*.52;
     const beat=.6+.4*Math.sin(time*1.3);
     // A very soft ambient glow.
     const g=ctx.createRadialGradient(cx,cy,Math.min(W,H)*.07,cx,cy,Math.min(W,H)*.5);
     g.addColorStop(0,energy?"rgba(25,97,196,.09)":"rgba(212,27,73,.12)");
     g.addColorStop(1,"rgba(0,0,0,0)");
     ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
     const damping=drag?.81:.84;
     for(const node of nodes){
       let dx=(node.baseX-node.x)*.018,dy=(node.baseY-node.y)*.018;
       // Spring attraction to the cursor, all nearby threads deform together.
       if(pointer.active){
         const ax=pointer.x-node.x, ay=pointer.y-node.y;
         const dist=Math.hypot(ax,ay);
         const impactRadius=drag?190:140;
         if(dist<impactRadius && dist>1){
           const attract=(1-dist/impactRadius)*(drag?.68:.28);
           dx+=ax/dist*attract*4.0;dy+=ay/dist*attract*4.0;
         }
       }
       // Small continuous living wave across web layers.
       dx+=Math.sin(time*.86+node.id*.51)*.015;
       dy+=Math.cos(time*.72+node.id*.42)*.018;
       for(const impact of impacts){
         const r=impact.radius;
         const dist=Math.hypot(node.x-impact.x,node.y-impact.y);
         if(Math.abs(dist-r)<75 && dist>4){
           const wave=1-Math.abs(dist-r)/75;
           dx+=(node.x-impact.x)/dist*wave*3.2;
           dy+=(node.y-impact.y)/dist*wave*3.2;
         }
       }
       node.vx=clamp((node.vx+dx)*damping,-18,18);
       node.vy=clamp((node.vy+dy)*damping,-18,18);
       node.x+=node.vx;node.y+=node.vy;
     }
     // Web structure; struts and curved concentric perimeter.
     ctx.save();
     ctx.lineCap="round";
     for(const [ia,ib,type] of edges){
       const a=nodes[ia],b=nodes[ib];
       const stress=Math.min(1,Math.hypot(a.vx-b.vx,a.vy-b.vy)/8);
       const opacity=(type==="spoke"?.27:.36)+stress*.30;
       ctx.strokeStyle="rgba("+color.join(",")+","+opacity.toFixed(3)+")";
       ctx.shadowBlur=stress> .30?10:0;
       ctx.shadowColor=energy?"#65b1ff":"#ff2e55";
       ctx.lineWidth=type==="spoke"?.94:1.1;
       ctx.beginPath();
       ctx.moveTo(a.x,a.y);
       if(type==="spoke")ctx.lineTo(b.x,b.y);
       else {
         const midx=(a.x+b.x)*.5,midy=(a.y+b.y)*.5;
         const bdy=Math.sin(time*.9+(ia+ib)*.12)*2.5;
         ctx.quadraticCurveTo(midx,midy+bdy,b.x,b.y);
       }
       ctx.stroke();
     }
     ctx.shadowBlur=0;
     // Points pulsate when stretched.
     for(const n of nodes){
       const stress=clamp(Math.hypot(n.vx,n.vy)/8,0,1);
       const radius=n.r+stress*2.8;
       ctx.fillStyle="rgba("+color.join(",")+","+(0.48+beat*.16+stress*.34).toFixed(3)+")";
       ctx.shadowBlur=stress>.3?22:8;
       ctx.shadowColor=energy?"#71c5ff":"#fc2455";
       ctx.beginPath();ctx.arc(n.x,n.y,radius,0,Math.PI*2);ctx.fill();
     }
     ctx.shadowBlur=0;
     // Pulses propagate through the mesh and deform its nodes.
     for(let i=impacts.length-1;i>=0;i--){
       const p=impacts[i];const age=now-p.born;
       if(age>1300){impacts.splice(i,1);continue}
       p.radius=age*.36;
       const a=1-age/1300;
       ctx.strokeStyle="rgba("+color.join(",")+","+(a*.65).toFixed(3)+")";
       ctx.lineWidth=3*a+0.2;
       ctx.beginPath();ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);ctx.stroke();
       ctx.lineWidth=.8;
       ctx.beginPath();ctx.arc(p.x,p.y,p.radius*.7,0,Math.PI*2);ctx.stroke();
     }
     // Cursor and silk filament connecting it to the nearest node.
     if(pointer.active){
       let nearest=null,best=Number.POSITIVE_INFINITY;
       for(const n of nodes){
         const dist=(n.x-pointer.x)**2+(n.y-pointer.y)**2;
         if(dist<best){best=dist;nearest=n}
       }
       if(nearest&&best<90000){
         ctx.strokeStyle="rgba("+color.join(",")+",.72)";
         ctx.lineWidth=1.25;ctx.setLineDash([4,5]);
         ctx.beginPath();ctx.moveTo(pointer.x,pointer.y);
         ctx.quadraticCurveTo((pointer.x+nearest.x)/2,(pointer.y+nearest.y)/2-19,nearest.x,nearest.y);
         ctx.stroke();ctx.setLineDash([]);
       }
     }
     ctx.restore();
   }
   requestAnimationFrame(draw);
   document.documentElement.dataset.silk="spring-web-v6";
 }
 // Web discharge in the hero + cinematic microthreads anywhere outside actionable controls.
 const SVGNS="http://www.w3.org/2000/svg";
 const layer=document.createElementNS(SVGNS,"svg");
 layer.id="heroWebSVG";
 layer.setAttribute("aria-hidden","true");
 document.body.appendChild(layer);
 const launch=(x,y,size=1)=>{
   if(reduced)return;
   const group=document.createElementNS(SVGNS,"g");
   group.setAttribute("fill","none");
   group.setAttribute("stroke-linecap","round");
   layer.appendChild(group);
   const number=11;
   for(let i=0;i<number;i++){
     const a=i*Math.PI*2/number;
     const r=(64+Math.random()*80)*size;
     const endX=x+Math.cos(a)*r, endY=y+Math.sin(a)*r;
     const path=document.createElementNS(SVGNS,"path");
     const cx=lerp(x,endX,.50)+Math.sin(a*2)*13,cy=lerp(y,endY,.50)-12;
     path.setAttribute("d","M"+x+" "+y+" Q"+cx+" "+cy+" "+endX+" "+endY);
     path.setAttribute("stroke",i%3===0?"#ffdbe3":"#ef4a63");
     path.setAttribute("stroke-width",i%4===0?"1.5":".8");
     path.style.filter="drop-shadow(0px 0px 5px rgba(255,35,70,.7))";
     group.appendChild(path);
     const length=path.getTotalLength();
     path.style.strokeDasharray=String(length);
     path.style.strokeDashoffset=String(length);
     path.animate([{strokeDashoffset:length,opacity:0},{strokeDashoffset:0,opacity:1,offset:.35},{strokeDashoffset:-length,opacity:0}],
       {duration:850+Math.random()*330,easing:"ease-out",fill:"forwards"});
   }
   const point=document.createElement("span");
   point.className="silk-ping";point.style.left=x+"px";point.style.top=y+"px";document.body.appendChild(point);
   setTimeout(()=>{group.remove();point.remove()},1400);
 };
 document.addEventListener("pointerdown",e=>{
   if(e.pointerType==="touch")return;
   if(e.target.closest("button,a,input,textarea,select,.silk-play,#webverseView"))return;
   launch(e.clientX,e.clientY,e.target.closest("#portraitStage") ? 1.3 : 0.9);
 },{passive:true});
 const stageHero=$("#portraitStage");
 if(stageHero){
   const tip=document.createElement("div");
   tip.className="web-burst-info";tip.textContent="WEB-SHOT /// ACTIVATED";
   stageHero.appendChild(tip);
   stageHero.addEventListener("pointerdown",()=>{
     tip.classList.add("visible");
     setTimeout(()=>tip.classList.remove("visible"),650);
   });
 }
 // Extra animated controls are implemented in the WebGL controller so they affect the actual camera.
 document.documentElement.dataset.extras="identity-web-interactions-v6";
})();
