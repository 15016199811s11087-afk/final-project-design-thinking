import {mountUnicornStage} from './unicorn-stage.js?v=original-unicorn-20261203';
export {createUnicornModel} from './unicorn-model.js?v=original-unicorn-20261203';

const OFFICIAL = 'https://www.bandaispirits.co.jp/products/search/detail.php?grp_id=5325&prd_id=';
const MECHANICS = 'https://gget.ggame.jp/en/titles/detail.php?t=i3gcv8kx';
const cssURL = new URL('./gundam.css?v=original-unicorn-20261203', import.meta.url).href;
const asset = file => new URL('../assets/' + file, import.meta.url).href;

export async function mountGundam(container, {lang='en', onProgress=()=>{}, completedMissions=[], isComplete=()=>false}={}) {
  const zh = lang === 'zh' || lang === 'zh-Hant';
  const T = (en, tc) => zh ? tc : en;
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = cssURL;
  stylesheet.dataset.gundamStyle = '';
  document.head.append(stylesheet);

  const cards = [
    {file:'poster-unicorn.webp', code:'RX-0', name:'UNICORN GUNDAM', tc:'獨角獸高達', detail:T('The quiet form before the transformation.', '變身前，收斂而鮮明嘅單角輪廓。')},
    {file:'poster-rx78.webp', code:'RX-78-2', name:'GUNDAM', tc:'元祖高達', detail:T('A silhouette that started a model-making legacy.', '從經典輪廓，認識模型製作嘅起點。')},
    {file:'poster-sazabi.webp', code:'MSN-04', name:'SAZABI', tc:'沙薩比', detail:T('Sculpted armour. A different presence.', '鮮紅裝甲，另一種截然不同嘅存在感。')}
  ];
  const products = [
    {id:'rg-unicorn', title:'RG 1/144 Unicorn Gundam', tc:'RG 1/144 獨角獸高達', tag:'REAL GRADE', text:T('A compact model kit with a transformation mechanism.', '以 1/144 比例呈現變身機構嘅模型。'), url:OFFICIAL+'4549660167419000'},
    {id:'mgex-unicorn', title:'MGEX 1/100 Unicorn Gundam Ver.Ka', tc:'MGEX 1/100 獨角獸高達 Ver.Ka', tag:'MASTER GRADE EXTREME', text:T('A kit focused on expressive psycho-frame illumination.', '以精神感應骨架發光表現為主題嘅模型。'), url:OFFICIAL+'4573102602770000'},
    {id:'rg-rx78', title:'RG 1/144 RX-78-2 Gundam Ver.2.0', tc:'RG 1/144 RX-78-2 高達 Ver.2.0', tag:'REAL GRADE', text:T('Explore the engineering behind an enduring design.', '探索經典設計背後嘅內部骨架及關節構造。'), url:OFFICIAL+'4573102671554000'}
  ];
  const partData = {
    head:{name:T('Head & V-fin', '頭部與 V 字天線'), body:T('The single horn opens into a gold V-fin as the face cover reveals the Gundam face.', '單角展開成金色 V 字天線，面罩收起，顯露高達面孔。')},
    frame:{name:T('Psycho-frame', '精神感應骨架'), body:T('The white armour opens to reveal the glowing red psycho-frame beneath.', '白色裝甲展開，顯露內部發出紅光嘅精神感應骨架。')},
    magnum:{name:T('Beam Magnum', '光束麥格農'), body:T('The long barrel and five-round E-pac give the Unicorn its distinctive main weapon.', '修長槍管配合五發 E-pac，組成獨角獸標誌性嘅主要武裝。')},
    shield:{name:T('Shield', '盾牌'), body:T('The shield panels extend with the transformation, revealing the red frame at its centre.', '盾牌裝甲隨變身展開，顯露中央嘅紅色骨架。')},
    backpack:{name:T('Backpack', '背包'), body:T('Rotate to the rear to see the thrusters and the two beam-saber handles.', '轉到機體背面，細看推進器同兩支光束軍刀握柄。')}
  };
  const labels = Object.fromEntries(Object.entries(partData).map(([id, part]) => [id, part.name]));

  container.innerHTML = `<article class="gdm">
    <section class="gdm-hero"><img class="gdm-hero-image" src="${asset('posters/gundam-hero.webp')}" alt="${T('AI concept poster of a Unicorn Gundam model', 'AI 獨角獸高達模型構思海報')}" fetchpriority="high"><div class="gdm-hero-copy"><p class="gdm-eyebrow">BANDAI SPIRITS / GUNPLA</p><h1>GUNDAM<span>${T('Beyond the silhouette.', '由輪廓，探索更多。')}</span></h1><p>${T('Look closer. Turn the model. Discover what changes beneath the armour.', '近距離觀察、旋轉模型，探索裝甲之下嘅變化。')}</p><a class="gdm-link gdm-link-solid" href="#gdm-lab">${T('Explore the RX-0', '探索 RX-0')}</a></div><p class="gdm-hero-credit">${T('AI concept poster · student design exploration', 'AI 構思海報 · 學生設計探索')}</p></section>
    <section class="gdm-portraits gdm-section"><div class="gdm-heading"><p class="gdm-eyebrow">MACHINE PORTRAITS</p><h2>${T('A design. A presence.', '每款設計，獨特存在。')}</h2><p>${T('An original poster series, inspired by collectible model photography.', '以收藏級模型攝影為靈感嘅原創海報系列。')}</p></div><div class="gdm-poster-grid">${cards.map(c => `<figure><img src="${asset('posters/'+c.file)}" loading="lazy" alt="${T('AI concept portrait: '+c.name, 'AI 構思海報：'+c.tc)}"><figcaption><span>${c.code}</span><h3>${zh ? c.tc : c.name}</h3><p>${c.detail}</p></figcaption></figure>`).join('')}</div><p class="gdm-caption">${T('AI concept posters. These are not official product photographs.', 'AI 構思海報，並非官方商品照片。')}</p></section>
    <section class="gdm-lab gdm-section" id="gdm-lab">
      <div class="gdm-heading"><p class="gdm-eyebrow">RX-0 / UNICORN GUNDAM</p><h2>${T('Unicorn. Unleashed.', '獨角獸，覺醒。')}</h2><p>${T('Drag to explore the model. One click reveals its Destroy Mode.', '拖曳細看機體，一按展開毀滅模式。')}</p></div>
      <div class="gdm-model-panel">
        <div class="gdm-original-stage" tabindex="0" role="region" aria-label="${T('Interactive Unicorn Gundam. Drag to rotate; click the model or press Enter to transform.', '互動獨角獸高達；拖曳旋轉，點按機體或按 Enter 變身。')}"></div>
        <div class="gdm-transform-controls"><p class="gdm-mode-name" aria-live="polite">${T('Unicorn Mode', '獨角獸模式')}</p><button class="gdm-transform-button" data-gdm="transform" aria-pressed="false">${T('Transform to Destroy Mode', '變身毀滅模式')}</button><p class="gdm-interaction-hint">${T('Drag to rotate · Click again to restore', '拖曳旋轉 · 再按一次還原')}</p></div>
      </div>
      <div class="gdm-parts-section"><div class="gdm-heading"><p class="gdm-eyebrow">A CLOSER LOOK</p><h3>${T('Five parts. One Unicorn.', '五個部件，一台獨角獸。')}</h3><p>${T('Select a label to discover each part.', '點選標籤，認識每個部件。')}</p></div><div class="gdm-parts-panel"><div class="gdm-parts-stage" tabindex="0" role="region" aria-label="${T('Unicorn Gundam with five selectable component labels. Drag to rotate.', '附有五個可選部件標籤嘅獨角獸高達；拖曳旋轉。')}"></div><div class="gdm-part-copy" aria-live="polite"></div></div></div>
      <p class="gdm-mission" aria-live="polite"></p>
      <p class="gdm-caption">${T('Original interactive model, inspired by RX-0. A student design study.', '以 RX-0 為靈感嘅原創互動模型，學生設計研究作品。')} <a href="${MECHANICS}" target="_blank" rel="noopener">${T('Official machine reference', '官方機體資料')}</a></p>
    </section>
    <section class="gdm-products gdm-section"><div class="gdm-heading"><p class="gdm-eyebrow">FROM EXPLORATION TO YOUR NEXT BUILD</p><h2>${T('Find your next model.', '尋找下一個模型。')}</h2><p>${T('Explore the actual kits on BANDAI SPIRITS. Availability and regional offers are shown by the official destination.', '前往 BANDAI SPIRITS 認識真實商品；供應情況及地區優惠以官方網站為準。')}</p></div><div class="gdm-product-grid">${products.map(p => `<article><a class="gdm-product-image" href="${p.url}" target="_blank" rel="noopener"><img src="${asset('gundam/'+p.id+'.jpg')}" loading="lazy" alt="${zh ? p.tc : p.title} ${T('official product photograph', '官方商品照片')}"></a><p class="gdm-product-tag">${p.tag}</p><h3>${zh ? p.tc : p.title}</h3><p>${p.text}</p><a class="gdm-link" href="${p.url}" target="_blank" rel="noopener">${T('View official product', '查看官方商品')}</a></article>`).join('')}</div><p class="gdm-caption">${T('Official product photographs © BANDAI SPIRITS / SOTSU・SUNRISE. This site does not sell, take payments or claim live inventory.', '官方商品照片 © BANDAI SPIRITS／創通・SUNRISE；本站不設交易、付款或即時庫存聲明。')}</p></section>
  </article>`;

  const heroHost = container.querySelector('.gdm-original-stage');
  const partsHost = container.querySelector('.gdm-parts-stage');
  const modeButton = container.querySelector('.gdm-transform-button');
  const modeName = container.querySelector('.gdm-mode-name');
  const partCopy = container.querySelector('.gdm-part-copy');
  const mission = container.querySelector('.gdm-mission');
  const events = new AbortController();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const visited = new Set();
  let currentMode = 0, targetMode = 0, sequence = null, raf = 0;
  let destroyed = false, transformed = false;
  let missionAwarded = completedMissions.includes('gundam') || isComplete('gundam');
  let heroStage, partsStage;

  function updateMission() {
    if (!missionAwarded && visited.size >= 3 && transformed) {
      missionAwarded = true;
      onProgress('gundam');
    }
    mission.textContent = missionAwarded
      ? T('Gundam discovery complete. Explorer stamp unlocked.', '高達探索完成，已解鎖探索印章。')
      : T('Explore three parts and complete a transformation to earn your Explorer stamp.', '探索三個部件，再完成一次變身，即可獲得探索印章。');
  }

  function selectPart(id, fromUser=true) {
    const part = partData[id];
    if (!part) return;
    if (fromUser) visited.add(id);
    partCopy.innerHTML = `<h4>${part.name}</h4><p>${part.body}</p>`;
    partsStage?.setSelectedPart(id);
    updateMission();
  }

  function renderMode() {
    heroStage?.setMode(currentMode);
    partsStage?.setMode(currentMode);
    heroHost.dataset.mode = currentMode > .99 ? 'destroy' : 'unicorn';
    partsHost.dataset.mode = heroHost.dataset.mode;
  }

  function updateControls() {
    const changing = Boolean(sequence);
    modeButton.setAttribute('aria-pressed', String(targetMode === 1));
    modeButton.textContent = targetMode
      ? T('Restore Unicorn Mode', '還原獨角獸模式')
      : T('Transform to Destroy Mode', '變身毀滅模式');
    modeName.textContent = changing
      ? targetMode ? T('Transforming…', '變身中…') : T('Restoring…', '還原中…')
      : currentMode === 1 ? T('Destroy Mode', '毀滅模式') : T('Unicorn Mode', '獨角獸模式');
  }

  function advance(now) {
    if (!sequence || destroyed) return;
    const elapsed = Math.min(1, (now - sequence.start) / sequence.duration);
    const eased = elapsed * elapsed * (3 - 2 * elapsed);
    currentMode = sequence.from + (sequence.to - sequence.from) * eased;
    renderMode();
    if (elapsed < 1) {
      raf = requestAnimationFrame(advance);
    } else {
      currentMode = sequence.to;
      sequence = null;
      raf = 0;
      if (currentMode === 1) transformed = true;
      renderMode();
      updateControls();
      updateMission();
    }
  }

  function toggleMode() {
    if (destroyed) return;
    cancelAnimationFrame(raf);
    // Sample the current animation before reversing, so the model never jumps.
    if (sequence) {
      const elapsed = Math.min(1, (performance.now() - sequence.start) / sequence.duration);
      currentMode = sequence.from + (sequence.to - sequence.from) * elapsed * elapsed * (3 - 2 * elapsed);
    }
    targetMode = targetMode === 1 ? 0 : 1;
    const duration = reduced.matches ? 0 : 3200 * Math.abs(targetMode - currentMode);
    if (!duration) {
      currentMode = targetMode;
      sequence = null;
      if (currentMode === 1) transformed = true;
      renderMode();
      updateMission();
    } else {
      sequence = {start:performance.now(), from:currentMode, to:targetMode, duration};
      raf = requestAnimationFrame(advance);
    }
    updateControls();
  }

  heroStage = mountUnicornStage(heroHost, {variant:'hero', initialMode:0, lang, onToggle:toggleMode, labels});
  partsStage = mountUnicornStage(partsHost, {variant:'parts', initialMode:0, lang, onPart:selectPart, labels});
  modeButton.addEventListener('click', () => {
    heroHost.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
    toggleMode();
  }, {signal:events.signal});
  container.querySelector('a[href="#gdm-lab"]').addEventListener('click', event => {
    event.preventDefault();
    container.querySelector('#gdm-lab').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
  }, {signal:events.signal});
  selectPart('head', false);
  updateControls();
  renderMode();

  return () => {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(raf);
    events.abort();
    heroStage?.dispose();
    partsStage?.dispose();
    stylesheet.remove();
  };
}
