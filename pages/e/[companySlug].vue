<template>
  <div v-if="journey" class="ev-root">
    <div v-if="phase === 'welcome'" class="phone">
      <div class="screen">
        <div class="welcome">
          <div class="w-top">
            <div class="w-logo">get5</div>
            <div class="w-av">A</div>
          </div>
          <div class="w-greet">Olá, avaliador</div>
          <div class="w-name">Missão pronta para começar</div>
          <div
            class="sec-label"
            style="color: rgba(255, 255, 255, 0.4); margin-top: 8px"
          >
            Estabelecimento
          </div>
          <div class="mission-row featured" style="border-radius: 14px">
            <div class="mr-pin" style="background: rgba(255, 255, 255, 0.18)">
              📍
            </div>
            <div class="mr-info">
              <div class="mr-name">{{ journey.company.name }}</div>
              <div class="mr-meta">Jornada dinâmica</div>
            </div>
            <span class="mr-tag">Iniciar</span>
          </div>
          <div class="create-eval-card" role="button" @click="start">
            <div class="create-eval-ic">+</div>
            <div class="create-eval-text">
              <div class="create-eval-name">Criar avaliação</div>
              <div class="create-eval-desc">
                Começar agora o fluxo com etapas do modelo ativo
              </div>
            </div>
          </div>
        </div>
        <div
          class="s-bot"
          style="background: #fff; border-top: 1px solid var(--border)"
        >
          <button
            class="btn btn-pri"
            style="
              width: 100%;
              font-family: &quot;Rethink Sans&quot;, sans-serif;
            "
            type="button"
            @click="start"
          >
            Iniciar missão
          </button>
        </div>
      </div>
    </div>

    <div v-else-if="phase === 'briefing'" class="phone">
      <div class="status-bar" style="border-bottom: 1px solid var(--border)">
        <span class="status-time" style="color: var(--dark)">Agora</span>
      </div>
      <div class="screen">
        <div class="s-hd">
          <button class="back-btn" type="button" @click="phase = 'welcome'">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--mid)">
              <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
            </svg>
          </button>
          <div class="s-hd-info">
            <div class="s-hd-title">Briefing</div>
            <div class="s-hd-sub">{{ journey.company.name }}</div>
          </div>
          <span class="s-step">1/{{ totalScreens }}</span>
        </div>
        <div class="prog-wrap">
          <div class="prog-bar">
            <div class="prog-fill" :style="{ width: progressPct + '%' }" />
          </div>
        </div>
        <div class="s-body">
          <div
            class="mission-card"
            style="border-radius: 16px; margin-top: 8px"
          >
            <div class="mc-label">Instruções</div>
            <div class="mc-co">{{ journey.company.name }}</div>
            <div class="mc-meta">
              <div>⏱ Dinâmico</div>
              <div>📱 Mobile</div>
            </div>
          </div>
          <div class="sec-label" style="margin-top: 12px">
            Checklist do avaliador
          </div>
          <div
            class="card"
            style="padding: 10px 12px; font-size: 12px; color: var(--mid)"
          >
            ✓ Aja com naturalidade
          </div>
        </div>
        <div class="s-bot">
          <button class="btn btn-pri" type="button" @click="phase = 'step'">
            Entendi, vamos começar →
          </button>
        </div>
      </div>
    </div>

    <div v-else-if="phase === 'step' && currentStep" class="phone">
      <div class="status-bar" style="border-bottom: 1px solid var(--border)">
        <span class="status-time" style="color: var(--dark)">Avaliação</span>
      </div>
      <div class="screen">
        <div class="s-hd">
          <button class="back-btn" type="button" @click="prev">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--mid)">
              <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
            </svg>
          </button>
          <div class="s-hd-info">
            <div class="s-hd-title">{{ currentStep.title }}</div>
            <div class="s-hd-sub">Avaliação de campo</div>
          </div>
          <span class="s-step">{{ stepUiIndex + 1 }}/{{ totalScreens }}</span>
        </div>
        <div class="prog-wrap">
          <div class="prog-bar">
            <div class="prog-fill" :style="{ width: progressPct + '%' }" />
          </div>
        </div>
        <div class="s-body">
          <div class="tip-pill" style="margin-top: 4px; margin-bottom: 10px">
            <span>💡</span>
            <span
              >Itens de <strong>{{ currentStep.title }}</strong> — responda cada
              pergunta.</span
            >
          </div>
          <div
            v-for="it in currentItems"
            :key="it.id"
            class="rate-item"
            :class="{ skipped: answerFor(it).skipped }"
          >
            <div class="rate-top">
              <div class="rate-label">
                <span class="ic">◎</span>{{ it.label }}
              </div>
              <span v-if="answerFor(it).skipped" class="skipped-mark"
                >pulado</span
              >
              <button
                v-if="!it.is_required"
                class="rate-skip"
                :class="{ active: answerFor(it).skipped }"
                type="button"
                @click="toggleSkip(it)"
              >
                Pular
              </button>
            </div>
            <div v-if="it.type === 'stars_5'" class="stars">
              <span
                v-for="n in 5"
                :key="n"
                class="star"
                @click="setStars(it, n)"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  :fill="starFill(it, n)"
                >
                  <path
                    d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                  />
                </svg>
              </span>
            </div>
            <div v-else-if="it.type === 'boolean'" class="chip-grid">
              <button
                class="chip"
                :class="{ selected: boolVal(it) === true }"
                type="button"
                @click="setBool(it, true)"
              >
                Sim
              </button>
              <button
                class="chip"
                :class="{ selected: boolVal(it) === false, neg: true }"
                type="button"
                @click="setBool(it, false)"
              >
                Não
              </button>
            </div>
            <div
              v-else-if="it.type === 'nps_0_10'"
              class="nps-grid"
              style="grid-template-columns: repeat(11, 1fr)"
            >
              <div
                v-for="n in 11"
                :key="n - 1"
                class="nps-cell"
                :class="{ selected: npsVal(it) === n - 1 }"
                @click="setNps(it, n - 1)"
              >
                {{ n - 1 }}
              </div>
            </div>
            <div v-else>
              <textarea
                v-model="textVal(it).text"
                class="ta"
                @input="setText(it, textVal(it).text)"
                placeholder="Sua resposta"
              />
            </div>
          </div>
        </div>
        <div class="s-bot">
          <button class="btn btn-pri" type="button" @click="nextStep">
            {{ isLast ? "Revisar →" : "Avançar →" }}
          </button>
        </div>
      </div>
    </div>

    <div v-else-if="phase === 'review'" class="phone">
      <div class="status-bar" style="border-bottom: 1px solid var(--border)">
        <span class="status-time" style="color: var(--dark)">Revisão</span>
      </div>
      <div class="screen">
        <div class="s-body" style="padding-top: 18px">
          <div class="h1">Tudo pronto para enviar?</div>
          <p class="body-text" style="margin: 8px 0 18px">
            O índice é calculado a partir das notas (estrelas, NPS, sim/não) que
            geram escore numérico.
          </p>
        </div>
        <div class="s-bot">
          <button class="btn btn-sec" type="button" @click="phase = 'step'">
            Voltar
          </button>
          <button
            class="btn btn-pri"
            :disabled="!evaluationId"
            type="button"
            style="background: var(--green); color: #fff"
            @click="onSubmit"
          >
            Enviar
          </button>
        </div>
      </div>
    </div>

    <div v-else class="phone">
      <div class="success-screen">
        <div class="success-circle">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="white">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
          </svg>
        </div>
        <div class="h1">Obrigado!</div>
        <p class="body-text" style="margin: 0 0 8px">
          Avaliação concluída. O gestor acompanha no painel (índice geral,
          jornada, prioridades).
        </p>
        <div v-if="resultHealth != null" class="success-card">
          <div class="sc-row">
            <span>Índice (estimado)</span
            ><strong>{{ resultHealth.toFixed(1) }}%</strong>
          </div>
        </div>
        <NuxtLink
          class="btn btn-pri"
          to="/"
          style="
            margin-top: 18px;
            text-decoration: none;
            width: 100%;
            display: block;
          "
          >Voltar ao início (gestor)</NuxtLink
        >
      </div>
    </div>
  </div>
  <p v-else class="ev-loading">Carregando…</p>
