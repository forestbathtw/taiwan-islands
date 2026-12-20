/* ============================================================================
 * 【區塊 01｜DOM 快取與數值工具】
 * ============================================================================ */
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

/* ============================================================================
 * 【區塊 02｜物種常數、標籤與 V3 預設資料結構】
 * ============================================================================ */
const ANIMAL_META = {
  blackBear:  { label: "台灣黑熊", fur: "#2B2827", muzzle: "#C69C72", belly: "#3A3533", note: "厚實肩背、圓耳與胸前醒目的白色 V 字斑紋，是台灣特有的大型熊類。" },
  leopardCat: { label: "石虎",     fur: "#D99B52", muzzle: "#FFF8F0", belly: "#FFF8F0", note: "台灣現存唯一的原生貓科動物，具有圓耳、額頭縱紋、梅花斑點與粗尾巴。" },
  sambarDeer: { label: "台灣水鹿", fur: "#8C5A32", muzzle: "#EBD4B8", belly: "#F5E6D3", note: "台灣體型最大的原生草食動物，身形高挑修長，公鹿擁有分枝鹿角。" },
  fishOwl:    { label: "黃魚鴞",   fur: "#B8844A", muzzle: "#E8DFD3", belly: "#D9B382", note: "台灣最大型的溪流貓頭鷹，具備招牌的水平外張耳羽，支援雛鳥、幼鳥與成鳥形態。" },
  rabbit:     { label: "兔子",     fur: "#C99A6B", muzzle: "#FFF8F0", belly: "#FFF3E5", note: "圓潤蓬鬆的水滴身軀、細長雙耳與短絨球尾，動作輕巧靈活。" },
  dog:        { label: "狗狗",     fur: "#C99A6B", muzzle: "#FFF8F0", belly: "#FFF3DF", note: "忠誠親切的探索夥伴，支援多種犬種體態、耳型與毛色分佈。" },
  cat:        { label: "貓咪",     fur: "#F28C38", muzzle: "#FFF8F0", belly: "#FFF3E5", note: "優雅敏捷的探索夥伴，具備尖立耳、臉頰毛簇與高翹長尾，支援多色花紋。" }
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
  sit: "坐下",
  stride: "邁步走動",
  crouch: "伏地休息",
  jump: "輕快跳躍",
  wave: "親切揮手"
};

const BACK_HIDE_EAR_HAIRS = new Set([
  "longStraight", "longWavy", "bobCut", "himeCut", "wolfCut", "bowlCut"
]);

const EQUIPMENT_SLOT_KEYS_V3 = [
  "weapon", "head", "top", "pants", "shoes", "accessory", "necklace", "misc"
];

const ANIMAL_VISIBLE_SLOTS_V3 = new Set([
  "weapon", "head", "top", "shoes"
]);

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
      dogBreed: "standard",
      dogEarStyle: "upright",
      deerSex: "male",
      owlStage: "adult"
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
  equipmentVisual: {
    starterTop: "default",
    starterPants: "default",
    topStyle: "default",
    pantsStyle: "default"
  },
  animalHiddenGear: {
    weapon: false,
    head: false,
    top: false,
    pants: false,
    shoes: false,
    accessory: false,
    necklace: false,
    misc: false
  },
  overworld: { style: "chibi" },
  camera: { view: "front", zoom: "full" },
  metadata: { createdAt: null, updatedAt: null }
};

function ensureEquipmentV3Fields(state) {
  if (!state || typeof state !== "object") return state;
  if (!state.equipmentVisual || typeof state.equipmentVisual !== "object") {
    state.equipmentVisual = { ...DEFAULT_CHARACTER_V3.equipmentVisual };
  } else {
    state.equipmentVisual = {
      ...DEFAULT_CHARACTER_V3.equipmentVisual,
      ...state.equipmentVisual
    };
  }
  if (!state.animalHiddenGear || typeof state.animalHiddenGear !== "object") {
    state.animalHiddenGear = { ...DEFAULT_CHARACTER_V3.animalHiddenGear };
  }
  for (const key of EQUIPMENT_SLOT_KEYS_V3) {
    if (typeof state.animalHiddenGear[key] !== "boolean") {
      state.animalHiddenGear[key] = false;
    }
  }
  return state;
}

/* ============================================================================
 * 【區塊 03｜存檔遷移、序列化、跨頁同步與色相調色】
 * ============================================================================ */
const STUDIO_SYNC_CHANNEL = "taiwan_islands_profile_sync";

function resolveSkeletonType(characterType, species) {
  if (characterType === "animal") {
    if (species === "fishOwl") return "bird";
    if (["sambarDeer", "rabbit", "dog", "cat"].includes(species)) return species === "sambarDeer" ? "deer" : species;
    return "quadruped";
  }
  return "humanoid";
}

function migrateCharacterData(oldData) {
  const base = JSON.parse(JSON.stringify(DEFAULT_CHARACTER_V3));
  if (!oldData || typeof oldData !== "object") return ensureEquipmentV3Fields(base);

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
  base.appearance.fur.dogBreed = srcApp.fur?.dogBreed ?? "standard";
  base.appearance.fur.dogEarStyle = srcApp.fur?.dogEarStyle ?? "upright";
  base.appearance.fur.deerSex = srcApp.fur?.deerSex ?? "male";
  base.appearance.fur.owlStage = srcApp.fur?.owlStage ?? "adult";
  base.appearance.markings.specialMark = srcApp.markings?.specialMark ?? srcApp.specialMark ?? "none";

  base.body.skeletonType = resolveSkeletonType(inferredMode, species);
  base.body.humanoid.height = toFiniteNumber(srcBody.humanoid?.height ?? srcBody.height, 1.0);
  base.body.humanoid.shoulderWidth = toFiniteNumber(srcBody.humanoid?.shoulderWidth ?? srcBody.shoulderWidth, 1.0);
  base.body.humanoid.armLength = toFiniteNumber(srcBody.humanoid?.armLength ?? srcBody.armLength, 1.0);
  base.body.humanoid.legLength = toFiniteNumber(srcBody.humanoid?.legLength ?? srcBody.legLength, 1.0);
  base.body.humanoid.muscleLevel = toFiniteNumber(srcBody.humanoid?.muscleLevel ?? srcBody.muscleLevel, 20);
  base.body.animal.scale = toFiniteNumber(srcBody.animal?.scale, 1.0);

  base.animation.current = srcAnim.current ?? srcBody.pose ?? "stand";
  base.overworld = { style: oldData.overworld?.style === "rpg" ? "rpg" : "chibi" };
  base.camera.view = inferredMode === "animal" ? "front" : (srcCam.view ?? "front");
  base.camera.zoom = srcCam.zoom || "full";
  base.metadata.createdAt = srcMeta.createdAt || new Date().toISOString();
  base.metadata.updatedAt = new Date().toISOString();

  if (oldData.equipmentVisual && typeof oldData.equipmentVisual === "object") {
    base.equipmentVisual = { ...base.equipmentVisual, ...oldData.equipmentVisual };
  }
  if (oldData.animalHiddenGear && typeof oldData.animalHiddenGear === "object") {
    base.animalHiddenGear = { ...base.animalHiddenGear, ...oldData.animalHiddenGear };
  }

  return ensureEquipmentV3Fields(base);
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

function broadcastProfileSync(userId, ts) {
  try {
    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel(STUDIO_SYNC_CHANNEL);
      ch.postMessage({ userId, ts, source: "avatar-studio" });
      ch.close();
    }
  } catch (_) {}

  try {
    window.dispatchEvent(
      new CustomEvent("taiwan-islands:profile-synced", {
        detail: { userId, ts, source: "avatar-studio" }
      })
    );
  } catch (_) {}
}

