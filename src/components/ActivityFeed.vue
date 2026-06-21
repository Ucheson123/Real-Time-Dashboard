<script setup lang="ts">
import { ref, computed } from 'vue'
import { useDashboardStore } from '../stores/dashboard'

const store = useDashboardStore()

const currentFilter = ref('ALL')
// 1. Add a reactive variable for the search query
const searchQuery = ref('')

const getSeverity = (cpu: number) => {
  if (cpu >= 65) return { label: 'CRITICAL', class: 'bg-red-500/20 text-red-400 border-red-500/50' }
  if (cpu >= 50) return { label: 'WARNING', class: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50' }
  return { label: 'NORMAL', class: 'bg-green-500/20 text-green-400 border-green-500/50' }
}

const filteredLogs = computed(() => {
  let logs = [...store.streamData].reverse()
  
  // 2. Filter by Severity first
  if (currentFilter.value !== 'ALL') {
    logs = logs.filter(log => getSeverity(log.cpuUsage).label === currentFilter.value)
  }
  
  // 3. Then filter by the Search Query
  if (searchQuery.value.trim() !== '') {
    const lowerCaseQuery = searchQuery.value.toLowerCase()
    logs = logs.filter(log => {
      // Allow searching by metric number (e.g., "45") or event type
      const cpuString = log.cpuUsage.toString()
      const eventType = "CPU Telemetry Update".toLowerCase()
      
      return cpuString.includes(lowerCaseQuery) || eventType.includes(lowerCaseQuery)
    })
  }
  
  return logs
})
</script>

<template>
  <div class="bg-card border border-slate-800 rounded-2xl shadow-xl flex flex-col h-96">
    
    <div class="p-6 border-b border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <h2 class="text-lg font-semibold text-slate-300">Live System Logs</h2>
      
      <div class="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="Search logs (e.g. 45)..." 
          class="bg-slate-900 border border-slate-700 text-slate-300 text-sm rounded-lg focus:ring-accent focus:border-accent block p-2 w-full sm:w-48 placeholder-slate-500"
        >
        
        <select 
          v-model="currentFilter" 
          class="bg-slate-900 border border-slate-700 text-slate-300 text-sm rounded-lg focus:ring-accent focus:border-accent block p-2 cursor-pointer w-full sm:w-auto"
        >
          <option value="ALL">All Events</option>
          <option value="NORMAL">Normal Only</option>
          <option value="WARNING">Warnings Only</option>
          <option value="CRITICAL">Critical Only</option>
        </select>
      </div>
    </div>
    
    <div class="overflow-y-auto overflow-x-auto p-0 flex-1 custom-scrollbar">
      <table class="w-full min-w-150 text-left border-collapse">
        <thead class="sticky top-0 bg-slate-900/95 backdrop-blur text-slate-400 text-sm z-10">
          <tr>
            <th class="py-3 px-6 font-medium">Timestamp</th>
            <th class="py-3 px-6 font-medium">Event Type</th>
            <th class="py-3 px-6 font-medium">Metric</th>
            <th class="py-3 px-6 font-medium">Severity</th>
          </tr>
        </thead>
        <tbody class="text-sm divide-y divide-slate-800/50">
          <tr v-for="log in filteredLogs" :key="log.timestamp" class="hover:bg-slate-800/30 transition-colors">
            <td class="py-3 px-6 text-slate-500 font-mono">{{ new Date(log.timestamp).toLocaleTimeString() }}</td>
            <td class="py-3 px-6 text-slate-300">CPU Telemetry Update</td>
            <td class="py-3 px-6 font-mono text-accent">{{ log.cpuUsage }}%</td>
            <td class="py-3 px-6">
              <span class="px-2 py-1 text-xs rounded border" :class="getSeverity(log.cpuUsage).class">
                {{ getSeverity(log.cpuUsage).label }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
      
      <div v-if="filteredLogs.length === 0" class="p-8 text-center text-slate-500 italic">
        No logs match your search or filter.
      </div>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar { width: 8px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background-color: #334155; border-radius: 10px; }
</style>