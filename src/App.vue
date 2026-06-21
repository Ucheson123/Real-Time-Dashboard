<script setup lang="ts">
import { computed, onMounted } from 'vue' // Import onMounted
import { useDashboardStore } from './stores/dashboard'
import { useIntervalFn } from '@vueuse/core'

import BaseInteractiveChart from './components/BaseInteractiveChart.vue'
import BaseBarChart from './components/BaseBarChart.vue'
import BaseLineChart from './components/BaseLineChart.vue'
import ActivityFeed from './components/ActivityFeed.vue'

const store = useDashboardStore()

// Trigger the initial "Loading" sequence when the app boots
onMounted(() => {
  store.connect()
})

const simulateDataStream = () => {
  if (store.connectionStatus !== 'connected') return;
  
  // Occasionally mock a malformed payload (1% chance) to prove the validator works
  if (Math.random() < 0.01) {
    store.appendData({ brokenData: "This should be rejected" })
    return;
  }

  store.appendData({
    timestamp: Date.now(),
    cpuUsage: Math.floor(Math.random() * 40) + 30,
    memoryUsage: Math.floor(Math.random() * 30) + 40,
    activeConnections: Math.floor(Math.random() * 500) + 1000
  })
}

useIntervalFn(simulateDataStream, 1000)

const timestamps = computed(() => store.streamData.map(d => new Date(d.timestamp).toLocaleTimeString()))
const cpuData = computed(() => store.streamData.map(d => d.cpuUsage))
const memoryData = computed(() => store.streamData.map(d => d.memoryUsage))
const connectionsData = computed(() => store.streamData.map(d => d.activeConnections))
</script>

<template>
  <div class="min-h-screen p-6 flex flex-col gap-6">
    
    <header class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
      <div class="flex items-center gap-4">
        <h1 class="text-2xl sm:text-3xl font-bold text-accent">Real-Time Analytics</h1>
        
        <div class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border flex items-center gap-2"
          :class="{
            'bg-green-500/10 text-green-400 border-green-500/20': store.connectionStatus === 'connected',
            'bg-yellow-500/10 text-yellow-400 border-yellow-500/20 animate-pulse': store.connectionStatus === 'connecting' || store.connectionStatus === 'reconnecting',
            'bg-red-500/10 text-red-400 border-red-500/20': store.connectionStatus === 'error',
            'bg-slate-500/10 text-slate-400 border-slate-500/20': store.connectionStatus === 'paused'
          }"
        >
          <span v-if="store.connectionStatus === 'connecting' || store.connectionStatus === 'reconnecting'" class="w-2 h-2 rounded-full bg-yellow-400"></span>
          <span v-else-if="store.connectionStatus === 'connected'" class="w-2 h-2 rounded-full bg-green-400"></span>
          <span v-else-if="store.connectionStatus === 'error'" class="w-2 h-2 rounded-full bg-red-400"></span>
          {{ store.connectionStatus }}
        </div>
      </div>

      <div class="flex items-center gap-3">
        <button 
          @click="store.simulateError"
          class="text-xs text-slate-500 hover:text-red-400 transition-colors underline decoration-dotted"
        >
          Test Reconnect Drop
        </button>

        <button 
          @click="store.toggleStream"
          class="bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg transition-colors cursor-pointer text-sm sm:text-base whitespace-nowrap disabled:opacity-50"
          :disabled="store.connectionStatus === 'connecting' || store.connectionStatus === 'reconnecting'"
        >
          {{ store.connectionStatus === 'paused' ? 'Resume Stream' : 'Pause Stream' }}
        </button>
      </div>
    </header>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2">
        <BaseInteractiveChart 
          :timestamps="timestamps"
          :cpuData="cpuData"
          :memoryData="memoryData"
        />
      </div>
      <div class="bg-card border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col items-center justify-center min-h-75">
        <h2 class="text-lg font-semibold mb-2 text-slate-400">Current CPU Load</h2>
        <p class="text-8xl font-bold text-accent">
          {{ store.latestMetric?.cpuUsage || 0 }}%
        </p>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-card border border-slate-800 p-6 rounded-2xl shadow-xl h-87.5 flex flex-col">
        <h2 class="text-lg font-semibold mb-4 text-slate-300">Active Connections</h2>
        <div class="flex-1 min-h-0 w-full">
          <BaseBarChart
            title="Connections"
            :dataPoints="connectionsData"
            :timestamps="timestamps"
            barColor="#8b5cf6"
          />
        </div>
      </div>

      <div class="bg-card border border-slate-800 p-6 rounded-2xl shadow-xl h-87.5 flex flex-col">
        <h2 class="text-lg font-semibold mb-4 text-slate-300">Memory Allocation</h2>
        <div class="flex-1 min-h-0 w-full">
          <BaseLineChart
            seriesName="Memory %"
            :dataPoints="memoryData"
            :timestamps="timestamps"
            lineColor="#10b981"
            :isSmooth="false"
          />
        </div>
      </div>
    </div>

    <div class="w-full">
      <ActivityFeed />
    </div>
    
  </div>
</template>