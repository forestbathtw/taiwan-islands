async function requireAuthenticatedUser() {
  const user = await getCurrentUser();
  if (!user) {
    window.location.href = "./login.html";
    return null;
  }
  return user;
}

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
