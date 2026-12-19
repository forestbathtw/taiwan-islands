function getSupabaseClient() {
  // 清除可能損毀、含非英數字元的舊 auth token，避免 headers 報錯
  try {
    const key = window.SUPABASE_CONFIG?.storageKey;
    if (key) {
      const raw = localStorage.getItem(key);
      if (raw && /[^\x20-\x7E]/.test(raw)) {
        localStorage.removeItem(key);
      }
    }
  } catch (_) {}

  // 優先使用 js/config.js 建立好的單例
  if (window.supabaseClient) {
    return window.supabaseClient;
  }

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    throw new Error("Supabase SDK 尚未載入，請檢查網路連線或 CDN 腳本。");
  }
  const cfg = window.SUPABASE_CONFIG;
  if (!cfg || !cfg.url || cfg.url.includes("YOUR-PROJECT-ID")) {
    throw new Error("請先在 js/config.js 填入您的 Supabase URL 與公開 anonKey。");
  }
  window.supabaseClient = window.supabase.createClient(cfg.url, cfg.anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      storageKey: cfg.storageKey
    }
  });
  return window.supabaseClient;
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
