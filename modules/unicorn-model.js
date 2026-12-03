import * as THREE from '../assets/vendor/three.module.js';

/** Original, procedural RX-0 illustration. Every solid, marking and surface is
 * authored here from elementary geometry; no external model or image is used. */
export function createUnicornModel() {
  const root=new THREE.Group();root.name='RX-0 / original articulated armour';
  const materials=new Set(),textures=new Set(),moves=[],assemblies=[];
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const smooth=(v,a,b)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
  const V=p=>new THREE.Vector3(...p);
  const mat=(color,roughness=.32,metalness=.25,extra={})=>{const m=new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});materials.add(m);return m;};
  const ceramic=mat(0xe7edf0,.31,.22),white=mat(0xfcfdf9,.25,.2),pale=mat(0xb6c5ce,.34,.4);
  const navy=mat(0x142638,.29,.5),navyEdge=mat(0x2b4157,.32,.48),frame=mat(0x2c3640,.37,.75);
  const black=mat(0x080e14,.4,.6),steel=mat(0x8496a4,.28,.83),chrome=mat(0xc8dae4,.19,.92);
  const gold=mat(0xf5c348,.24,.74),goldEdge=mat(0x9f6d20,.3,.78),chin=mat(0xd51b36,.27,.35);
  const psycho=mat(0x240006,.48,.06,{emissive:0xff0020,emissiveIntensity:0,envMapIntensity:.08});
  const psychoEdge=mat(0x58000c,.46,.08,{emissive:0xef0029,emissiveIntensity:0,envMapIntensity:.1});
  const eye=mat(0x8effc5,.17,.3,{emissive:0x2cffae,emissiveIntensity:2.2});
  const sensor=mat(0x761324,.22,.48,{emissive:0xff3554,emissiveIntensity:.3});
  const thruster=mat(0x79c6ec,.22,.55,{emissive:0x369ef8,emissiveIntensity:.2});
  const decalMaterials=new Map();
  // A small, deterministic ceramic grain is drawn locally, never downloaded.
  if(typeof document!=='undefined') {
    const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');
    if(ctx){const data=ctx.createImageData(256,256);let seed=148619;for(let i=0;i<data.data.length;i+=4){seed=(seed*1664525+1013904223)>>>0;const c=225+(seed%25);data.data[i]=data.data[i+1]=data.data[i+2]=c;data.data[i+3]=255;}ctx.putImageData(data,0,0);const t=new THREE.CanvasTexture(canvas);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,4);textures.add(t);for(const m of [ceramic,white,pale]){m.bumpMap=t;m.bumpScale=.0012;m.roughnessMap=t;}}
  }
  const group=(parent,name,pos=[0,0,0],part)=>{const g=new THREE.Group();g.name=name;g.position.set(...pos);if(part)g.userData.part=part;parent.add(g);return g;};
  function mesh(parent,geometry,material,pos=[0,0,0],rot=[0,0,0]){const o=new THREE.Mesh(geometry,material);o.position.set(...pos);o.rotation.set(rot[0]||0,rot[1]||0,rot[2]||0);o.castShadow=o.receiveShadow=true;parent.add(o);return o;}
  const outlines={
    panel:[[-.34,-.5],[.34,-.5],[.5,-.32],[.5,.32],[.32,.5],[-.32,.5],[-.5,.32],[-.5,-.32]],
    taper:[[-.3,-.5],[.3,-.5],[.49,.23],[.36,.5],[-.36,.5],[-.49,.23]],
    spear:[[-.24,-.5],[.24,-.5],[.5,-.06],[.33,.5],[-.33,.5],[-.5,-.06]],
    chest:[[-.46,-.26],[-.13,-.5],[.42,-.34],[.5,.22],[.25,.5],[-.5,.32]],
    wing:[[-.48,-.3],[.15,-.5],[.5,-.12],[.42,.28],[-.22,.5],[-.5,.16]],
    face:[[-.39,.5],[.39,.5],[.5,.18],[.28,-.3],[0,-.5],[-.28,-.3],[-.5,.18]],
    shin:[[-.27,-.5],[.27,-.5],[.5,-.12],[.42,.34],[.18,.5],[-.18,.5],[-.42,.34],[-.5,-.12]],
    shield:[[-.39,.5],[.39,.5],[.5,.3],[.46,-.25],[0,-.5],[-.46,-.25],[-.5,.3]],
    fin:[[-.5,-.5],[.5,-.5],[.04,.5],[-.16,.36]],
  };
  function plate(parent,w,h,d,pos,material=ceramic,outline='panel',rot=[0,0,0],bevel=.024){const points=typeof outline==='string'?outlines[outline]:outline;const s=new THREE.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x*w,y*h):s.moveTo(x*w,y*h));s.closePath();const b=Math.min(bevel,d*.25,w*.09,h*.09),depth=Math.max(.003,d-2*b);const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:4,steps:1,curveSegments:1});g.translate(0,0,-depth/2);return mesh(parent,g,material,pos,rot);}
  function box(parent,w,h,d,pos,m=frame,rot=[0,0,0]){return mesh(parent,new THREE.BoxGeometry(w,h,d),m,pos,rot);}
  function cylinder(parent,r,h,pos,m=steel,rot=[0,0,Math.PI/2],rTop=r,segments=32){return mesh(parent,new THREE.CylinderGeometry(rTop,r,h,segments,1),m,pos,rot);}
  function rod(parent,a,b,r,m=chrome,r2=r){const delta=V(b).sub(V(a));const o=cylinder(parent,r,delta.length(),V(a).add(V(b)).multiplyScalar(.5).toArray(),m,[0,0,0],r2,16);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;}
  function seam(parent,points,r=.004,m=navyEdge){for(let i=1;i<points.length;i++)rod(parent,points[i-1],points[i],r,m);}
  /** Bevelled, non-prismatic armour loft. Rings are [axis, half-width,
   * half-depth, horizontal offset, depth offset, chamfer fraction]. The flat
   * facets and changing sections are intentional, like folded armour plate. */
  function loft(parent,rings,pos,material=ceramic,axis='y',rot=[0,0,0]){
    const vertices=[],indices=[],uv=[];
    const sides=16;
    rings.forEach(([a,w,d,x=0,z=0,c=.22],ri)=>{
      // Clockwise ordering is generated explicitly around the bevelled rectangle.
      const ring=[[-w,-d*(1-c)],[-w,-d*.38],[-w,d*.38],[-w,d*(1-c)],[-w*(1-c),d],[-w*.35,d], [w*.35,d],[w*(1-c),d],[w,d*(1-c)],[w,d*.38],[w,-d*.38],[w,-d*(1-c)],[w*(1-c),-d],[w*.35,-d],[-w*.35,-d],[-w*(1-c),-d]];
      ring.forEach(([px,pz],j)=>{if(axis==='z')vertices.push(px+x,pz+z,a);else vertices.push(px+x,a,pz+z);uv.push(j/sides,ri/(rings.length-1));});
    });
    for(let r=0;r<rings.length-1;r++)for(let s=0;s<sides;s++){const a=r*sides+s,b=r*sides+(s+1)%sides,c=(r+1)*sides+s,d=(r+1)*sides+(s+1)%sides;indices.push(a,b,c,b,d,c);}
    const first=vertices.length/3,last=first+1;let start=[0,0,0],end=[0,0,0];for(let i=0;i<sides;i++){start[0]+=vertices[i*3]/sides;start[1]+=vertices[i*3+1]/sides;start[2]+=vertices[i*3+2]/sides;const k=((rings.length-1)*sides+i)*3;end[0]+=vertices[k]/sides;end[1]+=vertices[k+1]/sides;end[2]+=vertices[k+2]/sides;}vertices.push(...start,...end);uv.push(.5,0,.5,1);
    for(let i=0;i<sides;i++){indices.push(first,(i+1)%sides,i);const j=(rings.length-1)*sides;indices.push(last,j+i,j+(i+1)%sides);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
    // The z loft reverses the section orientation relative to the y loft.
    if(axis==='z'){const ix=g.index;for(let i=0;i<ix.count;i+=3){const a=ix.getX(i);ix.setX(i,ix.getX(i+2));ix.setX(i+2,a);}g.computeVertexNormals();}
    return mesh(parent,g,material,pos,rot);
  }
  function bolt(parent,pos,r=.018,rot=[Math.PI/2,0,0]){cylinder(parent,r,.013,pos,steel,rot,r,12);if(rot[0])box(parent,r*1.15,.004,.003,[pos[0],pos[1],pos[2]+.008],black);}
  function vents(parent,w,h,pos,rows=5,back=black,rot=[0,0,0]){const g=group(parent,'Recessed louvres',pos);g.rotation.set(...rot);plate(g,w,h,.025,[0,0,0],back,'panel',[],.005);for(let i=0;i<rows;i++)plate(g,w*.83,h/(rows*2.6),.035,[0,-h*.34+i*h*.68/Math.max(1,rows-1),.021],navyEdge,'panel',[.35,0,0],.003);return g;}
  function move(o,delta=[0,0,0],turn=[0,0,0],phase=[.25,.8]){moves.push({o,base:o.position.clone(),rot:o.rotation.clone(),delta:V(delta),turn:V(turn),phase});return o;}
  function assembly(o,delta){assemblies.push({o,base:o.position.clone(),delta:V(delta)});}
  function joint(parent,pos,r=.2,width=.4){cylinder(parent,r,width,pos,black);cylinder(parent,r*.82,width+.012,pos,steel);cylinder(parent,r*.64,width+.031,pos,frame);cylinder(parent,r*.27,width+.046,pos,chrome);for(const side of [-1,1]){const cap=group(parent,'Joint bearing',[pos[0]+side*(width/2+.035),pos[1],pos[2]]);cylinder(cap,r*.14,.025,[0,0,0],black);for(let n=0;n<6;n++){const a=n/6*Math.PI*2;cylinder(cap,.011,.026,[0,Math.cos(a)*r*.48,Math.sin(a)*r*.48],chrome,[0,0,Math.PI/2],.011,8);}}}
  function decal(parent,text,w,h,pos,rot=[0,0,0],color='#35465b'){
    if(typeof document==='undefined')return;const key=text+'|'+color;let material=decalMaterials.get(key);
    if(!material){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');if(!ctx)return;ctx.fillStyle=color;ctx.font='700 53px Arial';ctx.textBaseline='middle';ctx.fillText(text,9,50);ctx.fillRect(9,95,128,3);ctx.fillRect(151,95,34,3);for(let i=0;i<8;i++)ctx.fillRect(370+i*9,92,4,10);const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;textures.add(map);material=new THREE.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.48,metalness:.1,polygonOffset:true,polygonOffsetFactor:-2});materials.add(material);decalMaterials.set(key,material);}
    const o=mesh(parent,new THREE.PlaneGeometry(w,h),material,pos,rot);o.castShadow=o.receiveShadow=false;return o;
  }
  function psychoPlate(parent,w,h,d,pos,outline='panel',rot=[0,0,0]){return plate(parent,w,h,d,pos,psycho,outline,rot,.01);}
  function hatch(parent,w,h,pos,m=ceramic){plate(parent,w,h,.026,pos,navyEdge,'panel',[],.004);plate(parent,w-.015,h-.015,.027,[pos[0],pos[1],pos[2]+.006],m,'panel',[],.004);for(const side of [-1,1])bolt(parent,[pos[0]+side*w*.31,pos[1]+h*.24,pos[2]+.026],.009);}
  function warning(parent,pos,side=1){plate(parent,.07,.07,.007,pos,gold,'panel',[],.001);seam(parent,[[pos[0]-.018,pos[1]-.02,pos[2]+.009],[pos[0]+.018,pos[1]+.02,pos[2]+.009]],.003,black);}

  // Compact, layered navy chest; the armour fully encloses the red frame at rest.
  const body=group(root,'Cockpit / psycho-frame',[0,5.62,0],'frame');assembly(body,[0,.13,0]);
  loft(body,[[-.71,.43,.27],[-.56,.6,.31],[.18,.78,.34],[.57,.59,.3],[.68,.42,.23]],[0,0,-.06],frame);
  psychoPlate(body,1.2,.7,.17,[0,.21,.3]);
  for(const side of [-1,1]){
    const breast=group(body,'Sliding breast armour '+side,[side*.365,.22,.365]);
    loft(breast,[[-.4,.3,.08,0,-.01],[-.31,.4,.16],[.07,.42,.2],[.28,.37,.15],[.36,.25,.08]],[0,0,0],navy,'y',[0,-side*.08,-side*.09]);
    plate(breast,.65,.13,.09,[0,.245,.16],navyEdge,'wing',[0,0,-side*.07],.013);
    const vent=vents(breast,.39,.25,[side*.028,-.095,.211],6);vent.rotation.z=-side*.05;
    plate(breast,.59,.09,.08,[0,-.3,.12],pale,'taper');
    seam(breast,[[-.22,.15,.21],[.06,.19,.21],[.24,.11,.21]],.004,steel);
    decal(breast,side<0?'RX-0':'NT-D',.23,.054,[side*.08,.16,.218],[], '#b9c9d5');
    move(breast,[side*.12,.12,.075],[0,-side*.065,-side*.025],[.26,.7]);
    const collar=group(body,'Collar armour '+side,[side*.4,.61,-.025]);
    loft(collar,[[-.11,.34,.29],[-.055,.38,.31],[.1,.32,.25],[.145,.22,.17]],[0,0,0],ceramic,'y',[0,0,-side*.045]);
    seam(collar,[[-.25,.08,.27],[.13,.08,.27],[.28,.025,.27]],.0035,pale);move(collar,[side*.075,.08,.01],[0,0,-side*.04],[.32,.73]);
    const flank=group(body,'Side breast armour '+side,[side*.755,-.08,.04]);
    loft(flank,[[-.5,.09,.2],[-.37,.15,.28],[.19,.16,.3],[.38,.105,.23]],[0,0,0],ceramic,'y',[0,0,side*.07]);
    plate(flank,.13,.55,.025,[0,-.06,.309],white,'spear');bolt(flank,[0,.19,.31]);move(flank,[side*.11,.025,.035],[0,-side*.035,side*.03],[.32,.76]);
    psychoPlate(body,.12,.66,.12,[side*.62,-.08,.24],'spear');
    for(let i=0;i<4;i++)rod(body,[side*.49,-.34-i*.11,-.11],[side*.62,-.29-i*.11,.08],.022,steel);
    rod(body,[side*.35,-.62,-.05],[side*.28,-1.14,.015],.035,chrome);rod(body,[side*.35,-.62,-.05],[side*.31,-.87,-.025],.061,frame);
  }
  const sternum=group(body,'Cockpit hatch',[0,-.29,.49]);
  plate(sternum,.31,.48,.16,[0,0,0],ceramic,'spear');plate(sternum,.2,.14,.035,[0,.095,.103],white,'face');seam(sternum,[[-.075,-.09,.1],[.075,-.09,.1]],.003,pale);move(sternum,[0,-.14,.075],[.09,0,0],[.34,.75]);
  cylinder(body,.17,.29,[0,.81,-.04],black,[0,0,0]);cylinder(body,.11,.35,[0,.84,-.04],chrome,[0,0,0]);
  for(let i=0;i<3;i++){plate(body,.65-i*.025,.15,.52,[0,-.8-i*.145,.015],i===1?ceramic:navy,'taper');plate(body,.28,.042,.04,[0,-.8-i*.145,.295],pale,'panel',[],.005);}

  const pelvis=group(root,'Pelvis / articulated skirt',[0,4.12,0],'frame');assembly(pelvis,[0,0,0]);
  loft(pelvis,[[-.26,.47,.27],[-.1,.64,.35],[.17,.63,.34],[.25,.5,.26]],[0,0,0],navy);
  plate(pelvis,.34,.54,.3,[0,-.15,.365],ceramic,'spear');plate(pelvis,.19,.13,.035,[0,.055,.54],pale,'panel');
  const belt=plate(pelvis,.105,.22,.05,[0,-.13,.54],ceramic,'spear');move(belt,[0,-.055,.04],[0,0,0],[.45,.85]);
  for(const side of [-1,1]){
    psychoPlate(pelvis,.12,.28,.07,[side*.1,-.15,.455],'spear');
    const front=group(pelvis,'Front skirt '+side,[side*.39,-.34,.4]);front.rotation.set(.1,side*.045,-side*.065);
    loft(front,[[-.53,.25,.048],[-.43,.29,.075],[.16,.27,.105],[.29,.21,.08]],[0,0,0],ceramic);
    plate(front,.43,.19,.025,[0,-.34,.084],pale,'panel');plate(front,.36,.51,.026,[0,-.01,.112],white,'taper');
    seam(front,[[-.17,.14,.133],[.16,.14,.133],[.19,.07,.133]],.0035);decal(front,side<0?'RX-0 / 01':'CAUTION',.25,.054,[0,-.17,.136]);bolt(front,[-side*.16,.075,.14],.013);move(front,[side*.075,.005,.09],[.12,0,-side*.055],[.4,.84]);
    const skirt=group(pelvis,'Side skirt '+side,[side*.77,-.3,-.055]);
    loft(skirt,[[-.48,.1,.26],[-.34,.16,.36],[.21,.13,.33],[.31,.08,.24]],[0,0,0],ceramic,'y',[0,0,-side*.12]);
    plate(skirt,.13,.4,.02,[side*.045,-.07,.355],white,'spear');move(skirt,[side*.13,.035,0],[0,0,-side*.13],[.4,.8]);
    const rear=plate(pelvis,.52,.77,.13,[side*.35,-.4,-.405],ceramic,'taper',[.13,0,side*.03]);move(rear,[side*.05,0,-.085],[.08,0,0],[.42,.84]);
  }

  // Angular helmet shell, close ear pods, compact mask, recessed twin eyes.
  const head=group(root,'Helmet / concealed Gundam face',[0,6.86,.015],'head');assembly(head,[0,.47,.03]);
  loft(head,[[-.35,.22,.2,0,-.025],[-.22,.31,.28,0,-.04],[.12,.34,.29,0,-.055],[.31,.28,.24,0,-.065],[.4,.17,.15,0,-.05]],[0,0,0],ceramic);
  plate(head,.38,.34,.075,[0,.245,.225],white,'spear',[-.15,0,0]);
  plate(head,.105,.4,.135,[0,.22,.275],white,'taper');
  const crown=group(head,'Forehead sensor',[0,.305,.31]);plate(crown,.22,.18,.095,[0,0,0],ceramic,'spear');plate(crown,.086,.075,.025,[0,.035,.061],sensor,'panel',[],.004);
  plate(head,.39,.087,.08,[0,.12,.331],navy,'taper');
  for(const side of [-1,1]){
    const ear=group(head,'Helmet ear housing '+side,[side*.31,-.05,-.045]);
    loft(ear,[[-.34,.065,.17],[-.24,.104,.235],[.14,.107,.235],[.24,.065,.16]],[0,0,0],ceramic,'y',[0,side*.1,-side*.045]);
    plate(ear,.11,.35,.052,[side*.01,-.065,.24],white,'spear');
    cylinder(ear,.09,.032,[side*.111,.025,-.025],steel,[0,0,Math.PI/2],.09,32);cylinder(ear,.057,.039,[side*.115,.025,-.025],navy,[0,0,Math.PI/2],.057,32);
    for(let n=0;n<3;n++)plate(ear,.065,.017,.015,[0,-.1-n*.047,.277],black,'panel',[],.002);
    seam(ear,[[0,.16,.244],[0,.03,.244],[side*.025,-.015,.244]],.003,pale);
    const cheek=group(head,'Sliding cheek armour '+side,[side*.21,-.175,.292]);
    plate(cheek,.115,.32,.095,[0,0,0],ceramic,'spear',[0,-side*.2,-side*.14]);plate(cheek,.055,.21,.025,[side*.005,-.025,.06],white,'taper');move(cheek,[side*.045,.015,-.025],[0,side*.18,-side*.03],[.2,.47]);
  }
  const face=group(head,'Destroy face',[0,-.105,.325]);
  plate(face,.275,.29,.09,[0,-.025,.015],white,'face');plate(face,.292,.086,.05,[0,.12,.04],navy,'taper');
  for(const side of [-1,1]){
    plate(face,.111,.039,.023,[side*.075,.123,.075],eye,[[-.5,-.3],[.45,-.5],[.5,.24],[-.5,.5]],[0,0,side*.13],.002);
    plate(face,.046,.15,.035,[side*.126,-.036,.069],pale,'spear',[0,0,-side*.2]);
    seam(face,[[side*.035,.005,.074],[side*.079,-.041,.074],[side*.089,-.092,.074]],.0025,navy);
  }
  plate(face,.055,.071,.035,[0,.036,.083],white,'spear');plate(face,.078,.103,.07,[0,-.172,.026],chin,'taper');
  for(let n=0;n<2;n++)plate(face,.088,.011,.013,[0,-.031-n*.034,.071],navy,'panel',[],.001);
  const mask=group(head,'Rotating Unicorn mask',[0,.095,.414]);
  plate(mask,.3,.39,.07,[0,-.175,.01],ceramic,'face');plate(mask,.081,.3,.025,[0,-.153,.058],white,'spear');seam(mask,[[0,-.025,.078],[0,-.29,.078]],.0025,pale);move(mask,[0,.12,-.18],[Math.PI*.96,0,0],[.1,.39]);
  for(const side of [-1,1]){
    const horn=group(head,'Opening V-fin '+side,[side*.021,.386,.301]);
    plate(horn,.085,1.04,.05,[side*.009,.495,0],gold,'fin',[],.005);
    plate(horn,.083,1.025,.009,[side*.009,.493,.034],white,'fin',[],.002);
    plate(horn,.018,.86,.008,[side*.018,.43,-.031],goldEdge,'fin',[],.001);
    seam(horn,[[side*.018,.09,.042],[side*.018,.82,.042]],.002,pale);
    move(horn,[side*.016,.005,.02],[0,side*Math.PI,side*.86],[.18,.53]);
  }
  move(head,[0,.13,0],[0,0,0],[.18,.55]);

  // Layered, sloping shoulder pauldrons and hands with individually modelled joints.
  for(const side of [-1,1]){
    const arm=group(root,'Articulated arm '+side,[side*1.145,5.89,-.015],side<0?'magnum':'shield');arm.rotation.z=side*.055;assembly(arm,[side*.68,.13,0]);
    joint(arm,[0,0,0],.235,.4);
    const core=group(arm,'Shoulder subframe',[side*.13,.07,0]);loft(core,[[-.27,.31,.27],[-.14,.4,.33],[.15,.32,.28]],[0,0,0],frame);psychoPlate(core,.63,.22,.1,[0,.005,.31],'wing');
    const shoulder=group(arm,'Shoulder crown '+side,[side*.18,.24,.01]);
    loft(shoulder,[[-.24,.34,.28,side*.06,0],[-.12,.46,.39,0,0],[.15,.4,.34,-side*.035,0],[.25,.26,.23,-side*.09,-.01]],[0,0,0],ceramic,'y',[0,0,-side*.14]);
    plate(shoulder,.69,.12,.045,[0,.115,.345],white,'wing',[0,0,-side*.1]);
    seam(shoulder,[[-.27,-.01,.39],[.04,.015,.39],[.25,-.075,.36]],.0035,navyEdge);
    decal(shoulder,side<0?'E.F.S.F.':'RX-0',.29,.07,[side*.08,.032,.397]);bolt(shoulder,[-side*.25,-.075,.39],.015);move(shoulder,[side*.14,.13,.02],[0,-side*.045,-side*.06],[.3,.73]);
    const louvre=group(arm,'Shoulder outer sliding louvre',[side*.535,-.095,-.015]);
    loft(louvre,[[-.36,.075,.26],[-.24,.11,.35],[.16,.09,.33],[.28,.05,.22]],[0,0,0],ceramic,'y',[0,0,-side*.1]);
    plate(louvre,.095,.28,.022,[0,-.04,.35],pale,'spear');move(louvre,[side*.095,-.03,.015],[0,0,-side*.1],[.4,.79]);
    const upper=group(arm,'Biceps armour',[side*.055,-.67,-.015]);cylinder(upper,.13,.73,[0,0,0],frame,[0,0,0]);
    for(const sx of [-1,1])rod(upper,[sx*.115,.23,-.08],[sx*.115,-.27,.01],.025,chrome);
    psychoPlate(upper,.32,.56,.16,[0,0,.08],'taper');
    const bicep=loft(upper,[[-.35,.14,.09],[-.24,.195,.14],[.19,.205,.15],[.32,.15,.1]],[0,.005,.16],ceramic);move(bicep,[0,.035,.075],[0,0,0],[.39,.81]);
    plate(upper,.2,.46,.07,[0,.015,-.18],white,'taper');
    joint(arm,[side*.07,-1.11,.015],.192,.37);plate(arm,.31,.24,.13,[side*.07,-1.115,.211],navy,'spear');
    const fore=group(arm,'Forearm moving armour '+side,[side*.09,-1.68,.08]);
    loft(fore,[[-.47,.14,.15],[-.35,.19,.2],[.18,.235,.24],[.43,.2,.19]],[0,0,0],frame);
    psychoPlate(fore,.32,.72,.12,[0,.035,.19],'taper');
    for(const sx of [-1,1]){
      const leaf=group(fore,'Forearm sliding shell '+sx,[sx*.105,.015,.267]);
      loft(leaf,[[-.47,.065,.045],[-.34,.105,.079],[.24,.125,.092],[.42,.095,.06]],[0,0,0],ceramic);
      plate(leaf,.12,.33,.02,[0,-.17,.084],white,'spear');seam(leaf,[[-sx*.035,.27,.1],[-sx*.035,.08,.1],[sx*.025,.025,.1]],.003,pale);
      move(leaf,[sx*.055,-.025,.06],[0,sx*.065,0],[.4,.84]);if(sx===side)decal(leaf,'01',.085,.042,[0,.25,.107]);
    }
    const edge=loft(fore,[[-.42,.045,.11],[-.27,.085,.18],[.25,.085,.22],[.4,.045,.17]],[side*.265,.005,-.035],ceramic,'y',[0,0,-side*.04]);move(edge,[side*.035,0,.005],[0,0,0],[.45,.84]);
    const back=loft(fore,[[-.38,.12,.045],[.23,.18,.075],[.36,.13,.05]],[0,.035,-.23],white);move(back,[0,.015,-.06],[0,0,0],[.43,.83]);
    cylinder(fore,.046,.67,[0,.2,-.35],pale,[0,0,0]);cylinder(fore,.064,.06,[0,.55,-.35],navy,[0,0,0]);
    hatch(fore,.1,.16,[side*.26,-.15,.15]);
    const hand=group(arm,'Articulated hand '+side,[side*.09,-2.285,.12]);
    loft(hand,[[-.16,.14,.105],[-.09,.17,.145],[.15,.15,.13],[.2,.11,.1]],[0,0,0],navy);
    plate(hand,.27,.19,.045,[0,.035,.149],navyEdge,'taper');
    for(let i=0;i<4;i++){
      const finger=group(hand,'Finger '+i,[-.112+i*.075,-.15,.095]);finger.rotation.x=.17;
      for(let n=0;n<3;n++){const y=-n*.092,z=-n*n*.017;plate(finger,.061,.082,.1,[0,y,z],frame,'panel',[n*.28,0,0],.008);cylinder(finger,.023,.066,[0,y+.036,z],steel,[0,0,Math.PI/2],.023,12);}
    }
    const thumb=group(hand,'Opposing thumb',[side*.177,-.05,.04]);thumb.rotation.z=side*.55;plate(thumb,.075,.16,.11,[0,0,0],frame,'panel',[],.01);plate(thumb,.072,.12,.105,[0,-.12,.045],frame,'panel',[.5,0,0],.01);cylinder(thumb,.033,.085,[0,.065,0],steel,[0,0,Math.PI/2],.033,16);
  }

  // Long, unmistakable Beam Magnum with stepped muzzle and five separate E-pacs.
  const weapon=group(root,'Beam Magnum',[-1.265,3.415,.53],'magnum');weapon.rotation.z=-.09;assembly(weapon,[-.85,-.025,.22]);
  loft(weapon,[[-.76,.15,.16],[-.62,.205,.21],[.32,.2,.21],[.5,.14,.16]],[0,0,0],navy);
  plate(weapon,.29,.84,.07,[0,-.12,.235],navyEdge,'taper');
  loft(weapon,[[-2.01,.084,.09],[-1.85,.12,.13],[-.75,.13,.14],[-.61,.11,.12]],[0,0,.015],frame);
  for(const side of [-1,1])plate(weapon,.045,1.12,.075,[side*.13,-1.23,.12],steel,'panel',[],.007);
  cylinder(weapon,.094,.24,[0,-2.08,.015],steel,[0,0,0],.086,32);cylinder(weapon,.061,.25,[0,-2.086,.015],black,[0,0,0],.05,32);
  for(let i=0;i<3;i++)plate(weapon,.2,.035,.2,[0,-1.81-i*.07,.015],navy,'panel',[],.004);
  box(weapon,.11,.37,.15,[.22,.005,-.01],frame,[0,0,-.15]);
  const guard=group(weapon,'Trigger guard',[.145,-.025,.045]);rod(guard,[0,.16,0],[.19,.11,0],.018,steel);rod(guard,[.19,.11,0],[.19,-.2,0],.018,steel);rod(guard,[.19,-.2,0],[0,-.22,0],.018,steel);
  plate(weapon,.2,.48,.27,[0,.67,-.03],steel,'taper');plate(weapon,.23,.1,.3,[0,.94,-.03],navy,'panel');
  plate(weapon,.13,.16,.26,[0,.72,.02],black,'panel',[],.012);plate(weapon,.078,.049,.015,[0,.74,.165],eye,'panel',[],.004);
  for(let i=0;i<5;i++){plate(weapon,.19,.118,.32,[.29,.25-i*.137,-.005],steel,'panel',[],.01);plate(weapon,.041,.087,.345,[.397,.25-i*.137,-.005],navy,'panel',[],.004);plate(weapon,.118,.023,.012,[.29,.25-i*.137,.168],pale,'panel',[],.003);}
  for(const side of [-1,1]){bolt(weapon,[side*.145,.23,.24],.014);bolt(weapon,[side*.135,-.51,.235],.014);}
  decal(weapon,'BM / E-PAC',.24,.058,[0,-.24,.281],[], '#acbfce');seam(weapon,[[-.1,-.51,.266],[.1,-.51,.266]],.003,chrome);

  // Four white leaves conceal the shield's X-frame until they move apart.
  const shield=group(root,'Shield / I-field',[1.705,4.12,.58],'shield');shield.rotation.set(.025,-.1,-.065);assembly(shield,[.81,.1,.16]);
  plate(shield,1.05,2.68,.13,[0,-.02,0],navy,'shield');
  psychoPlate(shield,.13,2.35,.08,[0,.005,.09],'spear');psychoPlate(shield,.88,.125,.08,[0,.2,.1]);
  for(const sx of [-1,1])for(const sy of [-1,1]){
    const leaf=group(shield,'Shield moving leaf '+sx+'/'+sy,[sx*.246,sy*.615,.16]);
    const p=sy>0?[[-.5,-.5],[.5,-.5],[.5,.3],[.23,.5],[-.5,.5]]:[[-.5,.5],[.5,.5],[.38,-.25],[-.15,-.5],[-.5,-.29]];
    plate(leaf,.49,1.18,.15,[0,0,0],ceramic,p.map(([x,y])=>[x*sx,y]),[],.023);plate(leaf,.32,.84,.022,[0,.025,.097],white,'taper');
    seam(leaf,[[sx*.11,.36,.117],[sx*.11,-.27,.117],[0,-.39,.117]],.003,pale);decal(leaf,sy>0?'RX-0':'CAUTION',.21,.05,[0,sy*.32,.12]);
    move(leaf,[sx*.12,sy*.17,.035],[0,sx*.035,-sx*sy*.016],[.44,.9]);
    psychoPlate(shield,.1,.88,.055,[sx*.24,sy*.56,.1],'spear',[0,0,-sx*sy*.23]);
  }
  const field=group(shield,'I-field centre',[0,.2,.255]);plate(field,.29,.31,.12,[0,0,0],ceramic,'panel');cylinder(field,.085,.055,[0,0,.089],steel,[Math.PI/2,0,0],.085,32);cylinder(field,.046,.06,[0,0,.097],navy,[Math.PI/2,0,0],.046,32);move(field,[0,0,.055],[0,0,0],[.5,.88]);
  decal(shield,'E.F.S.F. / UNICORN',.45,.07,[0,-1.07,.103]);

  // Tall lower legs with a pinched ankle, flared calf and sloping armoured boots.
  for(const side of [-1,1]){
    const leg=group(root,'Leg '+side,[side*.495,0,0],'frame');leg.rotation.z=-side*.016;assembly(leg,[side*.31,-.025,0]);
    joint(leg,[0,3.54,0],.205,.38);cylinder(leg,.13,1.1,[0,3.03,-.025],frame,[0,0,0]);
    loft(leg,[[2.61,.18,.2],[2.74,.22,.24],[3.35,.25,.25],[3.55,.19,.19]],[0,0,0],frame);
    psychoPlate(leg,.35,.77,.13,[0,3.1,.205],'taper');
    for(const sx of [-1,1]){
      const thigh=group(leg,'Thigh sliding armour '+sx,[sx*.12,3.08,.28]);
      loft(thigh,[[-.48,.075,.045],[-.33,.115,.08],[.3,.125,.095],[.47,.09,.06]],[0,0,0],ceramic);
      plate(thigh,.16,.59,.02,[0,.06,.105],white,'taper');move(thigh,[sx*.06,.04,.035],[0,sx*.04,0],[.4,.84]);
      if(sx===side)decal(thigh,'RX-0',.13,.043,[0,.25,.121]);
    }
    loft(leg,[[2.69,.14,.055],[2.85,.21,.08],[3.4,.21,.08],[3.51,.14,.04]],[0,0,-.27],white);
    joint(leg,[0,2.49,.005],.215,.44);psychoPlate(leg,.39,.32,.13,[0,2.49,.245],'spear');
    const knee=group(leg,'Rising knee cap',[0,2.49,.359]);plate(knee,.48,.48,.18,[0,0,0],ceramic,'spear');plate(knee,.23,.16,.035,[0,.08,.115],white,'panel');for(const sx of [-1,1])bolt(knee,[sx*.15,.01,.11],.013);move(knee,[0,.14,.125],[-.07,0,0],[.44,.84]);
    loft(leg,[[.61,.145,.16],[.86,.19,.21],[1.34,.27,.27],[1.89,.29,.28],[2.2,.21,.19],[2.25,.15,.14]],[0,0,-.035],frame);
    psychoPlate(leg,.32,1.44,.13,[0,1.48,.24],'shin');
    for(const sx of [-1,1]){
      const shin=group(leg,'Tapering shin armour '+sx,[sx*.115,1.47,.326]);
      loft(shin,[[-.82,.055,.035],[-.68,.082,.055],[-.2,.113,.095],[.4,.14,.115],[.69,.115,.08],[.8,.055,.035]],[0,0,0],ceramic);
      plate(shin,.135,.87,.02,[sx*.012,.12,.13],white,'spear');
      seam(shin,[[-sx*.04,.56,.13],[-sx*.04,.31,.13],[sx*.03,.21,.13],[sx*.03,-.29,.103]],.003,pale);
      decal(shin,side<0?'UNICORN':'E.F.S.F.',.165,.043,[0,-.43,.102]);move(shin,[sx*.066,.018,.065],[0,sx*.04,0],[.46,.88]);
    }
    const calf=group(leg,'Sculpted calf shell',[0,1.45,-.265]);
    loft(calf,[[-.71,.13,.085],[-.54,.2,.14],[-.12,.29,.205],[.41,.285,.19],[.65,.19,.11],[.72,.12,.06]],[0,0,0],ceramic);
    vents(calf,.28,.28,[0,.22,-.219],5,black,[0,Math.PI,0]);move(calf,[0,.025,-.13],[.065,0,0],[.46,.87]);
    for(const sx of [-1,1]){
      const sideCalf=loft(leg,[[.78,.045,.1],[1.0,.085,.18],[1.7,.11,.23],[2.0,.07,.17],[2.1,.035,.1]],[sx*.265,0,-.02],pale);move(sideCalf,[sx*.026,0,0],[0,0,0],[.52,.9]);
      rod(leg,[sx*.16,.59,-.18],[sx*.16,1.02,-.23],.029,chrome);rod(leg,[sx*.16,.88,-.215],[sx*.16,1.4,-.25],.048,frame);
    }
    joint(leg,[0,.56,.03],.145,.46);
    const cuff=group(leg,'Floating ankle guard',[0,.6,.12]);
    loft(cuff,[[-.16,.23,.2],[-.1,.29,.29],[.11,.25,.26],[.17,.2,.2]],[0,0,0],ceramic);plate(cuff,.39,.14,.026,[0,.015,.302],white,'taper');move(cuff,[0,.055,.03],[0,0,0],[.53,.9]);
    const boot=group(leg,'Sculpted boot',[0,.2,.3]);
    // Lengthwise sections: narrow heel, raised instep, wide flat toe.
    loft(boot,[[-.7,.22,.1,0,-.015],[-.58,.27,.14],[-.12,.3,.16],[.37,.335,.13],[.76,.315,.09,0,-.04],[.84,.23,.065,0,-.045]],[0,0,0],navy,'z');
    loft(boot,[[-.51,.2,.055,0,.21],[-.31,.245,.075,0,.25],[.01,.265,.08,0,.24],[.28,.29,.075,0,.18],[.66,.285,.04,0,.095],[.75,.21,.02,0,.08]],[0,0,0],ceramic,'z');
    loft(boot,[[.27,.265,.04,0,.175],[.39,.286,.04,0,.15],[.66,.275,.03,0,.105],[.71,.21,.015,0,.09]],[0,0,0],white,'z');
    seam(boot,[[-.23,.12,.74],[.23,.12,.74]],.0045,steel);
    for(let i=0;i<3;i++)plate(boot,.45,.024,.018,[0,-.012-i*.04,.808],frame,'panel',[],.002);
    plate(boot,.4,.14,.1,[0,.005,-.67],steel,'panel');for(const sx of [-1,1])bolt(boot,[sx*.21,.09,.766],.013);
    move(boot,[0,0,.075],[0,0,0],[.51,.87]);
    warning(cuff,[side*.18,.005,.296]);
  }

  // Twin verniers and independent rear armour give the back the same fidelity.
  const pack=group(root,'Backpack / beam sabers',[0,5.71,-.665],'backpack');assembly(pack,[0,.11,-.67]);
  loft(pack,[[-.65,.39,.19],[-.46,.54,.28],[.43,.52,.28],[.61,.39,.19]],[0,0,0],navy);
  plate(pack,.3,.84,.105,[0,-.025,-.305],navyEdge,'taper');
  for(const side of [-1,1]){
    const pod=group(pack,'Vernier armour '+side,[side*.49,-.04,-.065]);
    loft(pod,[[-.54,.115,.17],[-.35,.19,.25],[.35,.18,.23],[.52,.105,.13]],[0,0,0],ceramic);plate(pod,.19,.65,.03,[0,.025,-.276],pale,'taper',[0,Math.PI,0]);
    const nozzle=group(pod,'Concentric vernier bell',[0,-.57,-.1]);
    cylinder(nozzle,.17,.28,[0,0,0],steel,[.24,0,0],.105,40);cylinder(nozzle,.137,.287,[0,-.01,.002],black,[.24,0,0],.079,40);cylinder(nozzle,.075,.29,[0,-.016,.003],thruster,[.24,0,0],.052,32);
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;rod(nozzle,[Math.cos(a)*.13,-.14,Math.sin(a)*.13],[Math.cos(a)*.09,.1,Math.sin(a)*.09],.008,chrome);}
    move(pod,[side*.1,.02,-.075],[0,side*.06,0],[.42,.82]);
    const saber=group(pack,'Beam saber hilt '+side,[side*.45,.99,-.09]);cylinder(saber,.051,.85,[0,0,0],white,[0,0,0]);
    for(let i=0;i<5;i++)cylinder(saber,.061,.018,[0,-.21+i*.1,0],steel,[0,0,0],.061,24);cylinder(saber,.072,.085,[0,.442,0],frame,[0,0,0]);cylinder(saber,.037,.09,[0,.453,0],black,[0,0,0]);move(saber,[side*.07,.11,0],[0,0,-side*.18],[.5,.9]);
    vents(pack,.24,.39,[side*.25,.045,-.301],6,black,[0,Math.PI,0]);rod(pack,[side*.22,-.28,-.28],[side*.3,-.7,-.3],.032,chrome);decal(pack,'RX-0',.21,.055,[side*.27,.4,-.303],[0,Math.PI,0], '#c3d1dd');
  }

  const anchors={head:new THREE.Vector3(0,7.2,.48),frame:new THREE.Vector3(.15,5.73,.66),magnum:new THREE.Vector3(-1.31,2.8,.83),shield:new THREE.Vector3(1.71,4.3,.94),backpack:new THREE.Vector3(0,6,-1.02)};
  const baseDark=new THREE.Color(0x3b0a16),litRed=new THREE.Color(0x980012);let currentMode=0,currentExplosion=0;
  function apply(){
    for(const a of assemblies)a.o.position.copy(a.base).addScaledVector(a.delta,currentExplosion);
    for(const m of moves){const t=smooth(currentMode,...m.phase);m.o.position.copy(m.base).addScaledVector(m.delta,t);m.o.rotation.set(m.rot.x+m.turn.x*t,m.rot.y+m.turn.y*t,m.rot.z+m.turn.z*t);const e=assemblies.find(a=>a.o===m.o);if(e)m.o.position.addScaledVector(e.delta,currentExplosion);}
    const glow=smooth(currentMode,.21,.9);psycho.color.copy(baseDark).lerp(litRed,glow);psycho.emissiveIntensity=glow*1.3;psychoEdge.emissiveIntensity=glow*1.05;thruster.emissiveIntensity=.16+glow*.65;
    root.userData.mode=currentMode;root.userData.exploded=currentExplosion;
  }
  function setMode(t){currentMode=clamp(t);apply();}function setExploded(t){currentExplosion=clamp(t);apply();}
  function animate(time){psycho.emissiveIntensity=smooth(currentMode,.21,.9)*1.3*(1+Math.sin(time*.0018)*.04);}
  setMode(0);setExploded(0);let triangles=0,meshes=0;root.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;}});
  return {root,anchors,setMode,setExploded,animate,materials,textures,stats:{meshes,triangles},dispose(){root.traverse(o=>o.geometry?.dispose());for(const m of materials)m.dispose();for(const t of textures)t.dispose();}};
}
