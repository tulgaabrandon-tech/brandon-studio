// BrandOn Studio: connection settings for your own hosting.
// The anon key is meant to be public. Your data is protected by the studio login.
window.BO_CONFIG = {
  supabaseUrl: "https://ievncrvmjilpcybekxoe.supabase.co",       // e.g. https://abcdefgh.supabase.co
  supabaseAnonKey: "sb_publishable_uXut7t4BuaUVgU8mgcOoow_qIeRCPCJ",   // Supabase > Project Settings > API > anon public key
  studioEmail: "downloads.brandon@gmail.com", // the one studio account you create in Supabase > Authentication
  botUsername: "BrandOn_Flow_Bot",       // your Telegram bot's username without @, e.g. BrandOnStudioBot
  financeEmail: "brandoncreativehouse@gmail.com", // the separate finance login; its password is the finance code
  sampleData: false      // true loads sample projects on first open
};
