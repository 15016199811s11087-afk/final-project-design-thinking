import * as THREE from '../assets/vendor/three.module.js';
import {createUnicornModel} from './unicorn-model.js?v=unicorn-refined-20261203';

/** Local renderer for the original student-built mesh. No hosted model or API. */
export function mountUnicornStage(host,{variant='hero',initialMode=0,lang='en',onToggle=()=>{},onPart=()=>{},labels={}}={}){
  const zh=lang==='zh'||lang==='zh-Hant',text=(en,tc)=>zh?tc:en;
  const events=new AbortController();let disposed=false,visible=true,dirty=true,mode=initialMode,raf=0,last=0;
  let yaw=variant==='parts'?-.28:-.34,pitch=.015,selected='head',drag=null;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  host.tabIndex=0;host.setAttribute('role','region');host.setAttribute('aria-label',variant==='hero'?text('Original Unicorn model. Drag to rotate. Click the model or press Enter to transform.','原創獨角獸模型，拖曳旋轉，按模型或 Enter 變身。'):text('Unicorn parts model. Drag to rotate and select a labelled part.','獨角獸零件模型，拖曳旋轉並選擇零件標記。'));
  let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch(error){
    const message=document.createElement('p');message.className='gdm-render-message';message.textContent=text('This browser could not open the 3D model. Try a browser with WebGL enabled.','呢個瀏覽器未能開啟立體模型，請使用支援 WebGL 嘅瀏覽器。');host.append(message);
    return {setMode:()=>{},setSelectedPart:()=>{},resetView:()=>{},dispose(){message.remove();}};
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,variant==='parts'?1.25:1.65));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.97;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x07101a,0);renderer.domElement.setAttribute('aria-hidden','true');renderer.domElement.style.touchAction='pan-y';host.prepend(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(28,1,.1,150);
  scene.add(new THREE.HemisphereLight(0xd9e8ff,0x26303c,.75));
  const key=new THREE.DirectionalLight(0xfffaf2,3.5);key.position.set(-6,11,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-6,right:6,top:11,bottom:-2});key.shadow.normalBias=.025;key.shadow.bias=-.00005;key.shadow.radius=3;scene.add(key);
  const fill=new THREE.DirectionalLight(0xc3def8,1.15);fill.position.set(6,5,7);scene.add(fill);
  const rim=new THREE.DirectionalLight(0xccefff,3.7);rim.position.set(3,9,-6);scene.add(rim);
  const redLight=new THREE.PointLight(0xff1644,0,9,1.6);redLight.position.set(0,4.9,1.5);scene.add(redLight);
  const envCanvas=document.createElement('canvas');envCanvas.width=1024;envCanvas.height=512;
  const ctx=envCanvas.getContext('2d');let environment;
  if(ctx){
    const gradient=ctx.createLinearGradient(0,0,0,512);gradient.addColorStop(0,'#c9d6e3');gradient.addColorStop(.43,'#6b7d8b');gradient.addColorStop(.6,'#253342');gradient.addColorStop(1,'#0b121c');ctx.fillStyle=gradient;ctx.fillRect(0,0,1024,512);
    ctx.fillStyle='#f3f4ed';ctx.fillRect(85,90,85,245);ctx.fillStyle='#b1cadd';ctx.fillRect(565,100,145,160);ctx.fillStyle='#718ca1';ctx.fillRect(870,80,40,240);
    const source=new THREE.CanvasTexture(envCanvas);source.mapping=THREE.EquirectangularReflectionMapping;source.colorSpace=THREE.SRGBColorSpace;
    const generator=new THREE.PMREMGenerator(renderer);environment=generator.fromEquirectangular(source);scene.environment=environment.texture;generator.dispose();source.dispose();
  }
  const model=createUnicornModel({equipment:variant==='parts'});model.root.rotation.y=yaw;scene.add(model.root);
  // Share only renderer-owned micro surface maps within this one model instance.
  let seed=641;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const pixels=new Uint8Array(128*128*4);for(let i=0;i<pixels.length;i+=4){const n=225+Math.floor(rand()*24);pixels[i]=pixels[i+1]=pixels[i+2]=n;pixels[i+3]=255;}
  const micro=new THREE.DataTexture(pixels,128,128);micro.wrapS=micro.wrapT=THREE.RepeatWrapping;micro.repeat.set(9,9);micro.needsUpdate=true;
  for(const material of model.materials){if(material.isMeshStandardMaterial&&material.color.r>.65&&material.color.g>.65&&material.color.b>.65&&!material.map){material.roughnessMap=micro;material.envMapIntensity=.68;material.needsUpdate=true;}}
  const floor=new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.62,.12,96),new THREE.MeshStandardMaterial({color:0x14202c,metalness:.43,roughness:.43}));floor.position.y=-.075;floor.receiveShadow=true;scene.add(floor);
  const rimRing=new THREE.Mesh(new THREE.TorusGeometry(2.56,.012,5,144),new THREE.MeshBasicMaterial({color:0x7f97aa,transparent:true,opacity:.32}));rimRing.rotation.x=-Math.PI/2;rimRing.position.y=-.008;scene.add(rimRing);
  const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64;const gc=glowCanvas.getContext('2d');let glowTexture;
  const glowSprites=[];
  if(gc){const g=gc.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,65,95,.8)');g.addColorStop(.27,'rgba(255,25,70,.28)');g.addColorStop(1,'rgba(255,0,30,0)');gc.fillStyle=g;gc.fillRect(0,0,64,64);glowTexture=new THREE.CanvasTexture(glowCanvas);
    for(const [x,y,size]of [[0,5.45,3.2],[-.5,2.3,1.8],[.5,2.3,1.8]]){const m=new THREE.SpriteMaterial({map:glowTexture,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});const sprite=new THREE.Sprite(m);sprite.position.set(x,y,-.92);sprite.scale.set(size,size,1);model.root.add(sprite);glowSprites.push(sprite);}
  }
  // Frame visible armour only: hidden equipment and glow sprites must not shrink the machine.
  function visibleBounds(){const result=new THREE.Box3();model.root.updateMatrixWorld(true);model.root.traverse(object=>{if(!object.isMesh)return;let node=object;while(node){if(!node.visible)return;node=node.parent;}if(!object.geometry.boundingBox)object.geometry.computeBoundingBox();result.union(object.geometry.boundingBox.clone().applyMatrix4(object.matrixWorld));});return result;}
  model.setMode(0);const bounds=visibleBounds();model.setMode(1);bounds.union(visibleBounds());model.setMode(mode);model.setExploded?.(0);
  const size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
  let width=1,height=1;
  function resize(){if(disposed)return;width=Math.max(1,host.clientWidth);height=Math.max(1,host.clientHeight);renderer.setSize(width,height,false);camera.aspect=width/height;
    const tangent=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));const framing=variant==='parts'?1.18:1.075;
    const distance=Math.max(size.y/(2*tangent),size.x/(2*tangent*camera.aspect))*framing+size.z*.45;
    camera.position.set(center.x,center.y+.08,center.z+distance);camera.lookAt(center.x,center.y+.04,center.z);camera.updateProjectionMatrix();dirty=true;
  }
  const markers=new Map();let overlay,leaders;
  const svgNS='http://www.w3.org/2000/svg';
  if(variant==='parts'){
    overlay=document.createElement('div');overlay.className='gdm-model-labels';overlay.setAttribute('aria-label',text('Model parts','機體零件'));
    leaders=document.createElementNS(svgNS,'svg');leaders.classList.add('gdm-model-leaders');leaders.setAttribute('aria-hidden','true');overlay.append(leaders);
    for(const [id,label]of Object.entries(labels)){
      if(!model.anchors[id])continue;const line=document.createElementNS(svgNS,'path');line.setAttribute('fill','none');line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','1');leaders.append(line);
      const button=document.createElement('button');button.type='button';button.className='gdm-part-marker';button.dataset.part=id;button.textContent=label;button.setAttribute('aria-pressed',String(id===selected));
      button.addEventListener('click',event=>{event.stopPropagation();setSelectedPart(id);onPart(id);},{signal:events.signal});overlay.append(button);markers.set(id,{button,line});
    }host.append(overlay);
  }
  const point=new THREE.Vector3();
  const offsets={head:[-72,-25],frame:[-92,-4],magnum:[-72,16],shield:[78,25],backpack:[82,-42]};
  function updateMarkers(){if(!overlay)return;leaders.setAttribute('viewBox','0 0 '+width+' '+height);
    for(const [id,{button,line}]of markers){point.copy(model.anchors[id]);model.root.localToWorld(point);point.project(camera);const ax=(point.x*.5+.5)*width,ay=(-point.y*.5+.5)*height;
      const bw=button.offsetWidth||100,bh=button.offsetHeight||44;let [dx,dy]=offsets[id]||[60,0];
      if(width<440){dx*=.57;dy*=.8;}
      const bx=clamp(ax+dx,bw/2+10,width-bw/2-10),by=clamp(ay+dy,bh/2+16,height-bh/2-12);
      button.style.left=bx+'px';button.style.top=by+'px';line.setAttribute('d','M '+ax.toFixed(1)+' '+ay.toFixed(1)+' L '+bx.toFixed(1)+' '+by.toFixed(1));
      const shown=point.z<1&&point.z>-1;button.style.visibility=shown?'visible':'hidden';line.style.visibility=shown?'visible':'hidden';
    }
  }
  function setSelectedPart(id){selected=id;for(const [part,{button,line}]of markers){const chosen=part===id;button.setAttribute('aria-pressed',String(chosen));line.style.opacity=chosen?'1':'.45';}host.dataset.selectedPart=id;dirty=true;}
  function setMode(value){mode=clamp(Number(value)||0,0,1);model.setMode(mode);host.dataset.mode=mode>.98?'destroy':'unicorn';dirty=true;}
  function resetView(){yaw=variant==='parts'?-.28:-.34;pitch=.015;dirty=true;}
  const pointer=new THREE.Vector2(),ray=new THREE.Raycaster();
  function pick(event){const rect=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);ray.setFromCamera(pointer,camera);
    const hit=ray.intersectObject(model.root,true).find(h=>{let node=h.object;while(node){if(!node.visible||node.isSprite)return false;node=node.parent;}return true;});
    if(!hit)return;if(variant==='hero'){onToggle();return;}let node=hit.object;while(node&&!node.userData.part)node=node.parent;if(node?.userData.part){setSelectedPart(node.userData.part);onPart(node.userData.part);}
  }
  renderer.domElement.addEventListener('pointerdown',event=>{drag={x:event.clientX,y:event.clientY,distance:0};renderer.domElement.setPointerCapture(event.pointerId);host.dataset.dragging='false';},{signal:events.signal});
  renderer.domElement.addEventListener('pointermove',event=>{if(!drag)return;const dx=event.clientX-drag.x,dy=event.clientY-drag.y;drag.distance+=Math.abs(dx)+Math.abs(dy);yaw+=dx*.008;pitch=clamp(pitch+dy*.0025,-.2,.24);drag.x=event.clientX;drag.y=event.clientY;host.dataset.dragging=String(drag.distance>6);dirty=true;},{signal:events.signal});
  renderer.domElement.addEventListener('pointerup',event=>{if(drag&&drag.distance<7)pick(event);drag=null;host.dataset.dragging='false';},{signal:events.signal});
  renderer.domElement.addEventListener('pointercancel',()=>{drag=null;host.dataset.dragging='false';},{signal:events.signal});
  host.addEventListener('keydown',event=>{if(event.target.tagName==='BUTTON')return;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)){event.preventDefault();if(event.key==='ArrowLeft')yaw-=.16;if(event.key==='ArrowRight')yaw+=.16;if(event.key==='ArrowUp')pitch=clamp(pitch-.05,-.2,.24);if(event.key==='ArrowDown')pitch=clamp(pitch+.05,-.2,.24);dirty=true;}
    if(variant==='hero'&&(event.key==='Enter'||event.key===' ')){event.preventDefault();onToggle();}
  },{signal:events.signal});
  const observer=new ResizeObserver(resize);observer.observe(host);resize();setMode(mode);setSelectedPart(selected);
  const intersection=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;if(visible)dirty=true;},{rootMargin:'180px'});intersection.observe(host);
  function draw(time){if(disposed)return;raf=requestAnimationFrame(draw);if(time-last<30||!visible||document.hidden)return;last=time;
    model.root.rotation.set(pitch,yaw,0);if(mode>.02)model.animate?.(time);redLight.intensity=mode*1.5;for(const sprite of glowSprites)sprite.material.opacity=mode*.075;
    model.root.updateMatrixWorld(true);updateMarkers();renderer.render(scene,camera);dirty=false;
  }raf=requestAnimationFrame(draw);
  return {setMode,setSelectedPart,resetView,dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);events.abort();observer.disconnect();intersection.disconnect();
    for(const sprite of glowSprites){model.root.remove(sprite);sprite.material.dispose();}glowTexture?.dispose();model.dispose?.();micro.dispose();floor.geometry.dispose();floor.material.dispose();rimRing.geometry.dispose();rimRing.material.dispose();environment?.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();overlay?.remove();
  }};
}
