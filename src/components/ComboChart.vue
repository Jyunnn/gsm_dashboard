<template>
  <div class="dashboard-widget">
    <div class="dashboard-header">
      <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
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
  name: 'ComboChart',
  props: {
    title: {
      type: String,
      default: '業績趨勢與目標達成'
    },
    data: {
      type: Array,
      default: () => [
        { month: '1月', sales: 850, target: 1000, completion: 85 },
        { month: '2月', sales: 920, target: 1100, completion: 84 },
        { month: '3月', sales: 1150, target: 1200, completion: 96 },
        { month: '4月', sales: 980, target: 1050, completion: 93 },
        { month: '5月', sales: 1280, target: 1300, completion: 98 },
        { month: '6月', sales: 1420, target: 1400, completion: 101 },
        { month: '7月', sales: 1350, target: 1450, completion: 93 },
        { month: '8月', sales: 1580, target: 1600, completion: 99 },
        { month: '9月', sales: 1750, target: 1700, completion: 103 },
        { month: '10月', sales: 1620, target: 1650, completion: 98 },
        { month: '11月', sales: 1890, target: 1800, completion: 105 },
        { month: '12月', sales: 2100, target: 2000, completion: 105 }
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

      // 創建 X 軸
      const xAxis = chart.xAxes.push(
        am5xy.CategoryAxis.new(root, {
          categoryField: 'month',
          renderer: am5xy.AxisRendererX.new(root, {
            minGridDistance: 30,
            cellStartLocation: 0.1,
            cellEndLocation: 0.9
          }),
          tooltip: am5.Tooltip.new(root, {})
        })
      )

      // 創建左側 Y 軸（銷售額）
      const yAxisLeft = chart.yAxes.push(
        am5xy.ValueAxis.new(root, {
          renderer: am5xy.AxisRendererY.new(root, {
            strokeOpacity: 0.1
          })
        })
      )

      // 創建右側 Y 軸（完成率）
      const yAxisRight = chart.yAxes.push(
        am5xy.ValueAxis.new(root, {
          renderer: am5xy.AxisRendererY.new(root, {
            opposite: true,
            strokeOpacity: 0.1
          }),
          min: 0,
          max: 120
        })
      )

      // 設定軸標籤樣式
      xAxis.get('renderer').labels.template.setAll({
        fontSize: 11,
        fill: am5.color('#1e40af')
      })

      yAxisLeft.get('renderer').labels.template.setAll({
        fontSize: 11,
        fill: am5.color('#1e40af')
      })

      yAxisRight.get('renderer').labels.template.setAll({
        fontSize: 11,
        fill: am5.color('#059669')
      })

      // 創建銷售額柱狀圖系列
      const salesSeries = chart.series.push(
        am5xy.ColumnSeries.new(root, {
          name: '實際銷售額',
          xAxis: xAxis,
          yAxis: yAxisLeft,
          valueYField: 'sales',
          categoryXField: 'month',
          tooltip: am5.Tooltip.new(root, {
            pointerOrientation: 'vertical',
            labelText: '實際銷售: {valueY}'
          })
        })
      )

      // 創建目標柱狀圖系列
      const targetSeries = chart.series.push(
        am5xy.ColumnSeries.new(root, {
          name: '目標銷售額',
          xAxis: xAxis,
          yAxis: yAxisLeft,
          valueYField: 'target',
          categoryXField: 'month',
          tooltip: am5.Tooltip.new(root, {
            pointerOrientation: 'vertical',
            labelText: '目標銷售: {valueY}'
          })
        })
      )

      // 創建完成率折線圖系列
      const completionSeries = chart.series.push(
        am5xy.LineSeries.new(root, {
          name: '完成率 (%)',
          xAxis: xAxis,
          yAxis: yAxisRight,
          valueYField: 'completion',
          categoryXField: 'month',
          tooltip: am5.Tooltip.new(root, {
            pointerOrientation: 'horizontal',
            labelText: '完成率: {valueY}%'
          })
        })
      )

      // 設定銷售額柱子樣式
      salesSeries.columns.template.setAll({
        fill: am5.color('#3b82f6'),
        stroke: am5.color('#ffffff'),
        strokeWidth: 1,
        cornerRadiusTL: 3,
        cornerRadiusTR: 3,
        width: am5.percent(60)
      })

      // 設定目標柱子樣式
      targetSeries.columns.template.setAll({
        fill: am5.color('#e5e7eb'),
        stroke: am5.color('#9ca3af'),
        strokeWidth: 1,
        cornerRadiusTL: 3,
        cornerRadiusTR: 3,
        width: am5.percent(60),
        fillOpacity: 0.7
      })

      // 設定折線樣式
      completionSeries.set('stroke', am5.color('#10b981'))
      completionSeries.strokes.template.setAll({
        strokeWidth: 3
      })

      // 設定折線填充區域
      completionSeries.fills.template.setAll({
        fill: am5.color('#10b981'),
        fillOpacity: 0.1,
        visible: true
      })

      // 添加折線點
      completionSeries.bullets.push(() => {
        return am5.Bullet.new(root, {
          locationY: 0.5,
          sprite: am5.Circle.new(root, {
            radius: 4,
            stroke: am5.color('#10b981'),
            strokeWidth: 2,
            fill: am5.color('#ffffff')
          })
        })
      })

      // 創建圖例
      const legend = chart.children.push(
        am5.Legend.new(root, {
          centerX: am5.percent(50),
          x: am5.percent(50),
          marginTop: 15
        })
      )

      // 設定圖例樣式
      legend.labels.template.setAll({
        fontSize: 12,
        fill: am5.color('#1e40af')
      })

      legend.data.setAll([salesSeries, targetSeries, completionSeries])

      // 設定數據
      xAxis.data.setAll(props.data)
      salesSeries.data.setAll(props.data)
      targetSeries.data.setAll(props.data)
      completionSeries.data.setAll(props.data)

      // 動畫
      salesSeries.appear(1000)
      targetSeries.appear(1000)
      completionSeries.appear(1000, 100)
      chart.appear(1000, 100)
    }

    const updateChart = () => {
      if (chart && chart.series.length > 0) {
        const xAxis = chart.xAxes.getIndex(0)
        const salesSeries = chart.series.getIndex(0)
        const targetSeries = chart.series.getIndex(1)
        const completionSeries = chart.series.getIndex(2)
        
        xAxis.data.setAll(props.data)
        salesSeries.data.setAll(props.data)
        targetSeries.data.setAll(props.data)
        completionSeries.data.setAll(props.data)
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