/* js/config.js — 全站唯一 Supabase Client 單例 */
(function (global) {
  const SUPABASE_URL = global.SUPABASE_URL || "https://qglhzgehadtmebzaduke.supabase.co";
  const SUPABASE_ANON_KEY = global.SUPABASE_ANON_KEY || "請保留你原本的_ANON_KEY";

  global.SUPABASE_URL = SUPABASE_URL;
  global.SUPABASE_ANON_KEY = SUPABASE_ANON_KEY;

  if (!global.supabase || typeof global.supabase.createClient !== "function") {
    console.warn("[config.js] 尚未載入 @supabase/supabase-js");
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
          detectSessionInUrl: true,
          storageKey: "sb-qglhzgehadtmebzaduke-auth-token"
        }
      }
    );
  }

  global.supabaseClient = global.__TAIWAN_ISLANDS_SUPABASE__;
  if (typeof global.getSupabaseClient !== "function") {
    global.getSupabaseClient = () => global.__TAIWAN_ISLANDS_SUPABASE__;
  }
})(window);
