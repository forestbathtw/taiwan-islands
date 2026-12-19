/* js/profile-bridge.js — 探索者快取秒開、8 部位標準化、互通結算與「一大一小雙拼」立繪橋接 */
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

  function drawGrassBase(ctx, x, y, w, h, tick, animated) {
    const sway = animated ? (tick % 2 === 0 ? 1 : -1) : 0;
    const g = (rx, ry, rw, rh, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(
        Math.round(x + rx * w),
        Math.round(y + ry * h),
        Math.max(1, Math.round(rw * w)),
        Math.max(1, Math.round(rh * h))
      );
    };
    g(0.18, 0.78, 0.64, 0.08, "#5A7D3F");
    g(0.14, 0.82, 0.72, 0.09, "#6B8E4E");
    g(0.22, 0.89, 0.56, 0.07, "#8C6239");
    g(0.20 + sway * 0.01, 0.74, 0.06, 0.05, "#88B05C");
    g(0.48 - sway * 0.01, 0.74, 0.06, 0.05, "#88B05C");
    g(0.74 + sway * 0.01, 0.74, 0.06, 0.05, "#88B05C");
  }

  // 完整比照圖三：左邊大隻主角色（64x64 放大）＋右邊小隻 Q 版（一大一小雙拼＋草地底座）
  function renderAvatarPairCanvas(canvas, traveler, fullState, opts = {}) {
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

    const W = canvas.width;
    const H = canvas.height;
    const pad = Math.round(W * 0.04);
    const chibiW = Math.round(W * 0.28);
    const mainW = Math.max(48, W - chibiW - pad * 3);
    const boxH = H - pad * 2;

    // 1. 左側大隻主角色（以高解析 64x64 像素格線緩衝渲染）
    const mainBuf = document.createElement("canvas");
    mainBuf.width = 64;
    mainBuf.height = 64;
    const mctx = mainBuf.getContext("2d");
    mctx.imageSmoothingEnabled = false;

    const mainScale = Math.min(mainW / 64, boxH / 64);
    const mw = Math.round(64 * mainScale);
    const mh = Math.round(64 * mainScale);
    const mx = pad + Math.floor((mainW - mw) / 2);
    const my = pad + Math.floor((boxH - mh) / 2);

    if (opts.showGrass !== false) {
      drawGrassBase(ctx, mx, my + mh * 0.14, mw, mh * 0.86, tick, animated);
    }

    const hiResBuf = document.createElement("canvas");
    hiResBuf.width = 160;
    hiResBuf.height = 160;
    const hctx = hiResBuf.getContext("2d");
    hctx.imageSmoothingEnabled = false;
    global.OverworldEngine.render(hctx, state, {
      dir: "down",
      frame: animated ? [0, 1, 2, 1][tick % 4] : 1,
      tick,
      style: isAnimal ? "chibi" : "rpg",
      pose,
      showGrass: false,
      isRunningGrass: false,
      equipmentSlots: visibleSlots
    });
    ctx.drawImage(hiResBuf, 0, 0, 160, 160, mx, my, mw, mh);

    // 2. 右側小隻 Q 版角色（32x32 像素感縮放＋草地底座）
    const chibiBuf = document.createElement("canvas");
    chibiBuf.width = 96;
    chibiBuf.height = 96;
    const cctx = chibiBuf.getContext("2d");
    cctx.imageSmoothingEnabled = false;
    global.OverworldEngine.render(cctx, state, {
      dir: animated ? ["down", "left", "right", "up"][Math.floor(tick / 8) % 4] : "down",
      frame: animated ? [0, 1, 2, 1][tick % 4] : 1,
      tick,
      style: "chibi",
      pose,
      showGrass: false,
      isRunningGrass: false,
      equipmentSlots: visibleSlots
    });

    const chibiScale = Math.min(chibiW / 96, boxH * 0.62 / 96);
    const cw = Math.round(96 * chibiScale);
    const ch = Math.round(96 * chibiScale);
    const cx = pad * 2 + mainW + Math.floor((chibiW - cw) / 2);
    const cy = pad + boxH - ch - Math.round(pad * 0.4);

    if (opts.showGrass !== false) {
      drawGrassBase(ctx, cx, cy + ch * 0.14, cw, ch * 0.86, tick, animated);
    }
    ctx.drawImage(chibiBuf, 0, 0, 96, 96, cx, cy, cw, ch);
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
    renderAvatarPairCanvas
  };
})(window);
