// 【狀態與視角變數】記錄目前在全島或縣市分區、文章模式、選取的縣市/行政區/分類、縮放與平移位置，以及是否手動鎖定縮放倍率
let viewMode = "taiwan";
let isBlogMode = false;
let activeCountyKey = null;
let activeDistrictInfo = null;
let activeCategory = "all";
let scale = 1, panX = 0, panY = 0, drag = false, sx = 0, sy = 0;
let userAdjustedZoom = false;

// 【獨立區域頁面路由表】若縣市有獨立 HTML 頁面可放這裡（目前臺南改在主頁直掛底圖，避免獨立頁 404）
const STANDALONE_COUNTY_PAGES = {
  // tainan: "./pages/regions/Tainan/index.html"
};

// 【主頁內嵌手繪古地圖底圖表】這些縣市會在主頁縣市大圖直接套用插畫底圖與透明互動區（未來其他縣市也可照加）
const COUNTY_BASE_IMAGES = {
  tainan: "./images/background/Tainan/Tainan.webp",
  kaohsiung: "./images/background/Kaohsiung/Kaohsiung.webp.webp",
  yilan: "./images/background/Yilan/Yilan.webp"",
  pingtung: "./images/background/Pingtung/Pingtung.webp"
};

// 【分類別名保底】避免 categories.js 尚未就緒或未定義時造成 ReferenceError
const MAP_CAT_ALIAS =
  typeof CAT_ALIAS !== "undefined"
    ? CAT_ALIAS
    : {
        plant: ["plant", "plants", "flora"],
        mineral: ["mineral", "minerals", "rock", "fossil"],
        animal: ["animal", "animals", "fauna", "bird"],
        fish: ["fish", "marine"],
        trail: ["trail", "hike", "hiking"],
        toy: ["toy", "toys", "figure", "kaiyodo", "pikmin"]
      };

// 【色盤別名保底】避免與 categories.js 等先載入檔案的 const ACCENT_PALETTE / CURATED_PALETTE 重複宣告
const MAP_CURATED_PALETTE =
  typeof CURATED_PALETTE !== "undefined"
    ? CURATED_PALETTE
    : ["#C9D6C5", "#D8CFC0", "#B9C9C9", "#D6C4B0", "#C5D1C8"];
const MAP_ACCENT_PALETTE =
  typeof ACCENT_PALETTE !== "undefined"
    ? ACCENT_PALETTE
    : ["#7B9E89", "#8FA89B", "#C89D66", "#6D8F9E", "#9C8472"];

