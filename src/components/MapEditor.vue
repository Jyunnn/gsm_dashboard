<template>
  <div class="dashboard-widget">
    <div class="dashboard-header mb-4">
      <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"/>
      </svg>
      地圖編輯器
    </div>

    <!-- 工具列 -->
    <div class="mb-4 flex flex-wrap gap-2 p-4 bg-gray-50 rounded-lg border border-gray-200">
      <div class="flex gap-2">
        <button
          v-for="tool in tools"
          :key="tool.id"
          @click="selectedTool = tool.id"
          :class="[
            'px-4 py-2 rounded-md font-medium transition-colors flex items-center gap-2',
            selectedTool === tool.id 
              ? 'bg-dashboard-primary-600 text-white' 
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
          ]"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="tool.icon"/>
          </svg>
          {{ tool.name }}
        </button>
      </div>
      
      <div class="ml-auto flex gap-2">
        <button
          @click="clearCanvas"
          class="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
        >
          清除
        </button>
        <button
          @click="saveMap"
          class="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
        >
          儲存
        </button>
        <button
          @click="exportMap"
          class="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
        >
          匯出
        </button>
      </div>
    </div>

    <!-- 地圖畫布區域 -->
    <div class="grid grid-cols-12 gap-4">
      <!-- 左側物件列表 -->
      <div class="col-span-2">
        <div class="bg-gray-50 rounded-lg border border-gray-200 p-3">
          <h4 class="font-semibold mb-3 text-sm">物件庫</h4>
          <div class="space-y-2">
            <div
              v-for="obj in objectLibrary"
              :key="obj.id"
              @click="selectObject(obj)"
              :class="[
                'p-3 rounded-md cursor-pointer transition-colors border',
                selectedObject?.id === obj.id 
                  ? 'bg-dashboard-primary-100 border-dashboard-primary-500' 
                  : 'bg-white border-gray-200 hover:bg-gray-100'
              ]"
            >
              <div class="flex items-center gap-2">
                <div :class="['w-4 h-4 rounded', obj.color]"></div>
                <span class="text-sm">{{ obj.name }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 中間畫布 -->
      <div class="col-span-8">
        <div class="relative bg-white rounded-lg border-2 border-gray-300 overflow-hidden" style="height: 600px;">
          <!-- 網格背景 -->
          <svg class="absolute inset-0 w-full h-full" style="z-index: 0;">
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5e7eb" stroke-width="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>

          <!-- 畫布 -->
          <canvas
            ref="canvas"
            @mousedown="startDrawing"
            @mousemove="draw"
            @mouseup="stopDrawing"
            @mouseleave="stopDrawing"
            @click="handleCanvasClick"
            class="absolute inset-0 cursor-crosshair"
            style="z-index: 1;"
            width="1200"
            height="600"
          ></canvas>

          <!-- 工具提示 -->
          <div v-if="showTooltip" class="absolute bg-black/75 text-white px-2 py-1 rounded text-xs" :style="tooltipStyle">
            {{ tooltipText }}
          </div>
        </div>

        <!-- 座標顯示 -->
        <div class="mt-2 text-sm text-gray-600">
          座標: X: {{ mouseX }}, Y: {{ mouseY }}
        </div>
      </div>

      <!-- 右側屬性面板 -->
      <div class="col-span-2">
        <div class="bg-gray-50 rounded-lg border border-gray-200 p-3">
          <h4 class="font-semibold mb-3 text-sm">屬性</h4>
          
          <div v-if="selectedMapObject" class="space-y-3">
            <div>
              <label class="block text-xs font-medium mb-1">名稱</label>
              <input
                v-model="selectedMapObject.name"
                type="text"
                class="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-dashboard-primary-500"
              />
            </div>
            
            <div>
              <label class="block text-xs font-medium mb-1">X 座標</label>
              <input
                v-model.number="selectedMapObject.x"
                type="number"
                class="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-dashboard-primary-500"
              />
            </div>
            
            <div>
              <label class="block text-xs font-medium mb-1">Y 座標</label>
              <input
                v-model.number="selectedMapObject.y"
                type="number"
                class="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-dashboard-primary-500"
              />
            </div>
            
            <div>
              <label class="block text-xs font-medium mb-1">大小</label>
              <input
                v-model.number="selectedMapObject.size"
                type="range"
                min="10"
                max="100"
                class="w-full"
              />
              <span class="text-xs text-gray-600">{{ selectedMapObject.size }}px</span>
            </div>
            
            <div>
              <label class="block text-xs font-medium mb-1">顏色</label>
              <input
                v-model="selectedMapObject.color"
                type="color"
                class="w-full h-8 border border-gray-300 rounded cursor-pointer"
              />
            </div>

            <button
              @click="deleteSelectedObject"
              class="w-full px-3 py-1.5 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors"
            >
              刪除物件
            </button>
          </div>

          <div v-else class="text-sm text-gray-500 text-center py-8">
            選擇一個物件以編輯屬性
          </div>
        </div>

        <!-- 圖層列表 -->
        <div class="bg-gray-50 rounded-lg border border-gray-200 p-3 mt-4">
          <h4 class="font-semibold mb-3 text-sm">圖層 ({{ mapObjects.length }})</h4>
          <div class="space-y-1 max-h-40 overflow-y-auto">
            <div
              v-for="(obj, index) in mapObjects"
              :key="index"
              @click="selectMapObject(obj)"
              :class="[
                'px-2 py-1.5 rounded text-xs cursor-pointer transition-colors',
                selectedMapObject === obj 
                  ? 'bg-dashboard-primary-600 text-white' 
                  : 'bg-white hover:bg-gray-100'
              ]"
            >
              {{ obj.name || `物件 ${index + 1}` }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue'

export default {
  name: 'MapEditor',
  setup() {
    const canvas = ref(null)
    const ctx = ref(null)
    const selectedTool = ref('select')
    const selectedObject = ref(null)
    const selectedMapObject = ref(null)
    const isDrawing = ref(false)
    const mouseX = ref(0)
    const mouseY = ref(0)
    const showTooltip = ref(false)
    const tooltipText = ref('')
    const tooltipStyle = ref({})
    const mapObjects = ref([])

    // 工具列表
    const tools = ref([
      { id: 'select', name: '選擇', icon: 'M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122' },
      { id: 'marker', name: '標記', icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z' },
      { id: 'line', name: '線條', icon: 'M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1' },
      { id: 'rect', name: '矩形', icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5z' },
      { id: 'circle', name: '圓形', icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
      { id: 'text', name: '文字', icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z' }
    ])

    // 物件庫
    const objectLibrary = ref([
      { id: 'server', name: '伺服器', color: 'bg-blue-500', type: 'rect', size: 40 },
      { id: 'router', name: '路由器', color: 'bg-green-500', type: 'circle', size: 30 },
      { id: 'switch', name: '交換機', color: 'bg-yellow-500', type: 'rect', size: 35 },
      { id: 'firewall', name: '防火牆', color: 'bg-red-500', type: 'rect', size: 40 },
      { id: 'computer', name: '電腦', color: 'bg-purple-500', type: 'rect', size: 30 },
      { id: 'cloud', name: '雲端', color: 'bg-cyan-500', type: 'circle', size: 50 },
      { id: 'database', name: '資料庫', color: 'bg-indigo-500', type: 'circle', size: 40 }
    ])

    onMounted(() => {
      if (canvas.value) {
        ctx.value = canvas.value.getContext('2d')
        redrawCanvas()
      }
    })

    watch([selectedMapObject], () => {
      if (selectedMapObject.value) {
        redrawCanvas()
      }
    }, { deep: true })

    const selectObject = (obj) => {
      selectedObject.value = obj
      selectedTool.value = 'marker'
    }

    const selectMapObject = (obj) => {
      selectedMapObject.value = obj
      redrawCanvas()
    }

    const handleCanvasClick = (event) => {
      const rect = canvas.value.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      if (selectedTool.value === 'marker' && selectedObject.value) {
        // 添加新物件
        const newObj = {
          ...selectedObject.value,
          x,
          y,
          name: `${selectedObject.value.name} ${mapObjects.value.length + 1}`
        }
        mapObjects.value.push(newObj)
        redrawCanvas()
      } else if (selectedTool.value === 'select') {
        // 選擇物件
        const clickedObj = mapObjects.value.find(obj => {
          const distance = Math.sqrt(Math.pow(obj.x - x, 2) + Math.pow(obj.y - y, 2))
          return distance < obj.size / 2
        })
        selectedMapObject.value = clickedObj || null
        redrawCanvas()
      }
    }

    const startDrawing = (event) => {
      if (selectedTool.value === 'line' || selectedTool.value === 'rect' || selectedTool.value === 'circle') {
        isDrawing.value = true
        const rect = canvas.value.getBoundingClientRect()
        const x = event.clientX - rect.left
        const y = event.clientY - rect.top
        // 記錄起始點
      }
    }

    const draw = (event) => {
      const rect = canvas.value.getBoundingClientRect()
      mouseX.value = Math.round(event.clientX - rect.left)
      mouseY.value = Math.round(event.clientY - rect.top)

      if (isDrawing.value) {
        // 繪製過程中的預覽
      }
    }

    const stopDrawing = () => {
      isDrawing.value = false
    }

    const redrawCanvas = () => {
      if (!ctx.value) return

      // 清空畫布
      ctx.value.clearRect(0, 0, canvas.value.width, canvas.value.height)

      // 繪製所有物件
      mapObjects.value.forEach(obj => {
        ctx.value.save()

        // 設定顏色
        const colorMap = {
          'bg-blue-500': '#3b82f6',
          'bg-green-500': '#10b981',
          'bg-yellow-500': '#f59e0b',
          'bg-red-500': '#ef4444',
          'bg-purple-500': '#8b5cf6',
          'bg-cyan-500': '#06b6d4',
          'bg-indigo-500': '#6366f1'
        }
        ctx.value.fillStyle = obj.color || colorMap[obj.color] || '#3b82f6'

        // 繪製物件
        if (obj.type === 'circle') {
          ctx.value.beginPath()
          ctx.value.arc(obj.x, obj.y, obj.size / 2, 0, Math.PI * 2)
          ctx.value.fill()
        } else {
          ctx.value.fillRect(obj.x - obj.size / 2, obj.y - obj.size / 2, obj.size, obj.size)
        }

        // 如果是選中的物件，繪製邊框
        if (selectedMapObject.value === obj) {
          ctx.value.strokeStyle = '#f59e0b'
          ctx.value.lineWidth = 2
          if (obj.type === 'circle') {
            ctx.value.beginPath()
            ctx.value.arc(obj.x, obj.y, obj.size / 2 + 5, 0, Math.PI * 2)
            ctx.value.stroke()
          } else {
            ctx.value.strokeRect(obj.x - obj.size / 2 - 5, obj.y - obj.size / 2 - 5, obj.size + 10, obj.size + 10)
          }
        }

        // 繪製名稱
        ctx.value.fillStyle = '#000'
        ctx.value.font = '12px Arial'
        ctx.value.textAlign = 'center'
        ctx.value.fillText(obj.name, obj.x, obj.y + obj.size / 2 + 15)

        ctx.value.restore()
      })
    }

    const deleteSelectedObject = () => {
      if (selectedMapObject.value) {
        const index = mapObjects.value.indexOf(selectedMapObject.value)
        if (index > -1) {
          mapObjects.value.splice(index, 1)
          selectedMapObject.value = null
          redrawCanvas()
        }
      }
    }

    const clearCanvas = () => {
      if (confirm('確定要清除所有物件嗎？')) {
        mapObjects.value = []
        selectedMapObject.value = null
        redrawCanvas()
      }
    }

    const saveMap = () => {
      const mapData = JSON.stringify(mapObjects.value)
      localStorage.setItem('savedMap', mapData)
      alert('地圖已儲存！')
    }

    const exportMap = () => {
      const mapData = JSON.stringify(mapObjects.value, null, 2)
      const blob = new Blob([mapData], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `map_${Date.now()}.json`
      a.click()
      URL.revokeObjectURL(url)
    }

    return {
      canvas,
      selectedTool,
      selectedObject,
      selectedMapObject,
      isDrawing,
      mouseX,
      mouseY,
      showTooltip,
      tooltipText,
      tooltipStyle,
      mapObjects,
      tools,
      objectLibrary,
      selectObject,
      selectMapObject,
      handleCanvasClick,
      startDrawing,
      draw,
      stopDrawing,
      deleteSelectedObject,
      clearCanvas,
      saveMap,
      exportMap
    }
  }
}
</script>

<style scoped>
canvas {
  touch-action: none;
}
</style>
