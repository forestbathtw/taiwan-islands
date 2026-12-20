/* js/avatar-renderer.js — 獨立 64×64 像素角色立繪渲染器（供外觀工坊、裝備箱與人物主頁共用，無 DOM 副作用） */
(function (global) {
  const ANIMAL_META = {
    blackBear:  { label: "台灣黑熊", fur: "#2B2827", muzzle: "#C69C72", belly: "#3A3533" },
    leopardCat: { label: "石虎",     fur: "#D99B52", muzzle: "#FFF8F0", belly: "#FFF8F0" },
    sambarDeer: { label: "台灣水鹿", fur: "#8C5A32", muzzle: "#EBD4B8", belly: "#F5E6D3" },
    fishOwl:    { label: "黃魚鴞",   fur: "#B8844A", muzzle: "#E8DFD3", belly: "#D9B382" },
    rabbit:     { label: "兔子",     fur: "#C99A6B", muzzle: "#FFF8F0", belly: "#FFF3E5" },
    dog:        { label: "狗狗",     fur: "#C99A6B", muzzle: "#FFF8F0", belly: "#FFF3DF" },
    cat:        { label: "貓咪",     fur: "#F28C38", muzzle: "#FFF8F0", belly: "#FFF3E5" }
  };

  function getAnimalMeta(sp) {
    return ANIMAL_META[sp] || ANIMAL_META.blackBear;
  }

  const BACK_HIDE_EAR_HAIRS = new Set([
    "longStraight", "longWavy", "bobCut", "himeCut", "wolfCut", "bowlCut"
  ]);

  function toFiniteNumber(val, fallback) {
    if (val === null || val === undefined || val === "") return fallback;
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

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

  function normalizeState(rawAppearance) {
    const raw = (rawAppearance && typeof rawAppearance === "object") ? rawAppearance : {};
    const inner = (raw.appearance && typeof raw.appearance === "object") ? raw.appearance : raw;
    const id = raw.identity || inner.identity || {};
    const mode = id.characterType || raw.characterMode || inner.characterMode || "male";
    const species = ANIMAL_META[id.species || raw.species || inner.species]
      ? (id.species || raw.species || inner.species)
      : "blackBear";

    const furSrc = inner.fur || raw.fur || {};
    const hairSrc = inner.hair || raw.hair || {};
    const skinSrc = inner.skin || raw.skin || {};
    const eyesSrc = inner.eyes || raw.eyes || {};
    const browsSrc = inner.eyebrows || raw.eyebrows || {};
    const noseSrc = inner.nose || raw.nose || {};
    const mouthSrc = inner.mouth || raw.mouth || {};
    const faceSrc = inner.face || raw.face || {};
    const marksSrc = inner.markings || raw.markings || {};
    const bodySrc = raw.body || inner.body || {};

    return {
      identity: {
        species,
        characterType: mode,
        gender: mode === "female" ? "female" : "male"
      },
      appearance: {
        face: { shape: faceSrc.shape || "oval" },
        eyes: { shape: eyesSrc.shape || "round", color: eyesSrc.color || "#2C3E50" },
        eyebrows: { shape: browsSrc.shape || "natural" },
        nose: { shape: noseSrc.shape || "small" },
        mouth: { shape: mouthSrc.shape || "smile" },
        hair: { style: hairSrc.style || "shortCrop", color: hairSrc.color || "#3A322C" },
        skin: { color: skinSrc.color || "#F3D2B3" },
        fur: {
          color: furSrc.color || raw.furColor || inner.furColor || getAnimalMeta(species).fur,
          coatPattern: furSrc.coatPattern || "single",
          coatZone: furSrc.coatZone || "saddle",
          dogBreed: furSrc.dogBreed || "standard",
          dogEarStyle: furSrc.dogEarStyle || "upright",
          deerSex: furSrc.deerSex || "male",
          owlStage: furSrc.owlStage || "adult"
        },
        markings: { specialMark: marksSrc.specialMark || "none" },
        animalHiddenGear: raw.animalHiddenGear || inner.animalHiddenGear || {}
      },
      body: {
        humanoid: bodySrc.humanoid || { height: 1, shoulderWidth: 1, armLength: 1, legLength: 1, muscleLevel: 20 },
        animal: bodySrc.animal || { scale: 1 }
      },
      animation: raw.animation || inner.animation || { current: "stand" },
      camera: raw.camera || inner.camera || { view: "front", zoom: "full" }
    };
  }

  const offCanvas = document.createElement("canvas");
  offCanvas.width = 64;
  offCanvas.height = 64;
  const offCtx = offCanvas.getContext("2d");
  offCtx.imageSmoothingEnabled = false;

  const spriteCanvas = document.createElement("canvas");
  spriteCanvas.width = 64;
  spriteCanvas.height = 64;
  const spriteCtx = spriteCanvas.getContext("2d");
  spriteCtx.imageSmoothingEnabled = false;

  let activeCtx = offCtx;
  function px(x, y, col, w = 1, h = 1) {
    activeCtx.fillStyle = col;
    activeCtx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawRoundedBox(x, y, w, h, fill, outline) {
    if (w < 3 || h < 3) { px(x, y, outline, w, h); return; }
    px(x + 1, y, outline, w - 2, 1);
    px(x + 1, y + h - 1, outline, w - 2, 1);
    px(x, y + 1, outline, 1, h - 2);
    px(x + w - 1, y + 1, outline, 1, h - 2);
    px(x + 1, y + 1, fill, w - 2, h - 2);
  }

  function drawSeamless(rects, fill, outline) {
    for (const [x, y, w, h] of rects) {
      px(x - 1, y, outline, w + 2, h);
      px(x, y - 1, outline, w, h + 2);
    }
    for (const [x, y, w, h] of rects) {
      px(x, y, fill, w, h);
    }
  }

  function drawGround(showGrass, isRunning, tick) {
    if (!showGrass) return;
    activeCtx = offCtx;
    px(12, 56, "#6B8E4E", 40, 2);
    px(10, 57, "#5A7D3F", 44, 2);
    px(14, 59, "#8C6239", 36, 2);
    px(18, 61, "#6E4A28", 28, 1);
    const sway = isRunning ? (tick % 2 === 0 ? 1 : -1) : 0;
    px(15 + sway, 55, "#88B05C", 2, 1);
    px(31 - sway, 55, "#88B05C", 2, 1);
    px(46 + sway, 55, "#88B05C", 2, 1);
    const scroll = isRunning ? (tick * 3) % 36 : 0;
    px(14 + ((6 + scroll) % 36), 57, "#F6E05E", 1, 1);
    px(14 + ((28 + scroll) % 36), 58, "#FFF5F5", 1, 1);
    px(14 + ((17 + scroll) % 36), 57, "#F6E05E", 1, 1);
  }

  function drawEyebrows(browType, shiftX, headY, col) {
    const lx = 26 + shiftX, rx = 34 + shiftX, y = headY + 6;
    if (browType === "straight") { px(lx, y, col, 4, 1); px(rx, y, col, 4, 1); }
    else if (browType === "arched") { px(lx, y, col, 2, 1); px(lx + 2, y - 1, col, 2, 1); px(rx, y - 1, col, 2, 1); px(rx + 2, y, col, 2, 1); }
    else if (browType === "gentle") { px(lx, y + 1, col, 2, 1); px(lx + 2, y, col, 2, 1); px(rx, y, col, 2, 1); px(rx + 2, y + 1, col, 2, 1); }
    else if (browType === "thick") { px(lx, y - 1, col, 4, 2); px(rx, y - 1, col, 4, 2); }
    else { px(lx, y, col, 1, 1); px(lx + 1, y - 1, col, 2, 1); px(lx + 3, y, col, 1, 1); px(rx, y, col, 1, 1); px(rx + 1, y - 1, col, 2, 1); px(rx + 3, y, col, 1, 1); }
  }

  function drawEyes(eyeShape, eyeCol, shiftX, headY, blink, outline) {
    const lx = 26 + shiftX, rx = 34 + shiftX, y = headY + 8;
    const eyeDark = shadeHex(eyeCol, -0.32, "coolShadow");
    if (blink) { px(lx, y + 2, outline, 4, 1); px(rx, y + 2, outline, 4, 1); return; }

    if (eyeShape === "round") {
      px(lx, y, outline, 4, 1); px(lx, y + 1, "#FFFFFF", 4, 3); px(lx + 1, y + 1, eyeCol, 2, 3); px(lx + 1, y + 1, eyeDark, 2, 1); px(lx + 1, y + 1, "#FFFFFF", 1, 1);
      px(rx, y, outline, 4, 1); px(rx, y + 1, "#FFFFFF", 4, 3); px(rx + 1, y + 1, eyeCol, 2, 3); px(rx + 1, y + 1, eyeDark, 2, 1); px(rx + 1, y + 1, "#FFFFFF", 1, 1);
    } else if (eyeShape === "almond") {
      px(lx, y + 1, outline, 4, 1); px(lx, y + 2, "#FFFFFF", 4, 2); px(lx + 1, y + 2, eyeCol, 2, 2); px(lx + 1, y + 2, "#FFFFFF", 1, 1);
      px(rx, y + 1, outline, 4, 1); px(rx, y + 2, "#FFFFFF", 4, 2); px(rx + 1, y + 2, eyeCol, 2, 2); px(rx + 1, y + 2, "#FFFFFF", 1, 1);
    } else if (eyeShape === "sharp") {
      px(lx, y, outline, 2, 1); px(lx + 2, y + 1, outline, 2, 1); px(lx, y + 1, "#FFFFFF", 3, 2); px(lx + 1, y + 1, eyeCol, 2, 2); px(lx + 1, y + 1, "#FFFFFF", 1, 1);
      px(rx + 2, y, outline, 2, 1); px(rx, y + 1, outline, 2, 1); px(rx + 1, y + 1, "#FFFFFF", 3, 2); px(rx + 1, y + 1, eyeCol, 2, 2); px(rx + 1, y + 1, "#FFFFFF", 1, 1);
    } else if (eyeShape === "droopy") {
      px(lx + 1, y, outline, 3, 1); px(lx, y + 1, outline, 1, 1); px(lx, y + 2, "#FFFFFF", 4, 2); px(lx + 1, y + 1, "#FFFFFF", 3, 1); px(lx + 1, y + 1, eyeCol, 2, 3); px(lx + 2, y + 1, "#FFFFFF", 1, 1);
      px(rx, y, outline, 3, 1); px(rx + 3, y + 1, outline, 1, 1); px(rx, y + 2, "#FFFFFF", 4, 2); px(rx, y + 1, "#FFFFFF", 3, 1); px(rx + 1, y + 1, eyeCol, 2, 3); px(rx + 1, y + 1, "#FFFFFF", 1, 1);
    } else {
      px(lx, y + 1, outline, 4, 1); px(lx, y + 2, "#FFFFFF", 4, 1); px(lx + 1, y + 2, eyeCol, 2, 1);
      px(rx, y + 1, outline, 4, 1); px(rx, y + 2, "#FFFFFF", 4, 1); px(rx + 1, y + 2, eyeCol, 2, 1);
    }
  }

  function drawNose(noseType, shiftX, headY, skinDark) {
    if (noseType === "none") return;
    const cx = 31 + shiftX, y = headY + 11;
    if (noseType === "minimal") px(cx, y + 1, skinDark, 1, 1);
    else if (noseType === "small") px(cx, y, skinDark, 1, 2);
    else if (noseType === "straight") { px(cx, y - 1, skinDark, 1, 3); px(cx + 1, y + 1, skinDark, 1, 1); }
    else if (noseType === "button") px(cx, y + 1, skinDark, 2, 1);
  }

  function drawMouth(mouthType, shiftX, headY, outline) {
    const cx = 30 + shiftX, y = headY + 14, lip = "#9E5343";
    if (mouthType === "smile") { px(cx, y - 1, lip, 1, 1); px(cx + 1, y, lip, 2, 1); px(cx + 3, y - 1, lip, 1, 1); }
    else if (mouthType === "grin") { px(cx, y - 1, outline, 4, 2); px(cx + 1, y - 1, "#FFFFFF", 2, 1); }
    else if (mouthType === "calm") px(cx, y, lip, 4, 1);
    else if (mouthType === "cat") {
      const wx = 29 + shiftX;
      px(wx, y - 1, lip, 1, 1); px(wx + 1, y, lip, 1, 1); px(wx + 2, y - 1, lip, 1, 1); px(wx + 3, y, lip, 1, 1); px(wx + 4, y - 1, lip, 1, 1);
    } else if (mouthType === "pout") px(cx + 1, y - 1, "#C9684B", 2, 2);
  }

  function drawSpecialMarks(mark, shiftX, headY, outline, isDarkFace) {
    if (!mark || mark === "none") return;
    const moleCol = isDarkFace ? "#F8FAFC" : outline;
    if (mark === "tearMole") px(37 + shiftX, headY + 12, moleCol, 1, 1);
    else if (mark === "mouthMole") px(28 + shiftX, headY + 14, moleCol, 1, 1);
    else if (mark === "freckles") {
      const fc = isDarkFace ? "#E2C29B" : "#B57B50";
      px(25 + shiftX, headY + 12, fc, 1, 1); px(27 + shiftX, headY + 13, fc, 1, 1);
      px(36 + shiftX, headY + 12, fc, 1, 1); px(38 + shiftX, headY + 13, fc, 1, 1);
    } else if (mark === "bandage") { px(30 + shiftX, headY + 11, "#F5E6D3", 4, 2); px(31 + shiftX, headY + 11, "#E2C29B", 2, 2); }
    else if (mark === "cheekScar") { px(25 + shiftX, headY + 12, "#C95B50", 3, 1); px(26 + shiftX, headY + 11, "#C95B50", 1, 3); }
    else if (mark === "browScar") px(35 + shiftX, headY + 5, "#C95B50", 1, 4);
    else if (mark === "eyepatch") {
      px(33 + shiftX, headY + 7, "#1E1B18", 6, 5);
      px(34 + shiftX, headY + 8, "#3A322C", 4, 3);
      px(32 + shiftX, headY + 7, "#1E1B18", 1, 1);
      px(31 + shiftX, headY + 6, "#1E1B18", 1, 1);
      px(39 + shiftX, headY + 8, "#1E1B18", 2, 1);
    } else if (mark === "birthmark") {
      const bm = isDarkFace ? "#7C4A3B" : "#A65D4E";
      px(24 + shiftX, headY + 12, bm, 3, 2); px(25 + shiftX, headY + 11, bm, 2, 1);
    }
  }

  function drawHumanFaceShape(faceType, fStartX, faceW, headY, headH, faceColor, faceLight, faceShade, outline, isAnimalize, hasBangsShadow) {
    if (isAnimalize) {
      px(fStartX + 2, headY, outline, faceW - 4, 1);
      px(fStartX, headY + 1, outline, faceW, 1);
      px(fStartX - 1, headY + 2, outline, faceW + 2, headH - 5);
      px(fStartX, headY + headH - 3, outline, faceW, 2);
      px(fStartX + 2, headY + headH - 1, outline, faceW - 4, 1);
      px(fStartX + 2, headY + 1, faceColor, faceW - 4, 1);
      px(fStartX + 1, headY + 2, faceColor, faceW - 2, headH - 5);
      px(fStartX, headY + 3, faceColor, faceW, headH - 6);
      px(fStartX + 2, headY + headH - 3, faceColor, faceW - 4, 2);
      px(fStartX + faceW - 4, headY + headH - 3, faceShade, 2, 1);
      return;
    }

    if (faceType === "square") {
      px(fStartX + 2, headY, outline, faceW - 4, 1); px(fStartX, headY + 1, outline, faceW, 1);
      px(fStartX - 1, headY + 2, outline, faceW + 2, headH - 3); px(fStartX, headY + headH - 1, outline, faceW, 1);
      px(fStartX + 2, headY + 1, faceColor, faceW - 4, 1); px(fStartX, headY + 2, faceColor, faceW, headH - 3);
    } else if (faceType === "round") {
      px(fStartX + 2, headY, outline, faceW - 4, 1); px(fStartX, headY + 1, outline, faceW, 2);
      px(fStartX - 1, headY + 3, outline, faceW + 2, headH - 6); px(fStartX, headY + headH - 3, outline, faceW, 2);
      px(fStartX + 2, headY + headH - 1, outline, faceW - 4, 1);
      px(fStartX + 2, headY + 1, faceColor, faceW - 4, 1); px(fStartX + 1, headY + 2, faceColor, faceW - 2, headH - 4);
      px(fStartX, headY + 3, faceColor, faceW, headH - 6);
    } else {
      px(fStartX + 2, headY, outline, faceW - 4, 1); px(fStartX, headY + 1, outline, faceW, 1);
      px(fStartX - 1, headY + 2, outline, faceW + 2, headH - 5); px(fStartX, headY + headH - 3, outline, faceW, 2);
      px(fStartX + 2, headY + headH - 1, outline, faceW - 4, 1);
      px(fStartX + 2, headY + 1, faceColor, faceW - 4, 1); px(fStartX, headY + 2, faceColor, faceW, headH - 5);
      px(fStartX + 1, headY + headH - 3, faceColor, faceW - 2, 1); px(fStartX + 3, headY + headH - 2, faceColor, faceW - 6, 1);
    }
    px(fStartX + 2, headY + 2, faceLight, Math.max(4, faceW - 8), 2);
    if (hasBangsShadow) px(fStartX + 1, headY + 5, faceShade, faceW - 2, 1);
    px(fStartX + faceW - 4, headY + headH - 3, faceShade, 2, 1);
  }

  function drawBackHair(style, fStartX, faceW, headY, hair, hairDark, hairLight, outline, isBack) {
    if (style === "fullBald" || style === "stubbleBald") return;
    if (style === "longStraight") {
      drawRoundedBox(fStartX - 3, headY + 3, faceW + 6, 25, hairDark, outline);
      px(fStartX - 1, headY + 6, hair, 2, 19); px(fStartX + faceW - 1, headY + 6, hair, 2, 19);
      if (isBack) { px(fStartX, headY + 5, hair, faceW, 20); px(fStartX + 3, headY + 7, hairLight, 2, 10); px(fStartX + faceW - 5, headY + 7, hairLight, 2, 10); }
    } else if (style === "longWavy") {
      drawRoundedBox(fStartX - 4, headY + 4, faceW + 8, 25, hairDark, outline);
      for (let ry = 0; ry < 20; ry += 5) {
        px(fStartX - 3, headY + 6 + ry, hair, 3, 3); px(fStartX + faceW, headY + 6 + ry, hair, 3, 3);
        px(fStartX - 2, headY + 7 + ry, hairLight, 1, 2); px(fStartX + faceW + 1, headY + 7 + ry, hairLight, 1, 2);
      }
    } else if (style === "wolfCut") {
      drawRoundedBox(fStartX - 3, headY + 5, faceW + 6, 18, hairDark, outline);
      px(fStartX - 4, headY + 17, hair, 3, 4); px(fStartX + faceW + 1, headY + 17, hair, 3, 4);
    } else if (style === "bobCut") {
      drawRoundedBox(fStartX - 3, headY + 3, faceW + 6, 17, hairDark, outline);
    } else if (style === "himeCut") {
      drawRoundedBox(fStartX - 3, headY + 3, faceW + 6, 23, hairDark, outline);
    } else if (style === "highPonytail") {
      drawRoundedBox(fStartX + faceW, headY - 2, 6, 16, hair, outline);
      px(fStartX + faceW + 2, headY + 1, hairLight, 2, 6); px(fStartX + faceW, headY + 2, "#C9684B", 2, 2);
    } else if (style === "lowPonytail") {
      drawRoundedBox(fStartX + faceW - 1, headY + 10, 6, 15, hair, outline); px(fStartX + faceW - 1, headY + 11, "#C9684B", 2, 2);
    } else if (style === "twintails") {
      drawRoundedBox(fStartX - 6, headY + 4, 5, 18, hair, outline); drawRoundedBox(fStartX + faceW + 1, headY + 4, 5, 18, hair, outline);
      px(fStartX - 2, headY + 6, "#C9684B", 2, 2); px(fStartX + faceW, headY + 6, "#C9684B", 2, 2);
    }
  }

  function drawFrontHair(style, fStartX, faceW, headY, hair, hairDark, hairLight, outline, isBack) {
    if (style === "fullBald") return;
    if (style === "stubbleBald") {
      px(fStartX + 2, headY + 1, "#94A3B8", faceW - 4, 1);
      px(fStartX + 1, headY + 2, "#94A3B8", faceW - 2, isBack ? 13 : 2);
      return;
    }
    if (isBack) {
      drawRoundedBox(fStartX - 1, headY - 2, faceW + 2, BACK_HIDE_EAR_HAIRS.has(style) ? 20 : 19, hair, outline);
      px(fStartX + 2, headY + 1, hairLight, faceW - 6, 2); px(fStartX + 1, headY + 14, hairDark, faceW - 2, 2);
      return;
    }
    if (style === "buzzCut") {
      drawRoundedBox(fStartX - 1, headY - 1, faceW + 2, 6, hair, outline); px(fStartX + 2, headY, hairLight, faceW - 5, 1); return;
    }
    px(fStartX + 1, headY - 4, outline, faceW - 2, 1); px(fStartX - 1, headY - 3, outline, faceW + 2, 1); px(fStartX - 2, headY - 2, outline, faceW + 4, 6);
    px(fStartX + 1, headY - 3, hair, faceW - 2, 1); px(fStartX - 1, headY - 2, hair, faceW + 2, 5);
    px(fStartX + 2, headY - 2, hairLight, faceW - 6, 1); px(fStartX + 1, headY - 1, hairLight, 3, 1);
    px(fStartX - 2, headY + 3, outline, 2, 4); px(fStartX - 1, headY + 3, hairDark, 2, 4);
    px(fStartX + faceW, headY + 3, outline, 2, 4); px(fStartX + faceW - 1, headY + 3, hairDark, 2, 4);

    if (style === "shortCrop") {
      px(fStartX + 3, headY - 5, outline, 4, 2); px(fStartX + 4, headY - 4, hair, 3, 2);
      px(fStartX + 1, headY + 3, hair, 3, 3); px(fStartX + 5, headY + 3, hair, 4, 3); px(fStartX + 11, headY + 3, hair, 4, 3);
    } else if (style === "longStraight" || style === "bobCut") {
      px(fStartX - 1, headY + 3, hair, 2, 8); px(fStartX + faceW - 1, headY + 3, hair, 2, 8); px(fStartX + 2, headY + 3, hair, faceW - 4, 3);
    } else if (style === "longWavy") {
      px(fStartX - 1, headY + 3, hair, 3, 7); px(fStartX + faceW - 2, headY + 3, hair, 3, 7); px(fStartX + 3, headY + 3, hairLight, 4, 1); px(fStartX + 10, headY + 4, hairDark, 4, 1);
    } else if (style === "highPonytail" || style === "lowPonytail" || style === "twintails") {
      px(fStartX + 1, headY + 3, hair, 3, 3); px(fStartX + 6, headY + 3, hair, 4, 2); px(fStartX + faceW - 4, headY + 3, hair, 3, 3);
    } else {
      px(fStartX + 1, headY + 3, hair, 6, 3); px(fStartX + faceW - 5, headY + 3, hair, 4, 3);
    }
  }

  function drawAnimalizeAntlers(fStartX, faceW, headY, deerSex, outline) {
    if (deerSex === "female" || deerSex === "fawn") return;
    const antlerCol = "#C8A97E";
    const antlerShade = "#9A7B56";
    // 左鹿角
    px(fStartX + 1, headY - 9, outline, 3, 6);
    px(fStartX + 2, headY - 8, antlerCol, 1, 5);
    px(fStartX - 2, headY - 8, outline, 4, 2);
    px(fStartX - 1, headY - 7, antlerShade, 2, 1);
    // 右鹿角
    px(fStartX + faceW - 4, headY - 9, outline, 3, 6);
    px(fStartX + faceW - 3, headY - 8, antlerCol, 1, 5);
    px(fStartX + faceW - 2, headY - 8, outline, 4, 2);
    px(fStartX + faceW - 1, headY - 7, antlerShade, 2, 1);
  }

  function drawHumanoid(state, tick, equipmentSlots) {
    activeCtx = offCtx;
    const id = state.identity;
    const app = state.appearance;
    const hum = state.body.humanoid;
    const mode = id.characterType || "male";
    const isFemale = mode === "female";
    const isAnimalize = mode === "animalize";
    const sp = id.species || "blackBear";
    const pose = state.animation.current || "stand";

    const outline = "#2A1D18";
    const skin = app.skin.color || "#F3D2B3";
    const skinLight = shadeHex(skin, 0.07, "warmLight");
    const skinDark = shadeHex(skin, -0.15, "warmShadow");
    const hair = app.hair.color || "#3A322C";
    const hairLight = shadeHex(hair, 0.22, "warmLight");
    const hairDark = shadeHex(hair, -0.24, "coolShadow");
    const fur = app.fur.color || getAnimalMeta(sp).fur;
    const furDark = shadeHex(fur, -0.22, "coolShadow");
    const eyeCol = app.eyes.color || "#2C3E50";

    const tunic = isFemale ? "#4E8969" : "#256396";
    const tunicLight = shadeHex(tunic, 0.16, "warmLight");
    const tunicDark = shadeHex(tunic, -0.24, "coolShadow");
    const cape = isFemale ? "#C96045" : "#A82A2A";
    const capeLight = shadeHex(cape, 0.15, "warmLight");
    const capeDark = shadeHex(cape, -0.26, "coolShadow");
    const pants = isFemale ? "#C98A63" : "#D6C5A3";
    const pantsDark = shadeHex(pants, -0.2, "warmShadow");
    const boot = "#7A4B2A", bootLight = "#9A623B", bootDark = "#4A2C18";

    const heightDelta = Math.round((toFiniteNumber(hum.height, 1.0) - 1.0) * 14);
    const legExtra = Math.round((toFiniteNumber(hum.legLength, 1.0) - 1.0) * 6) + Math.round(heightDelta * 0.6);
    const torsoExtra = Math.round(heightDelta * 0.4);
    const shExtra = Math.round((toFiniteNumber(hum.shoulderWidth, 1) - 1) * 5);
    const muscle = toFiniteNumber(hum.muscleLevel, 20);
    const limbThick = muscle >= 70 ? 2 : (muscle >= 40 ? 1 : 0);

    const breath = (pose === "stand" && tick % 2 === 1) ? 1 : 0;
    const jumpY = pose === "jump" ? -5 : (pose === "crouch" ? 3 : 0);

    const legH = Math.max(6, 8 + legExtra);
    const torsoH = Math.max(12, 14 + torsoExtra);
    const footBottomY = 57 + jumpY;
    const legTopY = footBottomY - (legH + 6);
    const torsoTopY = legTopY - torsoH + breath;
    const headH = (isAnimalize && sp === "sambarDeer") ? 18 : 16;
    const headY = torsoTopY - headH - 1;
    const faceW = isAnimalize
      ? (sp === "sambarDeer" ? 16 : 18)
      : (app.face.shape === "round" ? 20 : (app.face.shape === "pointed" ? 16 : 18));
    const fStartX = 32 - Math.floor(faceW / 2);

    drawBackHair(app.hair.style, fStartX, faceW, headY, hair, hairDark, hairLight, outline, false);

    if (isAnimalize) {
      if (sp === "fishOwl") {
        drawSeamless([[14 - shExtra, torsoTopY + 3, 7, 13], [12 - shExtra, torsoTopY + 6, 4, 8]], fur, outline);
        drawSeamless([[43 + shExtra, torsoTopY + 3, 7, 13], [48 + shExtra, torsoTopY + 6, 4, 8]], fur, outline);
      } else {
        drawRoundedBox(15, legTopY - 4, 8, 5, fur, outline);
      }
    }

    const capeW = 20 + shExtra * 2;
    const capeX = 32 - Math.floor(capeW / 2);
    px(capeX, torsoTopY + 3, outline, capeW, torsoH + 4);
    px(capeX + 1, torsoTopY + 4, capeDark, capeW - 2, torsoH + 2);
    px(capeX + 2, torsoTopY + 4, cape, capeW - 4, torsoH);
    px(capeX - 2, legTopY + 1, outline, 4, 6); px(capeX - 1, legTopY + 2, cape, 3, 4);
    px(capeX + capeW - 2, legTopY + 1, outline, 4, 6); px(capeX + capeW - 2, legTopY + 2, cape, 3, 4);

    const strideOffset = pose === "stride" ? (tick % 2 === 0 ? 2 : -2) : 0;
    const legW = 4 + limbThick;
    const drawLeg = (lx, yOff, isLeft) => {
      const ly = legTopY + yOff;
      px(lx - 1, ly, outline, legW + 2, legH + 6);
      px(lx, ly, pants, legW, legH);
      px(isLeft ? lx + legW - 1 : lx, ly, pantsDark, 1, legH);
      px(lx - 1, ly + legH - 1, outline, legW + 2, 2);
      px(lx, ly + legH, bootLight, legW, 1);
      px(lx, ly + legH + 1, boot, legW, 4);
      px(isLeft ? lx - 1 : lx, ly + legH + 4, bootDark, legW + 1, 2);
    };
    drawLeg(26 - limbThick, strideOffset, true);
    drawLeg(34, -strideOffset, false);

    const torsoW = 14 + shExtra * 2 + limbThick * 2;
    const torsoX = 32 - Math.floor(torsoW / 2);
    drawRoundedBox(torsoX - 1, torsoTopY, torsoW + 2, torsoH + 2, tunic, outline);
    px(torsoX + 2, torsoTopY + 4, tunicLight, torsoW - 5, 4);
    px(torsoX + torsoW - 2, torsoTopY + 2, tunicDark, 2, torsoH - 1);
    px(31, torsoTopY + 5, "#D9A74A", 2, 4);
    px(torsoX - 1, torsoTopY + 1, outline, torsoW + 2, 4);
    px(torsoX, torsoTopY + 1, cape, torsoW, 3);
    px(torsoX + 2, torsoTopY + 1, capeLight, torsoW - 5, 1);
    px(torsoX + 1, torsoTopY + 3, capeDark, torsoW - 2, 1);
    px(34, torsoTopY + 2, "#F6E05E", 2, 2);
    px(torsoX, legTopY - 4, "#4A2C18", torsoW, 2);
    px(30, legTopY - 4, "#B7791F", 4, 2);
    px(31, legTopY - 4, "#F6E05E", 2, 2);
    if (isFemale) {
      drawRoundedBox(torsoX - 2, legTopY - 2, torsoW + 4, 6, pants, outline);
      px(torsoX + torsoW - 2, legTopY - 1, pantsDark, 2, 4);
    } else {
      px(torsoX, legTopY - 2, tunic, torsoW, 3);
      px(31, legTopY - 1, outline, 2, 2);
    }

    const armLen = Math.round(toFiniteNumber(hum.armLength, 1) * 10);
    const armW = 3 + limbThick;
    drawRoundedBox(torsoX - armW - 1, torsoTopY + 2, armW + 1, armLen + 1, tunic, outline);
    px(torsoX - armW, torsoTopY + armLen - 4, boot, armW - 1, 3); px(torsoX - armW, torsoTopY + armLen - 1, skin, armW - 1, 2);
    drawRoundedBox(torsoX + torsoW, torsoTopY + 2, armW + 1, armLen + 1, tunic, outline);
    px(torsoX + torsoW + 1, torsoTopY + armLen - 4, boot, armW - 1, 3); px(torsoX + torsoW + 1, torsoTopY + armLen - 1, skin, armW - 1, 2);

    const slots = new Set((equipmentSlots || []).filter(s => s && s.items).map(s => String(s.slot_type).toLowerCase()));
    if (slots.has("hand") || slots.has("accessory")) {
      const cx = torsoX + torsoW + armW + 1;
      const cy = torsoTopY + armLen - 3;
      drawRoundedBox(cx, cy, 5, 5, "#D9A74A", outline);
      px(cx + 2, cy + 2, "#C0392B", 1, 1);
    }

    px(29, torsoTopY - 2, outline, 6, 3);
    px(30, torsoTopY - 2, skinDark, 4, 2);

    if (isAnimalize) {
      if (sp === "sambarDeer") {
        drawAnimalizeAntlers(fStartX, faceW, headY, app.fur.deerSex, outline);
        drawRoundedBox(fStartX, headY - 3, 4, 4, fur, outline);
        drawRoundedBox(fStartX + faceW - 4, headY - 3, 4, 4, fur, outline);
      } else if (sp === "blackBear" || sp === "leopardCat") {
        drawRoundedBox(fStartX, headY - 4, 5, 5, fur, outline);
        drawRoundedBox(fStartX + faceW - 5, headY - 4, 5, 5, fur, outline);
      } else if (sp === "cat") {
        px(fStartX, headY - 5, outline, 5, 6); px(fStartX + 1, headY - 4, fur, 3, 4); px(fStartX + 2, headY - 3, "#F4B8B8", 1, 2);
        px(fStartX + faceW - 5, headY - 5, outline, 5, 6); px(fStartX + faceW - 4, headY - 4, fur, 3, 4); px(fStartX + faceW - 3, headY - 3, "#F4B8B8", 1, 2);
      } else if (sp === "dog") {
        if (app.fur.dogEarStyle === "floppy") {
          drawRoundedBox(fStartX - 3, headY + 1, 4, 8, furDark, outline);
          drawRoundedBox(fStartX + faceW - 1, headY + 1, 4, 8, furDark, outline);
        } else {
          drawRoundedBox(fStartX, headY - 5, 5, 6, fur, outline);
          drawRoundedBox(fStartX + faceW - 5, headY - 5, 5, 6, fur, outline);
        }
      } else if (sp === "rabbit") {
        drawRoundedBox(fStartX + 1, headY - 9, 5, 10, fur, outline);
        drawRoundedBox(fStartX + faceW - 6, headY - 9, 5, 10, fur, outline);
      }
    } else {
      px(fStartX - 2, headY + 8, outline, 2, 4); px(fStartX - 1, headY + 9, skinDark, 1, 2);
      px(fStartX + faceW, headY + 8, outline, 2, 4); px(fStartX + faceW, headY + 9, skinDark, 1, 2);
    }

    const hasBangsShadow = !["fullBald", "stubbleBald", "buzzCut"].includes(app.hair.style);
    drawHumanFaceShape(
      app.face.shape, fStartX, faceW, headY, headH,
      isAnimalize ? fur : skin,
      isAnimalize ? shadeHex(fur, 0.14) : skinLight,
      isAnimalize ? furDark : skinDark,
      outline, isAnimalize, hasBangsShadow
    );

    if (isAnimalize && sp === "leopardCat") {
      px(fStartX + 1, headY + 3, "#2A1D18", 2, 2);
      px(fStartX + faceW - 3, headY + 3, "#2A1D18", 2, 2);
    }

    const blink = tick > 0 && tick % 12 === 0;
    const eyeYOff = (isAnimalize && sp === "sambarDeer") ? 1 : 0;
    if (isAnimalize && sp === "fishOwl") {
      px(26, headY + 6, "#F1ECE4", 4, 2); px(34, headY + 6, "#F1ECE4", 4, 2);
    } else {
      drawEyebrows(app.eyebrows.shape, 0, headY + eyeYOff, isAnimalize ? outline : hairDark);
    }
    drawEyes(app.eyes.shape, eyeCol, 0, headY + eyeYOff, blink, outline);

    if (isAnimalize) {
      const mY = headY + headH - 6;
      px(29, mY, getAnimalMeta(sp).muzzle, 6, 3);
      px(31, mY, sp === "rabbit" ? "#E88D8D" : outline, 2, 1);
    } else {
      px(fStartX + 2, headY + 12, "#E8A09A", 2, 1);
      px(fStartX + faceW - 4, headY + 12, "#E8A09A", 2, 1);
      drawNose(app.nose.shape, 0, headY, skinDark);
      drawMouth(app.mouth.shape, 0, headY, outline);
    }
    drawSpecialMarks(app.markings.specialMark, 0, headY + eyeYOff, outline, isAnimalize && sp === "blackBear");
    drawFrontHair(app.hair.style, fStartX, faceW, headY, hair, hairDark, hairLight, outline, false);

    if (slots.has("head")) {
      px(fStartX - 3, headY - 2, outline, faceW + 6, 3); px(fStartX - 2, headY - 1, "#B69168", faceW + 4, 1);
      drawRoundedBox(fStartX, headY - 7, faceW, 6, "#C9A679", outline); px(fStartX + 1, headY - 3, "#2F5D50", faceW - 2, 1);
    }
  }

  function applySpriteOutline(ctx, outlineHex) {
    const img = ctx.getImageData(0, 0, 64, 64);
    const d = img.data;
    const { r: or, g: og, b: ob } = hexToRgb(outlineHex);
    const isOutlineCol = (idx) =>
      Math.abs(d[idx] - or) <= 2 && Math.abs(d[idx + 1] - og) <= 2 && Math.abs(d[idx + 2] - ob) <= 2;

    const toDraw = [];
    for (let y = 1; y < 63; y++) {
      for (let x = 1; x < 63; x++) {
        const i = (y * 64 + x) * 4;
        if (d[i + 3] >= 128) continue;
        const nbs = [i - 4, i + 4, i - 256, i + 256];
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

  function drawAnimal(state, tick, equipmentSlots) {
    spriteCtx.clearRect(0, 0, 64, 64);
    activeCtx = spriteCtx;
    const sp = state.identity.species || "blackBear";
    const meta = getAnimalMeta(sp);
    const fur = state.appearance.fur.color || meta.fur;
    const furLight = shadeHex(fur, 0.16, "warmLight");
    const furDark = shadeHex(fur, -0.22, "coolShadow");
    const outline = sp === "blackBear" ? "#1A1514" : "#34221B";
    const bob = tick % 2 === 1 ? 1 : 0;
    const by = 24 + bob;

    // 身體與四肢（正面偏微側，避免單薄方塊）
    drawSeamless([[18, by + 13, 28, 12], [19, by + 23, 6, 6], [40, by + 23, 6, 6]], fur, outline);
    px(21, by + 14, meta.belly, 22, 6);
    if (sp === "blackBear") {
      px(26, by + 15, "#F5E6D3", 12, 2);
      px(28, by + 17, "#F5E6D3", 8, 1);
    }

    // 頭部與耳朵／鹿角
    drawSeamless([[20, by + 2, 24, 14]], fur, outline);
    if (sp === "sambarDeer" && state.appearance.fur.deerSex !== "female" && state.appearance.fur.deerSex !== "fawn") {
      px(18, by - 7, outline, 3, 9); px(19, by - 6, "#C8A97E", 1, 8);
      px(43, by - 7, outline, 3, 9); px(44, by - 6, "#C8A97E", 1, 8);
      px(15, by - 5, outline, 4, 2); px(45, by - 5, outline, 4, 2);
    } else if (sp === "rabbit") {
      drawRoundedBox(21, by - 10, 5, 12, fur, outline);
      drawRoundedBox(38, by - 10, 5, 12, fur, outline);
      px(23, by - 8, "#F4B8B8", 1, 8); px(40, by - 8, "#F4B8B8", 1, 8);
    } else if (sp === "cat" || sp === "leopardCat") {
      px(20, by - 3, outline, 5, 5); px(21, by - 2, furLight, 3, 3);
      px(39, by - 3, outline, 5, 5); px(40, by - 2, furLight, 3, 3);
    } else if (sp === "dog" && state.appearance.fur.dogEarStyle === "floppy") {
      drawRoundedBox(16, by + 4, 4, 8, furDark, outline);
      drawRoundedBox(44, by + 4, 4, 8, furDark, outline);
    } else {
      drawRoundedBox(19, by - 2, 6, 5, fur, outline);
      drawRoundedBox(39, by - 2, 6, 5, fur, outline);
    }

    // 雙眼與口鼻
    const blink = tick > 0 && tick % 12 === 0;
    if (blink) {
      px(24, by + 8, outline, 4, 1); px(36, by + 8, outline, 4, 1);
    } else {
      px(24, by + 7, "#FFFFFF", 4, 3); px(25, by + 7, "#0F172A", 2, 3); px(25, by + 7, "#FFFFFF", 1, 1);
      px(36, by + 7, "#FFFFFF", 4, 3); px(37, by + 7, "#0F172A", 2, 3); px(37, by + 7, "#FFFFFF", 1, 1);
    }
    px(28, by + 10, meta.muzzle, 8, 4);
    px(31, by + 10, sp === "rabbit" ? "#E88D8D" : outline, 2, 2);

    if (sp === "leopardCat") {
      px(22, by + 4, outline, 2, 2); px(40, by + 4, outline, 2, 2);
      px(22, by + 16, outline, 2, 2); px(40, by + 16, outline, 2, 2);
    }

    const slots = new Set((equipmentSlots || []).filter(s => s && s.items).map(s => String(s.slot_type).toLowerCase()));
    if (slots.has("head")) {
      px(19, by + 1, outline, 26, 2);
      drawRoundedBox(22, by - 4, 20, 5, "#C9A679", outline);
    }

    applySpriteOutline(spriteCtx, outline);

    const aScale = toFiniteNumber(state.body.animal.scale, 1.0);
    offCtx.save();
    offCtx.imageSmoothingEnabled = false;
    offCtx.translate(32, 57);
    offCtx.scale(aScale, aScale);
    offCtx.drawImage(spriteCanvas, -32, -57);
    offCtx.restore();
  }

  global.AvatarStudioRenderer = {
    renderToCanvas(targetCanvas, rawAppearance, opts = {}) {
      if (!targetCanvas) return;
      const state = normalizeState(rawAppearance);
      const tick = opts.animated ? (opts.tick || 0) : 0;
      if (opts.pose) state.animation.current = opts.pose;

      offCtx.clearRect(0, 0, 64, 64);
      drawGround(opts.showGrass !== false, false, tick);
      if (state.identity.characterType === "animal") {
        drawAnimal(state, tick, opts.equipmentSlots || []);
      } else {
        drawHumanoid(state, tick, opts.equipmentSlots || []);
      }

      const ctx = targetCanvas.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
      ctx.drawImage(offCanvas, 0, 0, 64, 64, 0, 0, targetCanvas.width, targetCanvas.height);
    }
  };
})(window);
