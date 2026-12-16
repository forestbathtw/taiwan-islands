// 【登入狀態驗證】確認使用者已登入，若未登入則自動導回登入頁
async function requireAuthenticatedUser() {
  const user = await getCurrentUser();
  if (!user) {
    window.location.href = "./login.html";
    return null;
  }
  return user;
}

// 【建立探索者檔案】首次建立旅人角色名稱、頭像與自我介紹
async function createTravelerProfile(userId, { name, avatarUrl, bio }) {
  const sb = getSupabaseClient();
  const { data, error } = await sb
    .from("travelers")
    .insert({
      user_id: userId,
      name: name.trim(),
      avatar_url: (avatarUrl || "").trim(),
      bio: (bio || "").trim()
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// 【更新探索者基本資料】修改旅人名稱、頭像網址與自我介紹
async function updateTravelerProfile(travelerId, { name, avatarUrl, bio }) {
  const sb = getSupabaseClient();
  const { data, error } = await sb
    .from("travelers")
    .update({
      name: name.trim(),
      avatar_url: (avatarUrl || "").trim(),
      bio: (bio || "").trim(),
      updated_at: new Date().toISOString()
    })
    .eq("id", travelerId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// 【讀取探索者完整狀態】平行抓取目前裝備槽位、已解鎖收藏櫃道具與故事完成進度
async function fetchTravelerFullState(travelerId) {
  const sb = getSupabaseClient();

  const [slotsRes, unlocksRes, progressRes] = await Promise.all([
    sb.from("equipment_slots")
      .select("slot_type, item_id, items(id, name, description, icon_url)")
      .eq("traveler_id", travelerId),
    sb.from("unlocks")
      .select("id, item_id, source_story_id, unlocked_at, items(id, name, item_type, description, source_text, icon_url)")
      .eq("traveler_id", travelerId)
      .order("unlocked_at", { ascending: false }),
    sb.from("story_progress")
      .select("story_id, status, completed_at, stories(id, title, county_key, district_name, story_type)")
      .eq("traveler_id", travelerId)
      .order("updated_at", { ascending: false })
  ]);

  if (slotsRes.error) throw slotsRes.error;
  if (unlocksRes.error) throw unlocksRes.error;
  if (progressRes.error) throw progressRes.error;

  return {
    equipmentSlots: slotsRes.data || [],
    unlocks: unlocksRes.data || [],
    storyProgress: progressRes.data || []
  };
}

// 【更新裝備穿戴或卸下】依 traveler_id 與 slot_type 寫入新的 item_id（傳入 null 即代表卸下）
async function updateEquipmentSlot(travelerId, slotType, itemId) {
  const sb = getSupabaseClient();
  const { data, error } = await sb
    .from("equipment_slots")
    .upsert(
      {
        traveler_id: travelerId,
        slot_type: slotType,
        item_id: itemId || null
      },
      { onConflict: "traveler_id,slot_type" }
    )
    .select();
  if (error) throw error;
  return data;
}
// 【儲存旅人外觀與五官身形設定】將性別、高矮胖瘦與五官微調 JSON 寫入 travelers.appearance
async function updateTravelerAppearance(travelerId, appearance) {
  const sb = getSupabaseClient();
  const { data, error } = await sb
    .from("travelers")
    .update({
      appearance,
      updated_at: new Date().toISOString()
    })
    .eq("id", travelerId)
    .select()
    .single();
  if (error) throw error;
  return data;
}