function syncStudioSaveAfterSave(user, traveler, fullState) {
  const uid = user?.id || currentUser?.id || currentTraveler?.user_id || null;
  const nextTraveler = traveler || currentTraveler || null;
  const nextFullState =
    fullState || (typeof currentFullState !== "undefined" ? currentFullState : null);
  if (!uid || !nextTraveler) return;

  const ts = Date.now();

  if (window.ProfileBridge && typeof window.ProfileBridge.syncStudioSaveToCache === "function") {
    window.ProfileBridge.syncStudioSaveToCache(uid, nextTraveler, nextFullState);
    broadcastProfileSync(uid, ts);
    return;
  }

  try {
    const key = `taiwan_islands_profile_cache_${uid}`;
    const prevRaw = sessionStorage.getItem(key) || localStorage.getItem(key);
    const prev = prevRaw ? JSON.parse(prevRaw) : {};
    const payload = JSON.stringify({
      ts,
      traveler: nextTraveler,
      fullState: nextFullState || prev.fullState || null
    });
    sessionStorage.setItem(key, payload);
    localStorage.setItem(key, payload);
    broadcastProfileSync(uid, ts);
  } catch (_) {}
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

/* ============================================================================
 * 【區塊 04｜64×64 雙畫布、底層像素原語與工坊狀態】
 * ============================================================================ */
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
let animFrame = 0;

/* ============================================================================
 * 【區塊 05｜主畫布地面草坪繪製】
 * ============================================================================ */
function drawGround(showGrass, isRunning) {
  if (!showGrass) return;
  activeCtx = offCtx;
  px(12, 56, "#6B8E4E", 40, 2);
  px(10, 57, "#5A7D3F", 44, 2);
  px(14, 59, "#8C6239", 36, 2);
  px(18, 61, "#6E4A28", 28, 1);

  const sway = isRunning ? (animFrame % 2 === 0 ? 1 : -1) : 0;
  px(15 + sway, 55, "#88B05C", 2, 1);
  px(31 - sway, 55, "#88B05C", 2, 1);
  px(46 + sway, 55, "#88B05C", 2, 1);

  const scroll = isRunning ? (animFrame * 3) % 36 : 0;
  px(14 + ((6 + scroll) % 36), 57, "#F6E05E", 1, 1);
  px(14 + ((28 + scroll) % 36), 58, "#FFF5F5", 1, 1);
  px(14 + ((17 + scroll) % 36), 57, "#F6E05E", 1, 1);
}

/* ============================================================================
 * 【區塊 06｜人形五官、臉型與前後髮型繪製】
 * ============================================================================ */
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
    px(fStartX + 2, headY, outline, faceW - 4, 1);
    px(fStartX, headY + 1, outline, faceW, 1);
    px(fStartX - 1, headY + 2, outline, faceW + 2, headH - 3);
    px(fStartX, headY + headH - 1, outline, faceW, 1);
    px(fStartX + 2, headY + 1, faceColor, faceW - 4, 1);
    px(fStartX, headY + 2, faceColor, faceW, headH - 3);
  } else if (faceType === "round") {
    px(fStartX + 2, headY, outline, faceW - 4, 1);
    px(fStartX, headY + 1, outline, faceW, 2);
    px(fStartX - 1, headY + 3, outline, faceW + 2, headH - 6);
    px(fStartX, headY + headH - 3, outline, faceW, 2);
    px(fStartX + 2, headY + headH - 1, outline, faceW - 4, 1);
    px(fStartX + 2, headY + 1, faceColor, faceW - 4, 1);
    px(fStartX + 1, headY + 2, faceColor, faceW - 2, headH - 4);
    px(fStartX, headY + 3, faceColor, faceW, headH - 6);
  } else if (faceType === "pointed") {
    px(fStartX + 2, headY, outline, faceW - 4, 1);
    px(fStartX, headY + 1, outline, faceW, 1);
    px(fStartX - 1, headY + 2, outline, faceW + 2, headH - 7);
    px(fStartX, headY + headH - 5, outline, faceW, 2);
    px(fStartX + 2, headY + headH - 3, outline, faceW - 4, 1);
    px(fStartX + 4, headY + headH - 2, outline, faceW - 8, 1);
    px(fStartX + 6, headY + headH - 1, outline, faceW - 12, 1);
    px(fStartX + 2, headY + 1, faceColor, faceW - 4, 1);
    px(fStartX, headY + 2, faceColor, faceW, headH - 7);
    px(fStartX + 1, headY + headH - 5, faceColor, faceW - 2, 2);
    px(fStartX + 3, headY + headH - 3, faceColor, faceW - 6, 1);
    px(fStartX + 5, headY + headH - 2, faceColor, faceW - 10, 1);
  } else if (faceType === "heart") {
    px(fStartX + 2, headY, outline, faceW - 4, 1);
    px(fStartX, headY + 1, outline, faceW, 1);
    px(fStartX - 2, headY + 2, outline, faceW + 4, 6);
    px(fStartX - 1, headY + 8, outline, faceW + 2, 4);
    px(fStartX + 1, headY + 12, outline, faceW - 2, 2);
    px(fStartX + 3, headY + 14, outline, faceW - 6, 1);
    px(fStartX + 5, headY + 15, outline, faceW - 10, 1);
    px(fStartX + 2, headY + 1, faceColor, faceW - 4, 1);
    px(fStartX - 1, headY + 2, faceColor, faceW + 2, 6);
    px(fStartX, headY + 8, faceColor, faceW, 4);
    px(fStartX + 2, headY + 12, faceColor, faceW - 4, 2);
    px(fStartX + 4, headY + 14, faceColor, faceW - 8, 1);
  } else {
    px(fStartX + 2, headY, outline, faceW - 4, 1);
    px(fStartX, headY + 1, outline, faceW, 1);
    px(fStartX - 1, headY + 2, outline, faceW + 2, headH - 5);
    px(fStartX, headY + headH - 3, outline, faceW, 2);
    px(fStartX + 2, headY + headH - 1, outline, faceW - 4, 1);
    px(fStartX + 2, headY + 1, faceColor, faceW - 4, 1);
    px(fStartX, headY + 2, faceColor, faceW, headH - 5);
    px(fStartX + 1, headY + headH - 3, faceColor, faceW - 2, 1);
    px(fStartX + 3, headY + headH - 2, faceColor, faceW - 6, 1);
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
    if (isBack) {
      px(fStartX, headY + 6, hair, faceW, 20);
      for (let ry = 3; ry < 19; ry += 5) { px(fStartX + 2, headY + 6 + ry, hairLight, faceW - 6, 1); px(fStartX + 4, headY + 7 + ry, hairDark, faceW - 6, 1); }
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
    const coverH = BACK_HIDE_EAR_HAIRS.has(style) ? 20 : 19;
    drawRoundedBox(fStartX - 1, headY - 2, faceW + 2, coverH, hair, outline);
    px(fStartX + 2, headY + 1, hairLight, faceW - 6, 2); px(fStartX + 1, headY + 14, hairDark, faceW - 2, 2);
    return;
  }
  if (style === "buzzCut") {
    drawRoundedBox(fStartX - 1, headY - 1, faceW + 2, 6, hair, outline); px(fStartX + 2, headY, hairLight, faceW - 5, 1); return;
  }
  if (style === "spiky") {
    px(fStartX, headY - 2, outline, faceW, 6); px(fStartX + 1, headY - 1, hair, faceW - 2, 5);
    px(fStartX - 4, headY - 3, outline, 4, 3); px(fStartX - 3, headY - 2, hair, 3, 2);
    px(fStartX - 3, headY + 1, outline, 3, 3); px(fStartX - 2, headY + 1, hairDark, 2, 2);
    px(fStartX + 1, headY - 6, outline, 4, 4); px(fStartX + 2, headY - 5, hair, 3, 4); px(fStartX + 2, headY - 4, hairLight, 2, 1);
    px(30, headY - 8, outline, 4, 6); px(31, headY - 7, hair, 2, 6); px(31, headY - 6, hairLight, 1, 2);
    px(fStartX + faceW - 5, headY - 6, outline, 4, 4); px(fStartX + faceW - 5, headY - 5, hair, 3, 4);
    px(fStartX + faceW, headY - 3, outline, 4, 3); px(fStartX + faceW, headY - 2, hair, 3, 2);
    px(fStartX + faceW, headY + 1, outline, 3, 3); px(fStartX + faceW, headY + 1, hairDark, 2, 2);
    px(fStartX + 2, headY + 3, hair, 3, 3); px(fStartX + 7, headY + 3, hair, 4, 4); px(fStartX + 8, headY + 6, hairDark, 2, 1); px(fStartX + faceW - 5, headY + 3, hair, 3, 3);
    return;
  }

  px(fStartX + 1, headY - 4, outline, faceW - 2, 1); px(fStartX - 1, headY - 3, outline, faceW + 2, 1); px(fStartX - 2, headY - 2, outline, faceW + 4, 6);
  px(fStartX + 1, headY - 3, hair, faceW - 2, 1); px(fStartX - 1, headY - 2, hair, faceW + 2, 5);
  px(fStartX + 2, headY - 2, hairLight, faceW - 6, 1); px(fStartX + 1, headY - 1, hairLight, 3, 1);
  px(fStartX - 2, headY + 3, outline, 2, 4); px(fStartX - 1, headY + 3, hairDark, 2, 4);
  px(fStartX + faceW, headY + 3, outline, 2, 4); px(fStartX + faceW - 1, headY + 3, hairDark, 2, 4);

  if (style === "shortCrop") {
    px(fStartX + 3, headY - 5, outline, 4, 2); px(fStartX + 4, headY - 4, hair, 3, 2);
    px(fStartX + 10, headY - 5, outline, 3, 2); px(fStartX + 10, headY - 4, hair, 2, 2);
    px(fStartX + 1, headY + 3, hair, 3, 3); px(fStartX + 5, headY + 3, hair, 4, 3); px(fStartX + 6, headY + 5, hairDark, 2, 1); px(fStartX + 11, headY + 3, hair, 4, 3);
  } else if (style === "sidePart") { px(fStartX + 1, headY + 3, hair, 10, 3); px(fStartX + 11, headY + 2, hairDark, 2, 2); px(fStartX + faceW - 3, headY + 3, hair, 2, 3); }
  else if (style === "commaBangs") { px(fStartX + 1, headY + 3, hair, 6, 3); px(fStartX + 5, headY + 5, hairDark, 2, 2); px(fStartX + faceW - 5, headY + 3, hair, 4, 3); }
  else if (style === "centerPart") { px(fStartX + 1, headY + 3, hair, 6, 4); px(fStartX + faceW - 7, headY + 3, hair, 6, 4); px(31, headY + 1, hairDark, 2, 3); }
  else if (style === "curlyFluff") {
    drawRoundedBox(fStartX - 3, headY - 4, faceW + 6, 9, hair, outline);
    px(fStartX, headY - 2, hairLight, 4, 1); px(fStartX + 6, headY - 3, hairLight, 5, 1);
    px(fStartX + 2, headY + 1, hairDark, 4, 1); px(fStartX + 9, headY + 2, hairDark, 5, 1);
    px(fStartX - 1, headY + 3, hair, 3, 2); px(fStartX + faceW - 2, headY + 3, hair, 3, 2);
  } else if (style === "bowlCut") { px(fStartX - 2, headY + 2, outline, faceW + 4, 4); px(fStartX - 1, headY + 2, hair, faceW + 2, 3); }
  else if (style === "wolfCut") { px(fStartX - 1, headY + 3, hair, 3, 7); px(fStartX + faceW - 2, headY + 3, hair, 3, 7); px(fStartX + 4, headY + 3, hairDark, 2, 3); px(fStartX + 10, headY + 3, hairDark, 2, 3); }
  else if (style === "bobCut") { px(fStartX - 2, headY + 3, hair, 3, 11); px(fStartX + faceW - 1, headY + 3, hair, 3, 11); px(fStartX + 2, headY + 3, hair, faceW - 4, 3); }
  else if (style === "himeCut") { px(fStartX + 1, headY + 2, hair, faceW - 2, 3); px(fStartX - 1, headY + 4, hair, 3, 10); px(fStartX + faceW - 2, headY + 4, hair, 3, 10); }
  else if (style === "longStraight") { px(fStartX - 1, headY + 3, hair, 2, 8); px(fStartX + faceW - 1, headY + 3, hair, 2, 8); px(fStartX + 2, headY + 3, hair, faceW - 4, 3); }
  else if (style === "longWavy") { px(fStartX - 1, headY + 3, hair, 3, 7); px(fStartX + faceW - 2, headY + 3, hair, 3, 7); px(fStartX + 3, headY + 3, hairLight, 4, 1); px(fStartX + 10, headY + 4, hairDark, 4, 1); }
  else if (style === "highPonytail" || style === "lowPonytail") { px(fStartX + 1, headY + 3, hair, 3, 3); px(fStartX + faceW - 4, headY + 3, hair, 3, 3); px(fStartX + 5, headY + 3, hair, 4, 2); }
  else if (style === "twintails") { px(fStartX + 1, headY + 3, hair, 3, 3); px(fStartX + 6, headY + 3, hair, 4, 2); px(fStartX + faceW - 4, headY + 3, hair, 3, 3); }
}

