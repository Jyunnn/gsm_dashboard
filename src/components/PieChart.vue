<template>
  <div class="dashboard-widget">
    <div class="dashboard-header">
      <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"/>
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"/>
      </svg>
      {{ title }}
    </div>
    <div ref="chartDiv" class="w-full" :style="{ height: chartHeight }"></div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as am5 from '@amcharts/amcharts5'
import * as am5percent from '@amcharts/amcharts5/percent'
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated'

export default {
  name: 'PieChart',
  props: {
    title: {
      type: String,
      default: '系統狀態分佈'
    },
    data: {
      type: Array,
      default: () => [
        { category: '正常', value: 65, color: '#10b981' },
        { category: '警告', value: 25, color: '#f59e0b' },
        { category: '錯誤', value: 8, color: '#ef4444' },
        { category: '離線', value: 2, color: '#6b7280' }
      ]
    },
    chartHeight: {
      type: String,
      default: '300px'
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

      // 創建圓餅圖
      chart = root.container.children.push(
        am5percent.PieChart.new(root, {
          layout: root.verticalLayout,
          innerRadius: am5.percent(40)
        })
      )

      // 創建系列
      const series = chart.series.push(
        am5percent.PieSeries.new(root, {
          valueField: 'value',
          categoryField: 'category',
          alignLabels: false
        })
      )

      // 設定顏色
      series.get('colors').set('colors', 
        props.data.map(item => am5.color(item.color))
      )

      // 設定標籤
      series.labels.template.setAll({
        textType: 'circular',
        centerX: 0,
        centerY: 0,
        fontSize: 12,
        fill: am5.color('#1e40af')
      })

      // 設定切片樣式
      series.slices.template.setAll({
        stroke: am5.color('#ffffff'),
        strokeWidth: 2
      })

      // 添加懸停效果
      series.slices.template.states.create('hover', {
        scale: 1.05
      })

      // 創建圖例
      const legend = chart.children.push(
        am5.Legend.new(root, {
          centerX: am5.percent(50),
          x: am5.percent(50),
          marginTop: 15,
          marginBottom: 15,
        })
      )

      // 設定圖例樣式
      legend.labels.template.setAll({
        fontSize: 12,
        fill: am5.color('#1e40af')
      })

      legend.data.setAll(series.dataItems)

      // 設定數據
      series.data.setAll(props.data)

      // 動畫
      series.appear(1000, 100)
    }

    const updateChart = () => {
      if (chart && chart.series.getIndex(0)) {
        chart.series.getIndex(0).data.setAll(props.data)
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