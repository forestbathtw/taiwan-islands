const EQUIP_SLOT_LABELS = {
  head: "頭部裝備",
  body: "服飾外衣",
  accessory: "隨身飾品",
  tool: "踏查工具",
  bag: "行囊背包"
};

async function fetchInventoryAndSlots(travelerId) {
  const sb = getSupabaseClient();

  const [unlocksRes, slotsRes] = await Promise.all([
    sb.from("unlocks")
      .select("id, item_id, source_story_id, unlocked_at, items(id, name, item_type, slot_type, description, source_text, icon_url)")
      .eq("traveler_id", travelerId)
      .order("unlocked_at", { ascending: false }),
    sb.from("equipment_slots")
      .select("id, slot_type, item_id, updated_at, items(id, name, slot_type, description, icon_url)")
      .eq("traveler_id", travelerId)
  ]);

  if (unlocksRes.error) throw unlocksRes.error;
  if (slotsRes.error) throw slotsRes.error;

  return {
    unlocks: unlocksRes.data || [],
    slots: slotsRes.data || []
  };
}

async function equipUnlockedItem(travelerId, itemId) {
  const sb = getSupabaseClient();

  // 1. 確認該人物確實已解鎖此物品，且該物品為可穿戴的 equipment
  const { data: unlockRow, error: unlockErr } = await sb
    .from("unlocks")
    .select("item_id, items(id, name, item_type, slot_type)")
    .eq("traveler_id", travelerId)
    .eq("item_id", itemId)
    .maybeSingle();

  if (unlockErr) throw unlockErr;
  if (!unlockRow || !unlockRow.items) {
    throw new Error("你尚未取得這件物品，無法穿戴。");
  }
  if (unlockRow.items.item_type !== "equipment") {
    throw new Error("此物品為純收藏紀念品，無法穿戴到裝備欄。");
  }

  const slotType = unlockRow.items.slot_type || "accessory";

  // 2. 寫入或更新對應裝備欄位（每位人物每個部位僅保留一件）
  const { error: upsertErr } = await sb
    .from("equipment_slots")
    .upsert(
      {
        traveler_id: travelerId,
        slot_type: slotType,
        item_id: itemId,
        updated_at: new Date().toISOString()
      },
      { onConflict: "traveler_id,slot_type" }
    );

  if (upsertErr) throw upsertErr;
  return slotType;
}

async function unequipSlot(travelerId, slotType) {
  const sb = getSupabaseClient();
  const { error } = await sb
    .from("equipment_slots")
    .delete()
    .eq("traveler_id", travelerId)
    .eq("slot_type", slotType);

  if (error) throw error;
}
