/* pixel-mode.js
 * 把 #avatarSvg 即時轉成像素畫（不改動原本的 SVG 與角色邏輯）
 * 用法：在 avatar-studio.js 之後載入，然後呼叫 initPixelMode();
 */
function initPixelMode(userOpts = {}) {
  const cfg = Object.assign({
    width: 96,          // 像素畫寬度（格數），高度依 viewBox 比例自動算
    resolutions: [64, 96, 128],
    ss: 4,              // 超取樣倍率：先放大 ss 倍再每格取「最多數顏色」，邊緣才不會糊
    bits: 4,            // 每個色彩通道的位元數（4 = 每通道 16 階，約 4096 色；3 = 更復古）
    strokeBoost: 1.5,   // 線條加粗倍率，避免細線在低解析度消失
    eyeScale: 1.3,      // 眼睛放大倍率
    coverage: 0.45,     // 一格內不透明面積超過此比例才算有像素
    outline: true,      // 外輪廓描邊（顏色自動取鄰近色加深）
    shadow: true,       // 地面像素陰影
    fps: 12,            // 更新頻率，也是復古動畫感的來源
    exportScale: 6,     // 匯出 PNG 的放大倍率
    enabled: true,
    storageKey: 'pixelStudioPrefs'
  }, userOpts);

  const svg = document.getElementById('avatarSvg');
  const stage = document.getElementById('avatarStage');
  if (!svg || !stage || svg.dataset.pixelInit) return;
  svg.dataset.pixelInit = '1';

  // 讀取上次偏好
  try {
    const saved = JSON.parse(localStorage.getItem(cfg.storageKey) || '{}');
    if (typeof saved.enabled === 'boolean') cfg.enabled = saved.enabled;
    if (cfg.resolutions.includes(saved.width)) cfg.width = saved.width;
  } catch (e) { /* 忽略 */ }
  const savePrefs = () => {
    try { localStorage.setItem(cfg.storageKey, JSON.stringify({ enabled: cfg.enabled, width: cfg.width })); } catch (e) { /* 忽略 */ }
  };

  /* ---------- 樣式 ---------- */
  const style = document.createElement('style');
  style.textContent = `
    .pixel-canvas { display:none; width:260px; height:325px; object-fit:contain; image-rendering:pixelated; image-rendering:crisp-edges; image-rendering:pixelated; }
    #avatarStage.pixel-on .pixel-canvas { display:block; }
    #avatarStage.pixel-on #avatarSvg { position:absolute; visibility:hidden; pointer-events:none; }
    @media (max-width: 860px) { .pixel-canvas { width:220px; height:210px; } }
  `;
  document.head.appendChild(style);

  const canvas = document.createElement('canvas');
  canvas.className = 'pixel-canvas';
  canvas.id = 'pixelCanvas';
  svg.after(canvas);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const big = document.createElement('canvas');
  const bctx = big.getContext('2d', { willReadFrequently: true });

  /* ---------- 動物動畫快照用：收集 transform-origin 相關 CSS ---------- */
  let originCss = null;
  function getOriginCss() {
    if (originCss !== null) return originCss;
    let out = '';
    for (const sh of document.styleSheets) {
      let rules;
      try { rules = sh.cssRules; } catch (e) { continue; }
      for (const r of rules) {
        if (r.type !== 1 || !r.selectorText || !r.selectorText.includes('pureAnimalRigGroup')) continue;
        const hasOrigin = r.style.getPropertyValue('transform-box') || r.style.getPropertyValue('transform-origin');
        const hasAnim = r.style.getPropertyValue('animation') || r.style.getPropertyValue('animation-name');
        if (hasOrigin && !hasAnim) out += r.cssText + '\n';
      }
    }
    originCss = out;
    return out;
  }

  /* ---------- 建立「像素友善」的 SVG 複本 ---------- */
  function buildClone(w, h) {
    const clone = svg.cloneNode(true);
    clone.setAttribute('width', w);
    clone.setAttribute('height', h);
    clone.removeAttribute('style');

    // 1) CSS 動畫快照：圖片化的 SVG 讀不到外部 CSS，所以把「此刻」的 transform 寫死進複本
    const liveAll = Array.from(svg.querySelectorAll('*'));
    const cloneAll = Array.from(clone.querySelectorAll('*'));
    const targets = new Set();
    svg.getAnimations({ subtree: true }).forEach(a => { if (a.effect && a.effect.target) targets.add(a.effect.target); });
    targets.forEach(el => {
      const idx = liveAll.indexOf(el);
      if (idx < 0 || !cloneAll[idx]) return;
      const cs = getComputedStyle(el);
      cloneAll[idx].style.cssText += `;animation:none;transform-box:fill-box;transform-origin:${cs.transformOrigin};transform:${cs.transform};`;
    });
    const css = getOriginCss();
    if (css) {
      const st = document.createElementNS('http://www.w3.org/2000/svg', 'style');
      st.textContent = css;
      clone.insertBefore(st, clone.firstChild);
    }

    // 2) 移除會在像素下變髒的東西：模糊濾鏡、AO 陰影、漸層疊光、輔助線、原本的地面陰影
    clone.querySelectorAll('#stageGuideLayer,#groundShadow,[filter],[fill^="url(#keyToCool"],[fill^="url(#animal2dFur"]')
      .forEach(e => e.remove());

    // 3) 線條加粗
    clone.querySelectorAll('[stroke-width]').forEach(e => {
      const sw = parseFloat(e.getAttribute('stroke-width'));
      if (sw) e.setAttribute('stroke-width', (sw * cfg.strokeBoost).toFixed(2));
    });

    // 4) 眼睛放大（以自身中心）
    ['leftEyeGroup', 'rightEyeGroup', 'animEyeUnit', 'animEyeUnitRight'].forEach(id => {
      const e = clone.querySelector('#' + id);
      if (e) e.setAttribute('transform', (e.getAttribute('transform') || '') + ` scale(${cfg.eyeScale})`);
    });

    return clone;
  }

  /* ---------- 渲染 ---------- */
  let busy = false, dirty = true, on = cfg.enabled;

  async function render() {
    if (busy) { dirty = true; return; }
    busy = true;
    try {
      const vb = svg.viewBox.baseVal;
      const S = cfg.ss;
      const pw = cfg.width;
      const ph = Math.max(1, Math.round(pw * vb.height / vb.width));
      const W = pw * S, H = ph * S;

      const clone = buildClone(W, H);
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });

      big.width = W; big.height = H;
      bctx.clearRect(0, 0, W, H);
      bctx.drawImage(img, 0, 0, W, H);
      const src = bctx.getImageData(0, 0, W, H).data;

      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
      const out = new ImageData(pw, ph);
      const o = out.data;

      // 每格取「最多數顏色」（模式濾波），得到銳利、不混色的像素
      const kb = cfg.bits, L = (1 << kb) - 1, mul = 255 / L, shift = 8 - kb;
      const counts = new Uint16Array(1 << (3 * kb));
      const touched = [];
      const minOpaque = S * S * cfg.coverage;

      for (let y = 0; y < ph; y++) {
        for (let x = 0; x < pw; x++) {
          let opaque = 0;
          touched.length = 0;
          for (let j = 0; j < S; j++) {
            let i = ((y * S + j) * W + x * S) * 4;
            for (let k = 0; k < S; k++, i += 4) {
              if (src[i + 3] < 128) continue;
              opaque++;
              const key = ((src[i] >> shift) << (2 * kb)) | ((src[i + 1] >> shift) << kb) | (src[i + 2] >> shift);
              if (counts[key]++ === 0) touched.push(key);
            }
          }
          if (opaque < minOpaque) {
            for (const t of touched) counts[t] = 0;
            continue;
          }
          let best = -1, bc = 0;
          for (const t of touched) {
            if (counts[t] > bc) { bc = counts[t]; best = t; }
            counts[t] = 0;
          }
          const p = (y * pw + x) * 4;
          o[p]     = Math.round(((best >> (2 * kb)) & L) * mul);
          o[p + 1] = Math.round(((best >> kb) & L) * mul);
          o[p + 2] = Math.round((best & L) * mul);
          o[p + 3] = 255;
        }
      }

      // 外輪廓：1px，顏色取相鄰像素加深（像附圖那種深色描邊）
      if (cfg.outline) {
        const copy = new Uint8ClampedArray(o);
        const idxOf = (x, y) => (x < 0 || y < 0 || x >= pw || y >= ph) ? -1 : (y * pw + x) * 4;
        for (let y = 0; y < ph; y++) {
          for (let x = 0; x < pw; x++) {
            const p = (y * pw + x) * 4;
            if (copy[p + 3]) continue;
            const nb = [idxOf(x - 1, y), idxOf(x + 1, y), idxOf(x, y - 1), idxOf(x, y + 1)]
              .find(q => q >= 0 && copy[q + 3] === 255);
            if (nb === undefined) continue;
            o[p]     = Math.round(copy[nb] * 0.28);
            o[p + 1] = Math.round(copy[nb + 1] * 0.28);
            o[p + 2] = Math.round(copy[nb + 2] * 0.3);
            o[p + 3] = 255;
          }
        }
      }

      // 地面像素陰影（半透明深色橢圓，只畫在空白處）
      if (cfg.shadow) {
        const gs = document.getElementById('groundShadow');
        if (gs && gs.style.display !== 'none') {
          const sx = pw / vb.width, sy = ph / vb.height;
          const cx = ((+gs.getAttribute('cx') || 120) - vb.x) * sx;
          const cy = ((+gs.getAttribute('cy') || 312) - vb.y) * sy;
          const rx = (+gs.getAttribute('rx') || 58) * sx * 0.9;
          const ry = (+gs.getAttribute('ry') || 11) * sy * 0.9;
          const op = Math.min(1, +gs.getAttribute('opacity') || 1);
          const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(ph - 1, Math.ceil(cy + ry));
          const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(pw - 1, Math.ceil(cx + rx));
          for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
              const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
              if (dx * dx + dy * dy > 1) continue;
              const p = (y * pw + x) * 4;
              if (o[p + 3] !== 0) continue;
              o[p] = 27; o[p + 1] = 19; o[p + 2] = 38; o[p + 3] = Math.round(90 * op);
            }
          }
        }
      }

      ctx.putImageData(out, 0, 0);
    } catch (err) {
      console.warn('[pixel-mode] render failed:', err);
    } finally {
      busy = false;
    }
  }

  /* ---------- 觸發更新 ---------- */
  new MutationObserver(() => { dirty = true; }).observe(svg, {
    attributes: true, subtree: true, childList: true,
    attributeFilter: ['d', 'fill', 'transform', 'style', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y',
      'opacity', 'stroke', 'stroke-width', 'class', 'viewBox', 'data-species']
  });

  setInterval(() => {
    if (!on || document.hidden) return;
    // CSS 動畫（動物待機／行走／跑步）不會觸發 MutationObserver，所以另外偵測
    const animating = svg.getAnimations({ subtree: true }).some(a => a.playState === 'running');
    if (dirty || animating) { dirty = false; render(); }
  }, 1000 / cfg.fps);

  /* ---------- 控制按鈕 ---------- */
  function setEnabled(v) {
    on = cfg.enabled = v;
    stage.classList.toggle('pixel-on', v);
    toggleBtn.classList.toggle('active', v);
    resBtn.style.display = v ? '' : 'none';
    exportBtn.style.display = v ? '' : 'none';
    savePrefs();
    if (v) { dirty = true; render(); }
  }

  function exportPng() {
    const n = cfg.exportScale;
    const c = document.createElement('canvas');
    c.width = canvas.width * n; c.height = canvas.height * n;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(canvas, 0, 0, c.width, c.height);
    c.toBlob(b => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = 'traveler-pixel.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    }, 'image/png');
  }

  const bar = document.getElementById('stageHelperBar') || stage;
  const mkBtn = (id, text, onClick) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = id;
    b.className = 'helper-mini-btn';
    b.textContent = text;
    b.addEventListener('click', onClick);
    bar.appendChild(b);
    return b;
  };
  const toggleBtn = mkBtn('pixelToggleBtn', '🧱 像素模式', () => setEnabled(!on));
  const resBtn = mkBtn('pixelResBtn', `解析度 ${cfg.width}`, () => {
    const list = cfg.resolutions;
    cfg.width = list[(list.indexOf(cfg.width) + 1) % list.length];
    resBtn.textContent = `解析度 ${cfg.width}`;
    savePrefs();
    dirty = true;
  });
  const exportBtn = mkBtn('pixelExportBtn', '⬇ 匯出 PNG', exportPng);

  setEnabled(cfg.enabled);
  window.rerenderPixel = () => { dirty = true; };
}
