V<template>
  <div class="dashboard-widget">
    <div class="dashboard-header">
      <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h2z"/>
      </svg>
      {{ title }}
    </div>
    
    <!-- 搜尋和篩選區域 -->
    <div v-if="!compact" class="mb-4 flex flex-col sm:flex-row gap-4">
      <div class="flex-1">
        <input 
          v-model="searchTerm" 
          type="text" 
          placeholder="搜尋系統名稱或IP..."
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-dashboard-primary-500 focus:border-dashboard-primary-500"
        >
      </div>
      <div class="flex gap-2">
        <select 
          v-model="statusFilter" 
          class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-dashboard-primary-500 focus:border-dashboard-primary-500"
        >
          <option value="">所有狀態</option>
          <option value="online">線上</option>
          <option value="warning">警告</option>
          <option value="offline">離線</option>
          <option value="maintenance">維護中</option>
        </select>
        <button 
          @click="refreshData"
          class="px-4 py-2 bg-dashboard-primary-600 text-white rounded-md hover:bg-dashboard-primary-700 focus:outline-none focus:ring-2 focus:ring-dashboard-primary-500 transition-colors"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
          </svg>
        </button>
      </div>
    </div>
    <!-- 緊密模式的簡化控制 -->
    <div v-else class="mb-2 flex gap-2">
      <select 
        v-model="statusFilter" 
        class="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-dashboard-primary-500"
      >
        <option value="">所有</option>
        <option value="online">線上</option>
        <option value="warning">警告</option>
        <option value="offline">離線</option>
      </select>
      <button 
        @click="refreshData"
        class="px-2 py-1 text-sm bg-dashboard-primary-600 text-white rounded hover:bg-dashboard-primary-700 transition-colors"
      >
        更新
      </button>
    </div>

    <!-- 表格區域 -->
    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th 
              v-for="column in columns" 
              :key="column.key"
              @click="sortBy(column.key)"
              :class="compact ? 'px-2 py-1 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors' : 'px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors'"
            >
              <div class="flex items-center">
                {{ column.label }}
                <svg 
                  v-if="sortKey === column.key" 
                  class="w-4 h-4 ml-1"
                  :class="{ 'transform rotate-180': sortOrder === 'desc' }"
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"/>
                </svg>
              </div>
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr 
            v-for="(item, index) in paginatedData" 
            :key="item.id"
            class="hover:bg-gray-50 transition-colors"
            :class="{ 'bg-blue-50': index % 2 === 0 }"
          >
            <td :class="compact ? 'px-2 py-2 whitespace-nowrap text-xs font-medium text-gray-900' : 'px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900'">
              {{ item.name }}
            </td>
            <td :class="compact ? 'px-2 py-2 whitespace-nowrap text-xs text-gray-500' : 'px-6 py-4 whitespace-nowrap text-sm text-gray-500'">
              {{ item.ip }}
            </td>
            <td :class="compact ? 'px-2 py-2 whitespace-nowrap' : 'px-6 py-4 whitespace-nowrap'">
              <span 
                class="status-indicator"
                :class="getStatusClass(item.status)"
              >
                {{ getStatusText(item.status) }}
              </span>
            </td>
            <td :class="compact ? 'px-2 py-2 whitespace-nowrap text-xs text-gray-500' : 'px-6 py-4 whitespace-nowrap text-sm text-gray-500'">
              <div class="flex items-center">
                <div :class="compact ? 'w-8 bg-gray-200 rounded-full h-1 mr-1' : 'w-16 bg-gray-200 rounded-full h-2 mr-2'">
                  <div 
                    :class="[(compact ? 'h-1' : 'h-2'), 'rounded-full', getCpuBarColor(item.cpu)]"
                    :style="{ width: item.cpu + '%' }"
                  ></div>
                </div>
                <span :class="compact ? 'text-xs' : ''">{{ item.cpu }}%</span>
              </div>
            </td>
            <td :class="compact ? 'px-2 py-2 whitespace-nowrap text-xs text-gray-500' : 'px-6 py-4 whitespace-nowrap text-sm text-gray-500'">
              <div class="flex items-center">
                <div :class="compact ? 'w-8 bg-gray-200 rounded-full h-1 mr-1' : 'w-16 bg-gray-200 rounded-full h-2 mr-2'">
                  <div 
                    :class="[(compact ? 'h-1' : 'h-2'), 'rounded-full', getMemoryBarColor(item.memory)]"
                    :style="{ width: item.memory + '%' }"
                  ></div>
                </div>
                <span :class="compact ? 'text-xs' : ''">{{ item.memory }}%</span>
              </div>
            </td>
            <td v-if="!compact" :class="compact ? 'px-2 py-2 whitespace-nowrap text-xs text-gray-500' : 'px-6 py-4 whitespace-nowrap text-sm text-gray-500'">
              {{ formatLastSeen(item.lastSeen) }}
            </td>
            <td :class="compact ? 'px-2 py-2 whitespace-nowrap text-right text-xs font-medium' : 'px-6 py-4 whitespace-nowrap text-right text-sm font-medium'">
              <button 
                @click="viewDetails(item)"
                :class="compact ? 'text-dashboard-primary-600 hover:text-dashboard-primary-900 text-xs' : 'text-dashboard-primary-600 hover:text-dashboard-primary-900 mr-3'"
              >
                {{ compact ? '查看' : '詳細' }}
              </button>
              <button 
                v-if="!compact"
                @click="editItem(item)"
                class="text-indigo-600 hover:text-indigo-900"
              >
                編輯
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 分頁控制 -->
    <div v-if="!compact" class="flex items-center justify-between mt-6">
      <div class="text-sm text-gray-700">
        顯示第 {{ ((currentPage - 1) * pageSize) + 1 }} 到 {{ Math.min(currentPage * pageSize, filteredData.length) }} 項，共 {{ filteredData.length }} 項
      </div>
      <div class="flex items-center space-x-2">
        <button 
          @click="previousPage"
          :disabled="currentPage === 1"
          class="px-3 py-1 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
        >
          上一頁
        </button>
        <span class="text-sm text-gray-700">
          {{ currentPage }} / {{ totalPages }}
        </span>
        <button 
          @click="nextPage"
          :disabled="currentPage === totalPages"
          class="px-3 py-1 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
        >
          下一頁
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'

