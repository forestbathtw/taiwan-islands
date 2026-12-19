/* js/config.js — 全站唯一 Supabase Client 單例（相容 SUPABASE_CONFIG 與 getSupabaseClient） */
(function (global) {
  const SUPABASE_URL = global.SUPABASE_URL || "https://qglhzgehadtmebzaduke.supabase.co";
  const SUPABASE_ANON_KEY = global.SUPABASE_ANON_KEY || "請保留你原本的_ANON_KEY";
  const AUTH_STORAGE_KEY = "sb-qglhzgehadtmebzaduke-auth-token";

  global.SUPABASE_URL = SUPABASE_URL;
  global.SUPABASE_ANON_KEY = SUPABASE_ANON_KEY;

  // 補回舊版 auth.js / traveler.js / inventory.js 會讀取的 SUPABASE_CONFIG
  global.SUPABASE_CONFIG = {
    url: SUPABASE_URL,
    anonKey: SUPABASE_ANON_KEY,
    supabaseUrl: SUPABASE_URL,
    supabaseAnonKey: SUPABASE_ANON_KEY
  };

  if (!global.supabase || typeof global.supabase.createClient !== "function") {
    console.warn("[config.js] 尚未載入 @supabase/supabase-js");
    return;
  }

  const origCreate = global.supabase.createClient.bind(global.supabase);

  function getOrCreateClient() {
    if (!global.__TAIWAN_ISLANDS_SUPABASE__) {
      global.__TAIWAN_ISLANDS_SUPABASE__ = origCreate(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storageKey: AUTH_STORAGE_KEY
        }
      });
    }
    global.supabaseClient = global.__TAIWAN_ISLANDS_SUPABASE__;
    return global.__TAIWAN_ISLANDS_SUPABASE__;
  }

  global.supabase.createClient = function (...args) {
    if (global.__TAIWAN_ISLANDS_SUPABASE__) {
      return global.__TAIWAN_ISLANDS_SUPABASE__;
    }
    if (args.length >= 2 && args[0] && args[1]) {
      const opts = Object.assign(
        {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
            storageKey: AUTH_STORAGE_KEY
          }
        },
        args[2] || {}
      );
      global.__TAIWAN_ISLANDS_SUPABASE__ = origCreate(args[0], args[1], opts);
      global.supabaseClient = global.__TAIWAN_ISLANDS_SUPABASE__;
      return global.__TAIWAN_ISLANDS_SUPABASE__;
    }
    return getOrCreateClient();
  };

  global.getSupabaseClient = getOrCreateClient;
  getOrCreateClient();
})(window);
