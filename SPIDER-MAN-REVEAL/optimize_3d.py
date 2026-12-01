from pathlib import Path
p=Path(r"C:\Users\kauak\OneDrive\Desktop\SPIDER-MAN-REVEAL")
f=p/"three-effects.js"
s=f.read_text(encoding="utf-8")
changes=[
("const MAX_DPR = lowPower ? 1.15 : 1.75;","const MAX_DPR = lowPower ? 1.0 : 1.25;"),
("antialias: !lowPower,","antialias: !lowPower,"),
("const hiSphere = new THREE.SphereGeometry(1,36,24);","const hiSphere = new THREE.SphereGeometry(1,24,16);"),
("const hairCount=lowPower?430:1150;","const hairCount=lowPower?230:620;"),
("const emberAmount=lowPower?220:650;","const emberAmount=lowPower?120:300;"),
("for(let ring=0;ring<7;ring++) {","for(let ring=0;ring<5;ring++) {"),
("for(let k=0;k<24;k++) {","for(let k=0;k<15;k++) {"),
("const clock=new THREE.Clock();","const clock=new THREE.Clock();\n    let desiredCameraZ=10.7;\n    let fpsFrames=0,fpsStart=performance.now();\n    const webResetScale=new THREE.Vector3(1,1,1);\n    const spiderResetScale=new THREE.Vector3(1,1,1);"),
("camera.position.z=Math.max(6.9,(b.width<480?12.5:10.7)-userZoom);","desiredCameraZ=Math.max(6.9,(b.width<480?12.5:10.7)-userZoom);\n      if(!Number.isFinite(camera.position.z)) camera.position.z=desiredCameraZ;"),
("if(lowPower && now-lastRender<31)return;","if(lowPower && now-lastRender<32)return;"),
("const dt=Math.min(.035,(now-lastFrameTime)/1000);","const dt=Math.min(.045,(now-lastFrameTime)/1000 || .016);"),
("const easing=1-Math.exp(-dt*3.6);","const easing=1-Math.exp(-dt*8.8);\n      camera.position.z+=(desiredCameraZ-camera.position.z)*(1-Math.exp(-dt*7.0));"),
("world.rotation.z=Math.sin(t*.18)*.03;","world.rotation.z=Math.sin(t*.18)*.012;"),
("spider.position.y=Math.sin(t*.75)*.10;","spider.position.y=Math.sin(t*.75)*.055;"),
("if(velocity>.0002){targetRy+=velocity;velocity*=.94}","if(Math.abs(velocity)>.0002){targetRy+=velocity*dt*60;velocity*=Math.exp(-dt*7.6)}"),
("web.scale.lerp(new THREE.Vector3(1,1,1),.07);","web.scale.lerp(webResetScale,1-Math.exp(-dt*7));"),
("spider.scale.lerp(new THREE.Vector3(1,1,1),.07);","spider.scale.lerp(spiderResetScale,1-Math.exp(-dt*7));"),
("      renderer.render(scene,camera);\n      frame++;","      renderer.render(scene,camera);\n      frame++;\n      fpsFrames++;\n      if(now-fpsStart>2500){\n        document.documentElement.dataset.spiderFps=String(Math.round(fpsFrames*1000/(now-fpsStart)));\n        document.documentElement.dataset.spiderDrawCalls=String(renderer.info.render.calls);\n        fpsFrames=0;fpsStart=now;\n      }"),
]
for old,new in changes:
 if old not in s: print("MISSING",old[:80]);continue
 s=s.replace(old,new,1)
f.write_text(s,encoding="utf-8")
print("PATCHED",f.stat().st_size)
