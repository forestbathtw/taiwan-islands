/* js/config.js — 全站唯一 Supabase Client 單例（相容全域 SUPABASE_CONFIG 與 getSupabaseClient） */
var SUPABASE_CONFIG;

(function (global) {
  const SUPABASE_URL =
    (global.SUPABASE_CONFIG && global.SUPABASE_CONFIG.url) ||
    global.SUPABASE_URL ||
    "https://qglhzgehadtmebzaduke.supabase.co";

  const SUPABASE_ANON_KEY =
    (global.SUPABASE_CONFIG && global.SUPABASE_CONFIG.anonKey) ||
    global.SUPABASE_ANON_KEY ||
    "請保留你原本的_ANON_KEY";

  const AUTH_STORAGE_KEY = "sb-qglhzgehadtmebzaduke-auth-token";

  const configObj = {
    url: SUPABASE_URL,
    anonKey: SUPABASE_ANON_KEY,
    supabaseUrl: SUPABASE_URL,
    supabaseAnonKey: SUPABASE_ANON_KEY
  };

  global.SUPABASE_URL = SUPABASE_URL;
  global.SUPABASE_ANON_KEY = SUPABASE_ANON_KEY;
  global.SUPABASE_CONFIG = configObj;
  SUPABASE_CONFIG = configObj;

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