// 【DOM 節點參考】取得地圖畫布、側邊介紹面板、下拉選單、工具列、燈箱與文章總覽等畫面元素
const world = document.getElementById("world");
const viewport = document.getElementById("viewport");
const taiwanMap = document.getElementById("taiwanMap");
const countyDetailMap = document.getElementById("countyDetailMap");
const drawer = document.getElementById("drawer");
const dPortalBtn = document.getElementById("dPortalBtn");
const jumpSelect = document.getElementById("jumpSelect");
const mainToolbar = document.getElementById("mainToolbar");
const recenterBtn = document.getElementById("recenterBtn");
const toyToolBtn = document.getElementById("toyToolBtn");
const backTaiwanBtn = document.getElementById("backTaiwanBtn");
const miniTaiwanBtn = document.getElementById("miniTaiwanBtn");
const drillBtn = document.getElementById("drillBtn");
const dMediaBox = document.getElementById("dMediaBox");
const photoLightbox = document.getElementById("photoLightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const blogIndexBtn = document.getElementById("blogIndexBtn");
const blogReturnTwBtn = document.getElementById("blogReturnTwBtn");
const blogListScroll = document.getElementById("blogListScroll");
const blogCountBadge = document.getElementById("blogCountBadge");

// 【注入插畫底圖模式專用樣式】讓 #countyDetailMap 在掛載底圖時支援裁切浮起、時段光影與清晰標籤
function ensureCountyBaseImageStyles() {
  if (document.getElementById("countyBaseImgStyle")) return;
  const styleEl = document.createElement("style");
  styleEl.id = "countyBaseImgStyle";
  styleEl.textContent = `
    #countyDetailMap.has-base-img .detail-base-img {
      pointer-events: none;
      transition: filter 0.35s ease;
    }
    body.time-dusk #countyDetailMap.has-base-img .detail-base-img {
      filter: sepia(0.18) saturate(1.12) brightness(0.95);
    }
    body.time-night #countyDetailMap.has-base-img .detail-base-img {
      filter: brightness(0.76) contrast(1.08) hue-rotate(8deg);
    }
    #countyDetailMap.has-base-img .district {
      cursor: pointer;
      outline: none;
    }
    #countyDetailMap.has-base-img .district .district-lift {
      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), filter 0.2s ease;
      will-change: transform;
    }
    #countyDetailMap.has-base-img .district .district-cutout {
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.18s ease;
    }
    #countyDetailMap.has-base-img .district .d-shape {
      transition: fill 0.18s ease, stroke 0.18s ease, stroke-width 0.18s ease;
    }
    #countyDetailMap.has-base-img .district:hover .district-lift,
    #countyDetailMap.has-base-img .district.active .district-lift {
      transform: translateY(-6px);
      filter: drop-shadow(0 7px 6px rgba(43, 33, 24, 0.45));
    }
    #countyDetailMap.has-base-img .district:hover .district-cutout,
    #countyDetailMap.has-base-img .district.active .district-cutout {
      opacity: 1;
    }
    #countyDetailMap.has-base-img .district:hover .d-shape,
    #countyDetailMap.has-base-img .district.active .d-shape {
      fill: rgba(255, 238, 178, 0.24) !important;
      stroke: #FFE19C !important;
      stroke-width: 2.2 !important;
    }
    #countyDetailMap.has-base-img .dist-lbl.active rect {
      fill: #2F6F4E;
      stroke-width: 2.2;
    }
    #countyDetailMap.hide-pills .dist-lbl {
      display: none;
    }
  `;
  document.head.appendChild(styleEl);
}

// 【顯示提示訊息】借用主頁 #tapHintToast 顯示簡短狀態通知
function showMapToast(msg, duration = 3000) {
  const toast = document.getElementById("tapHintToast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), duration);
}

// 【更新介紹頁頂部獨立景點入口按鈕】當行政區設有 portal 時，在標籤旁顯示跳轉按鈕
function updateDrawerPortal(info) {
  if (!dPortalBtn) return;
  if (info && info.portal && info.portal.url) {
    dPortalBtn.href = info.portal.url;
    dPortalBtn.textContent = info.portal.label || "⛰️♨️ 前往區域島 →";
    dPortalBtn.dataset.fromDb = "1";
    dPortalBtn.style.display = "inline-flex";
  } else {
    delete dPortalBtn.dataset.fromDb;
    dPortalBtn.style.display = "none";
    dPortalBtn.href = "#";
  }
}

// 【計算多邊形或 SVG path 邊界框】同時支援 pts 與 d，確保定位圖標時不會拿到 NaN
function getPolygonBounds(geom) {
  const raw = typeof geom === "string" ? geom : (geom?.pts || geom?.d || "");
  const nums = String(raw)
    .match(/-?\d+(?:\.\d+)?/g)?.map(Number).filter(n => !Number.isNaN(n)) || [];
  if (nums.length < 2) return null;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < nums.length - 1; i += 2) {
    const x = nums[i];
    const y = nums[i + 1];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

// 【組裝地圖上的「山＆溫泉」獨立頁面按鈕 SVG】支援自訂圖片（portal.iconSrc）或預設山峰＋溫泉微縮圖標
function createMapPortalPinHtml(d, portal) {
  const bbox = getPolygonBounds(d);
  const cx = portal.x !== undefined
    ? portal.x
    : bbox
      ? bbox.x + bbox.width * (portal.rx ?? 0.22)
      : Number(d.cx);
  const cy = portal.y !== undefined
    ? portal.y
    : bbox
      ? bbox.y + bbox.height * (portal.ry ?? 0.58)
      : Number(d.cy);

  const mapLabel = portal.mapLabel || "太平山";
  const labelW = Math.max(38, mapLabel.length * 10 + 12);

  const iconInner = portal.iconSrc
    ? `<image href="${portal.iconSrc}" x="-18" y="-18" width="36" height="36" preserveAspectRatio="xMidYMid meet" />`
    : `
      <circle cx="0" cy="0" r="18" fill="#FFFDF8" stroke="#2F6F5E" stroke-width="2.2" />
      <polygon points="-11,4 -3,-10 5,4" fill="#52796F" />
      <polygon points="-2,4 5,-7 12,4" fill="#2F5D50" />
      <polygon points="-5.5,-5.5 -3,-10 -0.5,-5.5 -3,-4.2" fill="#F8FAFC" />
      <ellipse cx="0" cy="8.5" rx="9.5" ry="4.2" fill="#5E97B2" stroke="#C4B7A6" stroke-width="1.5" />
      <path d="M-4.5,6 Q-5.5,3 -4,1.5 M0,5.5 Q-1,2.5 0.5,1 M4.5,6 Q3.5,3 5,1.5"
            fill="none" stroke="#FFF7E6" stroke-width="1.3" stroke-linecap="round" />
    `;

  return `
    <g class="map-portal-btn" data-portal-url="${portal.url}" transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)})">
      <title>點擊進入${mapLabel}</title>
      ${iconInner}
      <rect x="${(-labelW / 2).toFixed(1)}" y="14" width="${labelW}" height="13" rx="6.5" fill="#13293D" stroke="#FFE19C" stroke-width="1" />
      <text x="0" y="23" text-anchor="middle" font-size="8.2" font-weight="800" fill="#FFE19C">${mapLabel}</text>
    </g>
  `;
}

// 【玩具分類判斷】判斷某筆照片或紀錄是否屬於玩具／公仔類別，方便在「All」總覽中排除或單獨篩選
function isToyCategory(photoCat) {
  if (!photoCat) return false;
  const raw = String(photoCat).trim().toLowerCase();
  const toyAliases = MAP_CAT_ALIAS.toy || ["toy"];
  return toyAliases.some(a => raw === String(a).toLowerCase());
}

// 【生態分類比對】依照目前選擇的分類按鈕（植物、礦石、動物、魚類、步道、All）過濾對應紀錄
function matchCategory(photoCat, selectedCat) {
  if (selectedCat === "all") {
    return !isToyCategory(photoCat);
  }
  if (!photoCat) return false;
  const raw = String(photoCat).trim().toLowerCase();
  const aliases = MAP_CAT_ALIAS[selectedCat] || [selectedCat];
  return aliases.some(a => raw === String(a).toLowerCase());
}

// 【開啟圖片燈箱】點擊照片或文章縮圖時，放大檢視圖片與圖說文字
function openLightbox(src, caption) {
  lightboxImg.src = src;
  lightboxCaption.textContent = caption || "";
  photoLightbox.classList.add("open");
}

// 【關閉圖片燈箱】關閉放大檢視視窗並清空圖片來源
function closeLightbox() {
  photoLightbox.classList.remove("open");
  lightboxImg.src = "";
}

// 【渲染行政區媒體卡片】在右側／下方介紹面板中，依目前分類顯示該行政區的踏查照片卡片與外部連結
function renderDistrictMedia(info) {
  dMediaBox.innerHTML = "";
  if (!info) return;

  if (Array.isArray(info.photos) && info.photos.length > 0) {
    const filtered = info.photos.filter(p => matchCategory(p.category, activeCategory));
    if (filtered.length === 0) {
      const tip = document.createElement("div");
      tip.className = "empty-cat-tip";
      tip.textContent = "此分類目前尚無對應貼文，可切換其他分類或「🧭 All」。";
      dMediaBox.appendChild(tip);
      return;
    }

    const grid = document.createElement("div");
    grid.className = "photo-grid";
    filtered.forEach(p => {
      const card = document.createElement("div");
      card.className = "photo-card";

      const imgEl = document.createElement("img");
      imgEl.src = p.src;
      imgEl.alt = p.caption || "";
      imgEl.addEventListener("click", e => {
        e.stopPropagation();
        openLightbox(p.src, p.caption);
      });
      card.appendChild(imgEl);

      if (p.caption) {
        const capEl = document.createElement("div");
        capEl.className = "photo-cap";
        capEl.textContent = p.caption;
        capEl.addEventListener("click", e => {
          e.stopPropagation();
          openLightbox(p.src, p.caption);
        });
        card.appendChild(capEl);
      }

      const targetUrl = p.igUrl || p.url || info.igUrl;
      if (targetUrl) {
        const linkEl = document.createElement("a");
        linkEl.className = "card-ig-link";
        linkEl.href = targetUrl;
        linkEl.target = "_blank";
        linkEl.rel = "noopener noreferrer";
        linkEl.textContent = p.linkLabel || "前往連結 →";
        linkEl.addEventListener("click", e => e.stopPropagation());
        card.appendChild(linkEl);
      }

      grid.appendChild(card);
    });
    dMediaBox.appendChild(grid);
  } else if (info.igUrl && activeCategory === "all") {
    const link = document.createElement("a");
    link.className = "ig-link-btn";
    link.href = info.igUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "📸 前往 IG 檢視完整貼文 →";
    link.addEventListener("click", e => e.stopPropagation());
    dMediaBox.appendChild(link);
  }
}

// 【建立踏查文章總覽列表】彙整全島各縣市鄉鎮的踏查紀錄，依目前分類篩選並提供點擊看圖或跳轉該區域
function buildBlogOverviewList() {
  const items = [];
  Object.entries(TAIWAN_DB).forEach(([cKey, cData]) => {
    Object.entries(cData.notes || {}).forEach(([dName, info]) => {
      if (Array.isArray(info.photos) && info.photos.length > 0) {
        info.photos.forEach(p => {
          items.push({
            date: p.date || info.date || "踏查紀錄",
            countyKey: cKey,
            countyName: cData.name,
            districtName: dName,
            thumb: p.src,
            title: p.caption || info.title,
            category: p.category || "all"
          });
        });
      }
    });
  });

  const visibleItems = items.filter(it => matchCategory(it.category, activeCategory));
  blogCountBadge.textContent = `${visibleItems.length} 篇紀錄`;
  blogListScroll.innerHTML = "";

  if (visibleItems.length === 0) {
    blogListScroll.innerHTML = `<div class="empty-cat-tip" style="padding:18px;text-align:center;">此分類目前尚無對應文章，可點上方其他分類或「🧭 All」查看全部。</div>`;
    return;
  }

  visibleItems.forEach(it => {
    const row = document.createElement("div");
    row.className = "blog-row";
    row.innerHTML = `
      <div class="b-meta-mobile">
        <span class="b-date">${it.date}</span>
        <span class="b-region">${it.districtName}</span>
      </div>
      <img class="b-thumb" src="${it.thumb}" alt="${it.title}" />
      <div class="b-title-wrap">
        <div class="b-title">${it.title}</div>
        <div class="b-sub">${it.countyName} · ${it.districtName}</div>
      </div>
      <button class="b-go-btn">前往區域 →</button>
    `;

    row.querySelector(".b-thumb").addEventListener("click", e => {
      e.stopPropagation();
      openLightbox(it.thumb, `${it.countyName} · ${it.districtName}｜${it.title}`);
    });

    row.querySelector(".b-go-btn").addEventListener("click", e => {
      e.stopPropagation();
      closeBlogMode();
      enterCountyDetail(it.countyKey, { keepDrawer: true });
      handleDistrictClick(it.districtName);
    });

    blogListScroll.appendChild(row);
  });
}

// 【判斷手機版寬度】以 768px 為分界判斷目前是否處於手機版面
function isMobileView() {
  return window.innerWidth <= 768;
}

// 【調整玩具按鈕位置】在手機版文章總覽模式下將玩具工具鈕移至歸位鈕旁，其餘狀態放回主工具列
function syncToyButtonPosition() {
  if (isMobileView() && isBlogMode) {
    if (toyToolBtn.previousElementSibling !== recenterBtn) {
      recenterBtn.insertAdjacentElement("afterend", toyToolBtn);
    }
  } else {
    const lblToggle = document.getElementById("lblToggle");
    if (toyToolBtn.parentElement === mainToolbar && recenterBtn.nextElementSibling === toyToolBtn) {
      mainToolbar.appendChild(toyToolBtn);
    } else if (lblToggle && toyToolBtn.parentElement !== mainToolbar) {
      mainToolbar.appendChild(toyToolBtn);
    }
  }
}

// 【開啟文章總覽模式】切換至踏查文章總覽畫面，關閉側邊介紹面板並重新產生文章清單
function openBlogMode() {
  isBlogMode = true;
  document.body.classList.add("blog-mode");
  blogIndexBtn.classList.add("active");
  closeDrawerOnly();
  syncToyButtonPosition();
  buildBlogOverviewList();
}

// 【關閉文章總覽模式】退出文章總覽並還原原本的地圖檢視狀態
function closeBlogMode() {
  isBlogMode = false;
  document.body.classList.remove("blog-mode");
  blogIndexBtn.classList.remove("active");
  syncToyButtonPosition();
}

// 【文章總覽開關按鈕事件】點擊「文章總覽」按鈕切換開啟或關閉文章總覽
blogIndexBtn.addEventListener("click", e => {
  e.stopPropagation();
  if (isBlogMode) closeBlogMode();
  else openBlogMode();
});

// 【文章總覽返回地圖按鈕事件】在文章總覽中點擊「退回地圖」回到地圖畫面
blogReturnTwBtn.addEventListener("click", e => {
  e.stopPropagation();
  closeBlogMode();
});

// 【分類篩選按鈕事件】點擊上方生態分類按鈕時更新選中分類並重新篩選文章或行政區卡片
document.querySelectorAll(".cat-btn").forEach(btn => {
  btn.addEventListener("click", e => {
    e.stopPropagation();
    activeCategory = btn.dataset.cat;
    document.querySelectorAll(".cat-btn").forEach(b => b.classList.toggle("active", b.dataset.cat === activeCategory));
    if (isBlogMode) {
      buildBlogOverviewList();
    } else if (activeDistrictInfo) {
      renderDistrictMedia(activeDistrictInfo);
    }
  });
});

// 【取得預設總覽視角】依裝置尺寸與目前層級回傳預設縮放倍率與平移座標
function getDefaultOverviewView() {
  if (isMobileView() && viewMode === "taiwan") {
    return { scale: 0.7, panX: 48, panY: 16 };
  }
  return { scale: 1, panX: 0, panY: 0 };
}

// 【調整下拉選單位置】手機版將縣市／分區跳轉選單移入工具列，桌機版放回左上標題列
function placeSelectForViewport() {
  if (isMobileView()) {
    if (jumpSelect.parentElement !== mainToolbar) {
      recenterBtn.insertAdjacentElement("afterend", jumpSelect);
    }
  } else {
    const titleRow = document.querySelector(".hud-top > .hud-box:first-child .title-row");
    if (titleRow && jumpSelect.parentElement !== titleRow) {
      titleRow.appendChild(jumpSelect);
    }
  }
}

// 【同步手機與面板狀態 Class】依目前螢幕寬度、分區模式與抽屜開合狀態更新 body 樣式類別
function syncMobileMode() {
  placeSelectForViewport();
  syncToyButtonPosition();
  if (isMobileView() && viewMode === "county") {
    document.body.classList.add("county-mode-mobile");
  } else {
    document.body.classList.remove("county-mode-mobile");
  }
  if (isMobileView() && drawer.classList.contains("open")) {
    document.body.classList.add("drawer-open-mobile");
  } else {
    document.body.classList.remove("drawer-open-mobile");
  }
  if (drawer.classList.contains("open") && drawer.classList.contains("expanded")) {
    document.body.classList.add("district-drawer-open");
  } else {
    document.body.classList.remove("district-drawer-open");
  }
}

// 【僅關閉介紹面板】收合右側／下方介紹卡片並清除行政區選取高亮，不重置地圖縮放
function closeDrawerOnly() {
  drawer.classList.remove("open", "expanded");
  activeDistrictInfo = null;
  updateDrawerPortal(null);
  syncMobileMode();
  countyDetailMap.querySelectorAll(".district, .dist-lbl").forEach(d => d.classList.remove("active"));
  if (viewMode === "county" && activeCountyKey) {
    const cData = TAIWAN_DB[activeCountyKey];
    const modeLabel = COUNTY_BASE_IMAGES[activeCountyKey] ? "手繪古地圖大圖" : "獨立分區大圖";
    document.getElementById("mainTitle").textContent = `${cData.name}（${modeLabel}）`;
    jumpSelect.value = "all";
  }
}

// 【歸位目前地圖】解除手動縮放鎖定，將目前全島或縣市分區視角與縮放倍率回復預設值
function recenterCurrentMap() {
  if (isBlogMode) closeBlogMode();
  userAdjustedZoom = false;
  const def = getDefaultOverviewView();
  scale = def.scale;
  panX = def.panX;
  panY = def.panY;
  applyView();
  closeDrawerOnly();
  if (viewMode === "taiwan") {
    activeCountyKey = null;
    document.querySelectorAll(".county").forEach(c => c.classList.remove("active"));
    document.getElementById("mainTitle").textContent = "台灣全島群像（22 縣市）";
    jumpSelect.value = "all";
  } else {
    const cData = TAIWAN_DB[activeCountyKey];
    const modeLabel = COUNTY_BASE_IMAGES[activeCountyKey] ? "手繪古地圖大圖" : "獨立分區大圖";
    document.getElementById("mainTitle").textContent = `${cData.name}（${modeLabel}）`;
    jumpSelect.value = "all";
  }
}

// 【套用畫面變形與倍率文字】將目前的 panX、panY 與 scale 寫入地圖容器並更新百分比顯示
function applyView() {
  world.style.transform = `translate(calc(-50% + ${panX}px), calc(-50% + ${panY}px)) scale(${scale})`;
  document.getElementById("zTxt").textContent = `${Math.round(scale * 100)}%`;
}

// 【填充下拉跳轉選單】全島模式下列出 22 縣市，縣市模式下列出該縣市所有鄉鎮市區
function populateSelect() {
  jumpSelect.innerHTML = "";
  if (viewMode === "taiwan") {
    jumpSelect.innerHTML = `<option value="all">🧭 台灣全島總覽（22 縣市）</option>`;
    Object.entries(TAIWAN_DB).forEach(([k, v]) => {
      const prefix = (typeof COUNTY_META !== "undefined" && COUNTY_META[k]) ? `${COUNTY_META[k]} ` : "";
      jumpSelect.innerHTML += `<option value="${k}">${prefix}${v.name}</option>`;
    });
  } else {
    const cData = TAIWAN_DB[activeCountyKey];
    jumpSelect.innerHTML = `<option value="all">🧭 ${cData.name}全區總覽</option>`;
    cData.districts.forEach(dName => {
      const mark = cData.notes[dName] ? " ★" : "";
      jumpSelect.innerHTML += `<option value="${dName}">${dName}${mark}</option>`;
    });
  }
}

// 【建立縣市微縮立體地圖】若 COUNTY_BASE_IMAGES 有設定底圖則掛載插畫與透明裁切浮起區；否則繪製原本的色塊底座地圖
function buildCountyDiorama(countyKey) {
  const cData = TAIWAN_DB[countyKey];
  const cfg = (typeof CUSTOM_COUNTY_MAPS !== "undefined") ? CUSTOM_COUNTY_MAPS[countyKey] : null;
  if (!cData || !cfg) return;

  ensureCountyBaseImageStyles();
  const baseImgUrl = COUNTY_BASE_IMAGES[countyKey] || "";
  const baseList = Array.isArray(cfg.bases) ? cfg.bases : (cfg.base ? [cfg.base] : []);
  countyDetailMap.classList.toggle("has-base-img", Boolean(baseImgUrl));

  let html = "";
  let clipDefsHtml = "";
  let noteIdx = 0;
  let leaderHtml = "";
  let portalPinsHtml = "";

  if (baseImgUrl) {
    // 1. 插畫底圖模式：先組 clipPath，讓每個行政區 hover/active 時可以裁切浮起
    cfg.districts.forEach((d, idx) => {
      const clipId = `clip-detail-${countyKey}-${idx}`;
      if (d.d) {
        clipDefsHtml += `<clipPath id="${clipId}"><path d="${d.d}" /></clipPath>`;
      } else {
        const polyClips = [d.pts, ...(d.extraPts || [])]
          .filter(Boolean)
          .map(pStr => `<polygon points="${pStr}" />`)
          .join("");
        clipDefsHtml += `<clipPath id="${clipId}">${polyClips}</clipPath>`;
      }
    });

    html += `<defs>${clipDefsHtml}</defs>`;
    html += `<image class="detail-base-img" href="${baseImgUrl}" x="0" y="0" width="980" height="690" preserveAspectRatio="xMidYMid meet" pointer-events="none" />`;

    cfg.districts.forEach((d, idx) => {
      const distInfo = cData.notes ? cData.notes[d.name] : null;
      const hasNote = Boolean(distInfo);
      const clipId = `clip-detail-${countyKey}-${idx}`;
      const restStroke = hasNote ? "rgba(255,225,156,0.72)" : "rgba(255,225,156,0.28)";
      const restWidth = hasNote ? 1.8 : 1.0;

      html += `<g class="district" data-dname="${d.name}" data-cx="${d.cx}" data-cy="${d.cy}">`;
      html += `<g class="district-lift" style="transform-origin:${d.cx}px ${d.cy}px;">`;
      html += `<image class="district-cutout" href="${baseImgUrl}" x="0" y="0" width="980" height="690" preserveAspectRatio="xMidYMid meet" clip-path="url(#${clipId})" pointer-events="none" />`;
      if (d.d) {
        html += `<path class="d-shape" d="${d.d}" fill="rgba(255,225,156,0.001)" stroke="${restStroke}" stroke-width="${restWidth}" stroke-linejoin="round" />`;
      } else {
        const polyList = [d.pts, ...(d.extraPts || [])].filter(Boolean);
        polyList.forEach(pStr => {
          html += `<polygon class="d-shape" points="${pStr}" fill="rgba(255,225,156,0.001)" stroke="${restStroke}" stroke-width="${restWidth}" stroke-linejoin="round" />`;
        });
      }
      html += `</g></g>`;

      const lx = d.lx !== undefined ? d.lx : d.cx;
      const ly = d.ly !== undefined ? d.ly : d.cy;
      const labelText = hasNote ? `★${d.name}` : d.name;
      const pillW = Math.max(38, labelText.length * 10.5 + 10);
      const pillH = 18;
      const hasLeader = Math.hypot(lx - d.cx, ly - d.cy) > 14;

      leaderHtml += `<g class="dist-lbl" data-dname="${d.name}" style="cursor:pointer;">`;
      if (hasLeader) {
        leaderHtml += `<line x1="${d.cx}" y1="${d.cy}" x2="${lx}" y2="${ly}" stroke="#2B2118" stroke-width="1.3" opacity="0.9" />`;
        leaderHtml += `<circle cx="${d.cx}" cy="${d.cy}" r="2.2" fill="#FFE19C" stroke="#2B2118" stroke-width="0.9" />`;
      }
      leaderHtml += `<rect x="${(lx - pillW / 2).toFixed(1)}" y="${(ly - pillH / 2).toFixed(1)}" width="${pillW.toFixed(1)}" height="${pillH}" rx="3" fill="${hasNote ? "#2F6F4E" : "#2B2118"}" stroke="#FFE19C" stroke-width="${hasNote ? 1.4 : 1.0}" />`;
      leaderHtml += `<text x="${lx}" y="${ly + 3.6}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#F6EEDB">${labelText}</text>`;
      leaderHtml += `</g>`;

      if (distInfo && distInfo.portal && distInfo.portal.url) {
        portalPinsHtml += createMapPortalPinHtml(d, distInfo.portal);
      }
    });

    // 預載檢測插畫底圖，若 404 或路徑錯誤直接提醒
    const probe = new Image();
    probe.onerror = () => showMapToast(`⚠️ 底圖載入失敗，請確認路徑：${baseImgUrl}`, 4000);
    probe.src = baseImgUrl;
  } else {
    // 2. 原本色塊立體底座模式（其他未提供插畫底圖的縣市）
    html += `
      <ellipse cx="475" cy="365" rx="305" ry="235" fill="url(#shoalRing)" />
      <ellipse cx="475" cy="365" rx="272" ry="206" fill="none" stroke="rgba(232,241,242,0.55)" stroke-width="2" stroke-dasharray="14 10" />
      <g filter="drop-shadow(0 22px 26px rgba(14,20,40,0.44))">
    `;
    baseList.forEach(b => {
      html += `<path d="${b}" transform="translate(0, 20)" fill="#33261D" stroke="#33261D" stroke-width="2" stroke-linejoin="round" />`;
      html += `<path d="${b}" transform="translate(0, 9)" fill="#E8F1F2" stroke="#E8F1F2" stroke-width="2" stroke-linejoin="round" />`;
    });
    html += `</g>`;

    cfg.districts.forEach((d, idx) => {
      const distInfo = cData.notes ? cData.notes[d.name] : null;
      const hasNote = Boolean(distInfo);
      const fillCol = hasNote
        ? MAP_ACCENT_PALETTE[noteIdx++ % MAP_ACCENT_PALETTE.length]
        : MAP_CURATED_PALETTE[idx % MAP_CURATED_PALETTE.length];

      html += `<g class="district" data-dname="${d.name}" data-cx="${d.cx}" data-cy="${d.cy}">`;
      if (d.d) {
        html += `<path class="d-shape" d="${d.d}" fill="${fillCol}" stroke="#E8F1F2" stroke-width="${hasNote ? 2.2 : 1.6}" stroke-linejoin="round"/>`;
      } else {
        const polyList = [d.pts, ...(d.extraPts || [])].filter(Boolean);
        polyList.forEach(pStr => {
          html += `<polygon class="d-shape" points="${pStr}" fill="${fillCol}" stroke="#E8F1F2" stroke-width="${hasNote ? 2.2 : 1.6}" stroke-linejoin="round"/>`;
        });
      }

      if (d.lx !== undefined && d.ly !== undefined) {
        const anchor = d.lx < d.cx ? "end" : "start";
        const tx = d.lx < d.cx ? d.lx - 4 : d.lx + 4;
        leaderHtml += `
          <g class="dist-lbl" data-dname="${d.name}" style="cursor:pointer;">
            <polyline points="${d.cx},${d.cy} ${d.lx},${d.ly}" fill="none" stroke="#13293D" stroke-width="1.3" opacity="0.85"/>
            <circle cx="${d.cx}" cy="${d.cy}" r="2" fill="#13293D"/>
            <rect x="${d.lx < d.cx ? tx - d.name.length * 10.5 - 4 : tx - 2}" y="${d.ly - 9}" width="${d.name.length * 10.5 + 6}" height="15" rx="4" fill="rgba(232,241,242,0.9)" stroke="#7B9E89" stroke-width="0.9"/>
            <text x="${tx}" y="${d.ly + 2}" font-size="9.5" font-weight="800" fill="#13293D" text-anchor="${anchor}">${d.name}</text>
          </g>
        `;
      } else {
        const fSize = d.fs || (cfg.districts.length > 24 ? 9 : cfg.districts.length > 16 ? 10 : 11);
        html += `<text class="dist-lbl" x="${d.cx}" y="${d.cy + 4}" font-size="${fSize}" font-weight="800" fill="#13293D" text-anchor="middle" pointer-events="none">${d.name}</text>`;
      }
      html += `</g>`;

      if (distInfo && distInfo.portal && distInfo.portal.url) {
        portalPinsHtml += createMapPortalPinHtml(d, distInfo.portal);
      }
    });
  }

  html += `<g pointer-events="none">${cfg.props || ""}</g>${leaderHtml}${portalPinsHtml}`;
  countyDetailMap.innerHTML = html;

  countyDetailMap.querySelectorAll(".district, .dist-lbl[data-dname]").forEach(el => {
    el.addEventListener("click", e => {
      e.stopPropagation();
      handleDistrictClick(el.dataset.dname);
    });
  });

  countyDetailMap.querySelectorAll(".map-portal-btn").forEach(el => {
    el.addEventListener("mousedown", e => e.stopPropagation());
    el.addEventListener("touchstart", e => e.stopPropagation(), { passive: true });
    el.addEventListener("click", e => {
      e.stopPropagation();
      const targetUrl = el.dataset.portalUrl;
      if (targetUrl) {
        window.location.href = targetUrl;
      }
    });
  });
}

// 【點擊全島縣市】第一次點擊聚焦放大並顯示縣市摘要與進入大圖按鈕，第二次點擊直接進入縣市大圖（若有獨立頁則跳轉）
function handleCountyClick(key) {
  if (isBlogMode) closeBlogMode();
  if (viewMode === "taiwan" && activeCountyKey === key) {
    enterCountyDetail(key);
    return;
  }
  activeCountyKey = key;
  document.querySelectorAll(".county").forEach(c => c.classList.toggle("active", c.dataset.key === key));
  const el = document.querySelector(`.county[data-key="${key}"]`);
  if (el) {
    if (isMobileView()) {
      scale = 1.15;
      panX = (490 - Number(el.dataset.cx)) * scale;
      panY = (345 - Number(el.dataset.cy)) * scale - 95;
    } else {
      scale = 1.45;
      panX = (490 - Number(el.dataset.cx)) * scale - 100;
      panY = (345 - Number(el.dataset.cy)) * scale;
    }
    applyView();
  }
  jumpSelect.value = key;

  const cData = TAIWAN_DB[key];
  const noteCount = Object.keys(cData.notes).length;
  const hasStandalone = Boolean(STANDALONE_COUNTY_PAGES[key]);
  const hasBaseImg = Boolean(COUNTY_BASE_IMAGES[key]);
  activeDistrictInfo = null;
  updateDrawerPortal(null);

  document.getElementById("mainTitle").textContent = `台灣群島 · ${cData.name}`;
  document.getElementById("dChip").textContent = `${cData.districts.length} 個分區${noteCount > 0 ? ` · ${noteCount} 筆已建檔` : ""}`;
  document.getElementById("dTitle").textContent = (hasStandalone || hasBaseImg)
    ? `${cData.name}（第 2 次點擊展開手繪古地圖）`
    : `${cData.name}（第 2 次點擊展開獨立微縮大圖）`;
  document.getElementById("dSum").textContent = cData.summary;
  document.getElementById("dNote").textContent = `包含區域：${cData.districts.join("、")}`;
  dMediaBox.innerHTML = "";

  drillBtn.classList.add("show");
  drillBtn.textContent = (hasStandalone || hasBaseImg)
    ? `🗺️ 進入【${cData.name}】古地圖大圖 →`
    : `🔍 進入【${cData.name}】大圖（檢視各行政區）→`;
  drillBtn.onclick = () => enterCountyDetail(key);
  drawer.classList.remove("expanded");
  drawer.classList.add("open");
  syncMobileMode();
}

// 【進入縣市分區大圖】若設於 STANDALONE_COUNTY_PAGES 則跳轉；否則直接於主頁展開（支援插畫底圖與色塊模式）
function enterCountyDetail(key, opts = {}) {
  if (STANDALONE_COUNTY_PAGES[key]) {
    window.location.href = STANDALONE_COUNTY_PAGES[key];
    return;
  }

  if (isBlogMode) closeBlogMode();
  viewMode = "county";
  activeCountyKey = key;
  userAdjustedZoom = false;
  buildCountyDiorama(key);

  taiwanMap.classList.add("hidden-layer");
  countyDetailMap.classList.remove("hidden-layer");
  backTaiwanBtn.classList.add("show");
  miniTaiwanBtn.classList.add("show");
  drillBtn.classList.remove("show");
  if (!opts.keepDrawer) {
    closeDrawerOnly();
  }
  syncMobileMode();

  scale = 1; panX = 0; panY = 0;
  applyView();

  const cData = TAIWAN_DB[key];
  const hasBaseImg = Boolean(COUNTY_BASE_IMAGES[key]);
  document.getElementById("brandSub").textContent = hasBaseImg
    ? `${cData.name} · 手繪古地圖與行政區互動`
    : `${cData.name} · 行政區真實輪廓微縮圖`;
  document.getElementById("mainTitle").textContent = hasBaseImg
    ? `${cData.name}（手繪古地圖大圖）`
    : `${cData.name}（獨立分區大圖）`;
  document.getElementById("subHint").textContent = "點「歸位」回到預設位置與大小";
  populateSelect();
}

// 【點擊單一行政區】開啟該區介紹面板與踏查內容；若使用者已手動縮放則保留其縮放倍率不被蓋回預設值
function handleDistrictClick(dName) {
  if (isBlogMode) closeBlogMode();
  const wasDrawerOpen = drawer.classList.contains("open");
  countyDetailMap.querySelectorAll(".district, .dist-lbl").forEach(d => d.classList.toggle("active", d.dataset.dname === dName));
  const el = countyDetailMap.querySelector(`.district[data-dname="${dName}"]`);

  if (el && !wasDrawerOpen) {
    if (isMobileView()) {
      if (!userAdjustedZoom) scale = 0.78;
      panX = 0;
      panY = -135;
    } else {
      if (!userAdjustedZoom) scale = 0.85;
      const leftZoneOffset = Math.max(240, window.innerWidth * 0.33);
      panX = -leftZoneOffset + (490 - 465) * scale;
      panY = (345 - Number(el.dataset.cy)) * 0.25;
    }
    applyView();
  }
  jumpSelect.value = dName;

  const cData = TAIWAN_DB[activeCountyKey];
  const info = cData.notes[dName];
  activeDistrictInfo = info || null;
  document.getElementById("mainTitle").textContent = `${cData.name} · ${dName}`;
  updateDrawerPortal(info);

  if (info) {
    document.getElementById("dChip").textContent = info.chip;
    document.getElementById("dTitle").textContent = info.title;
    document.getElementById("dSum").textContent = info.sum;
    document.getElementById("dNote").textContent = info.note;
    renderDistrictMedia(info);
  } else {
    document.getElementById("dChip").textContent = `📍 ${cData.name} · ${dName}`;
    document.getElementById("dTitle").textContent = `${dName}（尚未新增踏查紀錄）`;
    document.getElementById("dSum").textContent = `此行政區已納入${cData.name}地圖，未來可在 TAIWAN_DB["${activeCountyKey}"].notes["${dName}"] 填入資料。`;
    document.getElementById("dNote").textContent = "需回到預設視角請按上方「歸位」。";
    dMediaBox.innerHTML = "";
  }
  drillBtn.classList.remove("show");
  drawer.classList.add("open", "expanded");
  syncMobileMode();
}

// 【返回台灣全島總覽】從縣市分區大圖退回 22 縣市全島地圖並重置視角與縮放鎖定
function backToTaiwan() {
  if (isBlogMode) closeBlogMode();
  viewMode = "taiwan";
  activeCountyKey = null;
  userAdjustedZoom = false;
  countyDetailMap.classList.add("hidden-layer");
  countyDetailMap.classList.remove("has-base-img");
  taiwanMap.classList.remove("hidden-layer");
  backTaiwanBtn.classList.remove("show");
  miniTaiwanBtn.classList.remove("show");
  closeDrawerOnly();
  syncMobileMode();
  document.querySelectorAll(".county").forEach(el => el.classList.remove("active"));

  const def = getDefaultOverviewView();
  scale = def.scale; panX = def.panX; panY = def.panY;
  applyView();

  document.getElementById("brandSub").textContent = "TAIWAN DIORAMA · 手繪古地圖與羊皮紙博物誌";
  document.getElementById("mainTitle").textContent = "台灣全島群像（22 縣市）";
  document.getElementById("subHint").textContent = "單指拖曳、兩指縮放；手機點第一下發光浮起、點第二下開啟介紹頁";
  populateSelect();
}

// 【網址參數自動聚焦】支援從獨立景點頁面返回特定區域（例如 ?focus=datong）
function applyInitialUrlFocus() {
  const params = new URLSearchParams(window.location.search);
  const focus = params.get("focus");
  const countyParam = params.get("county");
  const districtParam = params.get("district");

  if (focus === "datong" && TAIWAN_DB.yilan) {
    enterCountyDetail("yilan", { keepDrawer: true });
    handleDistrictClick("大同鄉");
    return;
  }
  if (countyParam && TAIWAN_DB[countyParam]) {
    if (STANDALONE_COUNTY_PAGES[countyParam]) {
      window.location.href = STANDALONE_COUNTY_PAGES[countyParam];
      return;
    }
    enterCountyDetail(countyParam, { keepDrawer: Boolean(districtParam) });
    if (districtParam) {
      handleDistrictClick(districtParam);
    }
  }
}

// 【全島縣市與標籤點擊綁定】點擊全島地圖上的縣市區塊或名稱標籤時觸發縣市互動
document.querySelectorAll(".county, .pill").forEach(el => {
  el.addEventListener("click", e => { e.stopPropagation(); handleCountyClick(el.dataset.key); });
});

// 【快捷控制按鈕綁定】綁定返回全島、歸位、關閉介紹面板與關閉燈箱按鈕
backTaiwanBtn.onclick = backToTaiwan;
miniTaiwanBtn.onclick = backToTaiwan;
recenterBtn.onclick = e => { e.stopPropagation(); recenterCurrentMap(); };
document.getElementById("dClose").onclick = e => { e.stopPropagation(); closeDrawerOnly(); };
document.getElementById("lightboxClose").onclick = e => { e.stopPropagation(); closeLightbox(); };
if (dPortalBtn) {
  dPortalBtn.addEventListener("click", e => e.stopPropagation());
}
photoLightbox.addEventListener("click", e => {
  if (e.target === photoLightbox) closeLightbox();
});

// 【點擊空白處收合介紹面板】當介紹面板開啟且點擊非互動控制項區域時自動收合
document.addEventListener("click", e => {
  if (!drawer.classList.contains("open")) return;
  if (e.target.closest("#drawer, #photoLightbox, .cat-bar, #toyToolBtn, #blogIndexBtn, .blog-board, .district, .dist-lbl, .county, .pill, .map-portal-btn, #dPortalBtn, #jumpSelect, .drill-cta")) return;
  closeDrawerOnly();
});

// 【視窗大小變動監聽】畫面尺寸改變時重新同步手機／桌機版面排列
window.addEventListener("resize", syncMobileMode);

// 【下拉選單跳轉事件】依選擇的「全部／縣市／行政區」進行歸位或切換焦點
jumpSelect.onchange = e => {
  const val = e.target.value;
  if (val === "all") recenterCurrentMap();
  else if (viewMode === "taiwan") handleCountyClick(val);
  else handleDistrictClick(val);
};

// 【放大與縮小按鈕事件】手動調整縮放倍率（上限 200%、下限 55%）並標記為使用者自訂倍率
document.getElementById("zIn").onclick = () => {
  userAdjustedZoom = true;
  scale = Math.min(2, Number((scale + 0.15).toFixed(2)));
  applyView();
};
document.getElementById("zOut").onclick = () => {
  userAdjustedZoom = true;
  scale = Math.max(0.55, Number((scale - 0.15).toFixed(2)));
  applyView();
};

// 【晝夜時段切換按鈕】切換晨光、白天、黃昏、夜晚色調並保留文章總覽狀態
document.querySelectorAll("[data-time]").forEach(btn => btn.onclick = () => {
  document.querySelectorAll("[data-time]").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  const modeClasses = [];
  if (document.body.classList.contains("blog-mode")) modeClasses.push("blog-mode");
  document.body.className = [`time-${btn.dataset.time}`, ...modeClasses].join(" ");
  syncMobileMode();
});

// 【地名標籤顯示開關】切換顯示或隱藏全島與分區地圖上的地名標籤
document.getElementById("lblToggle").onclick = function() {
  this.classList.toggle("active");
  taiwanMap.classList.toggle("hide-pills");
  countyDetailMap.classList.toggle("hide-pills");
};

// 【滑鼠拖曳與滾輪縮放】支援拖曳平移地圖與滾輪縮放，滾輪縮放時同樣標記為使用者自訂倍率
viewport.addEventListener("mousedown", e => {
  if (e.target.closest(".county, .pill, .district, .dist-lbl, .map-portal-btn")) return;
  drag = true; world.classList.add("no-anim"); sx = e.clientX - panX; sy = e.clientY - panY; viewport.classList.add("dragging");
});
window.addEventListener("mousemove", e => { if (!drag) return; panX = e.clientX - sx; panY = e.clientY - sy; applyView(); });
window.addEventListener("mouseup", () => { drag = false; world.classList.remove("no-anim"); viewport.classList.remove("dragging"); });
viewport.addEventListener("wheel", e => {
  e.preventDefault();
  userAdjustedZoom = true;
  scale = Math.min(2, Math.max(0.55, Number((scale + (e.deltaY < 0 ? 0.12 : -0.12)).toFixed(2))));
  applyView();
}, { passive: false });

// 【觸控拖曳平移】單指滑動地圖時更新平移座標，不干擾點擊行政區、縣市或獨立景點圖標
viewport.addEventListener("touchstart", e => {
  if (e.target.closest(".county, .pill, .district, .dist-lbl, .map-portal-btn")) return;
  if (e.touches.length !== 1) return;
  drag = true;
  world.classList.add("no-anim");
  sx = e.touches[0].clientX - panX;
  sy = e.touches[0].clientY - panY;
}, { passive: true });

window.addEventListener("touchmove", e => {
  if (!drag || e.touches.length !== 1) return;
  panX = e.touches[0].clientX - sx;
  panY = e.touches[0].clientY - sy;
  applyView();
}, { passive: true });

window.addEventListener("touchend", () => {
  if (!drag) return;
  drag = false;
  world.classList.remove("no-anim");
});

// 【手機直向鎖定與橫向提示遮罩】嘗試呼叫螢幕方向鎖定為直向，並在手機橫放時顯示轉回直向的提示層
function setupPortraitLock() {
  if (screen.orientation && screen.orientation.lock) {
    screen.orientation.lock("portrait").catch(() => {});
  }
  const styleEl = document.createElement("style");
  styleEl.textContent = `
    #portraitGuard {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 99999;
      background: rgba(19, 41, 61, 0.96);
      color: #E8F1F2;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 24px;
      gap: 12px;
      font-weight: 700;
    }
    @media screen and (max-width: 920px) and (orientation: landscape) {
      #portraitGuard { display: flex; }
    }
  `;
  document.head.appendChild(styleEl);

  const guard = document.createElement("div");
  guard.id = "portraitGuard";
  guard.innerHTML = `<div style="font-size:36px;">📱</div><div style="font-size:17px;">請將手機轉回直向瀏覽</div><div style="font-size:13px;opacity:0.8;">本互動地圖針對直向螢幕最佳化</div>`;
  document.body.appendChild(guard);
}

// 【頁面初始化】載入跳轉選單、設定初始視角、套用版面狀態、啟動直向防呆並檢查網址焦點參數
populateSelect();
const initView = getDefaultOverviewView();
scale = initView.scale; panX = initView.panX; panY = initView.panY;
applyView();
syncMobileMode();
setupPortraitLock();
applyInitialUrlFocus();
