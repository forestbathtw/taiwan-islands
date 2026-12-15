// 台灣微縮群島：互動與畫面邏輯。
// 此檔只負責如何呈現資料；縣市與地圖資料請編輯 data.js。
let viewMode = "taiwan";
    let isBlogMode = false;
    let activeCountyKey = null;
    let activeDistrictInfo = null;
    let activeCategory = "all";
    let scale = 1, panX = 0, panY = 0, drag = false, sx = 0, sy = 0;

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

    function isToyCategory(photoCat) {
      if (!photoCat) return false;
      const raw = String(photoCat).trim().toLowerCase();
      return CAT_ALIAS.toy.some(a => raw === String(a).toLowerCase());
    }

    function matchCategory(photoCat, selectedCat) {
      if (selectedCat === "all") {
        return !isToyCategory(photoCat);
      }
      if (!photoCat) return false;
      const raw = String(photoCat).trim().toLowerCase();
      const aliases = CAT_ALIAS[selectedCat] || [selectedCat];
      return aliases.some(a => raw === String(a).toLowerCase());
    }

    function openLightbox(src, caption) {
      lightboxImg.src = src;
      lightboxCaption.textContent = caption || "";
      photoLightbox.classList.add("open");
    }

    function closeLightbox() {
      photoLightbox.classList.remove("open");
      lightboxImg.src = "";
    }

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
          imgEl.loading = "lazy";
          imgEl.decoding = "async";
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
          enterCountyDetail(it.countyKey);
          handleDistrictClick(it.districtName);
        });

        blogListScroll.appendChild(row);
      });
    }

    function isMobileView() {
      return window.innerWidth <= 768;
    }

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

    function openBlogMode() {
      isBlogMode = true;
      document.body.classList.add("blog-mode");
      blogIndexBtn.classList.add("active");
      closeDrawerOnly();
      syncToyButtonPosition();
      buildBlogOverviewList();
    }

    function closeBlogMode() {
      isBlogMode = false;
      document.body.classList.remove("blog-mode");
      blogIndexBtn.classList.remove("active");
      syncToyButtonPosition();
    }

    blogIndexBtn.addEventListener("click", e => {
      e.stopPropagation();
      if (isBlogMode) closeBlogMode();
      else openBlogMode();
    });

    blogReturnTwBtn.addEventListener("click", e => {
      e.stopPropagation();
      closeBlogMode();
    });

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

    function getDefaultOverviewView() {
      if (isMobileView() && viewMode === "taiwan") {
        return { scale: 0.7, panX: 48, panY: 16 };
      }
      return { scale: 1, panX: 0, panY: 0 };
    }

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
    }

    function closeDrawerOnly() {
      drawer.classList.remove("open", "expanded");
      activeDistrictInfo = null;
      syncMobileMode();
      countyDetailMap.querySelectorAll(".district").forEach(d => d.classList.remove("active"));
      if (viewMode === "county" && activeCountyKey) {
        const cData = TAIWAN_DB[activeCountyKey];
        document.getElementById("mainTitle").textContent = `${cData.name}（獨立分區大圖）`;
        jumpSelect.value = "all";
      }
    }

    function recenterCurrentMap() {
      if (isBlogMode) closeBlogMode();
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

    function applyView() {
      world.style.transform = `translate(calc(-50% + ${panX}px), calc(-50% + ${panY}px)) scale(${scale})`;
      document.getElementById("zTxt").textContent = `${Math.round(scale * 100)}%`;
    }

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

    function enterCountyDetail(key) {
      if (isBlogMode) closeBlogMode();
      viewMode = "county";
      activeCountyKey = key;
      buildCountyDiorama(key);

      taiwanMap.classList.add("hidden-layer");
      countyDetailMap.classList.remove("hidden-layer");
      backTaiwanBtn.classList.add("show");
      miniTaiwanBtn.classList.add("show");
      drillBtn.classList.remove("show");
      closeDrawerOnly();
      syncMobileMode();

      scale = 1; panX = 0; panY = 0;
      applyView();

      const cData = TAIWAN_DB[key];
      document.getElementById("brandSub").textContent = `${cData.name} · 行政區真實輪廓微縮圖`;
      document.getElementById("mainTitle").textContent = `${cData.name}（獨立分區大圖）`;
      document.getElementById("subHint").textContent = "介紹頁開啟時切換區域保留滑動位置；點「歸位」回到預設位置與大小";
      populateSelect();
    }

    function handleDistrictClick(dName) {
      if (isBlogMode) closeBlogMode();
      const wasDrawerOpen = drawer.classList.contains("open");
      countyDetailMap.querySelectorAll(".district").forEach(d => d.classList.toggle("active", d.dataset.dname === dName));
      const el = countyDetailMap.querySelector(`.district[data-dname="${dName}"]`);

      if (el && !wasDrawerOpen) {
        if (isMobileView()) {
          scale = 0.78;
          panX = 0;
          panY = -135;
        } else {
          scale = 0.85;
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
        document.getElementById("dNote").textContent = "切換其他區域會停留在目前滑動位置；需回到預設視角請按上方「歸位」。";
        dMediaBox.innerHTML = "";
      }
      drillBtn.classList.remove("show");
      drawer.classList.add("open", "expanded");
      syncMobileMode();
    }

    function backToTaiwan() {
      if (isBlogMode) closeBlogMode();
      viewMode = "taiwan";
      activeCountyKey = null;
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
      document.getElementById("subHint").textContent = "介紹頁開啟時切換區域保留滑動位置；點「歸位」回到預設位置與大小";
      populateSelect();
    }

    document.querySelectorAll(".county, .pill").forEach(el => {
      el.addEventListener("click", e => { e.stopPropagation(); handleCountyClick(el.dataset.key); });
    });

    backTaiwanBtn.onclick = backToTaiwan;
    miniTaiwanBtn.onclick = backToTaiwan;
    recenterBtn.onclick = e => { e.stopPropagation(); recenterCurrentMap(); };
    document.getElementById("dClose").onclick = e => { e.stopPropagation(); closeDrawerOnly(); };
    document.getElementById("lightboxClose").onclick = e => { e.stopPropagation(); closeLightbox(); };
    photoLightbox.addEventListener("click", e => {
      if (e.target === photoLightbox) closeLightbox();
    });

    document.addEventListener("click", e => {
      if (!drawer.classList.contains("open")) return;
      if (e.target.closest("#drawer, #photoLightbox, .cat-bar, #toyToolBtn, #blogIndexBtn, .blog-board, .district, .county, .pill, #jumpSelect, .drill-cta")) return;
      closeDrawerOnly();
    });

    window.addEventListener("resize", syncMobileMode);

    jumpSelect.onchange = e => {
      const val = e.target.value;
      if (val === "all") recenterCurrentMap();
      else if (viewMode === "taiwan") handleCountyClick(val);
      else handleDistrictClick(val);
    };

    document.getElementById("zIn").onclick = () => { scale = Math.min(2, Number((scale + 0.15).toFixed(2))); applyView(); };
    document.getElementById("zOut").onclick = () => { scale = Math.max(0.55, Number((scale - 0.15).toFixed(2))); applyView(); };

    document.querySelectorAll("[data-time]").forEach(btn => btn.onclick = () => {
      document.querySelectorAll("[data-time]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const modeClasses = [];
      if (document.body.classList.contains("blog-mode")) modeClasses.push("blog-mode");
      document.body.className = [`time-${btn.dataset.time}`, ...modeClasses].join(" ");
      syncMobileMode();
    });

    document.getElementById("lblToggle").onclick = function() {
      this.classList.toggle("active");
      taiwanMap.classList.toggle("hide-pills");
      countyDetailMap.classList.toggle("hide-pills");
    };

    viewport.addEventListener("mousedown", e => {
      if (e.target.closest(".county, .pill, .district")) return;
      drag = true; world.classList.add("no-anim"); sx = e.clientX - panX; sy = e.clientY - panY; viewport.classList.add("dragging");
    });
    window.addEventListener("mousemove", e => { if (!drag) return; panX = e.clientX - sx; panY = e.clientY - sy; applyView(); });
    window.addEventListener("mouseup", () => { drag = false; world.classList.remove("no-anim"); viewport.classList.remove("dragging"); });
    viewport.addEventListener("wheel", e => { e.preventDefault(); scale = Math.min(2, Math.max(0.55, Number((scale + (e.deltaY < 0 ? 0.12 : -0.12)).toFixed(2)))); applyView(); }, { passive: false });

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

    populateSelect();
    const initView = getDefaultOverviewView();
    scale = initView.scale; panX = initView.panX; panY = initView.panY;
    applyView();
    syncMobileMode();
