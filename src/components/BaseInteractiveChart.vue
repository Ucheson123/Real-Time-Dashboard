<script setup lang="ts">
import { ref, computed } from 'vue'

// I accept raw arrays instead of calling the global store
const props = defineProps<{
  timestamps: string[]
  cpuData: number[]
  memoryData: number[]
}>()

const selectedTimeRange = ref(30)
const selectedChartType = ref<'line' | 'bar' | 'scatter'>('line')

const chartOptions = computed(() => {
  // I slice the incoming props based on the user's dropdown selection
  const times = props.timestamps.slice(-selectedTimeRange.value)
  const cpu = props.cpuData.slice(-selectedTimeRange.value)
  const mem = props.memoryData.slice(-selectedTimeRange.value)

  return {
    tooltip: { trigger: 'axis', backgroundColor: '#0f172a', textStyle: { color: '#cbd5e1' } },
    legend: { data: ['CPU Usage', 'Memory Usage'], textStyle: { color: '#cbd5e1' }, top: 0 },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
    xAxis: { type: 'category', data: times, axisLabel: { color: '#64748b' } },
    yAxis: { type: 'value', max: 100, splitLine: { lineStyle: { color: '#1e293b' } } },
    series: [
      {
        name: 'CPU Usage',
        type: selectedChartType.value,
        smooth: true,
        data: cpu,
        itemStyle: { color: '#38bdf8' },
        lineStyle: { color: '#38bdf8', width: 2 }
      },
      {
        name: 'Memory Usage',
        type: selectedChartType.value,
        smooth: true,
        data: mem,
        itemStyle: { color: '#10b981' },
        lineStyle: { color: '#10b981', width: 2 }
      }
    ]
  }
})
</script>

<template>
  <div class="bg-card border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col h-[400px]">
    <div class="flex flex-wrap justify-between items-center mb-4 gap-4 border-b border-slate-700 pb-4">
      <h2 class="text-lg font-semibold text-slate-300">Interactive Telemetry Explorer</h2>
      <div class="flex gap-4">
        <select v-model="selectedTimeRange" class="bg-slate-900 border border-slate-700 text-slate-300 text-sm rounded-lg p-2 cursor-pointer">
          <option :value="15">Last 15 seconds</option>
          <option :value="30">Last 30 seconds</option>
          <option :value="60">Last 1 minute</option>
        </select>
        <select v-model="selectedChartType" class="bg-slate-900 border border-slate-700 text-slate-300 text-sm rounded-lg p-2 cursor-pointer">
          <option value="line">Line Chart</option>
          <option value="bar">Bar Chart</option>
          <option value="scatter">Scatter Plot</option>
        </select>
      </div>
    </div>
    <div class="flex-1 w-full min-h-0">
      <v-chart class="h-full w-full" :option="chartOptions" autoresize />
    </div>
  </div>
</template>