</template>

<script setup lang="ts">
definePageMeta({ public: true, layout: false });
const route = useRoute();
const slug = route.params.companySlug as string;
type Phase = "welcome" | "briefing" | "step" | "review" | "success";
const phase = ref<Phase>("welcome");
const stepIndex = ref(0);
const evaluationId = ref<string | null>(null);
const resultHealth = ref<number | null>(null);

const { data: journey } = await useFetch(
  () => `/api/public/journey?slug=${encodeURIComponent(slug)}`,
  {
    credentials: "include",
  },
);

const steps = computed(() => journey.value?.steps ?? []);
const currentStep = computed(() => steps.value[stepIndex.value] ?? null);
const currentItems = computed(() => {
  if (!journey.value || !currentStep.value) {
    return [];
  }
  const map = journey.value.itemsByStep as Record<
    string,
    {
      id: string;
      is_required: boolean;
      label: string;
      type: string;
      is_active: boolean;
      position: number;
    }[]
  >;
  return (map[currentStep.value.id] ?? [])
    .filter((i) => i.is_active)
    .sort((a, b) => a.position - b.position);
});

const totalScreens = computed(() => Math.max(1, 2 + steps.value.length + 1));
const stepUiIndex = computed(() => 1 + stepIndex.value);
const progressPct = computed(() => {
  if (phase.value === "welcome") {
    return 3;
  }
  if (phase.value === "briefing") {
    return 6;
  }
  if (phase.value === "step") {
    return Math.min(
      100,
      10 +
        (stepIndex.value + 1) * (80 / Math.max(1, steps.value.length + 0.0001)),
    );
  }
  if (phase.value === "review") {
    return 95;
  }
  return 100;
});

