/** Public author embed, controlled with Sketchfab's documented Viewer API.
 * No mesh files are copied or redistributed. Keep the viewer's author branding.
 * Model: kurojishi, https://sketchfab.com/3d-models/gundam-unicorn-transform-42163d32995d4aa0bdf983f035b4d3dc
 * API: https://sketchfab.com/developers/viewer/functions
 */
const MODEL = '42163d32995d4aa0bdf983f035b4d3dc';
const SDK = 'https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js';
let sdkPromise;

function loadSDK() {
  if (window.Sketchfab) return Promise.resolve(window.Sketchfab);
  if (sdkPromise) return sdkPromise;
  sdkPromise = new Promise((resolve, reject) => {
    let script = document.querySelector('script[data-unicorn-sketchfab-sdk]');
    const fresh = !script;
    if (fresh) {
      script = document.createElement('script');
      script.src = SDK;
      script.async = true;
      script.dataset.unicornSketchfabSdk = '';
    }
    const finish = error => {
      clearTimeout(timer);
      script.removeEventListener('load', loaded);
      script.removeEventListener('error', failed);
      if (error) { script.remove(); sdkPromise = null; reject(error); }
      else resolve(window.Sketchfab);
    };
    const loaded = () => finish(window.Sketchfab ? null : new Error('Viewer SDK unavailable'));
    const failed = () => finish(new Error('Viewer SDK could not load'));
    const timer = setTimeout(() => finish(new Error('Viewer SDK timed out')), 25000);
    script.addEventListener('load', loaded, {once:true});
    script.addEventListener('error', failed, {once:true});
    if (fresh) document.head.append(script);
  });
  return sdkPromise;
}

