<script setup lang="ts">
import { computed } from 'vue'

// I explicitly define the data this chart needs to function
const props = defineProps<{
  seriesName: string
  dataPoints: number[]
  timestamps: string[]
  lineColor: string
  isSmooth?: boolean
}>()

const chartOptions = computed(() => {
  return {
    tooltip: { trigger: 'axis', backgroundColor: '#0f172a', textStyle: { color: '#cbd5e1' } },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
    xAxis: { type: 'category', data: props.timestamps, axisLabel: { color: '#64748b' } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#1e293b' } } },
    series: [
      {
        name: props.seriesName,
        type: 'line',
        smooth: props.isSmooth || false,
        showSymbol: false,
        data: props.dataPoints,
        lineStyle: { color: props.lineColor, width: 2 },
        itemStyle: { color: props.lineColor }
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