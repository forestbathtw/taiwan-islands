function getSupabaseClient() {
  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    throw new Error("Supabase SDK 尚未載入，請檢查網路連線或 CDN 腳本。");
  }
  if (!SUPABASE_CONFIG || !SUPABASE_CONFIG.url || SUPABASE_CONFIG.url.includes("YOUR-PROJECT-ID")) {
    throw new Error("請先在 js/config.js 填入您的 Supabase URL 與公開 anonKey。");
  }
  return window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
}

async function signUpWithEmail(email, password) {
  const sb = getSupabaseClient();
  const { data, error } = await sb.auth.signUp({ email, password });
  if (error) throw error;
  return data;
}

async function signInWithEmail(email, password) {
  const sb = getSupabaseClient();
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

async function signOutUser() {
  const sb = getSupabaseClient();
  const { error } = await sb.auth.signOut();
  if (error) throw error;
}

async function getCurrentUser() {
  const sb = getSupabaseClient();
  const { data: { user }, error } = await sb.auth.getUser();
  if (error) return null;
  return user;
}

async function getMyTraveler(userId) {
  const sb = getSupabaseClient();
  const { data, error } = await sb
    .from("travelers")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function redirectAfterLogin(user) {
  const traveler = await getMyTraveler(user.id);
  if (traveler) {
    window.location.href = "./my-traveler.html";
  } else {
    window.location.href = "./create-traveler.html";
  }
}
