/* js/profile-bridge.js — 跨頁同步總線、快取比對、欄位合併與立繪橋接 */
(function (global) {
  const SYNC_CHANNEL_NAME = "taiwan_islands_profile_sync";
  const SYNC_EVENT_NAME = "taiwan-islands:profile-synced";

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

  let channel = null;
  if (typeof global.BroadcastChannel !== "undefined") {
    try {
      channel = new global.BroadcastChannel(SYNC_CHANNEL_NAME);
    } catch (_) {
      channel = null;
    }
  }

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
      const key = getCacheKey(userId);
      const raw = sessionStorage.getItem(key) || localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function mergeCachePayload(userId, incoming = {}) {
    const prev = readProfileCache(userId) || {};
    const prevTraveler = prev.traveler || null;
    const nextTraveler = incoming.traveler || prevTraveler;

    let mergedTraveler = nextTraveler;
    if (prevTraveler && nextTraveler && incoming.mergeAppearanceOnly) {
      mergedTraveler = {
        ...prevTraveler,
        ...nextTraveler,
        appearance: nextTraveler.appearance ?? prevTraveler.appearance
      };
    } else if (prevTraveler && nextTraveler && incoming.mergeSlotsOnly) {
      const prevApp = prevTraveler.appearance || {};
      const nextApp = nextTraveler.appearance || {};
      mergedTraveler = {
        ...prevTraveler,
        ...nextTraveler,
        appearance: {
          ...prevApp,
          ...nextApp,
          animalHiddenGear: nextApp.animalHiddenGear || prevApp.animalHiddenGear
        }
      };
    }

    const prevFull = prev.fullState || {};
    const nextFull = incoming.fullState || {};
    const mergedFullState = (prev.fullState || incoming.fullState)
      ? {
          ...prevFull,
          ...nextFull,
          equipmentSlots: nextFull.equipmentSlots ?? prevFull.equipmentSlots ?? [],
          unlocks: nextFull.unlocks ?? prevFull.unlocks ?? [],
          progress: nextFull.progress ?? prevFull.progress ?? []
        }
      : null;

    const ts = Math.max(Number(prev.ts) || 0, Number(incoming.ts) || Date.now());
    return {
      v: incoming.v ?? prev.v ?? 2,
      ts,
      source: incoming.source || prev.source || "unknown",
      traveler: mergedTraveler,
      fullState: mergedFullState
    };
  }

  function writeProfileCache(userId, payload) {
    try {
      if (!userId) return null;
      const merged = mergeCachePayload(userId, payload);
      const serialized = JSON.stringify(merged);
      sessionStorage.setItem(getCacheKey(userId), serialized);
      localStorage.setItem(getCacheKey(userId), serialized);
      return merged;
    } catch (_) {
      return null;
    }
  }

  function emitProfileSync(userId, meta = {}) {
    const payload = {
      userId,
      ts: Number(meta.ts) || Date.now(),
      source: meta.source || "unknown",
      reason: meta.reason || "update"
    };
    try {
      channel?.postMessage(payload);
    } catch (_) {}
    try {
      global.dispatchEvent(new CustomEvent(SYNC_EVENT_NAME, { detail: payload }));
    } catch (_) {}
  }

  function subscribeProfileSync(userId, handler) {
    const onMessage = (msg) => {
      const data = msg?.data || msg?.detail;
      if (!data || data.userId !== userId) return;
      handler(data);
    };
    const onStorage = (e) => {
      if (!e.key || e.key !== getCacheKey(userId)) return;
      const cached = readProfileCache(userId);
      handler({
        userId,
        ts: Number(cached?.ts) || Date.now(),
        source: cached?.source || "storage",
        reason: "storage"
      });
    };

    channel?.addEventListener("message", onMessage);
    global.addEventListener(SYNC_EVENT_NAME, onMessage);
    global.addEventListener("storage", onStorage);

    return () => {
      channel?.removeEventListener("message", onMessage);
      global.removeEventListener(SYNC_EVENT_NAME, onMessage);
      global.removeEventListener("storage", onStorage);
    };
  }

  function syncStudioSaveToCache(userId, traveler, fallbackFullState) {
    if (!userId || !traveler) return;
    const ts = Date.now();
    writeProfileCache(userId, {
      v: 2,
      ts,
      source: "avatar-studio",
      traveler,
      fullState: fallbackFullState || null,
      mergeAppearanceOnly: true
    });
    emitProfileSync(userId, { ts, source: "avatar-studio", reason: "appearance-save" });
  }

  function syncEquipmentSaveToCache(userId, traveler, fullState) {
    if (!userId || !traveler) return;
    const ts = Date.now();
    writeProfileCache(userId, {
      v: 2,
      ts,
      source: "collection",
      traveler,
      fullState,
      mergeSlotsOnly: true
    });
    emitProfileSync(userId, { ts, source: "collection", reason: "equipment-save" });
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
    const hiddenMap = {
      ...(inner.animalHiddenGear && typeof inner.animalHiddenGear === "object" ? inner.animalHiddenGear : {}),
      ...(rawApp.animalHiddenGear && typeof rawApp.animalHiddenGear === "object" ? rawApp.animalHiddenGear : {})
    };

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

    const furSrc = { ...(rawApp.fur || {}), ...(inner.fur || {}) };
    const hairSrc = { ...(rawApp.hair || {}), ...(inner.hair || {}) };
    const skinSrc = { ...(rawApp.skin || {}), ...(inner.skin || {}) };
    const eyesSrc = { ...(rawApp.eyes || {}), ...(inner.eyes || {}) };
    const browsSrc = { ...(rawApp.eyebrows || {}), ...(inner.eyebrows || {}) };
    const noseSrc = { ...(rawApp.nose || {}), ...(inner.nose || {}) };
    const mouthSrc = { ...(rawApp.mouth || {}), ...(inner.mouth || {}) };
    const faceSrc = { ...(rawApp.face || {}), ...(inner.face || {}) };
    const marksSrc = { ...(rawApp.markings || {}), ...(inner.markings || {}) };
    const bodySrc = { ...(inner.body || {}), ...(rawApp.body || {}) };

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

  function renderAvatarPairCanvas(canvas, traveler, fullState, opts = {}) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const state = toEngineState(traveler);
    const mode = state.identity.characterType;
    const isAnimal = mode === "animal";
    const mainDir = isAnimal ? "left" : "down";
    const animated = !!opts.animated;
    const tick = animated ? (opts.tick || 0) : 0;
    const pose = animated
      ? (opts.pose || state.animation?.current || "stand")
      : (state.animation?.current === "crouch" ? "crouch" : "stand");
    const visibleSlots = getVisibleEquipmentSlots(traveler, fullState?.equipmentSlots || []);

    const hasStudioRenderer = !!(global.AvatarStudioRenderer && typeof global.AvatarStudioRenderer.renderToCanvas === "function");
    const hasOverworldEngine = !!(global.OverworldEngine && global.PixelCore && global.OVERWORLD_SPECIES);
    if (!hasStudioRenderer && !hasOverworldEngine) return;

    const W = canvas.width;
    const H = canvas.height;
    const pad = Math.round(W * 0.04);
    const chibiW = Math.round(W * 0.28);
    const mainW = Math.max(48, W - chibiW - pad * 3);
    const boxH = H - pad * 2;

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

    // 純動物直接走 OverworldEngine 畫側面（與外觀工坊一致）；人形／動物化維持 AvatarStudioRenderer
    if (isAnimal && hasOverworldEngine) {
      const hctx = hiResBuf.getContext("2d");
      hctx.imageSmoothingEnabled = false;
      global.OverworldEngine.render(hctx, state, {
        dir: "left",
        frame: animated ? [0, 1, 2, 1][tick % 4] : 1,
        tick,
        style: "chibi",
        pose,
        showGrass: false,
        isRunningGrass: false,
        equipmentSlots: visibleSlots
      });
    } else if (hasStudioRenderer) {
      global.AvatarStudioRenderer.renderToCanvas(hiResBuf, traveler?.appearance, {
        animated,
        tick,
        pose,
        dir: mainDir,
        showGrass: false,
        equipmentSlots: visibleSlots
      });
    } else {
      const hctx = hiResBuf.getContext("2d");
      hctx.imageSmoothingEnabled = false;
      global.OverworldEngine.render(hctx, state, {
        dir: mainDir,
        frame: animated ? [0, 1, 2, 1][tick % 4] : 1,
        tick,
        style: isAnimal ? "chibi" : "rpg",
        pose,
        showGrass: false,
        isRunningGrass: false,
        equipmentSlots: visibleSlots
      });
    }
    ctx.drawImage(hiResBuf, 0, 0, hiResBuf.width, hiResBuf.height, mx, my, mw, mh);

    if (hasOverworldEngine) {
      const chibiBuf = document.createElement("canvas");
      chibiBuf.width = 96;
      chibiBuf.height = 96;
      const cctx = chibiBuf.getContext("2d");
      cctx.imageSmoothingEnabled = false;
      // 純動物右側 Q 版也鎖定側面，避免轉回正面
      const chibiDir = isAnimal
        ? "left"
        : (animated ? ["down", "left", "right", "up"][Math.floor(tick / 8) % 4] : "down");

      global.OverworldEngine.render(cctx, state, {
        dir: chibiDir,
        frame: animated ? [0, 1, 2, 1][tick % 4] : 1,
        tick,
        style: "chibi",
        pose,
        showGrass: false,
        isRunningGrass: false,
        equipmentSlots: visibleSlots
      });

      const chibiScale = Math.min(chibiW / 96, (boxH * 0.62) / 96);
      const cw = Math.round(96 * chibiScale);
      const ch = Math.round(96 * chibiScale);
      const cx = pad * 2 + mainW + Math.floor((chibiW - cw) / 2);
      const cy = pad + boxH - ch - Math.round(pad * 0.4);

      if (opts.showGrass !== false) {
        drawGrassBase(ctx, cx, cy + ch * 0.14, cw, ch * 0.86, tick, animated);
      }
      ctx.drawImage(chibiBuf, 0, 0, 96, 96, cx, cy, cw, ch);
    }
  }

  global.ProfileBridge = {
    SLOT_ORDER,
    SLOT_MAP,
    ANIMAL_VISIBLE_SLOTS,
    normalizeSlotKey,
    readProfileCache,
    writeProfileCache,
    emitProfileSync,
    subscribeProfileSync,
    syncStudioSaveToCache,
    syncEquipmentSaveToCache,
    clearProfileCache,
    buildEquippedMap,
    getVisibleEquipmentSlots,
    toEngineState,
    renderAvatarPairCanvas
  };
})(window);
