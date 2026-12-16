// 【狀態與視角變數】記錄目前在全島或縣市分區、文章模式、選取的縣市/行政區/分類、縮放與平移位置，以及是否手動鎖定縮放倍率
let viewMode = "taiwan";
let isBlogMode = false;
let activeCountyKey = null;
let activeDistrictInfo = null;
let activeBlogArticle = null; // 記錄從「踏查文章總覽」點進來的單篇文章資料
let activeCategory = "all";
let scale = 1, panX = 0, panY = 0, drag = false, sx = 0, sy = 0;
let userAdjustedZoom = false;

// 【DOM 節點參考】取得地圖畫布、側邊介紹面板、下拉選單、工具列、燈箱與文章總覽等畫面元素
const world = document.getElementById("world");
const viewport = document.getElementById("viewport");
const taiwanMap = document.getElementById("taiwanMap");
const countyDetailMap = document.getElementById("countyDetailMap");
const drawer = document.getElementById("drawer");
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

// 【玩具分類判斷】判斷某筆照片或紀錄是否屬於玩具／公仔類別，方便在「All」總覽中排除或單獨篩選
function isToyCategory(photoCat) {
  if (!photoCat) return false;
  const raw = String(photoCat).trim().toLowerCase();
  return CAT_ALIAS.toy.some(a => raw === String(a).toLowerCase());
}

