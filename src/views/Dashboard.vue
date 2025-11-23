<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
    <!-- 側邊欄 -->
    <aside 
      class="fixed top-0 left-0 z-40 w-64 h-screen transition-transform"
      :class="{ '-translate-x-full': !sidebarOpen }"
    >
      <div class="h-full px-3 py-4 overflow-y-auto bg-dashboard-primary-900/90 backdrop-blur-sm border-r border-dashboard-primary-700/50">
        <!-- Logo -->
        <div class="flex items-center mb-8 px-2">
          <svg class="w-8 h-8 text-dashboard-primary-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
          </svg>
          <h1 class="text-lg font-bold text-white">戰情室監控</h1>
        </div>

        <!-- 導航選單 -->
        <ul class="space-y-2 font-medium">
          <li>
            <a
              href="#"
              @click.prevent="currentView = 'overview'"
              :class="currentView === 'overview' ? 'bg-dashboard-primary-700 text-white' : 'text-dashboard-primary-200 hover:bg-dashboard-primary-800'"
              class="flex items-center p-2 rounded-lg transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
              </svg>
              <span class="ml-3">總覽儀表板</span>
            </a>
          </li>
          <li>
            <a
              href="#"
              @click.prevent="currentView = 'map-editor'"
              :class="currentView === 'map-editor' ? 'bg-dashboard-primary-700 text-white' : 'text-dashboard-primary-200 hover:bg-dashboard-primary-800'"
              class="flex items-center p-2 rounded-lg transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"/>
              </svg>
              <span class="ml-3">地圖編輯器</span>
            </a>
          </li>
          <li>
            <a
              href="#"
              @click.prevent="currentView = 'systems'"
              :class="currentView === 'systems' ? 'bg-dashboard-primary-700 text-white' : 'text-dashboard-primary-200 hover:bg-dashboard-primary-800'"
              class="flex items-center p-2 rounded-lg transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"/>
              </svg>
              <span class="ml-3">系統管理</span>
            </a>
          </li>
          <li>
            <a
              href="#"
              @click.prevent="currentView = 'analytics'"
              :class="currentView === 'analytics' ? 'bg-dashboard-primary-700 text-white' : 'text-dashboard-primary-200 hover:bg-dashboard-primary-800'"
              class="flex items-center p-2 rounded-lg transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
              </svg>
              <span class="ml-3">數據分析</span>
            </a>
          </li>
          <li>
            <a
              href="#"
              @click.prevent="currentView = 'settings'"
              :class="currentView === 'settings' ? 'bg-dashboard-primary-700 text-white' : 'text-dashboard-primary-200 hover:bg-dashboard-primary-800'"
              class="flex items-center p-2 rounded-lg transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
              <span class="ml-3">設定</span>
            </a>
          </li>
        </ul>

        <!-- 登出按鈕 -->
        <div class="absolute bottom-4 left-0 right-0 px-3">
          <button
            @click="handleLogout"
            class="flex items-center w-full p-2 text-dashboard-primary-200 hover:bg-dashboard-primary-800 rounded-lg transition-colors"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
            </svg>
            <span class="ml-3">登出</span>
          </button>
        </div>
      </div>
    </aside>

    <!-- 主要內容區 -->
    <div class="ml-64">
      <!-- 頂部導航欄 -->
      <nav class="bg-dashboard-primary-900/90 backdrop-blur-sm border-b border-dashboard-primary-700/50 sticky top-0 z-30">
        <div class="px-6">
          <div class="flex justify-between items-center h-16">
            <div class="flex items-center">
              <button
                @click="sidebarOpen = !sidebarOpen"
                class="p-2 rounded-lg text-dashboard-primary-200 hover:bg-dashboard-primary-800 transition-colors"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
                </svg>
              </button>
              <h2 class="ml-4 text-xl font-semibold text-white">{{ pageTitle }}</h2>
            </div>
            <div class="flex items-center space-x-4">
              <button class="p-2 rounded-lg bg-dashboard-primary-800 text-dashboard-primary-200 hover:bg-dashboard-primary-700 transition-colors relative">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
                </svg>
                <span class="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
              </button>
              <div class="flex items-center space-x-3">
                <div class="text-right">
                  <p class="text-sm font-medium text-white">{{ username }}</p>
                  <p class="text-xs text-dashboard-primary-300">管理員</p>
                </div>
                <div class="w-10 h-10 rounded-full bg-dashboard-primary-600 flex items-center justify-center text-white font-semibold">
                  {{ username.charAt(0).toUpperCase() }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <!-- 頁面內容 -->
      <main class="p-6">
        <!-- 總覽儀表板 -->
        <div v-if="currentView === 'overview'">
          <DashboardOverview />
        </div>

        <!-- 地圖編輯器 -->
        <div v-if="currentView === 'map-editor'">
          <MapEditor />
        </div>

        <!-- 系統管理 -->
        <div v-if="currentView === 'systems'">
          <div class="dashboard-widget">
            <h3 class="text-lg font-semibold mb-4">系統管理</h3>
            <DataTable 
              title="完整系統列表" 
              :data="systemsData" 
              :page-size="10"
              @view-details="handleViewDetails"
              @edit-item="handleEditItem"
              @refresh="handleRefresh"
            />
          </div>
        </div>

        <!-- 數據分析 -->
        <div v-if="currentView === 'analytics'">
          <div class="grid grid-cols-2 gap-4">
            <LineChart title="系統效能趨勢" :data="lineChartData" chart-height="300px" />
            <ColumnChart title="部門效能統計" :data="columnChartData" chart-height="300px" />
            <BarChart title="系統資源使用率" :data="barChartData" chart-height="300px" />
            <ComboChart title="業績趨勢與目標" :data="comboChartData" chart-height="300px" />
          </div>
        </div>

        <!-- 設定 -->
        <div v-if="currentView === 'settings'">
          <div class="dashboard-widget">
            <h3 class="text-lg font-semibold mb-4">系統設定</h3>
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium mb-2">系統名稱</label>
                <input type="text" value="戰情室監控中心" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-dashboard-primary-500" />
              </div>
              <div>
                <label class="block text-sm font-medium mb-2">更新頻率（秒）</label>
                <input type="number" value="30" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-dashboard-primary-500" />
              </div>
              <div>
                <label class="flex items-center">
                  <input type="checkbox" checked class="rounded border-gray-300 text-dashboard-primary-600 focus:ring-dashboard-primary-500" />
                  <span class="ml-2 text-sm">啟用自動更新</span>
                </label>
              </div>
              <button class="px-4 py-2 bg-dashboard-primary-600 text-white rounded-md hover:bg-dashboard-primary-700 transition-colors">
                儲存設定
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import DashboardOverview from '../components/DashboardOverview.vue'
import MapEditor from '../components/MapEditor.vue'
import DataTable from '../components/DataTable.vue'
import LineChart from '../components/LineChart.vue'
import ColumnChart from '../components/ColumnChart.vue'
import BarChart from '../components/BarChart.vue'
import ComboChart from '../components/ComboChart.vue'

export default {
  name: 'Dashboard',
  components: {
    DashboardOverview,
    MapEditor,
    DataTable,
    LineChart,
    ColumnChart,
    BarChart,
    ComboChart
  },
  setup() {
    const router = useRouter()
    const sidebarOpen = ref(true)
    const currentView = ref('overview')
    const username = ref(localStorage.getItem('username') || 'Admin')

    const pageTitle = computed(() => {
      const titles = {
        overview: '總覽儀表板',
        'map-editor': '地圖編輯器',
        systems: '系統管理',
        analytics: '數據分析',
        settings: '設定'
      }
      return titles[currentView.value] || '儀表板'
    })

    // 系統數據
    const systemsData = ref([
      { id: 1, name: 'Web Server 01', ip: '192.168.1.10', status: 'online', cpu: 45, memory: 62, lastSeen: '2024-11-22T10:30:00Z' },
      { id: 2, name: 'Database Server', ip: '192.168.1.20', status: 'online', cpu: 78, memory: 85, lastSeen: '2024-11-22T10:29:30Z' },
      { id: 3, name: 'API Gateway', ip: '192.168.1.30', status: 'warning', cpu: 92, memory: 76, lastSeen: '2024-11-22T10:28:45Z' },
      { id: 4, name: 'Load Balancer', ip: '192.168.1.40', status: 'online', cpu: 34, memory: 45, lastSeen: '2024-11-22T10:30:15Z' },
      { id: 5, name: 'File Server', ip: '192.168.1.50', status: 'offline', cpu: 0, memory: 0, lastSeen: '2024-11-22T09:15:22Z' },
      { id: 6, name: 'Mail Server', ip: '192.168.1.60', status: 'maintenance', cpu: 25, memory: 38, lastSeen: '2024-11-22T10:25:10Z' },
      { id: 7, name: 'Backup Server', ip: '192.168.1.70', status: 'online', cpu: 12, memory: 28, lastSeen: '2024-11-22T10:29:55Z' },
      { id: 8, name: 'Monitor Server', ip: '192.168.1.80', status: 'online', cpu: 56, memory: 67, lastSeen: '2024-11-22T10:30:05Z' }
    ])

    // 圖表數據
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

    const columnChartData = ref([
      { category: '技術部', value: 85, color: '#3b82f6' },
      { category: '營運部', value: 72, color: '#10b981' },
      { category: '行銷部', value: 68, color: '#f59e0b' },
      { category: '人資部', value: 79, color: '#ef4444' },
      { category: '財務部', value: 91, color: '#8b5cf6' },
      { category: '客服部', value: 76, color: '#06b6d4' }
    ])

    const barChartData = ref([
      { category: 'Web Server', value: 45, color: '#3b82f6' },
      { category: 'Database', value: 78, color: '#ef4444' },
      { category: 'API Gateway', value: 92, color: '#f59e0b' },
      { category: 'Load Balancer', value: 34, color: '#10b981' },
      { category: 'File Server', value: 67, color: '#8b5cf6' },
      { category: 'Mail Server', value: 25, color: '#06b6d4' }
    ])

    const comboChartData = ref([
      { month: '7月', sales: 1350, target: 1450, completion: 93 },
      { month: '8月', sales: 1580, target: 1600, completion: 99 },
      { month: '9月', sales: 1750, target: 1700, completion: 103 },
      { month: '10月', sales: 1620, target: 1650, completion: 98 },
      { month: '11月', sales: 1890, target: 1800, completion: 105 },
      { month: '12月', sales: 2100, target: 2000, completion: 105 }
    ])

    const handleLogout = () => {
      localStorage.removeItem('isLoggedIn')
      localStorage.removeItem('username')
      router.push('/login')
    }

    const handleViewDetails = (item) => {
      console.log('查看詳細:', item)
    }

    const handleEditItem = (item) => {
      console.log('編輯項目:', item)
    }

    const handleRefresh = () => {
      console.log('重新整理')
    }

    return {
      sidebarOpen,
      currentView,
      username,
      pageTitle,
      systemsData,
      lineChartData,
      columnChartData,
      barChartData,
      comboChartData,
      handleLogout,
      handleViewDetails,
      handleEditItem,
      handleRefresh
    }
  }
}
</script>
