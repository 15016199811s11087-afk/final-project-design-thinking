import * as THREE from '../assets/vendor/three.module.js';

/** Original RX-0-inspired interaction geometry. This is an independently built
 *  illustration of the machine, not an official CAD / kit assembly asset. */
export function createUnicornModel() {
  const root = new THREE.Group();
  root.name = 'RX-0 / detailed transformation study';
  const materials = new Set(), textures = new Set(), moves = [], assemblies = [];
  const clamp = (v, a=0, b=1) => Math.max(a, Math.min(b, v));
  const smooth = (v,a,b) => {const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
  const mat = (color,roughness=.32,metalness=.3,extra={}) => {
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});materials.add(m);return m;
  };
  const ceramic=mat(0xf4f5f2,.26,.25), porcelain=mat(0xffffff,.22,.24), pale=mat(0xcbd5da,.34,.4);
  const navy=mat(0x172437,.28,.42), navyEdge=mat(0x293b50,.31,.45), frame=mat(0x27323d,.35,.72);
  const black=mat(0x0a1016,.39,.55), steel=mat(0x8095a4,.24,.82), chrome=mat(0xc6d5df,.18,.92);
  const gold=mat(0xe5b447,.2,.8), goldEdge=mat(0x9f6c22,.27,.78), chin=mat(0xd31b37,.3,.36);
  const psycho=mat(0x4b0b1a,.2,.32,{emissive:0xff123d,emissiveIntensity:.08});
  const psychoEdge=mat(0x99122d,.24,.5,{emissive:0xff2754,emissiveIntensity:.1});
  const eye=mat(0xb7fff0,.15,.2,{emissive:0x4affd3,emissiveIntensity:2.1});
  const thruster=mat(0x78dfff,.2,.5,{emissive:0x40afff,emissiveIntensity:.2});
  const decalMaterials = new Map();
  const V=(p)=>new THREE.Vector3(...p);
  const group=(parent,name,pos=[0,0,0],part)=>{const g=new THREE.Group();g.name=name;g.position.set(...pos);if(part)g.userData.part=part;parent.add(g);return g;};
  function mesh(parent,geo,m,pos=[0,0,0],rot=[0,0,0]) {
    const o=new THREE.Mesh(geo,m);o.position.set(...pos);o.rotation.set(rot[0]||0,rot[1]||0,rot[2]||0);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
  }
  const shapes = {
    panel:[[-.32,-.5],[.32,-.5],[.5,-.28],[.5,.3],[.28,.5],[-.28,.5],[-.5,.3],[-.5,-.28]],
    taper:[[-.3,-.5],[.3,-.5],[.5,.35],[.31,.5],[-.31,.5],[-.5,.35]],
    spear:[[-.34,-.5],[.34,-.5],[.5,-.23],[.35,.5],[-.35,.5],[-.5,-.23]],
    chest:[[-.46,-.26],[-.12,-.5],[.46,-.35],[.5,.15],[.25,.5],[-.5,.36]],
    wing:[[-.48,-.31],[.18,-.5],[.5,-.13],[.42,.35],[-.25,.5],[-.5,.19]],
    face:[[-.42,.5],[.42,.5],[.5,.17],[.33,-.3],[0,-.5],[-.33,-.3],[-.5,.17]],
    shin:[[-.32,-.5],[.32,-.5],[.5,-.2],[.39,.37],[.19,.5],[-.19,.5],[-.39,.37],[-.5,-.2]],
    shield:[[-.44,.5],[.44,.5],[.5,.24],[.44,-.27],[0,-.5],[-.44,-.27],[-.5,.24]],
    fin:[[-.5,-.5],[.5,-.5],[.02,.5],[-.18,.35]],
  };
  function plate(parent,w,h,d,pos,m=ceramic,shape='panel',rot=[0,0,0],bevel=.035) {
    const pts=typeof shape==='string'?shapes[shape]:shape;
    const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x*w,y*h):s.moveTo(x*w,y*h));s.closePath();
    const b=Math.min(bevel,d*.25,w*.08,h*.08);
    const geo=new THREE.ExtrudeGeometry(s,{depth:Math.max(.005,d-2*b),bevelEnabled:b>0,bevelSegments:3,steps:1,bevelSize:b,bevelThickness:b,curveSegments:1});
    geo.translate(0,0,-Math.max(.005,d-2*b)/2);
    return mesh(parent,geo,m,pos,rot);
  }
  function box(parent,w,h,d,pos,m=frame,rot=[0,0,0]) {return mesh(parent,new THREE.BoxGeometry(w,h,d),m,pos,rot);}
  function cylinder(parent,r,h,pos,m=steel,rot=[0,0,Math.PI/2],rTop=r,segments=24) {return mesh(parent,new THREE.CylinderGeometry(rTop,r,h,segments,1),m,pos,rot);}
  function rod(parent,a,b,r,m=chrome,r2=r) {
    const delta=V(b).sub(V(a));const o=cylinder(parent,r,delta.length(),V(a).add(V(b)).multiplyScalar(.5).toArray(),m,[0,0,0],r2,16);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;
  }
  function seam(parent,points,r=.006,m=navyEdge) {for(let i=1;i<points.length;i++)rod(parent,points[i-1],points[i],r,m);}
  function bolt(parent,pos,r=.022,rot=[Math.PI/2,0,0]) {
    cylinder(parent,r,.015,pos,steel,rot,r,8);
    if(rot[0])box(parent,r*1.1,.005,.004,[pos[0],pos[1],pos[2]+.01],black);
  }
  function vents(parent,w,h,pos,rows=5,back=navy) {
    plate(parent,w,h,.035,pos,back,'panel',[0,0,0],.007);
    for(let n=0;n<rows;n++)plate(parent,w*.82,h/(rows*2.4),.04,[pos[0],pos[1]-h*.35+n*h*.7/(rows-1),pos[2]+.024],steel,'panel',[.28,0,0],.004);
  }
  function move(o,delta=[0,0,0],turn=[0,0,0],phase=[.25,.8]) {
    moves.push({o,base:o.position.clone(),rot:o.rotation.clone(),delta:V(delta),turn:V(turn),phase});return o;
  }
  function assembly(o,delta) {assemblies.push({o,base:o.position.clone(),delta:V(delta)});}
  function joint(parent,pos,r=.2,width=.4) {
    cylinder(parent,r,width,pos,black);cylinder(parent,r*.83,width+.018,pos,steel);cylinder(parent,r*.65,width+.034,pos,frame);cylinder(parent,r*.28,width+.06,pos,chrome);
    for(const side of [-1,1]){const p=[pos[0]+side*(width/2+.04),pos[1],pos[2]];cylinder(parent,r*.12,.03,p,black);}
  }
  function decal(parent,text,w,h,pos,rot=[0,0,0],color='#34465a') {
    if(typeof document==='undefined')return;
    const key=text+'|'+color;let material=decalMaterials.get(key);
    if(!material){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,512,128);ctx.fillStyle=color;ctx.font='700 55px Arial';ctx.textBaseline='middle';ctx.fillText(text,8,61);ctx.fillRect(8,102,174,4);ctx.fillRect(192,102,48,4);const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;textures.add(map);material=new THREE.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.42,metalness:.1,polygonOffset:true,polygonOffsetFactor:-2});materials.add(material);decalMaterials.set(key,material);}
    const o=mesh(parent,new THREE.PlaneGeometry(w,h),material,pos,rot);o.castShadow=false;o.receiveShadow=false;return o;
  }
  function psychoPlate(parent,w,h,d,pos,shape='panel',rot=[0,0,0]) {
    const o=plate(parent,w,h,d,pos,psycho,shape,rot,.012);return o;
  }

  // Mechanical spine and cockpit. The layered navy breastplate is a distinctive RX-0 feature.
  const body=group(root,'Cockpit / psycho-frame',[0,5.64,0],'frame');assembly(body,[0,.13,0]);
  plate(body,1.38,1.3,.67,[0,-.05,-.05],frame,'taper');
  plate(body,1.58,.97,.24,[0,.22,.33],psycho,'panel');
  plate(body,.26,1.18,.18,[0,.05,.48],psychoEdge,'spear');
  plate(body,1.1,.36,.43,[0,-.63,.01],navy,'panel');
  for(const side of [-1,1]) {
    const breast=group(body,'Sliding breast armour '+side,[side*.42,.2,.43]);
    plate(breast,.88,.87,.29,[0,0,0],navy,'chest',[0,-side*.13,-side*.08],.045);
    plate(breast,.68,.12,.08,[side*.015,.3,.18],navyEdge,'panel',[0,0,-side*.07],.01);
    vents(breast,.48,.34,[side*.04,-.065,.185],6);
    plate(breast,.66,.11,.1,[0,-.35,.19],pale,'taper');
    seam(breast,[[-.25,.21,.21],[.14,.24,.21],[.29,.1,.21]],.005,steel);
    decal(breast,side<0?'RX-0':'NT-D',.28,.07,[side*.1,.21,.219],[], '#b8c4ce');
    move(breast,[side*.13,.16,.055],[0,-side*.07,-side*.055],[.28,.66]);
    const clavicle=group(body,'Collar armour '+side,[side*.4,.68,.05]);
    plate(clavicle,.75,.22,.67,[0,0,0],ceramic,'wing',[0,0,-side*.06]);
    plate(clavicle,.53,.055,.48,[0,.13,0],porcelain,'panel');move(clavicle,[side*.075,.09,.01],[0,0,-side*.04],[.34,.7]);
    const flank=group(body,'Flank armour '+side,[side*.81,-.14,.12]);
    plate(flank,.31,.94,.65,[0,0,0],ceramic,'taper',[0,-side*.09,side*.08]);
    plate(flank,.18,.66,.04,[side*.02,-.06,.35],pale,'spear');
    bolt(flank,[0,.25,.39]);move(flank,[side*.12,.03,.025],[0,-side*.04,side*.02],[.3,.71]);
    psychoPlate(body,.19,.84,.13,[side*.69,-.16,.38],'spear');
    // Rib hinges remain visible between ceramic panels.
    for(let i=0;i<3;i++)rod(body,[side*.63,-.28-i*.15,-.15],[side*.72,-.24-i*.15,.17],.026,steel);
  }
  const sternum=group(body,'Cockpit armour',[0,-.25,.62]);
  plate(sternum,.38,.62,.14,[0,0,0],ceramic,'spear');plate(sternum,.25,.25,.045,[0,.07,.095],porcelain,'face');
  move(sternum,[0,-.17,.05],[.1,0,0],[.33,.72]);
  // Neck, abdominal plates and hydraulic skeleton.
  cylinder(body,.19,.31,[0,.86,0],black,[0,0,0]);cylinder(body,.13,.4,[0,.87,0],steel,[0,0,0]);
  for(let i=0;i<3;i++)plate(body,.72-i*.05,.21,.61,[0,-.94-i*.18,.04],i===1?ceramic:frame,'taper');
  for(const side of [-1,1]){rod(body,[side*.39,-.7,.1],[side*.32,-1.32,.09],.045,chrome);rod(body,[side*.39,-.7,.1],[side*.36,-.99,.1],.079,frame);}

  const pelvis=group(root,'Pelvis / skirt assembly',[0,4.06,0],'frame');assembly(pelvis,[0,0,0]);
  plate(pelvis,1.38,.49,.82,[0,0,0],navy,'panel');plate(pelvis,.45,.64,.34,[0,-.16,.44],ceramic,'spear');
  psychoPlate(pelvis,.16,.49,.12,[0,-.12,.63],'spear');
  for(const side of [-1,1]) {
    const front=group(pelvis,'Front skirt '+side,[side*.43,-.34,.5]);
    plate(front,.66,.86,.18,[0,-.1,0],ceramic,'taper',[.11,0,-side*.06]);
    plate(front,.45,.23,.055,[0,-.34,.11],pale,'panel');
    seam(front,[[-.22,.17,.125],[.19,.17,.125],[.25,.1,.125]],.005);
    decal(front,side<0?'RX-0 / 01':'CAUTION',.31,.07,[0,-.15,.132]);
    move(front,[side*.1,.02,.1],[.13,0,-side*.07],[.41,.81]);
    const sideSkirt=group(pelvis,'Side skirt '+side,[side*.84,-.29,-.02]);
    plate(sideSkirt,.4,.8,.74,[0,0,0],ceramic,'wing',[0,0,-side*.13]);
    plate(sideSkirt,.19,.56,.04,[side*.03,-.01,.4],pale,'panel');move(sideSkirt,[side*.13,.05,0],[0,0,-side*.14],[.39,.78]);
    const rear=plate(pelvis,.57,.82,.2,[side*.42,-.41,-.49],ceramic,'taper',[.13,0,side*.03]);move(rear,[side*.06,0,-.07],[.08,0,0],[.42,.8]);
    psychoPlate(pelvis,.27,.61,.14,[side*.6,-.33,.32],'spear');
    bolt(front,[-side*.22,.02,.135],.018);
  }

  // Helmet: a faceted loft and overlapping cheek / ear panels, not a rounded box.
  const head=group(root,'Helmet / transformed Gundam face',[0,6.94,.025],'head');assembly(head,[0,.49,.03]);
  function helmetLoft(){
    const rings=[[-.43,.3,.26],[-.16,.42,.37],[.22,.4,.36],[.44,.29,.27],[.52,.12,.16]];
    const positions=[],indices=[];const sides=12;
    rings.forEach(([y,rx,rz])=>{for(let i=0;i<sides;i++){const a=i/sides*Math.PI*2;positions.push(Math.sin(a)*rx,y,Math.cos(a)*rz);}});
    for(let r=0;r<rings.length-1;r++)for(let i=0;i<sides;i++){const a=r*sides+i,b=r*sides+(i+1)%sides,c=(r+1)*sides+i,d=(r+1)*sides+(i+1)%sides;indices.push(a,c,b,b,c,d);}
    for(let i=1;i<sides-1;i++)indices.push(0,i+1,i,(rings.length-1)*sides,(rings.length-1)*sides+i,(rings.length-1)*sides+i+1);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
  }
  mesh(head,helmetLoft(),pale,[0,0,-.075]);
  plate(head,.57,.51,.1,[0,.29,.25],ceramic,'spear',[-.11,0,0]);
  plate(head,.17,.65,.24,[0,.25,.28],porcelain,'taper');
  const brow=group(head,'Crown and forehead camera',[0,.36,.36]);
  plate(brow,.31,.29,.15,[0,0,0],ceramic,'spear');plate(brow,.12,.115,.045,[0,.075,.097],eye,'panel',[],.008);
  plate(head,.54,.14,.14,[0,.17,.43],navy,'taper');
  for(const side of [-1,1]) {
    const ear=group(head,'Head side armour '+side,[side*.4,-.04,-.025]);
    plate(ear,.24,.78,.51,[0,0,0],ceramic,'spear',[0,side*.16,-side*.06]);
    plate(ear,.13,.53,.1,[side*.015,-.05,.29],porcelain,'taper');
    cylinder(ear,.115,.05,[side*.14,.04,-.03],steel,[0,0,Math.PI/2],.115,28);
    cylinder(ear,.073,.059,[side*.15,.04,-.03],navy,[0,0,Math.PI/2],.073,24);
    for(let n=0;n<3;n++)plate(ear,.1,.025,.025,[-side*.018,-.12-n*.07,.355],black,'panel',[],.003);
    seam(ear,[[-side*.025,.22,.31],[-side*.025,.05,.31],[side*.03,-.01,.31]],.004,navyEdge);
    const cheek=plate(head,.16,.44,.17,[side*.285,-.25,.36],ceramic,'spear',[0,-side*.17,-side*.14]);
    move(cheek,[side*.07,.01,-.04],[0,side*.16,-side*.05],[.22,.45]);
  }
  const face=group(head,'Gundam inner face',[0,-.16,.43]);
  plate(face,.4,.42,.12,[0,-.02,.015],porcelain,'face');
  plate(face,.36,.13,.065,[0,.205,.045],navy,'taper');
  for(const side of [-1,1]){
    plate(face,.155,.057,.035,[side*.105,.18,.087],eye,'panel',[0,0,side*.13],.004);
    plate(face,.075,.2,.07,[side*.2,-.055,.068],pale,'spear',[0,0,-side*.19]);
    seam(face,[[side*.04,.01,.083],[side*.13,-.055,.083],[side*.14,-.14,.083]],.003,navy);
  }
  plate(face,.09,.105,.04,[0,.055,.105],porcelain,'spear');
  plate(face,.12,.17,.11,[0,-.235,.06],chin,'taper');
  for(let n=0;n<2;n++)plate(face,.14,.018,.018,[0,-.045-n*.052,.09],navy,'panel',[],.002);
  const mask=group(head,'Retracting Unicorn face mask',[0,.17,.51]);
  plate(mask,.55,.65,.11,[0,-.29,.045],ceramic,'face');
  plate(mask,.15,.53,.04,[0,-.25,.112],porcelain,'spear');
  seam(mask,[[0,-.05,.14],[0,-.48,.14]],.003,pale);
  move(mask,[0,.16,-.24],[Math.PI*.94,0,0],[.1,.38]);
  const horns=[];
  for(const side of [-1,1]) {
    const horn=group(head,'Split antenna '+side,[side*.032,.5,.36]);
    // Gold core is enclosed by the white face in Unicorn mode, then physically turns out.
    plate(horn,.118,1.0,.069,[side*.013,.47,0],gold,'fin',[0,0,side*.012],.008);
    plate(horn,.116,.99,.015,[side*.013,.47,.047],ceramic,'fin',[0,0,side*.012],.003);
    plate(horn,.028,.83,.012,[side*.025,.42,-.044],goldEdge,'fin');
    horns.push({horn,side});move(horn,[side*.022,.01,.035],[0,side*Math.PI,-side*.86],[.18,.5]);
  }
  move(head,[0,.16,0],[0,0,0],[.18,.52]);

  // Arms. Shoulder petals slide away from a shaped psycho-frame substructure.
  const forearms={};
  for(const side of [-1,1]) {
    const arm=group(root,'Shoulder / arm '+side,[side*1.28,5.9,-.005],side<0?'magnum':'shield');
    arm.rotation.z=side*.035;assembly(arm,[side*.73,.12,0]);
    joint(arm,[0,0,0],.265,.43);
    const shoulderCore=group(arm,'Shoulder frame',[side*.14,.08,0]);
    psychoPlate(shoulderCore,.98,.48,.76,[0,0,0],'wing');
    plate(shoulderCore,.6,.41,.6,[0,-.16,-.02],frame,'panel');
    const shoulder=group(arm,'Shoulder crown',[side*.18,.28,.02]);
    plate(shoulder,1.04,.46,.86,[0,0,0],ceramic,'wing',[0,0,-side*.075],.045);
    plate(shoulder,.83,.075,.62,[0,.24,-.02],porcelain,'panel');
    seam(shoulder,[[-.32,.06,.45],[.07,.08,.45],[.3,-.04,.45]],.005,navyEdge);
    decal(shoulder,side<0?'E.F.S.F.':'RX-0',.36,.095,[side*.12,.065,.465]);
    bolt(shoulder,[-side*.31,-.04,.455],.021);
    move(shoulder,[side*.17,.17,.005],[0,-side*.03,-side*.065],[.32,.7]);
    const pauldron=group(arm,'Outer shoulder louvre',[side*.68,-.07,0]);
    plate(pauldron,.24,.62,.82,[0,0,0],ceramic,'taper',[0,0,-side*.05]);
    plate(pauldron,.14,.35,.04,[0,-.02,.43],pale,'panel');move(pauldron,[side*.1,-.04,0],[0,0,-side*.1],[.4,.77]);
    const upper=group(arm,'Upper arm',[side*.08,-.72,0]);
    cylinder(upper,.17,.73,[0,0,0],frame,[0,0,0]);
    for(const sx of [-1,1])rod(upper,[sx*.15,.25,-.05],[sx*.15,-.3,.05],.029,chrome);
    psychoPlate(upper,.4,.64,.42,[0,0,0],'taper');
    const upperFront=plate(upper,.43,.65,.17,[0,.01,.22],ceramic,'taper');move(upperFront,[0,.05,.095],[0,0,0],[.39,.78]);
    plate(upper,.24,.46,.12,[0,.02,-.24],porcelain,'panel');
    joint(arm,[side*.1,-1.2,.005],.22,.43);
    const elbow=plate(arm,.39,.29,.17,[side*.1,-1.21,.24],navy,'panel');
    const fore=group(arm,'Forearm '+side,[side*.13,-1.83,.08]);forearms[side]=fore;
    plate(fore,.46,1.02,.49,[0,0,0],frame,'taper');
    psychoPlate(fore,.46,.92,.15,[0,.025,.29],'taper');
    for(const sx of [-1,1]) {
      const leaf=group(fore,'Forearm split shell '+sx,[sx*.145,.015,.34]);
      plate(leaf,.28,.99,.14,[0,0,0],ceramic,'taper');
      plate(leaf,.17,.39,.04,[0,-.18,.085],porcelain,'panel');
      if(sx===side)decal(leaf,'01',.11,.053,[0,.27,.095]);
      move(leaf,[sx*.058,-.04,.07],[0,sx*.07,0],[.41,.8]);
    }
    plate(fore,.2,.94,.55,[side*.31,0,-.04],ceramic,'spear',[0,0,-side*.04]);
    const backPlate=plate(fore,.38,.77,.12,[0,.06,-.3],porcelain,'panel');move(backPlate,[0,.01,-.07],[0,0,0],[.42,.81]);
    cylinder(fore,.06,.75,[0,.24,-.43],pale,[0,0,0]);cylinder(fore,.075,.08,[0,.63,-.43],navy,[0,0,0]);
    const hand=group(arm,'Manipulator '+side,[side*.13,-2.53,.13]);
    plate(hand,.37,.34,.35,[0,0,0],navy,'panel');
    for(let i=0;i<4;i++){
      const x=-.13+i*.086;plate(hand,.073,.135,.18,[x,-.18,.12],frame,'panel',[],.009);plate(hand,.072,.14,.12,[x,-.275,.08],frame,'panel',[.3,0,0],.009);bolt(hand,[x,-.15,.22],.017);
    }
    plate(hand,.11,.28,.17,[side*.22,-.08,.02],steel,'taper',[0,0,side*.5]);
  }

  // Beam Magnum: forward barrel, receiver, e-pack bank, optic and folding stock.
  const weapon=group(root,'Beam Magnum',[ -1.4,3.28,.56 ],'magnum');weapon.rotation.z=-.075;assembly(weapon,[-.86,-.04,.24]);
  plate(weapon,.44,1.18,.42,[0,-.2,0],navy,'taper');
  plate(weapon,.28,.86,.17,[0,-.17,.27],navyEdge,'panel');
  plate(weapon,.3,1.2,.28,[0,-1.24,.02],frame,'taper');
  plate(weapon,.22,.59,.23,[0,-1.9,.04],navy,'taper');
  cylinder(weapon,.105,.2,[0,-2.19,.03],steel,[0,0,0],.085,24);cylinder(weapon,.066,.213,[0,-2.2,.03],black,[0,0,0],.056,24);
  for(const side of [-1,1])plate(weapon,.07,1.16,.1,[side*.14,-1.24,.13],steel,'panel');
  box(weapon,.14,.42,.2,[.24,.02,0],frame,[0,0,-.15]);
  plate(weapon,.23,.58,.32,[0,.56,-.02],steel,'taper');plate(weapon,.25,.11,.35,[0,.89,-.03],navy,'panel');
  box(weapon,.09,.06,.19,[0,.97,.1],eye);box(weapon,.16,.14,.27,[0,.74,.02],black);
  for(let i=0;i<5;i++){
    plate(weapon,.19,.12,.34,[.31,.27-i*.145,.01],steel,'panel',[],.009);
    plate(weapon,.045,.095,.36,[.42,.27-i*.145,.01],navy,'panel',[],.004);
  }
  decal(weapon,'BM / E-PAC',.28,.067,[0,-.23,.365],[], '#b1c0cc');
  seam(weapon,[[-.11,-.56,.3],[.11,-.56,.3]],.004,chrome);

  // Four armoured shield leaves on an X-shaped red frame.
  const shield=group(root,'Shield / I-field',[1.81,4.06,.64],'shield');shield.rotation.set(.015,-.08,-.065);assembly(shield,[.84,.1,.16]);
  plate(shield,1.21,2.83,.18,[0,-.02,0],navy,'shield');
  psychoPlate(shield,.19,2.61,.11,[0,.015,.14],'spear');
  psychoPlate(shield,1.0,.2,.11,[0,.25,.16],'panel');
  for(const sx of [-1,1])for(const sy of [-1,1]) {
    const panel=group(shield,'Shield leaf '+sx+'/'+sy,[sx*.3,sy*.66,.2]);
    const pts=sy>0?[[-.5,-.5],[.5,-.5],[.5,.33],[.27,.5],[-.5,.5]]:[[-.5,.5],[.5,.5],[.4,-.23],[-.1,-.5],[-.5,-.32]];
    plate(panel,.53,1.21,.17,[0,0,0],ceramic,pts,[],.028);
    plate(panel,.35,.8,.025,[0,.05,.105],porcelain,'taper');
    seam(panel,[[sx*.12,.34,.125],[sx*.12,-.28,.125],[0,-.39,.125]],.004,pale);
    decal(panel,sy>0?'RX-0':'CAUTION',.23,.055,[0,sy*.33,.127]);
    move(panel,[sx*.135,sy*.19,.04],[0,sx*.035,-sx*sy*.015],[.46,.9]);
    psychoPlate(shield,.18,1.0,.06,[sx*.32,sy*.62,.145],'spear',[0,0,-sx*sy*.19]);
  }
  plate(shield,.37,.43,.15,[0,.25,.31],pale,'panel');cylinder(shield,.118,.1,[0,.25,.43],steel,[Math.PI/2,0,0],.1,32);cylinder(shield,.065,.11,[0,.25,.44],psychoEdge,[Math.PI/2,0,0],.065,24);

  // Long athletic lower limbs: split front shells, calves, exposed pistons and layered boots.
  for(const side of [-1,1]) {
    const leg=group(root,'Leg '+side,[side*.515,0,0],'frame');leg.rotation.z=-side*.018;assembly(leg,[side*.32,-.025,0]);
    joint(leg,[0,3.43,0],.22,.43);
    cylinder(leg,.16,1.05,[0,3.0,0],frame,[0,0,0]);
    psychoPlate(leg,.52,.94,.48,[0,3.07,.04],'taper');
    for(const sx of [-1,1]) {
      const thigh=group(leg,'Thigh split plate '+sx,[sx*.15,3.08,.29]);
      plate(thigh,.32,.98,.18,[0,0,0],ceramic,'taper');
      plate(thigh,.21,.67,.04,[0,.07,.11],porcelain,'taper');
      move(thigh,[sx*.065,.06,.03],[0,sx*.045,0],[.42,.81]);
      if(sx===side)decal(thigh,'RX-0',.15,.052,[0,.28,.14]);
    }
    plate(leg,.48,.83,.16,[0,3.09,-.29],porcelain,'taper');
    joint(leg,[0,2.45,0],.245,.49);
    psychoPlate(leg,.55,.46,.25,[0,2.44,.32],'panel');
    const knee=group(leg,'Sliding knee armour',[0,2.45,.47]);
    plate(knee,.61,.56,.22,[0,0,0],ceramic,'spear');
    plate(knee,.29,.23,.05,[0,.07,.14],pale,'panel');
    for(const sx of [-1,1])bolt(knee,[sx*.22,.04,.12],.018);
    move(knee,[0,.17,.17],[-.07,0,0],[.46,.83]);
    // Lower leg has a narrow shin and more substantial sculpted outer calf.
    plate(leg,.65,1.65,.57,[0,1.41,-.04],frame,'shin');
    psychoPlate(leg,.49,1.61,.15,[0,1.47,.32],'shin');
    for(const sx of [-1,1]) {
      const shin=group(leg,'Shin split armour '+sx,[sx*.147,1.49,.43]);
      plate(shin,.32,1.68,.2,[0,0,0],ceramic,'shin');
      plate(shin,.18,.91,.04,[sx*.025,.13,.125],porcelain,'spear');
      seam(shin,[[-sx*.08,.53,.13],[-sx*.08,.34,.13],[sx*.03,.24,.13],[sx*.03,-.31,.13]],.004,pale);
      decal(shin,side<0?'UNICORN':'E.F.S.F.',.21,.055,[0,-.49,.14]);
      move(shin,[sx*.072,.025,.075],[0,sx*.045,0],[.48,.88]);
    }
    const calf=group(leg,'Calf rear armour',[0,1.37,-.34]);
    plate(calf,.65,1.34,.42,[0,0,0],ceramic,'shin',[-.065,0,0]);
    vents(calf,.36,.31,[0,.26,-.24],5);move(calf,[0,.04,-.15],[.075,0,0],[.48,.87]);
    for(const sx of [-1,1]) {
      plate(leg,.14,1.26,.43,[sx*.37,1.38,-.03],pale,'spear',[0,0,sx*.035]);
      rod(leg,[sx*.21,.6,-.2],[sx*.21,1.02,-.25],.035,chrome);
      rod(leg,[sx*.21,.85,-.23],[sx*.21,1.4,-.24],.06,frame);
    }
    joint(leg,[0,.61,.04],.165,.57);
    const ankle=group(leg,'Ankle cuff',[0,.63,.11]);
    plate(ankle,.72,.36,.67,[0,0,0],ceramic,'panel');
    plate(ankle,.56,.22,.055,[0,.03,.37],porcelain,'taper');move(ankle,[0,.055,.035],[0,0,0],[.55,.89]);
    const boot=group(leg,'Boot',[0,.25,.31]);
    plate(boot,.72,.33,1.33,[0,0,0],navy,'panel');
    plate(boot,.64,.19,1.18,[0,.2,-.02],ceramic,'taper');
    plate(boot,.62,.17,.68,[0,.27,.32],porcelain,'taper',[-.06,0,0]);
    plate(boot,.62,.115,.35,[0,.03,.68],navyEdge,'panel');
    seam(boot,[[-.24,.12,.71],[.24,.12,.71]],.006,steel);
    for(let i=0;i<3;i++)plate(boot,.53,.035,.03,[0,-.05-i*.053,.677],frame,'panel',[],.003);
    plate(boot,.54,.19,.42,[0,.03,-.62],steel,'panel');
    for(const sx of [-1,1])bolt(boot,[sx*.24,.19,.67],.018);
    move(boot,[0,0,.1],[0,0,0],[.52,.86]);
  }

  const pack=group(root,'Backpack / beam sabers',[0,5.73,-.77],'backpack');assembly(pack,[0,.11,-.69]);
  plate(pack,1.23,1.39,.62,[0,0,0],navy,'panel');
  plate(pack,.39,1.01,.2,[0,-.02,-.39],navyEdge,'taper');
  for(const side of [-1,1]) {
    const pod=group(pack,'Thruster pod '+side,[side*.59,-.03,-.08]);
    plate(pod,.38,1.1,.61,[0,0,0],ceramic,'taper');
    plate(pod,.25,.8,.065,[0,.03,-.36],pale,'panel');
    const nozzle=group(pod,'Vernier bell',[0,-.58,-.1]);
    cylinder(nozzle,.19,.32,[0,0,0],steel,[.25,0,0],.125,32);
    cylinder(nozzle,.147,.325,[0,-.01,0],black,[.25,0,0],.1,32);
    cylinder(nozzle,.085,.328,[0,-.015,.004],thruster,[.25,0,0],.07,24);
    move(pod,[side*.11,.02,-.075],[0,side*.06,0],[.43,.8]);
    const saber=group(pack,'Beam saber hilt '+side,[side*.5,1.04,-.12]);
    cylinder(saber,.062,.91,[0,0,0],porcelain,[0,0,0]);
    for(let i=0;i<4;i++)cylinder(saber,.071,.02,[0,-.2+i*.12,0],steel,[0,0,0]);
    cylinder(saber,.082,.1,[0,.48,0],frame,[0,0,0]);
    move(saber,[side*.08,.12,0],[0,0,-side*.2],[.52,.9]);
    vents(pack,.29,.48,[side*.28,.06,-.34],6);
  }
  for(const side of [-1,1]){rod(pack,[side*.25,-.35,-.34],[side*.35,-.76,-.35],.04,chrome);decal(pack,'RX-0',.24,.07,[side*.31,.46,-.348],[0,Math.PI,0], '#b8c4ce');}

  const anchors={head:new THREE.Vector3(0,7.28,.51),frame:new THREE.Vector3(.16,5.72,.7),magnum:new THREE.Vector3(-1.38,2.65,.92),shield:new THREE.Vector3(1.83,4.26,.99),backpack:new THREE.Vector3(0,6.03,-1.14)};
  const baseDark=new THREE.Color(0x4b0b1a),litRed=new THREE.Color(0xff3051);
  let currentMode=0,currentExplosion=0;
  function apply(){
    for(const a of assemblies)a.o.position.copy(a.base).addScaledVector(a.delta,currentExplosion);
    for(const m of moves){const t=smooth(currentMode,...m.phase);m.o.position.copy(m.base).addScaledVector(m.delta,t);m.o.rotation.set(m.rot.x+m.turn.x*t,m.rot.y+m.turn.y*t,m.rot.z+m.turn.z*t);const e=assemblies.find(a=>a.o===m.o);if(e)m.o.position.addScaledVector(e.delta,currentExplosion);}
    const glow=smooth(currentMode,.15,.85);psycho.color.copy(baseDark).lerp(litRed,glow);psycho.emissiveIntensity=.08+glow*2.7;psychoEdge.emissiveIntensity=.1+glow*2.1;thruster.emissiveIntensity=.15+glow*.6;
    root.userData.mode=currentMode;root.userData.exploded=currentExplosion;
  }
  function setMode(v){currentMode=clamp(v);apply();}
  function setExploded(v){currentExplosion=clamp(v);apply();}
  function animate(time){const pulse=1+Math.sin(time*.0018)*.045;psycho.emissiveIntensity=(.08+smooth(currentMode,.15,.85)*2.7)*pulse;}
  setMode(0);setExploded(0);
  let triangles=0,meshes=0;root.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;}});
  return {root,anchors,setMode,setExploded,animate,materials,textures,stats:{meshes,triangles},dispose(){root.traverse(o=>o.geometry?.dispose());for(const m of materials)m.dispose();for(const t of textures)t.dispose();}};
}
