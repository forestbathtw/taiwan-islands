const domCache = Object.create(null);

function getEl(id) {
  if (Object.prototype.hasOwnProperty.call(domCache, id) && domCache[id] && domCache[id].isConnected) {
    return domCache[id];
  }
  const el = document.getElementById(id);
  if (el) domCache[id] = el;
  return el;
}

function toFiniteNumber(val, fallback) {
  if (val === null || val === undefined || val === "") return fallback;
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

const ANIMAL_META = {
  blackBear:  { label: "台灣黑熊", fur: "#2B2827", muzzle: "#C69C72", belly: "#3A3533", note: "64×64 像素台灣黑熊：厚實肩背、圓耳與胸前白色 V 字斑紋。" },
  leopardCat: { label: "石虎",     fur: "#D99B52", muzzle: "#FFF8F0", belly: "#FFF8F0", note: "64×64 像素石虎：圓耳、額頭條紋、深色斑點與斑紋長尾。" },
  sambarDeer: { label: "台灣水鹿", fur: "#8C5A32", muzzle: "#EBD4B8", belly: "#F5E6D3", note: "64×64 像素台灣水鹿：支援公鹿（分枝鹿角）與母鹿（無角）切換。" },
  rabbit:     { label: "兔子",     fur: "#C99A6B", muzzle: "#FFF8F0", belly: "#FFF3E5", note: "64×64 像素兔子：細長雙耳、圓潤臉頰與絨球短尾。" },
  dog:        { label: "狗狗",     fur: "#C99A6B", muzzle: "#FFF8F0", belly: "#FFF3DF", note: "64×64 像素狗狗：支援 4 種耳型（垂耳／立耳／立左／立右）與單/雙/三色花紋。" },
  cat:        { label: "貓咪",     fur: "#F28C38", muzzle: "#FFF8F0", belly: "#FFF3E5", note: "64×64 像素貓咪：尖立耳、鬍鬚與高翹長尾，支援單/雙/三色花紋。" }
};

function getAnimalMeta(sp) {
  return ANIMAL_META[sp] || ANIMAL_META.blackBear;
}

const MODE_LABELS = {
  male: "♂ 男生探索者",
  female: "♀ 女生探索者",
  animalize: "🐾 動物化探索者",
  animal: "🦁 動物探索者"
};

const POSE_LABELS = {
  stand: "自然站立",
  stride: "邁步走動",
  crouch: "伏地／蹲下",
  jump: "跳躍歡呼",
  wave: "親切揮手"
};

const DEFAULT_CHARACTER_V3 = {
  version: 3,
  identity: { characterName: "", species: "blackBear", characterType: "male", gender: "male" },
  appearance: {
    face: { shape: "oval" },
    eyes: { shape: "round", color: "#2C3E50" },
    eyebrows: { shape: "natural" },
    nose: { shape: "small" },
    mouth: { shape: "smile" },
    hair: { style: "shortCrop", color: "#3A322C" },
    skin: { color: "#F3D2B3" },
    fur: {
      color: "#2B2827",
      traitOverride: "auto",
      coatPattern: "single",
      coatZone: "saddle",
      dogEarStyle: "floppy",
      deerSex: "male"
    },
    markings: { specialMark: "none" },
    colors: {},
    materials: { surfaceType: "fur" },
    specialEffects: { runeStyle: "mountain", spiritGlow: "#5EEAD4" }
  },
  body: {
    skeletonType: "humanoid",
    humanoid: { height: 1.0, shoulderWidth: 1.0, armLength: 1.0, legLength: 1.0, muscleLevel: 20 },
    animal: { scale: 1.0, surfaceType: "fur" },
    proportions: { headScale: 1.0, bodyThickness: 1.0 }
  },
  expression: { current: "neutral", eyes: {}, eyebrows: {}, mouth: {}, customSettings: {} },
  animation: { current: "stand", pose: {}, movement: {}, customSettings: {} },
  equipment: { slots: [], appearanceOverrides: {} },
  camera: { view: "front", zoom: "full" },
  metadata: { createdAt: null, updatedAt: null }
};

function resolveSkeletonType(characterType, species) {
  if (characterType === "animal") {
    if (["sambarDeer", "rabbit", "dog", "cat"].includes(species)) return species === "sambarDeer" ? "deer" : species;
    return "quadruped";
  }
  return "humanoid";
}

function migrateCharacterData(oldData) {
  const base = JSON.parse(JSON.stringify(DEFAULT_CHARACTER_V3));
  if (!oldData || typeof oldData !== "object") return base;

  const srcApp = oldData.appearance && typeof oldData.appearance === "object" ? oldData.appearance : oldData;
  const srcBody = oldData.body && typeof oldData.body === "object" ? oldData.body : oldData;
  const srcIdentity = oldData.identity && typeof oldData.identity === "object" ? oldData.identity : {};
  const srcAnim = oldData.animation && typeof oldData.animation === "object" ? oldData.animation : {};
  const srcCam = oldData.camera && typeof oldData.camera === "object" ? oldData.camera : {};
  const srcMeta = oldData.metadata && typeof oldData.metadata === "object" ? oldData.metadata : {};

  const inferredMode = srcIdentity.characterType || srcApp.characterMode || oldData.characterMode || "male";
  const rawSpecies = srcIdentity.species || srcApp.species || oldData.species || "blackBear";
  const species = ANIMAL_META[rawSpecies] ? rawSpecies : "blackBear";

  base.identity = {
    ...base.identity,
    ...srcIdentity,
    species,
    characterType: inferredMode,
    gender: inferredMode === "female" ? "female" : "male"
  };

  base.appearance.face.shape = srcApp.face?.shape ?? srcApp.faceShape ?? "oval";
  base.appearance.eyes.shape = srcApp.eyes?.shape ?? srcApp.eyeShape ?? "round";
  base.appearance.eyes.color = srcApp.eyes?.color ?? srcApp.eyeColor ?? "#2C3E50";
  base.appearance.eyebrows.shape = srcApp.eyebrows?.shape ?? srcApp.browShape ?? "natural";
  base.appearance.nose.shape = srcApp.nose?.shape ?? srcApp.noseShape ?? "small";
  base.appearance.mouth.shape = srcApp.mouth?.shape ?? srcApp.mouthShape ?? "smile";
  base.appearance.hair.style = srcApp.hair?.style ?? srcApp.hairStyle ?? "shortCrop";
  base.appearance.hair.color = srcApp.hair?.color ?? srcApp.hairColor ?? "#3A322C";
  base.appearance.skin.color = srcApp.skin?.color ?? srcApp.skinColor ?? "#F3D2B3";
  base.appearance.fur.color = srcApp.fur?.color ?? srcApp.furColor ?? getAnimalMeta(species).fur;
  base.appearance.fur.coatPattern = srcApp.fur?.coatPattern ?? "single";
  base.appearance.fur.coatZone = srcApp.fur?.coatZone ?? "saddle";
  base.appearance.fur.dogEarStyle = srcApp.fur?.dogEarStyle ?? "floppy";
  base.appearance.fur.deerSex = srcApp.fur?.deerSex ?? "male";
  base.appearance.markings.specialMark = srcApp.markings?.specialMark ?? srcApp.specialMark ?? "none";

  base.body.skeletonType = resolveSkeletonType(inferredMode, species);
  base.body.humanoid.height = toFiniteNumber(srcBody.humanoid?.height ?? srcBody.height, 1.0);
  base.body.humanoid.shoulderWidth = toFiniteNumber(srcBody.humanoid?.shoulderWidth ?? srcBody.shoulderWidth, 1.0);
  base.body.humanoid.armLength = toFiniteNumber(srcBody.humanoid?.armLength ?? srcBody.armLength, 1.0);
  base.body.humanoid.legLength = toFiniteNumber(srcBody.humanoid?.legLength ?? srcBody.legLength, 1.0);
  base.body.humanoid.muscleLevel = toFiniteNumber(srcBody.humanoid?.muscleLevel ?? srcBody.muscleLevel, 20);
  base.body.animal.scale = toFiniteNumber(srcBody.animal?.scale, 1.0);

  base.animation.current = srcAnim.current ?? srcBody.pose ?? "stand";
  base.camera.view = inferredMode === "animal" ? "front" : (srcCam.view ?? "front");
  base.camera.zoom = srcCam.zoom || "full";
  base.metadata.createdAt = srcMeta.createdAt || new Date().toISOString();
  base.metadata.updatedAt = new Date().toISOString();
  return base;
}

function serializeCharacterV3(state, fullState) {
  const activeSlots = Array.isArray(fullState?.equipmentSlots)
    ? fullState.equipmentSlots.filter(s => s && s.items).map(s => ({ slot: s.slot_type, itemId: s.items.id, name: s.items.name }))
    : (state.equipment?.slots || []);
  return {
    ...state,
    version: 3,
    equipment: { ...state.equipment, slots: activeSlots },
    metadata: { ...state.metadata, updatedAt: new Date().toISOString() }
  };
}

function hexToRgb(hex) {
  const clean = String(hex || "#888888").replace("#", "");
  const num = parseInt(clean.length === 3 ? clean.split("").map(c => c + c).join("") : clean, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function shadeHex(hex, percent) {
  const { r, g, b } = hexToRgb(hex);
  const f = p => Math.max(0, Math.min(255, Math.round(p)));
  const factor = 1 + percent;
  return `rgb(${f(r * factor)},${f(g * factor)},${f(b * factor)})`;
}

// === 64×64 像素繪圖雙畫布（底層草地＋獨立角色層以支援無模糊縮放） ===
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

let currentUser = null;
let currentTraveler = null;
let currentFullState = null;
let currentCam = "full";
let studioState = migrateCharacterData(null);
let currentAnimalMotion = "idle";
let isAnimalMotionPaused = false;
let stageBgMode = "default";
let showGrid = false;
let showCenterLine = false;
let showRatioLines = false;
let animFrame = 0;

function drawGround(showGrass, isRunning) {
  if (!showGrass) return;
  activeCtx = offCtx;
  px(12, 55, "#6B8E4E", 40, 2);
  px(10, 56, "#5A7D3F", 44, 2);
  px(14, 58, "#8C6239", 36, 2);
  px(18, 60, "#6E4A28", 28, 1);

  const sway = isRunning ? (animFrame % 2 === 0 ? 1 : -1) : 0;
  px(15 + sway, 54, "#88B05C", 2, 1);
  px(31 - sway, 54, "#88B05C", 2, 1);
  px(46 + sway, 54, "#88B05C", 2, 1);

  // 奔跑時黃花與白點往右捲動
  const scroll = isRunning ? (animFrame * 3) % 36 : 0;
  const f1 = 14 + ((6 + scroll) % 36);
  const f2 = 14 + ((28 + scroll) % 36);
  const f3 = 14 + ((17 + scroll) % 36);
  px(f1, 56, "#F6E05E", 1, 1);
  px(f2, 57, "#FFF5F5", 1, 1);
  px(f3, 56, "#F6E05E", 1, 1);
}

// === 64×64 精細像素輔助：繪製帶階梯圓角與陰影的區塊 ===
function drawRoundedBox(x, y, w, h, fill, outline) {
  px(x + 1, y, outline, w - 2, 1);
  px(x + 1, y + h - 1, outline, w - 2, 1);
  px(x, y + 1, outline, 1, h - 2);
  px(x + w - 1, y + 1, outline, 1, h - 2);
  px(x + 1, y + 1, fill, w - 2, h - 2);
}

// === 繪製 5 種眉毛（64×64 精細版） ===
function drawEyebrows(browType, shiftX, headY, col) {
  const lx = 26 + shiftX;
  const rx = 34 + shiftX;
  const y = headY + 6;
  if (browType === "straight") {
    px(lx, y, col, 4, 1);
    px(rx, y, col, 4, 1);
  } else if (browType === "arched") {
    px(lx, y, col, 2, 1); px(lx + 2, y - 1, col, 2, 1);
    px(rx, y - 1, col, 2, 1); px(rx + 2, y, col, 2, 1);
  } else if (browType === "gentle") {
    px(lx, y + 1, col, 2, 1); px(lx + 2, y, col, 2, 1);
    px(rx, y, col, 2, 1); px(rx + 2, y + 1, col, 2, 1);
  } else if (browType === "thick") {
    px(lx, y - 1, col, 4, 2);
    px(rx, y - 1, col, 4, 2);
  } else {
    px(lx, y, col, 1, 1); px(lx + 1, y - 1, col, 2, 1); px(lx + 3, y, col, 1, 1);
    px(rx, y, col, 1, 1); px(rx + 1, y - 1, col, 2, 1); px(rx + 3, y, col, 1, 1);
  }
}

// === 繪製 5 種眼型（64×64 精細版：含雙層眼線與高光） ===
function drawEyes(eyeShape, eyeCol, shiftX, headY, blink, outline) {
  const lx = 26 + shiftX;
  const rx = 34 + shiftX;
  const y = headY + 8;
  const eyeDark = shadeHex(eyeCol, -0.35);

  if (blink) {
    px(lx, y + 2, outline, 4, 1);
    px(rx, y + 2, outline, 4, 1);
    return;
  }

  if (eyeShape === "round") {
    // 圓亮大眼（4×4）
    px(lx, y, outline, 4, 1);
    px(lx, y + 1, "#FFFFFF", 4, 3);
    px(lx + 1, y + 1, eyeCol, 2, 3);
    px(lx + 1, y + 1, eyeDark, 2, 1);
    px(lx + 1, y + 1, "#FFFFFF", 1, 1);

    px(rx, y, outline, 4, 1);
    px(rx, y + 1, "#FFFFFF", 4, 3);
    px(rx + 1, y + 1, eyeCol, 2, 3);
    px(rx + 1, y + 1, eyeDark, 2, 1);
    px(rx + 1, y + 1, "#FFFFFF", 1, 1);
  } else if (eyeShape === "almond") {
    // 溫柔杏眼
    px(lx, y + 1, outline, 4, 1);
    px(lx, y + 2, "#FFFFFF", 4, 2);
    px(lx + 1, y + 2, eyeCol, 2, 2);
    px(lx + 1, y + 2, "#FFFFFF", 1, 1);

    px(rx, y + 1, outline, 4, 1);
    px(rx, y + 2, "#FFFFFF", 4, 2);
    px(rx + 1, y + 2, eyeCol, 2, 2);
    px(rx + 1, y + 2, "#FFFFFF", 1, 1);
  } else if (eyeShape === "sharp") {
    // 銳利鳳眼：外眼角上提
    px(lx, y, outline, 2, 1); px(lx + 2, y + 1, outline, 2, 1);
    px(lx, y + 1, "#FFFFFF", 2, 2); px(lx + 1, y + 1, eyeCol, 2, 2); px(lx + 1, y + 1, "#FFFFFF", 1, 1);

    px(rx + 2, y, outline, 2, 1); px(rx, y + 1, outline, 2, 1);
    px(rx + 2, y + 1, "#FFFFFF", 2, 2); px(rx + 1, y + 1, eyeCol, 2, 2); px(rx + 1, y + 1, "#FFFFFF", 1, 1);
  } else if (eyeShape === "droopy") {
    // 無辜下垂眼：外眼角下垂
    px(lx + 1, y + 1, outline, 3, 1); px(lx, y + 2, outline, 1, 1);
    px(lx, y + 2, "#FFFFFF", 4, 2); px(lx + 1, y + 2, eyeCol, 2, 2); px(lx, y + 3, eyeCol, 2, 1);
    px(lx + 1, y + 2, "#FFFFFF", 1, 1);

    px(rx, y + 1, outline, 3, 1); px(rx + 3, y + 2, outline, 1, 1);
    px(rx, y + 2, "#FFFFFF", 4, 2); px(rx + 1, y + 2, eyeCol, 2, 2); px(rx + 2, y + 3, eyeCol, 2, 1);
    px(rx + 1, y + 2, "#FFFFFF", 1, 1);
  } else {
    // 沉穩細長眼
    px(lx, y + 1, outline, 4, 1);
    px(lx, y + 2, "#FFFFFF", 4, 1); px(lx + 1, y + 2, eyeCol, 2, 1);
    px(rx, y + 1, outline, 4, 1);
    px(rx, y + 2, "#FFFFFF", 4, 1); px(rx + 1, y + 2, eyeCol, 2, 1);
  }
}

// === 繪製 5 種鼻子（含無） ===
function drawNose(noseType, shiftX, headY, skinDark) {
  if (noseType === "none") return;
  const cx = 31 + shiftX;
  const y = headY + 11;
  if (noseType === "minimal") {
    px(cx, y + 1, skinDark, 1, 1);
  } else if (noseType === "small") {
    px(cx, y, skinDark, 1, 2);
  } else if (noseType === "straight") {
    px(cx, y - 1, skinDark, 1, 3);
    px(cx + 1, y + 1, skinDark, 1, 1);
  } else if (noseType === "button") {
    px(cx, y + 1, skinDark, 2, 1);
  }
}

// === 繪製 5 種嘴型 ===
function drawMouth(mouthType, shiftX, headY, outline) {
  const cx = 30 + shiftX;
  const y = headY + 14;
  const lip = "#9E5343";
  if (mouthType === "smile") {
    px(cx, y - 1, lip, 1, 1);
    px(cx + 1, y, lip, 2, 1);
    px(cx + 3, y - 1, lip, 1, 1);
  } else if (mouthType === "grin") {
    px(cx, y - 1, outline, 4, 2);
    px(cx + 1, y - 1, "#FFFFFF", 2, 1);
  } else if (mouthType === "calm") {
    px(cx, y, lip, 4, 1);
  } else if (mouthType === "cat") {
    px(cx, y - 1, lip, 1, 1); px(cx + 1, y, lip, 1, 1);
    px(cx + 2, y - 1, lip, 1, 1); px(cx + 3, y, lip, 1, 1);
  } else if (mouthType === "pout") {
    px(cx + 1, y - 1, "#C9684B", 2, 2);
  }
}

// === 繪製特殊特徵（人類與動物化共用） ===
function drawSpecialMarks(mark, shiftX, headY, outline, isDarkFace) {
  if (!mark || mark === "none") return;
  const moleCol = isDarkFace ? "#F8FAFC" : outline;
  if (mark === "tearMole") {
    px(37 + shiftX, headY + 12, moleCol, 1, 1);
  } else if (mark === "mouthMole") {
    px(28 + shiftX, headY + 14, moleCol, 1, 1);
  } else if (mark === "freckles") {
    const fc = isDarkFace ? "#E2C29B" : "#B57B50";
    px(25 + shiftX, headY + 12, fc, 1, 1); px(27 + shiftX, headY + 13, fc, 1, 1);
    px(36 + shiftX, headY + 12, fc, 1, 1); px(38 + shiftX, headY + 13, fc, 1, 1);
  } else if (mark === "bandage") {
    px(30 + shiftX, headY + 11, "#F5E6D3", 4, 2);
    px(31 + shiftX, headY + 11, "#E2C29B", 2, 2);
  } else if (mark === "cheekScar") {
    px(25 + shiftX, headY + 12, "#C95B50", 3, 1);
    px(26 + shiftX, headY + 11, "#C95B50", 1, 3);
  } else if (mark === "browScar") {
    px(35 + shiftX, headY + 5, "#C95B50", 1, 4);
  } else if (mark === "eyepatch") {
    px(33 + shiftX, headY + 7, "#1E1B18", 5, 4);
    px(34 + shiftX, headY + 8, "#3A322C", 3, 2);
    px(32 + shiftX, headY + 7, "#1E1B18", 1, 1);
    px(31 + shiftX, headY + 6, "#1E1B18", 1, 1);
    px(38 + shiftX, headY + 8, "#1E1B18", 2, 1);
  } else if (mark === "birthmark") {
    const bm = isDarkFace ? "#7C4A3B" : "#A65D4E";
    px(24 + shiftX, headY + 12, bm, 3, 2);
    px(25 + shiftX, headY + 11, bm, 2, 1);
  }
}

// === 後髮層（畫在披風與身體後方，正面不擋衣服） ===
function drawBackHair(style, fStartX, faceW, headY, hair, hairDark, hairLight, outline, isBack) {
  if (style === "fullBald" || style === "stubbleBald") return;
  if (style === "longStraight") {
    drawRoundedBox(fStartX - 3, headY + 3, faceW + 6, 25, hairDark, outline);
    px(fStartX - 1, headY + 6, hair, 2, 19);
    px(fStartX + faceW - 1, headY + 6, hair, 2, 19);
    if (isBack) {
      px(fStartX, headY + 5, hair, faceW, 20);
      px(fStartX + 3, headY + 8, hairLight, 2, 12);
      px(fStartX + faceW - 5, headY + 8, hairLight, 2, 12);
    }
  } else if (style === "longWavy") {
    drawRoundedBox(fStartX - 4, headY + 4, faceW + 8, 25, hairDark, outline);
    for (let ry = 0; ry < 20; ry += 4) {
      px(fStartX - 3, headY + 6 + ry, hair, 3, 2);
      px(fStartX + faceW, headY + 6 + ry, hair, 3, 2);
      px(fStartX - 2, headY + 8 + ry, hairLight, 2, 1);
      px(fStartX + faceW, headY + 8 + ry, hairLight, 2, 1);
    }
    if (isBack) {
      px(fStartX, headY + 6, hair, faceW, 20);
      for (let ry = 2; ry < 18; ry += 4) px(fStartX + 2, headY + 6 + ry, hairLight, faceW - 4, 1);
    }
  } else if (style === "wolfCut") {
    drawRoundedBox(fStartX - 3, headY + 5, faceW + 6, 18, hairDark, outline);
    px(fStartX - 4, headY + 17, hair, 3, 4);
    px(fStartX + faceW + 1, headY + 17, hair, 3, 4);
  } else if (style === "bobCut") {
    drawRoundedBox(fStartX - 3, headY + 3, faceW + 6, 17, hairDark, outline);
  } else if (style === "himeCut") {
    drawRoundedBox(fStartX - 3, headY + 3, faceW + 6, 23, hairDark, outline);
  } else if (style === "highPonytail") {
    drawRoundedBox(fStartX + faceW, headY - 2, 6, 16, hair, outline);
    px(fStartX + faceW + 2, headY + 1, hairLight, 2, 6);
    px(fStartX + faceW, headY + 2, "#C9684B", 2, 2);
  } else if (style === "lowPonytail") {
    drawRoundedBox(fStartX + faceW - 1, headY + 10, 6, 15, hair, outline);
    px(fStartX + faceW - 1, headY + 11, "#C9684B", 2, 2);
  } else if (style === "twintails") {
    drawRoundedBox(fStartX - 6, headY + 4, 5, 18, hair, outline);
    drawRoundedBox(fStartX + faceW + 1, headY + 4, 5, 18, hair, outline);
    px(fStartX - 2, headY + 6, "#C9684B", 2, 2);
    px(fStartX + faceW, headY + 6, "#C9684B", 2, 2);
  }
}

// === 前髮與頭頂層（64×64 日系 RPG 蓬鬆髮束感） ===
function drawFrontHair(style, fStartX, faceW, headY, hair, hairDark, hairLight, outline, isBack) {
  if (style === "fullBald") return;
  if (style === "stubbleBald") {
    px(fStartX + 1, headY + 1, "#94A3B8", faceW - 2, isBack ? 14 : 3);
    return;
  }

  if (isBack) {
    drawRoundedBox(fStartX - 1, headY - 2, faceW + 2, 20, hair, outline);
    px(fStartX + 2, headY, hairLight, faceW - 4, 2);
    px(fStartX, headY + 14, hairDark, faceW, 3);
    return;
  }

  if (style === "buzzCut") {
    drawRoundedBox(fStartX - 1, headY - 1, faceW + 2, 6, hair, outline);
    px(fStartX + 2, headY, hairLight, faceW - 4, 1);
    return;
  }

  // 階梯狀自然頭頂輪廓（取代原本死板的方塊）
  px(fStartX + 1, headY - 4, outline, faceW - 2, 1);
  px(fStartX - 1, headY - 3, outline, faceW + 2, 1);
  px(fStartX - 2, headY - 2, outline, faceW + 4, 6);
  px(fStartX + 1, headY - 3, hair, faceW - 2, 1);
  px(fStartX - 1, headY - 2, hair, faceW + 2, 5);
  // 蓬鬆頂部高光與髮束陰影
  px(fStartX + 2, headY - 2, hairLight, faceW - 5, 2);
  px(fStartX + 4, headY - 1, hair, 2, 1);
  px(fStartX + faceW - 5, headY - 1, hair, 2, 1);

  // 兩側鬢角收邊
  px(fStartX - 2, headY + 3, outline, 2, 4);
  px(fStartX - 1, headY + 3, hairDark, 2, 4);
  px(fStartX + faceW, headY + 3, outline, 2, 4);
  px(fStartX + faceW - 1, headY + 3, hairDark, 2, 4);

  if (style === "shortCrop") {
    // 經典 RPG 層次短髮瀏海（參考勇者髮束）
    px(fStartX + 3, headY - 5, outline, 4, 2); px(fStartX + 4, headY - 4, hair, 3, 2);
    px(fStartX + 10, headY - 5, outline, 3, 2); px(fStartX + 10, headY - 4, hair, 2, 2);
    px(fStartX + 1, headY + 3, hair, 3, 3);
    px(fStartX + 5, headY + 3, hair, 4, 3); px(fStartX + 6, headY + 5, hairDark, 2, 1);
    px(fStartX + 11, headY + 3, hair, 4, 3);
  } else if (style === "sidePart") {
    px(fStartX + 1, headY + 3, hair, 10, 3);
    px(fStartX + 11, headY + 2, hairDark, 2, 2);
    px(fStartX + faceW - 3, headY + 3, hair, 2, 3);
  } else if (style === "spiky") {
    px(25, headY - 6, outline, 3, 3); px(26, headY - 5, hair, 2, 3);
    px(31, headY - 7, outline, 4, 4); px(32, headY - 6, hair, 2, 4);
    px(37, headY - 6, outline, 3, 3); px(37, headY - 5, hair, 2, 3);
    px(fStartX + 1, headY + 3, hair, 3, 3);
    px(fStartX + 7, headY + 3, hair, 3, 4);
    px(fStartX + faceW - 4, headY + 3, hair, 3, 3);
  } else if (style === "commaBangs") {
    px(fStartX + 1, headY + 3, hair, 6, 3);
    px(fStartX + 5, headY + 5, hairDark, 2, 2);
    px(fStartX + faceW - 5, headY + 3, hair, 4, 3);
  } else if (style === "centerPart") {
    px(fStartX + 1, headY + 3, hair, 6, 4);
    px(fStartX + faceW - 7, headY + 3, hair, 6, 4);
    px(31, headY + 1, hairDark, 2, 3);
  } else if (style === "curlyFluff") {
    drawRoundedBox(fStartX - 3, headY - 4, faceW + 6, 9, hair, outline);
    for (let cx = fStartX; cx < fStartX + faceW; cx += 3) {
      px(cx, headY - 2, hairLight, 2, 2);
      px(cx + 1, headY + 2, hairDark, 2, 2);
    }
  } else if (style === "bowlCut") {
    px(fStartX - 2, headY + 2, outline, faceW + 4, 4);
    px(fStartX - 1, headY + 2, hair, faceW + 2, 3);
  } else if (style === "wolfCut") {
    px(fStartX - 1, headY + 3, hair, 3, 7);
    px(fStartX + faceW - 2, headY + 3, hair, 3, 7);
    px(fStartX + 4, headY + 3, hairDark, 2, 3);
    px(fStartX + 10, headY + 3, hairDark, 2, 3);
  } else if (style === "bobCut") {
    px(fStartX - 2, headY + 3, hair, 3, 11);
    px(fStartX + faceW - 1, headY + 3, hair, 3, 11);
    px(fStartX + 2, headY + 3, hair, faceW - 4, 3);
  } else if (style === "himeCut") {
    px(fStartX + 1, headY + 2, hair, faceW - 2, 3);
    px(fStartX - 1, headY + 4, hair, 3, 10);
    px(fStartX + faceW - 2, headY + 4, hair, 3, 10);
  } else if (style === "longStraight") {
    px(fStartX - 1, headY + 3, hair, 2, 8);
    px(fStartX + faceW - 1, headY + 3, hair, 2, 8);
    px(fStartX + 2, headY + 3, hair, faceW - 4, 3);
  } else if (style === "longWavy") {
    px(fStartX - 1, headY + 3, hair, 3, 7);
    px(fStartX + faceW - 2, headY + 3, hair, 3, 7);
    px(fStartX + 3, headY + 3, hairLight, 4, 2);
    px(fStartX + 10, headY + 3, hairDark, 4, 2);
  } else if (style === "highPonytail" || style === "lowPonytail") {
    px(fStartX + 1, headY + 3, hair, 3, 3);
    px(fStartX + faceW - 4, headY + 3, hair, 3, 3);
    px(fStartX + 5, headY + 3, hair, 4, 2);
  } else if (style === "twintails") {
    px(fStartX + 1, headY + 3, hair, 3, 3);
    px(fStartX + 6, headY + 3, hair, 4, 2);
    px(fStartX + faceW - 4, headY + 3, hair, 3, 3);
  }
}

// === 1. 繪製 64×64 精細 RPG 像素人形（男生／女生／動物化） ===
function drawPixelHumanoid(tick) {
  activeCtx = offCtx;
  const id = studioState.identity;
  const app = studioState.appearance;
  const hum = studioState.body.humanoid;
  const mode = id.characterType || "male";
  const isFemale = mode === "female";
  const isAnimalize = mode === "animalize";
  const sp = id.species || "blackBear";
  const angle = studioState.camera.view || "front";
  const isBack = angle === "back";
  const isSide = angle === "side";
  const is3Q = angle === "threeQuarter";
  const pose = studioState.animation.current || "stand";

  const outline = "#241914";
  const skin = app.skin.color || "#F3D2B3";
  const skinLight = shadeHex(skin, 0.08);
  const skinDark = shadeHex(skin, -0.18);
  const hair = app.hair.color || "#3A322C";
  const hairLight = shadeHex(hair, 0.24);
  const hairDark = shadeHex(hair, -0.25);
  const fur = app.fur.color || "#2B2827";
  const furDark = shadeHex(fur, -0.22);
  const eyeCol = app.eyes.color || "#2C3E50";

  // 四階 RPG 服裝配色
  const tunic = isFemale ? "#4E8969" : "#256396";
  const tunicLight = shadeHex(tunic, 0.18);
  const tunicDark = shadeHex(tunic, -0.26);
  const cape = isFemale ? "#C96045" : "#A82A2A";
  const capeLight = shadeHex(cape, 0.16);
  const capeDark = shadeHex(cape, -0.28);
  const pants = isFemale ? "#C98A63" : "#D6C5A3";
  const pantsDark = shadeHex(pants, -0.2);
  const boot = "#7A4B2A";
  const bootLight = "#9A623B";
  const bootDark = "#4A2C18";

  // 身高鎖定腳底在草地（y=56）
  const heightVal = toFiniteNumber(hum.height, 1.0);
  const heightDelta = Math.round((heightVal - 1.0) * 14);
  const legLenVal = toFiniteNumber(hum.legLength, 1.0);
  const legExtra = Math.round((legLenVal - 1.0) * 6) + Math.round(heightDelta * 0.6);
  const torsoExtra = Math.round(heightDelta * 0.4);
  const shExtra = Math.round((toFiniteNumber(hum.shoulderWidth, 1) - 1) * 5);

  const muscle = toFiniteNumber(hum.muscleLevel, 20);
  const limbThick = muscle >= 70 ? 2 : (muscle >= 40 ? 1 : 0);

  const breath = (pose === "stand" && tick % 2 === 1) ? 1 : 0;
  const jumpY = pose === "jump" ? -5 : (pose === "crouch" ? 3 : 0);

  const legH = Math.max(6, 9 + legExtra);
  const torsoH = Math.max(13, 15 + torsoExtra);
  const footBottomY = 56 + jumpY;
  const legTopY = footBottomY - (legH + 6);
  const torsoTopY = legTopY - torsoH + breath;
  const headH = (isAnimalize && sp === "sambarDeer") ? 18 : 16;
  const headY = torsoTopY - headH - 1;

  const faceW = isAnimalize
    ? (sp === "sambarDeer" ? 16 : 18)
    : (app.face.shape === "round" ? 19 : (app.face.shape === "pointed" ? 16 : 18));
  const fStartX = 32 - Math.floor(faceW / 2);

  // 1) 後髮層
  drawBackHair(app.hair.style, fStartX, faceW, headY, hair, hairDark, hairLight, outline, isBack);

  // 2) 動物化尾巴
  if (isAnimalize) {
    drawRoundedBox(15, legTopY - 4, 8, 5, fur, outline);
  }

  // 3) 飄逸 RPG 披風（下襬自然外擴＋皺褶陰影）
  const capeW = 20 + shExtra * 2;
  const capeX = 32 - Math.floor(capeW / 2);
  px(capeX, torsoTopY + 3, outline, capeW, torsoH + 4);
  px(capeX + 1, torsoTopY + 4, capeDark, capeW - 2, torsoH + 2);
  px(capeX + 2, torsoTopY + 4, cape, capeW - 4, torsoH);
  // 下襬外擴
  px(capeX - 2, legTopY + 1, outline, 4, 6); px(capeX - 1, legTopY + 2, cape, 3, 4);
  px(capeX + capeW - 2, legTopY + 1, outline, 4, 6); px(capeX + capeW - 2, legTopY + 2, cape, 3, 4);

  // 4) 裝備：背包（非背面時在側後方）
  const slots = new Set((currentFullState?.equipmentSlots || []).filter(s => s.items).map(s => String(s.slot_type).toLowerCase()));
  if (slots.has("back") && !isBack) {
    drawRoundedBox(39 + shExtra, torsoTopY, 7, 10, "#8C6239", outline);
    px(40 + shExtra, torsoTopY + 2, "#A67B5B", 5, 3);
  }

  // 5) 雙腿與翻口冒險靴
  const strideOffset = pose === "stride" ? (tick % 2 === 0 ? 2 : -2) : 0;
  const jumpSpread = pose === "jump" ? 2 : 0;
  const legW = 4 + limbThick;
  const leftLegX = 26 - limbThick - jumpSpread;
  const rightLegX = 34 + jumpSpread;

  const drawLeg = (lx, yOff, isLeft) => {
    const ly = legTopY + yOff;
    px(lx - 1, ly, outline, legW + 2, legH + 6);
    // 褲管＋內側陰影
    px(lx, ly, pants, legW, legH);
    px(isLeft ? lx + legW - 1 : lx, ly, pantsDark, 1, legH);
    // 翻口靴緣（比小腿寬 1px）
    px(lx - 1, ly + legH - 1, outline, legW + 2, 2);
    px(lx, ly + legH, bootLight, legW, 1);
    // 靴身與高光
    px(lx, ly + legH + 1, boot, legW, 4);
    px(isLeft ? lx + 1 : lx + legW - 2, ly + legH + 1, bootLight, 1, 3);
    // 鞋尖
    px(isLeft ? lx - 1 : lx, ly + legH + 4, bootDark, legW + 1, 2);
  };
  drawLeg(leftLegX, strideOffset, true);
  drawLeg(rightLegX, -strideOffset, false);

  // 6) 軀幹與 RPG 探險服
  const torsoW = 14 + shExtra * 2 + limbThick * 2;
  const torsoX = 32 - Math.floor(torsoW / 2);
  drawRoundedBox(torsoX - 1, torsoTopY, torsoW + 2, torsoH + 2, tunic, outline);
  // 胸口亮面與兩側陰影
  px(torsoX + 2, torsoTopY + 4, tunicLight, torsoW - 4, 4);
  px(torsoX, torsoTopY + 1, tunicDark, 2, torsoH);
  px(torsoX + torsoW - 2, torsoTopY + 1, tunicDark, 2, torsoH);
  // 金色中央飾線
  if (!isBack) {
    px(31, torsoTopY + 5, "#D9A74A", 2, 4);
    if (muscle >= 45) {
      px(32 - 4, torsoTopY + 7, tunicDark, 3, 1);
      px(32 + 1, torsoTopY + 7, tunicDark, 3, 1);
    }
  }
  // 立體領巾＋金色領扣
  px(torsoX - 1, torsoTopY + 1, outline, torsoW + 2, 4);
  px(torsoX, torsoTopY + 1, cape, torsoW, 3);
  px(torsoX + 2, torsoTopY + 1, capeLight, torsoW - 4, 1);
  px(torsoX + 1, torsoTopY + 3, capeDark, torsoW - 2, 1);
  if (!isBack) px(34, torsoTopY + 2, "#F6E05E", 2, 2);

  // 皮革腰帶與金色腰帶扣
  px(torsoX, legTopY - 4, "#4A2C18", torsoW, 2);
  px(30, legTopY - 4, "#B7791F", 4, 2);
  px(31, legTopY - 4, "#F6E05E", 2, 2);

  // 衣襬／短裙
  if (isFemale) {
    drawRoundedBox(torsoX - 2, legTopY - 2, torsoW + 4, 6, pants, outline);
    px(torsoX, legTopY - 1, pantsDark, 2, 4);
    px(torsoX + torsoW - 2, legTopY - 1, pantsDark, 2, 4);
  } else {
    px(torsoX, legTopY - 2, tunic, torsoW, 3);
    px(31, legTopY - 1, outline, 2, 2); // 前開衩
  }

  if (slots.has("back") && isBack) {
    drawRoundedBox(24, torsoTopY + 2, 16, 14, "#8C6239", outline);
    px(26, torsoTopY + 4, "#A67B5B", 12, 4);
    px(26, torsoTopY + 10, "#59402E", 12, 3);
  }

  // 7) 手臂（含護腕與圓潤手掌）
  const armLen = Math.round(toFiniteNumber(hum.armLength, 1) * 10);
  const armW = 3 + limbThick;

  if (pose === "jump") {
    for (let i = 0; i < 4; i++) {
      drawRoundedBox(torsoX - 3 - i * 2, torsoTopY + 2 - i * 2, armW + 1, 4, i === 3 ? skin : (i === 2 ? boot : tunic), outline);
      drawRoundedBox(torsoX + torsoW - 1 + i * 2, torsoTopY + 2 - i * 2, armW + 1, 4, i === 3 ? skin : (i === 2 ? boot : tunic), outline);
    }
  } else {
    // 左臂
    drawRoundedBox(torsoX - armW - 1, torsoTopY + 2, armW + 1, armLen + 1, tunic, outline);
    px(torsoX - armW, torsoTopY + armLen - 4, boot, armW - 1, 3); // 皮革護腕
    px(torsoX - armW, torsoTopY + armLen - 1, skin, armW - 1, 2);

    if (pose === "wave") {
      const waveShift = tick % 2 === 0 ? 0 : 1;
      px(torsoX + torsoW, torsoTopY + 2, outline, 5, 4);
      px(torsoX + torsoW, torsoTopY + 3, tunic, 4, 2);
      drawRoundedBox(torsoX + torsoW + 3 + waveShift, torsoTopY - 4, armW + 1, 10, tunic, outline);
      px(torsoX + torsoW + 4 + waveShift, torsoTopY - 3, skin, armW - 1, 3);
      px(torsoX + torsoW + 4 + waveShift, torsoTopY, boot, armW - 1, 2);
    } else {
      drawRoundedBox(torsoX + torsoW, torsoTopY + 2, armW + 1, armLen + 1, tunic, outline);
      px(torsoX + torsoW + 1, torsoTopY + armLen - 4, boot, armW - 1, 3);
      px(torsoX + torsoW + 1, torsoTopY + armLen - 1, skin, armW - 1, 2);
    }
  }

  // 裝備：手持羅盤
  if (slots.has("hand") || slots.has("accessory")) {
    const cx = pose === "wave" ? torsoX + torsoW + 5 : torsoX + torsoW + armW + 1;
    const cy = pose === "wave" ? torsoTopY - 6 : torsoTopY + armLen - 3;
    drawRoundedBox(cx, cy, 5, 5, "#D9A74A", outline);
    px(cx + 2, cy + 2, "#C0392B", 1, 1);
  }

  // 8) 頸部與陰影
  px(29, torsoTopY - 2, outline, 6, 3);
  px(30, torsoTopY - 2, skinDark, 4, 2);

  // 9) 動物化耳朵與鹿角
  if (isAnimalize) {
    if (sp === "blackBear" || sp === "leopardCat") {
      drawRoundedBox(fStartX, headY - 4, 5, 5, fur, outline);
      drawRoundedBox(fStartX + faceW - 5, headY - 4, 5, 5, fur, outline);
      if (sp === "leopardCat" && isBack) {
        px(fStartX + 2, headY - 2, "#FFFFFF", 1, 1);
        px(fStartX + faceW - 3, headY - 2, "#FFFFFF", 1, 1);
      }
    } else if (sp === "cat") {
      px(fStartX, headY - 5, outline, 5, 6); px(fStartX + 1, headY - 4, fur, 3, 4); px(fStartX + 2, headY - 3, "#F4B8B8", 1, 2);
      px(fStartX + faceW - 5, headY - 5, outline, 5, 6); px(fStartX + faceW - 4, headY - 4, fur, 3, 4); px(fStartX + faceW - 3, headY - 3, "#F4B8B8", 1, 2);
    } else if (sp === "rabbit") {
      drawRoundedBox(fStartX + 1, headY - 10, 5, 11, fur, outline); px(fStartX + 3, headY - 7, "#F5B8B8", 1, 6);
      drawRoundedBox(fStartX + faceW - 6, headY - 10, 5, 11, fur, outline); px(fStartX + faceW - 4, headY - 7, "#F5B8B8", 1, 6);
    } else if (sp === "sambarDeer") {
      drawRoundedBox(fStartX - 4, headY + 1, 5, 4, fur, outline);
      drawRoundedBox(fStartX + faceW - 1, headY + 1, 5, 4, fur, outline);
      if ((app.fur.deerSex || "male") === "male") {
        px(fStartX + 1, headY - 7, "#6E4427", 2, 7); px(fStartX - 2, headY - 5, "#6E4427", 3, 2);
        px(fStartX + faceW - 3, headY - 7, "#6E4427", 2, 7); px(fStartX + faceW - 1, headY - 5, "#6E4427", 3, 2);
      }
    } else if (sp === "dog") {
      const earStyle = app.fur.dogEarStyle || "floppy";
      const leftUp = earStyle === "upright" || earStyle === "leftUp";
      const rightUp = earStyle === "upright" || earStyle === "rightUp";
      if (leftUp) drawRoundedBox(fStartX, headY - 5, 5, 6, fur, outline);
      else drawRoundedBox(fStartX - 4, headY + 2, 4, 9, furDark, outline);
      if (rightUp) drawRoundedBox(fStartX + faceW - 5, headY - 5, 5, 6, fur, outline);
      else drawRoundedBox(fStartX + faceW, headY + 2, 4, 9, furDark, outline);
    }
  } else {
    // 人類耳朵
    px(fStartX - 2, headY + 8, outline, 2, 4); px(fStartX - 1, headY + 9, skinDark, 1, 2);
    px(fStartX + faceW, headY + 8, outline, 2, 4); px(fStartX + faceW, headY + 9, skinDark, 1, 2);
  }

  // 10) 階梯圓弧臉型（不再是直角方塊）
  const faceColor = isAnimalize ? fur : skin;
  const faceShade = isAnimalize ? furDark : skinDark;
  px(fStartX + 1, headY, outline, faceW - 2, 1);
  px(fStartX - 1, headY + 1, outline, faceW + 2, headH - 4);
  px(fStartX, headY + headH - 3, outline, faceW, 2);
  px(fStartX + 2, headY + headH - 1, outline, faceW - 4, 1);

  px(fStartX + 1, headY + 1, faceColor, faceW - 2, headH - 4);
  px(fStartX, headY + 2, faceColor, faceW, headH - 5);
  px(fStartX + 2, headY + headH - 3, faceColor, faceW - 4, 2);
  // 臉部立體光影（額頭亮面＋下巴與右側柔和陰影）
  if (!isAnimalize) {
    px(fStartX + 2, headY + 2, skinLight, faceW - 6, 3);
  }
  px(fStartX + 2, headY + headH - 3, faceShade, faceW - 4, 1);
  px(fStartX + faceW - 2, headY + 3, faceShade, 1, headH - 6);

  // 11) 五官與特殊特徵（非背面）
  if (!isBack) {
    const shiftX = isSide ? 2 : (is3Q ? 1 : 0);
    const blink = tick % 12 === 0;
    const eyeYOff = (isAnimalize && sp === "sambarDeer") ? 1 : 0;

    drawEyebrows(app.eyebrows.shape, shiftX, headY + eyeYOff, isAnimalize ? outline : hairDark);
    drawEyes(app.eyes.shape, eyeCol, shiftX, headY + eyeYOff, blink, outline);

    if (isAnimalize) {
      const mY = headY + headH - 6;
      px(29 + shiftX, mY, getAnimalMeta(sp).muzzle, 6, 3);
      px(31 + shiftX, mY, sp === "rabbit" ? "#E88D8D" : outline, 2, 1);
      if (sp === "cat" || sp === "leopardCat") {
        px(fStartX - 3, mY, outline, 3, 1); px(fStartX - 3, mY + 2, outline, 3, 1);
        px(fStartX + faceW, mY, outline, 3, 1); px(fStartX + faceW, mY + 2, outline, 3, 1);
        if (sp === "leopardCat") {
          px(30 + shiftX, headY + 3, "#4A2C18", 1, 2);
          px(33 + shiftX, headY + 3, "#4A2C18", 1, 2);
        }
      }
    } else {
      // 淡淡腮紅
      px(fStartX + 2 + shiftX, headY + 12, "#E8A09A", 2, 1);
      px(fStartX + faceW - 4 + shiftX, headY + 12, "#E8A09A", 2, 1);
      drawNose(app.nose.shape, shiftX, headY, skinDark);
      drawMouth(app.mouth.shape, shiftX, headY, outline);
    }

    drawSpecialMarks(app.markings.specialMark, shiftX, headY + eyeYOff, outline, isAnimalize && sp === "blackBear");
  }

  // 12) 前髮與頭頂層
  drawFrontHair(app.hair.style, fStartX, faceW, headY, hair, hairDark, hairLight, outline, isBack);

  // 13) 裝備：探險帽
  if (slots.has("head")) {
    px(fStartX - 3, headY - 2, outline, faceW + 6, 3);
    px(fStartX - 2, headY - 1, "#B69168", faceW + 4, 1);
    drawRoundedBox(fStartX, headY - 7, faceW, 6, "#C9A679", outline);
    px(fStartX + 1, headY - 3, "#2F5D50", faceW - 2, 1);
  }
}
// === 2. 繪製 64×64 像素純動物夥伴（繪於 spriteCanvas 以支援腳底錨點縮放） ===
function drawPixelAnimal(tick) {
  spriteCtx.clearRect(0, 0, 64, 64);
  activeCtx = spriteCtx;

  const id = studioState.identity;
  const app = studioState.appearance;
  const sp = id.species || "blackBear";
  const meta = getAnimalMeta(sp);
  const fur = app.fur.color || meta.fur;
  const furDark = shadeHex(fur, -0.22);
  const furLight = shadeHex(fur, 0.16);
  const outline = "#1E1815";

  const pose = studioState.animation.current || "stand";
  const isCrouch = pose === "crouch";
  const isJump = pose === "jump";
  const motion = (isAnimalMotionPaused || isCrouch) ? "paused" : currentAnimalMotion;
  const isWalk = motion === "walk";
  const isRun = motion === "run";

  const step = (isWalk || isRun) ? (tick % 4) : 0;
  // 行走：上下微抬；跑步：前後水平大幅擺動
  const legYA = isWalk ? (step === 1 ? -2 : (step === 3 ? 1 : 0)) : 0;
  const legYB = isWalk ? -legYA : 0;
  const legXA = isRun ? (step === 0 ? -4 : (step === 1 ? -1 : (step === 2 ? 3 : 0))) : 0;
  const legXB = isRun ? (step === 0 ? 4 : (step === 1 ? 1 : (step === 2 ? -3 : 0))) : 0;

  const bob = (motion === "idle" && tick % 2 === 1) ? 1 : (isRun && (step === 0 || step === 2) ? -2 : (isWalk && tick % 2 === 1 ? -1 : 0));
  const poseY = isJump ? -7 : (isCrouch ? 6 : 0);
  const by = 22 + bob + poseY;
  const blink = isCrouch || (motion === "idle" && tick % 14 === 0);

  // 輔助函式：依姿態繪製四肢（趴下水平收折／跳躍斜伸／奔跑前後擺／站立行走）
  const drawLimbs = (fx, bx, topY, w, h) => {
    if (isCrouch) {
      px(fx - 3, topY + 2, outline, w + 4, 4); px(fx - 2, topY + 3, furDark, w + 2, 2);
      px(bx, topY + 2, outline, w + 4, 4); px(bx + 1, topY + 3, furDark, w + 2, 2);
    } else if (isJump) {
      px(fx - 4, topY, outline, w + 2, 5); px(fx - 3, topY + 1, furDark, w, 3);
      px(fx - 6, topY + 3, outline, w + 2, 4); px(fx - 5, topY + 4, furDark, w, 2);
      px(bx + 2, topY, outline, w + 2, 5); px(bx + 3, topY + 1, furDark, w, 3);
      px(bx + 4, topY + 3, outline, w + 2, 4); px(bx + 5, topY + 4, furDark, w, 2);
    } else {
      px(fx + legXA, topY + legYA, outline, w + 2, h);
      px(fx + 1 + legXA, topY + legYA, furDark, w, h - 1);
      px(bx + legXB, topY + legYB, outline, w + 2, h);
      px(bx + 1 + legXB, topY + legYB, furDark, w, h - 1);
    }
  };

  if (sp === "blackBear") {
    px(17, by + 10, outline, 30, 18);
    px(18, by + 11, fur, 28, 16);
    px(18, by + 23, furDark, 28, 4);
    drawLimbs(19, 38, by + 26, 5, 8);
    px(24, by + 17, "#F8FAFC", 3, 2); px(27, by + 19, "#F8FAFC", 10, 2);
    px(37, by + 17, "#F8FAFC", 3, 2); px(30, by + 21, "#F8FAFC", 4, 2);
    px(20, by - 2, outline, 6, 6); px(21, by - 1, fur, 4, 4);
    px(38, by - 2, outline, 6, 6); px(39, by - 1, fur, 4, 4);
    px(21, by + 1, outline, 22, 16); px(22, by + 2, fur, 20, 14);
    px(24, by + 2, furLight, 16, 2);
    px(27, by + 9, meta.muzzle, 10, 6);
    px(30, by + 10, outline, 4, 2); px(31, by + 12, outline, 2, 2);
    if (blink) {
      px(25, by + 7, "#F8FAFC", 3, 1); px(36, by + 7, "#F8FAFC", 3, 1);
    } else {
      px(25, by + 6, "#FFFFFF", 3, 3); px(26, by + 7, "#0F172A", 2, 2);
      px(36, by + 6, "#FFFFFF", 3, 3); px(36, by + 7, "#0F172A", 2, 2);
    }
  } else if (sp === "leopardCat" || sp === "cat") {
    const isLeopard = sp === "leopardCat";
    const tailShift = isRun ? 2 : (tick % 2);
    px(44, by + 10 + tailShift, outline, 5, 11); px(45, by + 11 + tailShift, fur, 3, 9);
    px(47, by + 7 + tailShift, outline, 4, 5); px(48, by + 8 + tailShift, fur, 2, 3);
    px(20, by + 13, outline, 25, 13); px(21, by + 14, fur, 23, 11);
    px(23, by + 22, meta.belly, 19, 3);
    if (!isLeopard && (app.fur.coatPattern === "bicolor" || app.fur.coatPattern === "tricolor")) {
      px(22, by + 20, "#FFF8F0", 20, 5);
      if (app.fur.coatPattern === "tricolor") {
        px(24, by + 15, "#2B2827", 6, 4); px(35, by + 16, "#2B2827", 5, 4);
      }
    }
    if (isLeopard) {
      [[24,16],[30,15],[36,17],[27,20],[33,20],[40,19],[46,13]].forEach(([sx, sy]) => px(sx, by + sy, "#4A2C18", 2, 2));
    }
    drawLimbs(22, 38, by + 25, 3, 9);
    px(17, by + 3, outline, 18, 13); px(18, by + 4, fur, 16, 11);
    if (isLeopard) {
      // 石虎圓耳
      px(17, by, outline, 5, 4); px(18, by + 1, fur, 3, 2);
      px(30, by, outline, 5, 4); px(31, by + 1, fur, 3, 2);
    } else {
      // 貓咪尖立耳
      px(17, by - 2, outline, 5, 6); px(18, by - 1, fur, 3, 4); px(19, by + 1, "#F4B8B8", 1, 2);
      px(30, by - 2, outline, 5, 6); px(31, by - 1, fur, 3, 4); px(32, by + 1, "#F4B8B8", 1, 2);
    }
    px(21, by + 10, "#FFF8F0", 10, 4); px(25, by + 11, "#C9684B", 2, 1);
    // 鬍鬚
    px(14, by + 10, outline, 3, 1); px(14, by + 12, outline, 3, 1);
    px(35, by + 10, outline, 3, 1); px(35, by + 12, outline, 3, 1);
    if (!blink) {
      px(20, by + 8, "#FFFFFF", 3, 2); px(21, by + 8, "#0F172A", 2, 2);
      px(29, by + 8, "#FFFFFF", 3, 2); px(29, by + 8, "#0F172A", 2, 2);
    } else {
      px(20, by + 9, outline, 3, 1); px(29, by + 9, outline, 3, 1);
    }
  } else if (sp === "sambarDeer") {
    if ((app.fur.deerSex || "male") === "male") {
      px(21, by - 8, "#6E4427", 2, 8); px(18, by - 6, "#6E4427", 3, 2);
      px(28, by - 8, "#6E4427", 2, 8); px(30, by - 6, "#6E4427", 3, 2);
    }
    px(22, by + 13, outline, 24, 12); px(23, by + 14, fur, 22, 10);
    px(25, by + 21, meta.belly, 18, 3);
    px(21, by + 5, outline, 8, 12); px(22, by + 6, fur, 6, 10);
    // 兩側大耳
    px(28, by, outline, 5, 4); px(29, by + 1, fur, 3, 2);
    px(16, by + 1, outline, 15, 9); px(17, by + 2, fur, 13, 7);
    px(17, by + 5, meta.muzzle, 4, 3); px(16, by + 5, outline, 2, 2);
    if (!blink) px(22, by + 4, "#0F172A", 2, 2);
    else px(21, by + 5, outline, 3, 1);
    drawLimbs(23, 40, by + 24, 2, 11);
  } else if (sp === "rabbit") {
    px(41, by + 20, outline, 5, 5); px(42, by + 21, "#FFF8F0", 3, 3);
    px(22, by + 14, outline, 20, 15); px(23, by + 15, fur, 18, 13);
    px(25, by + 24, meta.belly, 14, 4);
    px(23, by - 6, outline, 5, 13); px(24, by - 5, fur, 3, 11); px(25, by - 3, "#F5B8B8", 1, 7);
    px(30, by - 5, outline, 5, 12); px(31, by - 4, fur, 3, 10);
    px(20, by + 6, outline, 16, 12); px(21, by + 7, fur, 14, 10);
    px(21, by + 12, "#FFF8F0", 5, 3); px(20, by + 12, "#E88D8D", 2, 1);
    if (!blink) px(24, by + 10, "#0F172A", 2, 2);
    else px(24, by + 11, outline, 2, 1);
    drawLimbs(23, 35, by + 28, 4, 5);
  } else {
    // 狗狗（支援 4 種耳型）
    const wag = (tick % 2 === 0) ? -1 : 1;
    px(43, by + 10 + wag, outline, 5, 8); px(44, by + 11 + wag, fur, 3, 6);
    px(20, by + 13, outline, 24, 13); px(21, by + 14, fur, 22, 11);
    if (app.fur.coatPattern === "bicolor" || app.fur.coatPattern === "tricolor") {
      px(22, by + 20, "#FFF8F0", 20, 5);
      if (app.fur.coatPattern === "tricolor") px(28, by + 15, "#2B2827", 8, 5);
    }
    drawLimbs(22, 37, by + 25, 3, 9);
    px(16, by + 3, outline, 18, 13); px(17, by + 4, fur, 16, 11);

    const earStyle = app.fur.dogEarStyle || "floppy";
    const frontUp = earStyle === "upright" || earStyle === "rightUp";
    const backUp = earStyle === "upright" || earStyle === "leftUp";
    if (backUp) {
      px(17, by - 2, outline, 5, 6); px(18, by - 1, fur, 3, 4);
    }
    if (frontUp) {
      px(28, by - 2, outline, 5, 6); px(29, by - 1, furDark, 3, 4);
    } else {
      px(29, by + 6, outline, 6, 10); px(30, by + 7, furDark, 4, 8);
    }
    px(16, by + 10, "#FFF8F0", 7, 4); px(15, by + 10, outline, 3, 2);
    if (!blink) px(22, by + 8, "#0F172A", 2, 2);
    else px(21, by + 9, outline, 3, 1);
  }

  // 伏地休息時頭頂顯示跳動像素 zZ
  if (isCrouch) {
    const zy = by - 5 + (tick % 2);
    px(42, zy, "#334155", 3, 1); px(43, zy + 1, "#334155", 1, 1); px(42, zy + 2, "#334155", 3, 1);
    px(46, zy - 4, "#334155", 4, 1); px(48, zy - 3, "#334155", 1, 1); px(47, zy - 2, "#334155", 1, 1); px(46, zy - 1, "#334155", 4, 1);
  }

  // 以腳底中心 (32, 56) 為錨點，無模糊縮放貼回 offCanvas
  const aScale = toFiniteNumber(studioState.body.animal.scale, 1.0);
  offCtx.save();
  offCtx.imageSmoothingEnabled = false;
  offCtx.translate(32, 56);
  offCtx.scale(aScale, aScale);
  offCtx.drawImage(spriteCanvas, -32, -56);
  offCtx.restore();
}

function renderPixelAvatar() {
  const canvas = getEl("pixelCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const id = studioState.identity;
  const mode = id.characterType || "male";
  const isFullAnimal = mode === "animal";
  const pose = studioState.animation.current || "stand";

  const modeBadge = getEl("stageModeLabel");
  const poseBadge = getEl("stagePoseLabel");
  if (modeBadge) {
    modeBadge.textContent = (mode === "animal" || mode === "animalize")
      ? `${MODE_LABELS[mode]} · ${getAnimalMeta(id.species).label}`
      : MODE_LABELS[mode];
  }
  if (poseBadge) {
    poseBadge.textContent = `動作：${POSE_LABELS[pose] || "自然站立"}`;
  }

  offCtx.clearRect(0, 0, 64, 64);
  const isRunningGrass = isFullAnimal && !isAnimalMotionPaused && currentAnimalMotion === "run" && pose !== "crouch";
  drawGround(stageBgMode === "default", isRunningGrass);

  if (isFullAnimal) {
    drawPixelAnimal(animFrame);
  } else {
    drawPixelHumanoid(animFrame);
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (currentCam === "bust" && !isFullAnimal) {
    ctx.drawImage(offCanvas, 12, 4, 40, 40, 0, 0, canvas.width, canvas.height);
  } else {
    ctx.drawImage(offCanvas, 0, 0, 64, 64, 0, 0, canvas.width, canvas.height);
  }

  if (showGrid) {
    ctx.strokeStyle = "rgba(44, 34, 30, 0.16)";
    ctx.lineWidth = 1;
    const step = canvas.width / 64;
    for (let i = 0; i <= 64; i += 2) {
      const p = Math.round(i * step) + 0.5;
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, canvas.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(canvas.width, p); ctx.stroke();
    }
  }
  if (showCenterLine) {
    ctx.strokeStyle = "#0EA5E9";
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(canvas.width / 2, 0); ctx.lineTo(canvas.width / 2, canvas.height); ctx.stroke();
    ctx.setLineDash([]);
  }
  if (showRatioLines) {
    ctx.strokeStyle = "#D97706";
    ctx.setLineDash([4, 4]);
    [0.35, 0.62, 0.88].forEach(r => {
      const y = Math.round(canvas.height * r);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    });
    ctx.setLineDash([]);
  }

  const activeSlots = (currentFullState?.equipmentSlots || []).filter(s => s.items);
  const tagsBox = getEl("equippedTagsBox");
  if (tagsBox) {
    tagsBox.innerHTML = activeSlots.map(s => `<span class="equipped-tag-pill">✨ ${s.items.name}</span>`).join("");
  }
}

function setCameraMode(mode) {
  currentCam = mode === "bust" ? "bust" : "full";
  studioState.camera.zoom = currentCam;
  const btnEl = getEl("camToggleBtn");
  if (btnEl) btnEl.textContent = currentCam === "bust" ? "🧍 切換全身檢視" : "🔍 切換半身特寫";
  renderPixelAvatar();
}

function setAnimalMotion(mode) {
  const controls = getEl("animalMotionControls");
  if (mode === "paused") {
    isAnimalMotionPaused = true;
  } else {
    currentAnimalMotion = ["idle", "walk", "run"].includes(mode) ? mode : "idle";
    isAnimalMotionPaused = false;
  }
  if (controls) {
    controls.querySelectorAll("[data-animal-motion]").forEach(btn => {
      const m = btn.dataset.animalMotion;
      const active = isAnimalMotionPaused ? m === "paused" : m === currentAnimalMotion;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }
  renderPixelAvatar();
}

function showStatus(text, type) {
  const el = getEl("statusMsg");
  if (!el) return;
  el.textContent = text;
  el.className = `status-msg show ${type}`;
  clearTimeout(showStatus._timer);
  showStatus._timer = setTimeout(() => el.classList.remove("show"), 3500);
}

function updateStudioInterface(characterType) {
  const mode = characterType || "male";
  const isFullAnimal = mode === "animal";
  const isAnimalize = mode === "animalize";
  const sp = studioState.identity.species;

  const humanTabs = getEl("humanStudioTabs");
  const animalTabs = getEl("animalStudioTabs");
  const turnBar = getEl("turnaroundBar");
  if (humanTabs) humanTabs.style.display = isFullAnimal ? "none" : "flex";
  if (animalTabs) animalTabs.style.display = isFullAnimal ? "flex" : "none";
  if (turnBar) turnBar.style.display = isFullAnimal ? "none" : "inline-flex";

  const animizeBlock = getEl("animalizeSpeciesBlock");
  if (animizeBlock) animizeBlock.style.display = isAnimalize ? "flex" : "none";

  // 狗狗耳型與水鹿性別動態顯示
  if (getEl("animizeDogEarRow")) getEl("animizeDogEarRow").style.display = (isAnimalize && sp === "dog") ? "grid" : "none";
  if (getEl("animizeDeerSexRow")) getEl("animizeDeerSexRow").style.display = (isAnimalize && sp === "sambarDeer") ? "grid" : "none";
  if (getEl("animalDogEarRow")) getEl("animalDogEarRow").style.display = (isFullAnimal && sp === "dog") ? "grid" : "none";
  if (getEl("animalDeerSexRow")) getEl("animalDeerSexRow").style.display = (isFullAnimal && sp === "sambarDeer") ? "grid" : "none";

  const catDogBlock = getEl("catDogColorPatternBlock");
  if (catDogBlock) catDogBlock.style.display = (isFullAnimal && (sp === "cat" || sp === "dog")) ? "flex" : "none";

  document.querySelectorAll(".studio-pane").forEach(p => p.classList.remove("active"));
  if (isFullAnimal) {
    const cardPane = getEl("paneAnimalCard");
    if (cardPane) cardPane.classList.add("active");
    setCameraMode("full");
  } else {
    const activeBtn = humanTabs ? humanTabs.querySelector(".studio-tab-btn.active") : null;
    const targetPane = getEl(activeBtn ? activeBtn.dataset.pane : "paneFace");
    if (targetPane) targetPane.classList.add("active");
  }

  const meta = getAnimalMeta(sp);
  const noteEl = getEl("animalCardNote");
  if (noteEl) noteEl.textContent = `目前顯示：${meta.label} — ${meta.note}`;
}

function syncControlsUI() {
  const id = studioState.identity;
  const app = studioState.appearance;
  const hum = studioState.body.humanoid;

  const setChips = (selector, attr, val) => {
    document.querySelectorAll(selector).forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute(attr) === String(val));
    });
  };

  setChips("#modeChips .chip-btn", "data-mode", id.characterType);
  setChips("#animalToHumanModeChips .chip-btn", "data-mode", id.characterType);
  setChips("#speciesChips .chip-btn", "data-species", id.species);
  setChips("#animalizeSpeciesChips .chip-btn", "data-species", id.species);
  setChips("#animizeDogEarChips .chip-btn", "data-dogear", app.fur.dogEarStyle || "floppy");
  setChips("#animalDogEarChips .chip-btn", "data-dogear", app.fur.dogEarStyle || "floppy");
  setChips("#animizeDeerSexChips .chip-btn", "data-deersex", app.fur.deerSex || "male");
  setChips("#animalDeerSexChips .chip-btn", "data-deersex", app.fur.deerSex || "male");
  setChips("#coatPatternChips .chip-btn", "data-coat", app.fur.coatPattern || "single");
  setChips("#coatZoneChips .chip-btn", "data-zone", app.fur.coatZone || "saddle");
  setChips("#furSwatches .swatch-btn", "data-fur", app.fur.color);
  setChips("#turnaroundBar .turn-btn", "data-angle", studioState.camera.view);
  setChips("#faceShapeChips .chip-btn", "data-face", app.face.shape);
  setChips("#skinSwatches .swatch-btn", "data-skin", app.skin.color);
  setChips("#eyeShapeChips .chip-btn", "data-eyeshape", app.eyes.shape);
  setChips("#eyeColorSwatches .swatch-btn", "data-ecolor", app.eyes.color);
  setChips("#browShapeChips .chip-btn", "data-brow", app.eyebrows.shape);
  setChips("#noseShapeChips .chip-btn", "data-nose", app.nose.shape);
  setChips("#mouthShapeChips .chip-btn", "data-mouth", app.mouth.shape);
  setChips("#specialMarkChips .chip-btn", "data-mark", app.markings.specialMark);
  setChips("#hairStyleChips .chip-btn", "data-hair", app.hair.style);
  setChips("#hairSwatches .swatch-btn", "data-hcolor", app.hair.color);
  setChips("#humanPoseChips .chip-btn", "data-pose", studioState.animation.current);
  setChips("#animalPoseChips .chip-btn", "data-pose", studioState.animation.current);

  const bindRatio = (rngId, valId, rawVal) => {
    const safeVal = toFiniteNumber(rawVal, 1);
    const el = getEl(rngId);
    const valEl = getEl(valId);
    if (el) el.value = safeVal;
    if (valEl) valEl.textContent = `${Math.round(safeVal * 100)}%`;
  };
  bindRatio("rngHeight", "valHeight", hum.height);
  bindRatio("rngShoulder", "valShoulder", hum.shoulderWidth);
  bindRatio("rngArmLength", "valArmLength", hum.armLength);
  bindRatio("rngLegLength", "valLegLength", hum.legLength);
  bindRatio("rngAnimalScale", "valAnimalScale", studioState.body.animal.scale);

  const safeMuscle = toFiniteNumber(hum.muscleLevel, 20);
  if (getEl("rngMuscle")) getEl("rngMuscle").value = safeMuscle;
  if (getEl("valMuscle")) getEl("valMuscle").textContent = `${safeMuscle}%`;

  updateStudioInterface(id.characterType);
}

function bindSimpleChip(elId, attr, onSelect) {
  const container = getEl(elId);
  if (!container) return;
  container.addEventListener("click", (e) => {
    const btn = e.target.closest(`[${attr}]`);
    if (!btn) return;
    onSelect(btn.getAttribute(attr));
    syncControlsUI();
    renderPixelAvatar();
  });
}

function bindSliderFast(rngId, valId, setter, fallback = 1, formatFn = null) {
  const rngEl = getEl(rngId);
  const valEl = getEl(valId);
  if (!rngEl) return;
  rngEl.addEventListener("input", (e) => {
    const parsed = toFiniteNumber(e.target.value, fallback);
    setter(parsed);
    if (valEl) valEl.textContent = formatFn ? formatFn(parsed) : `${Math.round(parsed * 100)}%`;
    renderPixelAvatar();
  });
}

function handleCharacterModeChange(m) {
  studioState.identity.characterType = m;
  studioState.identity.gender = m === "female" ? "female" : "male";
  studioState.body.skeletonType = resolveSkeletonType(m, studioState.identity.species);
  if (m === "animal") {
    studioState.camera.view = "front";
    studioState.appearance.fur.color = getAnimalMeta(studioState.identity.species).fur;
    if (!["stand", "crouch", "jump"].includes(studioState.animation.current)) studioState.animation.current = "stand";
  }
  syncControlsUI();
  renderPixelAvatar();
}

function handleSpeciesSelect(sp) {
  studioState.identity.species = sp;
  studioState.body.skeletonType = resolveSkeletonType(studioState.identity.characterType, sp);
  studioState.appearance.fur.color = getAnimalMeta(sp).fur;
  if (sp !== "cat" && sp !== "dog") studioState.appearance.fur.coatPattern = "single";
  syncControlsUI();
  renderPixelAvatar();
}

function initAvatarStudioEvents() {
  const helperBar = getEl("stageHelperBar");
  if (helperBar) {
    helperBar.addEventListener("click", (e) => {
      const bgBtn = e.target.closest("[data-bg]");
      if (!bgBtn) return;
      stageBgMode = bgBtn.dataset.bg;
      const stageEl = getEl("avatarStage");
      if (stageEl) {
        stageEl.classList.remove("bg-white", "bg-gray", "bg-transparent");
        if (stageBgMode !== "default") stageEl.classList.add(`bg-${stageBgMode}`);
      }
      document.querySelectorAll("#stageHelperBar [data-bg]").forEach(b => b.classList.toggle("active", b === bgBtn));
      renderPixelAvatar();
    });
  }

  if (getEl("toggleGridBtn")) {
    getEl("toggleGridBtn").addEventListener("click", (e) => {
      showGrid = !showGrid;
      e.currentTarget.classList.toggle("active", showGrid);
      renderPixelAvatar();
    });
  }
  if (getEl("toggleCenterBtn")) {
    getEl("toggleCenterBtn").addEventListener("click", (e) => {
      showCenterLine = !showCenterLine;
      e.currentTarget.classList.toggle("active", showCenterLine);
      renderPixelAvatar();
    });
  }
  if (getEl("toggleRatioGuideBtn")) {
    getEl("toggleRatioGuideBtn").addEventListener("click", (e) => {
      showRatioLines = !showRatioLines;
      e.currentTarget.classList.toggle("active", showRatioLines);
      renderPixelAvatar();
    });
  }

  bindSimpleChip("turnaroundBar", "data-angle", a => { studioState.camera.view = a; });
  if (getEl("camToggleBtn")) getEl("camToggleBtn").addEventListener("click", () => setCameraMode(currentCam === "bust" ? "full" : "bust"));

  document.querySelectorAll(".studio-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      btn.parentElement?.querySelectorAll(".studio-tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".studio-pane").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      getEl(btn.dataset.pane)?.classList.add("active");
      if (btn.dataset.cam) setCameraMode(btn.dataset.cam);
    });
  });

  bindSimpleChip("modeChips", "data-mode", handleCharacterModeChange);
  bindSimpleChip("animalToHumanModeChips", "data-mode", handleCharacterModeChange);
  bindSimpleChip("speciesChips", "data-species", handleSpeciesSelect);
  bindSimpleChip("animalizeSpeciesChips", "data-species", handleSpeciesSelect);
  bindSimpleChip("animizeDogEarChips", "data-dogear", e => { studioState.appearance.fur.dogEarStyle = e; });
  bindSimpleChip("animalDogEarChips", "data-dogear", e => { studioState.appearance.fur.dogEarStyle = e; });
  bindSimpleChip("animizeDeerSexChips", "data-deersex", s => { studioState.appearance.fur.deerSex = s; });
  bindSimpleChip("animalDeerSexChips", "data-deersex", s => { studioState.appearance.fur.deerSex = s; });
  bindSimpleChip("coatPatternChips", "data-coat", c => { studioState.appearance.fur.coatPattern = c; });
  bindSimpleChip("coatZoneChips", "data-zone", z => { studioState.appearance.fur.coatZone = z; });
  bindSimpleChip("furSwatches", "data-fur", f => { studioState.appearance.fur.color = f; });
  bindSimpleChip("faceShapeChips", "data-face", f => { studioState.appearance.face.shape = f; });
  bindSimpleChip("skinSwatches", "data-skin", s => { studioState.appearance.skin.color = s; });
  bindSimpleChip("eyeShapeChips", "data-eyeshape", e => { studioState.appearance.eyes.shape = e; });
  bindSimpleChip("eyeColorSwatches", "data-ecolor", c => { studioState.appearance.eyes.color = c; });
  bindSimpleChip("browShapeChips", "data-brow", b => { studioState.appearance.eyebrows.shape = b; });
  bindSimpleChip("noseShapeChips", "data-nose", n => { studioState.appearance.nose.shape = n; });
  bindSimpleChip("mouthShapeChips", "data-mouth", m => { studioState.appearance.mouth.shape = m; });
  bindSimpleChip("specialMarkChips", "data-mark", mk => { studioState.appearance.markings.specialMark = mk; });
  bindSimpleChip("hairStyleChips", "data-hair", h => { studioState.appearance.hair.style = h; });
  bindSimpleChip("hairSwatches", "data-hcolor", hc => { studioState.appearance.hair.color = hc; });
  bindSimpleChip("humanPoseChips", "data-pose", p => { studioState.animation.current = p; });
  bindSimpleChip("animalPoseChips", "data-pose", p => { studioState.animation.current = p; });
  bindSimpleChip("animalMotionControls", "data-animal-motion", setAnimalMotion);

  bindSliderFast("rngHeight", "valHeight", v => { studioState.body.humanoid.height = v; });
  bindSliderFast("rngShoulder", "valShoulder", v => { studioState.body.humanoid.shoulderWidth = v; });
  bindSliderFast("rngArmLength", "valArmLength", v => { studioState.body.humanoid.armLength = v; });
  bindSliderFast("rngLegLength", "valLegLength", v => { studioState.body.humanoid.legLength = v; });
  bindSliderFast("rngMuscle", "valMuscle", v => { studioState.body.humanoid.muscleLevel = v; }, 20, v => `${v}%`);
  bindSliderFast("rngAnimalScale", "valAnimalScale", v => { studioState.body.animal.scale = v; });

  if (getEl("randomLookBtn")) {
    getEl("randomLookBtn").addEventListener("click", () => {
      const pick = arr => arr[Math.floor(Math.random() * arr.length)];
      if (studioState.identity.characterType === "animal") {
        handleSpeciesSelect(pick(Object.keys(ANIMAL_META)));
        studioState.appearance.fur.dogEarStyle = pick(["floppy", "upright", "leftUp", "rightUp"]);
        studioState.appearance.fur.deerSex = pick(["male", "female"]);
        studioState.animation.current = pick(["stand", "crouch", "jump"]);
      } else {
        studioState.appearance.skin.color = pick(["#FCE6D4", "#F3D2B3", "#E5BA93", "#D19C6E", "#B57B50"]);
        studioState.appearance.eyes.shape = pick(["round", "almond", "sharp", "droopy", "narrow"]);
        studioState.appearance.eyebrows.shape = pick(["natural", "straight", "arched", "gentle", "thick"]);
        studioState.appearance.nose.shape = pick(["none", "small", "straight", "button", "minimal"]);
        studioState.appearance.mouth.shape = pick(["smile", "grin", "calm", "cat", "pout"]);
        studioState.appearance.hair.style = pick(["shortCrop", "sidePart", "spiky", "commaBangs", "centerPart", "curlyFluff", "bowlCut", "buzzCut", "wolfCut", "bobCut", "himeCut", "longStraight", "longWavy", "highPonytail", "lowPonytail", "twintails"]);
        studioState.appearance.hair.color = pick(["#3A322C", "#6B4423", "#9E6B3B", "#D6C7B2", "#8C3B3B", "#4B5D67", "#5D736F"]);
        studioState.appearance.eyes.color = pick(["#2C3E50", "#6E472B", "#2F6F5E", "#2B6CB0", "#B7791F"]);
        studioState.animation.current = pick(["stand", "stride", "crouch", "jump", "wave"]);
      }
      syncControlsUI();
      renderPixelAvatar();
    });
  }

  if (getEl("resetAskBtn")) getEl("resetAskBtn").addEventListener("click", () => getEl("resetConfirmBox")?.classList.add("show"));
  if (getEl("resetConfirmNoBtn")) getEl("resetConfirmNoBtn").addEventListener("click", () => getEl("resetConfirmBox")?.classList.remove("show"));
  if (getEl("resetConfirmYesBtn")) {
    getEl("resetConfirmYesBtn").addEventListener("click", () => {
      studioState = migrateCharacterData(null);
      getEl("resetConfirmBox")?.classList.remove("show");
      syncControlsUI();
      renderPixelAvatar();
      showStatus("已重置為預設像素造型，記得點擊「儲存造型設定」。", "success");
    });
  }

  if (getEl("saveLookBtn")) {
    getEl("saveLookBtn").addEventListener("click", async () => {
      if (!currentTraveler) return;
      getEl("saveLookBtn").disabled = true;
      try {
        const payload = serializeCharacterV3(studioState, currentFullState);
        currentTraveler = await updateTravelerAppearance(currentTraveler.id, payload);
        studioState = migrateCharacterData(currentTraveler.appearance || payload);
        showStatus("像素造型設定已儲存！", "success");
      } catch (err) {
        showStatus(`儲存失敗：${err.message}`, "error");
      } finally {
        getEl("saveLookBtn").disabled = false;
      }
    });
  }
}

async function initAvatarStudioPage() {
  initAvatarStudioEvents();
  syncControlsUI();
  setAnimalMotion("idle");
  renderPixelAvatar();

  setInterval(() => {
    if (studioState.identity.characterType === "animal" && isAnimalMotionPaused) return;
    animFrame = (animFrame + 1) % 48;
    renderPixelAvatar();
  }, 220);

  if (typeof requireAuthenticatedUser !== "function") return;
  currentUser = await requireAuthenticatedUser();
  if (!currentUser) return;

  currentTraveler = await getMyTraveler(currentUser.id);
  if (!currentTraveler) {
    window.location.href = "./create-traveler.html";
    return;
  }

  studioState = migrateCharacterData(currentTraveler.appearance);
  currentFullState = await fetchTravelerFullState(currentTraveler.id);
  setCameraMode(studioState.camera.zoom || "full");
  syncControlsUI();
  renderPixelAvatar();
}
