/* js/profile-bridge.js — 探索者快取秒開、8 部位標準化、互通結算與共用像素立繪橋接 */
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

  const mainBuf = document.createElement("canvas");
  mainBuf.width = 160;
  mainBuf.height = 160;
  const mctx = mainBuf.getContext("2d");
  mctx.imageSmoothingEnabled = false;

  const chibiBuf = document.createElement("canvas");
  chibiBuf.width = 96;
  chibiBuf.height = 96;
  const cctx = chibiBuf.getContext("2d");
  cctx.imageSmoothingEnabled = false;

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

  function getTravelerStamp(traveler) {
    const app = traveler?.appearance;
    const t =
      traveler?.updated_at ||
      app?.metadata?.updatedAt ||
      app?.updatedAt ||
      "";
    const parsed = Date.parse(t);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function readProfileCache(userId) {
    try {
      const key = getCacheKey(userId);
      const sRaw = sessionStorage.getItem(key);
      const lRaw = localStorage.getItem(key);
      const sObj = sRaw ? JSON.parse(sRaw) : null;
      const lObj = lRaw ? JSON.parse(lRaw) : null;

      if (sObj && lObj) {
        const sStamp = Math.max(Number(sObj.ts) || 0, getTravelerStamp(sObj.traveler));
        const lStamp = Math.max(Number(lObj.ts) || 0, getTravelerStamp(lObj.traveler));
        return lStamp > sStamp ? lObj : sObj;
      }
      return sObj || lObj || null;
    } catch (_) {
      return null;
    }
  }

  function writeProfileCache(userId, payload) {
    try {
      if (!userId) return;
      const traveler = payload?.traveler || null;
      const now = Date.now();
      const serialized = JSON.stringify({
        ts: now,
        stamp: Math.max(now, getTravelerStamp(traveler)),
        traveler,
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
      traveler,
      fullState: fallbackFullState || prev.fullState || null
    });
  }

  function clearProfileCache(userId) {
    try {
      if (!userId) return;
      const key = getCacheKey(userId);
      sessionStorage.removeItem(key);
      localStorage.removeItem(key);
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

  function getVisibleEquipmentSlots(traveler, equipmentSlots) {
    const app = (traveler?.appearance && typeof traveler.appearance === "object")
      ? traveler.appearance : {};
    const mode = app.identity?.characterType || app.characterMode || "male";
    const isAnimal = mode === "animal";
    const hiddenMap = (app.animalHiddenGear && typeof app.animalHiddenGear === "object")
      ? app.animalHiddenGear : {};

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

  function getPreferredOverworldStyle(traveler) {
    const app = (traveler?.appearance && typeof traveler.appearance === "object")
      ? traveler.appearance : {};
    return app.overworld?.style === "rpg" ? "rpg" : "chibi";
  }

  function toEngineState(traveler) {
    const app = (traveler?.appearance && typeof traveler.appearance === "object")
      ? traveler.appearance : {};
    const id = app.identity || {};
    const mode = id.characterType || app.characterMode || "male";
    const species = id.species || app.species || "blackBear";
    const owStyle = app.overworld?.style === "rpg" ? "rpg" : "chibi";

    return {
      version: app.version || 3,
      identity: {
        characterName: id.characterName || traveler?.character_name || traveler?.name || "",
        species,
        characterType: mode,
        gender: mode === "female" ? "female" : "male"
      },
      appearance: {
        face: app.face || { shape: "oval" },
        eyes: app.eyes || { shape: "round", color: "#2C3E50" },
        eyebrows: app.eyebrows || { shape: "natural" },
        nose: app.nose || { shape: "small" },
        mouth: app.mouth || { shape: "smile" },
        hair: app.hair || { style: "shortCrop", color: "#3A322C" },
        skin: app.skin || { color: "#F3D2B3" },
        fur: {
          color: app.fur?.color || app.furColor || "#2B2827",
          traitOverride: app.fur?.traitOverride || "auto",
          coatPattern: app.fur?.coatPattern || "single",
          coatZone: app.fur?.coatZone || "saddle",
          dogBreed: app.fur?.dogBreed || "standard",
          dogEarStyle: app.fur?.dogEarStyle || "upright",
          deerSex: app.fur?.deerSex || "male",
          owlStage: app.fur?.owlStage || "adult"
        },
        markings: app.markings || { specialMark: "none" },
        colors: app.colors || {},
        materials: app.materials || { surfaceType: "fur" },
        specialEffects: app.specialEffects || { runeStyle: "mountain", spiritGlow: "#5EEAD4" }
      },
      body: {
        skeletonType: app.body?.skeletonType || "humanoid",
        humanoid: app.body?.humanoid || { height: 1, shoulderWidth: 1, armLength: 1, legLength: 1, muscleLevel: 20 },
        animal: app.body?.animal || { scale: 1 }
      },
      animation: app.animation || { current: "stand" },
      equipment: app.equipment || { slots: [], appearanceOverrides: {} },
      equipmentVisual: app.equipmentVisual || null,
      overworld: { style: owStyle }
    };
  }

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
    const preferredStyle = opts.style || state.overworld?.style || "chibi";

    if (!global.OverworldEngine || !global.PixelCore || !global.OVERWORLD_SPECIES) return;

    const W = canvas.width;
    const H = canvas.height;
    const pad = Math.round(W * 0.04);
    const chibiW = Math.round(W * 0.27);
    const mainW = Math.max(48, W - chibiW - pad * 3);
    const boxH = H - pad * 2;

    mctx.clearRect(0, 0, mainBuf.width, mainBuf.height);
    global.OverworldEngine.render(mctx, state, {
      dir: opts.mainDir || "down",
      frame: animated ? [0, 1, 2, 1][tick % 4] : 1,
      tick,
      style: isAnimal ? "chibi" : (opts.mainStyle || "rpg"),
      pose,
      showGrass: opts.showGrass !== false,
      isRunningGrass: false,
      equipmentSlots: visibleSlots
    });

    const mainScale = Math.min(mainW / mainBuf.width, boxH / mainBuf.height);
    const mw = Math.round(mainBuf.width * mainScale);
    const mh = Math.round(mainBuf.height * mainScale);
    const mx = pad + Math.floor((mainW - mw) / 2);
    const my = pad + (boxH - mh);
    ctx.drawImage(mainBuf, 0, 0, mainBuf.width, mainBuf.height, mx, my, mw, mh);

    cctx.clearRect(0, 0, chibiBuf.width, chibiBuf.height);
    global.OverworldEngine.render(cctx, state, {
      dir: opts.overworldDir || (animated ? ["down", "left", "right", "up"][Math.floor(tick / 8) % 4] : "down"),
      frame: animated ? [0, 1, 2, 1][tick % 4] : 1,
      tick,
      style: preferredStyle,
      pose,
      showGrass: opts.showGrass !== false,
      isRunningGrass: false,
      equipmentSlots: visibleSlots
    });

    const chibiScale = Math.min(chibiW / chibiBuf.width, boxH / chibiBuf.height);
    const cw = Math.round(chibiBuf.width * chibiScale);
    const ch = Math.round(chibiBuf.height * chibiScale);
    const cx = pad * 2 + mainW + Math.floor((chibiW - cw) / 2);
    const cy = pad + (boxH - ch);
    ctx.drawImage(chibiBuf, 0, 0, chibiBuf.width, chibiBuf.height, cx, cy, cw, ch);
  }

  global.ProfileBridge = {
    SLOT_ORDER,
    SLOT_MAP,
    ANIMAL_VISIBLE_SLOTS,
    normalizeSlotKey,
    getTravelerStamp,
    readProfileCache,
    writeProfileCache,
    syncStudioSaveToCache,
    clearProfileCache,
    buildEquippedMap,
    getVisibleEquipmentSlots,
    getPreferredOverworldStyle,
    toEngineState,
    renderAvatarPairCanvas
  };
})(window);
