import * as THREE from '../assets/vendor/three.module.js';

const OFFICIAL = 'https://www.bandaispirits.co.jp/products/search/detail.php?grp_id=5325&prd_id=';
const MECHANICS = 'https://gget.ggame.jp/en/titles/detail.php?t=i3gcv8kx';
const cssURL = new URL('./gundam.css', import.meta.url).href;
const asset = file => new URL('../assets/'+file, import.meta.url).href;
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

/** Original, stylised assembly mesh for an academic interaction prototype.
 *  It is not an official BANDAI model/CAD file or a parts-accurate assembly guide. */
export function createUnicornModel(){
  const root = new THREE.Group(); root.name='RX-0 concept assembly';
  const allMaterials = new Set();
  const material=(color,roughness=.4,metalness=.14,extra={})=>{const m=new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});allMaterials.add(m);return m;};
  const white=material(0xf6f7f5,.31,.14),pearl=material(0xdce2e6,.35,.22),light=material(0xffffff,.26,.18);
  const navy=material(0x202b3d,.32,.3),frame=material(0x303944,.4,.48),silver=material(0x8f9ba6,.28,.7),black=material(0x0b1119,.53,.26);
  const red=material(0xf1224b,.3,.25,{emissive:0xe60026,emissiveIntensity:0});
  const eye=material(0x6cffe5,.2,.18,{emissive:0x28e9bd,emissiveIntensity:1.5});
  const gold=material(0xe4be53,.26,.65),chin=material(0xb91b30,.37,.28);
  const redParts=[],motions=[],explodes=[];
  function group(parent,name,pos=[0,0,0],part){const g=new THREE.Group();g.name=name;g.position.set(...pos);if(part)g.userData.part=part;parent.add(g);return g;}
  function mesh(parent,geometry,mat,pos=[0,0,0],rot=[0,0,0],part){const m=new THREE.Mesh(geometry,mat);m.position.set(...pos);m.rotation.set(rot[0]||0,rot[1]||0,rot[2]||0);m.castShadow=true;m.receiveShadow=true;if(part)m.userData.part=part;parent.add(m);return m;}
  function box(parent,w,h,d,pos,mat=white,rot=[0,0,0],part){return mesh(parent,new THREE.BoxGeometry(w,h,d),mat,pos,rot,part);}
  function plate(parent,w,h,d,pos,mat=white,cut=.12,rot=[0,0,0],points){
    const p=points||[[-.5+cut,-.5],[.5-cut,-.5],[.5,-.5+cut],[.5,.5-cut],[.5-cut,.5],[-.5+cut,.5],[-.5,.5-cut],[-.5,-.5+cut]];
    const s=new THREE.Shape();p.forEach(([x,y],i)=>i?s.lineTo(x*w,y*h):s.moveTo(x*w,y*h));s.closePath();
    const bevel=Math.min(w,h,d)*.14;
    const geo=new THREE.ExtrudeGeometry(s,{depth:d-bevel*2,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:1});
    geo.translate(0,0,-(d-bevel*2)/2);return mesh(parent,geo,mat,pos,rot);
  }
  function cyl(parent,r,h,pos,mat=frame,rot=[0,0,Math.PI/2],r2=r){return mesh(parent,new THREE.CylinderGeometry(r2,r,h,12,1),mat,pos,rot);}
  function line(parent,w,h,pos,mat=black){return box(parent,w,h,.009,pos,mat);}
  function psycho(parent,w,h,d,pos,rot){const m=plate(parent,w,h,d,pos,red,.1,rot);redParts.push(m);return m;}
  function motion(object,delta,rotation){motions.push({object,position:object.position.clone(),rotation:object.rotation.clone(),delta:new THREE.Vector3(...delta),turn:rotation?new THREE.Vector3(...rotation):null});return object;}
  function explode(object,delta){explodes.push({object,position:object.position.clone(),delta:new THREE.Vector3(...delta)});}
  function vents(parent,x,y,z,w,h,count=4){plate(parent,w,h,.08,[x,y,z],navy,.12);for(let n=0;n<count;n++)line(parent,w*.76,.026,[x,y-h*.34+n*(h*.68/(count-1)),z+.047],silver);}
  function joint(parent,x,y,z,r=.22){cyl(parent,r,.25,[x,y,z]);cyl(parent,r*.6,.262,[x,y,z],silver);cyl(parent,r*.3,.27,[x,y,z],navy);}
  function panelMarks(parent,x,y,z,scale=1){line(parent,.11*scale,.018*scale,[x,y,z],frame);line(parent,.06*scale,.018*scale,[x-.025*scale,y-.04*scale,z],frame);}
  const torso=group(root,'Chest and cockpit',[0,5.12,0],'frame');explode(torso,[0,.08,0]);
  plate(torso,1.65,1.32,.75,[0,0,-.06],navy,.2);
  plate(torso,1.22,1.25,.75,[0,-.27,.04],frame,.15);
  psycho(torso,1.5,.11,.07,[0,-.31,.463]);psycho(torso,.17,1.16,.07,[0,-.18,.48]);
  for(const side of [-1,1]){
    const panel=plate(torso,.81,.65,.29,[side*.43,.22,.42],navy,.1,[0,side*.12,side*-.07]);motion(panel,[side*.13,.1,.015]);
    plate(torso,.64,.24,.12,[side*.45,.52,.39],white,.08,[0,0,side*-.04]);
    const outer=plate(torso,.37,.74,.3,[side*.77,-.09,.3],white,.14,[0,side*.12,side*.08]);motion(outer,[side*.08,0,0]);
    vents(torso,side*.43,.18,.594,.43,.28,4);
    plate(torso,.47,.18,.12,[side*.43,-.14,.6],pearl,.1);
    for(let y=0;y<3;y++)line(torso,.09,.025,[side*.77,-.12+y*.12,.46],frame);
    panelMarks(torso,side*.56,.46,.603,.8);
  }
  plate(torso,.44,.37,.16,[0,.22,.51],white,.05);
  plate(torso,.32,.25,.09,[0,-.22,.53],pearl,.18);
  for(let n=0;n<3;n++)plate(torso,1.1-n*.1,.2,.56,[0,-.74-n*.2,0],n%2?white:frame,.16);
  const hip=group(root,'Pelvis',[0,3.76,0],'frame');
  plate(hip,1.4,.55,.72,[0,0,0],navy,.18);plate(hip,.45,.52,.31,[0,-.09,.41],white,.12);
  psycho(hip,.13,.42,.1,[0,-.05,.59]);
  for(const side of [-1,1]){
    const skirt=plate(hip,.63,.86,.24,[side*.48,-.43,.48],white,.08,[.16,0,side*-.055]);motion(skirt,[side*.1,-.03,.04]);
    plate(hip,.47,.19,.05,[side*.48,-.65,.63],pearl,.07);line(hip,.37,.02,[side*.48,-.3,.635],frame);panelMarks(hip,side*.55,-.53,.64,.8);
    plate(hip,.47,.75,.5,[side*.87,-.38,-.02],white,.14,[0,0,side*-.11]);
    plate(hip,.6,.75,.22,[side*.45,-.42,-.47],white,.12,[.14,0,0]);
  }
  // Helmet and independently moving face cover / V-fin.
  const head=group(root,'Helmet and V-fin',[0,6.55,.03],'head');motion(head,[0,.18,0]);explode(head,[0,.48,.05]);
  cyl(head,.16,.28,[0,-.45,0],frame,[0,0,0]);
  plate(head,.83,.9,.68,[0,.03,0],white,.22);
  plate(head,.66,.26,.57,[0,.48,-.05],light,.22);
  for(const side of [-1,1]){
    plate(head,.27,.66,.53,[side*.42,-.05,-.01],white,.2,[0,side*.12,side*.05]);
    plate(head,.15,.43,.24,[side*.43,-.16,.3],pearl,.1,[0,0,side*-.1]);
    cyl(head,.115,.045,[side*.53,.01,.03],silver,[0,0,Math.PI/2]);
    for(let j=0;j<2;j++)line(head,.09,.027,[side*.43,-.12-j*.08,.439],black);
  }
  plate(head,.61,.26,.1,[0,.13,.39],navy,.2);
  const face=group(head,'Gundam face',[0,-.14,.42]);
  plate(face,.42,.37,.09,[0,0,.03],light,.22);
  for(const side of [-1,1]){
    plate(face,.19,.065,.035,[side*.12,.17,.08],eye,.03,[0,0,side*.12]);
    plate(face,.09,.16,.06,[side*.23,-.04,.08],pearl,.07,[0,0,side*-.19]);
  }
  plate(face,.12,.18,.09,[0,-.2,.09],chin,.12);
  for(let n=0;n<2;n++)line(face,.17,.018,[0,-.035-n*.06,.094],navy);
  const unicornCover=plate(head,.56,.58,.14,[0,-.13,.52],white,.14,[],[[-.5,.45],[.5,.45],[.43,-.06],[.2,-.5],[-.2,-.5],[-.43,-.06]]);
  const coverBase=unicornCover.position.clone();
  plate(head,.16,.24,.18,[0,.48,.36],pearl,.12);
  box(head,.13,.075,.04,[0,.57,.47],eye);
  const horn=group(head,'Single horn',[0,.53,.39]);
  const hornShell=plate(horn,.19,1.05,.1,[0,.49,0],white,.04,[],[[-.5,-.5],[.5,-.5],[.08,.5],[-.08,.5]]);
  const fins=[];
  for(const side of [-1,1]){
    const g=group(horn,'Split V-fin '+side,[side*.035,0,.015]);
    plate(g,.14,1.14,.07,[0,.51,.015],gold,.025,[],[[-.5,-.5],[.5,-.5],[.12,.5],[-.12,.5]]);fins.push({g,side});
  }
  // Paired arms: cylindrical joints and overlapping bevelled armour.
  for(const side of [-1,1]){
    const arm=group(root,'Arm '+side,[side*1.29,5.15,0],side<0?'magnum':'shield');explode(arm,[side*.72,.08,0]);
    joint(arm,0,0,0,.31);
    const shoulder=plate(arm,1.08,.7,.92,[side*.21,.16,0],white,.16,[0,0,side*-.055]);motion(shoulder,[side*.18,.07,0]);
    plate(arm,.91,.1,.72,[side*.21,.55,-.02],light,.12);
    psycho(arm,.86,.12,.1,[side*.2,.02,.49]);
    plate(arm,.22,.58,.87,[side*.75,.03,0],pearl,.1,[0,0,side*-.03]);
    panelMarks(arm,side*.49,.38,.48,1.1);
    const upper=group(arm,'Upper arm',[side*.15,-.76,0]);
    cyl(upper,.21,.73,[0,0,0],frame,[0,0,0]);plate(upper,.46,.66,.48,[0,.05,.07],white,.13);
    psycho(upper,.12,.51,.08,[side*.2,.05,.31]);
    joint(arm,side*.17,-1.19,0,.24);
    const fore=group(arm,'Forearm',[side*.18,-1.77,.1]);
    plate(fore,.57,1.04,.63,[0,0,0],white,.14);
    const forePlate=plate(fore,.47,.75,.16,[0,.08,.39],light,.12);motion(forePlate,[0,-.12,.09]);
    psycho(fore,.14,.73,.09,[side*.21,.07,.37]);
    plate(fore,.18,.77,.51,[side*.36,.02,-.04],white,.12,[0,0,side*-.08]);
    line(fore,.35,.022,[0,-.13,.49],frame);panelMarks(fore,-side*.12,.34,.49,.8);
    const hand=group(arm,'Manipulator',[side*.18,-2.46,.11]);
    plate(hand,.39,.37,.34,[0,0,0],navy,.15);
    for(let f=0;f<4;f++){plate(hand,.073,.24,.17,[-.132+f*.088,-.19,.135],frame,.12);line(hand,.052,.025,[-.132+f*.088,-.16,.229],silver);}
    plate(hand,.12,.27,.15,[side*.24,-.02,.03],frame,.1,[0,0,side*.55]);
    const saber=group(fore,'Forearm saber',[0,.12,-.42]);cyl(saber,.055,.54,[0,0,0],white,[0,0,0]);
    if(side<0){
      const gun=group(arm,'Beam Magnum',[-.15,-2.25,.57],'magnum');gun.rotation.z=-.055;
      plate(gun,.51,1.21,.41,[0,-.38,0],navy,.09);
      box(gun,.14,.48,.23,[.27,.03,-.03],frame,[0,0,-.12]);
      plate(gun,.31,.84,.29,[0,-1.38,.02],frame,.09);
      box(gun,.27,.18,.33,[0,-1.85,.03],black);cyl(gun,.07,.24,[0,-1.9,.04],silver,[0,0,0]);
      plate(gun,.18,.31,.29,[0,.4,0],silver,.09);
      box(gun,.18,.08,.42,[0,.6,0],black);box(gun,.08,.045,.03,[0,.64,.23],eye);
      for(let e=0;e<5;e++){box(gun,.15,.095,.31,[.3,.14-e*.12,.05],silver);box(gun,.035,.07,.33,[.39,.14-e*.12,.05],navy);}
      line(gun,.31,.025,[0,-.47,.222],silver);line(gun,.22,.025,[0,-.58,.222],silver);
    }else{
      const shield=group(arm,'I-Field shield',[.42,-1.55,.62],'shield');shield.rotation.z=-.055;
      plate(shield,1.14,2.6,.17,[0,0,0],navy,.05,[],[[-.48,.5],[.48,.5],[.5,-.24],[0,-.5],[-.5,-.24]]);
      psycho(shield,.2,2.35,.09,[0,.03,.15]);psycho(shield,.91,.17,.09,[0,.24,.15]);
      for(const sx of [-1,1])for(const sy of [-1,1]){
        const petal=plate(shield,.46,1.03,.15,[sx*.27,sy*.62,.2],white,.07,[],[[-.5,.5],[.5,.5],[.5,-.36],[.06,-.5],[-.5,-.36]]);
        motion(petal,[sx*.105,sy*.15,.015]);
        panelMarks(shield,sx*.29,sy*.77,.292,.9);
      }
      plate(shield,.35,.36,.14,[0,.25,.24],pearl,.2);cyl(shield,.11,.06,[0,.25,.35],silver,[Math.PI/2,0,0]);
    }
  }
  // Leg armour, articulated knees, feet and ankle piston details.
  for(const side of [-1,1]){
    const leg=group(root,'Leg '+side,[side*.53,0,0],'frame');explode(leg,[side*.24,-.15,0]);
    joint(leg,0,3.2,0,.24);
    plate(leg,.66,1.05,.62,[0,2.91,.01],white,.12);
    plate(leg,.47,.73,.14,[0,2.99,.39],light,.09);psycho(leg,.12,.68,.08,[side*.25,2.88,.38]);
    joint(leg,0,2.26,.01,.29);
    const kneecap=plate(leg,.66,.62,.34,[0,2.26,.37],white,.12);motion(kneecap,[0,.08,.09]);
    plate(leg,.34,.23,.06,[0,2.28,.58],pearl,.08);psycho(leg,.48,.1,.09,[0,2.02,.47]);
    plate(leg,.79,1.46,.68,[0,1.37,-.03],white,.13,[],[[-.4,.5],[.4,.5],[.5,-.2],[.3,-.5],[-.3,-.5],[-.5,-.2]]);
    const shin=plate(leg,.5,1.16,.16,[0,1.38,.42],light,.1);motion(shin,[0,.03,.1]);
    psycho(leg,.12,1.23,.08,[side*.26,1.4,.41]);
    plate(leg,.17,.85,.57,[side*.46,1.29,-.02],pearl,.1,[0,0,side*.08]);
    for(let j=0;j<3;j++)line(leg,.32,.024,[0,1.66-j*.18,.516],frame);
    panelMarks(leg,-side*.13,1.02,.52,.8);
    cyl(leg,.075,.58,[side*.24,.8,-.25],silver,[0,0,0]);
    plate(leg,.72,.37,.62,[0,.55,.02],white,.14);
    const foot=group(leg,'Foot',[0,.25,.34]);
    plate(foot,.77,.35,1.38,[0,0,0],navy,.13);plate(foot,.68,.23,1.13,[0,.22,-.02],white,.11);
    plate(foot,.62,.16,.51,[0,.29,.37],pearl,.11,[.08,0,0]);
    line(foot,.5,.028,[0,.125,.705],silver);box(foot,.51,.08,.2,[0,-.15,.54],frame);
  }
  const backpack=group(root,'Backpack',[0,5.15,-.88],'backpack');explode(backpack,[0,.12,-.55]);
  plate(backpack,1.4,1.37,.62,[0,0,0],navy,.12);plate(backpack,.46,.89,.16,[0,0,-.41],frame,.1);
  for(const side of [-1,1]){
    plate(backpack,.36,1.2,.58,[side*.69,.11,.03],white,.12);
    cyl(backpack,.21,.35,[side*.48,-.59,-.2],silver,[.25,0,0],.17);cyl(backpack,.15,.36,[side*.48,-.6,-.21],black,[.25,0,0],.11);
    const saber=group(backpack,'Backpack beam saber',[side*.58,.97,-.13]);
    cyl(saber,.065,.76,[0,0,0],white,[0,0,0]);cyl(saber,.08,.09,[0,.39,0],frame,[0,0,0]);
    motion(saber,[side*.07,.11,0],[0,0,-side*.19]);
    vents(backpack,side*.39,.17,-.34,.32,.45,5);
  }
  const anchors={head:new THREE.Vector3(0,7.07,.43),frame:new THREE.Vector3(.2,5.1,.65),magnum:new THREE.Vector3(-1.55,2.55,.9),shield:new THREE.Vector3(1.98,3.6,.95),backpack:new THREE.Vector3(0,5.7,-1.05)};
  function setMode(value){const t=clamp(value,0,1);for(const m of motions){m.object.position.copy(m.position).addScaledVector(m.delta,t);if(m.turn)m.object.rotation.set(m.rotation.x+m.turn.x*t,m.rotation.y+m.turn.y*t,m.rotation.z+m.turn.z*t);}
    red.emissiveIntensity=t*1.9;for(const m of redParts)m.visible=t>.015;
    unicornCover.visible=t<.82;unicornCover.position.copy(coverBase).add(new THREE.Vector3(0,.2*t,-.24*t));unicornCover.scale.set(1,1-t*.36,1);
    hornShell.visible=t<.16;for(const f of fins){f.g.rotation.z=-f.side*t*.79;f.g.visible=t>.06;}
    root.userData.mode=t;
  }
  function setExploded(value){const t=clamp(value,0,1);for(const e of explodes){e.object.position.copy(e.position).addScaledVector(e.delta,t);if(e.object===head)e.object.position.y+=(root.userData.mode||0)*.18;}root.userData.exploded=t;}
  setMode(0);setExploded(0);
  return {root,anchors,setMode,setExploded,materials:allMaterials};
}