/* ============================================================================
 * 【區塊 07｜64×64 人形／動物化立繪繪製】
 * ============================================================================ */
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

  const outline = "#2A1D18";
  const skin = app.skin.color || "#F3D2B3";
  const skinLight = shadeHex(skin, 0.07, "warmLight");
  const skinDark = shadeHex(skin, -0.15, "warmShadow");
  const hair = app.hair.color || "#3A322C";
  const hairLight = shadeHex(hair, 0.22, "warmLight");
  const hairDark = shadeHex(hair, -0.24, "coolShadow");
  const fur = app.fur.color || "#2B2827";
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
  const boot = "#7A4B2A";
  const bootLight = "#9A623B";
  const bootDark = "#4A2C18";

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

  drawBackHair(app.hair.style, fStartX, faceW, headY, hair, hairDark, hairLight, outline, isBack);

  if (isAnimalize) {
    if (sp === "fishOwl") {
      drawSeamless([[14 - shExtra, torsoTopY + 3, 7, 13], [12 - shExtra, torsoTopY + 6, 4, 8]], fur, outline);
      px(13 - shExtra, torsoTopY + 8, furDark, 5, 1); px(14 - shExtra, torsoTopY + 11, furDark, 5, 1);
      drawSeamless([[43 + shExtra, torsoTopY + 3, 7, 13], [48 + shExtra, torsoTopY + 6, 4, 8]], fur, outline);
      px(45 + shExtra, torsoTopY + 8, furDark, 5, 1); px(44 + shExtra, torsoTopY + 11, furDark, 5, 1);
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

  const slots = new Set((currentFullState?.equipmentSlots || []).filter(s => s.items).map(s => String(s.slot_type).toLowerCase()));
  if (slots.has("back") && !isBack) {
    drawRoundedBox(39 + shExtra, torsoTopY, 7, 10, "#8C6239", outline);
    px(40 + shExtra, torsoTopY + 2, "#A67B5B", 5, 3);
  }

  const strideOffset = pose === "stride" ? (tick % 2 === 0 ? 2 : -2) : 0;
  const jumpSpread = pose === "jump" ? 2 : 0;
  const legW = 4 + limbThick;
  const drawLeg = (lx, yOff, isLeft) => {
    const ly = legTopY + yOff;
    px(lx - 1, ly, outline, legW + 2, legH + 6);
    px(lx, ly, pants, legW, legH);
    px(isLeft ? lx + legW - 1 : lx, ly, pantsDark, 1, legH);
    px(lx - 1, ly + legH - 1, outline, legW + 2, 2);
    px(lx, ly + legH, bootLight, legW, 1);
    px(lx, ly + legH + 1, boot, legW, 4);
    px(isLeft ? lx + 1 : lx + legW - 2, ly + legH + 1, bootLight, 1, 3);
    px(isLeft ? lx - 1 : lx, ly + legH + 4, bootDark, legW + 1, 2);
  };
  drawLeg(26 - limbThick - jumpSpread, strideOffset, true);
  drawLeg(34 + jumpSpread, -strideOffset, false);

  const torsoW = 14 + shExtra * 2 + limbThick * 2;
  const torsoX = 32 - Math.floor(torsoW / 2);
  drawRoundedBox(torsoX - 1, torsoTopY, torsoW + 2, torsoH + 2, tunic, outline);
  px(torsoX + 2, torsoTopY + 4, tunicLight, torsoW - 5, 4);
  px(torsoX + torsoW - 2, torsoTopY + 2, tunicDark, 2, torsoH - 1);
  if (!isBack) {
    px(31, torsoTopY + 5, "#D9A74A", 2, 4);
    if (muscle >= 45) { px(32 - 4, torsoTopY + 7, tunicDark, 3, 1); px(32 + 1, torsoTopY + 7, tunicDark, 3, 1); }
  }
  px(torsoX - 1, torsoTopY + 1, outline, torsoW + 2, 4);
  px(torsoX, torsoTopY + 1, cape, torsoW, 3);
  px(torsoX + 2, torsoTopY + 1, capeLight, torsoW - 5, 1);
  px(torsoX + 1, torsoTopY + 3, capeDark, torsoW - 2, 1);
  if (!isBack) px(34, torsoTopY + 2, "#F6E05E", 2, 2);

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

  if (slots.has("back") && isBack) {
    drawRoundedBox(24, torsoTopY + 2, 16, 13, "#8C6239", outline);
    px(26, torsoTopY + 4, "#A67B5B", 12, 4); px(26, torsoTopY + 10, "#59402E", 12, 3);
  }

  const armLen = Math.round(toFiniteNumber(hum.armLength, 1) * 10);
  const armW = 3 + limbThick;
  if (pose === "jump") {
    for (let i = 0; i < 4; i++) {
      drawRoundedBox(torsoX - 3 - i * 2, torsoTopY + 2 - i * 2, armW + 1, 4, i === 3 ? skin : (i === 2 ? boot : tunic), outline);
      drawRoundedBox(torsoX + torsoW - 1 + i * 2, torsoTopY + 2 - i * 2, armW + 1, 4, i === 3 ? skin : (i === 2 ? boot : tunic), outline);
    }
  } else {
    drawRoundedBox(torsoX - armW - 1, torsoTopY + 2, armW + 1, armLen + 1, tunic, outline);
    px(torsoX - armW, torsoTopY + armLen - 4, boot, armW - 1, 3); px(torsoX - armW, torsoTopY + armLen - 1, skin, armW - 1, 2);
    if (pose === "wave") {
      const waveShift = tick % 2 === 0 ? 0 : 1;
      px(torsoX + torsoW, torsoTopY + 2, outline, 5, 4); px(torsoX + torsoW, torsoTopY + 3, tunic, 4, 2);
      drawRoundedBox(torsoX + torsoW + 3 + waveShift, torsoTopY - 4, armW + 1, 10, tunic, outline);
      px(torsoX + torsoW + 4 + waveShift, torsoTopY - 3, skin, armW - 1, 3); px(torsoX + torsoW + 4 + waveShift, torsoTopY, boot, armW - 1, 2);
    } else {
      drawRoundedBox(torsoX + torsoW, torsoTopY + 2, armW + 1, armLen + 1, tunic, outline);
      px(torsoX + torsoW + 1, torsoTopY + armLen - 4, boot, armW - 1, 3); px(torsoX + torsoW + 1, torsoTopY + armLen - 1, skin, armW - 1, 2);
    }
  }

  if (slots.has("hand") || slots.has("accessory")) {
    const cx = pose === "wave" ? torsoX + torsoW + 5 : torsoX + torsoW + armW + 1;
    const cy = pose === "wave" ? torsoTopY - 6 : torsoTopY + armLen - 3;
    drawRoundedBox(cx, cy, 5, 5, "#D9A74A", outline); px(cx + 2, cy + 2, "#C0392B", 1, 1);
  }

  px(29, torsoTopY - 2, outline, 6, 3); px(30, torsoTopY - 2, skinDark, 4, 2);

  if (isAnimalize) {
    if (sp === "blackBear" || sp === "leopardCat") {
      drawRoundedBox(fStartX, headY - 4, 5, 5, fur, outline); drawRoundedBox(fStartX + faceW - 5, headY - 4, 5, 5, fur, outline);
      if (sp === "leopardCat" && isBack) { px(fStartX + 2, headY - 2, "#FFFFFF", 1, 1); px(fStartX + faceW - 3, headY - 2, "#FFFFFF", 1, 1); }
    } else if (sp === "fishOwl") {
      drawSeamless([[fStartX - 5, headY - 1, 6, 3], [fStartX - 3, headY - 2, 4, 2]], fur, outline);
      drawSeamless([[fStartX + faceW - 1, headY - 1, 6, 3], [fStartX + faceW - 1, headY - 2, 4, 2]], fur, outline);
    } else if (sp === "cat") {
      px(fStartX, headY - 5, outline, 5, 6); px(fStartX + 1, headY - 4, fur, 3, 4); px(fStartX + 2, headY - 3, "#F4B8B8", 1, 2);
      px(fStartX + faceW - 5, headY - 5, outline, 5, 6); px(fStartX + faceW - 4, headY - 4, fur, 3, 4); px(fStartX + faceW - 3, headY - 3, "#F4B8B8", 1, 2);
    } else if (sp === "rabbit") {
      drawRoundedBox(fStartX + 1, headY - 9, 5, 10, fur, outline); px(fStartX + 3, headY - 6, "#F5B8B8", 1, 5);
      drawRoundedBox(fStartX + faceW - 6, headY - 9, 5, 10, fur, outline); px(fStartX + faceW - 4, headY - 6, "#F5B8B8", 1, 5);
    } else if (sp === "sambarDeer") {
      drawRoundedBox(fStartX - 4, headY + 1, 5, 4, fur, outline); drawRoundedBox(fStartX + faceW - 1, headY + 1, 5, 4, fur, outline);
      if ((app.fur.deerSex || "male") === "male") {
        px(fStartX + 1, headY - 7, "#6E4427", 2, 7); px(fStartX - 2, headY - 5, "#6E4427", 3, 2);
        px(fStartX + faceW - 3, headY - 7, "#6E4427", 2, 7); px(fStartX + faceW - 1, headY - 5, "#6E4427", 3, 2);
      }
    } else if (sp === "dog") {
      const earStyle = app.fur.dogEarStyle || "upright";
      const leftUp = earStyle === "upright" || earStyle === "leftUp";
      const rightUp = earStyle === "upright" || earStyle === "rightUp";
      if (leftUp) drawRoundedBox(fStartX, headY - 5, 5, 6, fur, outline);
      else drawRoundedBox(fStartX - 4, headY + 2, 4, 9, furDark, outline);
      if (rightUp) drawRoundedBox(fStartX + faceW - 5, headY - 5, 5, 6, fur, outline);
      else drawRoundedBox(fStartX + faceW, headY + 2, 4, 9, furDark, outline);
    }
  } else {
    if (!isBack || !BACK_HIDE_EAR_HAIRS.has(app.hair.style)) {
      px(fStartX - 2, headY + 8, outline, 2, 4); px(fStartX - 1, headY + 9, skinDark, 1, 2);
      px(fStartX + faceW, headY + 8, outline, 2, 4); px(fStartX + faceW, headY + 9, skinDark, 1, 2);
    }
  }

  const hasBangsShadow = !isBack && !["fullBald", "stubbleBald", "buzzCut"].includes(app.hair.style);
  drawHumanFaceShape(
    app.face.shape, fStartX, faceW, headY, headH,
    isAnimalize ? fur : skin,
    isAnimalize ? shadeHex(fur, 0.14) : skinLight,
    isAnimalize ? furDark : skinDark,
    outline, isAnimalize, hasBangsShadow
  );

  if (!isBack) {
    const shiftX = isSide ? 2 : (is3Q ? 1 : 0);
    const blink = tick % 12 === 0;
    const eyeYOff = (isAnimalize && sp === "sambarDeer") ? 1 : 0;

    if (isAnimalize && sp === "fishOwl") {
      px(26 + shiftX, headY + 6, "#F1ECE4", 4, 2);
      px(34 + shiftX, headY + 6, "#F1ECE4", 4, 2);
    } else {
      drawEyebrows(app.eyebrows.shape, shiftX, headY + eyeYOff, isAnimalize ? outline : hairDark);
    }
    drawEyes(app.eyes.shape, eyeCol, shiftX, headY + eyeYOff, blink, outline);

    if (isAnimalize) {
      const mY = headY + headH - 6;
      if (sp === "fishOwl") {
        px(30 + shiftX, mY, "#64748B", 4, 2);
        px(31 + shiftX, mY + 2, "#334155", 2, 2);
      } else {
        px(29 + shiftX, mY, getAnimalMeta(sp).muzzle, 6, 3);
        px(31 + shiftX, mY, sp === "rabbit" ? "#E88D8D" : outline, 2, 1);
        if (sp === "cat" || sp === "leopardCat") {
          px(fStartX - 3, mY, outline, 3, 1); px(fStartX - 3, mY + 2, outline, 3, 1);
          px(fStartX + faceW, mY, outline, 3, 1); px(fStartX + faceW, mY + 2, outline, 3, 1);
          if (sp === "leopardCat") { px(30 + shiftX, headY + 3, "#4A2C18", 1, 2); px(33 + shiftX, headY + 3, "#4A2C18", 1, 2); }
        }
      }
    } else {
      px(fStartX + 2 + shiftX, headY + 12, "#E8A09A", 2, 1);
      px(fStartX + faceW - 4 + shiftX, headY + 12, "#E8A09A", 2, 1);
      drawNose(app.nose.shape, shiftX, headY, skinDark);
      drawMouth(app.mouth.shape, shiftX, headY, outline);
    }
    drawSpecialMarks(app.markings.specialMark, shiftX, headY + eyeYOff, outline, isAnimalize && sp === "blackBear");
  }

  drawFrontHair(app.hair.style, fStartX, faceW, headY, hair, hairDark, hairLight, outline, isBack);

  if (slots.has("head")) {
    px(fStartX - 3, headY - 2, outline, faceW + 6, 3); px(fStartX - 2, headY - 1, "#B69168", faceW + 4, 1);
    drawRoundedBox(fStartX, headY - 7, faceW, 6, "#C9A679", outline); px(fStartX + 1, headY - 3, "#2F5D50", faceW - 2, 1);
  }
}

/* ============================================================================
 * 【區塊 08｜動物外框描邊與 64×64 純動物立繪】
 * ============================================================================ */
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

function drawPixelAnimal(tick) {
  spriteCtx.clearRect(0, 0, 64, 64);
  activeCtx = spriteCtx;

  const id = studioState.identity;
  const app = studioState.appearance;
  const sp = id.species || "blackBear";
  const meta = getAnimalMeta(sp);
  const fur = app.fur.color || meta.fur;
  const furLight = shadeHex(fur, 0.16, "warmLight");
  const furDark = shadeHex(fur, -0.22, "warmShadow");
  const furDeep = shadeHex(fur, -0.36, "coolShadow");
  const outline = sp === "blackBear" ? "#1A1514" : "#34221B";

  const pose = studioState.animation.current || "stand";
  const isSit = pose === "sit";
  const isCrouch = pose === "crouch";
  const isJump = pose === "jump";
  const motion = (isAnimalMotionPaused || isCrouch || isSit) ? "paused" : currentAnimalMotion;
  const isWalk = motion === "walk";
  const isRun = motion === "run";

  const step = (isWalk || isRun) ? (tick % 4) : 0;
  const legYA = isWalk ? (step === 1 ? -2 : (step === 3 ? 1 : 0)) : 0;
  const legYB = isWalk ? -legYA : 0;
  const legXA = isRun ? (step === 0 ? -4 : (step === 1 ? -1 : (step === 2 ? 3 : 0))) : 0;
  const legXB = isRun ? (step === 0 ? 4 : (step === 1 ? 1 : (step === 2 ? -3 : 0))) : 0;

  const restBreath = (isCrouch || isSit) ? ((tick % 6 >= 3) ? 1 : 0) : 0;
  const tailWag = (tick % 4 < 2) ? 0 : 1;
  const bob = (motion === "idle" && tick % 2 === 1) ? 1 : (isRun && (step === 0 || step === 2) ? -2 : (isWalk && tick % 2 === 1 ? -1 : 0));
  const poseY = isJump ? -7 : 0;
  const by = 22 + bob + poseY;
  const blink = isCrouch || (tick % 14 === 0);

  const coatMode = (sp === "cat" || sp === "dog") ? (app.fur.coatPattern || "single") : "single";
  const coatZone = app.fur.coatZone || "saddle";
  const hasSocks = (coatMode === "bicolor" || coatMode === "tricolor") && coatZone === "chestBelly";

  const drawQuadLegs = (fx, bx, topY, w, h, pawCol) => {
    const farF = (x, y) => { drawSeamless([[x, y, w, h]], furDeep, outline); if (hasSocks) px(x, y + h - 3, "#E8DFD3", w, 3); if (pawCol) px(x, y + h - 2, pawCol, w, 2); };
    const nearF = (x, y) => { drawSeamless([[x, y, w, h]], fur, outline); if (hasSocks) px(x, y + h - 3, "#FFF8F0", w, 3); if (pawCol) px(x, y + h - 2, pawCol, w, 2); };
    if (isJump) {
      farF(fx - 2, topY); farF(bx + 1, topY);
      drawSeamless([[fx - 4, topY, w, 4], [fx - 6, topY + 2, w, 4]], hasSocks ? "#FFF8F0" : fur, outline);
      drawSeamless([[bx + 2, topY, w, 4], [bx + 4, topY + 2, w, 4]], hasSocks ? "#FFF8F0" : fur, outline);
    } else {
      farF(fx + 3 + legXB, topY + legYB); farF(bx - 3 + legXA, topY + legYA);
      nearF(fx + legXA, topY + legYA); nearF(bx + legXB, topY + legYB);
    }
  };

  if (sp === "fishOwl") {
    const stage = app.fur.owlStage || "adult";
    const isFlying = isRun || isJump;
    const flap = tick % 2 === 0 ? -4 : 3;

    if (stage === "chick") {
      const cy = isCrouch ? (36 + restBreath) : (isFlying ? 31 + (tick % 2) : 33 + bob + restBreath);
      const wingFlap = isFlying ? (tick % 2 === 0 ? -3 : 1) : 0;
      drawSeamless([
        [23, cy, 18, 17 - (isCrouch ? restBreath : 0)], [21, cy + 4, 22, 12],
        [18, cy + 8 + wingFlap, 4, 6], [42, cy + 8 + wingFlap, 4, 6]
      ], fur, outline);
      px(25, cy + 2, furLight, 12, 4);
      px(23, cy + 12, furDark, 18, 4);
      if (!isCrouch) { px(26, cy + 17, "#94A3B8", 3, 2); px(35, cy + 17, "#94A3B8", 3, 2); }
      px(29, cy + 8, "#64748B", 6, 3); px(31, cy + 10, "#334155", 2, 2);
      if (!blink) {
        px(26, cy + 6, "#EAB308", 2, 2); px(27, cy + 6, "#0F172A", 1, 1);
        px(36, cy + 6, "#EAB308", 2, 2); px(36, cy + 6, "#0F172A", 1, 1);
      } else { px(26, cy + 7, outline, 3, 1); px(35, cy + 7, outline, 3, 1); }
    } else {
      const isAdult = stage === "adult";
      const oy = isCrouch ? (32 + restBreath) : (isFlying ? 16 + (tick % 2 === 0 ? -2 : 2) : (isSit ? 25 + restBreath : 22 + bob));

      if (isFlying) {
        const wRects = [
          [24, oy + 4, 16, 18], [26, oy, 12, 8],
          [7, oy + 6 + flap, 18, 9], [4, oy + 8 + flap, 6, 6],
          [39, oy + 6 + flap, 18, 9], [54, oy + 8 + flap, 6, 6],
          [27, oy + 21, 10, 6]
        ];
        if (isAdult) wRects.push([21, oy, 6, 3], [37, oy, 6, 3]);
        drawSeamless(wRects, fur, outline);
        for (let wx = 8; wx <= 22; wx += 4) px(wx, oy + 8 + flap, furDeep, 2, 6);
        for (let wx = 41; wx <= 55; wx += 4) px(wx, oy + 8 + flap, furDeep, 2, 6);
        px(27, oy + 23, furDeep, 10, 2);
      } else {
        const bodyH = isCrouch ? (19 - restBreath) : (isAdult ? 26 : 23);
        const rects = [[23, oy + 5, 18, bodyH], [25, oy + 1, 14, 10], [21, oy + 11, 22, bodyH - 8]];
        if (isAdult) rects.push([19, oy + 1, 7, 3], [38, oy + 1, 7, 3]);
        else rects.push([23, oy, 3, 2], [38, oy, 3, 2]);
        drawSeamless(rects, fur, outline);
        px(26, oy + 10, meta.belly, 12, bodyH - 10);
        if (isAdult) {
          for (let py = oy + 12; py < oy + bodyH - 2; py += 4) {
            px(27, py, furDeep, 2, 2); px(31, py + 1, furDeep, 2, 2); px(35, py, furDeep, 2, 2);
          }
        }
        for (let py = oy + 13; py < oy + bodyH - 1; py += 3) { px(21, py, furDeep, 3, 1); px(40, py, furDeep, 3, 1); }
        if (!isCrouch) {
          const ly = oy + 5 + bodyH;
          const stepL = isWalk ? (tick % 2 === 0 ? -1 : 1) : 0;
          px(26, ly + stepL, "#D6CEB8", 3, 5); px(25, ly + 4 + stepL, "#64748B", 5, 2);
          px(35, ly - stepL, "#D6CEB8", 3, 5); px(34, ly + 4 - stepL, "#64748B", 5, 2);
        }
      }
      px(26, oy + 3, "#F1ECE4", 4, 2); px(34, oy + 3, "#F1ECE4", 4, 2);
      px(30, oy + 7, "#64748B", 4, 2); px(31, oy + 9, "#334155", 2, 2);
      if (!blink) {
        px(26, oy + 5, "#FACC15", 3, 3); px(27, oy + 6, "#0F172A", 1, 1);
        px(35, oy + 5, "#FACC15", 3, 3); px(36, oy + 6, "#0F172A", 1, 1);
      } else { px(26, oy + 6, outline, 3, 1); px(35, oy + 6, outline, 3, 1); }
    }
  } else if (sp === "blackBear") {
    if (isCrouch) {
      const cy = 41 + restBreath;
      drawSeamless([[18, cy, 28, 13 - restBreath], [21, cy - 3, 22, 12], [18, cy - 5, 4, 4], [38, cy - 5, 4, 4], [45, cy + 6, 4, 4]], fur, outline);
      px(22, cy - 1, furLight, 14, 3);
      px(22, cy + 5, meta.muzzle, 8, 5); px(24, cy + 6, "#111", 3, 2);
      px(21, cy + 3, "#F8FAFC", 3, 1); px(28, cy + 3, "#F8FAFC", 3, 1);
    } else if (isSit) {
      const sy = 29 + restBreath;
      drawSeamless([[20, sy, 24, 24 - restBreath], [22, sy - 14, 20, 16], [20, sy - 16, 5, 5], [39, sy - 16, 5, 5], [17, 45, 7, 8], [40, 45, 7, 8]], fur, outline);
      px(24, sy - 12, furLight, 14, 2);
      px(25, sy + 4, "#F8FAFC", 3, 2); px(36, sy + 4, "#F8FAFC", 3, 2);
      px(27, sy + 6, "#F8FAFC", 10, 2); px(30, sy + 8, "#F8FAFC", 4, 2);
      px(27, sy - 6, meta.muzzle, 10, 6); px(30, sy - 5, "#111", 4, 2);
      if (!blink) {
        px(25, sy - 9, "#FFFFFF", 3, 3); px(26, sy - 8, "#0F172A", 2, 2);
        px(36, sy - 9, "#FFFFFF", 3, 3); px(36, sy - 8, "#0F172A", 2, 2);
      } else { px(25, sy - 8, "#F8FAFC", 3, 1); px(36, sy - 8, "#F8FAFC", 3, 1); }
    } else {
      drawQuadLegs(19, 39, by + 24, 5, 9, "#E2D5BE");
      drawSeamless([
        [17, by + 9, 30, 18], [21, by + 7, 18, 5],
        [16, by + 3, 18, 15], [16, by, 5, 5], [29, by, 5, 5],
        [46, by + 18, 4, 4]
      ], fur, outline);
      px(22, by + 8, furLight, 16, 2);
      px(18, by + 23, furDark, 28, 3);
      px(18, by + 18, "#F8FAFC", 3, 2); px(21, by + 20, "#F8FAFC", 6, 2); px(26, by + 18, "#F8FAFC", 3, 2);
      px(16, by + 10, meta.muzzle, 8, 5); px(16, by + 10, "#111", 3, 2);
      if (!blink) { px(21, by + 7, "#FFFFFF", 3, 2); px(21, by + 7, "#0F172A", 2, 2); }
      else px(21, by + 8, "#F8FAFC", 3, 1);
    }
  } else if (sp === "cat" || sp === "leopardCat") {
    const isLeopard = sp === "leopardCat";
    if (isCrouch) {
      const cy = 43 + restBreath;
      drawSeamless([[18, cy, 27, 11 - restBreath], [17, cy - 4, 15, 11], [17, cy - 7, 4, 4], [28, cy - 7, 4, 4], [43, cy + 3, 5, 6]], fur, outline);
      px(20, cy - 2, furLight, 10, 2);
      px(20, cy + 3, "#FFF8F0", 8, 3); px(23, cy + 4, "#C9684B", 2, 1);
      px(19, cy + 1, outline, 3, 1); px(27, cy + 1, outline, 3, 1);
    } else if (isSit) {
      const earH = isLeopard ? 3 : 5;
      const sy = 31 + restBreath;
      drawSeamless([
        [24, sy, 16, 22 - restBreath], [22, sy - 13, 16, 14],
        [22, sy - 13 - earH, 4, earH + 1], [34, sy - 13 - earH, 4, earH + 1],
        [40, 42, 6, 10], [43, 36 + tailWag, 4, 8],
        [22, 50, 5, 3], [37, 49, 5, 4]
      ], fur, outline);
      if (!isLeopard) { px(20, sy - 7, fur, 2, 2); px(38, sy - 7, fur, 2, 2); }
      px(26, sy + 5, meta.belly, 10, 14 - restBreath);
      px(24, 50, hasSocks ? "#FFF8F0" : furLight, 5, 3); px(26, 51, outline, 1, 2);
      px(30, 50, hasSocks ? "#FFF8F0" : furLight, 5, 3); px(32, 51, outline, 1, 2);
      px(37, 50, furDark, 4, 3);
      px(25, sy - 5, "#FFF8F0", 10, 4); px(29, sy - 4, "#C9684B", 2, 1);
      if (!blink) {
        px(24, sy - 9, "#FFFFFF", 3, 3); px(24, sy - 8, "#0F172A", 2, 2); px(24, sy - 9, "#FFFFFF", 1, 1);
        px(33, sy - 9, "#FFFFFF", 3, 3); px(34, sy - 8, "#0F172A", 2, 2); px(35, sy - 9, "#FFFFFF", 1, 1);
      } else { px(24, sy - 8, outline, 3, 1); px(33, sy - 8, outline, 3, 1); }
    } else {
      const tailShift = isRun ? 2 : (tick % 2);
      drawQuadLegs(20, 39, by + 24, 3, 10, null);
      const earH = isLeopard ? 3 : 5;
      drawSeamless([
        [19, by + 13, 26, 12], [16, by + 4, 16, 13],
        [16, by + 4 - earH, 4, earH + 1], [28, by + 4 - earH, 4, earH + 1],
        [44, by + 11 + tailShift, 4, 9], [46, by + 5 + tailShift, 4, 8]
      ], fur, outline);
      if (!isLeopard) { px(14, by + 10, fur, 2, 2); px(32, by + 10, fur, 2, 2); }
      px(21, by + 14, furLight, 16, 2);
      px(21, by + 22, meta.belly, 22, 3);
      if (!isLeopard && (coatMode === "bicolor" || coatMode === "tricolor")) {
        if (coatZone === "saddle") px(21, by + 19, "#FFF8F0", 22, 6);
        else if (coatZone === "chestBelly") { px(19, by + 17, "#FFF8F0", 8, 8); px(22, by + 21, "#FFF8F0", 20, 4); }
        else { px(22, by + 14, "#FFF8F0", 9, 4); px(34, by + 18, "#FFF8F0", 9, 4); }
        if (coatMode === "tricolor") px(24, by + 15, "#2B2827", 6, 4); px(35, by + 16, "#2B2827", 5, 4);
      }
      if (isLeopard) {
        [[23,16],[29,15],[36,17],[26,20],[33,20],[40,19],[46,13]].forEach(([sx, sy]) => px(sx, by + sy, "#4A2C18", 2, 2));
        px(21, by + 5, "#4A2C18", 1, 3); px(25, by + 5, "#4A2C18", 1, 3);
      }
      px(18, by + 11, "#FFF8F0", 10, 4); px(22, by + 12, "#C9684B", 2, 1);
      if (!blink) {
        px(18, by + 7, "#FFFFFF", 3, 3); px(18, by + 8, "#0F172A", 2, 2);
        px(26, by + 7, "#FFFFFF", 3, 3); px(27, by + 8, "#0F172A", 2, 2);
      } else { px(18, by + 9, outline, 3, 1); px(26, by + 9, outline, 3, 1); }
    }
  } else if (sp === "sambarDeer") {
    const isMale = (app.fur.deerSex || "male") === "male";
    const drawAntlers = (ax, ay) => {
      if (!isMale) return;
      px(ax, ay - 8, "#6E4427", 2, 8); px(ax - 3, ay - 6, "#6E4427", 3, 2);
      px(ax + 6, ay - 8, "#6E4427", 2, 8); px(ax + 8, ay - 6, "#6E4427", 3, 2);
    };
    if (isCrouch || isSit) {
      const dy = (isCrouch ? 38 : 34) + restBreath;
      drawAntlers(20, dy - 6);
      drawSeamless([[20, dy + 4, 25, 11 - restBreath], [20, dy - 6, 8, 12], [15, dy - 8, 14, 8], [27, dy - 9, 5, 4]], fur, outline);
      px(23, dy + 11 - restBreath, meta.belly, 18, 3);
      px(16, dy - 4, meta.muzzle, 4, 3); px(15, dy - 4, outline, 2, 2);
      if (isCrouch || blink) px(20, dy - 4, outline, 3, 1); else px(21, dy - 5, "#0F172A", 2, 2);
    } else {
      drawAntlers(21, by);
      drawQuadLegs(22, 41, by + 23, 2, 12, "#1E1815");
      drawSeamless([
        [21, by + 13, 25, 12], [20, by + 4, 9, 13], [15, by + 1, 15, 9],
        [28, by - 1, 5, 4], [45, by + 13, 4, 4]
      ], fur, outline);
      px(24, by + 14, furLight, 16, 2); px(24, by + 21, meta.belly, 18, 3);
      px(16, by + 5, meta.muzzle, 5, 3); px(15, by + 5, outline, 2, 2);
      if (!blink) { px(22, by + 3, "#FFFFFF", 2, 2); px(22, by + 4, "#0F172A", 2, 2); }
      else px(21, by + 5, outline, 3, 1);
    }
  } else if (sp === "rabbit") {
    if (isCrouch) {
      const cy = 40 + restBreath;
      drawSeamless([[20, cy, 23, 14 - restBreath], [18, cy + 3, 12, 10], [23, cy - 9, 4, 10], [29, cy - 8, 4, 9], [42, cy + 5, 5, 5]], fur, outline);
      px(25, cy - 7, "#F5B8B8", 1, 6); px(31, cy - 6, "#F5B8B8", 1, 5);
      px(43, cy + 6, "#FFF8F0", 3, 3);
      px(19, cy + 8, "#E88D8D", 2, 1); px(23, cy + 6, outline, 3, 1);
    } else if (isSit) {
      const sy = 30 + restBreath;
      drawSeamless([[24, sy, 17, 23 - restBreath], [22, sy - 9, 15, 12], [24, sy - 20, 4, 12], [30, sy - 19, 4, 11], [40, 45, 5, 6]], fur, outline);
      px(26, sy - 18, "#F5B8B8", 1, 8); px(32, sy - 17, "#F5B8B8", 1, 7);
      px(41, 46, "#FFF8F0", 3, 4);
      px(23, sy - 3, "#FFF8F0", 5, 3); px(22, sy - 3, "#E88D8D", 2, 1);
      if (!blink) px(26, sy - 6, "#0F172A", 2, 2); else px(26, sy - 5, outline, 2, 1);
    } else {
      drawQuadLegs(22, 36, by + 27, 4, 6, null);
      drawSeamless([
        [21, by + 14, 21, 15], [18, by + 7, 16, 12],
        [23, by - 6, 4, 13], [29, by - 5, 4, 12], [41, by + 20, 5, 5]
      ], fur, outline);
      px(25, by - 4, "#F5B8B8", 1, 8); px(31, by - 3, "#F5B8B8", 1, 7);
      px(42, by + 21, "#FFF8F0", 3, 3); px(24, by + 24, meta.belly, 14, 4);
      px(19, by + 13, "#FFF8F0", 5, 3); px(18, by + 13, "#E88D8D", 2, 1);
      if (!blink) px(23, by + 10, "#0F172A", 2, 2); else px(23, by + 11, outline, 2, 1);
    }
  } else {
    const breed = app.fur.dogBreed || "standard";
    const earStyle = app.fur.dogEarStyle || "upright";
    const frontUp = earStyle === "upright" || earStyle === "rightUp";
    const backUp = earStyle === "upright" || earStyle === "leftUp";

    const bCfg = breed === "corgi"
      ? { bw: 27, bh: 12, lh: 5, byOff: 5, snoutW: 6, tail: "stub", sitW: 19, sitH: 16, sitTop: 37, earH: 7 }
      : breed === "dachshund"
      ? { bw: 33, bh: 10, lh: 5, byOff: 7, snoutW: 8, tail: "long", sitW: 21, sitH: 14, sitTop: 39, earH: 5 }
      : breed === "shepherd"
      ? { bw: 28, bh: 14, lh: 12, byOff: -2, snoutW: 8, tail: "bushy", sitW: 16, sitH: 25, sitTop: 28, earH: 7 }
      : { bw: 24, bh: 13, lh: 10, byOff: 0, snoutW: 6, tail: "curl", sitW: 16, sitH: 21, sitTop: 32, earH: 6 };

    if (isCrouch) {
      const cy = 42 + restBreath;
      drawSeamless([[18, cy, 27, 12 - restBreath], [16, cy - 3, 14, 10], [43, cy + 4, 5, 5]], fur, outline);
      if (frontUp) {
        drawSeamless([[25, cy - 8, 4, 5]], fur, outline);
        px(26, cy - 7, furDeep, 2, 3);
      } else {
        px(26, cy, furDark, 4, 6);
      }
      px(16, cy + 2, "#FFF8F0", 6, 3); px(15, cy + 2, outline, 2, 2); px(21, cy + 1, outline, 3, 1);
    } else if (isSit) {
      const sx = 23;
      const sy = bCfg.sitTop + restBreath;
      const headTop = sy - 12;
      const sitRects = [
        [sx, sy, bCfg.sitW, bCfg.sitH - restBreath],
        [sx - 2, headTop, 15, 13],
        [sx - 2 - bCfg.snoutW + 2, headTop + 5, bCfg.snoutW, 5],
        [sx - 4, 50, 5, 3],
        [sx + bCfg.sitW - 5, 49, 6, 4]
      ];
      if (bCfg.tail === "curl") sitRects.push([sx + bCfg.sitW - 1, sy + bCfg.sitH - 12 + tailWag, 6, 8], [sx + bCfg.sitW + 1, sy + bCfg.sitH - 14 + tailWag, 4, 4]);
      else if (bCfg.tail === "stub") sitRects.push([sx + bCfg.sitW - 1, sy + bCfg.sitH - 6, 4, 4]);
      else if (bCfg.tail === "long") sitRects.push([sx + bCfg.sitW - 1, sy + bCfg.sitH - 4 + tailWag, 8, 3]);
      else sitRects.push([sx + bCfg.sitW - 1, sy + bCfg.sitH - 7 + tailWag, 8, 6]);

      if (backUp) sitRects.push([sx, headTop - bCfg.earH + 1, 4, bCfg.earH]);
      if (frontUp) sitRects.push([sx + 8, headTop - bCfg.earH + 1, 4, bCfg.earH]);

      drawSeamless(sitRects, fur, outline);
      if (frontUp) px(sx + 9, headTop - bCfg.earH + 2, furDeep, 2, bCfg.earH - 2);
      else drawRoundedBox(sx + 8, headTop + 3, 5, breed === "dachshund" ? 10 : 8, furDark, outline);

      px(sx + 1, sy + 3, "#FFF8F0", Math.min(9, bCfg.sitW - 5), bCfg.sitH - 6 - restBreath);
      px(sx - 4, 50, hasSocks ? "#FFF8F0" : furLight, 5, 3);
      px(sx - 1, 51, outline, 1, 2);
      px(sx + bCfg.sitW - 5, 49, furDark, 5, 2);
      px(sx + bCfg.sitW - 4, 51, hasSocks ? "#FFF8F0" : furLight, 5, 2);

      px(sx - 2 - bCfg.snoutW + 2, headTop + 6, "#FFF8F0", bCfg.snoutW, 3);
      px(sx - 2 - bCfg.snoutW + 1, headTop + 5, outline, 2, 2);
      if (!blink) px(sx + 1, headTop + 4, "#0F172A", 2, 2); else px(sx + 1, headTop + 5, outline, 2, 1);
    } else {
      const dy = by + bCfg.byOff;
      const bx = 32 - Math.floor(bCfg.bw / 2);
      const wag = (tick % 2 === 0) ? -1 : 1;
      drawQuadLegs(bx + 2, bx + bCfg.bw - 5, dy + 12 + bCfg.bh, 3, bCfg.lh, null);

      const rects = [
        [bx, dy + 13, bCfg.bw, bCfg.bh],
        [bx - 3, dy + 4, 15, 13],
        [bx - 3 - bCfg.snoutW + 2, dy + 9, bCfg.snoutW, 5]
      ];
      if (bCfg.tail === "curl") rects.push([bx + bCfg.bw - 1, dy + 8 + wag, 5, 7], [bx + bCfg.bw - 3, dy + 7 + wag, 4, 4]);
      else if (bCfg.tail === "stub") rects.push([bx + bCfg.bw - 1, dy + 13, 3, 4]);
      else if (bCfg.tail === "long") rects.push([bx + bCfg.bw - 1, dy + 14 + wag, 6, 3]);
      else rects.push([bx + bCfg.bw - 1, dy + 14 + wag, 7, 5]);

      if (backUp) rects.push([bx - 2, dy + 4 - bCfg.earH + 1, 4, bCfg.earH]);
      if (frontUp) rects.push([bx + 6, dy + 4 - bCfg.earH + 1, 4, bCfg.earH]);

      drawSeamless(rects, fur, outline);
      px(bx + 2, dy + 14, furLight, bCfg.bw - 6, 2);

      if (frontUp) {
        px(bx + 7, dy + 4 - bCfg.earH + 2, furDeep, 2, bCfg.earH - 2);
      } else {
        drawRoundedBox(bx + 7, dy + 7, 5, breed === "dachshund" ? 10 : 8, furDark, outline);
      }

      if (coatMode === "bicolor" || coatMode === "tricolor") {
        if (coatZone === "saddle") px(bx + 2, dy + 13 + bCfg.bh - 5, "#FFF8F0", bCfg.bw - 4, 5);
        else if (coatZone === "chestBelly") { px(bx, dy + 15, "#FFF8F0", 7, bCfg.bh - 2); px(bx + 2, dy + 13 + bCfg.bh - 4, "#FFF8F0", bCfg.bw - 4, 4); }
        else { px(bx + 3, dy + 14, "#FFF8F0", 8, 4); px(bx + bCfg.bw - 10, dy + 17, "#FFF8F0", 7, 4); }
        if (coatMode === "tricolor") px(bx + 7, dy + 14, "#2B2827", 8, 5);
      }
      px(bx - 3 - bCfg.snoutW + 2, dy + 10, "#FFF8F0", bCfg.snoutW, 3);
      px(bx - 3 - bCfg.snoutW + 1, dy + 9, outline, 2, 2);
      if (!blink) px(bx + 1, dy + 8, "#0F172A", 2, 2); else px(bx, dy + 9, outline, 3, 1);
    }
  }

  applySpriteOutline(spriteCtx, outline);

  if (isCrouch) {
    const p = tick % 8;
    const b1y = 33 - Math.floor(p * 0.8);
    const b1x = 42 + (p % 2 === 0 ? 0 : 1);
    px(b1x, b1y, "#93C5FD", 3, 3);
    px(b1x, b1y, "#EFF6FF", 1, 1);

    const p2 = (p + 4) % 8;
    const b2y = 29 - Math.floor(p2 * 0.85);
    const b2x = 47 + (p2 % 2 === 0 ? 1 : 0);
    px(b2x, b2y, "#BAE6FD", 4, 4);
    px(b2x, b2y, "#FFFFFF", 1, 1);
  } else if (isSit) {
    const phase = tick % 9;
    const dots = [
      [41, 27 - (phase % 3 === 0 ? 1 : 0), phase >= 0],
      [45, 27 - (phase % 3 === 1 ? 1 : 0), phase >= 3],
      [49, 27 - (phase % 3 === 2 ? 1 : 0), phase >= 6]
    ];
    for (const [dx, dy, on] of dots) {
      if (on) px(dx, dy, "#475569", 2, 2);
    }
  }

  const aScale = toFiniteNumber(studioState.body.animal.scale, 1.0);
  offCtx.save();
  offCtx.imageSmoothingEnabled = false;
  offCtx.translate(32, 57);
  offCtx.scale(aScale, aScale);
  offCtx.drawImage(spriteCanvas, -32, -57);
  offCtx.restore();
}

/* ============================================================================
 * 【區塊 09｜主畫布與右側地圖小人合成渲染】
 * ============================================================================ */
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
  const isRunningGrass = isFullAnimal && !isAnimalMotionPaused && currentAnimalMotion === "run" && pose !== "crouch" && pose !== "sit";
  drawGround(stageBgMode === "default", isRunningGrass);

  if (isFullAnimal) drawPixelAnimal(animFrame);
  else drawPixelHumanoid(animFrame);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (currentCam === "bust" && !isFullAnimal) {
    ctx.drawImage(offCanvas, 12, 0, 40, 40, 0, 0, canvas.width, canvas.height);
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
    ctx.strokeStyle = "#0EA5E9"; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(canvas.width / 2, 0); ctx.lineTo(canvas.width / 2, canvas.height); ctx.stroke();
    ctx.setLineDash([]);
  }

  const activeSlots = (currentFullState?.equipmentSlots || []).filter(s => s.items);
  const tagsBox = getEl("equippedTagsBox");
  if (tagsBox) tagsBox.innerHTML = activeSlots.map(s => `<span class="equipped-tag-pill">✨ ${s.items.name}</span>`).join("");

  const owCanvas = getEl("overworldMiniCanvas");
  if (owCanvas && window.OverworldEngine) {
    const dirs = ["down", "left", "right", "up"];
    const owDir = window._owManualDir || dirs[Math.floor(animFrame / 8) % 4];
    const owFrame = [0, 1, 2, 1][animFrame % 4];
    const owStyle = studioState.overworld?.style || "chibi";
    window.OverworldEngine.render(owCanvas.getContext("2d"), studioState, {
      dir: owDir,
      frame: owFrame,
      tick: animFrame,
      style: owStyle,
      pose: pose,
      showGrass: stageBgMode === "default",
      isRunningGrass: isRunningGrass,
      equipmentSlots: currentFullState?.equipmentSlots || []
    });
    const dirIcons = { down: "↓", left: "←", right: "→", up: "↑" };
    if (getEl("owDirBtn")) {
      getEl("owDirBtn").textContent = window._owManualDir ? dirIcons[owDir] : "↻";
      getEl("owDirBtn").title = window._owManualDir ? "目前鎖定方向（點擊切換）" : "四向自動巡迴（點擊切換）";
    }
    if (getEl("owStyleBtn")) {
      getEl("owStyleBtn").textContent = owStyle === "rpg" ? "RPG" : "Q";
      getEl("owStyleBtn").title = owStyle === "rpg" ? "經典 RPG 比例（點擊切換 Q 版）" : "Q 版二頭身（點擊切換 RPG）";
    }
  }
}

