<template>
  <header class="header">
    <div class="co-chip">
      <div class="co-av">{{ companyInitials }}</div>
      <span class="co-name">{{ companyName }}</span>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="#CEA351">
        <path d="M7 10l5 5 5-5z" />
      </svg>
    </div>
    <div class="hd-sep" />
    <button
      class="hd-btn"
      type="button"
      style="font-family: &quot;Rethink Sans&quot;, sans-serif"
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="#75687E">
        <path
          d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2z"
        /></svg
      >{{ monthLabel
      }}<svg width="13" height="13" viewBox="0 0 24 24" fill="#75687E">
        <path d="M7 10l5 5 5-5z" />
      </svg>
    </button>
    <div class="hd-sep" />
    <button
      class="hd-btn active-filter"
      type="button"
      style="font-family: &quot;Rethink Sans&quot;, sans-serif"
    >
      Todos
    </button>
    <button
      class="hd-btn"
      type="button"
      style="font-family: &quot;Rethink Sans&quot;, sans-serif"
    >
      Presencial
    </button>
    <button
      class="hd-btn"
      type="button"
      style="font-family: &quot;Rethink Sans&quot;, sans-serif"
    >
      Digital
    </button>
    <div class="hd-sep" />
    <div class="hd-score">
      {{ Math.round(health)
      }}<span style="font-size: 13px; color: var(--muted); font-weight: 500"
        >%</span
      >
    </div>
    <div class="hd-delta up" v-if="delta >= 0">↑ +{{ Math.abs(delta) }}%</div>
    <div class="hd-delta dn" v-else>↓ {{ delta }}%</div>
    <div class="status-chip alert" v-if="status === 'alert'">⚠ Em alerta</div>
    <div class="status-chip healthy" v-else-if="status === 'healthy'">
      ✓ Saudável
    </div>
    <div class="status-chip critical" v-else>🔴 Crítico</div>
    <div class="hd-right">
      <span class="btn-sm">📤 Exportar</span>
      <button
        class="btn-sm btn-gold"
        type="button"
        style="font-family: &quot;Rethink Sans&quot;, sans-serif"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
        </svg>
        Exportar PDF
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
const props = defineProps<{
  companyName: string;
  companyInitials: string;
  health: number;
  delta: number;
  status: "alert" | "healthy" | "critical";
}>();
const monthLabel = "Abril 2026";
</script>
