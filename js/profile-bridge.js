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
      const raw = sessionStorage.getItem(getCacheKey(userId));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function writeProfileCache(userId, payload) {
    try {
      if (!userId) return;
      sessionStorage.setItem(getCacheKey(userId), JSON.stringify({
        ts: Date.now(),
        traveler: payload.traveler || null,
        fullState: payload.fullState || null
      }));
    } catch (_) {}
  }

  function clearProfileCache(userId) {
    try {
      if (userId) sessionStorage.removeItem(getCacheKey(userId));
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

  // 供人物頁、裝備頁與未來地圖 Q 版共用的「最終可視裝備清單」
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

  // 同步完整 appearance 至引擎（支援靜態與動態）
  function renderAvatarCanvas(canvas, traveler, fullState, opts = {}) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    const app = (traveler?.appearance && typeof traveler.appearance === "object")
      ? traveler.appearance : {};
    const id = app.identity || {};
    const mode = id.characterType || app.characterMode || "male";
    const isAnimal = mode === "animal";
    const animated = !!opts.animated;
    const tick = animated ? (opts.tick || 0) : 0;
    const pose = animated
      ? (opts.pose || app.animation?.current || "stand")
      : (app.animation?.current === "crouch" ? "crouch" : "stand");

    const visibleSlots = getVisibleEquipmentSlots(traveler, fullState?.equipmentSlots || []);

    if (global.OverworldEngine && global.PixelCore && global.OVERWORLD_SPECIES) {
      const state = {
        identity: {
          species: id.species || app.species || "blackBear",
          characterType: mode
        },
        appearance: {
          fur: {
            color: app.fur?.color || app.furColor || "#2B2827",
            coatPattern: app.fur?.coatPattern || "single",
            coatZone: app.fur?.coatZone || "saddle",
            dogBreed: app.fur?.dogBreed || "standard",
            dogEarStyle: app.fur?.dogEarStyle || "upright",
            deerSex: app.fur?.deerSex || "male",
            owlStage: app.fur?.owlStage || "adult"
          },
          hair: {
            style: app.hair?.style || "shortCrop",
            color: app.hair?.color || "#3A322C"
          },
          skin: { color: app.skin?.color || "#F3D2B3" },
          eyes: { color: app.eyes?.color || "#2C3E50" },
          markings: { specialMark: app.markings?.specialMark || "none" }
        },
        body: { humanoid: app.body?.humanoid || {} },
        equipmentVisual: app.equipmentVisual || null
      };

      const buf = document.createElement("canvas");
      buf.width = 96;
      buf.height = 96;
      const bctx = buf.getContext("2d");
      bctx.imageSmoothingEnabled = false;

      global.OverworldEngine.render(bctx, state, {
        dir: opts.dir || "down",
        frame: animated ? [0, 1, 2, 1][tick % 4] : 1,
        tick,
        style: opts.style || (isAnimal ? "chibi" : "rpg"),
        pose,
        showGrass: opts.showGrass !== false,
        isRunningGrass: false,
        equipmentSlots: visibleSlots
      });

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!isAnimal && opts.bust) {
        ctx.drawImage(buf, 16, 8, 64, 64, 0, 0, canvas.width, canvas.height);
      } else {
        ctx.drawImage(buf, 0, 0, 96, 96, 0, 0, canvas.width, canvas.height);
      }
      return;
    }

    // 後備靜態像素繪圖（防呆）
    const outline = "#2A1D18";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const s = canvas.width / 64;
    const px = (x, y, col, w, h) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x * s), Math.round(y * s), Math.round(w * s), Math.round(h * s));
    };
    const fur = app.fur?.color || app.furColor || "#2B2827";
    px(18, 14, outline, 10, 10); px(19, 15, fur, 8, 8);
    px(36, 14, outline, 10, 10); px(37, 15, fur, 8, 8);
    px(16, 21, outline, 32, 26); px(17, 22, fur, 30, 24);
    px(23, 29, "#FFF", 4, 4); px(24, 30, "#0F172A", 2, 2);
    px(37, 29, "#FFF", 4, 4); px(38, 30, "#0F172A", 2, 2);
  }

  global.ProfileBridge = {
    SLOT_ORDER,
    SLOT_MAP,
    ANIMAL_VISIBLE_SLOTS,
    normalizeSlotKey,
    readProfileCache,
    writeProfileCache,
    clearProfileCache,
    buildEquippedMap,
    getVisibleEquipmentSlots,
    renderAvatarCanvas
  };
})(window);
