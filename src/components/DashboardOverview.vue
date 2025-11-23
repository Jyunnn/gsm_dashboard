<template>
  <!-- 統計卡片區域 -->
  <div class="grid grid-cols-4 gap-4 mb-4">
    <div class="dashboard-widget bg-gradient-to-r from-green-500 to-green-600 text-white">
      <div class="flex items-center">
        <div class="flex-shrink-0">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
          </svg>
        </div>
        <div class="ml-4">
          <div class="text-sm opacity-75">正常系統</div>
          <div class="text-2xl font-bold">{{ stats.online }}</div>
        </div>
      </div>
    </div>
    
    <div class="dashboard-widget bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">
      <div class="flex items-center">
        <div class="flex-shrink-0">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"/>
          </svg>
        </div>
        <div class="ml-4">
          <div class="text-sm opacity-75">警告系統</div>
          <div class="text-2xl font-bold">{{ stats.warning }}</div>
        </div>
      </div>
    </div>

    <div class="dashboard-widget bg-gradient-to-r from-red-500 to-red-600 text-white">
      <div class="flex items-center">
        <div class="flex-shrink-0">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </div>
        <div class="ml-4">
          <div class="text-sm opacity-75">離線系統</div>
          <div class="text-2xl font-bold">{{ stats.offline }}</div>
        </div>
      </div>
    </div>

    <div class="dashboard-widget bg-gradient-to-r from-blue-500 to-blue-600 text-white">
      <div class="flex items-center">
        <div class="flex-shrink-0">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
          </svg>
        </div>
        <div class="ml-4">
          <div class="text-sm opacity-75">總流量 (GB)</div>
          <div class="text-2xl font-bold">{{ stats.totalTraffic }}</div>
        </div>
      </div>
    </div>
  </div>

  <!-- 圖表和表格區域 -->
  <div class="grid grid-cols-12 gap-4 mb-4">
    <!-- 圓餅圖 -->
    <div class="col-span-3">
      <PieChart 
        title="系統狀態分佈" 
        :data="pieChartData" 
        chart-height="240px"
      />
    </div>

    <!-- 折線圖 -->
    <div class="col-span-5">
      <LineChart 
        title="系統效能趨勢" 
        :data="lineChartData" 
        chart-height="240px"
      />
    </div>

    <!-- 數據表格 -->
    <div class="col-span-4">
      <DataTable 
        title="系統監控列表" 
        :data="tableData.slice(0, 6)" 
        :page-size="6"
        :compact="true"
        @view-details="handleViewDetails"
        @edit-item="handleEditItem"
        @refresh="handleRefresh"
      />
    </div>
  </div>

  <!-- 熱力圖區域 -->
  <div class="grid grid-cols-1 mb-4">
    <HeatMap 
      title="系統活動熱力圖" 
      :data="heatMapData" 
      chart-height="220px"
    />
  </div>

  <!-- 新增圖表區域 -->
  <div class="grid grid-cols-3 gap-4">
    <!-- 直式長條圖 -->
    <div>
      <ColumnChart 
        title="部門效能統計" 
        :data="columnChartData" 
        chart-height="240px"
      />
    </div>

    <!-- 橫式長條圖 -->
    <div>
      <BarChart 
        title="系統資源使用率" 
        :data="barChartData" 
        chart-height="240px"
      />
    </div>

    <!-- 長條折線混合圖 -->
    <div>
      <ComboChart 
        title="業績趨勢與目標" 
        :data="comboChartData" 
        chart-height="240px"
      />
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue'
import PieChart from './PieChart.vue'
import LineChart from './LineChart.vue'
import HeatMap from './HeatMap.vue'
import DataTable from './DataTable.vue'
import ColumnChart from './ColumnChart.vue'
import BarChart from './BarChart.vue'
import ComboChart from './ComboChart.vue'

