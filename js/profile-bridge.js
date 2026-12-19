
/* js/profile-bridge.js — 探索者快取秒開、8 部位標準化、互通結算與單一主立繪橋接 */
(function (global) {
  const SLOT_ORDER = [
    ["weapon",    "⚔️ 武器"],
    ["head",      "🎩 頭部"],
    ["top",       "👕 上衣"],
    ["pants",     "🩳 褲子"],
    ["shoes",     "👢 鞋子"],
    ["accessory", "✨ 飾品"],
    ["necklace",  "📿 項鍊"],
    ["misc",      "📦 其他"]
  ];
  const SLOT_MAP = Object.fromEntries(SLOT_ORDER);
  const ANIMAL_VISIBLE_SLOTS = new Set(["weapon", "head", "top", "shoes"]);

  function normalizeSlotKey(raw) {
    const k = String(raw || "").toLowerCase().trim();
    if (SLOT_MAP[k]) return k;
    if (k === "back" || k === "body" || k === "outfit") return "top";
    if (k === "legs" || k === "trousers") return "pants";
    if (k === "foot" || k === "boots") return "shoes";
    return "misc";
  }

  function getCacheKey(userId) {
    return `taiwan_islands_profile_cache_${userId || "anon"}`;
  }

  function readProfileCache(userId) {
    try {
      const raw = sessionStorage.getItem(getCacheKey(userId)) || localStorage.getItem(getCacheKey(userId));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function writeProfileCache(userId, payload) {
    try {
      if (!userId) return;
      const serialized = JSON.stringify({
        ts: Number(payload?.ts) || Date.now(),
        traveler: payload?.traveler || null,
        fullState: payload?.fullState || null
      });
      sessionStorage.setItem(getCacheKey(userId), serialized);
      localStorage.setItem(getCacheKey(userId), serialized);
    } catch (_) {}
  }

  function syncStudioSaveToCache(userId, traveler, fallbackFullState) {
    if (!userId || !traveler) return;
    const prev = readProfileCache(userId) || {};
    writeProfileCache(userId, {
      ts: Date.now(),
      traveler,
      fullState: fallbackFullState || prev.fullState || null
    });
  }

  function clearProfileCache(userId) {
    try {
      if (!userId) return;
      sessionStorage.removeItem(getCacheKey(userId));
      localStorage.removeItem(getCacheKey(userId));
    } catch (_) {}
  }

  function buildEquippedMap(equipmentSlots) {
    const map = new Map();
    for (const s of (equipmentSlots || [])) {
      if (s && s.item_id && s.items) {
        map.set(normalizeSlotKey(s.slot_type), s);
      }
    }
    return map;
  }

  function getAppearanceContainers(traveler) {
    const rawApp = (traveler?.appearance && typeof traveler.appearance === "object")
      ? traveler.appearance
      : {};
    const inner = (rawApp.appearance && typeof rawApp.appearance === "object")
      ? rawApp.appearance
      : rawApp;
    return { rawApp, inner };
  }

  function getVisibleEquipmentSlots(traveler, equipmentSlots) {
    const { rawApp, inner } = getAppearanceContainers(traveler);
    const id = rawApp.identity || inner.identity || {};
    const mode = id.characterType || rawApp.characterMode || inner.characterMode || "male";
    const isAnimal = mode === "animal";
    const hiddenMap = (rawApp.animalHiddenGear && typeof rawApp.animalHiddenGear === "object")
      ? rawApp.animalHiddenGear
      : ((inner.animalHiddenGear && typeof inner.animalHiddenGear === "object")
          ? inner.animalHiddenGear : {});

    const result = [];
    for (const s of (equipmentSlots || [])) {
      if (!s || !s.item_id || !s.items) continue;
      const key = normalizeSlotKey(s.slot_type);
      if (hiddenMap[key]) continue;
      if (isAnimal && !ANIMAL_VISIBLE_SLOTS.has(key)) continue;
      result.push({ ...s, slot_type: key });
    }
    return result;
  }

  function toEngineState(traveler) {
    const { rawApp, inner } = getAppearanceContainers(traveler);
    const id = rawApp.identity || inner.identity || {};
    const mode = id.characterType || rawApp.characterMode || inner.characterMode || "male";
    const species = id.species || rawApp.species || inner.species || "blackBear";

    const furSrc = inner.fur || rawApp.fur || {};
    const hairSrc = inner.hair || rawApp.hair || {};
    const skinSrc = inner.skin || rawApp.skin || {};
    const eyesSrc = inner.eyes || rawApp.eyes || {};
    const browsSrc = inner.eyebrows || rawApp.eyebrows || {};
    const noseSrc = inner.nose || rawApp.nose || {};
    const mouthSrc = inner.mouth || rawApp.mouth || {};
    const faceSrc = inner.face || rawApp.face || {};
    const marksSrc = inner.markings || rawApp.markings || {};
    const bodySrc = rawApp.body || inner.body || {};

    return {
      identity: {
        characterName: id.characterName || traveler?.character_name || traveler?.name || "",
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
        hair: {
          style: hairSrc.style || "shortCrop",
          color: hairSrc.color || "#3A322C"
        },
        skin: { color: skinSrc.color || "#F3D2B3" },
        fur: {
          color: furSrc.color || rawApp.furColor || inner.furColor || "#D99B52",
          coatPattern: furSrc.coatPattern || "single",
          coatZone: furSrc.coatZone || "saddle",
          dogBreed: furSrc.dogBreed || "standard",
          dogEarStyle: furSrc.dogEarStyle || "upright",
          deerSex: furSrc.deerSex || "male",
          owlStage: furSrc.owlStage || "adult"
        },
        markings: { specialMark: marksSrc.specialMark || "none" }
      },
      body: {
        humanoid: bodySrc.humanoid || { height: 1, shoulderWidth: 1, armLength: 1, legLength: 1, muscleLevel: 20 },
        animal: bodySrc.animal || { scale: 1 }
      },
      animation: rawApp.animation || inner.animation || { current: "stand" },
      equipmentVisual: rawApp.equipmentVisual || inner.equipmentVisual || null
    };
  }

  // 單一主角色置中渲染（不畫右側 Q 版縮圖，動/靜態由呼叫端 opts.animated 控制）
  function renderSingleAvatarCanvas(canvas, traveler, fullState, opts = {}) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const state = toEngineState(traveler);
    const mode = state.identity.characterType;
    const isAnimal = mode === "animal";
    const animated = !!opts.animated;
    const tick = animated ? (opts.tick || 0) : 0;
    const pose = animated
      ? (opts.pose || state.animation?.current || "stand")
      : (state.animation?.current === "crouch" ? "crouch" : "stand");
    const visibleSlots = getVisibleEquipmentSlots(traveler, fullState?.equipmentSlots || []);

    if (!global.OverworldEngine || !global.PixelCore || !global.OVERWORLD_SPECIES) return;

    const srcSize = 160;
    const buf = document.createElement("canvas");
    buf.width = srcSize;
    buf.height = srcSize;
    const bctx = buf.getContext("2d");
    bctx.imageSmoothingEnabled = false;

    global.OverworldEngine.render(bctx, state, {
      dir: opts.dir || "down",
      frame: animated ? [0, 1, 2, 1][tick % 4] : 1,
      tick,
      style: isAnimal ? "chibi" : "rpg",
      pose,
      showGrass: opts.showGrass !== false,
      isRunningGrass: false,
      equipmentSlots: visibleSlots
    });

    const W = canvas.width;
    const H = canvas.height;
    const pad = Math.round(Math.min(W, H) * 0.06);
    const availW = Math.max(32, W - pad * 2);
    const availH = Math.max(32, H - pad * 2);
    const scale = Math.min(availW / srcSize, availH / srcSize);
    const dw = Math.round(srcSize * scale);
    const dh = Math.round(srcSize * scale);
    const dx = Math.floor((W - dw) / 2);
    const dy = Math.floor((H - dh) / 2) + Math.round((availH - dh) * 0.25);

    ctx.drawImage(buf, 0, 0, srcSize, srcSize, dx, dy, dw, dh);
  }

  // 保留相容名稱，改為單一主角色渲染
  function renderAvatarPairCanvas(canvas, traveler, fullState, opts = {}) {
    return renderSingleAvatarCanvas(canvas, traveler, fullState, opts);
  }

  global.ProfileBridge = {
    SLOT_ORDER,
    SLOT_MAP,
    ANIMAL_VISIBLE_SLOTS,
    normalizeSlotKey,
    readProfileCache,
    writeProfileCache,
    syncStudioSaveToCache,
    clearProfileCache,
    buildEquippedMap,
    getVisibleEquipmentSlots,
    toEngineState,
    renderSingleAvatarCanvas,
    renderAvatarPairCanvas
  };
})(window);
