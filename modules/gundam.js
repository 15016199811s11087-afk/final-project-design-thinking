import * as THREE from '../assets/vendor/three.module.js';

const OFFICIAL = 'https://www.bandaispirits.co.jp/products/search/detail.php?grp_id=5325&prd_id=';
const MECHANICS = 'https://gget.ggame.jp/en/titles/detail.php?t=i3gcv8kx';
const cssURL = new URL('./gundam.css?v=unicorn-20261202', import.meta.url).href;
const asset = file => new URL('../assets/'+file, import.meta.url).href;
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

import {createUnicornModel} from './unicorn-model.js';
import {mountSketchfabUnicorn} from './sketchfab-unicorn.js';
export {createUnicornModel} from './unicorn-model.js';

export async function mountGundam(container,{lang='en',onProgress=()=>{},completedMissions=[],isComplete=()=>false}={}){
  const zh=lang==='zh'||lang==='zh-Hant',T=(en,tc)=>zh?tc:en;
  const stylesheet=document.createElement('link');stylesheet.rel='stylesheet';stylesheet.href=cssURL;stylesheet.dataset.gundamStyle='';document.head.append(stylesheet);
  let destroyed=false;
  const cards=[
    {file:'poster-unicorn.webp',code:'RX-0',name:'UNICORN GUNDAM',tc:'獨角獸高達',detail:T('The quiet form before the transformation.','變身前，收斂而鮮明嘅單角輪廓。')},
    {file:'poster-rx78.webp',code:'RX-78-2',name:'GUNDAM',tc:'元祖高達',detail:T('A silhouette that started a model-making legacy.','從經典輪廓，認識模型製作嘅起點。')},
    {file:'poster-sazabi.webp',code:'MSN-04',name:'SAZABI',tc:'沙薩比',detail:T('Sculpted armour. A different presence.','鮮紅裝甲，另一種截然不同嘅存在感。')}
  ];
  const products=[
    {id:'rg-unicorn',title:'RG 1/144 Unicorn Gundam',tc:'RG 1/144 獨角獸高達',tag:'REAL GRADE',text:T('A compact model kit with a transformation mechanism.','以 1/144 比例呈現變身機構嘅模型。'),url:OFFICIAL+'4549660167419000'},
    {id:'mgex-unicorn',title:'MGEX 1/100 Unicorn Gundam Ver.Ka',tc:'MGEX 1/100 獨角獸高達 Ver.Ka',tag:'MASTER GRADE EXTREME',text:T('A kit focused on expressive psycho-frame illumination.','以精神感應骨架發光表現為主題嘅模型。'),url:OFFICIAL+'4573102602770000'},
    {id:'rg-rx78',title:'RG 1/144 RX-78-2 Gundam Ver.2.0',tc:'RG 1/144 RX-78-2 高達 Ver.2.0',tag:'REAL GRADE',text:T('Explore the engineering behind an enduring design.','探索經典設計背後嘅內部骨架及關節構造。'),url:OFFICIAL+'4573102671554000'}
  ];
  container.innerHTML=`<article class="gdm">
    <section class="gdm-hero"><img class="gdm-hero-image" src="${asset('posters/gundam-hero.webp')}" alt="${T('AI concept poster of a Unicorn Gundam model','AI 獨角獸高達模型構思海報')}" fetchpriority="high"><div class="gdm-hero-copy"><p class="gdm-eyebrow">BANDAI SPIRITS / GUNPLA</p><h1>GUNDAM<span>${T('Beyond the silhouette.','由輪廓，探索更多。')}</span></h1><p>${T('Look closer. Turn the model. Discover what changes beneath the armour.','近距離觀察、旋轉模型，探索裝甲之下嘅變化。')}</p><a class="gdm-link gdm-link-solid" href="#gdm-lab">${T('Explore the RX-0','探索 RX-0')}</a></div><p class="gdm-hero-credit">${T('AI concept poster · student design exploration','AI 構思海報 · 學生設計探索')}</p></section>
    <section class="gdm-portraits gdm-section"><div class="gdm-heading"><p class="gdm-eyebrow">MACHINE PORTRAITS</p><h2>${T('A design. A presence.','每款設計，獨特存在。')}</h2><p>${T('An original poster series, inspired by collectible model photography.','以收藏級模型攝影為靈感嘅原創海報系列。')}</p></div><div class="gdm-poster-grid">${cards.map(c=>`<figure><img src="${asset('posters/'+c.file)}" loading="lazy" alt="${T('AI concept portrait: '+c.name,'AI 構思海報：'+c.tc)}"><figcaption><span>${c.code}</span><h3>${zh?c.tc:c.name}</h3><p>${c.detail}</p></figcaption></figure>`).join('')}</div><p class="gdm-caption">${T('AI concept posters. These are not official product photographs.','AI 構思海報，並非官方商品照片。')}</p></section>
    <section class="gdm-lab gdm-section" id="gdm-lab"><div class="gdm-heading"><p class="gdm-eyebrow">INTERACTIVE HANGAR / RX-0</p><h2 class="gdm-lab-title">${T('Unicorn. Unleashed.','獨角獸，覺醒。')}</h2><p>${T('Enter the RX-0 hangar. Rotate the detailed machine, activate its transformation, then explore the assembly.','進入 RX-0 機庫，旋轉細看機體，啟動完整變身動畫，再探索裝甲與零件。')}</p><div class="gdm-viewer-switch" role="group" aria-label="${T('Choose an experience','選擇體驗')}"><button data-viewer="showcase" aria-pressed="true">${T('Transformation showcase','變身展示')}</button><button data-viewer="assembly" aria-pressed="false">${T('Assembly exploration','零件探索')}</button></div></div>
      <div class="gdm-engine"><div class="gdm-stage" data-provider="showcase" data-mode="unicorn" data-sequence="idle" tabindex="0" role="region" aria-label="${T('Interactive RX-0 model. Use left and right arrow keys to rotate.','互動 RX-0 模型；可用左右方向鍵旋轉。')}"><div class="gdm-stage-code"><span>RX-0</span><b>${T('UNICORN GUNDAM','獨角獸高達')}</b></div><div class="gdm-canvas-slot" hidden></div><div class="gdm-showcase-slot"><iframe title="${T('Detailed Unicorn Gundam transformation by kurojishi','kurojishi 獨角獸高達詳細變身模型')}" allow="autoplay; fullscreen" allowfullscreen></iframe></div><div class="gdm-loading-cover"><span class="gdm-loading-orbit"></span><p role="status">${T('Opening the RX-0 hangar…','正在打開 RX-0 機庫…')}</p><button data-gdm="load-assembly">${T('Explore the assembly while loading','先探索機體零件')}</button></div><div class="gdm-stage-flash"></div><div class="gdm-scanline"></div><div class="gdm-hotspots" aria-label="${T('Model component markers','模型部件標記')}"></div><div class="gdm-mode-label">UNICORN MODE</div><p class="gdm-stage-hint">${T('DRAG TO ROTATE · ACTIVATE NT-D','拖曳旋轉 · 啟動 NT-D')}</p><div class="gdm-stage-hud"><span class="gdm-system-state">RX-0 / TRANSFORMATION STANDBY</span><strong class="gdm-sequence-title">${T('Unicorn Mode','獨角獸模式')}</strong><div class="gdm-sequence-progress" role="progressbar" aria-label="${T('Transformation progress','變身進度')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i class="gdm-sequence-fill"></i></div><span class="gdm-sequence-step">${T('Ready for your command.','等待你啟動。')}</span><button class="gdm-hud-action" data-gdm="mode">${T('ACTIVATE NT-D','啟動 NT-D')}</button></div></div>
        <aside class="gdm-inspector"><p class="gdm-eyebrow">COMPONENT FILE</p><div class="gdm-part-copy" aria-live="polite"></div><div class="gdm-part-tabs" aria-label="${T('Choose a component','選擇部件')}"></div><div class="gdm-controls"><button data-gdm="mode" class="gdm-primary" aria-pressed="false">${T('Activate Destroy Mode','啟動毀滅模式')}</button><button data-gdm="explode" aria-pressed="false">${T('Separate the assembly','展開組件')}</button><div class="gdm-control-row"><button data-gdm="left" aria-label="${T('Rotate model left','模型向左旋轉')}">↶</button><button data-gdm="right" aria-label="${T('Rotate model right','模型向右旋轉')}">↷</button><button data-gdm="auto" aria-pressed="false">${T('Auto rotate','自動旋轉')}</button><button data-gdm="reset">${T('Reset view','重設視角')}</button></div></div><p class="gdm-mission" aria-live="polite"></p></aside></div>
      <p class="gdm-caption"><span class="gdm-model-credit">${T('Detailed model and original transformation animation:','詳細模型及原有變身動畫：')} <a href="https://sketchfab.com/3d-models/gundam-unicorn-transform-42163d32995d4aa0bdf983f035b4d3dc" target="_blank" rel="noopener">kurojishi / Sketchfab</a>. ${T('The assembly experience is a separate original interactive study, not official CAD.','零件探索為另外製作嘅原創互動示意模型，並非官方 CAD。')}</span> <a href="${MECHANICS}" target="_blank" rel="noopener">${T('Official machine reference','官方機體資料')}</a></p>
    </section>
    <section class="gdm-products gdm-section"><div class="gdm-heading"><p class="gdm-eyebrow">FROM EXPLORATION TO YOUR NEXT BUILD</p><h2>${T('Find your next model.','尋找下一個模型。')}</h2><p>${T('Explore the actual kits on BANDAI SPIRITS. Availability and regional offers are shown by the official destination.','前往 BANDAI SPIRITS 認識真實商品；供應情況及地區優惠以官方網站為準。')}</p></div><div class="gdm-product-grid">${products.map(p=>`<article><a class="gdm-product-image" href="${p.url}" target="_blank" rel="noopener"><img src="${asset('gundam/'+p.id+'.jpg')}" loading="lazy" alt="${zh?p.tc:p.title} ${T('official product photograph','官方商品照片')}"></a><p class="gdm-product-tag">${p.tag}</p><h3>${zh?p.tc:p.title}</h3><p>${p.text}</p><a class="gdm-link" href="${p.url}" target="_blank" rel="noopener">${T('View official product','查看官方商品')}</a></article>`).join('')}</div><p class="gdm-caption">${T('Official product photographs © BANDAI SPIRITS / SOTSU・SUNRISE. This site does not sell, take payments or claim live inventory.','官方商品照片 © BANDAI SPIRITS／創通・SUNRISE；本站不設交易、付款或即時庫存聲明。')}</p></section>
  </article>`;
  const stage=container.querySelector('.gdm-stage'),slot=container.querySelector('.gdm-canvas-slot'),showcaseSlot=container.querySelector('.gdm-showcase-slot'),cover=container.querySelector('.gdm-loading-cover');
  const hotspotLayer=container.querySelector('.gdm-hotspots'),info=container.querySelector('.gdm-part-copy'),tabs=container.querySelector('.gdm-part-tabs');
  const events=new AbortController(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const partData={
    head:{name:T('Helmet & split V-fin','頭部與展開式 V 字天線'),kind:'HEAD / SENSOR',body:T('The white single horn separates into a gold V-fin. The face cover retracts to reveal the green eyes and Gundam face.','白色單角會展開成金色 V 字天線，面罩收起，顯露綠色雙眼與高達面孔。')},
    frame:{name:T('NT-D & psycho-frame','NT-D 與精神感應骨架'),kind:'CORE / TRANSFORMATION',body:T('Watch the armour separate and the red psycho-frame emerge during the transformation. Try the assembly experience for a closer look at its layers.','變身時留意裝甲展開同紅色精神感應骨架顯露；切換零件探索，可以近距離睇清楚各層構造。')},
    magnum:{name:T('Beam Magnum','光束麥格農'),kind:'ARMAMENT / RANGED',body:T('The Beam Magnum is a principal Unicorn weapon. The separate assembly study includes its barrel, sight and five-round E-pac silhouette.','光束麥格農係獨角獸嘅主要武裝；零件探索模型會展示槍管、瞄準器同五發 E-pac 輪廓。')},
    shield:{name:T('Shield & I-Field','盾牌與 I-Field'),kind:'DEFENCE / SHIELD',body:T('The shield changes shape with the machine. Compare the closed white panels with the expanded psycho-frame structure in the assembly study.','盾牌會隨機體轉換形態；喺零件探索中，可以比較收合白甲同展開後嘅精神感應骨架。')},
    backpack:{name:T('Backpack & beam sabers','背包與光束軍刀'),kind:'REAR / EQUIPMENT',body:T('Rotate around the machine to discover its thrusters and beam-saber handles. The assembly view separates the backpack from the torso.','轉到機體背面，探索推進器同光束軍刀握柄；零件視圖可以將背包同軀幹分開。')}
  };
  const visited=new Set();let transformed=false,missionAwarded=completedMissions.includes('gundam')||isComplete('gundam'),selected='head';
  let provider='showcase',remoteReady=false,remoteFailed=false,local=null,auto=false,rotation=-.32,tilt=.015,currentMode=0,targetMode=0,currentExplosion=0,targetExplosion=0,sequence=null,raf=0,last=0,visible=true;
  const modeButtons=[...container.querySelectorAll('[data-gdm="mode"]')],explodeButton=container.querySelector('[data-gdm="explode"]'),autoButton=container.querySelector('[data-gdm="auto"]'),mission=container.querySelector('.gdm-mission');
  const stateLabel=container.querySelector('.gdm-system-state'),sequenceTitle=container.querySelector('.gdm-sequence-title'),sequenceStep=container.querySelector('.gdm-sequence-step'),progressbar=container.querySelector('.gdm-sequence-progress'),modeLabel=container.querySelector('.gdm-mode-label');
  let remote;
  function progress(){
    if(visited.size>=3&&transformed&&!missionAwarded){missionAwarded=true;onProgress('gundam');}
    mission.textContent=missionAwarded?T('Gundam discovery complete. Explorer stamp unlocked.','高達探索完成，已解鎖探索印章。'):T('Inspect '+Math.max(0,3-visited.size)+' more distinct components and complete a transformation.','再探索 '+Math.max(0,3-visited.size)+' 個不同部件，並完成一次變身。');
  }
  function selectPart(id,fromUser=true){
    if(!partData[id])return;selected=id;if(fromUser)visited.add(id);const p=partData[id];
    info.innerHTML='<p class="gdm-part-code">'+p.kind+'</p><h3>'+p.name+'</h3><p>'+p.body+'</p>';
    for(const button of container.querySelectorAll('[data-part]'))button.setAttribute('aria-pressed',String(button.dataset.part===id));
    if(fromUser&&provider==='showcase')remote?.inspect(id);progress();
  }
  for(const [id,p]of Object.entries(partData)){
    const button=document.createElement('button');button.dataset.part=id;button.textContent=p.name;button.setAttribute('aria-pressed','false');tabs.append(button);button.addEventListener('click',()=>selectPart(id),{signal:events.signal});
    const marker=document.createElement('button');marker.className='gdm-hotspot';marker.dataset.part=id;marker.setAttribute('aria-label',p.name);marker.setAttribute('aria-pressed','false');marker.innerHTML='<i></i><span>'+p.kind.split(' / ')[0]+'</span>';hotspotLayer.append(marker);marker.addEventListener('click',()=>selectPart(id),{signal:events.signal});
  }
  selectPart('head',false);
  function updateHUD(){
    const active=!!sequence,mode=currentMode>.98?'destroy':'unicorn';stage.dataset.mode=mode;stage.dataset.sequence=active?'active':'idle';stage.setAttribute('aria-busy',String(active));
    stage.style.setProperty('--gdm-sequence-progress',String(currentMode));progressbar.setAttribute('aria-valuenow',String(Math.round(currentMode*100)));
    modeLabel.textContent=active?'NT-D / TRANSFORMATION':mode==='destroy'?'DESTROY MODE / NT-D':'UNICORN MODE';
    stateLabel.textContent=active?'RX-0 / NT-D SEQUENCE':mode==='destroy'?'RX-0 / PSYCHO-FRAME ACTIVE':'RX-0 / TRANSFORMATION STANDBY';
    sequenceTitle.textContent=active?(targetMode?T('Transforming to Destroy Mode','正在切換至毀滅模式'):T('Returning to Unicorn Mode','正在返回獨角獸模式')):mode==='destroy'?T('Destroy Mode','毀滅模式'):T('Unicorn Mode','獨角獸模式');
    if(active){const f=currentMode;sequenceStep.textContent=f<.22?T('Armour release','裝甲解鎖'):f<.5?T('Inner frame expansion','內部骨架展開'):f<.78?T('V-fin and face transformation','V 字天線及面罩變形'):T('Psycho-frame activation','精神感應骨架啟動');}
    else sequenceStep.textContent=mode==='destroy'?T('Transformation complete. Rotate to explore.','變身完成，可以旋轉細看。'):T('Ready for your command.','等待你啟動。');
    for(const button of modeButtons){button.disabled=active||(provider==='showcase'&&!remoteReady)||(provider==='assembly'&&!local);button.setAttribute('aria-pressed',String(targetMode===1));button.textContent=active?T('TRANSFORMING…','變身中…'):targetMode?T('RETURN TO UNICORN','返回獨角獸模式'):T('ACTIVATE NT-D','啟動 NT-D');}
  }
  function finishSequence(){currentMode=targetMode;sequence=null;transformed=true;remote?.setMode(currentMode);local?.model.setMode(currentMode);progress();updateHUD();}
  function transform(){
    if(sequence||(provider==='showcase'&&!remoteReady))return;targetMode=targetMode?0:1;auto=false;autoButton.setAttribute('aria-pressed','false');remote?.setAutoRotate(false);
    stage.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
    const duration=reduced.matches?0:provider==='showcase'?8708:4800;
    sequence={start:performance.now(),from:currentMode,to:targetMode,duration};
    if(!duration)finishSequence();else updateHUD();
  }
  function ensureLocal(){
    if(local)return true;let renderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch(error){
      slot.innerHTML='<div class="gdm-webgl-fallback"><img src="'+asset('posters/poster-unicorn.webp')+'" alt="'+T('Unicorn concept poster','獨角獸構思海報')+'"><p>'+T('3D assembly is unavailable in this browser. Component descriptions are still available.','呢個瀏覽器暫時無法顯示立體零件模型，仍可查看部件資料。')+'</p></div>';return false;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    slot.append(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(31,1,.1,100);camera.position.set(0,4.9,19.8);camera.lookAt(0,4.4,0);
    scene.add(new THREE.HemisphereLight(0xb8d8ff,0x162032,1.6));
    const key=new THREE.DirectionalLight(0xffffff,4.5);key.position.set(-5,11,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-7,right:7,top:11,bottom:-2});key.shadow.normalBias=.035;scene.add(key);
    const fill=new THREE.DirectionalLight(0x8eddf0,2.8);fill.position.set(7,6,1);scene.add(fill);
    const rim=new THREE.DirectionalLight(0xc8e6ff,5.5);rim.position.set(-4,8,-6);scene.add(rim);
    const glow=new THREE.PointLight(0xff2457,0,10,1.5);glow.position.set(0,4.6,1.8);scene.add(glow);
    const envCanvas=document.createElement('canvas');envCanvas.width=1024;envCanvas.height=512;const cx=envCanvas.getContext('2d');
    const grad=cx.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#b7d3eb');grad.addColorStop(.45,'#354b60');grad.addColorStop(.6,'#1b2938');grad.addColorStop(1,'#0b1420');cx.fillStyle=grad;cx.fillRect(0,0,1024,512);cx.fillStyle='#e1f1ff';cx.fillRect(80,90,90,220);cx.fillStyle='#7e99af';cx.fillRect(500,140,160,100);
    const envTexture=new THREE.CanvasTexture(envCanvas);envTexture.mapping=THREE.EquirectangularReflectionMapping;envTexture.colorSpace=THREE.SRGBColorSpace;const pmrem=new THREE.PMREMGenerator(renderer),envTarget=pmrem.fromEquirectangular(envTexture);scene.environment=envTarget.texture;pmrem.dispose();envTexture.dispose();
    const ground=new THREE.Mesh(new THREE.CylinderGeometry(3.45,3.7,.12,96),new THREE.MeshStandardMaterial({color:0x101d2b,metalness:.64,roughness:.3}));ground.position.y=-.09;ground.receiveShadow=true;scene.add(ground);
    const rings=[];for(const radius of [3.2,3.5,3.85]){const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,.014,5,128),new THREE.MeshBasicMaterial({color:0x69c7e0,transparent:true,opacity:radius===3.5?.65:.2}));ring.rotation.x=-Math.PI/2;ring.position.y=.002;scene.add(ring);rings.push(ring);}
    const model=createUnicornModel();scene.add(model.root);model.setMode(currentMode);model.setExploded(currentExplosion);
    local={renderer,scene,camera,model,glow,ground,rings,envTarget};resizeLocal();
    const pointer=new THREE.Vector2(),raycaster=new THREE.Raycaster();let drag=null;
    renderer.domElement.addEventListener('pointerdown',e=>{if(sequence)return;drag={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:0};renderer.domElement.setPointerCapture(e.pointerId);auto=false;autoButton.setAttribute('aria-pressed','false');},{signal:events.signal});
    renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;drag.moved+=Math.abs(dx)+Math.abs(dy);rotation+=dx*.008;tilt=clamp(tilt+dy*.002,-.18,.22);drag.lastX=e.clientX;drag.lastY=e.clientY;},{signal:events.signal});
    renderer.domElement.addEventListener('pointerup',e=>{if(drag&&drag.moved<7){const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObject(model.root,true).find(h=>h.object.visible);let node=hit?.object;while(node&&!node.userData.part)node=node.parent;if(node?.userData.part)selectPart(node.userData.part);}drag=null;},{signal:events.signal});
    renderer.domElement.addEventListener('pointercancel',()=>{drag=null;},{signal:events.signal});return true;
  }
  let viewportWidth=1,viewportHeight=1;
  function resizeLocal(){if(destroyed)return;remote?.resize?.();if(!local)return;viewportWidth=stage.clientWidth;viewportHeight=stage.clientHeight;local.renderer.setSize(viewportWidth,viewportHeight,false);local.camera.aspect=viewportWidth/viewportHeight;local.camera.position.z=local.camera.aspect<.72?26.5:20.2;local.camera.setViewOffset(viewportWidth,viewportHeight,0,viewportHeight*.065,viewportWidth,viewportHeight);local.camera.updateProjectionMatrix();}
  function chooseProvider(next){
    if(destroyed)return;if(sequence){currentMode=targetMode;sequence=null;}
    if(provider!==next){auto=false;autoButton.setAttribute('aria-pressed','false');remote?.setAutoRotate(false);}provider=next;if(next==='showcase'&&remoteFailed){remote?.dispose();mountRemote();}stage.dataset.provider=next;slot.hidden=next!=='assembly';showcaseSlot.hidden=next!=='showcase';cover.hidden=next!=='showcase'||remoteReady;hotspotLayer.hidden=next!=='assembly';
    if(next==='assembly')ensureLocal();else remote?.setMode(currentMode);
    for(const b of container.querySelectorAll('[data-viewer]'))b.setAttribute('aria-pressed',String(b.dataset.viewer===next));
    explodeButton.disabled=next!=='assembly'||!local;
    container.querySelector('.gdm-stage-hint').textContent=next==='showcase'?T('DRAG TO ROTATE · ACTIVATE NT-D','拖曳旋轉 · 啟動 NT-D'):T('DRAG TO ROTATE · SELECT A COMPONENT','拖曳旋轉 · 選擇零件標記');
    updateHUD();resizeLocal();
  }
  for(const b of container.querySelectorAll('[data-viewer]'))b.addEventListener('click',()=>chooseProvider(b.dataset.viewer),{signal:events.signal});
  container.querySelector('[data-gdm="load-assembly"]').addEventListener('click',()=>chooseProvider('assembly'),{signal:events.signal});
  const observer=new ResizeObserver(resizeLocal);observer.observe(stage);
  const intersection=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;},{rootMargin:'220px'});intersection.observe(stage);
  const projected=new THREE.Vector3();
  function draw(time){
    if(destroyed)return;raf=requestAnimationFrame(draw);if(time-last<30)return;const dt=Math.min((time-last)/1000,.06)||.016;last=time;if(document.hidden)return;
    if(sequence){const q=clamp((time-sequence.start)/sequence.duration,0,1),eased=q*q*(3-2*q);currentMode=sequence.from+(sequence.to-sequence.from)*eased;if(provider==='showcase')remote?.setMode(currentMode);updateHUD();if(q===1)finishSequence();}
    if(provider!=='assembly'||!local||!visible)return;
    if(auto&&!reduced.matches)rotation+=dt*.22;local.model.root.rotation.set(tilt,rotation,0);
    currentExplosion+=(targetExplosion-currentExplosion)*(reduced.matches?1:1-Math.exp(-dt*4.5));local.model.setMode(currentMode);local.model.setExploded(currentExplosion);local.model.animate?.(time/1000,currentMode);local.glow.intensity=currentMode*7;local.model.root.updateMatrixWorld(true);
    for(const marker of hotspotLayer.children){const id=marker.dataset.part;projected.copy(local.model.anchors[id]);if(id==='head')projected.y+=currentMode*.18+currentExplosion*.48;local.model.root.localToWorld(projected);projected.project(local.camera);marker.style.left=clamp((projected.x*.5+.5)*viewportWidth,24,viewportWidth-24)+'px';marker.style.top=clamp((-projected.y*.5+.5)*viewportHeight,110,viewportHeight-190)+'px';marker.style.opacity=projected.z>1?'0':'1';}
    local.renderer.render(local.scene,local.camera);
  }
  raf=requestAnimationFrame(draw);
  const notice=document.createElement('p');notice.className='gdm-remote-notice';notice.hidden=true;notice.setAttribute('role','status');container.querySelector('.gdm-viewer-switch').after(notice);
  function mountRemote(){
    remoteFailed=false;remoteReady=false;notice.hidden=true;cover.querySelector('p').textContent=T('Opening the RX-0 hangar…','正在打開 RX-0 機庫…');
    remote=mountSketchfabUnicorn({iframe:showcaseSlot.querySelector('iframe'),onReady:()=>{if(destroyed)return;remoteReady=true;cover.hidden=true;remote?.setMode(currentMode);remote?.resize?.();updateHUD();},onError:()=>{if(destroyed)return;remoteFailed=true;notice.hidden=false;notice.textContent=T('The detailed showcase could not load. Assembly exploration is available; select Transformation showcase to retry.','詳細模型暫時未能載入，仍可探索機體零件；再按「變身展示」可以重試。');chooseProvider('assembly');}});
  }
  mountRemote();chooseProvider('showcase');
  container.querySelector('a[href="#gdm-lab"]').addEventListener('click',e=>{e.preventDefault();stage.closest('section').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});},{signal:events.signal});
  stage.addEventListener('keydown',e=>{if(e.target.tagName==='BUTTON'||sequence)return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const delta=e.key==='ArrowLeft'?-.2:.2;if(provider==='showcase')remote?.rotate(delta);else rotation+=delta;}},{signal:events.signal});
  for(const b of container.querySelectorAll('[data-gdm]'))b.addEventListener('click',()=>{const act=b.dataset.gdm;
    if(act==='mode')transform();
    if(act==='explode'){targetExplosion=1-targetExplosion;explodeButton.setAttribute('aria-pressed',String(!!targetExplosion));explodeButton.textContent=targetExplosion?T('Reassemble the model','收合模型組件'):T('Separate the assembly','展開組件');}
    if(act==='left'||act==='right'){const delta=act==='left'?-.28:.28;if(provider==='showcase')remote?.rotate(delta);else rotation+=delta;}
    if(act==='auto'){auto=!auto;autoButton.setAttribute('aria-pressed',String(auto));if(provider==='showcase')remote?.setAutoRotate(auto);}
    if(act==='reset'){rotation=-.32;tilt=.015;auto=false;autoButton.setAttribute('aria-pressed','false');remote?.reset();remote?.setMode(currentMode);}
  },{signal:events.signal});
  return()=>{
    if(destroyed)return;destroyed=true;cancelAnimationFrame(raf);events.abort();observer.disconnect();intersection.disconnect();remote?.dispose();
    if(local){local.scene.traverse(o=>{o.geometry?.dispose();});for(const material of local.model.materials)material.dispose();local.model.textures?.forEach(t=>t.dispose());local.ground.material.dispose();for(const ring of local.rings)ring.material.dispose();local.envTarget.dispose();local.renderer.dispose();local.renderer.forceContextLoss();local.renderer.domElement.remove();}
    stylesheet.remove();
  };
}
