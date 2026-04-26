<template>
  <div class="page">
    <div class="page-hd">
      <div>
        <div class="page-title">Gestão</div>
        <div class="page-sub">Configurações da operação</div>
      </div>
    </div>
    <div class="card" style="padding: 18px">
      <div class="task-title" style="margin-bottom: 10px">Configurações</div>
      <NuxtLink
        class="task-row"
        to="/gestao/cfg-jornada"
        style="text-decoration: none; color: inherit"
      >
        <div style="flex: 1">
          <div class="task-title">🛤 Etapas da jornada</div>
          <div class="task-meta">Modelo ativo · itens por etapa</div>
        </div>
        <span style="color: var(--muted)">→</span>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: "manager", middleware: "auth" });
</script>

<style>
.task-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--dark);
}
.task-meta {
  font-size: 11px;
  color: var(--muted);
}
.task-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 18px;
  border: 1px solid var(--border);
  border-radius: 12px;
}
</style>
