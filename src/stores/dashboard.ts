import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { useThrottleFn } from '@vueuse/core';

export interface MetricPayload {
  timestamp: number;
  cpuUsage: number;
  memoryUsage: number;
  activeConnections: number;
}

export type ConnectionStatus = 'connecting' | 'connected' | 'reconnecting' | 'error' | 'paused';

export const useDashboardStore = defineStore('dashboard', () => {
  const streamData = ref<MetricPayload[]>([]);
  // 1. I added a detailed connection state instead of just a boolean
  const connectionStatus = ref<ConnectionStatus>('connecting');
  const isStreaming = computed(() => connectionStatus.value === 'connected');

  const latestMetric = computed(() => {
    return streamData.value[streamData.value.length - 1] || null;
  });

  const _processData = (payload: MetricPayload) => {
    streamData.value.push(payload);
    if (streamData.value.length > 150) {
      streamData.value.shift();
    }
  };

  // 2. I added Payload Validation. If the data is malformed, reject it safely!
  const isValidPayload = (data: any): data is MetricPayload => {
    return (
      data &&
      typeof data.timestamp === 'number' &&
      typeof data.cpuUsage === 'number' &&
      typeof data.memoryUsage === 'number' &&
      typeof data.activeConnections === 'number'
    );
  };

  const appendData = useThrottleFn((payload: any) => {
    if (connectionStatus.value !== 'connected') return;

    // Requirement: Handle malformed data without crashing the UI
    if (!isValidPayload(payload)) {
      console.warn('⚠️ Rejected malformed telemetry payload:', payload);
      return; 
    }

    _processData(payload);
  }, 250);

  // 3. I built a mocked connection flow (Loading -> Connected -> Error -> Reconnect)
  const connect = () => {
    connectionStatus.value = 'connecting';
    
    // Simulate network delay
    setTimeout(() => {
      connectionStatus.value = 'connected';
    }, 1500);
  };

  const toggleStream = () => {
    connectionStatus.value = connectionStatus.value === 'paused' ? 'connected' : 'paused';
  };

  // Requirement: Handle connection failures & reconnect attempts
  const simulateError = () => {
    connectionStatus.value = 'error';
    console.error('WebSocket connection lost. Attempting to reconnect...');
    
    // Auto-reconnect after 3 seconds
    setTimeout(() => {
      connectionStatus.value = 'reconnecting';
      setTimeout(() => {
        connectionStatus.value = 'connected';
      }, 2000);
    }, 3000);
  };

  return { 
    streamData, 
    connectionStatus, 
    isStreaming, 
    latestMetric, 
    appendData, 
    toggleStream, 
    connect,
    simulateError
  };
});