/* js/pixel-core.js — 全站共用像素繪圖與調色底層 */
(function (global) {
  function hexToRgb(hex) {
    const clean = String(hex || "#888888").replace("#", "");
    const num = parseInt(clean.length === 3 ? clean.split("").map(c => c + c).join("") : clean, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function shadeHex(hex, percent, tint = "neutral") {
    const { r, g, b } = hexToRgb(hex);
    const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
    const f = 1 + percent;
    let nr = r * f, ng = g * f, nb = b * f;
    if (tint === "warmShadow") { nr += 6; ng -= 6; nb -= 8; }
    else if (tint === "coolShadow") { nr -= 6; ng -= 4; nb += 8; }
    else if (tint === "warmLight") { nr += 10; ng += 8; nb += 2; }
    return `rgb(${clamp(nr)},${clamp(ng)},${clamp(nb)})`;
  }

  function px(ctx, x, y, col, w = 1, h = 1) {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawRoundedBox(ctx, x, y, w, h, fill, outline) {
    if (w < 3 || h < 3) { px(ctx, x, y, outline, w, h); return; }
    px(ctx, x + 1, y, outline, w - 2, 1);
    px(ctx, x + 1, y + h - 1, outline, w - 2, 1);
    px(ctx, x, y + 1, outline, 1, h - 2);
    px(ctx, x + w - 1, y + 1, outline, 1, h - 2);
    px(ctx, x + 1, y + 1, fill, w - 2, h - 2);
  }

  function drawSeamless(ctx, rects, fill, outline) {
    if (outline) {
      for (const [x, y, w, h] of rects) {
        px(ctx, x - 1, y, outline, w + 2, h);
        px(ctx, x, y - 1, outline, w, h + 2);
      }
    }
    for (const [x, y, w, h] of rects) {
      px(ctx, x, y, fill, w, h);
    }
  }

  function applySpriteOutline(ctx, width, height, outlineHex) {
    const img = ctx.getImageData(0, 0, width, height);
    const d = img.data;
    const { r: or, g: og, b: ob } = hexToRgb(outlineHex);
    const isOutlineCol = (idx) =>
      Math.abs(d[idx] - or) <= 2 && Math.abs(d[idx + 1] - og) <= 2 && Math.abs(d[idx + 2] - ob) <= 2;

    const toDraw = [];
    const stride = width * 4;
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const i = (y * width + x) * 4;
        if (d[i + 3] >= 128) continue;
        const nbs = [i - 4, i + 4, i - stride, i + stride];
        for (const n of nbs) {
          if (d[n + 3] >= 128 && !isOutlineCol(n)) {
            toDraw.push([x, y]);
            break;
          }
        }
      }
    }
    ctx.fillStyle = outlineHex;
    for (const [x, y] of toDraw) ctx.fillRect(x, y, 1, 1);
  }

  global.PixelCore = { hexToRgb, shadeHex, px, drawRoundedBox, drawSeamless, applySpriteOutline };
})(window);