export function mountSketchfabUnicorn({iframe, onReady = () => {}, onError = () => {}}) {
  let api, destroyed = false, settled = false, active = false;
  let duration = 8.708, sourceCamera, initialCamera, requested = 0, sent = -1;
  let fittedWidth = 0, fittedHeight = 0, fittedScale = 0;
  let seekTimer = 0, seeking = false, seekWatchdog = 0, lastSeek = 0;
  let spinTimer = 0, cameraBusy = false, cameraTimer = 0;
  let resolveReady;
  const ready = new Promise(resolve => { resolveReady = resolve; });
  const finiteVector = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
  const copyCamera = c => c && finiteVector(c.position) && finiteVector(c.target)
    ? {position:c.position.slice(), target:c.target.slice()} : null;
  const safe = (name, ...args) => {
    if (destroyed || !api || typeof api[name] !== 'function') return false;
    try { api[name](...args); return true; } catch { return false; }
  };
  const timeout = setTimeout(() => fail(new Error('The online Unicorn viewer timed out')), 25000);

  function fail(error) {
    if (destroyed || settled) return;
    settled = true;
    clearTimeout(timeout);
    clearTimeout(cameraTimer);
    stopSpin();
    if (api) { try { api.pause(); api.stop(); } catch {} }
    resolveReady(false);
    onError(error);
  }
  function stopSpin() { clearInterval(spinTimer); spinTimer = 0; }
  function flushSeek() {
    seekTimer = 0;
    if (destroyed || !active || seeking || Math.abs(requested - sent) < .0007) return;
    const delay = 34 - (performance.now() - lastSeek);
    if (delay > 0) { seekTimer = setTimeout(flushSeek, delay); return; }
    seeking = true;
    const value = requested;
    sent = value;
    lastSeek = performance.now();
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(seekWatchdog);
      seeking = false;
      if (!destroyed && Math.abs(requested - sent) >= .0007) {
        seekTimer = setTimeout(flushSeek, 34);
      }
    };
    seekWatchdog = setTimeout(finish, 700);
    if (!safe('seekTo', value * Math.max(0, duration - .001), finish)) finish();
  }
  function setMode(t) {
    if (destroyed || !Number.isFinite(t)) return;
    requested = Math.max(0, Math.min(1, t));
    if (!seekTimer && !seeking) flushSeek();
  }
  function rotate(delta) {
    if (destroyed || !active || cameraBusy || !Number.isFinite(delta)) return;
    cameraBusy = true;
    safe('getCameraLookAt', (error, value) => {
      cameraBusy = false;
      const camera = copyCamera(value);
      if (destroyed || error || !camera) return;
      // Sketchfab uses a Z-up orbit. Preserve distance and camera elevation.
      const [x,y,z] = camera.position.map((v,i) => v - camera.target[i]);
      const c = Math.cos(delta), s = Math.sin(delta);
      safe('setCameraLookAt', [camera.target[0] + x*c - y*s,
        camera.target[1] + x*s + y*c, camera.target[2] + z], camera.target, .18);
    });
  }
  function setAutoRotate(enabled) {
    stopSpin();
    if (enabled && !destroyed) spinTimer = setInterval(() => rotate(.026), 140);
  }
  function resize() {
    if (destroyed || !active || !sourceCamera) return;
    const rect = iframe.getBoundingClientRect();
    const width = rect.width, height = rect.height;
    if (!(width > 0 && height > 0)) return;
    // Repeated observer notifications must not overwrite the visitor's orbit.
    if (Math.abs(width - fittedWidth) < 2 && Math.abs(height - fittedHeight) < 2) return;
    fittedWidth = width;
    fittedHeight = height;
    const aspect = width / height;
    // A small correction after an actual resize; never multiply an intro pose.
    const scale = aspect < 1 ? Math.max(1, Math.min(1.25, 1 / aspect)) : 1;
    if (Math.abs(scale - fittedScale) < .02) return;
    fittedScale = scale;
    initialCamera = {
      target:sourceCamera.target.slice(),
      position:sourceCamera.position.map((v,i) => sourceCamera.target[i]
        + (v - sourceCamera.target[i]) * scale)
    };
    safe('setCameraLookAt', initialCamera.position.slice(), initialCamera.target.slice(), .25);
  }
  function reset() {
    stopSpin();
    if (initialCamera) safe('setCameraLookAt', initialCamera.position.slice(), initialCamera.target.slice(), .5);
    safe('pause');
  }
  function dispose() {
    if (destroyed) return;
    stopSpin();
    clearTimeout(timeout);
    clearTimeout(cameraTimer);
    clearTimeout(seekTimer);
    clearTimeout(seekWatchdog);
    if (api) { try { api.pause(); api.stop(); } catch {} }
    destroyed = true;
    active = false;
    if (!settled) { settled = true; resolveReady(false); }
    iframe.src = 'about:blank';
    api = null;
  }
  const controller = {ready, setMode, reset, rotate, setAutoRotate, resize,
    // Scene part coordinates are not claimed without a verified author node map.
    inspect:() => false, dispose};

  iframe.setAttribute('allow', 'autoplay; fullscreen; xr-spatial-tracking');
  iframe.setAttribute('allowfullscreen', '');
  iframe.setAttribute('title', iframe.getAttribute('title') || 'Gundam Unicorn Transform by kurojishi');
  loadSDK().then(Sketchfab => {
    if (destroyed || settled) return;
    const client = new Sketchfab('1.12.1', iframe);
    client.init(MODEL, {
      autostart:1, autospin:0, camera:0, preload:0, transparent:0, dnt:1,
      ui_infos:0, ui_animations:0, ui_vr:0, ui_help:0,
      // No watermark-removal or white-label options are requested.
      success(viewer) {
        if (destroyed || settled) { try { viewer.stop(); } catch {} return; }
        api = viewer;
        api.addEventListener('viewerready', () => {
          if (destroyed || settled) return;
          safe('pause');
          safe('setCycleMode', 'one');
          safe('getAnimations', (error, animations) => {
            if (destroyed || settled) return;
            const track = !error && animations?.find(a => Number.isFinite(a[2]) && a[2] > 0);
            if (!track) { fail(new Error('The author transformation track is unavailable')); return; }
            duration = track[2];
            safe('setCurrentAnimationByUID', track[0], trackError => {
              if (destroyed || settled) return;
              if (trackError) { fail(new Error('The author transformation track could not start')); return; }
              safe('pause');
              safe('setSpeed', 1);
              // Viewer-ready can precede the author's camera entrance settling.
              // Keep the native camera on first display, and only save a stable
              // baseline for later user-requested resets / viewport changes.
              cameraTimer = setTimeout(() => {
                if (destroyed || settled) return;
                safe('getCameraLookAt', (cameraError, camera) => {
                  if (destroyed || settled) return;
                  if (!cameraError) sourceCamera = initialCamera = copyCamera(camera);
                  const rect = iframe.getBoundingClientRect();
                  fittedWidth = rect.width;
                  fittedHeight = rect.height;
                  fittedScale = 1;
                  active = true;
                  settled = true;
                  clearTimeout(timeout);
                  flushSeek();
                  resolveReady(true);
                  onReady(controller);
                });
              }, 1000);
            });
          });
        });
        api.start();
      },
      error() { fail(new Error('The online Unicorn viewer could not start')); }
    });
  }).catch(fail);
  return controller;
}