/* ============================================================================
 * 【區塊 10｜鏡頭、動物動作開關與狀態提示】
 * ============================================================================ */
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
    isAnimalMotionPaused = !isAnimalMotionPaused;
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

/* ============================================================================
 * 【區塊 11｜控制面板顯示切換與 UI 同步】
 * ============================================================================ */
function updateStudioInterface(characterType) {
  const mode = characterType || "male";
  const isFullAnimal = mode === "animal";
  const isAnimalize = mode === "animalize";
  const sp = studioState.identity.species;

  if (getEl("humanStudioTabs")) getEl("humanStudioTabs").style.display = isFullAnimal ? "none" : "flex";
  if (getEl("animalStudioTabs")) getEl("animalStudioTabs").style.display = isFullAnimal ? "flex" : "none";
  if (getEl("turnaroundBar")) getEl("turnaroundBar").style.display = isFullAnimal ? "none" : "inline-flex";
  if (getEl("animalizeSpeciesBlock")) getEl("animalizeSpeciesBlock").style.display = isAnimalize ? "flex" : "none";

  if (getEl("animizeDogEarRow")) getEl("animizeDogEarRow").style.display = (isAnimalize && sp === "dog") ? "grid" : "none";
  if (getEl("animizeDeerSexRow")) getEl("animizeDeerSexRow").style.display = (isAnimalize && sp === "sambarDeer") ? "grid" : "none";
  if (getEl("animalDogBreedRow")) getEl("animalDogBreedRow").style.display = (isFullAnimal && sp === "dog") ? "grid" : "none";
  if (getEl("animalDogEarRow")) getEl("animalDogEarRow").style.display = (isFullAnimal && sp === "dog") ? "grid" : "none";
  if (getEl("animalDeerSexRow")) getEl("animalDeerSexRow").style.display = (isFullAnimal && sp === "sambarDeer") ? "grid" : "none";
  if (getEl("animalOwlStageRow")) getEl("animalOwlStageRow").style.display = (isFullAnimal && sp === "fishOwl") ? "grid" : "none";

  const runBtn = getEl("animalRunMotionBtn");
  if (runBtn) runBtn.textContent = sp === "fishOwl" ? "🦅 飛行" : "💨 跑步";

  const catDogBlock = getEl("catDogColorPatternBlock");
  if (catDogBlock) catDogBlock.style.display = (isFullAnimal && (sp === "cat" || sp === "dog")) ? "flex" : "none";

  document.querySelectorAll(".studio-pane").forEach(p => p.classList.remove("active"));
  if (isFullAnimal) {
    getEl("paneAnimalCard")?.classList.add("active");
    setCameraMode("full");
  } else {
    const activeBtn = getEl("humanStudioTabs")?.querySelector(".studio-tab-btn.active");
    getEl(activeBtn ? activeBtn.dataset.pane : "paneFace")?.classList.add("active");
  }

  const meta = getAnimalMeta(sp);
  if (getEl("animalCardNote")) getEl("animalCardNote").textContent = `${meta.label}：${meta.note}`;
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
  setChips("#speciesChips .chip-btn", "data-species", id.species);
  setChips("#animalizeSpeciesChips .chip-btn", "data-species", id.species);
  setChips("#animalDogBreedChips .chip-btn", "data-dogbreed", app.fur.dogBreed || "standard");
  setChips("#animizeDogEarChips .chip-btn", "data-dogear", app.fur.dogEarStyle || "upright");
  setChips("#animalDogEarChips .chip-btn", "data-dogear", app.fur.dogEarStyle || "upright");
  setChips("#animizeDeerSexChips .chip-btn", "data-deersex", app.fur.deerSex || "male");
  setChips("#animalDeerSexChips .chip-btn", "data-deersex", app.fur.deerSex || "male");
  setChips("#animalOwlStageChips .chip-btn", "data-owlstage", app.fur.owlStage || "adult");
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
    if (getEl(rngId)) getEl(rngId).value = safeVal;
    if (getEl(valId)) getEl(valId).textContent = `${Math.round(safeVal * 100)}%`;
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

/* ============================================================================
 * 【區塊 12｜事件綁定、隨機搭配、重置、Supabase 存檔與頁面初始化】
 * ============================================================================ */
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
    if (!["stand", "sit", "crouch", "jump"].includes(studioState.animation.current)) studioState.animation.current = "stand";
  }
  syncControlsUI();
  renderPixelAvatar();
}

