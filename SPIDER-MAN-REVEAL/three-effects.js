import * as THREE from "./three.module.js";
import { mergeGeometries } from "./BufferGeometryUtils.js";

/* ARACHNID / REALTIME WEBGL V5
   Original procedural spider with anatomical body, eight articulated legs,
   segmented exoskeleton, glossy eyes, pedipalps, hairs and moving silk.
   Responsive, GPU-conscious: instanced hairs + one canvas/WebGL context.
*/
const host = document.getElementById("webverseView");
const canvas = document.getElementById("web3d");
if (host && canvas) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lowPower = (navigator.deviceMemory && navigator.deviceMemory < 4) || window.innerWidth < 600;
  const MAX_DPR = lowPower ? 1.0 : 1.25;
  try {
    const renderer = new THREE.WebGLRenderer({
      canvas, alpha: true, antialias: !lowPower,
      powerPreference: "high-performance", stencil: false, preserveDrawingBuffer: false
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, MAX_DPR));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.72;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(39, 1, .1, 90);
    camera.position.set(0, 0, 10.7);
    const world = new THREE.Group();
    scene.add(world);
    const spider = new THREE.Group();
    spider.rotation.x = -.12;
    spider.rotation.y = -.20;
    world.add(spider);
    scene.add(new THREE.AmbientLight(0x929ab0, 1.45));
    scene.add(new THREE.HemisphereLight(0x7584ba, 0x321322, 1.16));
    function point(color, intensity, x,y,z, distance=25) {
      const l = new THREE.PointLight(color,intensity,distance);
      l.position.set(x,y,z); scene.add(l); return l;
    }
    const main=point(0xfc2744, 92,-3.4,3.5,5.0);
    point(0x6d8cff, 51,4.0,-2,-2);
    const soft = point(0xf4e7e8, 110,0,4.0,7);
    const redback = point(0xea1735, 64,0,1.5,-3);

    // Microtexture makes the cuticle behave like chitin instead of a chrome toy.
    const textureCanvas = document.createElement("canvas");
    textureCanvas.width = textureCanvas.height = 256;
    const tc = textureCanvas.getContext("2d");
    const pixels = tc.createImageData(256,256);
    let seed=318111;
    function random() { seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296; }
    for(let y=0;y<256;y++)for(let x=0;x<256;x++){
      const i=(y*256+x)*4;
      const veins=Math.sin(x*.36+y*.17)*7+Math.sin(y*.53-x*.08)*5;
      const n=137+(random()-.5)*65+veins;
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=Math.max(28,Math.min(236,n));
      pixels.data[i+3]=255;
    }
    tc.putImageData(pixels,0,0);
    const noise = new THREE.CanvasTexture(textureCanvas);
    noise.wrapS=noise.wrapT=THREE.RepeatWrapping;
    noise.repeat.set(2.6,1.9);
    noise.colorSpace=THREE.NoColorSpace;
    noise.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());

    const cuticle = new THREE.MeshPhysicalMaterial({
      color:0x272027,metalness:.12,roughness:.35,clearcoat:.64,
      clearcoatRoughness:.24,bumpMap:noise,bumpScale:.075
    });
    const abdomenMat = new THREE.MeshPhysicalMaterial({
      color:0x3d1c28,metalness:.16,roughness:.4,clearcoat:.8,
      clearcoatRoughness:.23,bumpMap:noise,bumpScale:.09
    });
    const legMat = new THREE.MeshPhysicalMaterial({
      color:0x21171e,metalness:.22,roughness:.38,clearcoat:.6,
      bumpMap:noise,bumpScale:.05
    });
    const jointMat = new THREE.MeshStandardMaterial({
      color:0x170f13,roughness:.46,metalness:.1
    });
    const redMark = new THREE.MeshPhysicalMaterial({
      color:0xda0d28,emissive:0x610612,emissiveIntensity:.23,
      metalness:.22,roughness:.29,clearcoat:.8,side:THREE.DoubleSide
    });
    const ivory = new THREE.MeshStandardMaterial({
      color:0xfceae4,emissive:0xa9b3ca,emissiveIntensity:.23,
      metalness:.1,roughness:.17
    });
    const eyeMat = new THREE.MeshPhysicalMaterial({
      color:0x06060a,metalness:.28,roughness:.08,clearcoat:1,
      clearcoatRoughness:.03
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color:0x87717c,transparent:true,opacity:.52,roughness:.97,
      side:THREE.DoubleSide,depthWrite:false
    });
    const thinDark = new THREE.MeshStandardMaterial({color:0x1b1016,roughness:.8});
    const softRed = new THREE.MeshBasicMaterial({
      color:0xeb1938,transparent:true,opacity:.40,
      depthWrite:false,blending:THREE.AdditiveBlending
    });
    const silk = new THREE.MeshBasicMaterial({
      color:0x8292a9,transparent:true,opacity:.24,depthWrite:false
    });

    const hiSphere = new THREE.SphereGeometry(1,24,16);
    function ellipsoid(parent,material,pos,scale) {
      const o=new THREE.Mesh(hiSphere,material);
      o.position.set(...pos);o.scale.set(...scale);parent.add(o);return o;
    }
    const abdomen = ellipsoid(spider,abdomenMat,[0,.61,-.02],[.69,.87,.52]);
    const carapace = ellipsoid(spider,cuticle,[0,-.49,.30],[.51,.53,.43]);
    ellipsoid(spider,cuticle,[0,-.75,.43],[.42,.28,.35]); // eye hood
    // Stalk joining prosoma and opisthosoma.
    ellipsoid(spider,jointMat,[0,-.04,.15],[.18,.18,.18]);
    // Book lung surfaces and pedicel rings.
    for(const s of [-1,1]) {
      ellipsoid(spider,jointMat,[s*.36,.08,.34],[.12,.22,.06]);
      ellipsoid(spider,abdomenMat,[s*.10,-1.09,.62],[.14,.27,.16]);
    }

    // Curved dorsal abdomen seams, chitin segmentation and velvet rim.
    function thread(points,radius,mat,parent,segments=16){
      const spline=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
      const tube=new THREE.Mesh(new THREE.TubeGeometry(spline,segments,radius,5,false),mat);
      parent.add(tube);return tube;
    }
    const stripeMat = new THREE.MeshStandardMaterial({
      color:0x612c38,metalness:.15,roughness:.59,transparent:true,opacity:.53
    });
    for(let k=-2;k<=2;k++) {
      const t=k*.24, x=Math.sin(t)*.6;
      const pts=[];
      for(let i=0;i<=18;i++) {
        const a=-1.1+i/18*2.2;
        const y=.61+Math.sin(a)*.79;
        const xx=x*Math.cos(a*.63);
        const d=1-(xx/.69)**2-((y-.61)/.88)**2;
        const z=-.02+.526*Math.sqrt(Math.max(.03,d));
        pts.push([xx,y,z+.009]);
      }
      thread(pts,.008,stripeMat,spider,28);
    }
    // Curved, anatomically placed "red widow" hourglass/chevrons.
    function mark(points){
      const vertices=[],uv=[];
      for(const [x,y] of points) {
        const delta=1-(x/.69)**2-((y-.61)/.87)**2;
        vertices.push(x,y,-.02+.535*Math.sqrt(Math.max(.03,delta))+.016);
        uv.push(x,y);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
      geometry.setIndex(points.map((_,i)=>i));
      // Use a triangle fan for the small sign, all on the anterior surface.
      const indices=[];
      for(let i=1;i<points.length-1;i++)indices.push(0,i,i+1);
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      const mesh=new THREE.Mesh(geometry,redMark);spider.add(mesh);return mesh;
    }
    mark([[-.33,.97],[.31,.97],[.10,.66],[0,.52],[-.13,.70]]);
    mark([[-.08,.54],[.09,.54],[.30,.23],[-.31,.23]]);

    // Eight individual eye beads + little specular corneal highlights.
    const eyeLocations=[
      [-.24,-.76,.74],[.24,-.76,.74],
      [-.105,-.73,.78],[.105,-.73,.78],
      [-.31,-.65,.64],[.31,-.65,.64],
      [-.18,-.57,.76],[.18,-.57,.76]
    ];
    for(let i=0;i<eyeLocations.length;i++) {
      const p=eyeLocations[i];
      const r=i<4?.098:.070;
      ellipsoid(spider,eyeMat,p,[r,r*.86,r*.59]);
      ellipsoid(spider,ivory,[p[0]-.025,p[1]+.024,p[2]+r*.5],[r*.18,r*.13,r*.12]);
    }

    // Chelicerae and black silk glands at the bottom of the head.
    const fangMat = new THREE.MeshPhysicalMaterial({
      color:0x24151b,metalness:.42,roughness:.19,clearcoat:.9
    });
    for (const s of [-1,1]) {
      ellipsoid(spider,legMat,[s*.16,-1.12,.68],[.17,.20,.17]);
      thread([
        [s*.18,-1.17,.74],
        [s*.23,-1.34,.72],
        [s*.17,-1.49,.57],
        [s*.09,-1.56,.51]
      ],.034,fangMat,spider,20);
    }

    // Realistic multi-segment spider legs: coxa / femur / patella /
    // tibia / metatarsus / tarsus. 4 mirrored pairs = eight legs.
    const legSets=[];
    const segmentsPerLeg=5;
    const ringGeom=new THREE.SphereGeometry(1,14,9);
    function segmentBetween(a,b,thickStart,thickEnd,material,group) {
      const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);
      const length=A.distanceTo(B);
      const geometry=new THREE.CylinderGeometry(thickEnd,thickStart,length,11,1,false);
      const mesh=new THREE.Mesh(geometry,material);
      mesh.position.copy(A).add(B).multiplyScalar(.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());
      group.add(mesh);
      return mesh;
    }
    function tinyJoint(group,p,r) {
      const m=new THREE.Mesh(ringGeom,jointMat);
      m.position.set(...p);m.scale.setScalar(r);group.add(m);
    }
    const routes=[
      // each index: coxa, femur high knuckle, patella, tibia, metatarsus, distal tip
      [[.36,-.19,.29],[.67,-.06,.44],[1.08,.90,.47],[1.88,1.46,.22],[2.52,1.35,.17],[2.77,1.13,.12]],
      [[.41,-.38,.33],[.80,-.28,.38],[1.61,.56,.38],[2.40,.59,.10],[2.90,.17,.12],[3.07,-.14,.17]],
      [[.42,-.60,.34],[.91,-.68,.38],[1.73,-.36,.29],[2.41,-.90,.12],[2.70,-1.75,.08],[2.72,-2.11,.06]],
      [[.37,-.78,.32],[.76,-.97,.38],[1.46,-1.34,.35],[2.11,-2.02,.10],[2.28,-2.48,.03],[2.34,-2.73,.02]]
    ];
    for(const side of [-1,1]) {
      for(let index=0;index<4;index++) {
        const pts=routes[index].map(p=>[side*p[0],p[1],p[2]]);
        const base=pts[0];
        const g=new THREE.Group();
        g.position.set(...base);
        const offsets=pts.map(p=>[p[0]-base[0],p[1]-base[1],p[2]-base[2]]);
        const radii=[.104,.084,.065,.048,.029,.006];
        for(let j=0;j<segmentsPerLeg;j++) {
          segmentBetween(offsets[j],offsets[j+1],radii[j],radii[j+1],
            j===2?cuticle:legMat,g);
          tinyJoint(g,offsets[j+1],radii[j]*.87);
          if(j>0 && j<4){
            const band=new THREE.Mesh(new THREE.TorusGeometry(radii[j]*1.1,.014,5,14),jointMat);
            band.position.set(...offsets[j]);
            g.add(band);
          }
        }
        // A pointed claw terminates the tarsus.
        const final=offsets[offsets.length-1];
        segmentBetween(final,[final[0]+side*.09,final[1]-.13,final[2]-.035],.025,.002,fangMat,g);
        spider.add(g);
        legSets.push({g,side,index,phase:side>0?.35:Math.PI,base:new THREE.Vector3(...base)});
      }
    }

    // Velvety micro-hairs distributed over abdomen and carapace via instancing.
    // Only a handful of draw calls despite hundreds of individual hairs.
    const hairGeo=new THREE.ConeGeometry(1,1,3);
    const hairCount=lowPower?230:620;
    const hairMesh=new THREE.InstancedMesh(hairGeo,hairMat,hairCount);
    const unitUp=new THREE.Vector3(0,1,0);
    const dummy=new THREE.Object3D();
    for(let i=0;i<hairCount;i++) {
      const isAbdomen=i/hairCount<.78;
      const u=random()*2-1,theta=random()*Math.PI*2;
      const rr=Math.sqrt(1-u*u),nx=rr*Math.cos(theta),ny=u,nz=rr*Math.sin(theta);
      const radius=isAbdomen?[.69,.87,.52]:[.51,.53,.43];
      const offset=isAbdomen?[0,.61,-.02]:[0,-.49,.30];
      const position=new THREE.Vector3(
        offset[0]+nx*radius[0]*.98,
        offset[1]+ny*radius[1]*.98,
        offset[2]+nz*radius[2]*.98
      );
      const normal=new THREE.Vector3(nx/radius[0],ny/radius[1],nz/radius[2]).normalize();
      const len=.055+random()*.088;
      dummy.position.copy(position).addScaledVector(normal,len*.35);
      dummy.quaternion.setFromUnitVectors(unitUp,normal);
      dummy.scale.set(.0031+random()*.002,len,.0031+random()*.002);
      dummy.updateMatrix();
      hairMesh.setMatrixAt(i,dummy.matrix);
    }
    hairMesh.instanceMatrix.needsUpdate=true;
    hairMesh.frustumCulled=false;
    spider.add(hairMesh);

    // Rings and the spiderweb exhibit remain, now faded for an organic subject.
    const web=new THREE.Group();web.position.set(0,0,-1.55);world.add(web);
    const webMaterial=new THREE.MeshBasicMaterial({
      color:0xb52b41,transparent:true,opacity:.24,
      depthWrite:false,blending:THREE.AdditiveBlending
    });
    for(let ring=0;ring<5;ring++) {
      const r=1.24+ring*.46;
      const mesh=new THREE.Mesh(new THREE.TorusGeometry(r,.0065,5,160),webMaterial);
      mesh.scale.y=.92;mesh.position.z=-.08*ring;web.add(mesh);
    }
    for(let k=0;k<15;k++) {
      const angle=k/24*Math.PI*2;
      const pts=[];
      for(let j=0;j<=7;j++){
        const radius=.7+j*.52;
        pts.push([Math.cos(angle)*radius,Math.sin(angle)*radius*.93,
          -.08*j+.065*Math.sin(k+j)]);
      }
      thread(pts,.005,webMaterial,web,20);
    }

    // Slowly drifting lab particles/embers.
    const emberAmount=lowPower?120:300;
    const positions=new Float32Array(emberAmount*3);
    const original=new Float32Array(emberAmount*3);
    for(let i=0;i<emberAmount;i++) {
      const a=random()*Math.PI*2,r=1.6+random()*4.5;
      positions[i*3]=Math.cos(a)*r;
      positions[i*3+1]=(random()-.5)*8;
      positions[i*3+2]=(random()-.5)*3.4;
      original.set(positions.subarray(i*3,i*3+3),i*3);
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.BufferAttribute(positions,3));
    const points=new THREE.Points(geometry,new THREE.PointsMaterial({
      color:0xeb4865,size:lowPower?.025:.018,
      transparent:true,opacity:.67,depthWrite:false,
      blending:THREE.AdditiveBlending
    }));
    world.add(points);
    const shockwave=new THREE.Group();shockwave.visible=false;world.add(shockwave);
    for(let j=0;j<4;j++) {
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.8+j*.32,.025,8,130),softRed);
      shockwave.add(ring);
    }
    // GPU optimization: batch the many fixed leg segments and web threads
    // by material, preserving independently animated leg GROUPS.
    function batchFixedMeshes(group, exclude=[]) {
      const bins = new Map();
      for (const child of [...group.children]) {
        if (!child.isMesh || child.isInstancedMesh || exclude.includes(child)) continue;
        if (!bins.has(child.material)) bins.set(child.material, []);
        child.updateMatrix();
        const geo = child.geometry.clone();
        geo.applyMatrix4(child.matrix);
        bins.get(child.material).push({ child, geo });
      }
      for (const [material, members] of bins) {
        if (members.length < 2) {
          for (const item of members) item.geo.dispose();
          continue;
        }
        const indexed = members.every(item => Boolean(item.geo.index));
        if (!indexed) {
          for (const item of members) item.geo.dispose();
          continue;
        }
        const merged = mergeGeometries(members.map(item => item.geo), false);
        members.forEach(item => item.geo.dispose());
        if (!merged) continue;
        const mesh = new THREE.Mesh(merged, material);
        group.add(mesh);
        for (const item of members) {
          group.remove(item.child);
          item.child.geometry.dispose();
        }
      }
    }
    for(const leg of legSets) batchFixedMeshes(leg.g);
    batchFixedMeshes(spider,[abdomen,hairMesh]);
    batchFixedMeshes(web);
    batchFixedMeshes(shockwave);
    document.documentElement.dataset.spiderBatched = "true";
    const cameraTarget=new THREE.Vector3(0,0,0);
    let targetRx=-.12,targetRy=.15,dragging=false;
    let userZoom=0,nightMode=false;
    let mx=0,my=0,velocity=0,scrollProgress=0,shockUntil=0,visible=false;
    let px=0,py=0,frame=0,currQuality=1;
    const baseline=new THREE.Vector3();
    function pointerMove(e){
      const b=host.getBoundingClientRect();
      mx=(e.clientX-b.left)/b.width*2-1;
      my=(e.clientY-b.top)/b.height*2-1;
      if(dragging) {
        targetRy+=((e.clientX-px)||0)*.009;
        targetRx+=((e.clientY-py)||0)*.006;
      }
      px=e.clientX;py=e.clientY;
      for(const eye of []){} // eye highlights have their own screen-space specular movement
    }
    host.addEventListener("pointerdown",e=>{
      if(e.target.closest("button,a"))return;
      dragging=true;px=e.clientX;py=e.clientY;
      host.setPointerCapture?.(e.pointerId);
      host.classList.add("is-dragging");
    });
    host.addEventListener("pointermove",pointerMove,{passive:true});
    host.addEventListener("pointerup",()=>{dragging=false;host.classList.remove("is-dragging")});
    host.addEventListener("pointercancel",()=>{dragging=false;host.classList.remove("is-dragging")});
    host.addEventListener("pointerleave",()=>{mx=my=0});
    document.getElementById("spinWeb")?.addEventListener("click",()=>velocity+=.15);
    document.getElementById("explodeWeb")?.addEventListener("click",()=>{
      shockUntil=performance.now()+1400;
      shockwave.visible=true;
    });
    // Real camera and light controls — each button changes the WebGL scene.
    document.getElementById("spiderZoomIn")?.addEventListener("click",()=>{
      userZoom=Math.min(3.3,userZoom+.95);resize();
    });
    document.getElementById("spiderZoomOut")?.addEventListener("click",()=>{
      userZoom=Math.max(-2.0,userZoom-.95);resize();
    });
    document.getElementById("spiderFront")?.addEventListener("click",()=>{
      targetRy=-scrollProgress*Math.PI*2.6;
      targetRx=-Math.sin(scrollProgress*Math.PI)*.32;
      mx=my=0;userZoom=0;resize();
    });
    document.getElementById("spiderNight")?.addEventListener("click",e=>{
      nightMode=!nightMode;
      e.currentTarget.setAttribute("aria-pressed",String(nightMode));
      renderer.toneMappingExposure=nightMode?1.03:1.72;
      soft.intensity=nightMode?18:110;
      main.intensity=nightMode?48:92;
      document.documentElement.dataset.spiderNight=String(nightMode);
    });
    window.__spider3dSetScroll=(p)=>{scrollProgress=Math.max(0,Math.min(1,p))};

    let desiredCameraZ=10.7;
    function resize(){
      const b=canvas.getBoundingClientRect();
      if(!b.width||!b.height)return;
      renderer.setSize(b.width,b.height,false);
      camera.aspect=b.width/b.height;
      desiredCameraZ=Math.max(6.9,(b.width<480?12.5:10.7)-userZoom);
      if(!Number.isFinite(camera.position.z)) camera.position.z=desiredCameraZ;
      camera.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(canvas);
    resize();
    new IntersectionObserver(entries=>{
      visible=entries[0].isIntersecting;
    },{rootMargin:"220px"}).observe(host);
    const clock=new THREE.Clock();
    let fpsFrames=0,fpsStart=performance.now();
    const webResetScale=new THREE.Vector3(1,1,1);
    const spiderResetScale=new THREE.Vector3(1,1,1);
    let lastRender=0;
    let lastFrameTime=performance.now();
    function animate(now){
      requestAnimationFrame(animate);
      if(!visible||document.hidden)return;
      // Mobile and reduced-motion caps. Desktop 60fps, mobile about 30.
      if(lowPower && now-lastRender<32)return;
      if(reducedMotion && now-lastRender<90)return;
      const dt=Math.min(.045,(now-lastFrameTime)/1000 || .016);
      lastFrameTime=now;lastRender=now;
      const t=now*.001;
      const cinematic=scrollProgress*Math.PI*2.6;
      const desiredY=targetRy+cinematic+mx*.22;
      const desiredX=targetRx+Math.sin(scrollProgress*Math.PI)*.32+my*.10;
      const easing=1-Math.exp(-dt*8.8);
      camera.position.z+=(desiredCameraZ-camera.position.z)*(1-Math.exp(-dt*7.0));
      world.rotation.y+=(desiredY-world.rotation.y)*easing;
      world.rotation.x+=(desiredX-world.rotation.x)*easing;
      world.rotation.z=Math.sin(t*.18)*.012;
      const breath=Math.sin(t*1.45)*.025;
      abdomen.scale.y=.87+breath;
      abdomen.position.y=.61+breath*.5;
      spider.position.y=Math.sin(t*.75)*.055;
      spider.rotation.y=-.20+Math.sin(t*.36)*.055;
      // Independently animated legs, with opposite gait phases.
      for(const l of legSets){
        const walk=Math.sin(t*1.6+l.index*1.7+l.phase);
        const low=Math.cos(t*1.6+l.index*1.7+l.phase);
        l.g.rotation.z=l.side*(.038*walk+.012*Math.sin(t*.48));
        l.g.rotation.x=.026*low;
        l.g.rotation.y=l.side*.015*Math.sin(t*1.18+l.index);
      }
      web.rotation.z=t*.014+scrollProgress*.5;
      web.rotation.y=Math.sin(t*.14)*.09;
      points.rotation.z=-t*.009;
      points.rotation.y=t*.012;
      main.position.x=-3.4+Math.sin(t*.41)*.8;
      redback.intensity=(nightMode?29:64)+Math.sin(t*.63)*12;
      if(Math.abs(velocity)>.0002){targetRy+=velocity*dt*60;velocity*=Math.exp(-dt*7.6)}
      const blast=(shockUntil-now)/1400;
      if(blast>0){
        shockwave.visible=true;
        const wave=1-blast;
        shockwave.scale.setScalar(.4+wave*5.5);
        shockwave.rotation.z=wave*.4;
        for(const ring of shockwave.children)ring.material.opacity=.31*blast;
        web.scale.setScalar(1+Math.sin(wave*Math.PI)*.22);
        spider.scale.setScalar(1+Math.sin(wave*Math.PI)*.12);
      }else{
        shockwave.visible=false;
        web.scale.lerp(webResetScale,1-Math.exp(-dt*7));
        spider.scale.lerp(spiderResetScale,1-Math.exp(-dt*7));
      }
      renderer.render(scene,camera);
      frame++;
      fpsFrames++;
      if(now-fpsStart>2500){
        document.documentElement.dataset.spiderFps=String(Math.round(fpsFrames*1000/(now-fpsStart)));
        document.documentElement.dataset.spiderDrawCalls=String(renderer.info.render.calls);
        fpsFrames=0;fpsStart=now;
      }
    }
    requestAnimationFrame(animate);
    document.documentElement.dataset.webgl="ready";
    document.documentElement.dataset.spiderModel="organic-anatomical-v5";
  }catch(err){
    console.error("Não foi possível renderizar a aranha 3D",err);
    host.classList.add("webgl-fallback");
    document.documentElement.dataset.webgl="unavailable";
  }
}
