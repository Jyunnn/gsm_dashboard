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
  name: 'ColumnChart',
  props: {
    title: {
      type: String,
      default: '部門效能統計'
    },
    data: {
      type: Array,
      default: () => [
        { category: '技術部', value: 85, color: '#3b82f6' },
        { category: '營運部', value: 72, color: '#10b981' },
        { category: '行銷部', value: 68, color: '#f59e0b' },
        { category: '人資部', value: 79, color: '#ef4444' },
        { category: '財務部', value: 91, color: '#8b5cf6' },
        { category: '客服部', value: 76, color: '#06b6d4' },
        { category: '研發部', value: 88, color: '#f97316' },
        { category: '採購部', value: 65, color: '#84cc16' }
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

      // 創建 Y 軸
      const yAxis = chart.yAxes.push(
        am5xy.ValueAxis.new(root, {
          min: 0,
          max: 100,
          renderer: am5xy.AxisRendererY.new(root, {
            strokeOpacity: 0.1,
            minGridDistance: 40
          })
        })
      )

      // 創建 X 軸
      const xAxis = chart.xAxes.push(
        am5xy.CategoryAxis.new(root, {
          categoryField: 'category',
          renderer: am5xy.AxisRendererX.new(root, {
            minGridDistance: 30,
            cellStartLocation: 0.1,
            cellEndLocation: 0.9
          }),
          tooltip: am5.Tooltip.new(root, {})
        })
      )

      // 設定軸標籤樣式
      yAxis.get('renderer').labels.template.setAll({
        fontSize: 11,
        fill: am5.color('#1e40af')
      })

      xAxis.get('renderer').labels.template.setAll({
        fontSize: 11,
        fill: am5.color('#1e40af'),
        rotation: -45,
        centerY: am5.p50,
        centerX: am5.p100
      })

      // 創建系列
      const series = chart.series.push(
        am5xy.ColumnSeries.new(root, {
          name: '效能分數',
          xAxis: xAxis,
          yAxis: yAxis,
          valueYField: 'value',
          categoryXField: 'category',
          tooltip: am5.Tooltip.new(root, {
            pointerOrientation: 'vertical',
            labelText: '{categoryX}: {valueY}%'
          })
        })
      )

      // 設定列樣式
      series.columns.template.setAll({
        tooltipText: '{categoryX}: {valueY}%',
        strokeOpacity: 0,
        cornerRadiusTL: 3,
        cornerRadiusTR: 3,
        width: am5.percent(80)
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
          locationY: 0,
          sprite: am5.Label.new(root, {
            text: '{valueY}%',
            fill: am5.color('#ffffff'),
            centerX: am5.p50,
            centerY: am5.p50,
            fontSize: 12,
            fontWeight: '600'
          })
        })
      })

      // 設定數據
      xAxis.data.setAll(props.data)
      series.data.setAll(props.data)

      // 動畫
      series.appear(1000)
      chart.appear(1000, 100)
    }

    const updateChart = () => {
      if (chart && chart.series.getIndex(0)) {
        const xAxis = chart.xAxes.getIndex(0)
        const series = chart.series.getIndex(0)
        
        xAxis.data.setAll(props.data)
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