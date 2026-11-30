import tailwindcss from "@tailwindcss/vite";
import { modeDariEnv, pilihTargetSupabase } from "./shared/config/supabase";

// Saklar .env: dev -> Supabase cloud, live -> Supabase VPS (lihat .env.example). Tanpa variabel saklar, NUXT_* lama tetap dipakai.
const target = pilihTargetSupabase(process.env);
if (target) console.info(`[sapa-desa] Supabase target: ${target.target.toUpperCase()} (${target.url})`);

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  css: ["~/assets/css/tailwind.css"],
  vite: { plugins: [tailwindcss()] },
  modules: ["shadcn-nuxt", "@nuxt/eslint"],
  shadcn: {
    prefix: "",
    componentDir: "@/components/ui",
  },
  runtimeConfig: {
    supabaseServiceRoleKey: target?.serviceRoleKey ?? "",
    public: {
      supabaseUrl: target?.url ?? "",
      supabaseAnonKey: target?.anonKey ?? "",
      appMode: target?.mode ?? modeDariEnv(process.env),
    },
  },
});
