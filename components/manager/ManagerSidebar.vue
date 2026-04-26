<template>
  <aside class="sidebar">
    <NuxtLink to="/" class="sidebar-logo" style="text-decoration: none"
      >get5</NuxtLink
    >

    <div class="sidebar-section">Principal</div>
    <NuxtLink class="nav-item" :class="{ active: active === 'painel' }" to="/"
      ><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path
          d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"
        />
      </svg>
      Painel Geral
    </NuxtLink>
    <NuxtLink
      class="nav-item"
      :class="{ active: active === 'avaliacoes' }"
      to="/avaliacoes"
      ><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path
          d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2z"
        />
      </svg>
      Avaliações
    </NuxtLink>
    <span class="nav-item" style="opacity: 0.4; pointer-events: none"
      ><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path
          d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"
        />
      </svg>
      Eventos
    </span>
    <span class="nav-item" style="opacity: 0.4; pointer-events: none"
      ><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path
          d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"
        />
      </svg>
      Relatórios
    </span>

    <div class="sidebar-section" style="margin-top: 6px">Canais</div>
    <span class="nav-item nav-sub" style="opacity: 0.4; pointer-events: none"
      >Presencial</span
    >
    <span class="nav-item nav-sub" style="opacity: 0.4; pointer-events: none"
      >Digital</span
    >

    <div class="sidebar-section" style="margin-top: 6px">Inteligência</div>
    <span class="nav-item nav-sub" style="opacity: 0.4; pointer-events: none"
      >Pesquisa de clima</span
    >
    <span class="nav-item nav-sub" style="opacity: 0.4; pointer-events: none"
      >Concorrência</span
    >
    <NuxtLink
      class="nav-item"
      :class="{ active: active === 'gestao' }"
      to="/gestao"
      ><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path
          d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
        />
      </svg>
      Gestão
    </NuxtLink>

    <div class="sidebar-section" style="margin-top: 6px">Config</div>
    <NuxtLink class="nav-item" to="/login" @click.prevent="onLogout"
      ><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path
          d="M10.09 15.59L11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3H5c-1.11 0-2 .9-2 2v4h2V5h14v14H5v-4H3v4c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"
        />
      </svg>
      Sair
    </NuxtLink>

    <div class="sidebar-bottom">
      <div class="user-pill" style="pointer-events: none">
        <div class="uav">{{ initials }}</div>
        <div>
          <div
            style="
              font-size: 12px;
              font-weight: 600;
              color: rgba(255, 255, 255, 0.8);
            "
          >
            {{ me?.name ?? "—" }}
          </div>
          <div style="font-size: 10px; color: rgba(255, 255, 255, 0.32)">
            {{ me?.company?.name ?? "—" }}
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
const props = defineProps<{ active: string }>();
const { data: auth } = await useFetch<{
  user: { name: string; company: { name: string } } | null;
}>("/api/auth/me", { credentials: "include" });
const me = computed(() => auth.value?.user ?? null);
const initials = computed(() => {
  const n = me.value?.name;
  if (!n) {
    return "U";
  }
  return n
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
});
async function onLogout(): Promise<void> {
  await $fetch("/api/auth/logout", { method: "POST", credentials: "include" });
  await navigateTo("/login");
}
</script>
