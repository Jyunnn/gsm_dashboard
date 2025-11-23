<template>
  <div class="dashboard-widget">
    <div class="dashboard-header">
      <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"/>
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
  name: 'BarChart',
  props: {
    title: {
      type: String,
      default: '系統資源使用率'
    },
    data: {
      type: Array,
      default: () => [
        { category: 'Web Server 01', value: 45, color: '#3b82f6' },
        { category: 'Database Server', value: 78, color: '#ef4444' },
        { category: 'API Gateway', value: 92, color: '#f59e0b' },
        { category: 'Load Balancer', value: 34, color: '#10b981' },
        { category: 'File Server', value: 67, color: '#8b5cf6' },
        { category: 'Mail Server', value: 25, color: '#06b6d4' },
        { category: 'Backup Server', value: 12, color: '#84cc16' },
        { category: 'Monitor Server', value: 56, color: '#f97316' }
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
          panX: false,
          panY: false,
          wheelX: 'none',
          wheelY: 'none',
          layout: root.verticalLayout
        })
      )

      // 創建 Y 軸 (類別軸)
      const yAxis = chart.yAxes.push(
        am5xy.CategoryAxis.new(root, {
          categoryField: 'category',
          renderer: am5xy.AxisRendererY.new(root, {
            minGridDistance: 20,
            cellStartLocation: 0.1,
            cellEndLocation: 0.9,
            inversed: true
          }),
          tooltip: am5.Tooltip.new(root, {})
        })
      )

      // 創建 X 軸 (數值軸)
      const xAxis = chart.xAxes.push(
        am5xy.ValueAxis.new(root, {
          min: 0,
          max: 100,
          renderer: am5xy.AxisRendererX.new(root, {
            strokeOpacity: 0.1,
            minGridDistance: 50
          })
        })
      )

      // 設定軸標籤樣式
      yAxis.get('renderer').labels.template.setAll({
        fontSize: 11,
        fill: am5.color('#1e40af')
      })

      xAxis.get('renderer').labels.template.setAll({
        fontSize: 11,
        fill: am5.color('#1e40af')
      })

      // 創建系列
      const series = chart.series.push(
        am5xy.ColumnSeries.new(root, {
          name: '使用率',
          xAxis: xAxis,
          yAxis: yAxis,
          valueXField: 'value',
          categoryYField: 'category',
          tooltip: am5.Tooltip.new(root, {
            pointerOrientation: 'horizontal',
            labelText: '{categoryY}: {valueX}%'
          })
        })
      )

      // 設定列樣式
      series.columns.template.setAll({
        tooltipText: '{categoryY}: {valueX}%',
        strokeOpacity: 0,
        cornerRadiusTR: 3,
        cornerRadiusBR: 3,
        height: am5.percent(70)
      })

      // 設定顏色
      series.columns.template.adapters.add('fill', (fill, target) => {
        const dataItem = target.dataItem
        if (dataItem && dataItem.dataContext && dataItem.dataContext.color) {
          return am5.color(dataItem.dataContext.color)
        }
        return fill
      })

      // 添加懸停效果
      series.columns.template.states.create('hover', {
        fill: am5.color('#1e40af'),
        stroke: am5.color('#ffffff'),
        strokeWidth: 2
      })

      // 添加數值標籤
      series.bullets.push(() => {
        return am5.Bullet.new(root, {
          locationX: 1,
          sprite: am5.Label.new(root, {
            text: '{valueX}%',
            fill: am5.color('#ffffff'),
            centerX: am5.p0,
            centerY: am5.p50,
            fontSize: 11,
            fontWeight: '600',
            paddingLeft: 10
          })
        })
      })

      // 設定數據
      yAxis.data.setAll(props.data)
      series.data.setAll(props.data)

      // 動畫
      series.appear(1000)
      chart.appear(1000, 100)
    }

    const updateChart = () => {
      if (chart && chart.series.getIndex(0)) {
        const yAxis = chart.yAxes.getIndex(0)
        const series = chart.series.getIndex(0)
        
        yAxis.data.setAll(props.data)
        series.data.setAll(props.data)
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