export default {
  name: 'DataTable',
  props: {
    title: {
      type: String,
      default: '系統監控列表'
    },
    data: {
      type: Array,
      default: () => [
        { id: 1, name: 'Web Server 01', ip: '192.168.1.10', status: 'online', cpu: 45, memory: 62, lastSeen: '2024-01-22T10:30:00Z' },
        { id: 2, name: 'Database Server', ip: '192.168.1.20', status: 'online', cpu: 78, memory: 85, lastSeen: '2024-01-22T10:29:30Z' },
        { id: 3, name: 'API Gateway', ip: '192.168.1.30', status: 'warning', cpu: 92, memory: 76, lastSeen: '2024-01-22T10:28:45Z' },
        { id: 4, name: 'Load Balancer', ip: '192.168.1.40', status: 'online', cpu: 34, memory: 45, lastSeen: '2024-01-22T10:30:15Z' },
        { id: 5, name: 'File Server', ip: '192.168.1.50', status: 'offline', cpu: 0, memory: 0, lastSeen: '2024-01-22T09:15:22Z' },
        { id: 6, name: 'Mail Server', ip: '192.168.1.60', status: 'maintenance', cpu: 25, memory: 38, lastSeen: '2024-01-22T10:25:10Z' },
        { id: 7, name: 'Backup Server', ip: '192.168.1.70', status: 'online', cpu: 12, memory: 28, lastSeen: '2024-01-22T10:29:55Z' },
        { id: 8, name: 'Monitor Server', ip: '192.168.1.80', status: 'online', cpu: 56, memory: 67, lastSeen: '2024-01-22T10:30:05Z' }
      ]
    },
    pageSize: {
      type: Number,
      default: 10
    },
    compact: {
      type: Boolean,
      default: false
    }
  },
  emits: ['view-details', 'edit-item', 'refresh'],
  setup(props, { emit }) {
    const searchTerm = ref('')
    const statusFilter = ref('')
    const sortKey = ref('name')
    const sortOrder = ref('asc')
    const currentPage = ref(1)

    const columns = computed(() => {
      if (props.compact) {
        return [
          { key: 'name', label: '系統' },
          { key: 'ip', label: 'IP' },
          { key: 'status', label: '狀態' },
          { key: 'cpu', label: 'CPU' },
          { key: 'memory', label: '記憶體' },
          { key: 'actions', label: '操作' }
        ]
      } else {
        return [
          { key: 'name', label: '系統名稱' },
          { key: 'ip', label: 'IP 位址' },
          { key: 'status', label: '狀態' },
          { key: 'cpu', label: 'CPU' },
          { key: 'memory', label: '記憶體' },
          { key: 'lastSeen', label: '最後回應' },
          { key: 'actions', label: '操作' }
        ]
      }
    })

    const filteredData = computed(() => {
      let filtered = props.data

      // 搜尋篩選
      if (searchTerm.value) {
        const term = searchTerm.value.toLowerCase()
        filtered = filtered.filter(item =>
          item.name.toLowerCase().includes(term) ||
          item.ip.toLowerCase().includes(term)
        )
      }

      // 狀態篩選
      if (statusFilter.value) {
        filtered = filtered.filter(item => item.status === statusFilter.value)
      }

      // 排序
      if (sortKey.value) {
        filtered.sort((a, b) => {
          let aVal = a[sortKey.value]
          let bVal = b[sortKey.value]

          if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase()
            bVal = bVal.toLowerCase()
          }

          if (sortOrder.value === 'asc') {
            return aVal < bVal ? -1 : aVal > bVal ? 1 : 0
          } else {
            return aVal > bVal ? -1 : aVal < bVal ? 1 : 0
          }
        })
      }

      return filtered
    })

    const totalPages = computed(() => {
      return Math.ceil(filteredData.value.length / props.pageSize)
    })

    const paginatedData = computed(() => {
      const start = (currentPage.value - 1) * props.pageSize
      const end = start + props.pageSize
      return filteredData.value.slice(start, end)
    })

    const sortBy = (key) => {
      if (sortKey.value === key) {
        sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
      } else {
        sortKey.value = key
        sortOrder.value = 'asc'
      }
    }

    const getStatusClass = (status) => {
      const classes = {
        online: 'status-success',
        warning: 'status-warning',
        offline: 'status-error',
        maintenance: 'status-info'
      }
      return classes[status] || 'status-info'
    }

    const getStatusText = (status) => {
      const texts = {
        online: '線上',
        warning: '警告',
        offline: '離線',
        maintenance: '維護中'
      }
      return texts[status] || status
    }

    const getCpuBarColor = (cpu) => {
      if (cpu >= 80) return 'bg-red-500'
      if (cpu >= 60) return 'bg-yellow-500'
      return 'bg-green-500'
    }

    const getMemoryBarColor = (memory) => {
      if (memory >= 80) return 'bg-red-500'
      if (memory >= 60) return 'bg-yellow-500'
      return 'bg-blue-500'
    }

    const formatLastSeen = (dateString) => {
      const date = new Date(dateString)
      const now = new Date()
      const diffInMinutes = Math.floor((now - date) / (1000 * 60))

      if (diffInMinutes < 1) return '剛剛'
      if (diffInMinutes < 60) return `${diffInMinutes}分鐘前`
      if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}小時前`
      return `${Math.floor(diffInMinutes / 1440)}天前`
    }

    const previousPage = () => {
      if (currentPage.value > 1) {
        currentPage.value--
      }
    }

    const nextPage = () => {
      if (currentPage.value < totalPages.value) {
        currentPage.value++
      }
    }

    const viewDetails = (item) => {
      emit('view-details', item)
    }

    const editItem = (item) => {
      emit('edit-item', item)
    }

    const refreshData = () => {
      emit('refresh')
    }

    return {
      searchTerm,
      statusFilter,
      sortKey,
      sortOrder,
      currentPage,
      columns,
      filteredData,
      totalPages,
      paginatedData,
      sortBy,
      getStatusClass,
      getStatusText,
      getCpuBarColor,
      getMemoryBarColor,
      formatLastSeen,
      previousPage,
      nextPage,
      viewDetails,
      editItem,
      refreshData
    }
  }
}
</script>