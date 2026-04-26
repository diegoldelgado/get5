<template>
  <div v-if="data">
    <ManagerHeader
      :company-name="companyName"
      :company-initials="companyInitials"
      :health="headerHealth"
      :delta="0"
      :status="headerStatus"
    />
    <div class="page">
      <div>
        <div class="crumb">
          <NuxtLink to="/gestao">Gestão</NuxtLink> ›
          <NuxtLink to="/gestao">Configurações</NuxtLink> ›
          <span style="color: var(--dark); font-weight: 600"
            >Etapas da jornada</span
          >
        </div>
        <div class="page-hd">
          <div>
            <div class="page-title">Etapas da jornada</div>
            <div class="page-sub">
              Etapas e itens da experiência do cliente — vinculados ao modelo
              ativo
            </div>
          </div>
        </div>
      </div>

      <nav class="cfg-tabs">
        <NuxtLink class="cfg-tab" to="/gestao">📋 Visão geral</NuxtLink>
        <NuxtLink class="cfg-tab" to="/gestao/cfg-jornada"
          >🛤 Etapas da jornada</NuxtLink
        >
        <span class="cfg-tab" style="opacity: 0.45; pointer-events: none"
          >📲 Integrações</span
        >
        <span class="cfg-tab" style="opacity: 0.45; pointer-events: none"
          >🔔 Alertas</span
        >
        <span class="cfg-tab" style="opacity: 0.45; pointer-events: none"
          >💳 Plano e cobrança</span
        >
      </nav>

      <div class="card">
        <div class="card-hd">
          <div>
            <div class="card-title">🛤 Fluxo da jornada</div>
            <div class="card-sub">Clique em uma etapa para configurar</div>
          </div>
        </div>
        <div
          class="j-flow"
          style="
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
            gap: 0;
            padding: 18px;
          "
        >
          <div
            v-for="s in data.steps"
            :key="s.id"
            class="j-step"
            :class="{ sel: s.id === selected }"
            @click="selected = s.id"
          >
            <div class="j-step-num">ETAPA {{ s.position }}</div>
            <div class="j-step-ic">{{ s.icon || "•" }}</div>
            <div class="j-step-name">{{ s.title }}</div>
            <div class="j-step-meta">
              {{ (data.itemsByStep[s.id] || []).length }} itens
              {{
                (data.itemsByStep[s.id] || []).filter((i) => i.is_required)
                  .length
              }}
              obrig.
            </div>
          </div>
        </div>
      </div>

      <div
        v-if="selStep"
        class="g21"
        style="display: grid; grid-template-columns: 2fr 1fr; gap: 14px"
      >
        <div class="card">
          <div class="card-hd">
            <div>
              <div class="card-title">Itens — {{ selStep.title }}</div>
            </div>
            <div style="display: flex; gap: 6px; flex-wrap: wrap">
              <button
                class="btn-sm"
                type="button"
                @click="removeStep(selStep.id)"
              >
                Remover etapa
              </button>
            </div>
          </div>
          <div
            v-for="it in data.itemsByStep[selStep.id] || []"
            :key="it.id"
            class="det-row"
            style="
              display: flex;
              gap: 12px;
              padding: 14px 18px;
              border-bottom: 1px solid var(--border);
            "
          >
            <div style="flex: 1">
              <div class="det-name">{{ it.label }}</div>
              <div class="det-meta">
                {{ it.type }}{{ it.is_required ? " · Obrigatório" : ""
                }}{{ it.is_active ? "" : " · inativo" }}
              </div>
            </div>
            <span class="badge" :class="it.is_active ? 'pos' : 'neutral'">{{
              it.is_active ? "Ativo" : "Inativo"
            }}</span>
            <div style="display: flex; gap: 4px; align-items: center">
              <button class="btn-sm" type="button" @click="toggleItem(it)">
                {{ it.is_active ? "off" : "on" }}
              </button>
              <button class="btn-sm" type="button" @click="removeItem(it.id)">
                🗑
              </button>
            </div>
          </div>
          <div
            style="
              padding: 14px 18px;
              display: flex;
              flex-direction: column;
              gap: 8px;
            "
          >
            <div>
              <div
                class="field-lb"
                style="
                  font-size: 11px;
                  color: var(--muted);
                  text-transform: uppercase;
                "
              >
                Novo item
              </div>
              <div style="display: flex; gap: 6px; flex-wrap: wrap">
                <input
                  v-model="newItem.label"
                  class="field-in"
                  style="flex: 1"
                  placeholder="Pergunta"
                />
                <select
                  v-model="newItem.type"
                  class="tweak-select"
                  style="font-size: 13px; padding: 8px 10px"
                >
                  <option value="stars_5">Estrelas 1–5</option>
                  <option value="boolean">Sim/não</option>
                  <option value="nps_0_10">NPS 0–10</option>
                  <option value="text">Texto</option>
                </select>
                <label
                  style="
                    font-size: 12px;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    color: var(--mid);
                  "
                >
                  <input v-model="newItem.isRequired" type="checkbox" />
                  Obrigatório
                </label>
                <button class="btn-sm btn-dark" type="button" @click="addItem">
                  + Item
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-hd">
            <div class="card-title">⚙️ Configurações da etapa</div>
          </div>
          <div class="field-grp" style="padding: 14px 18px">
            <div
              class="field-lb"
              style="
                font-size: 11px;
                color: var(--muted);
                text-transform: uppercase;
              "
            >
              Nome
            </div>
            <input v-model="edit.title" class="field-in" @change="saveStep" />
          </div>
          <div class="field-grp" style="padding: 14px 18px">
            <div
              class="field-lb"
              style="
                font-size: 11px;
                color: var(--muted);
                text-transform: uppercase;
              "
            >
              Descrição
            </div>
            <input
              v-model="edit.description"
              class="field-in"
              @change="saveStep"
            />
          </div>
          <div class="field-grp" style="padding: 14px 18px">
            <div
              class="field-lb"
              style="
                font-size: 11px;
                color: var(--muted);
                text-transform: uppercase;
              "
            >
              Peso (0–100)
            </div>
            <input
              v-model.number="edit.weight"
              class="field-in"
              type="number"
              min="0"
              max="100"
              @change="saveStep"
            />
          </div>
        </div>
      </div>

      <div class="card" style="padding: 16px; margin-top: 14px">
        <div class="card-title" style="margin-bottom: 8px">+ Nova etapa</div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap">
          <input
            v-model="newStep.title"
            class="field-in"
            style="min-width: 200px"
            placeholder="Nome da etapa"
          />
          <input
            v-model="newStep.icon"
            class="field-in"
            style="width: 100px"
            placeholder="Ícone"
          />
          <button class="btn-sm btn-dark" type="button" @click="addStep">
            + Etapa
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ManagerHeader from "~/components/manager/ManagerHeader.vue";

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
const headerHealth = computed(() => Math.round(dash.value?.health ?? 0));
const headerStatus = computed(() => dash.value?.status ?? "alert");

