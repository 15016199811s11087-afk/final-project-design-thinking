/*
 * Battle Spirits interactive chapter.
 * Foil treatment adapted from Simon Goellner's pokemon-cards-css (GPL-3.0).
 * Original card pixels, supplied by the user, are never redrawn or retouched.
 */
const CARD_IMAGE = new URL('../assets/bs76-cx03-user.png', import.meta.url).href;
const PACK_IMAGE = new URL('../assets/holo/bs76-booster.png', import.meta.url).href;
const CSS_URL = new URL('./tcg.css', import.meta.url).href;
const PRODUCT_URL = 'https://www.battlespirits.com/product/booster/booster-76.php';
const CARD_LIST = 'https://www.battlespirits.com/cardlist/index.php?prodid=62298&search=true';
const FAQ_URL = 'https://www.battlespirits.com/faq/list.php?format=eternal&prodname=BS76';
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function mountTCG(container, { lang = 'en', onProgress = () => {}, completedMissions = [] } = {}) {
  const zh = lang === 'zh' || lang.startsWith('zh');
  const T = (en, tc) => zh ? tc : en;
  const aborter = new AbortController();
  const signal = aborter.signal;
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = CSS_URL;
  style.dataset.bandaiTcg = 'true';
  document.head.append(style);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let destroyed = false, frame = 0, spin = false, spinStart = 0, spinOrigin = 0;
  let baseRotation = 0, flip = false, motion = false, calibrated = null;
  let pointerDown = false, moved = false, downX = 0, downY = 0;
  let tiltX = -7, tiltY = 5, light = true;
  let completed = Array.isArray(completedMissions) && completedMissions.includes('tcg'), inspected = 'identity';

  container.innerHTML = `<section class="tcg-page" aria-labelledby="tcg-heading">
    <section class="tcg-hero">
      <div class="tcg-editorial">
        <p class="tcg-eyebrow">BANDAI CARD GAMES</p>
        <h1 id="tcg-heading">BATTLE<br><span>SPIRITS.</span></h1>
        <p class="tcg-lead">${T('A little movement. A different light.', '輕輕一轉，睇見另一道光。')}</p>
        <p class="tcg-intro">${T('Explore the artwork, follow the foil and discover the details of a card worth a closer look.', '欣賞卡面、追住光澤，近距離發現值得收藏嘅細節。')}</p>
        <button type="button" class="tcg-link" data-tcg="details">${T('Discover this card', '認識呢張卡')}</button>
        <div class="tcg-discovery" role="status" aria-live="polite"><span class="tcg-discovery-dot" aria-hidden="true"></span><span data-tcg-status>${T('Flip the card to earn your Foil Discovery stamp.', '翻轉卡牌，解鎖「光影探索」印記。')}</span></div>
      </div>
      <div class="tcg-viewer">
        <div class="tcg-orbit-label" aria-hidden="true">SECRET / BS76-CX03</div>
        <div class="tcg-stage">
          <div class="card interactive" data-rarity="rare secret" data-subtypes="contract nexus" data-supertype="battle spirits" data-trainer-gallery="false" style="--card-aspect:.6875;--card-radius:1.8% / 1.25%;--card-scale:1;--translate-x:0px;--translate-y:0px;--rotate-x:-7deg;--rotate-y:5deg;--background-x:50%;--background-y:30%;--pointer-x:50%;--pointer-y:28%;--pointer-from-center:.3;--pointer-from-top:.28;--pointer-from-left:.5;--card-opacity:.2;--spin:0deg;">
            <div class="card__translater">
              <button type="button" class="card__rotator" data-tcg="card" aria-label="${T('Flip BS76-CX03 card. Drag to tilt; arrow keys to rotate; Enter to flip; Home to recenter.', '翻轉 BS76-CX03 卡牌。拖動可傾斜；方向鍵旋轉；Enter 翻面；Home 回正。')}">
                <div class="card__back" aria-hidden="true"><span class="tcg-back-small">BANDAI EXPERIENCE</span><span class="tcg-back-title">BATTLE<br>SPIRITS</span><span class="tcg-back-rule"></span><span class="tcg-back-small">${T('Concept reverse', '體驗版背面')}</span><span class="tcg-back-foot">BS76-CX03</span></div>
                <div class="card__front"><div class="tcg-card-crop"><img class="tcg-original" src="${CARD_IMAGE}" alt="${T('Original supplied SECRET card: BS76-CX03, 光虫の旗手ファラ. All printed artwork and text are retained.', '使用者提供嘅 BS76-CX03 SECRET 原圖：光虫の旗手ファラ，保留全部卡面及文字。')}" draggable="false"></div><div class="card__shine"></div><div class="card__glare"></div></div>
              </button>
            </div>
          </div>
        </div>
        <div class="tcg-card-caption"><span>BS76-CX03</span><span data-tcg-side>${T('ORIGINAL CARD FACE', '原有卡面')}</span></div>
        <p class="tcg-touch-hint">${T('Move your pointer. Drag on touch. Tap to turn it over.', '移動游標睇光影，手機可拖動，輕按可翻面。')}</p>
      </div>
    </section>
    <div class="tcg-controls" aria-label="${T('Card display controls', '卡牌展示操作')}">
      <button type="button" data-tcg="spin" aria-pressed="false">${T('Rotate 360°', '360° 旋轉')}</button>
      <button type="button" data-tcg="flip">${T('Flip card', '翻轉卡牌')}</button>
      <button type="button" data-tcg="light" aria-pressed="true">${T('Foil light on', '閃面光澤已開')}</button>
      <button type="button" data-tcg="recenter">${T('Recenter', '回正')}</button>
      <button type="button" data-tcg="motion" aria-pressed="false">${T('Enable device motion', '啟用裝置動態')}</button>
      <span class="tcg-motion-status" data-tcg-motion role="status"></span>
    </div>
    <section class="tcg-information" id="tcg-information" aria-labelledby="tcg-detail-heading">
      <header class="tcg-section-heading"><p class="tcg-eyebrow">THE CLOSER LOOK</p><h2 id="tcg-detail-heading">${T('Every detail<br>has a place.', '每個細節，<br>都有佢嘅位置。')}</h2><p>${T('Three details to notice before your next game.', '下一場對戰之前，先認識卡面上嘅三個細節。')}</p></header>
      <div class="tcg-detail-layout">
        <div class="tcg-detail-choices" role="group" aria-label="${T('Card detail categories', '卡牌資料類別')}">
          <button type="button" data-inspect="identity" aria-pressed="true"><span>01</span>${T('The identifier', '卡牌編號')}</button>
          <button type="button" data-inspect="rarity" aria-pressed="false"><span>02</span>${T('The edition', '稀有度與版本')}</button>
          <button type="button" data-inspect="art" aria-pressed="false"><span>03</span>${T('The artwork', '卡面設計')}</button>
        </div>
        <article class="tcg-detail-copy" aria-live="polite" data-tcg-detail></article>
      </div>
      <button type="button" class="tcg-original-link" data-tcg="original">${T('Read the complete original card', '睇完整卡牌原圖')}</button>
    </section>
    <section class="tcg-beyond" aria-labelledby="tcg-beyond-heading">
      <div class="tcg-pack-image"><img src="${PACK_IMAGE}" alt="${T('Official BS76 Eternal Booster packaging', 'BS76 エターナルブースター 官方包裝')}" loading="lazy"></div>
      <div class="tcg-beyond-copy"><p class="tcg-eyebrow">BEYOND THE FOIL</p><h2 id="tcg-beyond-heading">${T('Your next<br>discovery.', '下一個，<br>收藏發現。')}</h2><p>${T('The featured card belongs to BS76. Continue with the official collection, product information or rules.', '呢張卡來自 BS76。可以繼續到官方網站睇系列卡表、產品資料同遊戲規則。')}</p><div class="tcg-official-links"><a href="${PRODUCT_URL}" target="_blank" rel="noopener">${T('BS76 product collection', 'BS76 系列產品')}</a><a href="${CARD_LIST}" target="_blank" rel="noopener">${T('Official card catalogue', '官方卡牌圖鑑')}</a><a href="${FAQ_URL}" target="_blank" rel="noopener">${T('Official rules and Q&A', '官方規則及問答')}</a></div></div>
    </section>
    <p class="tcg-credit">${T('Card artwork supplied by the user; card rights remain with BANDAI / BNP. The reverse is an experience concept. Screen lighting is illustrative.', '卡面由使用者提供，卡牌權利屬 BANDAI／BNP；背面為網站體驗設計，畫面光影屬展示效果。')} <a href="https://github.com/simeydotme/pokemon-cards-css" target="_blank" rel="noopener">Foil effect: Simon Goellner</a> · <a href="licenses/pokemon-cards-css-LICENSE.txt" target="_blank" rel="noopener">GPL-3.0</a></p>
    <dialog class="tcg-original-dialog" aria-labelledby="tcg-original-title"><div class="tcg-original-dialog-head"><h2 id="tcg-original-title">BS76-CX03</h2><button type="button" data-tcg="close" aria-label="${T('Close original card', '關閉卡牌原圖')}">×</button></div><img src="${CARD_IMAGE}" alt="${T('Complete original image supplied by the user', '使用者提供嘅完整原圖')}"><p>光虫の旗手ファラ · SECRET</p></dialog>
  </section>`;

  const page = container.querySelector('.tcg-page');
  const card = page.querySelector('.card');
  const rotator = page.querySelector('.card__rotator');
  const stage = page.querySelector('.tcg-stage');
  const spinButton = page.querySelector('[data-tcg="spin"]');
  const sideLabel = page.querySelector('[data-tcg-side]');
  const originalDialog = page.querySelector('dialog');
  const motionStatus = page.querySelector('[data-tcg-motion]');
  const detail = page.querySelector('[data-tcg-detail]');

  function showDiscoveryState() {
    page.classList.toggle('tcg-discovered', completed);
    page.querySelector('[data-tcg-status]').textContent = completed
      ? T('Foil Discovery completed. Your explorer passport is updated.', '已完成光影探索，探索護照已更新。')
      : T('Flip the card to earn your Foil Discovery stamp.', '翻轉卡牌，解鎖「光影探索」印記。');
  }
  function completeDiscovery() {
    if (completed) return;
    completed = true;
    showDiscoveryState();
    onProgress('tcg');
  }
  function setSideLabel(angle) {
    const a = ((angle % 360) + 360) % 360;
    sideLabel.textContent = a > 90 && a < 270 ? T('EXPERIENCE REVERSE', '體驗版背面') : T('ORIGINAL CARD FACE', '原有卡面');
  }
  function draw() {
    if (destroyed) return;
    card.style.setProperty('--rotate-x', `${tiltX.toFixed(2)}deg`);
    card.style.setProperty('--rotate-y', `${tiltY.toFixed(2)}deg`);
    card.style.setProperty('--spin', `${baseRotation.toFixed(2)}deg`);
    card.style.setProperty('--card-opacity', light ? '.3' : '0');
    setSideLabel(baseRotation + tiltX);
  }
  function stopSpin() {
    spin = false;
    cancelAnimationFrame(frame);
    frame = 0;
    spinButton.textContent = T('Rotate 360°', '360° 旋轉');
    spinButton.setAttribute('aria-pressed', 'false');
    page.classList.remove('tcg-spinning');
  }
  function animateSpin(now) {
    if (destroyed || !spin) return;
    if (!spinStart) spinStart = now;
    const angle = (now - spinStart) / 26;
    baseRotation = spinOrigin + angle;
    tiltX = Math.sin(angle / 95) * 8;
    tiltY = 5 + Math.cos(angle / 160) * 4;
    card.style.setProperty('--pointer-x', `${50 + Math.sin(angle / 100) * 37}%`);
    card.style.setProperty('--pointer-y', `${46 + Math.cos(angle / 110) * 33}%`);
    card.style.setProperty('--pointer-from-center', '.72');
    if (angle >= 360) completeDiscovery();
    draw();
    frame = requestAnimationFrame(animateSpin);
  }
  function toggleSpin() {
    if (spin) { stopSpin(); return; }
    if (reducedMotion) {
      baseRotation += 360;
      draw();
      completeDiscovery();
      return;
    }
    spin = true; spinStart = 0; spinOrigin = baseRotation;
    spinButton.textContent = T('Pause rotation', '暫停旋轉');
    spinButton.setAttribute('aria-pressed', 'true');
    page.classList.add('tcg-spinning');
    frame = requestAnimationFrame(animateSpin);
  }
  function flipCard() {
    stopSpin();
    flip = !flip;
    baseRotation = flip ? 180 : 0;
    tiltX = -7; tiltY = 5;
    draw(); completeDiscovery();
  }
  function updatePointer(event) {
    if (event.pointerType === 'touch' && !pointerDown) return;
    if (spin) stopSpin();
    const r = stage.getBoundingClientRect();
    const px = clamp((event.clientX - r.left) / r.width, 0, 1);
    const py = clamp((event.clientY - r.top) / r.height, 0, 1);
    const distance = Math.min(1, Math.hypot(px - .5, py - .5) * 1.7);
    tiltX = (px - .5) * 35;
    tiltY = (.5 - py) * 28;
    if (pointerDown && Math.hypot(event.clientX - downX, event.clientY - downY) > 7) moved = true;
    card.style.setProperty('--pointer-x', `${(px * 100).toFixed(2)}%`);
    card.style.setProperty('--pointer-y', `${(py * 100).toFixed(2)}%`);
    card.style.setProperty('--pointer-from-center', distance.toFixed(3));
    card.style.setProperty('--pointer-from-left', px.toFixed(3));
    card.style.setProperty('--pointer-from-top', py.toFixed(3));
    card.style.setProperty('--background-x', `${(37 + px * 26).toFixed(2)}%`);
    card.style.setProperty('--background-y', `${(33 + py * 34).toFixed(2)}%`);
    draw();
  }
  function recenter() {
    stopSpin();
    baseRotation = 0; flip = false; tiltX = -7; tiltY = 5;
    calibrated = null;
    card.style.setProperty('--pointer-x', '50%');
    card.style.setProperty('--pointer-y', '28%');
    card.style.setProperty('--pointer-from-center', '.3');
    draw();
  }
  function showDetail(key) {
    inspected = key;
    page.querySelectorAll('[data-inspect]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.inspect === key)));
    const texts = {
      identity: ['BS76-CX03', T('A number that identifies the card.', '用編號，認清同一張卡。'), T('The official BS76 card list identifies this design as 光虫の旗手ファラ. Use the full code when you search, collect or compare versions.', '官方 BS76 卡表以「光虫の旗手ファラ」識別呢張卡。搜尋、收藏或者比對版本時，可以使用完整編號。')],
      rarity: [T('CONTRACT X / SECRET ART', '契約 X／SECRET 卡面'), T('One identifier. A special presentation.', '同一編號，另一種視覺呈現。'), T('The official list labels BS76-CX03 as Contract X. The image you supplied carries the SECRET mark. The visual treatment does not change the printed card rules.', '官方卡表將 BS76-CX03 列作契約 X；你提供嘅圖帶有 SECRET 標記。網站嘅光影展示唔會改變卡面印刷規則。')],
      art: [T('ORIGINAL ARTWORK', '原有卡面'), T('Let the illustration keep its detail.', '保留值得細看嘅畫面。'), T('The complete illustrated face and printed typography stay intact. Move the light across the blue wings and metallic accents, then pause the card to read it.', '完整插畫同印刷文字都會保留。試下移動光影，留意藍色翅膀同金屬細節，再暫停卡牌慢慢睇。')]
    };
    const value = texts[key] || texts.identity;
    detail.innerHTML = `<p class="tcg-detail-kicker">${value[0]}</p><h3>${value[1]}</h3><p>${value[2]}</p><a href="${CARD_LIST}" target="_blank" rel="noopener">${T('Compare with the official card list', '到官方卡表核對')}</a>`;
  }
  async function toggleMotion() {
    const button = page.querySelector('[data-tcg="motion"]');
    if (motion) {
      motion = false; button.setAttribute('aria-pressed', 'false');
      button.textContent = T('Enable device motion', '啟用裝置動態');
      motionStatus.textContent = T('Device motion paused.', '裝置動態已暫停。');
      return;
    }
    if (!window.isSecureContext || !('DeviceOrientationEvent' in window)) {
      motionStatus.textContent = T('Use pointer or touch controls on this device.', '呢部裝置可以使用游標或觸控操作。');
      return;
    }
    try {
      if (typeof window.DeviceOrientationEvent.requestPermission === 'function') {
        const permission = await window.DeviceOrientationEvent.requestPermission();
        if (destroyed) return;
        if (permission !== 'granted') {
          motionStatus.textContent = T('Motion permission was not granted. Touch controls still work.', '未有裝置動態權限，仍可使用觸控。');
          return;
        }
      }
      motion = true; calibrated = null; stopSpin();
      button.setAttribute('aria-pressed', 'true');
      button.textContent = T('Pause device motion', '暫停裝置動態');
      motionStatus.textContent = T('Motion enabled. Hold naturally; Recenter recalibrates.', '裝置動態已啟用；自然握住裝置，按「回正」可重新校準。');
    } catch {
      motionStatus.textContent = T('Motion is unavailable. Use touch or pointer controls.', '暫時未能使用裝置動態，可以用觸控或游標操作。');
    }
  }

  page.addEventListener('click', event => {
    const button = event.target.closest('[data-tcg]');
    if (button) {
      const action = button.dataset.tcg;
      if (action === 'spin') toggleSpin();
      if (action === 'flip') flipCard();
      if (action === 'card' && !moved) flipCard();
      if (action === 'recenter') recenter();
      if (action === 'light') {
        light = !light; button.setAttribute('aria-pressed', String(light));
        button.textContent = light ? T('Foil light on', '閃面光澤已開') : T('Foil light off', '閃面光澤已關'); draw();
      }
      if (action === 'motion') toggleMotion();
      if (action === 'details') page.querySelector('#tcg-information').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      if (action === 'original') originalDialog.showModal();
      if (action === 'close') originalDialog.close();
    }
    const choice = event.target.closest('[data-inspect]');
    if (choice) showDetail(choice.dataset.inspect);
  }, { signal });
  rotator.addEventListener('pointerdown', event => {
    pointerDown = true; moved = false; downX = event.clientX; downY = event.clientY;
    rotator.setPointerCapture?.(event.pointerId); card.classList.add('interacting'); updatePointer(event);
  }, { signal });
  rotator.addEventListener('pointermove', updatePointer, { signal });
  rotator.addEventListener('pointerup', () => { pointerDown = false; card.classList.remove('interacting'); }, { signal });
  rotator.addEventListener('pointercancel', () => { pointerDown = false; moved = false; card.classList.remove('interacting'); }, { signal });
  rotator.addEventListener('pointerleave', () => { if (pointerDown || motion || spin) return; tiltX = -7; tiltY = 5; draw(); }, { signal });
  rotator.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') moved = false;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); stopSpin(); baseRotation += event.key === 'ArrowLeft' ? -18 : 18; draw(); }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') { event.preventDefault(); tiltY = clamp(tiltY + (event.key === 'ArrowUp' ? 5 : -5), -25, 25); draw(); }
    if (event.key === 'Home') { event.preventDefault(); recenter(); }
  }, { signal });
  window.addEventListener('deviceorientation', event => {
    if (!motion || pointerDown || destroyed || event.beta == null || event.gamma == null) return;
    if (!calibrated) calibrated = { beta: event.beta, gamma: event.gamma };
    tiltX = clamp((event.gamma - calibrated.gamma) * .7, -20, 20);
    tiltY = clamp((event.beta - calibrated.beta) * -.45, -18, 18);
    draw();
  }, { signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopSpin(); }, { signal });
  originalDialog.addEventListener('click', event => { if (event.target === originalDialog) originalDialog.close(); }, { signal });
  showDiscoveryState();
  showDetail(inspected);
  draw();
  return () => {
    destroyed = true;
    stopSpin(); aborter.abort();
    if (originalDialog.open) originalDialog.close();
    style.remove();
  };
}
