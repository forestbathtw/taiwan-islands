/* js/config.js — Supabase 單例初始化與跨頁設定相容 */
(function (global) {
  const cleanAscii = (v) => String(v || "").replace(/[^\x20-\x7E]/g, "").trim();

  const SUPABASE_URL = cleanAscii(
    global.SUPABASE_URL || "https://qglhzgehadtmebzaduke.supabase.co"
  );
  const SUPABASE_ANON_KEY = cleanAscii(
    global.SUPABASE_ANON_KEY || "sb_publishable_CJXwiTmVYjwdQ-mQ2vvWiQ_S88UyLVV"
  );
  const STORAGE_KEY = "sb-qglhzgehadtmebzaduke-auth-token";

  global.SUPABASE_CONFIG = {
    url: SUPABASE_URL,
    anonKey: SUPABASE_ANON_KEY,
    storageKey: STORAGE_KEY
  };

  if (!global.supabase || typeof global.supabase.createClient !== "function") {
    return;
  }

  if (!global.__TAIWAN_ISLANDS_SUPABASE__) {
    global.__TAIWAN_ISLANDS_SUPABASE__ = global.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_ANON_KEY,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          storageKey: STORAGE_KEY
        }
      }
    );
  }

  global.supabaseClient = global.__TAIWAN_ISLANDS_SUPABASE__;
  if (!global.sb) {
    global.sb = global.__TAIWAN_ISLANDS_SUPABASE__;
  }
})(window);
