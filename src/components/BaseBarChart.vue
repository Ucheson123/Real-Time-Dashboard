<script setup lang="ts">
import { computed } from 'vue'

// 1. Instead of importing the store, it accepts data and colors as Props
const props = defineProps<{
  title: string
  dataPoints: number[]
  timestamps: string[]
  barColor: string
}>()

const chartOptions = computed(() => {
  return {
    tooltip: { trigger: 'axis', backgroundColor: '#0f172a', textStyle: { color: '#cbd5e1' } },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
    xAxis: { type: 'category', data: props.timestamps, axisLabel: { color: '#64748b' } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#1e293b' } } },
    series: [
      {
        name: props.title,
        type: 'bar',
        data: props.dataPoints,
        itemStyle: { color: props.barColor, borderRadius: [4, 4, 0, 0] }
      }
    ]
  }
})
</script>

<template>
  <div class="h-full w-full">
    <v-chart class="h-full w-full" :option="chartOptions" autoresize />
  </div>
</template>