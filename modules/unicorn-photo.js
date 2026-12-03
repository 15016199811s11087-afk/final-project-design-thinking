/** A photograph presentation: two image states, gentle tilt and visible-part labels. */
export function mountUnicornPhoto(host,{variant='hero',destroyImage,normalImage,lang='en',onToggle=()=>{},onPart=()=>{},onReady=()=>{},labels={}}={}) {
  const zh=lang==='zh'||lang==='zh-Hant',T=(en,tc)=>zh?tc:en;
  const events=new AbortController();
  let disposed=false,drag=null,tiltX=0,tiltY=0,labelFrame=0;
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  host.dataset.variant=variant;
  host.setAttribute('aria-label',variant==='hero'
    ?T('RX-0 photograph. Drag gently to tilt. Click the picture or press Enter to change form.','RX-0 相片展示；輕輕拖曳調整角度，按圖片或 Enter 切換形態。')
    :T('Unicorn photograph with five selectable visible parts.','附有五個可選部件標記嘅獨角獸相片。'));
  const plane=document.createElement('div');plane.className='gdm-photo-plane';
  function picture(url,className,alt){const image=document.createElement('img');image.className='gdm-photo-image '+className;image.src=url;image.alt=alt;image.draggable=false;image.decoding='async';image.loading='eager';plane.append(image);return image;}
  const destroy=picture(destroyImage,'gdm-photo-destroy',T('The supplied Unicorn Gundam Destroy Mode photograph, including its original copyright credit.','使用者提供嘅獨角獸高達毀滅模式原圖，保留原有版權字樣。'));
  let normal;
  if(variant==='hero'){
    normal=picture(normalImage,'gdm-photo-normal',T('AI-edited Unicorn Mode concept based on the supplied photograph.','根據原圖編輯嘅 AI 獨角獸模式構思圖片。'));
    normal.addEventListener('load',()=>onReady(true),{signal:events.signal});
    normal.addEventListener('error',()=>onReady(false),{signal:events.signal});
    const scan=document.createElement('div');scan.className='gdm-photo-scan';scan.setAttribute('aria-hidden','true');plane.append(scan);
  }
  host.append(plane);
  const markers=new Map();
  // Coordinates refer to visible details in the unchanged 1000 × 1500 photograph.
  const locations={
    head:{point:[51,24],label:[15,16]},
    frame:{point:[51,34],label:[86,34]},
    arm:{point:[29,45],label:[12,46]},
    leg:{point:[62,70],label:[87,70]},
    backpack:{point:[67,23],label:[87,16]}
  };
  let overlay,svg;
  if(variant==='parts'){
    overlay=document.createElement('div');overlay.className='gdm-model-labels';
    const ns='http://www.w3.org/2000/svg';svg=document.createElementNS(ns,'svg');svg.classList.add('gdm-model-leaders');svg.setAttribute('aria-hidden','true');overlay.append(svg);
    for(const [id,label]of Object.entries(labels)){
      const location=locations[id];if(!location)continue;
      const path=document.createElementNS(ns,'path');path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1');svg.append(path);
      const dot=document.createElementNS(ns,'circle');dot.setAttribute('r','3');dot.setAttribute('fill','#ed455d');svg.append(dot);
      const button=document.createElement('button');button.type='button';button.className='gdm-part-marker';button.dataset.part=id;button.textContent=label;button.setAttribute('aria-pressed',String(id==='head'));
      button.addEventListener('click',event=>{event.stopPropagation();setSelectedPart(id);onPart(id);},{signal:events.signal});
      overlay.append(button);markers.set(id,{button,path,dot,location});
    }
    plane.append(overlay);
  }
  function updateLabels(){
    if(!svg||disposed)return;const width=plane.clientWidth,height=plane.clientHeight;svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
    for(const {button,path,dot,location}of markers.values()){
      const [px,py]=location.point,[lx,ly]=location.label;
      const ax=width*px/100,ay=height*py/100,bw=button.offsetWidth,bh=button.offsetHeight;
      const bx=clamp(width*lx/100,bw/2+7,width-bw/2-7),by=clamp(height*ly/100,bh/2+7,height-bh/2-7);
      button.style.left=bx+'px';button.style.top=by+'px';path.setAttribute('d',`M ${ax} ${ay} L ${bx} ${by}`);dot.setAttribute('cx',String(ax));dot.setAttribute('cy',String(ay));
    }
  }
  function resize(){if(disposed)return;const width=Math.min(Math.max(1,host.clientWidth-16),host.clientHeight*.96*2/3);plane.style.width=width+'px';plane.style.height=width*1.5+'px';cancelAnimationFrame(labelFrame);labelFrame=requestAnimationFrame(updateLabels);}
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  function applyTilt(){plane.style.setProperty('--tilt-x',tiltX+'deg');plane.style.setProperty('--tilt-y',tiltY+'deg');}
  if(variant==='hero'){
    host.addEventListener('pointerdown',event=>{
      if(!event.isPrimary||event.button!==0)return;
      drag={x:event.clientX,y:event.clientY,distance:0};host.setPointerCapture(event.pointerId);host.dataset.dragging='false';host.focus({preventScroll:true});
    },{signal:events.signal});
    host.addEventListener('pointermove',event=>{
      if(!drag)return;const dx=event.clientX-drag.x,dy=event.clientY-drag.y;drag.distance+=Math.abs(dx)+Math.abs(dy);
      if(drag.distance>6){tiltX=clamp(tiltX+dx*.085,-14,14);tiltY=clamp(tiltY-dy*.065,-9,9);applyTilt();}
      drag.x=event.clientX;drag.y=event.clientY;host.dataset.dragging=String(drag.distance>6);
    },{signal:events.signal});
    host.addEventListener('pointerup',()=>{const activate=drag&&drag.distance<7;drag=null;host.dataset.dragging='false';if(activate)onToggle();},{signal:events.signal});
    host.addEventListener('pointercancel',()=>{drag=null;host.dataset.dragging='false';},{signal:events.signal});
    host.addEventListener('keydown',event=>{
      if(event.target.tagName==='BUTTON')return;
      if(event.key==='Enter'||event.key===' '){event.preventDefault();onToggle();}
      if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(event.key)){
        event.preventDefault();
        if(event.key==='ArrowLeft')tiltX=clamp(tiltX-3,-14,14);
        if(event.key==='ArrowRight')tiltX=clamp(tiltX+3,-14,14);
        if(event.key==='ArrowUp')tiltY=clamp(tiltY+2,-9,9);
        if(event.key==='ArrowDown')tiltY=clamp(tiltY-2,-9,9);
        if(event.key==='Home')tiltX=tiltY=0;
        applyTilt();
      }
    },{signal:events.signal});
  }
  function setSelectedPart(id){for(const [part,{button,path,dot}]of markers){const selected=id===part;button.setAttribute('aria-pressed',String(selected));path.style.opacity=selected?'1':'.5';dot.style.opacity=selected?'1':'.65';}host.dataset.selectedPart=id;}
  function setMode(value,changing=false){
    const mode=variant==='parts'?1:clamp(Number(value)||0,0,1);
    plane.style.setProperty('--destroy-opacity',String(mode));plane.style.setProperty('--normal-opacity',String(1-mode));plane.style.setProperty('--scan-y',(1-mode)*100+'%');
    destroy.setAttribute('aria-hidden',String(mode<.5));if(normal)normal.setAttribute('aria-hidden',String(mode>=.5));
    host.classList.toggle('is-changing',changing);host.dataset.mode=mode>.98?'destroy':mode<.02?'unicorn':'changing';
  }
  setMode(1);setSelectedPart('head');
  if(normal)onReady(normal.complete&&normal.naturalWidth>0);
  return {setMode,setSelectedPart,resetView(){tiltX=tiltY=0;applyTilt();},ready(){return !normal||(normal.complete&&normal.naturalWidth>0);},dispose(){disposed=true;events.abort();observer.disconnect();cancelAnimationFrame(labelFrame);plane.remove();host.classList.remove('is-changing');}};
}
