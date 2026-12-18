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
  leopardCat: { label: "石虎",     fur: "#D99B52", muzzle: "#FFF8F0", belly: "#FFF8F0", note: "64×64 像素石虎：黃褐色毛皮、深色斑點與斑紋長尾。" },
  sambarDeer: { label: "台灣水鹿", fur: "#8C5A32", muzzle: "#EBD4B8", belly: "#F5E6D3", note: "64×64 像素台灣水鹿：修長四肢、分枝鹿角與靈敏大耳。" },
  rabbit:     { label: "兔子",     fur: "#C99A6B", muzzle: "#FFF8F0", belly: "#FFF3E5", note: "64×64 像素兔子：細長雙耳、圓滾滾身形與絨球短尾。" },
  dog:        { label: "狗狗",     fur: "#C99A6B", muzzle: "#FFF8F0", belly: "#FFF3DF", note: "64×64 像素狗狗：親切垂耳與搖擺尾巴，支援單/雙/三色花紋。" },
  cat:        { label: "貓咪",     fur: "#F28C38", muzzle: "#FFF8F0", belly: "#FFF3E5", note: "64×64 像素貓咪：立耳、鬍鬚與高翹長尾，支援單/雙/三色花紋。" }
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
  crouch: "蹲下觀察",
  jump: "輕快跳躍",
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
    fur: { color: "#2B2827", traitOverride: "auto", coatPattern: "single", coatZone: "saddle" },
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

// === 顏色輔助工具（自動產生像素明暗階） ===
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

// === 64×64 像素繪圖核心 ===
const offCanvas = document.createElement("canvas");
offCanvas.width = 64;
offCanvas.height = 64;
const offCtx = offCanvas.getContext("2d");
offCtx.imageSmoothingEnabled = false;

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

