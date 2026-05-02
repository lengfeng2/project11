<template>
  <div class="dashboard-container">
    <div class="stat-cards">
      <div
        v-for="stat in dashboardData.stats"
        :key="stat.label"
        class="stat-card"
        :class="stat.type"
      >
        <div class="stat-info">
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
        </div>
        <div class="stat-icon">
          <el-icon><component :is="stat.icon" /></el-icon>
        </div>
      </div>
    </div>

    <div class="chart-row">
      <div class="chart-card">
        <div class="chart-title">出入库趋势</div>
        <div ref="stockTrendRef" class="chart-content"></div>
      </div>
      <div class="chart-card">
        <div class="chart-title">商品分类占比</div>
        <div ref="categoryRef" class="chart-content"></div>
      </div>
    </div>

    <div class="chart-row">
      <div class="chart-card">
        <div class="chart-title">各仓库库存</div>
        <div ref="warehouseRef" class="chart-content"></div>
      </div>
      <div class="chart-card">
        <div class="chart-title">最近动态</div>
        <div style="padding: 10px 0;">
          <div
            v-for="activity in dashboardData.recentActivities"
            :key="activity.id"
            style="display: flex; align-items: center; padding: 12px 0; border-bottom: 1px solid #f0f0f0;"
          >
            <el-tag
              :type="getActivityType(activity.type)"
              size="small"
              style="margin-right: 15px; min-width: 60px; text-align: center;"
            >
              {{ getActivityLabel(activity.type) }}
            </el-tag>
            <div style="flex: 1;">
              <div style="color: #333; font-size: 14px;">{{ activity.content }}</div>
              <div style="color: #909399; font-size: 12px; margin-top: 4px;">{{ activity.time }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { mockDashboardData } from '@/mock'

const dashboardData = mockDashboardData

const stockTrendRef = ref(null)
const categoryRef = ref(null)
const warehouseRef = ref(null)

function getActivityType(type) {
  const map = {
    'in': 'success',
    'out': 'warning',
    'alarm': 'danger',
    'check': 'info',
    'transfer': 'primary'
  }
  return map[type] || 'info'
}

function getActivityLabel(type) {
  const map = {
    'in': '入库',
    'out': '出库',
    'alarm': '预警',
    'check': '盘点',
    'transfer': '调拨'
  }
  return map[type] || '其他'
}

function initStockTrendChart() {
  if (!stockTrendRef.value) return
  const chart = echarts.init(stockTrendRef.value)
  const data = dashboardData.stockTrend

  chart.setOption({
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: data.series.map(s => s.name)
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: data.categories
    },
    yAxis: {
      type: 'value'
    },
    series: data.series.map((s, index) => ({
      name: s.name,
      type: 'line',
      smooth: true,
      data: s.data,
      itemStyle: {
        color: index === 0 ? '#67c23a' : '#f56c6c'
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: index === 0 ? 'rgba(103, 194, 58, 0.3)' : 'rgba(245, 108, 108, 0.3)' },
          { offset: 1, color: index === 0 ? 'rgba(103, 194, 58, 0.05)' : 'rgba(245, 108, 108, 0.05)' }
        ])
      }
    }))
  })

  window.addEventListener('resize', () => chart.resize())
}

function initCategoryChart() {
  if (!categoryRef.value) return
  const chart = echarts.init(categoryRef.value)
  const data = dashboardData.categoryDistribution

  chart.setOption({
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'center'
    },
    series: [
      {
        name: '商品分类',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['60%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: data.data
      }
    ]
  })

  window.addEventListener('resize', () => chart.resize())
}

function initWarehouseChart() {
  if (!warehouseRef.value) return
  const chart = echarts.init(warehouseRef.value)
  const data = dashboardData.warehouseStock

  chart.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: data.categories,
      axisLabel: {
        interval: 0,
        rotate: 0
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '库存数量',
        type: 'bar',
        barWidth: '50%',
        data: data.series[0].data,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409eff' },
            { offset: 1, color: '#66b1ff' }
          ]),
          borderRadius: [4, 4, 0, 0]
        }
      }
    ]
  })

  window.addEventListener('resize', () => chart.resize())
}

onMounted(() => {
  nextTick(() => {
    initStockTrendChart()
    initCategoryChart()
    initWarehouseChart()
  })
})
</script>
