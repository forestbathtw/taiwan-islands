/* js/overworld-engine.js — 四向地圖行走小人與生物引擎（工坊小窗與未來地圖頁共用） */
(function (global) {
  const buf = document.createElement("canvas");
  const bctx = buf.getContext("2d");
  bctx.imageSmoothingEnabled = false;

  function drawMiniGrass(ctx, W, H, isRunning, tick) {
    const { px } = global.PixelCore;
    const gy = H - 4;
    px(ctx, 6, gy, "#6B8E4E", W - 12, 2);
    px(ctx, 4, gy + 1, "#5A7D3F", W - 8, 1);
    px(ctx, 7, gy + 2, "#8C6239", W - 14, 1);
    px(ctx, 9, gy + 3, "#6E4A28", W - 18, 1);
    const scroll = isRunning ? (tick * 2) % 16 : 0;
    px(ctx, 8 + ((2 + scroll) % 16), gy, "#F6E05E", 1, 1);
    px(ctx, 8 + ((11 + scroll) % 16), gy + 1, "#FFF5F5", 1, 1);
  }

  // 方案 C 休息特效：坐下為「· · ·」發呆點點；伏地休息為緩緩飄升小泡泡
  function drawRestEffect(ctx, mode, tick, anchorX, anchorY, scale = 1) {
    const { px } = global.PixelCore;
    const s = Math.max(1, Math.round(scale));
    if (mode === "sit") {
      const phase = tick % 9;
      const dots = [
        [anchorX - 4 * s, anchorY - (phase % 3 === 0 ? 1 : 0) * s, phase >= 0],
        [anchorX,         anchorY - (phase % 3 === 1 ? 1 : 0) * s, phase >= 3],
        [anchorX + 4 * s, anchorY - (phase % 3 === 2 ? 1 : 0) * s, phase >= 6]
      ];
      for (const [dx, dy, on] of dots) {
        if (!on) continue;
        px(ctx, dx, dy, "#475569", s, s);
      }
      return;
    }

    if (mode === "crouch") {
      const p = tick % 8;
      // 泡泡 1：小氣泡緩升
      const b1y = anchorY - Math.floor(p * 0.7) * s;
      const b1x = anchorX + (p % 2 === 0 ? 0 : 1) * s;
      px(ctx, b1x, b1y, "#93C5FD", s * 2, s * 2);
      px(ctx, b1x, b1y, "#EFF6FF", s, s);

      // 泡泡 2：較大氣泡錯開上升
      const p2 = (p + 4) % 8;
      const b2y = anchorY - (3 + Math.floor(p2 * 0.75)) * s;
      const b2x = anchorX + (4 + (p2 % 2 === 0 ? 1 : 0)) * s;
      px(ctx, b2x, b2y, "#BAE6FD", s * 2, s * 2);
      px(ctx, b2x, b2y, "#FFFFFF", s, s);
    }
  }

  function renderHumanoid(ctx, W, H, state, opts) {
    const { px, shadeHex, drawSeamless } = global.PixelCore;
    const isChibi = opts.style === "chibi";
    const dir = opts.dir || "down";
    const pose = opts.pose || "stand";
    const tick = opts.tick || 0;
    const isJump = pose === "jump";
    const isCrouch = pose === "crouch";
    const isSit = pose === "sit";
    const isWave = pose === "wave";
    const isMoving = pose === "stand" || pose === "stride";
    const frame = isMoving ? (opts.frame ?? 1) : 1;
    const step = frame === 0 ? -1 : (frame === 2 ? 1 : 0);
    const restBreath = (isCrouch || isSit) ? ((tick % 6 >= 3) ? 1 : 0) : 0;
    const bob = isJump ? -3 : (isCrouch ? 3 : (isSit ? 2 : (step !== 0 ? -1 : 0))) + restBreath;

    const id = state.identity || {};
    const app = state.appearance || {};
    const hum = state.body?.humanoid || {};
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
    const eyeCol = app.eyes?.color || "#2C3E50";
    const hasEyepatch = app.markings?.specialMark === "eyepatch";

    const tunic = isFemale ? "#4E8969" : "#256396";
    const tunicDark = shadeHex(tunic, -0.24, "coolShadow");
    const cape = isFemale ? "#C96045" : "#A82A2A";
    const pants = isFemale ? "#C98A63" : "#D6C5A3";
    const boot = "#6E4427";

    const slots = new Set((opts.equipmentSlots || []).filter(s => s && s.items).map(s => String(s.slot_type).toLowerCase()));
    const hairStyle = app.hair?.style || "shortCrop";

    const hDelta = Math.round(((Number(hum.height) || 1) - 1) * 8);
    const shDelta = Math.round(((Number(hum.shoulderWidth) || 1) - 1) * 4);
    const legDelta = Math.round(((Number(hum.legLength) || 1) - 1) * 4);
    const muscleAdd = (Number(hum.muscleLevel) || 20) >= 65 ? 1 : 0;

    const cx = 16;
    const footY = H - 3 + (isJump ? -3 : 0);
    const legH = Math.max(2, (isChibi ? 4 : 9) + legDelta + Math.round(hDelta * 0.5) - (isCrouch ? 3 : (isSit ? 2 : 0)));
    const torsoH = Math.max(5, (isChibi ? 7 : 12) + Math.round(hDelta * 0.5) - (isCrouch ? 1 : 0));
    const headW = 14;
    const headH = 12;
    const torsoW = Math.max(7, (dir === "left" ? (isChibi ? 8 : 9) : (isChibi ? 10 : 12)) + shDelta + muscleAdd * 2);

    const legTopY = footY - legH;
    const torsoTopY = legTopY - torsoH + (isJump ? 0 : bob);
    const headY = torsoTopY - headH + 1;
    const hx = cx - Math.floor(headW / 2);
    const tx = cx - Math.floor(torsoW / 2);

    // 1) 後髮層
    const isLongBack = ["longStraight", "longWavy", "himeCut", "wolfCut"].includes(hairStyle);
    if (isLongBack && dir !== "up") {
      px(ctx, hx - 1, headY + 4, hairDark, headW + 2, isChibi ? 10 : 14);
    } else if (hairStyle === "bobCut" && dir !== "up") {
      px(ctx, hx - 1, headY + 4, hairDark, headW + 2, 8);
    } else if (hairStyle === "highPonytail") {
      px(ctx, hx + headW + 1, headY - 1 + step, hair, 3, 9);
      px(ctx, hx + headW, headY + 1, "#C9684B", 1, 2);
    } else if (hairStyle === "lowPonytail") {
      px(ctx, hx + headW + 1, headY + 6 + step, hair, 3, 8);
      px(ctx, hx + headW, headY + 7, "#C9684B", 1, 2);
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

    // 3) 雙腿與靴子
    const jumpSpread = isJump ? 1 : 0;
    if (dir === "left") {
      px(ctx, cx - 2 - step * 2, legTopY, pants, 3, legH - 1);
      px(ctx, cx - 2 - step * 2, footY - 2, boot, 3, 2);
      px(ctx, cx - 1 + step * 2, legTopY, pants, 3, legH - 1);
      px(ctx, cx - 2 + step * 2, footY - 2, boot, 4, 2);
    } else {
      const lOff = step === -1 ? -1 : 0;
      const rOff = step === 1 ? -1 : 0;
      const lw = (isChibi ? 3 : 4) + muscleAdd;
      px(ctx, cx - lw - 1 - jumpSpread, legTopY + lOff, pants, lw, legH - 1);
      px(ctx, cx - lw - 1 - jumpSpread, footY - 2 + lOff, boot, lw, 2);
      px(ctx, cx + 1 + jumpSpread, legTopY + rOff, pants, lw, legH - 1);
      px(ctx, cx + 1 + jumpSpread, footY - 2 + rOff, boot, lw, 2);
    }

    // 4) 軀幹與手臂
    if (dir === "up") {
      px(ctx, tx - 1, torsoTopY + 1, cape, torsoW + 2, torsoH);
    } else {
      px(ctx, tx, torsoTopY, tunic, torsoW, torsoH);
      px(ctx, tx, torsoTopY, cape, torsoW, 2);
      px(ctx, tx, legTopY - 2, "#4A2C18", torsoW, 1);
      px(ctx, cx - 1, legTopY - 2, "#F6E05E", 2, 1);
    }

    const armW = 2 + muscleAdd;
    const armH = isChibi ? 4 : 7;
    if (isJump && dir !== "left") {
      px(ctx, tx - armW - 1, torsoTopY - 2, tunicDark, armW, 3);
      px(ctx, tx - armW - 2, torsoTopY - 4, skin, armW, 2);
      px(ctx, tx + torsoW + 1, torsoTopY - 2, tunicDark, armW, 3);
      px(ctx, tx + torsoW + 2, torsoTopY - 4, skin, armW, 2);
    } else if (dir === "left") {
      px(ctx, cx - 1 - step, torsoTopY + 2, tunicDark, 3, armH);
      px(ctx, cx - 1 - step, torsoTopY + armH + 1, skin, 2, 2);
    } else {
      px(ctx, tx - armW, torsoTopY + 1 - step, tunicDark, armW, armH);
      px(ctx, tx - armW, torsoTopY + armH - step, skin, armW, 1);
      if (isWave) {
        const wOff = tick % 2;
        px(ctx, tx + torsoW, torsoTopY + 1, tunicDark, 2, 2);
        px(ctx, tx + torsoW + 1 + wOff, torsoTopY - 3, skin, 2, 4);
      } else {
        px(ctx, tx + torsoW, torsoTopY + 1 + step, tunicDark, armW, armH);
        px(ctx, tx + torsoW, torsoTopY + armH + step, skin, armW, 1);
      }
    }

    if (slots.has("back") && dir === "up") {
      px(ctx, cx - 4, torsoTopY + 2, "#8C6239", 8, isChibi ? 5 : 8);
    }

    // 5) 頭部
    drawSeamless(ctx, [
      [hx + 2, headY, headW - 4, headH],
      [hx + 1, headY + 1, headW - 2, headH - 2],
      [hx, headY + 2, headW, headH - 4]
    ], skin, null);

    // 6) 五官與眼罩（動物化伏地休息閉眼）
    if (dir === "down") {
      if (isAnimalize && isCrouch) {
        px(ctx, cx - 4, headY + 7, outline, 2, 1);
        if (!hasEyepatch) px(ctx, cx + 2, headY + 7, outline, 2, 1);
      } else {
        px(ctx, cx - 4, headY + 6, eyeCol, 2, isChibi ? 2 : 3);
        if (hasEyepatch) {
          px(ctx, cx + 1, headY + 5, "#1E1B18", 4, 3);
          px(ctx, cx, headY + 5, "#1E1B18", 1, 1);
        } else {
          px(ctx, cx + 2, headY + 6, eyeCol, 2, isChibi ? 2 : 3);
        }
      }
      if (isAnimalize && sp === "fishOwl") px(ctx, cx - 1, headY + 8, "#475569", 2, 2);
      else if (isAnimalize) px(ctx, cx - 2, headY + 8, "#FFF8F0", 4, 2);
    } else if (dir === "left") {
      if (isAnimalize && isCrouch) px(ctx, hx + 2, headY + 7, outline, 2, 1);
      else px(ctx, hx + 2, headY + 6, eyeCol, 2, isChibi ? 2 : 3);
      if (isAnimalize) px(ctx, hx, headY + 8, sp === "fishOwl" ? "#475569" : "#FFF8F0", 3, 2);
    }

    // 7) 18 款髮型
    if (hairStyle === "fullBald") {
      // 全光頭
    } else if (hairStyle === "stubbleBald") {
      px(ctx, hx + 2, headY + 1, "#94A3B8", headW - 4, dir === "up" ? headH - 2 : 2);
      px(ctx, hx + 1, headY + 2, "#94A3B8", headW - 2, dir === "up" ? headH - 4 : 1);
    } else if (dir === "up") {
      px(ctx, hx + 1, headY, hair, headW - 2, isLongBack ? headH + 4 : headH);
      px(ctx, hx, headY + 2, hair, headW, headH - 3);
      px(ctx, hx + 2, headY + 1, hairLight, headW - 4, 2);
      if (hairStyle === "twintails") {
        px(ctx, hx - 1, headY + 5, "#C9684B", 1, 2);
        px(ctx, hx + headW, headY + 5, "#C9684B", 1, 2);
        px(ctx, hx - 4, headY + 5 + step, hairDark, 2, 7);
        px(ctx, hx + headW + 2, headY + 5 - step, hairDark, 2, 7);
      }
    } else {
      px(ctx, hx + 1, headY, hair, headW - 2, 4);
      px(ctx, hx, headY + 1, hair, headW, 3);
      px(ctx, hx + 2, headY + 1, hairLight, headW - 5, 1);

      if (hairStyle === "buzzCut") {
        px(ctx, hx + 1, headY + 3, skin, headW - 2, 1);
      } else if (hairStyle === "spiky") {
        px(ctx, hx + 1, headY - 2, hair, 3, 2);
        px(ctx, cx - 1, headY - 3, hair, 3, 3);
        px(ctx, hx + headW - 4, headY - 2, hair, 3, 2);
        px(ctx, hx - 1, headY, hairDark, 2, 2);
        px(ctx, hx + headW - 1, headY, hairDark, 2, 2);
      } else if (hairStyle === "curlyFluff") {
        px(ctx, hx - 1, headY - 1, hair, headW + 2, 5);
        px(ctx, hx + 2, headY, hairLight, 3, 1); px(ctx, hx + 7, headY, hairLight, 3, 1);
      } else if (hairStyle === "bowlCut") {
        px(ctx, hx - 1, headY + 2, hair, headW + 2, 3);
      } else if (hairStyle === "sidePart") {
        px(ctx, hx + 1, headY + 3, hair, 7, 2);
      } else if (hairStyle === "commaBangs") {
        px(ctx, hx + 1, headY + 3, hair, 5, 2); px(ctx, hx + 4, headY + 4, hairDark, 2, 1);
      } else if (hairStyle === "centerPart") {
        px(ctx, hx + 1, headY + 3, hair, 4, 2); px(ctx, hx + headW - 5, headY + 3, hair, 4, 2);
      } else if (hairStyle === "himeCut") {
        px(ctx, hx, headY + 3, hair, headW, 2);
        px(ctx, hx - 1, headY + 4, hairDark, 2, 6); px(ctx, hx + headW - 1, headY + 4, hairDark, 2, 6);
      } else if (hairStyle === "bobCut" || hairStyle === "wolfCut") {
        px(ctx, hx - 1, headY + 3, hairDark, 2, 7); px(ctx, hx + headW - 1, headY + 3, hairDark, 2, 7);
      } else if (hairStyle === "longStraight" || hairStyle === "longWavy") {
        px(ctx, hx - 1, headY + 3, hair, 2, 6); px(ctx, hx + headW - 1, headY + 3, hair, 2, 6);
      } else if (hairStyle === "twintails") {
        px(ctx, hx - 1, headY + 5, "#C9684B", 1, 2);
        px(ctx, hx + headW, headY + 5, "#C9684B", 1, 2);
        px(ctx, hx - 4, headY + 5 + step, hairDark, 2, 7);
        px(ctx, hx + headW + 2, headY + 5 - step, hairDark, 2, 7);
      }
      if (dir === "left" && isLongBack) {
        px(ctx, hx + headW - 3, headY + 3, hairDark, 3, 9);
      }
    }

    // 8) 動物化耳朵與公鹿分枝鹿角
    if (isAnimalize) {
      if (sp === "rabbit") {
        px(ctx, hx + 2, headY - 5, skin, 3, 6); px(ctx, hx + headW - 5, headY - 5, skin, 3, 6);
      } else if (sp === "sambarDeer") {
        px(ctx, hx - 3, headY + 2, skin, 3, 2); px(ctx, hx + headW, headY + 2, skin, 3, 2);
        if ((app.fur?.deerSex || "male") === "male") {
          px(ctx, hx + 2, headY - 5, "#6E4427", 2, 6); px(ctx, hx, headY - 4, "#6E4427", 2, 1);
          px(ctx, hx + headW - 4, headY - 5, "#6E4427", 2, 6); px(ctx, hx + headW - 2, headY - 4, "#6E4427", 2, 1);
        }
      } else if (sp === "fishOwl") {
        const owlStage = app.fur?.owlStage || "adult";
        if (owlStage === "adult") {
          px(ctx, hx - 3, headY, skin, 4, 2); px(ctx, hx + headW - 1, headY, skin, 4, 2);
        } else if (owlStage === "juvenile") {
          px(ctx, hx - 1, headY, skin, 2, 2); px(ctx, hx + headW - 1, headY, skin, 2, 2);
        }
      } else if (sp === "dog") {
        const dogEar = app.fur?.dogEarStyle || "upright";
        const leftUp = dogEar === "upright" || dogEar === "leftUp";
        const rightUp = dogEar === "upright" || dogEar === "rightUp";
        if (leftUp) px(ctx, hx + 1, headY - 3, skin, 3, 4);
        else px(ctx, hx - 2, headY + 3, skinDark, 2, 6);
        if (rightUp) px(ctx, hx + headW - 4, headY - 3, skin, 3, 4);
        else px(ctx, hx + headW, headY + 3, skinDark, 2, 6);
      } else {
        px(ctx, hx + 1, headY - 2, skin, 3, 3); px(ctx, hx + headW - 4, headY - 2, skin, 3, 3);
      }
    }

    // 9) 裝備：探險帽
    if (slots.has("head")) {
      px(ctx, hx - 2, headY - 1, "#B69168", headW + 4, 2);
      px(ctx, hx + 1, headY - 4, "#C9A679", headW - 2, 3);
      px(ctx, hx + 1, headY - 2, "#2F5D50", headW - 2, 1);
    }

    global.PixelCore.applySpriteOutline(ctx, W, H, outline);

    // 10) 動物化休息特效（方案 C）
    if (isAnimalize && (isCrouch || isSit)) {
      drawRestEffect(ctx, isCrouch ? "crouch" : "sit", tick, hx + headW + 1, headY - 1, 1);
    }
  }

  function renderAnimal(ctx, W, H, state, opts) {
    const { px, shadeHex, drawSeamless } = global.PixelCore;
    const isChibi = opts.style === "chibi";
    const dir = opts.dir || "down";
    const pose = opts.pose || "stand";
    const tick = opts.tick || 0;
    const isCrouch = pose === "crouch";
    const isSit = pose === "sit";
    const isJump = pose === "jump";
    const isMoving = !isCrouch && !isSit;
    const frame = isMoving ? (opts.frame ?? 1) : 1;
    const step = frame === 0 ? -1 : (frame === 2 ? 1 : 0);
    const restBreath = (isCrouch || isSit) ? ((tick % 6 >= 3) ? 1 : 0) : 0;

    const sp = state.identity?.species || "blackBear";
    const app = state.appearance || {};
    const spec = global.OVERWORLD_SPECIES[sp] || global.OVERWORLD_SPECIES.blackBear;
    const dim = isChibi ? spec.chibi : spec.rpg;

    const fur = app.fur?.color || spec.fur;
    const furLight = shadeHex(fur, 0.16, "warmLight");
    const furDark = shadeHex(fur, -0.22, "warmShadow");
    const furDeep = shadeHex(fur, -0.35, "coolShadow");
    const outline = spec.outline || "#34221B";

    const coatMode = (sp === "cat" || sp === "dog") ? (app.fur?.coatPattern || "single") : "single";
    const coatZone = app.fur?.coatZone || "saddle";
    const hasSocks = (coatMode === "bicolor" || coatMode === "tricolor") && coatZone === "chestBelly";

    const cx = 16;
    const footY = H - 3 + (isJump ? -4 : 0);

    // 伏地休息（團起趴睡＋呼吸微起伏＋方案 C 氣泡）
    if (isCrouch) {
      const cy = H - 11 + restBreath;
      drawSeamless(ctx, [[9, cy, 14, 7 - restBreath], [11, cy - 2, 10, 6]], fur, null);
      px(ctx, 12, cy - 1, furLight, 6, 2);
      if (coatMode !== "single") px(ctx, 12, cy + 2, "#FFF8F0", 8, 3);
      if (coatMode === "tricolor") px(ctx, 14, cy + 1, "#2B2827", 4, 2);
      if (dir !== "up") {
        px(ctx, 12, cy + 2, outline, 2, 1);
        px(ctx, 18, cy + 2, outline, 2, 1);
      }
      global.PixelCore.applySpriteOutline(ctx, W, H, outline);
      drawRestEffect(ctx, "crouch", tick, 21, cy - 5, 1);
      return;
    }

    // 鳥類骨架：黃魚鴞（支援雛鳥／幼鳥／成鳥三階段＋坐下發呆點點）
    if (spec.skeleton === "bird") {
      const stage = app.fur?.owlStage || "adult";
      const isChick = stage === "chick";
      const isJuvenile = stage === "juvenile";
      const isAdult = stage === "adult";

      const oy = isChick
        ? (footY - 10 + (isSit ? restBreath : (step !== 0 ? -1 : 0)))
        : (footY - dim.bh - 3 + (isJump ? -2 : (isSit ? 1 + restBreath : (step === 0 ? 0 : -2))));
      const bw = isChick ? 9 : (isJuvenile ? Math.max(10, dim.bw - 1) : dim.bw);
      const bh = isChick ? 8 : (isJuvenile ? Math.max(10, dim.bh - 2) : dim.bh);
      const bx = cx - Math.floor(bw / 2);

      const rects = [[bx, oy, bw, bh]];
      const flapY = isJump ? -3 : (step === -1 ? -2 : (step === 1 ? 1 : 0));
      if (dir === "left") {
        rects.push([bx + 3, oy + 3 + flapY, isChick ? 4 : 7, isChick ? 3 : 5]);
      } else {
        const wingW = isChick ? 2 : ((step !== 0 || isJump) ? 6 : 3);
        rects.push([bx - wingW + 1, oy + 3 + flapY, wingW, 4], [bx + bw - 1, oy + 3 + flapY, wingW, 4]);
      }
      if (isAdult) {
        if (dir === "left") rects.push([bx + 2, oy - 1, 5, 2]);
        else rects.push([bx - 3, oy, 4, 2], [bx + bw - 1, oy, 4, 2]);
      } else if (isJuvenile) {
        if (dir === "left") rects.push([bx + 3, oy, 3, 1]);
        else rects.push([bx - 1, oy, 2, 1], [bx + bw - 1, oy, 2, 1]);
      }
      drawSeamless(ctx, rects, fur, null);
      if (!isChick) {
        px(ctx, bx + 2, oy + 5, spec.belly, bw - 4, Math.max(2, bh - 7));
        if (isAdult) {
          px(ctx, bx + 3, oy + 7, furDeep, 2, 2);
          px(ctx, bx + bw - 5, oy + 8, furDeep, 2, 2);
        }
      }
      px(ctx, cx - 3, oy + bh, "#D6CEB8", 2, 2);
      px(ctx, cx + 1, oy + bh, "#D6CEB8", 2, 2);
      if (dir === "down") {
        px(ctx, cx - 4, oy + 2, "#FACC15", 2, 2);
        px(ctx, cx + 2, oy + 2, "#FACC15", 2, 2);
        px(ctx, cx - 1, oy + 4, "#475569", 2, 2);
      } else if (dir === "left") {
        px(ctx, bx + 1, oy + 2, "#FACC15", 2, 2);
        px(ctx, bx - 1, oy + 4, "#475569", 2, 2);
      }
      global.PixelCore.applySpriteOutline(ctx, W, H, outline);
      if (isSit) drawRestEffect(ctx, "sit", tick, cx + 5, oy - 3, 1);
      return;
    }

    // 四足骨架
    let bw = dim.bw, bh = dim.bh, lh = isSit ? Math.max(2, Math.floor(dim.lh * 0.5)) : dim.lh, tailType = spec.tail;
    if (sp === "dog") {
      const m = global.getDogBreedMods(app.fur?.dogBreed || "standard");
      bw += m.bwAdd; bh += m.bhAdd; lh = Math.max(2, Math.round(lh * m.lhMul)); tailType = m.tail;
    }
    const bob = isJump ? -2 : (isSit ? restBreath : ((spec.hop && step !== 0) ? -2 : (step !== 0 ? -1 : 0)));
    const tailSway = isSit ? (tick % 4 < 2 ? 0 : 1) : (step === 0 ? 1 : 0);
    const hasAntlers = spec.antlers && (app.fur?.deerSex || "male") === "male";
    const dogEar = app.fur?.dogEarStyle || "upright";

    if (dir === "left") {
      const bx = cx - Math.floor(bw / 2) + 1;
      const by = footY - lh - bh + bob;
      const headW = dim.headW, headH = dim.headH;
      const hx = bx - Math.floor(headW * 0.55);
      const hy = spec.longNeck ? by - headH - 2 : by - Math.floor(headH * 0.55);

      px(ctx, bx + 2 - step * 2, by + bh - 1, furDeep, 3, lh + 1);
      px(ctx, bx + bw - 5 + step * 2, by + bh - 1, furDeep, 3, lh + 1);

      const rects = [[bx, by, bw, bh], [hx, hy, headW, headH]];
      if (spec.longNeck) rects.push([bx - 1, hy + headH - 2, 5, 7]);
      if (spec.hump) rects.push([bx + 2, by - 2, Math.floor(bw * 0.55), 3]);

      if (tailType === "stub" || tailType === "paleStub") rects.push([bx + bw - 1, by + 2, 3, 3]);
      else if (tailType === "pom") rects.push([bx + bw - 1, by + bh - 4, 3, 3]);
      else if (tailType === "longUp") rects.push([bx + bw - 1, by - 3 + tailSway, 3, 7]);
      else if (tailType === "curl") rects.push([bx + bw - 2, by - 2 + tailSway, 4, 4]);
      else if (tailType === "longFlat") rects.push([bx + bw - 1, by + 2 + tailSway, 5, 2]);
      else if (tailType === "bushy") rects.push([bx + bw - 1, by + 2 + tailSway, 5, 4]);

      if (spec.ear === "rabbit") rects.push([hx + 3, hy - 5, 3, 6]);
      else if (spec.ear === "deer") rects.push([hx + headW - 2, hy - 2, 4, 3]);
      else if (spec.ear === "dog") {
        if (dogEar === "upright" || dogEar === "rightUp") rects.push([hx + headW - 4, hy - 3, 3, 4]);
      } else rects.push([hx + headW - 4, hy - 2, 3, 3]);

      drawSeamless(ctx, rects, fur, null);

      if (coatMode === "bicolor" || coatMode === "tricolor") {
        if (coatZone === "saddle") px(ctx, bx + 1, by + bh - 3, "#FFF8F0", bw - 2, 3);
        else if (coatZone === "chestBelly") { px(ctx, bx, by + 2, "#FFF8F0", 4, bh - 2); px(ctx, bx + 1, by + bh - 3, "#FFF8F0", bw - 2, 3); }
        else { px(ctx, bx + 2, by + 1, "#FFF8F0", 4, 3); px(ctx, bx + bw - 6, by + 3, "#FFF8F0", 4, 3); }
        if (coatMode === "tricolor") px(ctx, bx + 4, by + 1, "#2B2827", 5, 3);
      }

      px(ctx, bx + 1 + step * 2, by + bh - 1, fur, 3, lh + 1);
      px(ctx, bx + bw - 4 - step * 2, by + bh - 1, fur, 3, lh + 1);
      if (hasSocks) {
        px(ctx, bx + 1 + step * 2, by + bh + lh - 2, "#FFF8F0", 3, 2);
        px(ctx, bx + bw - 4 - step * 2, by + bh + lh - 2, "#FFF8F0", 3, 2);
      } else if (spec.pawCol) {
        px(ctx, bx + 1 + step * 2, by + bh + lh - 2, spec.pawCol, 3, 2);
        px(ctx, bx + bw - 4 - step * 2, by + bh + lh - 2, spec.pawCol, 3, 2);
      }

      if (spec.ear === "dog" && (dogEar === "floppy" || dogEar === "leftUp")) px(ctx, hx + headW - 4, hy + 2, furDark, 3, 5);
      if (hasAntlers) { px(ctx, hx + 4, hy - 5, "#6E4427", 2, 5); px(ctx, hx + 2, hy - 4, "#6E4427", 2, 1); }
      if (spec.spots) { px(ctx, bx + 4, by + 2, "#4A2C18", 2, 2); px(ctx, bx + 9, by + 3, "#4A2C18", 2, 2); }
      if (tailType === "pom" || tailType === "paleStub") px(ctx, bx + bw, by + (tailType === "pom" ? bh - 3 : 2), "#FFF8F0", 2, 2);
      px(ctx, bx + 2, by + 1, furLight, bw - 5, 1);
      px(ctx, hx, hy + headH - 3, spec.muzzle, 4, 2);
      px(ctx, hx + 2, hy + 2, "#0F172A", 2, 2);

      global.PixelCore.applySpriteOutline(ctx, W, H, outline);
      if (isSit) drawRestEffect(ctx, "sit", tick, hx + 4, hy - 4, 1);
      return;
    }

    const fw = Math.max(9, dim.headW + 2);
    const fh = bh + 2;
    const fx = cx - Math.floor(fw / 2);
    const by = footY - lh - fh + bob;
    const hy = by - Math.floor(dim.headH * 0.65);

    const rects = [[fx, by, fw, fh], [cx - Math.floor(dim.headW / 2), hy, dim.headW, dim.headH]];
    if (spec.ear === "rabbit") rects.push([cx - 4, hy - 5, 3, 6], [cx + 1, hy - 5, 3, 6]);
    else if (spec.ear === "deer") rects.push([cx - Math.floor(dim.headW / 2) - 3, hy + 1, 4, 2], [cx + Math.floor(dim.headW / 2) - 1, hy + 1, 4, 2]);
    else if (spec.ear === "dog") {
      if (dogEar === "upright" || dogEar === "leftUp") rects.push([cx - 4, hy - 3, 3, 4]);
      if (dogEar === "upright" || dogEar === "rightUp") rects.push([cx + 1, hy - 3, 3, 4]);
    } else rects.push([cx - 4, hy - 2, 3, 3], [cx + 1, hy - 2, 3, 3]);

    drawSeamless(ctx, rects, fur, null);

    if (coatMode === "bicolor" || coatMode === "tricolor") {
      if (dir === "down" && (coatZone === "chestBelly" || coatZone === "saddle")) {
        px(ctx, fx + 2, by + 2, "#FFF8F0", fw - 4, fh - 3);
      } else if (coatZone === "maskPatch") {
        px(ctx, fx + 1, by + 2, "#FFF8F0", 4, 4);
      }
      if (coatMode === "tricolor") px(ctx, fx + fw - 5, by + 1, "#2B2827", 4, 4);
    }

    const lOff = step === -1 ? -1 : 0;
    const rOff = step === 1 ? -1 : 0;
    px(ctx, fx + 1, by + fh - 1 + lOff, furDark, 3, lh + 1);
    px(ctx, fx + fw - 4, by + fh - 1 + rOff, furDark, 3, lh + 1);
    if (hasSocks) {
      px(ctx, fx + 1, by + fh + lh - 2 + lOff, "#FFF8F0", 3, 2);
      px(ctx, fx + fw - 4, by + fh + lh - 2 + rOff, "#FFF8F0", 3, 2);
    } else if (spec.pawCol) {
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
      const tCol = (tailType === "pom" || tailType === "paleStub") ? "#FFF8F0" : furDark;
      px(ctx, cx - 1 + (isSit ? tailSway : step), by + fh - 4, tCol, 3, tailType === "longUp" ? 6 : 3);
    }

    global.PixelCore.applySpriteOutline(ctx, W, H, outline);
    if (isSit) drawRestEffect(ctx, "sit", tick, cx + 6, hy - 4, 1);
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

    if (opts.showGrass) {
      drawMiniGrass(bctx, W, H, opts.isRunningGrass, opts.tick || 0);
    }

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
    const dy = ch - dh;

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