export default {
  name: 'DashboardOverview',
  components: {
    PieChart,
    LineChart,
    HeatMap,
    DataTable,
    ColumnChart,
    BarChart,
    ComboChart
  },
  setup() {
    let updateInterval = null

    // 統計數據
    const stats = ref({
      online: 24,
      warning: 3,
      offline: 1,
      totalTraffic: 1247
    })

    // 圓餅圖數據
    const pieChartData = ref([
      { category: '正常', value: 65, color: '#10b981' },
      { category: '警告', value: 25, color: '#f59e0b' },
      { category: '錯誤', value: 8, color: '#ef4444' },
      { category: '離線', value: 2, color: '#6b7280' }
    ])

    // 折線圖數據
    const lineChartData = ref([
      { date: '2024-11-15', cpu: 45, memory: 62, network: 23, disk: 35 },
      { date: '2024-11-16', cpu: 52, memory: 58, network: 28, disk: 42 },
      { date: '2024-11-17', cpu: 38, memory: 65, network: 31, disk: 38 },
      { date: '2024-11-18', cpu: 63, memory: 72, network: 35, disk: 45 },
      { date: '2024-11-19', cpu: 48, memory: 55, network: 22, disk: 33 },
      { date: '2024-11-20', cpu: 71, memory: 78, network: 42, disk: 52 },
      { date: '2024-11-21', cpu: 42, memory: 48, network: 25, disk: 28 },
      { date: '2024-11-22', cpu: 55, memory: 68, network: 38, disk: 44 }
    ])

    // 熱力圖數據
    const heatMapData = ref([
      { hour: '00:00', day: '週一', value: 12 },
      { hour: '01:00', day: '週一', value: 8 },
      { hour: '02:00', day: '週一', value: 5 },
      { hour: '08:00', day: '週一', value: 88 },
      { hour: '09:00', day: '週一', value: 92 },
      { hour: '12:00', day: '週一', value: 95 }
    ])

    // 表格數據
    const tableData = ref([
      { id: 1, name: 'Web Server 01', ip: '192.168.1.10', status: 'online', cpu: 45, memory: 62, lastSeen: '2024-11-22T10:30:00Z' },
      { id: 2, name: 'Database Server', ip: '192.168.1.20', status: 'online', cpu: 78, memory: 85, lastSeen: '2024-11-22T10:29:30Z' },
      { id: 3, name: 'API Gateway', ip: '192.168.1.30', status: 'warning', cpu: 92, memory: 76, lastSeen: '2024-11-22T10:28:45Z' },
      { id: 4, name: 'Load Balancer', ip: '192.168.1.40', status: 'online', cpu: 34, memory: 45, lastSeen: '2024-11-22T10:30:15Z' },
      { id: 5, name: 'File Server', ip: '192.168.1.50', status: 'offline', cpu: 0, memory: 0, lastSeen: '2024-11-22T09:15:22Z' },
      { id: 6, name: 'Mail Server', ip: '192.168.1.60', status: 'maintenance', cpu: 25, memory: 38, lastSeen: '2024-11-22T10:25:10Z' },
      { id: 7, name: 'Backup Server', ip: '192.168.1.70', status: 'online', cpu: 12, memory: 28, lastSeen: '2024-11-22T10:29:55Z' },
      { id: 8, name: 'Monitor Server', ip: '192.168.1.80', status: 'online', cpu: 56, memory: 67, lastSeen: '2024-11-22T10:30:05Z' }
    ])

    // 直式長條圖數據
    const columnChartData = ref([
      { category: '技術部', value: 85, color: '#3b82f6' },
      { category: '營運部', value: 72, color: '#10b981' },
      { category: '行銷部', value: 68, color: '#f59e0b' },
      { category: '人資部', value: 79, color: '#ef4444' },
      { category: '財務部', value: 91, color: '#8b5cf6' },
      { category: '客服部', value: 76, color: '#06b6d4' }
    ])

    // 橫式長條圖數據
    const barChartData = ref([
      { category: 'Web Server', value: 45, color: '#3b82f6' },
      { category: 'Database', value: 78, color: '#ef4444' },
      { category: 'API Gateway', value: 92, color: '#f59e0b' },
      { category: 'Load Balancer', value: 34, color: '#10b981' },
      { category: 'File Server', value: 67, color: '#8b5cf6' },
      { category: 'Mail Server', value: 25, color: '#06b6d4' }
    ])

    // 混合圖數據
    const comboChartData = ref([
      { month: '7月', sales: 1350, target: 1450, completion: 93 },
      { month: '8月', sales: 1580, target: 1600, completion: 99 },
      { month: '9月', sales: 1750, target: 1700, completion: 103 },
      { month: '10月', sales: 1620, target: 1650, completion: 98 },
      { month: '11月', sales: 1890, target: 1800, completion: 105 },
      { month: '12月', sales: 2100, target: 2000, completion: 105 }
    ])

    const handleViewDetails = (item) => {
      console.log('查看詳細資訊:', item)
    }

    const handleEditItem = (item) => {
      console.log('編輯項目:', item)
    }

    const handleRefresh = () => {
      console.log('重新整理數據')
    }

    // 模擬即時數據更新
    const simulateDataUpdate = () => {
      stats.value.online = 20 + Math.floor(Math.random() * 10)
      stats.value.warning = 1 + Math.floor(Math.random() * 5)
      stats.value.offline = Math.floor(Math.random() * 3)
      stats.value.totalTraffic = 1200 + Math.floor(Math.random() * 200)
    }

    onMounted(() => {
      updateInterval = setInterval(simulateDataUpdate, 30000)
    })

    onUnmounted(() => {
      if (updateInterval) {
        clearInterval(updateInterval)
      }
    })

    return {
      stats,
      pieChartData,
      lineChartData,
      heatMapData,
      tableData,
      columnChartData,
      barChartData,
      comboChartData,
      handleViewDetails,
      handleEditItem,
      handleRefresh
    }
  }
}
</script>
