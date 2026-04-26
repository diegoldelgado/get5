<template>
  <div>
    <ManagerHeader
      :company-name="companyName"
      :company-initials="companyInitials"
      :health="0"
      :delta="0"
      status="alert"
    />
    <div class="page">
      <div class="page-hd">
        <div>
          <div class="page-title">Avaliações</div>
          <div class="page-sub">
            Módulo em evolução — use o painel e o fluxo móvel para novas
            respostas.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ManagerHeader from "~/components/manager/ManagerHeader.vue";
definePageMeta({ layout: "manager", middleware: "auth" });
const { data: me } = await useFetch("/api/auth/me", { credentials: "include" });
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
</script>
