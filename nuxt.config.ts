import { defineNuxtConfig } from "nuxt/config";

export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devtools: { enabled: true },
  typescript: {
    strict: true,
    typeCheck: false,
  },
  css: ["~/assets/css/get5-shared.css"],
  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL || "",
    jwtSecret: process.env.JWT_SECRET || "",
    cookieSecure:
      process.env.NUXT_COOKIE_SECURE === "true" || process.env.VERCEL === "1",
    public: {
      siteName: "get5",
    },
  },
});
