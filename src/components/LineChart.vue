<template>
  <div class="dashboard-widget">
    <div class="dashboard-header">
      <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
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
  name: 'LineChart',
  props: {
    title: {
      type: String,
      default: '系統效能趨勢'
    },
    data: {
      type: Array,
      default: () => [
        { date: '2024-01-01', cpu: 45, memory: 62, network: 23, disk: 35 },
        { date: '2024-01-02', cpu: 52, memory: 58, network: 28, disk: 42 },
        { date: '2024-01-03', cpu: 38, memory: 65, network: 31, disk: 38 },
        { date: '2024-01-04', cpu: 63, memory: 72, network: 35, disk: 45 },
        { date: '2024-01-05', cpu: 48, memory: 55, network: 22, disk: 33 },
        { date: '2024-01-06', cpu: 71, memory: 78, network: 42, disk: 52 },
        { date: '2024-01-07', cpu: 42, memory: 48, network: 25, disk: 28 },
        { date: '2024-01-08', cpu: 55, memory: 68, network: 38, disk: 44 },
        { date: '2024-01-09', cpu: 67, memory: 75, network: 45, disk: 58 },
        { date: '2024-01-10', cpu: 39, memory: 52, network: 28, disk: 35 }
      ]
    },
    chartHeight: {
      type: String,
      default: '350px'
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
          panX: true,
          panY: true,
          wheelX: 'panX',
          wheelY: 'zoomX',
          paddingLeft: 0,
          paddingRight: 1
        })
      )

      // 添加游標
      const cursor = chart.set('cursor', am5xy.XYCursor.new(root, {}))
      cursor.lineY.set('visible', false)

      // 創建 X 軸
      const xAxis = chart.xAxes.push(
        am5xy.DateAxis.new(root, {
          maxZoomCount: 1000,
          baseInterval: {
            timeUnit: 'day',
            count: 1
          },
          renderer: am5xy.AxisRendererX.new(root, {
            minorGridEnabled: true,
            minGridDistance: 70
          }),
          tooltip: am5.Tooltip.new(root, {})
        })
      )

      // 創建 Y 軸
      const yAxis = chart.yAxes.push(
        am5xy.ValueAxis.new(root, {
          renderer: am5xy.AxisRendererY.new(root, {
            strokeOpacity: 0.1
          })
        })
      )

      // 設定軸標籤樣式
      xAxis.get('renderer').labels.template.setAll({
        fontSize: 10,
        fill: am5.color('#1e40af')
      })

      yAxis.get('renderer').labels.template.setAll({
        fontSize: 10,
        fill: am5.color('#1e40af')
      })

      // 創建系列的配置
      const seriesConfig = [
        { field: 'cpu', name: 'CPU使用率 (%)', color: '#3b82f6' },
        { field: 'memory', name: '記憶體使用率 (%)', color: '#10b981' },
        { field: 'network', name: '網路使用率 (%)', color: '#f59e0b' },
        { field: 'disk', name: '磁碟使用率 (%)', color: '#ef4444' }
      ]

      const series = []

      seriesConfig.forEach(config => {
        const lineSeries = chart.series.push(
          am5xy.LineSeries.new(root, {
            name: config.name,
            xAxis: xAxis,
            yAxis: yAxis,
            valueYField: config.field,
            valueXField: 'date',
            legendValueText: '{valueY}%',
            tooltip: am5.Tooltip.new(root, {
              pointerOrientation: 'horizontal',
              labelText: '{name}: {valueY}%'
            })
          })
        )

        // 設定線條顏色
        lineSeries.set('stroke', am5.color(config.color))
        
        // 設定填充區域
        lineSeries.fills.template.setAll({
          fillOpacity: 0.1,
          visible: true
        })

        // 設定點的樣式
        lineSeries.strokes.template.setAll({
          strokeWidth: 3
        })

        lineSeries.bullets.push(() => {
          return am5.Bullet.new(root, {
            locationY: 0.5,
            sprite: am5.Circle.new(root, {
              radius: 4,
              stroke: am5.color(config.color),
              strokeWidth: 2,
              fill: am5.color('#ffffff')
            })
          })
        })

        series.push(lineSeries)
      })

      // 處理數據
      const processedData = props.data.map(item => ({
        ...item,
        date: new Date(item.date).getTime()
      }))

      // 設定數據
      series.forEach((lineSeries, index) => {
        lineSeries.data.setAll(processedData)
      })

      // 創建圖例
      const legend = chart.children.push(
        am5.Legend.new(root, {
          centerX: am5.percent(50),
          x: am5.percent(50)
        })
      )

      // 設定圖例樣式
      legend.labels.template.setAll({
        fontSize: 12,
        fill: am5.color('#1e40af')
      })

      legend.data.setAll(chart.series.values)

      // 使圖表顯示
      chart.appear(1000, 100)
    }

    const updateChart = () => {
      if (chart && chart.series.length > 0) {
        const processedData = props.data.map(item => ({
          ...item,
          date: new Date(item.date).getTime()
        }))

        chart.series.each(series => {
          series.data.setAll(processedData)
        })
      }
    }

    onMounted(() => {
      createChart()
    })

    onUnmounted(() => {
      if (root) {
        root.dispose()
      }
    })

    watch(() => props.data, updateChart, { deep: true })

    return {
      chartDiv
    }
  }
}
</script>