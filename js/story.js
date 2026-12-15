// js/story.js
(function () {
  if (typeof SUPABASE_CONFIG === "undefined" || typeof supabase === "undefined") {
    console.error("缺少 SUPABASE_CONFIG 或 Supabase 客戶端 SDK");
    return;
  }

  const db = supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);

  const elLoading = document.getElementById("story-loading");
  const elError = document.getElementById("story-error");
  const elContentWrap = document.getElementById("story-content-wrap");
  const elRegionTag = document.getElementById("story-region-tag");
  const elTypeTag = document.getElementById("story-type-tag");
  const elTitle = document.getElementById("story-title");
  const elSummary = document.getElementById("story-summary");
  const elBody = document.getElementById("story-body");
  const elGameLinkWrap = document.getElementById("story-game-link-wrap");
  const elGameLink = document.getElementById("story-game-link");
  const elRewardPreview = document.getElementById("story-reward-preview");
  const elStatusBadge = document.getElementById("story-status-badge");
  const elClaimBtn = document.getElementById("claim-reward-btn");
  const elResultBox = document.getElementById("claim-result-box");

  const params = new URLSearchParams(window.location.search);
  const storyId = (params.get("id") || "").trim();

  let currentUser = null;
  let currentTraveler = null;
  let currentStory = null;

  function showError(msg) {
    elLoading.style.display = "none";
    elContentWrap.style.display = "none";
    elError.style.display = "block";
    elError.textContent = msg;
  }

  function showResult(html, isSuccess = true) {
    elResultBox.style.display = "block";
    elResultBox.className = isSuccess ? "result-box success" : "result-box error";
    elResultBox.innerHTML = html;
  }

  function formatTypeLabel(type) {
    const map = {
      article: "田野誌文章",
      photo_story: "影像紀實",
      special: "群島特輯",
      rpg_maker: "互動冒險"
    };
    return map[type] || "探索故事";
  }

  function renderParagraphs(text) {
    const clean = (text || "").trim();
    if (!clean) return "<p>（尚無故事內文）</p>";
    return clean
      .split(/\n\s*\n/)
      .map((para) => `<p>${para.replace(/\n/g, "<br>")}</p>`)
      .join("");
  }

  async function init() {
    if (!storyId) {
      showError("網址缺少故事編號（例如 ?id=story_yilan_01）。");
      return;
    }

    const { data: sessionData, error: sessionErr } = await db.auth.getSession();
    if (sessionErr || !sessionData.session) {
      const target = encodeURIComponent(`pages/story.html?id=${storyId}`);
      window.location.href = `login.html?redirect=${target}`;
      return;
    }

    currentUser = sessionData.session.user;

    const { data: traveler, error: travelerErr } = await db
      .from("travelers")
      .select("id, name, user_id")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    if (travelerErr) {
      showError(`讀取探索者資料失敗：${travelerErr.message}`);
      return;
    }

    if (!traveler) {
      window.location.href = "create-traveler.html";
      return;
    }
    currentTraveler = traveler;

    const { data: story, error: storyErr } = await db
      .from("stories")
      .select(`
        id,
        title,
        county_key,
        district_name,
        story_type,
        summary,
        content,
        game_url,
        reward_item_id,
        is_published,
        items:reward_item_id (
          id,
          name,
          item_type,
          slot_type,
          description,
          source_text
        )
      `)
      .eq("id", storyId)
      .eq("is_published", true)
      .maybeSingle();

    if (storyErr) {
      showError(`讀取故事失敗：${storyErr.message}`);
      return;
    }

    if (!story) {
      showError("找不到這篇故事，或目前尚未開放閱讀。");
      return;
    }
    currentStory = story;

    // 查詢目前是否已完成此故事
    const { data: progress } = await db
      .from("story_progress")
      .select("status, completed_at")
      .eq("traveler_id", currentTraveler.id)
      .eq("story_id", currentStory.id)
      .maybeSingle();

    const isCompleted = progress && progress.status === "completed";

    // 渲染畫面
    const regionParts = [story.county_key, story.district_name].filter(Boolean);
    elRegionTag.textContent = regionParts.length ? regionParts.join("・") : "台灣群島";
    elTypeTag.textContent = formatTypeLabel(story.story_type);
    elTitle.textContent = story.title;
    elSummary.textContent = story.summary || "";
    elSummary.style.display = story.summary ? "block" : "none";
    elBody.innerHTML = renderParagraphs(story.content);

    if (story.game_url) {
      elGameLinkWrap.style.display = "block";
      elGameLink.href = story.game_url;
    } else {
      elGameLinkWrap.style.display = "none";
    }

    if (story.items) {
      const kindText = story.items.item_type === "equipment" ? "可穿戴裝備" : "收藏紀念品";
      elRewardPreview.innerHTML = `
        <div class="reward-card">
          <div class="reward-kind">${kindText}</div>
          <div class="reward-name">${story.items.name}</div>
          <div class="reward-desc">${story.items.description || ""}</div>
        </div>
      `;
    } else {
      elRewardPreview.innerHTML = `<p class="muted">本篇故事為純紀錄內容，無附加紀念品。</p>`;
    }

    if (isCompleted) {
      elStatusBadge.textContent = "已完成探索";
      elStatusBadge.className = "status-badge done";
      elClaimBtn.textContent = "已完成並確認獎勵狀態";
    } else {
      elStatusBadge.textContent = "探索進行中";
      elStatusBadge.className = "status-badge pending";
      elClaimBtn.textContent = story.items ? "完成閱讀並領取紀念品" : "標記為已完成閱讀";
    }

    elClaimBtn.addEventListener("click", handleClaimReward);

    elLoading.style.display = "none";
    elContentWrap.style.display = "block";
  }

  async function handleClaimReward() {
    if (!currentStory) return;
    elClaimBtn.disabled = true;
    const originalText = elClaimBtn.textContent;
    elClaimBtn.textContent = "處理中...";

    try {
      const { data, error } = await db.rpc("complete_story_and_claim_reward", {
        p_story_id: currentStory.id
      });

      if (error) {
        showResult(`發獎或紀錄進度失敗：${error.message}`, false);
        elClaimBtn.disabled = false;
        elClaimBtn.textContent = originalText;
        return;
      }

      elStatusBadge.textContent = "已完成探索";
      elStatusBadge.className = "status-badge done";
      elClaimBtn.textContent = "已完成並確認獎勵狀態";
      elClaimBtn.disabled = false;

      if (!data || !data.has_reward) {
        showResult(`已完成《${currentStory.title}》的閱讀紀錄！`, true);
        return;
      }

      const itemName = data.item ? data.item.name : "紀念品";
      if (data.unlocked_new) {
        showResult(
          `<strong>獲得新收藏！</strong>你已完成《${currentStory.title}》，並取得「<strong>${itemName}</strong>」。前往<a href="my-traveler.html">人物主頁</a>查看或穿戴。`,
          true
        );
      } else {
        showResult(
          `你先前已完成《${currentStory.title}》並已擁有「<strong>${itemName}</strong>」，不會重複發放。`,
          true
        );
      }
    } catch (err) {
      showResult(`發生未預期的錯誤：${err.message || err}`, false);
      elClaimBtn.disabled = false;
      elClaimBtn.textContent = originalText;
    }
  }

  init();
})();