function handleSpeciesSelect(sp) {
  studioState.identity.species = sp;
  studioState.body.skeletonType = resolveSkeletonType(studioState.identity.characterType, sp);
  if (sp === "fishOwl" && studioState.appearance.fur.owlStage === "chick") {
    studioState.appearance.fur.color = "#F3ECE4";
  } else {
    studioState.appearance.fur.color = getAnimalMeta(sp).fur;
  }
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
        stageEl.classList.remove("bg-white", "bg-gray");
        if (stageBgMode !== "default") stageEl.classList.add(`bg-${stageBgMode}`);
      }
      document.querySelectorAll("#stageHelperBar [data-bg]").forEach(b => b.classList.toggle("active", b === bgBtn));
      renderPixelAvatar();
    });
  }

  getEl("toggleGridBtn")?.addEventListener("click", (e) => { showGrid = !showGrid; e.currentTarget.classList.toggle("active", showGrid); renderPixelAvatar(); });
  getEl("toggleCenterBtn")?.addEventListener("click", (e) => { showCenterLine = !showCenterLine; e.currentTarget.classList.toggle("active", showCenterLine); renderPixelAvatar(); });

  bindSimpleChip("turnaroundBar", "data-angle", a => { studioState.camera.view = a; });
  getEl("camToggleBtn")?.addEventListener("click", () => setCameraMode(currentCam === "bust" ? "full" : "bust"));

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
  bindSimpleChip("speciesChips", "data-species", handleSpeciesSelect);
  bindSimpleChip("animalizeSpeciesChips", "data-species", handleSpeciesSelect);

  bindSimpleChip("animalDogBreedChips", "data-dogbreed", b => {
    studioState.appearance.fur.dogBreed = b;
    studioState.appearance.fur.dogEarStyle = (b === "dachshund") ? "floppy" : "upright";
  });
  bindSimpleChip("animizeDogEarChips", "data-dogear", e => { studioState.appearance.fur.dogEarStyle = e; });
  bindSimpleChip("animalDogEarChips", "data-dogear", e => { studioState.appearance.fur.dogEarStyle = e; });
  bindSimpleChip("animizeDeerSexChips", "data-deersex", s => { studioState.appearance.fur.deerSex = s; });
  bindSimpleChip("animalDeerSexChips", "data-deersex", s => { studioState.appearance.fur.deerSex = s; });
  bindSimpleChip("animalOwlStageChips", "data-owlstage", st => {
    studioState.appearance.fur.owlStage = st;
    studioState.appearance.fur.color = st === "chick" ? "#F3ECE4" : (st === "juvenile" ? "#C99A6B" : "#B8844A");
  });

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

  getEl("randomLookBtn")?.addEventListener("click", () => {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    if (studioState.identity.characterType === "animal") {
      const sp = pick(Object.keys(ANIMAL_META));
      studioState.appearance.fur.owlStage = pick(["chick", "juvenile", "adult"]);
      studioState.appearance.fur.dogBreed = pick(["standard", "corgi", "dachshund", "shepherd"]);
      studioState.appearance.fur.dogEarStyle = pick(["floppy", "upright", "leftUp", "rightUp"]);
      studioState.appearance.fur.deerSex = pick(["male", "female"]);
      handleSpeciesSelect(sp);
      studioState.animation.current = pick(["stand", "sit", "crouch", "jump"]);
    } else {
      studioState.appearance.face.shape = pick(["oval", "round", "pointed", "square", "heart"]);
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

  getEl("resetAskBtn")?.addEventListener("click", () => getEl("resetConfirmBox")?.classList.add("show"));
  getEl("resetConfirmNoBtn")?.addEventListener("click", () => getEl("resetConfirmBox")?.classList.remove("show"));
  getEl("resetConfirmYesBtn")?.addEventListener("click", () => {
    studioState = migrateCharacterData(null);
    getEl("resetConfirmBox")?.classList.remove("show");
    syncControlsUI();
    renderPixelAvatar();
    showStatus("已重置為預設造型，記得點擊「儲存造型設定」。", "success");
  });

  getEl("saveLookBtn")?.addEventListener("click", async (e) => {
    const saveBtn = e.currentTarget || getEl("saveLookBtn");
    if (!currentTraveler || saveBtn?.disabled) return;
    if (saveBtn) saveBtn.disabled = true;

    try {
      const payload = serializeCharacterV3(studioState, currentFullState);
      const updated = await updateTravelerAppearance(currentTraveler.id, payload);
      currentTraveler = updated || { ...currentTraveler, appearance: payload };
      studioState = migrateCharacterData(currentTraveler.appearance || payload);
      syncStudioSaveAfterSave(currentUser, currentTraveler, currentFullState);
      showStatus("造型設定已儲存！", "success");
    } catch (err) {
      showStatus(`儲存失敗：${err?.message || "未知錯誤"}`, "error");
    } finally {
      if (saveBtn) saveBtn.disabled = false;
    }
  });

  getEl("owStyleBtn")?.addEventListener("click", () => {
    studioState.overworld = studioState.overworld || { style: "chibi" };
    studioState.overworld.style = studioState.overworld.style === "rpg" ? "chibi" : "rpg";
    renderPixelAvatar();
  });
  const cycleOwDir = () => {
    const seq = [null, "down", "left", "right", "up"];
    window._owManualDir = seq[(seq.indexOf(window._owManualDir || null) + 1) % seq.length];
    renderPixelAvatar();
  };
  getEl("owDirBtn")?.addEventListener("click", cycleOwDir);
  getEl("overworldMiniCanvas")?.addEventListener("click", cycleOwDir);
}

let unsubscribeStudioSync = null;

// 只合併最新的裝備槽位與隱藏開關，不覆蓋使用者正在編輯的五官、毛色與形態
function mergeEquipmentStateFromCache(cached) {
  if (!cached) return false;
  let changed = false;

  if (cached.fullState && Array.isArray(cached.fullState.equipmentSlots)) {
    currentFullState = {
      ...(currentFullState || {}),
      ...cached.fullState,
      equipmentSlots: cached.fullState.equipmentSlots
    };
    changed = true;
  }

  const nextHidden =
    cached.traveler?.appearance?.animalHiddenGear ||
    cached.traveler?.appearance?.appearance?.animalHiddenGear;

  if (nextHidden && typeof nextHidden === "object") {
    studioState.animalHiddenGear = {
      ...(studioState.animalHiddenGear || {}),
      ...nextHidden
    };
    changed = true;
  }

  return changed;
}

// 從遠端補拉最新裝備槽位與隱藏開關，與目前工坊編輯狀態做分責合併
async function refreshEquipmentFromRemote() {
  if (!currentUser || !currentTraveler) return;
  try {
    const [latestTraveler, latestFull] = await Promise.all([
      getMyTraveler(currentUser.id),
      fetchTravelerFullState(currentTraveler.id)
    ]);
    if (latestFull) {
      currentFullState = latestFull;
    }
    const remoteHidden =
      latestTraveler?.appearance?.animalHiddenGear ||
      latestTraveler?.appearance?.appearance?.animalHiddenGear;
    if (remoteHidden && typeof remoteHidden === "object") {
      studioState.animalHiddenGear = {
        ...(studioState.animalHiddenGear || {}),
        ...remoteHidden
      };
    }
    renderPixelAvatar();
  } catch (_) {}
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
  syncStudioSaveAfterSave(currentUser, currentTraveler, currentFullState);
  setCameraMode(studioState.camera.zoom || "full");
  syncControlsUI();
  renderPixelAvatar();

  // 訂閱來自裝備箱／人物主頁的同步通知，忽略自己發出的廣播
  if (window.ProfileBridge && typeof window.ProfileBridge.subscribeProfileSync === "function") {
    unsubscribeStudioSync?.();
    unsubscribeStudioSync = window.ProfileBridge.subscribeProfileSync(currentUser.id, async (msg) => {
      if (msg.source === "avatar-studio") return;
      const cached = window.ProfileBridge.readProfileCache(currentUser.id);
      if (mergeEquipmentStateFromCache(cached)) {
        renderPixelAvatar();
      }
      await refreshEquipmentFromRemote();
    });
  }

  // 切回分頁時先用快取秒合，再與遠端對齊裝備與隱藏開關
  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState !== "visible" || !currentUser || !currentTraveler) return;
    const cached = window.ProfileBridge?.readProfileCache?.(currentUser.id);
    if (mergeEquipmentStateFromCache(cached)) {
      renderPixelAvatar();
    }
    await refreshEquipmentFromRemote();
  });
}

