<template>
  <div class="g2">
    <div class="card">
      <div class="card-hd">
        <div>
          <div class="card-title">Evolução do Índice</div>
          <div class="card-sub">Últimos 10 meses + meta</div>
        </div>
        <span class="badge pos">↑ Tendência positiva</span>
      </div>
      <div class="chart-box" style="height: 200px">
        <canvas ref="evolEl" />
      </div>
    </div>
    <div class="card">
      <div class="card-hd">
        <div>
          <div class="card-title">Performance por Categoria</div>
        </div>
      </div>
      <div class="chart-box" style="height: 200px">
        <canvas ref="catEl" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Chart, registerables } from "chart.js";

const props = defineProps<{
  evol: { labels: string[]; index: (number | null)[]; meta: number[] };
  cat: { labels: string[]; prev: (number | null)[]; curr: (number | null)[] };
}>();

const evolEl = ref<HTMLCanvasElement | null>(null);
const catEl = ref<HTMLCanvasElement | null>(null);

onMounted(() => {
  Chart.register(...registerables);
  const evolData = props.evol.index.map((v, i) => (v === null ? 0 : v));
  if (evolEl.value) {
    new Chart(evolEl.value, {
      type: "line",
      data: {
        labels: props.evol.labels,
        datasets: [
          {
            label: "Índice",
            data: evolData,
            borderColor: "#CEA351",
            backgroundColor: "rgba(206,163,81,0.07)",
            borderWidth: 2.5,
            fill: true,
            tension: 0.4,
          },
          {
            label: "Meta",
            data: props.evol.meta,
            borderColor: "rgba(126,155,54,0.3)",
            borderDash: [4, 4],
            borderWidth: 1.5,
            pointRadius: 0,
            fill: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { min: 0, max: 100, ticks: { callback: (v) => `${v}%` } },
        },
      },
    });
  }
  if (catEl.value) {
    new Chart(catEl.value, {
      type: "bar",
      data: {
        labels: props.cat.labels,
        datasets: [
          {
            label: "Anterior",
            data: props.cat.prev.map((x) => x ?? 0),
            backgroundColor: "rgba(206,163,81,0.28)",
            borderRadius: 4,
          },
          {
            label: "Atual",
            data: props.cat.curr.map((x) => x ?? 0),
            backgroundColor: [
              "#7E9B36",
              "#E66A63",
              "#CEA351",
              "#7E9B36",
              "#CEA351",
            ],
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom" },
        },
        scales: {
          y: { min: 0, max: 100, ticks: { callback: (v) => `${v}%` } },
        },
      },
    });
  }
});
</script>