export async function mountGundam(container,{lang='en',onProgress=()=>{},completedMissions=[],isComplete=()=>false}={}){
  const zh=lang==='zh'||lang==='zh-Hant',T=(en,tc)=>zh?tc:en;
  const stylesheet=document.createElement('link');stylesheet.rel='stylesheet';stylesheet.href=cssURL;stylesheet.dataset.gundamStyle='';document.head.append(stylesheet);
  let destroyed=false,cleanupViewer=()=>{};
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
    <section class="gdm-lab gdm-section" id="gdm-lab"><div class="gdm-heading"><p class="gdm-eyebrow">INTERACTIVE HANGAR / RX-0</p><h2>${T('Understand it by exploring it.','親手探索，認識構造。')}</h2><p>${T('Drag to rotate. Select a marked component. Switch the armour into Destroy Mode.','拖曳旋轉、點選標記部件，再切換至毀滅模式。')}</p></div>
      <div class="gdm-engine"><div class="gdm-stage" tabindex="0" role="region" aria-label="${T('Interactive RX-0 model. Use left and right arrow keys to rotate.','互動 RX-0 模型；可用左右方向鍵旋轉。')}"><div class="gdm-stage-code"><span>RX-0</span><b>${T('UNICORN GUNDAM','獨角獸高達')}</b></div><div class="gdm-canvas-slot"></div><div class="gdm-hotspots" aria-label="${T('Model component markers','模型部件標記')}"></div><div class="gdm-mode-label">UNICORN MODE</div><p class="gdm-stage-hint">${T('DRAG TO ROTATE · SELECT A MARKER','拖曳旋轉 · 點選部件標記')}</p></div>
        <aside class="gdm-inspector"><p class="gdm-eyebrow">COMPONENT FILE</p><div class="gdm-part-copy" aria-live="polite"></div><div class="gdm-part-tabs" aria-label="${T('Choose a component','選擇部件')}"></div><div class="gdm-controls"><button data-gdm="mode" class="gdm-primary" aria-pressed="false">${T('Activate Destroy Mode','啟動毀滅模式')}</button><button data-gdm="explode" aria-pressed="false">${T('Separate the assembly','展開組件')}</button><div class="gdm-control-row"><button data-gdm="left" aria-label="${T('Rotate model left','模型向左旋轉')}">↶</button><button data-gdm="right" aria-label="${T('Rotate model right','模型向右旋轉')}">↷</button><button data-gdm="auto" aria-pressed="false">${T('Auto rotate','自動旋轉')}</button><button data-gdm="reset">${T('Reset view','重設視角')}</button></div></div><p class="gdm-mission" aria-live="polite"></p></aside></div>
      <p class="gdm-caption">${T('Original concept geometry, not official BANDAI CAD or a parts-accurate assembly guide. Transformation is an illustrative interaction.','原創示範幾何模型，並非 BANDAI 官方 CAD 或精確零件組裝指南；變身以互動方式示意。')} <a href="${MECHANICS}" target="_blank" rel="noopener">${T('Official machine reference','官方機體資料')}</a></p>
    </section>
    <section class="gdm-products gdm-section"><div class="gdm-heading"><p class="gdm-eyebrow">FROM EXPLORATION TO YOUR NEXT BUILD</p><h2>${T('Find your next model.','尋找下一個模型。')}</h2><p>${T('Explore the actual kits on BANDAI SPIRITS. Availability and regional offers are shown by the official destination.','前往 BANDAI SPIRITS 認識真實商品；供應情況及地區優惠以官方網站為準。')}</p></div><div class="gdm-product-grid">${products.map(p=>`<article><a class="gdm-product-image" href="${p.url}" target="_blank" rel="noopener"><img src="${asset('gundam/'+p.id+'.jpg')}" loading="lazy" alt="${zh?p.tc:p.title} ${T('official product photograph','官方商品照片')}"></a><p class="gdm-product-tag">${p.tag}</p><h3>${zh?p.tc:p.title}</h3><p>${p.text}</p><a class="gdm-link" href="${p.url}" target="_blank" rel="noopener">${T('View official product','查看官方商品')}</a></article>`).join('')}</div><p class="gdm-caption">${T('Official product photographs © BANDAI SPIRITS / SOTSU・SUNRISE. This site does not sell, take payments or claim live inventory.','官方商品照片 © BANDAI SPIRITS／創通・SUNRISE；本站不設交易、付款或即時庫存聲明。')}</p></section>
  </article>`;
  const stage=container.querySelector('.gdm-stage'),slot=container.querySelector('.gdm-canvas-slot'),hotspotLayer=container.querySelector('.gdm-hotspots'),info=container.querySelector('.gdm-part-copy'),tabs=container.querySelector('.gdm-part-tabs');
  const partData={
    head:{name:T('Helmet & split V-fin','頭部與展開式 V 字天線'),kind:'HEAD / SENSOR',body:T('The single horn opens into the familiar V-fin as the machine changes from Unicorn Mode to Destroy Mode. Watch the face cover and crest change together.','由獨角獸模式切換至毀滅模式時，單角會展開成 V 字天線；可以同時觀察面罩同頭冠嘅變化。')},
    frame:{name:T('NT-D & psycho-frame','NT-D 與精神感應骨架'),kind:'CORE / TRANSFORMATION',body:T('Destroy Mode extends the inner frame and slides the outer armour apart. The psycho-frame becomes visible through the opened armour gaps.','毀滅模式會延伸內部骨架並展開外裝甲，令精神感應骨架喺裝甲縫隙中顯露。')},
    magnum:{name:T('Beam Magnum','光束麥格農'),kind:'ARMAMENT / RANGED',body:T('The Beam Magnum is one of the Unicorn’s principal weapons. The RG kit includes a Beam Magnum, alongside beam sabers, a shield and a Hyper Bazooka.','光束麥格農係獨角獸嘅主要武裝之一。RG 模型附有光束麥格農，亦包括光束軍刀、盾牌同超級火箭砲。')},
    shield:{name:T('Shield & I-Field','盾牌與 I-Field'),kind:'DEFENCE / SHIELD',body:T('The shield opens with the Destroy Mode transformation, exposing its psycho-frame structure and I-Field generator. Compare the closed and expanded shapes.','盾牌會隨毀滅模式展開，顯露精神感應骨架構造及 I-Field 產生器；可以比較收合及展開嘅輪廓。')},
    backpack:{name:T('Backpack & beam sabers','背包與光束軍刀'),kind:'REAR / EQUIPMENT',body:T('Rotate the model to inspect the rear equipment. The prototype separates the backpack so the thruster forms and saber handles are easier to discover.','將模型轉到背面查看裝備；示範模型可以展開背包，方便辨認推進器輪廓同光束軍刀握柄。')}
  };
  const visited=new Set();let transformed=false,missionAwarded=completedMissions.includes('gundam')||isComplete('gundam'),selected='head',targetMode=0,targetExplosion=0,auto=false;
  const modeButton=container.querySelector('[data-gdm="mode"]'),explodeButton=container.querySelector('[data-gdm="explode"]'),autoButton=container.querySelector('[data-gdm="auto"]'),mission=container.querySelector('.gdm-mission');
  function progress(){mission.textContent=missionAwarded?T('Gundam discovery complete. Explorer stamp unlocked.','高達探索完成，已解鎖探索印章。'):T(`Inspect ${Math.max(0,3-visited.size)} more distinct component${3-visited.size===1?'':'s'} and try the transformation.`, `再探索 ${Math.max(0,3-visited.size)} 個不同部件，並試一次變身。`);if(visited.size>=3&&transformed&&!missionAwarded){missionAwarded=true;mission.textContent=T('Gundam discovery complete. Explorer stamp unlocked.','高達探索完成，已解鎖探索印章。');onProgress('gundam');}}
  function selectPart(id,fromUser=true){if(!partData[id])return;selected=id;if(fromUser)visited.add(id);const p=partData[id];info.innerHTML=`<p class="gdm-part-code">${p.kind}</p><h3>${p.name}</h3><p>${p.body}</p>`;for(const b of container.querySelectorAll('[data-part]'))b.setAttribute('aria-pressed',String(b.dataset.part===id));progress();}
  const events=new AbortController();
  for(const [id,p]of Object.entries(partData)){
    const button=document.createElement('button');button.dataset.part=id;button.textContent=p.name;button.setAttribute('aria-pressed','false');tabs.append(button);button.addEventListener('click',()=>selectPart(id),{signal:events.signal});
    const marker=document.createElement('button');marker.className='gdm-hotspot';marker.dataset.part=id;marker.setAttribute('aria-label',p.name);marker.setAttribute('aria-pressed','false');marker.innerHTML='<i></i><span>'+p.kind.split(' / ')[0]+'</span>';hotspotLayer.append(marker);marker.addEventListener('click',()=>selectPart(id),{signal:events.signal});
  }
  selectPart('head',false);
  // Scroll to the model without changing the parent application's hash route.
  container.querySelector('a[href="#gdm-lab"]').addEventListener('click',e=>{e.preventDefault();stage.closest('section').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});},{signal:events.signal});
  let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch(error){
    slot.innerHTML=`<div class="gdm-webgl-fallback"><img src="${asset('posters/poster-unicorn.webp')}" alt="${T('AI Unicorn Gundam concept poster','AI 獨角獸高達構思海報')}"><p>${T('3D is unavailable in this browser. You can still explore the component descriptions.','呢個瀏覽器暫時無法顯示 3D；仍然可以查看各部件資料。')}</p></div>`;
    modeButton.disabled=true;explodeButton.disabled=true;autoButton.disabled=true;for(const b of container.querySelectorAll('[data-gdm="left"],[data-gdm="right"],[data-gdm="reset"]'))b.disabled=true;
    return()=>{destroyed=true;events.abort();stylesheet.remove();};
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;slot.append(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.1,80);camera.position.set(0,4.35,18.5);camera.lookAt(0,3.75,0);
  scene.add(new THREE.HemisphereLight(0xffffff,0x57616c,2));
  const key=new THREE.DirectionalLight(0xffffff,4.8);key.position.set(-5,10,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-6;key.shadow.camera.right=6;key.shadow.camera.top=10;key.shadow.camera.bottom=-2;key.shadow.normalBias=.035;scene.add(key);
  const fill=new THREE.DirectionalLight(0xe1efff,2);fill.position.set(6,5,2);scene.add(fill);const rim=new THREE.DirectionalLight(0xff4e66,3);rim.position.set(0,7,-4);scene.add(rim);
  const ground=new THREE.Mesh(new THREE.CircleGeometry(5.2,64),new THREE.ShadowMaterial({opacity:.19}));ground.rotation.x=-Math.PI/2;ground.position.y=.025;ground.receiveShadow=true;scene.add(ground);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.35,.014,4,100),new THREE.MeshBasicMaterial({color:0xc8c8ce}));ring.rotation.x=-Math.PI/2;ring.position.y=.028;scene.add(ring);
  const model=createUnicornModel();scene.add(model.root);let rotation=-.38,tilt=.025,currentMode=0,currentExplosion=0,raf=0,last=0,visible=true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let viewportWidth=1,viewportHeight=1;
  function resize(){if(destroyed)return;viewportWidth=stage.clientWidth;viewportHeight=stage.clientHeight;renderer.setSize(viewportWidth,viewportHeight,false);camera.aspect=viewportWidth/viewportHeight;camera.position.z=camera.aspect<.72?22.8:18.5;camera.updateProjectionMatrix();}
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(stage);resize();
  const intersectionObserver=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;},{rootMargin:'180px'});intersectionObserver.observe(stage);
  const projected=new THREE.Vector3();
  function draw(time){if(destroyed)return;raf=requestAnimationFrame(draw);if(time-last<30)return;const dt=Math.min((time-last)/1000,.05)||.016;last=time;if(!visible||document.hidden)return;
    if(auto&&!reduced.matches)rotation+=dt*.24;model.root.rotation.set(tilt,rotation,0);
    const lerp=reduced.matches?1:1-Math.exp(-dt*5.5);currentMode+=(targetMode-currentMode)*lerp;currentExplosion+=(targetExplosion-currentExplosion)*lerp;model.setMode(currentMode);model.setExploded(currentExplosion);model.root.updateMatrixWorld(true);
    for(const marker of hotspotLayer.children){const id=marker.dataset.part;projected.copy(model.anchors[id]);if(id==='head')projected.y+=currentMode*.18+currentExplosion*.48;model.root.localToWorld(projected);projected.project(camera);marker.style.left=clamp((projected.x*.5+.5)*viewportWidth,22,viewportWidth-22)+'px';marker.style.top=clamp((-projected.y*.5+.5)*viewportHeight,65,viewportHeight-58)+'px';marker.style.opacity=projected.z>1?'0':'1';}
    renderer.render(scene,camera);
  }raf=requestAnimationFrame(draw);
  const pointer=new THREE.Vector2(),raycaster=new THREE.Raycaster();let drag=null;
  function pick(event){const rect=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObject(model.root,true);if(!hits.length)return;let node=hits[0].object;while(node&&!node.userData.part)node=node.parent;if(node?.userData.part)selectPart(node.userData.part);}
  renderer.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:0};renderer.domElement.setPointerCapture(e.pointerId);auto=false;autoButton.setAttribute('aria-pressed','false');},{signal:events.signal});
  renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;drag.moved+=Math.abs(dx)+Math.abs(dy);rotation+=dx*.008;tilt=clamp(tilt+dy*.002,-.22,.25);drag.lastX=e.clientX;drag.lastY=e.clientY;},{signal:events.signal});
  renderer.domElement.addEventListener('pointerup',e=>{if(drag&&drag.moved<7)pick(e);drag=null;},{signal:events.signal});renderer.domElement.addEventListener('pointercancel',()=>{drag=null;},{signal:events.signal});
  stage.addEventListener('keydown',e=>{if(e.target.tagName==='BUTTON')return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();auto=false;autoButton.setAttribute('aria-pressed','false');if(e.key==='ArrowLeft')rotation-=.2;if(e.key==='ArrowRight')rotation+=.2;if(e.key==='ArrowUp')tilt=clamp(tilt-.05,-.22,.25);if(e.key==='ArrowDown')tilt=clamp(tilt+.05,-.22,.25);}},{signal:events.signal});
  for(const b of container.querySelectorAll('[data-gdm]'))b.addEventListener('click',()=>{const act=b.dataset.gdm;if(act==='mode'){targetMode=1-targetMode;transformed=true;modeButton.setAttribute('aria-pressed',String(!!targetMode));modeButton.textContent=targetMode?T('Return to Unicorn Mode','返回獨角獸模式'):T('Activate Destroy Mode','啟動毀滅模式');container.querySelector('.gdm-mode-label').textContent=targetMode?'DESTROY MODE / NT-D':'UNICORN MODE';stage.dataset.mode=targetMode?'destroy':'unicorn';progress();}if(act==='explode'){targetExplosion=1-targetExplosion;explodeButton.setAttribute('aria-pressed',String(!!targetExplosion));explodeButton.textContent=targetExplosion?T('Reassemble the model','收合模型組件'):T('Separate the assembly','展開組件');}if(act==='left')rotation-=.28;if(act==='right')rotation+=.28;if(act==='auto'){auto=!auto;autoButton.setAttribute('aria-pressed',String(auto));}if(act==='reset'){rotation=-.38;tilt=.025;auto=false;autoButton.setAttribute('aria-pressed','false');}},{signal:events.signal});
  cleanupViewer=()=>{cancelAnimationFrame(raf);resizeObserver.disconnect();intersectionObserver.disconnect();scene.traverse(object=>{if(object.geometry)object.geometry.dispose();});for(const m of model.materials)m.dispose();ground.material.dispose();ring.material.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
  return()=>{if(destroyed)return;destroyed=true;events.abort();cleanupViewer();stylesheet.remove();};
}