const answers = ref<
  Record<
    string,
    {
      itemId: string;
      skipped: boolean;
      value: {
        stars?: number;
        bool?: boolean;
        nps?: number;
        text?: string;
      } | null;
    }
  >
>({});

function answerFor(it: { id: string; is_required: boolean }): {
  skipped: boolean;
} {
  const a = answers.value[it.id];
  return { skipped: a?.skipped ?? false };
}
function setStars(it: { id: string; is_required: boolean }, n: number): void {
  answers.value = {
    ...answers.value,
    [it.id]: { itemId: it.id, skipped: false, value: { stars: n } },
  };
}
function starFill(it: { id: string }, n: number): string {
  const s = answers.value[it.id]?.value?.stars;
  if (!s) {
    return "var(--border)";
  }
  return n <= s ? "var(--gold)" : "var(--border)";
}
function boolVal(it: { id: string }): boolean | null {
  const b = answers.value[it.id]?.value?.bool;
  return typeof b === "boolean" ? b : null;
}
function setBool(it: { id: string; is_required: boolean }, b: boolean): void {
  answers.value = {
    ...answers.value,
    [it.id]: { itemId: it.id, skipped: false, value: { bool: b } },
  };
}
function npsVal(it: { id: string }): number | null {
  const n = answers.value[it.id]?.value?.nps;
  return typeof n === "number" ? n : null;
}
function setNps(it: { id: string; is_required: boolean }, n: number): void {
  answers.value = {
    ...answers.value,
    [it.id]: { itemId: it.id, skipped: false, value: { nps: n } },
  };
}
function textVal(it: { id: string }): { text: string } {
  const t = answers.value[it.id]?.value?.text;
  return { text: typeof t === "string" ? t : "" };
}
function setText(it: { id: string; is_required: boolean }, t: string): void {
  answers.value = {
    ...answers.value,
    [it.id]: { itemId: it.id, skipped: false, value: { text: t } },
  };
}
function toggleSkip(it: { id: string; is_required: boolean }): void {
  if (it.is_required) {
    return;
  }
  const cur = answers.value[it.id];
  const skipped = !cur?.skipped;
  answers.value = {
    ...answers.value,
    [it.id]: {
      itemId: it.id,
      skipped,
      value: skipped ? null : (cur?.value ?? null),
    },
  };
}
const isLast = computed(() => stepIndex.value >= steps.value.length - 1);
async function start(): Promise<void> {
  const r = await $fetch<{ evaluationId: string }>("/api/public/evaluations", {
    method: "POST",
    body: { companySlug: slug, channel: "presencial" },
    credentials: "include",
  });
  evaluationId.value = r.evaluationId;
  phase.value = "briefing";
}
function prev(): void {
  if (phase.value === "briefing") {
    phase.value = "welcome";
    return;
  }
  if (phase.value === "step" && stepIndex.value > 0) {
    stepIndex.value -= 1;
    return;
  }
  if (phase.value === "step" && stepIndex.value === 0) {
    phase.value = "briefing";
  }
}
async function nextStep(): Promise<void> {
  for (const it of currentItems.value) {
    if (it.is_required && !answers.value[it.id]) {
      window.alert("Preencha itens obrigatórios.");
      return;
    }
    if (it.is_required && answers.value[it.id]?.skipped) {
      window.alert("Há itens obrigatórios pulados.");
      return;
    }
  }
  if (!evaluationId.value) {
    return;
  }
  const payload = currentItems.value.map((it) => {
    const a = answers.value[it.id];
    return {
      itemId: it.id,
      skipped: a?.skipped ?? false,
      value: a && !a.skipped ? a.value : null,
    };
  });
  await $fetch(`/api/public/evaluations/${evaluationId.value}/answers`, {
    method: "PATCH",
    body: { answers: payload },
    credentials: "include",
  });
  if (isLast.value) {
    phase.value = "review";
  } else {
    stepIndex.value += 1;
  }
}
async function onSubmit(): Promise<void> {
  if (!evaluationId.value) {
    return;
  }
  const r = await $fetch<{ health: number | null }>(
    `/api/public/evaluations/${evaluationId.value}/submit`,
    {
      method: "POST",
      credentials: "include",
    },
  );
  resultHealth.value = r.health;
  phase.value = "success";
}
</script>

<style src="~/assets/css/get5-mobile-v3.css"></style>
<style>
.ev-root {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1521, #2a1f30);
  display: flex;
  justify-content: center;
  padding: 16px 0;
}
.ph {
  width: min(430px, 100vw);
}
.ev-loading {
  text-align: center;
  color: #fff;
  font-family: "Rethink Sans", system-ui, sans-serif;
  padding: 32px;
}
</style>
