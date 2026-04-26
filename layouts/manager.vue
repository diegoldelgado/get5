<template>
  <div>
    <ManagerSidebar :active="active" />
    <div class="main">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import ManagerSidebar from "~/components/manager/ManagerSidebar.vue";

const route = useRoute();
const map: Record<string, string> = {
  "/": "painel",
  "/avaliacoes": "avaliacoes",
  "/gestao": "gestao",
  "/gestao/cfg-jornada": "gestao",
};
const active = computed(() => map[route.path] ?? "painel");
</script>
