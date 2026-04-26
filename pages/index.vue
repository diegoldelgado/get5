<template>
  <div v-if="dash">
    <ManagerHeader
      :company-name="companyName"
      :company-initials="companyInitials"
      :health="dash.health"
      :delta="dash.healthDelta"
      :status="dash.status"
    />
    <div class="page">
      <div class="sec-nav">
        <button class="snb active" type="button">Resumo</button>
        <button class="snb" type="button" @click="scrollTo('sec-pri')">
          Prioridades
        </button>
        <button class="snb" type="button" @click="scrollTo('sec-journey')">
          Jornada
        </button>
        <button class="snb" type="button" @click="scrollTo('sec-canais')">
          Canais
        </button>
        <button class="snb" type="button" @click="scrollTo('sec-temporal')">
          Evolução
        </button>
      </div>

      <div class="alert-banner">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--gold)">
          <path
            d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"
          />
        </svg>
        <span
          ><strong>Atenção:</strong> acompanhe o índice de saúde e as
          prioridades abaixo para manter a operação alinhada.</span
        >
        <NuxtLink
          class="btn-sm"
          to="/gestao"
          style="margin-left: auto; text-decoration: none; padding: 5px 10px"
          >Ver gestão →</NuxtLink
        >
      </div>

      <div class="hero">
        <div class="hero-left">
          <div class="hero-donut">
            <svg width="130" height="130" viewBox="0 0 130 130">
              <circle
                cx="65"
                cy="65"
                r="50"
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                stroke-width="14"
              />
              <circle
                cx="65"
                cy="65"
                r="50"
                fill="none"
                stroke="#CEA351"
                stroke-width="14"
                :stroke-dasharray="donutArc + ' 314.2'"
                stroke-linecap="round"
                transform="rotate(-90 65 65)"
              />
            </svg>
            <div class="hero-donut-inner">
              <div class="hero-pct">{{ Math.round(dash.health) }}%</div>
              <div class="hero-word">saúde</div>
            </div>
          </div>
          <div class="hero-trend">
            ↑ +{{ Math.abs(dash.healthDelta) }}% este mês
          </div>
          <div v-if="dash.status === 'alert'" class="hero-status">
            ⚠ Em alerta
          </div>
          <div
            v-else-if="dash.status === 'healthy'"
            class="hero-status"
            style="background: rgba(126, 155, 54, 0.15)"
          >
            ✓ Saudável
          </div>
          <div
            v-else
            class="hero-status"
            style="background: rgba(230, 106, 99, 0.2)"
          >
            🔴 Crítico
          </div>
        </div>
        <div class="hero-center">
          <div>
            <div class="hero-diag-label">Diagnóstico automático</div>
            <div class="hero-diag">
              Seu <em>índice geral</em> reflete a média das avaliações
              concluídas no período.
            </div>
          </div>
          <div>
            <div class="hero-prob-label">Top 3 problemas</div>
            <div class="hero-prob-list">
              <div
                v-for="(p, i) in dash.priorities"
                :key="i"
                class="hero-prob-item"
              >
                <div
                  class="hero-prob-dot"
                  :style="i === 0 ? 'background:#E66A63' : 'background:#E8C97A'"
                />
                <span>{{ p.name }}</span>
                <span
                  class="hero-prob-pts"
                  style="background: rgba(230, 106, 99, 0.2); color: #e66a63"
                >
                  {{ p.impact }} pts
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="hero-right">
          <div>
            <div class="hero-pos-label">Top 3 pontos positivos</div>
            <div style="display: flex; flex-direction: column; gap: 6px">
              <div class="hero-pos-item">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="#7E9B36">
                  <path
                    d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"
                  /></svg
                >Dados reais do período selecionado
              </div>
              <div class="hero-pos-item">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="#7E9B36">
                  <path
                    d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"
                  /></svg
                >Jornada aderente ao modelo ativo
              </div>
            </div>
          </div>
          <div class="hero-cta">
            <div class="hero-cta-title">O que fazer agora</div>
            <div class="hero-cta-text">
              Ajuste a jornada em <strong>Gestão → Configurações</strong> e
              acompanhe o impacto no próximo ciclo.
            </div>
          </div>
        </div>
      </div>

      <div class="g4">
        <div class="kpi c-gold">
          <div class="kpi-top"><div class="kpi-label">Índice geral</div></div>
          <div class="kpi-val">
            {{ Math.round(dash.indexKpi) }}<span class="kpi-unit">%</span>
          </div>
          <div class="kpi-delta up" v-if="dash.healthDelta >= 0">
            ↑ +{{ Math.abs(dash.healthDelta) }} pts
          </div>
          <div class="kpi-delta dn" v-else>↓ {{ dash.healthDelta }} pts</div>
          <div class="kpi-sub">Meta: 90%</div>
        </div>
        <div class="kpi c-green">
          <div class="kpi-top"><div class="kpi-label">Avaliações</div></div>
          <div class="kpi-val">{{ dash.evalCount }}</div>
        </div>
        <div class="kpi c-red">
          <div class="kpi-top"><div class="kpi-label">Abaixo da meta</div></div>
          <div class="kpi-val">{{ dash.problemsCount }}</div>
        </div>
        <div class="kpi c-purple">
          <div class="kpi-top">
            <div class="kpi-label">Ranking no ramo</div>
          </div>
          <div class="kpi-val">
            {{ dash.rank }}<span class="kpi-unit">º</span>
          </div>
        </div>
      </div>

      <div id="sec-pri" class="g2">
        <div class="card">
          <div class="card-hd">
            <div>
              <div class="card-title">Prioridades Inteligentes</div>
              <div class="card-sub">
                Ordenadas por impacto (dados reais + regras do modelo)
              </div>
            </div>
            <span class="badge neg">{{ dash.priorities.length }} ativos</span>
          </div>
          <div>
            <div
              v-for="(p, idx) in dash.priorities"
              :key="idx"
              class="pri-item"
            >
              <div class="pri-impact">
                <div class="pri-pts" style="color: var(--red-dark)">
                  {{ p.impact }}
                </div>
                <div class="pri-pts-label">pts impacto</div>
              </div>
              <div class="pri-rank" style="color: var(--red)">{{ p.rank }}</div>
              <div style="flex: 1">
                <div class="pri-name">{{ p.name }}</div>
                <div class="pri-desc">{{ p.desc }}</div>
                <div class="pri-chips">
                  <span v-for="(c, j) in p.chips" :key="j" class="chip urg-m">{{
                    c
                  }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-hd">
            <div>
              <div class="card-title">Heatmap de Causa Raiz</div>
              <div class="card-sub">
                Categorias × indicadores (exemplo de estrutura)
              </div>
            </div>
          </div>
          <div class="hm" style="grid-template-columns: 110px repeat(5, 1fr)">
            <div />
            <div v-for="(c, i) in dash.heatmap.cols" :key="i" class="hm-hdr">
              {{ c }}
            </div>
            <div
              v-for="(row, ri) in dash.heatmap.rows"
              :key="ri"
              style="display: contents"
            >
              <div class="hm-lbl">{{ row.label }}</div>
              <div
                v-for="(cell, ci) in row.cells"
                :key="ci"
                class="hm-cell"
                style="background: var(--surface)"
              >
                {{ cell }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="sec-journey" class="section">
        <div class="sec-hd">
          <div>
            <div class="sec-title">Jornada do Cliente</div>
            <div class="sec-sub">
              Média por etapa (avaliações concluídas no período)
            </div>
          </div>
          <NuxtLink
            class="btn-sm"
            to="/gestao/cfg-jornada"
            style="text-decoration: none; font-size: 11px"
          >
            Configurar etapas
          </NuxtLink>
        </div>
        <div class="card">
          <div class="journey-wrap">
            <div
              v-for="(s, idx) in dash.journey"
              :key="s.id"
              class="j-step"
              :class="toneClass(s.tone)"
            >
              <div v-if="idx < dash.journey.length - 1" class="j-conn" />
              <div class="j-icon">{{ s.icon }}</div>
              <div class="j-label">{{ s.label }}</div>
              <div class="j-score">{{ s.score }}</div>
              <div class="j-note">{{ s.note || "—" }}</div>
            </div>
          </div>
        </div>
      </div>

      <div id="sec-canais" class="section">
        <div class="sec-hd">
          <div>
            <div class="sec-title">Análise por Canal</div>
            <div class="sec-sub">
              Omnichannel (quando houver avaliações digitais)
            </div>
          </div>
        </div>
        <div class="g2">
          <div class="card">
            <div class="card-hd">
              <div>
                <div class="card-title">Score por canal</div>
                <div class="card-sub">
                  Nota média (quando o canal estiver ativo na avaliação)
                </div>
              </div>
            </div>
            <div>
              <div class="channel-row">
                <div class="ch-icon" style="background: #f0fecf">📍</div>
                <div style="flex: 1">
                  <div class="ch-name">Presencial</div>
                  <div class="ch-sub">Avaliações de campo</div>
                  <div class="ch-track">
                    <div
                      class="ch-fill"
                      style="width: 77%; background: var(--green)"
                    />
                  </div>
                </div>
                <div class="ch-score" style="color: var(--green-dark)">—</div>
              </div>
            </div>
          </div>
          <div class="card" style="min-height: 80px" />
        </div>
      </div>

      <div id="sec-temporal" class="section">
        <ClientOnly>
          <DashboardCharts :evol="dash.chartEvol" :cat="dash.chartCat" />
        </ClientOnly>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ManagerHeader from "~/components/manager/ManagerHeader.vue";
import DashboardCharts from "~/components/manager/DashboardCharts.client.vue";

definePageMeta({ layout: "manager", middleware: "auth" });

const { data: me } = await useFetch("/api/auth/me", { credentials: "include" });
const { data: dash } = await useFetch("/api/manager/dashboard", {
  credentials: "include",
});
const companyName = computed(() => me.value?.user?.company?.name ?? "Empresa");
const companyInitials = computed(() => {
  const n = me.value?.user?.company?.name ?? "G";
  return n
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
});
const donutArc = computed(() => {
  const p = (dash.value?.health ?? 0) / 100;
  return Math.max(0, Math.min(1, p)) * 314.2;
});
function scrollTo(id: string): void {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}
function toneClass(t: "g" | "m" | "b"): string {
  if (t === "g") {
    return "jg";
  }
  if (t === "b") {
    return "jb";
  }
  return "jm";
}
</script>

<style src="~/assets/css/get5-dashboard-v3.css"></style>