// 匯出無副作用的 64×64 繪製器，讓裝備箱與人物主頁共用工坊同級畫質
window.AvatarStudioRenderer = {
  renderToCanvas(targetCanvas, rawAppearance, opts = {}) {
    if (!targetCanvas) return;
    const prevState = studioState;
    const prevFull = currentFullState;
    const prevFrame = animFrame;
    const prevBg = stageBgMode;
    const prevMotion = currentAnimalMotion;
    const prevPaused = isAnimalMotionPaused;

    try {
      studioState = migrateCharacterData(rawAppearance);
      if (opts.equipmentSlots) {
        currentFullState = { ...(prevFull || {}), equipmentSlots: opts.equipmentSlots };
      }
      animFrame = opts.animated ? (opts.tick || 0) : 0;
      stageBgMode = opts.showGrass === false ? "white" : "default";
      currentAnimalMotion = opts.animated ? "idle" : "paused";
      isAnimalMotionPaused = !opts.animated;
      if (opts.pose) studioState.animation.current = opts.pose;

      offCtx.clearRect(0, 0, 64, 64);
      const mode = studioState.identity.characterType || "male";
      const isFullAnimal = mode === "animal";
      const isRunningGrass =
        isFullAnimal &&
        !isAnimalMotionPaused &&
        currentAnimalMotion === "run" &&
        studioState.animation.current !== "crouch" &&
        studioState.animation.current !== "sit";

      drawGround(stageBgMode === "default", isRunningGrass);
      if (isFullAnimal) drawPixelAnimal(animFrame);
      else drawPixelHumanoid(animFrame);

      const ctx = targetCanvas.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
      ctx.drawImage(offCanvas, 0, 0, 64, 64, 0, 0, targetCanvas.width, targetCanvas.height);
    } finally {
      studioState = prevState;
      currentFullState = prevFull;
      animFrame = prevFrame;
      stageBgMode = prevBg;
      currentAnimalMotion = prevMotion;
      isAnimalMotionPaused = prevPaused;
    }
  }
};
