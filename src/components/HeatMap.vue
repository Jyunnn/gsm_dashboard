<template>
  <div class="dashboard-widget">
    <div class="dashboard-header">
      <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"/>
      </svg>
      {{ title }}
    </div>
    <div ref="chartDiv" class="w-full" :style="{ height: chartHeight }"></div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as am5 from '@amcharts/amcharts5'
import * as am5xy from '@amcharts/amcharts5/xy'
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated'

export default {
  name: 'HeatMap',
  props: {
    title: {
      type: String,
      default: '系統活動熱力圖'
    },
    data: {
      type: Array,
      default: () => [
        { hour: '00:00', day: '週一', value: 12, status: 'low' },
        { hour: '01:00', day: '週一', value: 8, status: 'low' },
        { hour: '02:00', day: '週一', value: 5, status: 'low' },
        { hour: '03:00', day: '週一', value: 3, status: 'low' },
        { hour: '04:00', day: '週一', value: 7, status: 'low' },
        { hour: '05:00', day: '週一', value: 15, status: 'low' },
        { hour: '06:00', day: '週一', value: 35, status: 'medium' },
        { hour: '07:00', day: '週一', value: 65, status: 'high' },
        { hour: '08:00', day: '週一', value: 88, status: 'high' },
        { hour: '09:00', day: '週一', value: 92, status: 'high' },
        { hour: '10:00', day: '週一', value: 85, status: 'high' },
        { hour: '11:00', day: '週一', value: 78, status: 'high' },
        { hour: '12:00', day: '週一', value: 95, status: 'high' },
        { hour: '13:00', day: '週一', value: 82, status: 'high' },
        { hour: '14:00', day: '週一', value: 76, status: 'high' },
        { hour: '15:00', day: '週一', value: 68, status: 'medium' },
        { hour: '16:00', day: '週一', value: 45, status: 'medium' },
        { hour: '17:00', day: '週一', value: 38, status: 'medium' },
        { hour: '18:00', day: '週一', value: 25, status: 'medium' },
        { hour: '19:00', day: '週一', value: 18, status: 'low' },
        { hour: '20:00', day: '週一', value: 12, status: 'low' },
        { hour: '21:00', day: '週一', value: 8, status: 'low' },
        { hour: '22:00', day: '週一', value: 6, status: 'low' },
        { hour: '23:00', day: '週一', value: 4, status: 'low' }
      ]
    },
    chartHeight: {
      type: String,
      default: '400px'
    }
  },
  setup(props) {
    const chartDiv = ref(null)
    let root = null
    let chart = null

    const createChart = () => {
      // 創建根元素
      root = am5.Root.new(chartDiv.value)

      // 設定主題
      root.setThemes([am5themes_Animated.new(root)])

      // 創建圖表
      chart = root.container.children.push(
        am5xy.XYChart.new(root, {
          panX: false,
          panY: false,
          wheelX: 'none',
          wheelY: 'none'
        })
      )

      // 創建 Y 軸 (時間)
      const yAxis = chart.yAxes.push(
        am5xy.CategoryAxis.new(root, {
          categoryField: 'hour',
          renderer: am5xy.AxisRendererY.new(root, {
            minGridDistance: 20,
            cellStartLocation: 0.1,
            cellEndLocation: 0.9
          })
        })
      )

      // 創建 X 軸 (星期)
      const xAxis = chart.xAxes.push(
        am5xy.CategoryAxis.new(root, {
          categoryField: 'day',
          renderer: am5xy.AxisRendererX.new(root, {
            minGridDistance: 30,
            cellStartLocation: 0.1,
            cellEndLocation: 0.9
          })
        })
      )

      // 設定軸標籤樣式
      yAxis.get('renderer').labels.template.setAll({
        fontSize: 10,
        fill: am5.color('#1e40af')
      })

      xAxis.get('renderer').labels.template.setAll({
        fontSize: 10,
        fill: am5.color('#1e40af')
      })

      // 創建系列
      const series = chart.series.push(
        am5xy.ColumnSeries.new(root, {
          calculateAggregates: true,
          stroke: am5.color('#ffffff'),
          strokeWidth: 1,
          xAxis: xAxis,
          yAxis: yAxis,
          categoryXField: 'day',
          categoryYField: 'hour',
          valueField: 'value'
        })
      )

      // 設定列樣式
      series.columns.template.setAll({
        tooltipText: '{categoryX} {categoryY}: {value}',
        strokeOpacity: 1,
        stroke: am5.color('#ffffff')
      })

      // 設定顏色漸變
      series.set('heatRules', [{
        target: series.columns.template,
        min: am5.color('#e0f2fe'),
        max: am5.color('#0369a1'),
        dataField: 'value',
        key: 'fill'
      }])

      // 處理數據以生成完整的網格
      const processedData = []
      const days = ['週一', '週二', '週三', '週四', '週五', '週六', '週日']
      const hours = Array.from({ length: 24 }, (_, i) => 
        String(i).padStart(2, '0') + ':00'
      )

      days.forEach(day => {
        hours.forEach(hour => {
          const existingData = props.data.find(d => d.day === day && d.hour === hour)
          processedData.push({
            day,
            hour,
            value: existingData ? existingData.value : Math.floor(Math.random() * 100)
          })
        })
      })

      // 設定軸數據
      yAxis.data.setAll(hours.map(hour => ({ hour })))
      xAxis.data.setAll(days.map(day => ({ day })))
      
      // 設定系列數據
      series.data.setAll(processedData)

      // 動畫
      series.appear()
    }

    onMounted(() => {
      createChart()
    })

    onUnmounted(() => {
      if (root) {
        root.dispose()
      }
    })

    watch(() => props.data, () => {
      if (root) {
        root.dispose()
        createChart()
      }
    }, { deep: true })

    return {
      chartDiv
    }
  }
}
</script>