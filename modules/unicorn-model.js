import * as THREE from '../assets/vendor/three.module.js';

/** Original, procedural RX-0 illustration. Every solid, marking and surface is
 * authored here from elementary geometry; no external model or image is used. */
export function createUnicornModel({equipment=true}={}) {
  const root=new THREE.Group();root.name='RX-0 / original articulated armour';
  const materials=new Set(),textures=new Set(),moves=[],assemblies=[];
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const smooth=(v,a,b)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
  const V=p=>new THREE.Vector3(...p);
  const mat=(color,roughness=.32,metalness=.25,extra={})=>{const m=new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});materials.add(m);return m;};
  const ceramic=mat(0xe4e6e5,.32,.18),white=mat(0xf8f8f2,.27,.16),pale=mat(0xc3c8c9,.36,.28);
  const navy=mat(0x142638,.29,.5),navyEdge=mat(0x2b4157,.32,.48),frame=mat(0x2c3640,.37,.75);
  const black=mat(0x080e14,.4,.6),steel=mat(0x8496a4,.28,.83),chrome=mat(0xc8dae4,.19,.92);
  const gold=mat(0xf5c348,.24,.74),goldEdge=mat(0x9f6d20,.3,.78),chin=mat(0xd51b36,.27,.35);
  const psycho=mat(0x240006,.48,.06,{emissive:0xff0020,emissiveIntensity:0,envMapIntensity:.08});
  const psychoEdge=mat(0x58000c,.46,.08,{emissive:0xef0029,emissiveIntensity:0,envMapIntensity:.1});
  const eye=mat(0x8effc5,.17,.3,{emissive:0x2cffae,emissiveIntensity:2.2});
  const sensor=mat(0x169547,.22,.28,{emissive:0x23e56d,emissiveIntensity:.45});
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
  // Solid ceramic infill closes each psycho-frame aperture in Unicorn mode.
  // It slides inward behind the red insert before the adjacent leaves separate.
  // The same geometry physically returns during the reverse transformation.
  function shutter(parent,w,h,pos,outline='panel',delta=[0,.06,-.26],phase=[.07,.43]){
    const o=plate(parent,w,h,.045,pos,ceramic,outline,[],.006);
    o.name='Retracting sealed armour insert';move(o,delta,[-.055,0,0],phase);return o;
  }
  function hatch(parent,w,h,pos,m=ceramic){plate(parent,w,h,.026,pos,navyEdge,'panel',[],.004);plate(parent,w-.015,h-.015,.027,[pos[0],pos[1],pos[2]+.006],m,'panel',[],.004);for(const side of [-1,1])bolt(parent,[pos[0]+side*w*.31,pos[1]+h*.24,pos[2]+.026],.009);}
  function warning(parent,pos,side=1){plate(parent,.07,.07,.007,pos,gold,'panel',[],.001);seam(parent,[[pos[0]-.018,pos[1]-.02,pos[2]+.009],[pos[0]+.018,pos[1]+.02,pos[2]+.009]],.003,black);}

  // RX-0's white pectoral armour frames two ruby trapezoids. The centre
  // is a long, tapered white cockpit plate, never a generic navy Gundam chest.
  const body=group(root,'Cockpit / psycho-frame',[0,5.62,0],'frame');assembly(body,[0,.13,0]);
  loft(body,[[-.65,.38,.24],[-.45,.55,.29],[.22,.79,.32],[.52,.64,.27],[.64,.43,.22]],[0,0,-.07],frame);
  for(const side of [-1,1]){
    const mirror=points=>points.map(([x,y])=>[x*side,y]);
    psychoPlate(body,.66,.39,.13,[side*.43,.15,.4],mirror([[-.5,-.45],[.42,-.29],[.5,.5],[-.4,.3]]));
    shutter(body,.7,.43,[side*.43,.15,.494],mirror([[-.5,-.45],[.42,-.29],[.5,.5],[-.4,.3]]),[0,.14,-.3]);
    // Each white upper leaf slides upward, revealing the tilted red window.
    const breast=group(body,'White pectoral armour '+side,[side*.405,.26,.43]);
    plate(breast,.78,.48,.18,[0,.06,0],ceramic,mirror([[-.45,-.43],[.5,-.15],[.46,.35],[-.3,.5],[-.5,.17]]),[0,-side*.12,0],.02);
    plate(breast,.64,.14,.065,[side*.025,.245,.035],white,mirror([[-.5,-.5],[.5,-.5],[.36,.5],[-.4,.35]]),[0,-side*.07,0],.012);
    seam(breast,[[side*-.19,.15,.115],[side*.13,.17,.115],[side*.27,.09,.115]],.003,pale);
    decal(breast,side<0?'RX-0':'NT-D',.18,.038,[side*.2,.115,.125]);
    move(breast,[side*.075,.18,.03],[0,-side*.035,-side*.025],[.27,.7]);
    const lower=group(body,'White lower chest blade '+side,[side*.43,-.135,.465]);
    plate(lower,.72,.31,.13,[0,0,0],ceramic,mirror([[-.4,-.5],[.35,-.13],[.5,.5],[-.44,.08]]),[0,-side*.08,0],.019);
    plate(lower,.4,.065,.035,[side*.04,-.09,.075],white,'taper',[0,0,side*.12]);
    move(lower,[side*.035,-.095,.065],[.08,0,side*.035],[.29,.76]);
    const collar=group(body,'Split white collar '+side,[side*.33,.59,-.005]);
    loft(collar,[[-.075,.27,.25],[.025,.32,.27],[.11,.24,.23],[.15,.14,.16]],[0,0,0],white,'y',[0,0,-side*.08]);
    plate(collar,.27,.075,.04,[side*.06,.08,.265],pale,'taper');move(collar,[side*.05,.065,0],[0,0,-side*.035],[.32,.73]);
    const flank=group(body,'Angular white rib armour '+side,[side*.69,-.29,.035]);
    loft(flank,[[-.27,.09,.16],[-.13,.18,.25],[.2,.17,.26],[.33,.095,.2]],[0,0,0],ceramic,'y',[0,0,side*.16]);
    plate(flank,.17,.35,.035,[0,-.005,.26],white,'spear');bolt(flank,[0,.13,.28]);move(flank,[side*.1,.015,.035],[0,-side*.04,side*.045],[.32,.76]);
    psychoPlate(body,.12,.47,.1,[side*.57,-.27,.22],'spear');
    rod(body,[side*.35,-.6,-.05],[side*.28,-1.07,.015],.027,chrome);rod(body,[side*.35,-.6,-.05],[side*.31,-.84,-.025],.05,frame);
  }
  const sternum=group(body,'Long tapered cockpit hatch',[0,-.02,.58]);
  plate(sternum,.49,.98,.19,[0,0,0],ceramic,[[-.29,-.5],[.29,-.5],[.49,.3],[.42,.5],[-.42,.5],[-.49,.3]],[-.04,0,0],.024);
  plate(sternum,.31,.27,.045,[0,.325,.119],white,'taper');
  seam(sternum,[[-.14,-.35,.123],[.14,-.35,.123]],.003,pale);
  move(sternum,[0,-.075,.07],[.045,0,0],[.34,.75]);
  cylinder(body,.145,.27,[0,.79,-.04],black,[0,0,0]);cylinder(body,.095,.3,[0,.81,-.04],chrome,[0,0,0]);
  for(let i=0;i<3;i++){
    plate(body,.64-i*.045,.13,.43,[0,-.74-i*.135,.015],i===1?ceramic:frame,'taper');
    plate(body,.26,.045,.035,[0,-.74-i*.135,.24],pale,'panel',[],.004);
  }

  // A continuous white armoured abdomen bridges chest and belt. Only the
  // narrow joint at the actual waist stays dark; no floating hourglass gap.
  const abdomen=group(body,'Tapered white abdominal armour',[0,-.78,.39]);
  plate(abdomen,.6,.7,.19,[0,0,0],ceramic,[[-.29,-.5],[.29,-.5],[.5,.28],[.39,.5],[-.39,.5],[-.5,.28]],[],.022);
  plate(abdomen,.35,.21,.038,[0,.18,.121],white,'taper');
  seam(abdomen,[[-.12,-.2,.119],[.12,-.2,.119]],.003,pale);
  move(abdomen,[0,-.035,.035],[.025,0,0],[.37,.8]);
  for(const side of [-1,1]){
    const waistGuard=plate(body,.29,.56,.19,[side*.4,-.78,.2],ceramic,'spear',[0,-side*.15,-side*.14],.018);
    move(waistGuard,[side*.025,.025,.02],[0,0,-side*.035],[.38,.78]);
  }

  const pelvis=group(root,'Pelvis / articulated skirt',[0,4.12,0],'frame');assembly(pelvis,[0,0,0]);
  loft(pelvis,[[-.26,.47,.27],[-.1,.64,.35],[.17,.63,.34],[.25,.5,.26]],[0,0,0],navy);
  plate(pelvis,.34,.54,.3,[0,-.15,.365],ceramic,'spear');psychoPlate(pelvis,.2,.32,.08,[0,.015,.49],'taper');shutter(pelvis,.21,.33,[0,.015,.553],'taper',[0,-.045,-.23]);
  const belt=plate(pelvis,.105,.22,.05,[0,-.13,.54],ceramic,'spear');move(belt,[0,-.055,.04],[0,0,0],[.45,.85]);
  for(const side of [-1,1]){
    psychoPlate(pelvis,.12,.28,.07,[side*.1,-.15,.455],'spear');
    const front=group(pelvis,'Front skirt '+side,[side*.4,-.32,.4]);front.rotation.set(.1,side*.045,-side*.08);
    psychoPlate(front,.53,.62,.1,[0,-.1,.045],'taper');
    shutter(front,.55,.65,[0,-.1,.132],'taper',[0,.065,-.21]);
    const upperSkirt=plate(front,.54,.41,.13,[0,.095,.11],ceramic,[[-.48,-.22],[.4,-.5],[.5,.29],[.27,.5],[-.45,.43]],[],.018);
    const lowerSkirt=plate(front,.56,.37,.13,[0,-.31,.13],ceramic,[[-.4,-.5],[.34,-.42],[.5,.46],[-.4,.17]],[],.018);
    seam(front,[[-.17,.17,.184],[.12,.17,.184],[.19,.09,.184]],.003,pale);
    move(upperSkirt,[side*.018,.045,.015],[0,0,0],[.4,.82]);move(lowerSkirt,[side*.02,-.09,.035],[.04,0,0],[.42,.84]);
    decal(front,side<0?'RX-0 / 01':'CAUTION',.22,.048,[0,-.3,.21]);bolt(front,[-side*.16,.075,.19],.012);
    move(front,[side*.055,.005,.09],[.1,0,-side*.055],[.4,.84]);
    const skirt=group(pelvis,'Side skirt '+side,[side*.77,-.3,-.055]);
    loft(skirt,[[-.48,.1,.26],[-.34,.16,.36],[.21,.13,.33],[.31,.08,.24]],[0,0,0],ceramic,'y',[0,0,-side*.12]);
    plate(skirt,.13,.4,.02,[side*.045,-.07,.355],white,'spear');move(skirt,[side*.13,.035,0],[0,0,-side*.13],[.4,.8]);
    const rear=plate(pelvis,.52,.77,.13,[side*.35,-.4,-.405],ceramic,'taper',[.13,0,side*.03]);move(rear,[side*.05,0,-.085],[.08,0,0],[.42,.84]);
  }

  // Angular helmet shell, close ear pods, compact mask, recessed twin eyes.
  const head=group(root,'Helmet / concealed Gundam face',[0,6.83,.035],'head');assembly(head,[0,.47,.03]);
  loft(head,[[-.35,.22,.19,0,-.015],[-.22,.3,.27,0,-.035],[.12,.32,.28,0,-.05],[.31,.25,.235,0,-.06],[.4,.145,.15,0,-.04]],[0,0,0],ceramic);
  plate(head,.38,.34,.075,[0,.245,.225],white,'spear',[-.15,0,0]);
  plate(head,.15,.39,.12,[0,.23,.275],white,'taper');
  const crown=group(head,'Forehead sensor',[0,.305,.31]);plate(crown,.22,.18,.095,[0,0,0],ceramic,'spear');plate(crown,.1,.092,.025,[0,.035,.061],sensor,'panel',[],.004);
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
  plate(face,.3,.31,.09,[0,-.025,.015],white,'face');plate(face,.292,.086,.05,[0,.12,.04],navy,'taper');
  for(const side of [-1,1]){
    plate(face,.111,.039,.023,[side*.075,.123,.075],eye,[[-.5,-.3],[.45,-.5],[.5,.24],[-.5,.5]],[0,0,side*.13],.002);
    plate(face,.046,.15,.035,[side*.126,-.036,.069],pale,'spear',[0,0,-side*.2]);
    seam(face,[[side*.035,.005,.074],[side*.079,-.041,.074],[side*.089,-.092,.074]],.0025,navy);
  }
  plate(face,.055,.071,.035,[0,.036,.083],white,'spear');plate(face,.083,.12,.075,[0,-.181,.04],chin,'taper');
  for(let n=0;n<2;n++)plate(face,.088,.011,.013,[0,-.031-n*.034,.071],navy,'panel',[],.001);
  const mask=group(head,'Rotating Unicorn mask',[0,.095,.414]);
  plate(mask,.3,.39,.07,[0,-.175,.01],ceramic,'face');plate(mask,.081,.3,.025,[0,-.153,.058],white,'spear');seam(mask,[[0,-.025,.078],[0,-.29,.078]],.0025,pale);move(mask,[0,.12,-.18],[Math.PI*.96,0,0],[.1,.39]);
  for(const side of [-1,1]){
    const horn=group(head,'Opening V-fin '+side,[side*.021,.386,.301]);
    plate(horn,.112,1.14,.05,[side*.009,.545,0],gold,'fin',[],.005);
    plate(horn,.109,1.125,.009,[side*.009,.543,.034],white,'fin',[],.002);
    plate(horn,.018,.86,.008,[side*.018,.43,-.031],goldEdge,'fin',[],.001);
    seam(horn,[[side*.018,.09,.042],[side*.018,.82,.042]],.002,pale);
    move(horn,[side*.016,.005,.02],[0,side*Math.PI,side*.96],[.18,.53]);
  }
  move(head,[0,.13,0],[0,0,0],[.18,.55]);

  // Layered, sloping shoulder pauldrons and hands with individually modelled joints.
  for(const side of [-1,1]){
    const arm=group(root,'Articulated arm '+side,[side*1.145,5.89,-.015],side<0?'magnum':'shield');arm.rotation.z=side*.055;assembly(arm,[side*.68,.13,0]);
    joint(arm,[0,0,0],.235,.4);
    const core=group(arm,'Shoulder subframe',[side*.13,.07,0]);loft(core,[[-.27,.31,.27],[-.14,.4,.33],[.15,.32,.28]],[0,0,0],frame);psychoPlate(core,.71,.38,.13,[0,.035,.36],'wing');shutter(core,.74,.41,[0,.035,.439],'wing',[0,.125,-.29]);
    const shoulder=group(arm,'Faceted shoulder crown '+side,[side*.18,.24,.19]);
    const shoulderShape=[[-.45,-.18],[.35,-.47],[.5,.2],[.27,.5],[-.39,.36]].map(([x,y])=>[x*side,y]);
    plate(shoulder,.97,.49,.61,[0,0,0],ceramic,shoulderShape,[0,0,-side*.07],.018);
    plate(shoulder,.84,.09,.53,[-side*.035,.18,.01],white,'wing',[0,0,-side*.09],.012);
    seam(shoulder,[[side*-.29,.075,.325],[side*.06,.045,.325],[side*.3,-.065,.325]],.003,pale);
    decal(shoulder,side<0?'E.F.S.F.':'RX-0',.3,.063,[side*.03,.065,.328]);
    bolt(shoulder,[-side*.3,-.065,.33],.014);move(shoulder,[side*.12,.18,.02],[0,-side*.045,-side*.06],[.3,.73]);
    const louvre=group(arm,'Shoulder lower angular blade',[side*.23,-.18,.395]);
    plate(louvre,.8,.34,.18,[0,0,0],white,[[-.48,.4],[.42,.23],[.32,-.5],[-.35,-.17]].map(([x,y])=>[x*side,y]),[0,0,-side*.07],.017);
    plate(louvre,.34,.065,.025,[side*.045,-.05,.112],pale,'taper',[0,0,-side*.12]);
    move(louvre,[side*.09,-.095,.025],[0,0,-side*.09],[.4,.79]);
    const shoulderEdge=group(arm,'Shoulder outer blade',[side*.54,-.06,.015]);
    loft(shoulderEdge,[[-.35,.07,.24],[-.21,.095,.32],[.16,.07,.3],[.25,.04,.2]],[0,0,0],ceramic,'y',[0,0,-side*.14]);
    move(shoulderEdge,[side*.07,-.025,.015],[0,0,-side*.07],[.4,.8]);
    const upper=group(arm,'Biceps armour',[side*.055,-.67,-.015]);cylinder(upper,.13,.73,[0,0,0],frame,[0,0,0]);
    for(const sx of [-1,1])rod(upper,[sx*.115,.23,-.08],[sx*.115,-.27,.01],.025,chrome);
    psychoPlate(upper,.32,.56,.16,[0,0,.08],'taper');
    const bicep=loft(upper,[[-.35,.14,.09],[-.24,.195,.14],[.19,.205,.15],[.32,.15,.1]],[0,.005,.16],ceramic);move(bicep,[0,.035,.075],[0,0,0],[.39,.81]);
    plate(upper,.2,.46,.07,[0,.015,-.18],white,'taper');
    joint(arm,[side*.07,-1.11,.015],.192,.37);plate(arm,.31,.24,.13,[side*.07,-1.115,.211],navy,'spear');
    const fore=group(arm,'Forearm moving armour '+side,[side*.09,-1.68,.08]);fore.scale.x=1.18;
    loft(fore,[[-.47,.14,.15],[-.35,.19,.2],[.18,.235,.24],[.43,.2,.19]],[0,0,0],frame);
    psychoPlate(fore,.5,.78,.15,[0,.015,.22],'taper');
    shutter(fore,.53,.8,[0,.015,.34],'taper',[0,.07,-.25]);
    const upperFore=group(fore,'Upper diagonal forearm armour',[0,.255,.322]);
    plate(upperFore,.57,.43,.15,[0,0,0],ceramic,[[-.44,-.45],[.49,-.12],[.46,.38],[.25,.5],[-.41,.42]],[],.02);
    plate(upperFore,.31,.15,.03,[0,.095,.099],white,'taper');
    move(upperFore,[0,.075,.04],[0,side*.035,0],[.4,.83]);
    const middleFore=group(fore,'Middle diagonal forearm armour',[0,-.105,.337]);
    plate(middleFore,.55,.32,.14,[0,0,0],ceramic,[[-.45,-.16],[.4,-.5],[.5,.3],[-.43,.5]],[],.02);
    seam(middleFore,[[-.15,.04,.089],[.1,-.035,.089]],.003,pale);move(middleFore,[0,-.015,.045],[0,0,0],[.42,.85]);
    const wristFore=group(fore,'Lower diagonal forearm armour',[0,-.37,.322]);
    plate(wristFore,.45,.22,.13,[0,0,0],ceramic,[[-.36,-.5],[.32,-.5],[.49,.4],[-.44,.06]],[],.018);
    move(wristFore,[0,-.085,.035],[0,-side*.04,0],[.43,.86]);decal(upperFore,'01',.1,.04,[side*.145,.08,.105]);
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
  const weapon=group(root,'Beam Magnum',[-1.265,3.415,.53],'magnum');weapon.visible=equipment;weapon.rotation.z=-.09;assembly(weapon,[-.85,-.025,.22]);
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
  const shield=group(root,'Shield / I-field',[1.705,4.12,.58],'shield');shield.visible=equipment;shield.rotation.set(.025,-.1,-.065);assembly(shield,[.81,.1,.16]);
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

  // Splayed legs: slim hips, strong thighs, black round knees, broad faceted
  // calves and long navy toes. The red diagonal cuts emerge as armour separates.
  for(const side of [-1,1]){
    const leg=group(root,'Leg '+side,[side*.98,.015,0],'frame');leg.rotation.z=side*.105;assembly(leg,[side*.28,-.025,0]);
    joint(leg,[0,3.54,0],.235,.46);cylinder(leg,.15,1.1,[0,3.03,-.025],frame,[0,0,0]);
    loft(leg,[[2.62,.22,.23],[2.8,.29,.28],[3.35,.3,.28],[3.58,.23,.22]],[0,0,0],frame);
    psychoPlate(leg,.54,.85,.14,[0,3.1,.25],'taper');
    shutter(leg,.56,.88,[0,3.1,.344],'taper',[0,.09,-.25]);
    const thighUpper=group(leg,'Upper diagonal thigh armour',[0,3.25,.315]);
    plate(thighUpper,.62,.61,.16,[0,0,0],ceramic,[[-.46,-.16],[.4,-.5],[.5,.34],[.3,.5],[-.4,.48]],[],.024);
    plate(thighUpper,.41,.31,.032,[0,.1,.102],white,'taper');
    move(thighUpper,[0,.07,.035],[0,side*.025,0],[.4,.82]);
    const thighLower=group(leg,'Lower diagonal thigh armour',[0,2.81,.335]);
    plate(thighLower,.62,.55,.16,[0,0,0],ceramic,[[-.3,-.5],[.3,-.5],[.47,.15],[-.45,.5],[-.5,.08]],[],.023);
    seam(thighLower,[[-.17,-.12,.101],[.12,-.12,.101],[.17,-.04,.101]],.003,pale);
    move(thighLower,[0,-.07,.035],[0,-side*.025,0],[.42,.84]);
    for(const sx of [-1,1])loft(leg,[[2.71,.06,.13],[2.9,.11,.21],[3.4,.11,.22],[3.52,.065,.13]],[sx*.29,0,-.045],white);
    loft(leg,[[2.7,.19,.055],[2.88,.27,.09],[3.4,.27,.09],[3.52,.19,.04]],[0,0,-.3],white);
    // Forward circular hinge remains visible below the lifted white knee cap.
    joint(leg,[0,2.45,.005],.24,.5);
    cylinder(leg,.184,.09,[0,2.46,.305],black,[Math.PI/2,0,0],.184,40);
    cylinder(leg,.116,.095,[0,2.46,.312],frame,[Math.PI/2,0,0],.116,40);
    const knee=group(leg,'Rising knee cap',[0,2.5,.415]);
    plate(knee,.49,.4,.16,[0,0,0],ceramic,'spear');plate(knee,.28,.14,.035,[0,.06,.105],white,'panel');
    for(const sx of [-1,1])bolt(knee,[sx*.15,.01,.11],.012);
    move(knee,[0,.22,.11],[-.12,0,0],[.43,.84]);
    loft(leg,[[.62,.18,.2],[.88,.27,.26],[1.4,.34,.32],[1.92,.35,.32],[2.2,.25,.23],[2.28,.18,.16]],[0,0,-.035],frame);
    psychoPlate(leg,.59,.65,.16,[0,1.92,.28],'shin');
    shutter(leg,.61,.68,[0,1.92,.42],'shin',[0,.12,-.27]);
    const shinTop=group(leg,'Opening upper shin armour',[0,2.08,.39]);
    plate(shinTop,.62,.51,.17,[0,0,0],ceramic,[[-.45,-.5],[.38,-.25],[.5,.33],[.24,.5],[-.35,.5]],[],.022);
    plate(shinTop,.24,.16,.03,[0,.08,.109],pale,'panel');
    move(shinTop,[0,.12,.09],[-.09,0,0],[.44,.85]);
    const shin=group(leg,'Sculpted central shin armour',[0,1.35,.38]);
    loft(shin,[[-.66,.17,.045],[-.51,.23,.085],[-.08,.28,.115],[.43,.31,.125],[.63,.24,.08]],[0,0,0],ceramic);
    plate(shin,.36,.81,.028,[0,.02,.144],white,'spear');
    seam(shin,[[-.13,.34,.151],[-.13,.13,.151],[.035,.04,.151],[.035,-.36,.109]],.003,pale);
    decal(shin,side<0?'UNICORN':'E.F.S.F.',.2,.043,[0,-.42,.125]);move(shin,[0,-.065,.055],[.02,0,0],[.46,.88]);
    for(const sx of [-1,1]){
      const calfLeaf=group(leg,'Flared calf armour '+sx,[sx*.29,1.47,-.065]);
      loft(calfLeaf,[[-.74,.07,.14],[-.5,.13,.24],[.1,.165,.3],[.55,.135,.25],[.72,.07,.14]],[0,0,0],ceramic);
      plate(calfLeaf,.18,.62,.035,[sx*.025,.12,.31],white,'taper');
      seam(calfLeaf,[[0,.44,.31],[0,-.04,.31],[-sx*.055,-.15,.25]],.003,pale);
      move(calfLeaf,[sx*.055,.025,-.05],[0,0,-sx*.025],[.46,.87]);
      rod(leg,[sx*.18,.59,-.2],[sx*.18,1.1,-.27],.03,chrome);rod(leg,[sx*.18,.93,-.25],[sx*.18,1.4,-.29],.052,frame);
    }
    const rearCalf=loft(leg,[[.76,.17,.07],[1.0,.28,.12],[1.62,.37,.15],[2.02,.27,.1],[2.16,.18,.055]],[0,0,-.37],white);
    vents(leg,.3,.3,[0,1.75,-.532],5,black,[0,Math.PI,0]);move(rearCalf,[0,.025,-.11],[.035,0,0],[.46,.87]);
    joint(leg,[0,.56,.03],.16,.52);
    const cuff=group(leg,'Floating ankle guard',[0,.63,.14]);
    loft(cuff,[[-.19,.27,.22],[-.09,.35,.34],[.13,.3,.31],[.23,.22,.22]],[0,0,0],ceramic);
    plate(cuff,.42,.2,.04,[0,.025,.351],white,'taper');plate(cuff,.18,.13,.025,[0,.055,.38],black,'panel');
    move(cuff,[0,.045,.03],[0,0,0],[.53,.9]);
    const boot=group(leg,'Sculpted splayed boot',[0,.21,.32]);boot.rotation.set(0,side*.12,-side*.105);
    loft(boot,[[-.7,.24,.11,0,-.015],[-.58,.29,.15],[-.12,.34,.17],[.37,.37,.14],[.85,.33,.085,0,-.04],[.95,.25,.055,0,-.045]],[0,0,0],navy,'z');
    // The ankle cover ends before the long dark blue toe, as on RX-0.
    loft(boot,[[-.51,.23,.055,0,.21],[-.31,.285,.085,0,.25],[.01,.3,.09,0,.24],[.28,.315,.075,0,.17],[.5,.29,.035,0,.1]],[0,0,0],ceramic,'z');
    seam(boot,[[-.26,.095,.87],[.26,.095,.87]],.004,steel);
    for(let i=0;i<3;i++)plate(boot,.48,.022,.018,[0,-.02-i*.035,.914],frame,'panel',[],.002);
    plate(boot,.44,.14,.1,[0,.005,-.67],steel,'panel');for(const sx of [-1,1])bolt(boot,[sx*.23,.07,.89],.012);
    move(boot,[0,0,.065],[0,0,0],[.51,.87]);warning(cuff,[side*.19,.005,.357]);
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
  const baseDark=new THREE.Color(0x3b0a16),litRed=new THREE.Color(0xb00018);let currentMode=0,currentExplosion=0;
  function apply(){
    for(const a of assemblies)a.o.position.copy(a.base).addScaledVector(a.delta,currentExplosion);
    for(const m of moves){const t=smooth(currentMode,...m.phase);m.o.position.copy(m.base).addScaledVector(m.delta,t);m.o.rotation.set(m.rot.x+m.turn.x*t,m.rot.y+m.turn.y*t,m.rot.z+m.turn.z*t);const e=assemblies.find(a=>a.o===m.o);if(e)m.o.position.addScaledVector(e.delta,currentExplosion);}
    const glow=smooth(currentMode,.21,.9);psycho.color.copy(baseDark).lerp(litRed,glow);psycho.emissiveIntensity=glow*.2;psychoEdge.emissiveIntensity=glow*.18;thruster.emissiveIntensity=.16+glow*.65;
    root.userData.mode=currentMode;root.userData.exploded=currentExplosion;
  }
  function setMode(t){currentMode=clamp(t);apply();}function setExploded(t){currentExplosion=clamp(t);apply();}
  function animate(time){psycho.emissiveIntensity=smooth(currentMode,.21,.9)*.2*(1+Math.sin(time*.0018)*.04);}
  setMode(0);setExploded(0);let triangles=0,meshes=0;root.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;}});
  return {root,anchors,setMode,setExploded,animate,materials,textures,stats:{meshes,triangles},dispose(){root.traverse(o=>o.geometry?.dispose());for(const m of materials)m.dispose();for(const t of textures)t.dispose();}};
}