function px(x, y, col, w = 1, h = 1) {
  offCtx.fillStyle = col;
  offCtx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawGround(showGrass) {
  if (!showGrass) return;
  // 像素草地底座（呼應 64x64 參考圖）
  px(12, 55, "#6B8E4E", 40, 2);
  px(10, 56, "#5A7D3F", 44, 2);
  px(14, 58, "#8C6239", 36, 2);
  px(18, 60, "#6E4A28", 28, 1);
  // 小草與野花點綴
  px(15, 54, "#88B05C", 2, 1);
  px(46, 54, "#88B05C", 2, 1);
  px(20, 56, "#F6E05E", 1, 1);
  px(43, 57, "#FFF5F5", 1, 1);
}

// === 1. 繪製 64×64 像素人形（男生／女生／動物化） ===
function drawPixelHumanoid(tick) {
  const id = studioState.identity;
  const app = studioState.appearance;
  const hum = studioState.body.humanoid;
  const mode = id.characterType || "male";
  const isFemale = mode === "female";
  const isAnimalize = mode === "animalize";
  const angle = studioState.camera.view || "front";
  const isBack = angle === "back";
  const isSide = angle === "side";
  const is3Q = angle === "threeQuarter";
  const pose = studioState.animation.current || "stand";

  const outline = "#241914";
  const skin = app.skin.color || "#F3D2B3";
  const skinDark = shadeHex(skin, -0.16);
  const hair = app.hair.color || "#3A322C";
  const hairLight = shadeHex(hair, 0.22);
  const hairDark = shadeHex(hair, -0.25);
  const fur = app.fur.color || "#2B2827";
  const eyeCol = app.eyes.color || "#2C3E50";

  const tunic = isFemale ? "#5A8F73" : "#2D6A8E";
  const tunicDark = shadeHex(tunic, -0.22);
  const cape = isFemale ? "#C9684B" : "#A83232";
  const capeDark = shadeHex(cape, -0.24);
  const pants = isFemale ? "#C98A63" : "#D6C5A3";
  const boot = "#6E4427";
  const bootDark = "#4A2C18";

  const hShift = Math.round((1 - toFiniteNumber(hum.height, 1)) * 4);
  const shExtra = Math.round((toFiniteNumber(hum.shoulderWidth, 1) - 1) * 5);
  const legExtra = Math.round((toFiniteNumber(hum.legLength, 1) - 1) * 4);
  const breath = (pose === "stand" && tick % 2 === 1) ? 1 : 0;
  const jumpY = pose === "jump" ? -5 : (pose === "crouch" ? 4 : 0);
  const baseY = 10 + hShift + jumpY;

  // 動物化尾巴（在身體後方）
  if (isAnimalize) {
    px(17, baseY + 28, outline, 7, 4);
    px(18, baseY + 29, fur, 5, 2);
  }

  // 披風（背後層）
  px(22 - shExtra, baseY + 19 + breath, outline, 20 + shExtra * 2, 16);
  px(23 - shExtra, baseY + 20 + breath, capeDark, 18 + shExtra * 2, 14);
  px(24 - shExtra, baseY + 20 + breath, cape, 16 + shExtra * 2, 12);

  // 裝備：背包（背面或側面可見）
  const slots = new Set((currentFullState?.equipmentSlots || []).filter(s => s.items).map(s => String(s.slot_type).toLowerCase()));
  if (slots.has("back") && !isBack) {
    px(39 + shExtra, baseY + 17 + breath, outline, 6, 9);
    px(40 + shExtra, baseY + 18 + breath, "#8C6239", 4, 7);
  }

  // 雙腿與靴子
  const strideOffset = pose === "stride" ? (tick % 2 === 0 ? 2 : -2) : 0;
  const legTopY = baseY + 33;
  const legH = 8 + legExtra;
  // 左腿
  px(26, legTopY + strideOffset, outline, 5, legH + 5);
  px(27, legTopY + strideOffset, pants, 3, legH);
  px(27, legTopY + legH + strideOffset, boot, 3, 4);
  px(26, legTopY + legH + 3 + strideOffset, bootDark, 4, 2);
  // 右腿
  px(33, legTopY - strideOffset, outline, 5, legH + 5);
  px(34, legTopY - strideOffset, pants, 3, legH);
  px(34, legTopY + legH - strideOffset, boot, 3, 4);
  px(34, legTopY + legH + 3 - strideOffset, bootDark, 4, 2);

  // 軀幹與上衣
  const torsoW = 14 + shExtra * 2;
  const torsoX = 32 - Math.floor(torsoW / 2);
  px(torsoX - 1, baseY + 18 + breath, outline, torsoW + 2, 16);
  px(torsoX, baseY + 19 + breath, tunic, torsoW, 14);
  px(torsoX, baseY + 19 + breath, tunicDark, 2, 14);
  px(torsoX + torsoW - 2, baseY + 19 + breath, tunicDark, 2, 14);
  // 領巾與腰帶
  px(torsoX, baseY + 19 + breath, cape, torsoW, 3);
  px(torsoX, baseY + 28 + breath, "#4A2C18", torsoW, 2);
  px(31, baseY + 28 + breath, "#F6E05E", 2, 2);
  if (isFemale) {
    px(torsoX - 2, baseY + 30 + breath, outline, torsoW + 4, 5);
    px(torsoX - 1, baseY + 31 + breath, pants, torsoW + 2, 3);
  }

  // 背面背包（在背面視角時覆蓋於上衣前）
  if (slots.has("back") && isBack) {
    px(25, baseY + 19 + breath, outline, 14, 13);
    px(26, baseY + 20 + breath, "#8C6239", 12, 11);
    px(27, baseY + 22 + breath, "#A67B5B", 10, 4);
  }

  // 手臂
  const armLen = Math.round(toFiniteNumber(hum.armLength, 1) * 10);
  const leftArmY = pose === "jump" ? baseY + 11 : baseY + 20 + breath;
  const rightArmY = (pose === "jump" || pose === "wave") ? baseY + 10 : baseY + 20 + breath;
  px(torsoX - 4, leftArmY, outline, 4, armLen);
  px(torsoX - 3, leftArmY + 1, tunic, 2, Math.max(3, armLen - 4));
  px(torsoX - 3, leftArmY + armLen - 3, skin, 2, 2);

  px(torsoX + torsoW, rightArmY, outline, 4, armLen);
  px(torsoX + torsoW + 1, rightArmY + 1, tunic, 2, Math.max(3, armLen - 4));
  px(torsoX + torsoW + 1, rightArmY + armLen - 3, skin, 2, 2);

  // 裝備：手持羅盤
  if (slots.has("hand") || slots.has("accessory")) {
    px(torsoX + torsoW + 3, rightArmY + armLen - 5, outline, 5, 5);
    px(torsoX + torsoW + 4, rightArmY + armLen - 4, "#D9A74A", 3, 3);
    px(torsoX + torsoW + 5, rightArmY + armLen - 3, "#C0392B", 1, 1);
  }

  // 頭部
  const headX = 24;
  const headY = baseY + 3 + breath;
  const faceW = app.face.shape === "round" ? 18 : (app.face.shape === "pointed" ? 14 : 16);
  const fStartX = 32 - Math.floor(faceW / 2);

  // 動物化耳朵
  if (isAnimalize) {
    px(fStartX - 1, headY - 4, outline, 5, 5);
    px(fStartX, headY - 3, fur, 3, 3);
    px(fStartX + faceW - 4, headY - 4, outline, 5, 5);
    px(fStartX + faceW - 3, headY - 3, fur, 3, 3);
  }

  // 長髮後層
  const longHairStyles = ["longStraight", "longWavy", "wolfCut", "bobCut", "himeCut", "highPonytail", "lowPonytail", "twintails"];
  if (longHairStyles.includes(app.hair.style)) {
    px(fStartX - 3, headY + 4, outline, faceW + 6, 16);
    px(fStartX - 2, headY + 5, hairDark, faceW + 4, 14);
  }

  // 臉部輪廓
  px(fStartX - 1, headY, outline, faceW + 2, 15);
  px(fStartX, headY + 1, isAnimalize ? fur : skin, faceW, 13);
  px(fStartX, headY + 12, isAnimalize ? shadeHex(fur, -0.15) : skinDark, faceW, 2);

  // 五官（非背面）
  if (!isBack) {
    const shiftX = isSide ? 3 : (is3Q ? 2 : 0);
    const blink = tick % 12 === 0;
    // 眉毛
    px(27 + shiftX, headY + 5, hairDark, 3, 1);
    px(34 + shiftX, headY + 5, hairDark, 3, 1);
    // 眼睛
    if (blink) {
      px(27 + shiftX, headY + 8, outline, 3, 1);
      px(34 + shiftX, headY + 8, outline, 3, 1);
    } else {
      const eyeH = app.eyes.shape === "narrow" ? 1 : (app.eyes.shape === "round" ? 3 : 2);
      px(27 + shiftX, headY + 7, "#FFFFFF", 3, eyeH);
      px(28 + shiftX, headY + 7, eyeCol, 2, eyeH);
      px(34 + shiftX, headY + 7, "#FFFFFF", 3, eyeH);
      px(34 + shiftX, headY + 7, eyeCol, 2, eyeH);
    }
    // 動物化口鼻或人類嘴型
    if (isAnimalize) {
      px(29 + shiftX, headY + 10, getAnimalMeta(id.species).muzzle, 6, 3);
      px(31 + shiftX, headY + 10, outline, 2, 1);
    } else {
      const m = app.mouth.shape;
      if (m === "grin") {
        px(30 + shiftX, headY + 11, "#FFFFFF", 4, 2);
      } else if (m === "pout") {
        px(31 + shiftX, headY + 11, "#C9684B", 2, 1);
      } else {
        px(30 + shiftX, headY + 11, "#8C4A3B", 4, 1);
      }
      // 特殊特徵
      const mk = app.markings.specialMark;
      if (mk === "tearMole") px(37 + shiftX, headY + 10, outline, 1, 1);
      if (mk === "mouthMole") px(29 + shiftX, headY + 12, outline, 1, 1);
      if (mk === "freckles") { px(26 + shiftX, headY + 10, "#B57B50", 1, 1); px(37 + shiftX, headY + 10, "#B57B50", 1, 1); }
      if (mk === "bandage") px(30 + shiftX, headY + 9, "#F5E6D3", 4, 2);
      if (mk === "cheekScar") px(26 + shiftX, headY + 10, "#B85D52", 3, 1);
      if (mk === "browScar") px(35 + shiftX, headY + 4, "#B85D52", 1, 3);
    }
  } else {
    // 背面整顆後腦杓頭髮
    if (app.hair.style !== "fullBald") {
      px(fStartX, headY + 1, hair, faceW, 13);
    }
  }

  // 前髮與頭頂髮型
  if (app.hair.style !== "fullBald") {
    if (app.hair.style === "stubbleBald") {
      px(fStartX, headY + 1, "#94A3B8", faceW, 3);
    } else {
      px(fStartX - 2, headY - 2, outline, faceW + 4, 7);
      px(fStartX - 1, headY - 1, hair, faceW + 2, 5);
      px(fStartX + 1, headY, hairLight, faceW - 4, 2);
      if (app.hair.style === "spiky") {
        px(28, headY - 4, hair, 3, 3);
        px(33, headY - 4, hair, 3, 3);
      } else if (app.hair.style === "twintails") {
        px(fStartX - 5, headY + 3, outline, 4, 10);
        px(fStartX - 4, headY + 4, hair, 2, 8);
        px(fStartX + faceW + 1, headY + 3, outline, 4, 10);
        px(fStartX + faceW + 2, headY + 4, hair, 2, 8);
      } else if (app.hair.style === "highPonytail") {
        px(fStartX + faceW, headY - 1, outline, 5, 9);
        px(fStartX + faceW + 1, headY, hair, 3, 7);
      }
      if (!isBack) {
        px(fStartX, headY + 3, hair, 3, 3);
        px(fStartX + faceW - 3, headY + 3, hair, 3, 3);
      }
    }
  }

  // 裝備：探險帽
  if (slots.has("head")) {
    px(fStartX - 4, headY - 1, outline, faceW + 8, 3);
    px(fStartX - 3, headY, "#B69168", faceW + 6, 1);
    px(fStartX, headY - 5, outline, faceW, 5);
    px(fStartX + 1, headY - 4, "#C9A679", faceW - 2, 3);
    px(fStartX + 1, headY - 2, "#2F5D50", faceW - 2, 1);
  }
}

// === 2. 繪製 64×64 像素純動物夥伴 ===
function drawPixelAnimal(tick) {
  const id = studioState.identity;
  const app = studioState.appearance;
  const sp = id.species || "blackBear";
  const meta = getAnimalMeta(sp);
  const fur = app.fur.color || meta.fur;
  const furDark = shadeHex(fur, -0.22);
  const furLight = shadeHex(fur, 0.16);
  const outline = "#1E1815";

  const pose = studioState.animation.current || "stand";
  const motion = isAnimalMotionPaused ? "paused" : currentAnimalMotion;
  const isMoving = motion === "walk" || motion === "run";
  const step = isMoving ? (tick % 4) : 0;
  const legA = step === 1 ? -2 : (step === 3 ? 2 : 0);
  const legB = -legA;
  const bob = (motion === "idle" && tick % 2 === 1) ? 1 : (isMoving && tick % 2 === 1 ? -1 : 0);
  const poseY = pose === "jump" ? -5 : (pose === "crouch" ? 4 : 0);
  const by = 22 + bob + poseY;
  const blink = pose === "crouch" || (motion === "idle" && tick % 14 === 0);

  if (sp === "blackBear") {
    // 台灣黑熊（參考圖 64x64 風格：厚實身體＋白色 V 領）
    px(17, by + 10, outline, 30, 18);
    px(18, by + 11, fur, 28, 16);
    px(18, by + 23, furDark, 28, 4);
    // 四肢
    px(19, by + 26 + legA, outline, 7, 8);
    px(20, by + 26 + legA, furDark, 5, 7);
    px(38, by + 26 + legB, outline, 7, 8);
    px(39, by + 26 + legB, furDark, 5, 7);
    // 胸前白色 V 字斑紋
    px(24, by + 17, "#F8FAFC", 3, 2);
    px(27, by + 19, "#F8FAFC", 10, 2);
    px(37, by + 17, "#F8FAFC", 3, 2);
    px(30, by + 21, "#F8FAFC", 4, 2);
    // 圓耳
    px(20, by - 2, outline, 6, 6);
    px(21, by - 1, fur, 4, 4);
    px(38, by - 2, outline, 6, 6);
    px(39, by - 1, fur, 4, 4);
    // 頭部
    px(21, by + 1, outline, 22, 16);
    px(22, by + 2, fur, 20, 14);
    px(24, by + 2, furLight, 16, 2);
    // 口鼻與雙眼
    px(27, by + 9, meta.muzzle, 10, 6);
    px(30, by + 10, outline, 4, 2);
    px(31, by + 12, outline, 2, 2);
    if (blink) {
      px(25, by + 7, "#F8FAFC", 3, 1);
      px(36, by + 7, "#F8FAFC", 3, 1);
    } else {
      px(25, by + 6, "#FFFFFF", 3, 3);
      px(26, by + 7, "#0F172A", 2, 2);
      px(36, by + 6, "#FFFFFF", 3, 3);
      px(36, by + 7, "#0F172A", 2, 2);
    }
  } else if (sp === "leopardCat" || sp === "cat") {
    // 石虎／貓咪（修長身形＋上翹尾巴＋立耳）
    const isLeopard = sp === "leopardCat";
    // 尾巴
    px(44, by + 10 + (tick % 2), outline, 5, 11);
    px(45, by + 11 + (tick % 2), fur, 3, 9);
    px(47, by + 7 + (tick % 2), outline, 4, 5);
    px(48, by + 8 + (tick % 2), fur, 2, 3);
    // 身體
    px(20, by + 13, outline, 25, 13);
    px(21, by + 14, fur, 23, 11);
    px(23, by + 22, meta.belly, 19, 3);
    // 雙色／三色花紋（貓咪）
    if (!isLeopard && (app.fur.coatPattern === "bicolor" || app.fur.coatPattern === "tricolor")) {
      px(22, by + 20, "#FFF8F0", 20, 5);
      if (app.fur.coatPattern === "tricolor") {
        px(24, by + 15, "#2B2827", 6, 4);
        px(35, by + 16, "#2B2827", 5, 4);
      }
    }
    // 石虎斑點
    if (isLeopard) {
      [[24,16],[30,15],[36,17],[27,20],[33,20],[40,19],[46,13]].forEach(([sx, sy]) => {
        px(sx, by + sy, "#4A2C18", 2, 2);
      });
    }
    // 四肢
    px(22, by + 25 + legA, outline, 5, 9);
    px(23, by + 25 + legA, furDark, 3, 8);
    px(38, by + 25 + legB, outline, 5, 9);
    px(39, by + 25 + legB, furDark, 3, 8);
    // 頭與立耳
    px(17, by + 3, outline, 18, 13);
    px(18, by + 4, fur, 16, 11);
    px(17, by - 1, outline, 5, 5);
    px(18, by, fur, 3, 3);
    px(19, by + 1, "#F4B8B8", 1, 2);
    px(30, by - 1, outline, 5, 5);
    px(31, by, fur, 3, 3);
    px(32, by + 1, "#F4B8B8", 1, 2);
    // 臉與眼睛
    px(21, by + 10, "#FFF8F0", 10, 4);
    px(25, by + 11, "#C9684B", 2, 1);
    if (!blink) {
      px(20, by + 8, "#FFFFFF", 3, 2);
      px(21, by + 8, "#0F172A", 2, 2);
      px(29, by + 8, "#FFFFFF", 3, 2);
      px(29, by + 8, "#0F172A", 2, 2);
    } else {
      px(20, by + 9, outline, 3, 1);
      px(29, by + 9, outline, 3, 1);
    }
  } else if (sp === "sambarDeer") {
    // 台灣水鹿（鹿角＋長頸＋細長四肢）
    // 鹿角
    px(21, by - 8, "#6E4427", 2, 8);
    px(18, by - 6, "#6E4427", 3, 2);
    px(28, by - 8, "#6E4427", 2, 8);
    px(30, by - 6, "#6E4427", 3, 2);
    // 身體與長頸
    px(22, by + 13, outline, 24, 12);
    px(23, by + 14, fur, 22, 10);
    px(25, by + 21, meta.belly, 18, 3);
    px(21, by + 5, outline, 8, 12);
    px(22, by + 6, fur, 6, 10);
    // 頭部
    px(16, by + 1, outline, 15, 9);
    px(17, by + 2, fur, 13, 7);
    px(17, by + 5, meta.muzzle, 4, 3);
    px(16, by + 5, outline, 2, 2);
    if (!blink) px(22, by + 4, "#0F172A", 2, 2);
    // 四肢
    px(23, by + 24 + legA, outline, 4, 11);
    px(24, by + 24 + legA, furDark, 2, 10);
    px(40, by + 24 + legB, outline, 4, 11);
    px(41, by + 24 + legB, furDark, 2, 10);
  } else if (sp === "rabbit") {
    // 兔子（長耳＋圓滾身形＋小絨尾）
    px(41, by + 20, outline, 5, 5);
    px(42, by + 21, "#FFF8F0", 3, 3);
    px(22, by + 14, outline, 20, 15);
    px(23, by + 15, fur, 18, 13);
    px(25, by + 24, meta.belly, 14, 4);
    // 長耳
    px(23, by - 6, outline, 5, 13);
    px(24, by - 5, fur, 3, 11);
    px(25, by - 3, "#F5B8B8", 1, 7);
    px(30, by - 5, outline, 5, 12);
    px(31, by - 4, fur, 3, 10);
    // 頭
    px(20, by + 6, outline, 16, 12);
    px(21, by + 7, fur, 14, 10);
    px(21, by + 12, "#FFF8F0", 5, 3);
    px(20, by + 12, "#E88D8D", 2, 1);
    if (!blink) px(24, by + 10, "#0F172A", 2, 2);
    // 腳
    px(23, by + 28 + legA, outline, 6, 4);
    px(24, by + 29 + legA, furDark, 4, 2);
    px(35, by + 28 + legB, outline, 6, 4);
    px(36, by + 29 + legB, furDark, 4, 2);
  } else {
    // 狗狗（垂耳＋搖尾＋單/雙/三色）
    const wag = (tick % 2 === 0) ? -1 : 1;
    px(43, by + 10 + wag, outline, 5, 8);
    px(44, by + 11 + wag, fur, 3, 6);
    px(20, by + 13, outline, 24, 13);
    px(21, by + 14, fur, 22, 11);
    if (app.fur.coatPattern === "bicolor" || app.fur.coatPattern === "tricolor") {
      px(22, by + 20, "#FFF8F0", 20, 5);
      if (app.fur.coatPattern === "tricolor") px(28, by + 15, "#2B2827", 8, 5);
    }
    px(22, by + 25 + legA, outline, 5, 9);
    px(23, by + 25 + legA, furDark, 3, 8);
    px(37, by + 25 + legB, outline, 5, 9);
    px(38, by + 25 + legB, furDark, 3, 8);
    // 頭與垂耳
    px(16, by + 3, outline, 18, 13);
    px(17, by + 4, fur, 16, 11);
    px(29, by + 6, outline, 6, 10);
    px(30, by + 7, furDark, 4, 8);
    px(16, by + 10, "#FFF8F0", 7, 4);
    px(15, by + 10, outline, 3, 2);
    if (!blink) px(22, by + 8, "#0F172A", 2, 2);
  }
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

  // 更新狀態徽章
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

  // 清空 64x64 離屏畫布
  offCtx.clearRect(0, 0, 64, 64);
  drawGround(stageBgMode === "default");

  if (isFullAnimal) {
    drawPixelAnimal(animFrame);
  } else {
    drawPixelHumanoid(animFrame);
  }

  // 繪製到顯示畫布（支援全身與半身特寫）
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (currentCam === "bust" && !isFullAnimal) {
    ctx.drawImage(offCanvas, 12, 4, 40, 40, 0, 0, canvas.width, canvas.height);
  } else {
    ctx.drawImage(offCanvas, 0, 0, 64, 64, 0, 0, canvas.width, canvas.height);
  }

  // 輔助線（64x64 格線 / 中心線 / 比例線）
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

  const humanTabs = getEl("humanStudioTabs");
  const animalTabs = getEl("animalStudioTabs");
  const turnBar = getEl("turnaroundBar");
  if (humanTabs) humanTabs.style.display = isFullAnimal ? "none" : "flex";
  if (animalTabs) animalTabs.style.display = isFullAnimal ? "flex" : "none";
  if (turnBar) turnBar.style.display = isFullAnimal ? "none" : "inline-flex";

  const animizeBlock = getEl("animalizeSpeciesBlock");
  if (animizeBlock) animizeBlock.style.display = isAnimalize ? "flex" : "none";

  const catDogBlock = getEl("catDogColorPatternBlock");
  const sp = studioState.identity.species;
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

  const meta = getAnimalMeta(studioState.identity.species);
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
        studioState.animation.current = pick(["stand", "crouch", "jump"]);
      } else {
        studioState.appearance.skin.color = pick(["#FCE6D4", "#F3D2B3", "#E5BA93", "#D19C6E", "#B57B50"]);
        studioState.appearance.hair.style = pick(["shortCrop", "spiky", "longStraight", "twintails", "highPonytail", "bobCut", "wolfCut"]);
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

  // 像素影格動畫循環（待機呼吸／眨眼／行走跑步）
  setInterval(() => {
    if (studioState.identity.characterType === "animal" && isAnimalMotionPaused) return;
    animFrame = (animFrame + 1) % 24;
    renderPixelAvatar();
  }, 280);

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