// 【生態分類比對】依照目前選擇的分類按鈕（植物、礦石、動物、魚類、步道、All）過濾對應紀錄
function matchCategory(photoCat, selectedCat) {
  if (selectedCat === "all") {
    return !isToyCategory(photoCat);
  }
  if (!photoCat) return false;
  const raw = String(photoCat).trim().toLowerCase();
  const aliases = CAT_ALIAS[selectedCat] || [selectedCat];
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

// 【渲染行政區媒體卡片】在右側／下方介紹面板中，依目前分類顯示該行政區的踏查照片卡片與外部連結（並將指定文章置頂高亮）
function renderDistrictMedia(info, preferredArticle = null) {
  dMediaBox.innerHTML = "";
  if (!info) return;

  // 若是從文章總覽點進來的單篇文章，先在媒體區最上方渲染該篇完整文章焦點卡，確保原本的文章不會被蓋掉
  if (preferredArticle) {
    const focusCard = document.createElement("div");
    focusCard.className = "photo-card focused-article-card";
    focusCard.style.border = "2px solid #2F5D50";
    focusCard.style.background = "rgba(47, 93, 80, 0.06)";

    if (preferredArticle.thumb) {
      const fImg = document.createElement("img");
      fImg.src = preferredArticle.thumb;
      fImg.alt = preferredArticle.title || "";
      fImg.addEventListener("click", e => {
        e.stopPropagation();
        openLightbox(preferredArticle.thumb, preferredArticle.title);
      });
      focusCard.appendChild(fImg);
    }

    const fMeta = document.createElement("div");
    fMeta.className = "photo-cap";
    fMeta.innerHTML = `<strong>📌 選取文章：${preferredArticle.title || ""}</strong><div style="font-size:0.78rem;opacity:0.8;margin-top:2px;">${preferredArticle.date || ""}</div>`;
    focusCard.appendChild(fMeta);

    const fUrl = preferredArticle.igUrl || preferredArticle.url || info.igUrl;
    if (fUrl) {
      const fLink = document.createElement("a");
      fLink.className = "card-ig-link";
      fLink.href = fUrl;
      fLink.target = "_blank";
      fLink.rel = "noopener noreferrer";
      fLink.textContent = preferredArticle.linkLabel || "前往連結 →";
      fLink.addEventListener("click", e => e.stopPropagation());
      focusCard.appendChild(fLink);
    }

    dMediaBox.appendChild(focusCard);
  }

  if (Array.isArray(info.photos) && info.photos.length > 0) {
    const filtered = info.photos.filter(p => matchCategory(p.category, activeCategory));
    if (filtered.length === 0 && !preferredArticle) {
      const tip = document.createElement("div");
      tip.className = "empty-cat-tip";
      tip.textContent = "此分類目前尚無對應貼文，可切換其他分類或「🧭 All」。";
      dMediaBox.appendChild(tip);
      return;
    }

    if (filtered.length > 0) {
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
    }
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
            category: p.category || "all",
            igUrl: p.igUrl || p.url || info.igUrl || "",
            linkLabel: p.linkLabel || ""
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
      activeBlogArticle = it;
      closeBlogMode();
      enterCountyDetail(it.countyKey, { keepDrawer: true });
      handleDistrictClick(it.districtName, it);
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
      renderDistrictMedia(activeDistrictInfo, activeBlogArticle);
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
  activeBlogArticle = null;
  syncMobileMode();
  countyDetailMap.querySelectorAll(".district").forEach(d => d.classList.remove("active"));
  if (viewMode === "county" && activeCountyKey) {
    const cData = TAIWAN_DB[activeCountyKey];
    document.getElementById("mainTitle").textContent = `${cData.name}（獨立分區大圖）`;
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
    document.getElementById("mainTitle").textContent = `${cData.name}（獨立分區大圖）`;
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
      const prefix = COUNTY_META[k] ? `${COUNTY_META[k]} ` : "";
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

// 【建立縣市微縮立體地圖】依 CUSTOM_COUNTY_MAPS 繪製底座、各行政區多邊形、區名或引線標籤並綁定點擊事件
function buildCountyDiorama(countyKey) {
  const cData = TAIWAN_DB[countyKey];
  const cfg = CUSTOM_COUNTY_MAPS[countyKey];
  const baseList = Array.isArray(cfg.bases) ? cfg.bases : [cfg.base];

  let html = `
    <ellipse cx="475" cy="365" rx="305" ry="235" fill="url(#shoalRing)" />
    <ellipse cx="475" cy="365" rx="272" ry="206" fill="none" stroke="rgba(232,241,242,0.55)" stroke-width="2" stroke-dasharray="14 10" />
    <g filter="drop-shadow(0 22px 26px rgba(14,20,40,0.44))">
  `;
  baseList.forEach(b => {
    html += `<path d="${b}" transform="translate(0, 20)" fill="#33261D" stroke="#33261D" stroke-width="2" stroke-linejoin="round" />`;
    html += `<path d="${b}" transform="translate(0, 9)" fill="#E8F1F2" stroke="#E8F1F2" stroke-width="2" stroke-linejoin="round" />`;
  });
  html += `</g>`;

  let noteIdx = 0;
  let leaderHtml = "";
  cfg.districts.forEach((d, idx) => {
    const hasNote = Boolean(cData.notes[d.name]);
    const fillCol = hasNote
      ? ACCENT_PALETTE[noteIdx++ % ACCENT_PALETTE.length]
      : CURATED_PALETTE[idx % CURATED_PALETTE.length];
    const polyList = [d.pts, ...(d.extraPts || [])];

    html += `<g class="district" data-dname="${d.name}" data-cx="${d.cx}" data-cy="${d.cy}">`;
    polyList.forEach(pStr => {
      html += `<polygon class="d-shape" points="${pStr}" fill="${fillCol}" stroke="#E8F1F2" stroke-width="${hasNote ? 2.2 : 1.6}" stroke-linejoin="round"/>`;
    });

    if (d.lx !== undefined && d.ly !== undefined) {
      const anchor = d.lx < d.cx ? "end" : "start";
      const tx = d.lx < d.cx ? d.lx - 4 : d.lx + 4;
      leaderHtml += `
        <g class="dist-lbl" pointer-events="none">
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
  });

  html += `<g pointer-events="none">${cfg.props || ""}</g>${leaderHtml}`;
  countyDetailMap.innerHTML = html;

  countyDetailMap.querySelectorAll(".district").forEach(el => {
    el.addEventListener("click", e => {
      e.stopPropagation();
      handleDistrictClick(el.dataset.dname);
    });
  });
}

// 【點擊全島縣市】第一次點擊聚焦放大並顯示縣市摘要與進入大圖按鈕，第二次點擊直接進入縣市分區大圖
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
  activeDistrictInfo = null;
  document.getElementById("mainTitle").textContent = `台灣群島 · ${cData.name}`;
  document.getElementById("dChip").textContent = `${cData.districts.length} 個分區${noteCount > 0 ? ` · ${noteCount} 筆已建檔` : ""}`;
  document.getElementById("dTitle").textContent = `${cData.name}（第 2 次點擊展開獨立微縮大圖）`;
  document.getElementById("dSum").textContent = cData.summary;
  document.getElementById("dNote").textContent = `包含區域：${cData.districts.join("、")}`;
  dMediaBox.innerHTML = "";

  drillBtn.classList.add("show");
  drillBtn.textContent = `🔍 進入【${cData.name}】大圖（檢視各行政區）→`;
  drillBtn.onclick = () => enterCountyDetail(key);
  drawer.classList.remove("expanded");
  drawer.classList.add("open");
  syncMobileMode();
}

// 【進入縣市分區大圖】切換至單一縣市的行政區立體地圖並重置該縣市預設視角
function enterCountyDetail(key, opts = {}) {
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
  document.getElementById("brandSub").textContent = `${cData.name} · 行政區真實輪廓微縮圖`;
  document.getElementById("mainTitle").textContent = `${cData.name}（獨立分區大圖）`;
  document.getElementById("subHint").textContent = "點「歸位」回到預設位置與大小";
  populateSelect();
}

// 【點擊單一行政區】開啟該區介紹面板與踏查內容；若從文章總覽跳轉則保留該篇文章標題與內容不被蓋掉
function handleDistrictClick(dName, articleObj = null) {
  if (isBlogMode) closeBlogMode();
  const targetArticle = articleObj || activeBlogArticle;
  const wasDrawerOpen = drawer.classList.contains("open");
  countyDetailMap.querySelectorAll(".district").forEach(d => d.classList.toggle("active", d.dataset.dname === dName));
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

  if (targetArticle) {
    document.getElementById("dChip").textContent = info?.chip || `📍 ${cData.name} · ${dName}`;
    document.getElementById("dTitle").textContent = targetArticle.title || info?.title || dName;
    document.getElementById("dSum").textContent = info?.sum || `踏查紀錄日期：${targetArticle.date || ""}`;
    document.getElementById("dNote").textContent = info?.note || "";
    renderDistrictMedia(info || { photos: [{ src: targetArticle.thumb, caption: targetArticle.title, date: targetArticle.date, category: targetArticle.category, igUrl: targetArticle.igUrl }] }, targetArticle);
  } else if (info) {
    document.getElementById("dChip").textContent = info.chip;
    document.getElementById("dTitle").textContent = info.title;
    document.getElementById("dSum").textContent = info.sum;
    document.getElementById("dNote").textContent = info.note;
    renderDistrictMedia(info, null);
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
  taiwanMap.classList.remove("hidden-layer");
  backTaiwanBtn.classList.remove("show");
  miniTaiwanBtn.classList.remove("show");
  closeDrawerOnly();
  syncMobileMode();
  document.querySelectorAll(".county").forEach(el => el.classList.remove("active"));

  const def = getDefaultOverviewView();
  scale = def.scale; panX = def.panX; panY = def.panY;
  applyView();

  document.getElementById("brandSub").textContent = "TAIWAN DIORAMA · 莫蘭迪霧松綠與暖沙調和色譜";
  document.getElementById("mainTitle").textContent = "台灣全島群像（22 縣市）";
  document.getElementById("subHint").textContent = "點「歸位」回到預設位置與大小";
  populateSelect();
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
photoLightbox.addEventListener("click", e => {
  if (e.target === photoLightbox) closeLightbox();
});

// 【點擊空白處收合介紹面板】當介紹面板開啟且點擊非互動控制項區域時自動收合
document.addEventListener("click", e => {
  if (!drawer.classList.contains("open")) return;
  if (e.target.closest("#drawer, #photoLightbox, .cat-bar, #toyToolBtn, #blogIndexBtn, .blog-board, .district, .county, .pill, #jumpSelect, .drill-cta")) return;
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
  if (e.target.closest(".county, .pill, .district")) return;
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

// 【觸控拖曳平移】單指滑動地圖時更新平移座標，不干擾點擊行政區或縣市
viewport.addEventListener("touchstart", e => {
  if (e.target.closest(".county, .pill, .district")) return;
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

// 【頁面初始化】載入跳轉選單、設定初始視角、套用版面狀態並啟動直向防呆
populateSelect();
const initView = getDefaultOverviewView();
scale = initView.scale; panX = initView.panX; panY = initView.panY;
applyView();
syncMobileMode();
setupPortraitLock();
