/* js/overworld-engine.js — 四向地圖行走小人與生物引擎（工坊小窗與未來地圖頁共用） */
(function (global) {
  const buf = document.createElement("canvas");
  const bctx = buf.getContext("2d");
  bctx.imageSmoothingEnabled = false;

  function renderHumanoid(ctx, W, H, state, opts) {
    const { px, shadeHex, drawSeamless } = global.PixelCore;
    const isChibi = opts.style === "chibi";
    const dir = opts.dir || "down";
    const frame = opts.frame ?? 1; // 0:左跨, 1:站立, 2:右跨
    const step = frame === 0 ? -1 : (frame === 2 ? 1 : 0);
    const bob = step !== 0 ? -1 : 0;

    const id = state.identity || {};
    const app = state.appearance || {};
    const mode = id.characterType || "male";
    const isFemale = mode === "female";
    const isAnimalize = mode === "animalize";
    const sp = id.species || "blackBear";

    const outline = "#2A1D18";
    const skin = isAnimalize ? (app.fur?.color || "#2B2827") : (app.skin?.color || "#F3D2B3");
    const skinDark = shadeHex(skin, -0.18, "warmShadow");
    const hair = app.hair?.color || "#3A322C";
    const hairLight = shadeHex(hair, 0.22, "warmLight");
    const hairDark = shadeHex(hair, -0.24, "coolShadow");
    const eyeCol = (isAnimalize && sp === "fishOwl") ? "#EAB308" : (app.eyes?.color || "#2C3E50");
    const tunic = isFemale ? "#4E8969" : "#256396";
    const tunicDark = shadeHex(tunic, -0.24, "coolShadow");
    const cape = isFemale ? "#C96045" : "#A82A2A";
    const pants = isFemale ? "#C98A63" : "#D6C5A3";
    const boot = "#6E4427";

    const slots = new Set((opts.equipmentSlots || []).filter(s => s && s.items).map(s => String(s.slot_type).toLowerCase()));
    const hairStyle = app.hair?.style || "shortCrop";
    const isLongHair = ["longStraight", "longWavy", "himeCut", "wolfCut"].includes(hairStyle);
    const isBald = hairStyle === "fullBald";

    // 比例參數：Q 版 (32x32) vs 經典 RPG (32x48)
    const cx = 16;
    const footY = H - 3;
    const legH = isChibi ? 4 : 9;
    const torsoH = isChibi ? 7 : 12;
    const headW = isChibi ? 14 : 14;
    const headH = isChibi ? 12 : 12;
    const torsoW = dir === "left" ? (isChibi ? 8 : 9) : (isChibi ? 10 : 12);

    const legTopY = footY - legH;
    const torsoTopY = legTopY - torsoH + bob;
    const headY = torsoTopY - headH + 1;
    const hx = cx - Math.floor(headW / 2);
    const tx = cx - Math.floor(torsoW / 2);

    // 1) 後髮（正面／側面）
    if (!isBald && isLongHair && dir !== "up") {
      px(ctx, hx - 1, headY + 4, hairDark, headW + 2, isChibi ? 10 : 14);
    }

    // 2) 動物化翅膀或尾巴
    if (isAnimalize) {
      if (sp === "fishOwl") {
        px(ctx, tx - 3, torsoTopY + 2, skinDark, 3, 7);
        px(ctx, tx + torsoW, torsoTopY + 2, skinDark, 3, 7);
      } else if (dir !== "down") {
        px(ctx, dir === "left" ? tx + torsoW : cx - 2, legTopY - 3, skinDark, 4, 3);
      }
    }

    // 3) 雙腿與靴子（4 向 3 格步伐）
    if (dir === "left") {
      // 側面走路：前後腳交叉跨步
      px(ctx, cx - 2 - step * 2, legTopY, pants, 3, legH - 2);
      px(ctx, cx - 2 - step * 2, footY - 2, boot, 3, 2);
      px(ctx, cx - 1 + step * 2, legTopY, pants, 3, legH - 2);
      px(ctx, cx - 2 + step * 2, footY - 2, boot, 4, 2);
    } else {
      const lOff = step === -1 ? -1 : 0;
      const rOff = step === 1 ? -1 : 0;
      const lw = isChibi ? 3 : 4;
      px(ctx, cx - lw - 1, legTopY + lOff, pants, lw, legH - 2);
      px(ctx, cx - lw - 1, footY - 2 + lOff, boot, lw, 2);
      px(ctx, cx + 1, legTopY + rOff, pants, lw, legH - 2);
      px(ctx, cx + 1, footY - 2 + rOff, boot, lw, 2);
    }

    // 4) 軀幹、披風與手臂
    if (dir === "up") {
      px(ctx, tx - 1, torsoTopY + 1, cape, torsoW + 2, torsoH);
    } else {
      px(ctx, tx, torsoTopY, tunic, torsoW, torsoH);
      px(ctx, tx, torsoTopY, cape, torsoW, 2);
      px(ctx, tx, legTopY - 2, "#4A2C18", torsoW, 1);
      px(ctx, cx - 1, legTopY - 2, "#F6E05E", 2, 1);
    }

    // 手臂擺動
    if (dir === "left") {
      px(ctx, cx - 1 - step, torsoTopY + 2, tunicDark, 3, isChibi ? 4 : 7);
      px(ctx, cx - 1 - step, torsoTopY + (isChibi ? 5 : 8), skin, 2, 2);
    } else {
      const armH = isChibi ? 4 : 7;
      px(ctx, tx - 2, torsoTopY + 1 - step, tunicDark, 2, armH);
      px(ctx, tx - 2, torsoTopY + armH - step, skin, 2, 1);
      px(ctx, tx + torsoW, torsoTopY + 1 + step, tunicDark, 2, armH);
      px(ctx, tx + torsoW, torsoTopY + armH + step, skin, 2, 1);
    }

    if (slots.has("back") && dir === "up") {
      px(ctx, cx - 4, torsoTopY + 2, "#8C6239", 8, isChibi ? 5 : 8);
    }

    // 5) 頭部與動物化耳朵／鹿角
    if (isAnimalize) {
      if (sp === "rabbit") {
        px(ctx, hx + 2, headY - 5, skin, 3, 6); px(ctx, hx + headW - 5, headY - 5, skin, 3, 6);
      } else if (sp === "sambarDeer" && (app.fur?.deerSex || "male") === "male") {
        px(ctx, hx + 2, headY - 4, "#6E4427", 2, 4); px(ctx, hx + headW - 4, headY - 4, "#6E4427", 2, 4);
      } else if (sp === "fishOwl") {
        px(ctx, hx - 3, headY, skin, 4, 2); px(ctx, hx + headW - 1, headY, skin, 4, 2);
      } else {
        px(ctx, hx + 1, headY - 2, skin, 3, 3); px(ctx, hx + headW - 4, headY - 2, skin, 3, 3);
      }
    }

    drawSeamless(ctx, [[hx, headY + 1, headW, headH - 2], [hx + 1, headY, headW - 2, headH]], skin, null);

    // 6) 五官（正面與側面）
    if (dir === "down") {
      px(ctx, cx - 4, headY + 6, eyeCol, 2, isChibi ? 2 : 3);
      px(ctx, cx + 2, headY + 6, eyeCol, 2, isChibi ? 2 : 3);
      if (isAnimalize && sp === "fishOwl") px(ctx, cx - 1, headY + 8, "#475569", 2, 2);
      else if (isAnimalize) px(ctx, cx - 2, headY + 8, "#FFF8F0", 4, 2);
    } else if (dir === "left") {
      px(ctx, hx + 2, headY + 6, eyeCol, 2, isChibi ? 2 : 3);
      if (isAnimalize) px(ctx, hx, headY + 8, sp === "fishOwl" ? "#475569" : "#FFF8F0", 3, 2);
    }

    // 7) 頭髮（正面／側面／背面）
    if (!isBald) {
      if (dir === "up") {
        px(ctx, hx, headY, hair, headW, isLongHair ? headH + 4 : headH);
        px(ctx, hx + 2, headY + 1, hairLight, headW - 4, 2);
      } else {
        px(ctx, hx, headY, hair, headW, 4);
        px(ctx, hx + 2, headY + 1, hairLight, headW - 5, 1);
        if (hairStyle === "spiky") {
          px(ctx, hx + 2, headY - 2, hair, 3, 2); px(ctx, cx - 1, headY - 3, hair, 3, 3); px(ctx, hx + headW - 5, headY - 2, hair, 3, 2);
        } else if (hairStyle === "twintails") {
          px(ctx, hx - 3, headY + 3, hairDark, 3, 8); px(ctx, hx + headW, headY + 3, hairDark, 3, 8);
        } else if (dir === "left") {
          px(ctx, hx + headW - 4, headY + 3, hairDark, 4, isLongHair ? 10 : 6);
        }
      }
    }

    // 8) 裝備：探險帽
    if (slots.has("head")) {
      px(ctx, hx - 2, headY - 1, "#B69168", headW + 4, 2);
      px(ctx, hx + 1, headY - 4, "#C9A679", headW - 2, 3);
      px(ctx, hx + 1, headY - 2, "#2F5D50", headW - 2, 1);
    }

    global.PixelCore.applySpriteOutline(ctx, W, H, outline);
  }

  function renderAnimal(ctx, W, H, state, opts) {
    const { px, shadeHex, drawSeamless } = global.PixelCore;
    const isChibi = opts.style === "chibi";
    const dir = opts.dir || "down";
    const frame = opts.frame ?? 1;
    const step = frame === 0 ? -1 : (frame === 2 ? 1 : 0);

    const sp = state.identity?.species || "blackBear";
    const app = state.appearance || {};
    const spec = global.OVERWORLD_SPECIES[sp] || global.OVERWORLD_SPECIES.blackBear;
    const dim = isChibi ? spec.chibi : spec.rpg;

    const fur = app.fur?.color || spec.fur;
    const furLight = shadeHex(fur, 0.16, "warmLight");
    const furDark = shadeHex(fur, -0.22, "warmShadow");
    const furDeep = shadeHex(fur, -0.35, "coolShadow");
    const outline = spec.outline || "#34221B";

    const cx = 16;
    const footY = H - 3;

    // === 鳥類骨架：黃魚鴞（支援雛鳥／幼鳥／成鳥，移動時展翅拍動） ===
    if (spec.skeleton === "bird") {
      const stage = app.fur?.owlStage || "adult";
      const isChick = stage === "chick";
      const isAdult = stage === "adult";
      const oy = isChick ? (footY - 12 + (step !== 0 ? -1 : 0)) : (footY - dim.bh - 4 + (step === 0 ? 0 : -2));
      const bw = isChick ? 10 : dim.bw;
      const bh = isChick ? 10 : dim.bh;
      const bx = cx - Math.floor(bw / 2);

      // 身體一體
      const rects = [[bx, oy, bw, bh]];
      // 翅膀（移動幀展翅拍動）
      const flapY = step === -1 ? -2 : (step === 1 ? 1 : 0);
      if (dir === "left") {
        rects.push([bx + 3, oy + 3 + flapY, isChick ? 5 : 8, isChick ? 4 : 6]);
      } else {
        const wingW = isChick ? 3 : (step !== 0 ? 7 : 3);
        rects.push([bx - wingW + 1, oy + 3 + flapY, wingW, 5], [bx + bw - 1, oy + 3 + flapY, wingW, 5]);
      }
      if (isAdult) {
        if (dir === "left") rects.push([bx + 2, oy - 1, 5, 2]);
        else rects.push([bx - 2, oy, 4, 2], [bx + bw - 2, oy, 4, 2]);
      }
      drawSeamless(ctx, rects, fur, null);
      if (!isChick) {
        px(ctx, bx + 2, oy + 5, spec.belly, bw - 4, bh - 7);
        px(ctx, bx + 3, oy + 7, furDeep, 2, 2); px(ctx, bx + bw - 5, oy + 9, furDeep, 2, 2);
      }
      // 腳爪
      px(ctx, cx - 3, oy + bh, "#D6CEB8", 2, 2); px(ctx, cx + 1, oy + bh, "#D6CEB8", 2, 2);
      // 臉部
      if (dir === "down") {
        px(ctx, cx - 4, oy + 2, "#FACC15", 2, 2); px(ctx, cx + 2, oy + 2, "#FACC15", 2, 2);
        px(ctx, cx - 1, oy + 4, "#475569", 2, 2);
      } else if (dir === "left") {
        px(ctx, bx + 1, oy + 2, "#FACC15", 2, 2);
        px(ctx, bx - 1, oy + 4, "#475569", 2, 2);
      }
      global.PixelCore.applySpriteOutline(ctx, W, H, outline);
      return;
    }

    // === 四足骨架（黑熊／石虎／水鹿／兔子／狗狗 4 品種／貓咪） ===
    let bw = dim.bw, bh = dim.bh, lh = dim.lh, tailType = spec.tail;
    if (sp === "dog") {
      const m = global.getDogBreedMods(app.fur?.dogBreed || "standard");
      bw += m.bwAdd; bh += m.bhAdd; lh = Math.max(2, Math.round(lh * m.lhMul)); tailType = m.tail;
    }
    const bob = (spec.hop && step !== 0) ? -2 : (step !== 0 ? -1 : 0);
    const hasAntlers = spec.antlers && (app.fur?.deerSex || "male") === "male";
    const dogEar = app.fur?.dogEarStyle || "upright";

    if (dir === "left") {
      // 側面行走（右向由呼叫端水平翻轉）
      const bx = cx - Math.floor(bw / 2) + 1;
      const by = footY - lh - bh + bob;
      const headW = dim.headW, headH = dim.headH;
      const hx = bx - Math.floor(headW * 0.55);
      const hy = spec.longNeck ? by - headH - 2 : by - Math.floor(headH * 0.55);

      // 遠側雙腳
      px(ctx, bx + 2 - step * 2, by + bh - 1, furDeep, 3, lh + 1);
      px(ctx, bx + bw - 5 + step * 2, by + bh - 1, furDeep, 3, lh + 1);

      const rects = [[bx, by, bw, bh], [hx, hy, headW, headH]];
      if (spec.longNeck) rects.push([bx - 1, hy + headH - 2, 5, 7]);
      if (spec.hump) rects.push([bx + 2, by - 2, Math.floor(bw * 0.55), 3]);

      // 尾巴
      if (tailType === "stub" || tailType === "paleStub") rects.push([bx + bw - 1, by + 2, 3, 3]);
      else if (tailType === "pom") rects.push([bx + bw - 1, by + bh - 4, 3, 3]);
      else if (tailType === "longUp") rects.push([bx + bw - 1, by - 3 + (step === 0 ? 1 : 0), 3, 7]);
      else if (tailType === "curl") rects.push([bx + bw - 2, by - 2, 4, 4]);
      else if (tailType === "longFlat") rects.push([bx + bw - 1, by + 2, 5, 2]);
      else if (tailType === "bushy") rects.push([bx + bw - 1, by + 2, 5, 4]);

      // 耳朵
      if (spec.ear === "rabbit") rects.push([hx + 3, hy - 5, 3, 6]);
      else if (spec.ear === "deer") rects.push([hx + headW - 2, hy - 2, 4, 3]);
      else if (spec.ear === "dog") {
        if (dogEar === "upright" || dogEar === "rightUp") rects.push([hx + headW - 4, hy - 3, 3, 4]);
      } else {
        rects.push([hx + headW - 4, hy - 2, 3, 3]);
      }

      drawSeamless(ctx, rects, fur, null);

      // 近側雙腳
      px(ctx, bx + 1 + step * 2, by + bh - 1, fur, 3, lh + 1);
      px(ctx, bx + bw - 4 - step * 2, by + bh - 1, fur, 3, lh + 1);
      if (spec.pawCol) {
        px(ctx, bx + 1 + step * 2, by + bh + lh - 2, spec.pawCol, 3, 2);
        px(ctx, bx + bw - 4 - step * 2, by + bh + lh - 2, spec.pawCol, 3, 2);
      }

      // 垂耳、鹿角、斑紋與臉部
      if (spec.ear === "dog" && (dogEar === "floppy" || dogEar === "leftUp")) px(ctx, hx + headW - 4, hy + 2, furDark, 3, 5);
      if (hasAntlers) { px(ctx, hx + 4, hy - 5, "#6E4427", 2, 5); px(ctx, hx + 2, hy - 4, "#6E4427", 2, 1); }
      if (spec.spots) { px(ctx, bx + 4, by + 2, "#4A2C18", 2, 2); px(ctx, bx + 9, by + 3, "#4A2C18", 2, 2); }
      if (tailType === "pom" || tailType === "paleStub") px(ctx, bx + bw, by + (tailType === "pom" ? bh - 3 : 2), "#FFF8F0", 2, 2);
      px(ctx, bx + 2, by + 1, furLight, bw - 5, 1);
      px(ctx, hx, hy + headH - 3, spec.muzzle, 4, 2);
      px(ctx, hx + 2, hy + 2, "#0F172A", 2, 2);
    } else {
      // 正面（down）與背面（up）
      const fw = Math.max(9, dim.headW + 2);
      const fh = bh + 2;
      const fx = cx - Math.floor(fw / 2);
      const by = footY - lh - fh + bob;
      const hy = by - Math.floor(dim.headH * 0.65);

      const rects = [[fx, by, fw, fh], [cx - Math.floor(dim.headW / 2), hy, dim.headW, dim.headH]];
      if (spec.ear === "rabbit") {
        rects.push([cx - 4, hy - 5, 3, 6], [cx + 1, hy - 5, 3, 6]);
      } else if (spec.ear === "deer") {
        rects.push([cx - Math.floor(dim.headW / 2) - 3, hy + 1, 4, 2], [cx + Math.floor(dim.headW / 2) - 1, hy + 1, 4, 2]);
      } else if (spec.ear === "dog") {
        if (dogEar === "upright" || dogEar === "leftUp") rects.push([cx - 4, hy - 3, 3, 4]);
        if (dogEar === "upright" || dogEar === "rightUp") rects.push([cx + 1, hy - 3, 3, 4]);
      } else {
        rects.push([cx - 4, hy - 2, 3, 3], [cx + 1, hy - 2, 3, 3]);
      }

      drawSeamless(ctx, rects, fur, null);

      // 左右前腳交替踏步
      const lOff = step === -1 ? -1 : 0;
      const rOff = step === 1 ? -1 : 0;
      px(ctx, fx + 1, by + fh - 1 + lOff, furDark, 3, lh + 1);
      px(ctx, fx + fw - 4, by + fh - 1 + rOff, furDark, 3, lh + 1);
      if (spec.pawCol) {
        px(ctx, fx + 1, by + fh + lh - 2 + lOff, spec.pawCol, 3, 2);
        px(ctx, fx + fw - 4, by + fh + lh - 2 + rOff, spec.pawCol, 3, 2);
      }

      if (hasAntlers) {
        px(ctx, cx - 4, hy - 5, "#6E4427", 2, 5); px(ctx, cx - 6, hy - 4, "#6E4427", 2, 1);
        px(ctx, cx + 2, hy - 5, "#6E4427", 2, 5); px(ctx, cx + 4, hy - 4, "#6E4427", 2, 1);
      }

      if (dir === "down") {
        if (spec.chestV) {
          px(ctx, cx - 3, by + 3, "#F8FAFC", 2, 2); px(ctx, cx + 1, by + 3, "#F8FAFC", 2, 2); px(ctx, cx - 1, by + 5, "#F8FAFC", 2, 2);
        }
        px(ctx, cx - 2, hy + dim.headH - 3, spec.muzzle, 4, 2);
        px(ctx, cx - 3, hy + 2, "#0F172A", 2, 2); px(ctx, cx + 1, hy + 2, "#0F172A", 2, 2);
      } else {
        // 背面：顯示尾巴
        const tCol = (tailType === "pom" || tailType === "paleStub") ? "#FFF8F0" : furDark;
        px(ctx, cx - 1 + step, by + fh - 4, tCol, 3, tailType === "longUp" ? 6 : 3);
      }
    }

    global.PixelCore.applySpriteOutline(ctx, W, H, outline);
  }

  function render(targetCtx, state, opts = {}) {
    const style = opts.style === "rpg" ? "rpg" : "chibi";
    const dir = opts.dir || "down";
    const W = 32;
    const H = style === "rpg" ? 48 : 32;

    if (buf.width !== W || buf.height !== H) { buf.width = W; buf.height = H; }
    bctx.clearRect(0, 0, W, H);

    const drawDir = dir === "right" ? "left" : dir;
    const isAnimal = state?.identity?.characterType === "animal";
    if (isAnimal) renderAnimal(bctx, W, H, state, { ...opts, dir: drawDir, style });
    else renderHumanoid(bctx, W, H, state, { ...opts, dir: drawDir, style });

    const cw = targetCtx.canvas.width;
    const ch = targetCtx.canvas.height;
    targetCtx.clearRect(0, 0, cw, ch);
    targetCtx.imageSmoothingEnabled = false;

    const scale = Math.max(1, Math.floor(Math.min(cw / W, ch / H)));
    const dw = W * scale;
    const dh = H * scale;
    const dx = Math.floor((cw - dw) / 2);
    const dy = Math.floor((ch - dh) / 2);

    targetCtx.save();
    if (dir === "right") {
      targetCtx.translate(dx + dw, dy);
      targetCtx.scale(-1, 1);
      targetCtx.drawImage(buf, 0, 0, W, H, 0, 0, dw, dh);
    } else {
      targetCtx.drawImage(buf, 0, 0, W, H, dx, dy, dw, dh);
    }
    targetCtx.restore();
  }

  global.OverworldEngine = { render };
})(window);