const { data, refresh } = await useFetch("/api/manager/journey", {
  credentials: "include",
});
const selected = ref<string>("");
const selStep = computed(
  () => data.value?.steps.find((s) => s.id === selected.value) ?? null,
);
const edit = reactive({ title: "", description: "", weight: 0 });
const newItem = reactive({ label: "", type: "stars_5", isRequired: true });
const newStep = reactive({ title: "", icon: "✨" });

watch(
  () => selStep.value,
  (s) => {
    if (!s) {
      return;
    }
    edit.title = s.title;
    edit.description = s.description ?? "";
    edit.weight = s.weight_percent;
  },
  { immediate: true },
);

onMounted(() => {
  if (data.value && data.value.steps[0] && !selected.value) {
    selected.value = data.value.steps[0].id;
  }
});
watch(
  data,
  (d) => {
    if (d && d.steps[0] && !selected.value) {
      selected.value = d.steps[0].id;
    }
  },
  { immediate: true },
);

async function saveStep(): Promise<void> {
  if (!selStep.value) {
    return;
  }
  await $fetch(`/api/manager/steps/${selStep.value.id}`, {
    method: "PATCH",
    body: {
      title: edit.title,
      description: edit.description,
      weightPercent: edit.weight,
    },
    credentials: "include",
  });
  await refresh();
}

async function addItem(): Promise<void> {
  if (!selStep.value) {
    return;
  }
  if (!newItem.label.trim()) {
    return;
  }
  await $fetch("/api/manager/items", {
    method: "POST",
    body: {
      stepId: selStep.value.id,
      label: newItem.label.trim(),
      type: newItem.type,
      isRequired: newItem.isRequired,
    },
    credentials: "include",
  });
  newItem.label = "";
  await refresh();
}

async function toggleItem(it: {
  id: string;
  is_active: boolean;
}): Promise<void> {
  await $fetch(`/api/manager/items/${it.id}`, {
    method: "PATCH",
    body: { isActive: !it.is_active },
    credentials: "include",
  });
  await refresh();
}

async function removeItem(id: string): Promise<void> {
  await $fetch(`/api/manager/items/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  await refresh();
}

async function removeStep(id: string): Promise<void> {
  if (!window.confirm("Remover etapa?")) {
    return;
  }
  await $fetch(`/api/manager/steps/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  selected.value = "";
  await refresh();
}

async function addStep(): Promise<void> {
  if (!newStep.title.trim()) {
    return;
  }
  await $fetch("/api/manager/steps", {
    method: "POST",
    body: {
      title: newStep.title.trim(),
      icon: newStep.icon || null,
      weightPercent: 5,
    },
    credentials: "include",
  });
  newStep.title = "";
  await refresh();
}
</script>

<style>
.crumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--muted);
  margin-bottom: 10px;
}
.crumb a {
  color: var(--muted);
  text-decoration: none;
}
.crumb a:hover {
  color: var(--gold);
}
.cfg-tabs {
  display: flex;
  gap: 0;
  border-bottom: 1px solid var(--border);
  margin-bottom: 18px;
  overflow-x: auto;
}
.cfg-tab {
  padding: 11px 16px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  border-bottom: 2px solid transparent;
  text-decoration: none;
  white-space: nowrap;
}
.cfg-tab:hover {
  color: var(--dark);
}
.j-flow .j-step {
  padding: 14px 12px;
  border-right: 1px solid var(--border);
  position: relative;
  cursor: pointer;
}
.j-flow .j-step:last-child {
  border-right: none;
}
.j-flow .j-step.sel {
  background: var(--gold-light);
}
.j-step-num {
  font-size: 10px;
  font-weight: 700;
  color: var(--muted);
  margin-bottom: 4px;
}
.j-step-ic {
  font-size: 24px;
  margin-bottom: 8px;
}
.j-step-name {
  font-size: 13px;
  font-weight: 800;
}
.j-step-meta {
  font-size: 10px;
  color: var(--muted);
  margin-top: 4px;
}
.det-name {
  font-size: 13px;
  font-weight: 600;
}
.det-meta {
  font-size: 11px;
  color: var(--muted);
}
.field-lb,
.field-in {
  font-family: "Rethink Sans", system-ui, sans-serif;
}
.field-in {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 13px;
}
.field-lb {
  display: block;
  margin-bottom: 6px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--muted);
  letter-spacing: 0.06em;
}
.field-grp {
  padding: 0 0 6px 0;
}
</style>
