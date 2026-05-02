<template>
  <div class="dashboard-container">
    <div class="chart-row">
      <div class="chart-card">
        <div class="chart-title">库存金额趋势</div>
        <div ref="stockValueRef" class="chart-content"></div>
      </div>
      <div class="chart-card">
        <div class="chart-title">出入库金额对比</div>
        <div ref="inboundOutboundRef" class="chart-content"></div>
      </div>
    </div>

    <div class="chart-row">
      <div class="chart-card">
        <div class="chart-title">热销商品排行</div>
        <div ref="topProductsRef" class="chart-content"></div>
      </div>
      <div class="chart-card">
        <div class="chart-title">供应商采购分析</div>
        <div ref="supplierRef" class="chart-content"></div>
      </div>
    </div>

    <div class="chart-row">
      <div class="chart-card" style="grid-column: span 2;">
        <div class="chart-title">库存预警统计</div>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-card shadow="hover">
              <div style="text-align: center; padding: 20px;">
                <div style="font-size: 36px; font-weight: bold; color: #409eff;">1568</div>
                <div style="color: #909399; margin-top: 10px;">商品总数</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover">
              <div style="text-align: center; padding: 20px;">
                <div style="font-size: 36px; font-weight: bold; color: #67c23a;">12</div>
                <div style="color: #909399; margin-top: 10px;">仓库总数</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover">
              <div style="text-align: center; padding: 20px;">
                <div style="font-size: 36px; font-weight: bold; color: #e6a23c;">256</div>
                <div style="color: #909399; margin-top: 10px;">今日入库</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover">
              <div style="text-align: center; padding: 20px;">
                <div style="font-size: 36px; font-weight: bold; color: #f56c6c;">8</div>
                <div style="color: #909399; margin-top: 10px;">库存预警</div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { mockReportData } from '@/mock'

const stockValueRef = ref(null)
const inboundOutboundRef = ref(null)
const topProductsRef = ref(null)
const supplierRef = ref(null)

function initStockValueChart() {
  if (!stockValueRef.value) return
  const chart = echarts.init(stockValueRef.value)
  const data = mockReportData.stockValue

  chart.setOption({
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>{a}: ¥{c}'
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
      type: 'value',
      axisLabel: {
        formatter: '{value}'
      }
    },
    series: [
      {
        name: '库存金额',
        type: 'line',
        smooth: true,
        data: data.series[0].data,
        itemStyle: {
          color: '#409eff'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ])
        }
      }
    ]
  })

  window.addEventListener('resize', () => chart.resize())
}

function initInboundOutboundChart() {
  if (!inboundOutboundRef.value) return
  const chart = echarts.init(inboundOutboundRef.value)
  const data = mockReportData.inboundOutbound

  chart.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['入库金额', '出库金额']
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
    series: [
      {
        name: '入库金额',
        type: 'bar',
        data: data.series[0].data,
        itemStyle: {
          color: '#67c23a',
          borderRadius: [4, 4, 0, 0]
        }
      },
      {
        name: '出库金额',
        type: 'bar',
        data: data.series[1].data,
        itemStyle: {
          color: '#f56c6c',
          borderRadius: [4, 4, 0, 0]
        }
      }
    ]
  })

  window.addEventListener('resize', () => chart.resize())
}

function initTopProductsChart() {
  if (!topProductsRef.value) return
  const chart = echarts.init(topProductsRef.value)
  const data = mockReportData.topProducts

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
      type: 'value'
    },
    yAxis: {
      type: 'category',
      data: data.categories,
      axisLabel: {
        interval: 0
      }
    },
    series: [
      {
        name: '销量',
        type: 'bar',
        data: data.series[0].data,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#409eff' },
            { offset: 1, color: '#66b1ff' }
          ]),
          borderRadius: [0, 4, 4, 0]
        }
      }
    ]
  })

  window.addEventListener('resize', () => chart.resize())
}

function initSupplierChart() {
  if (!supplierRef.value) return
  const chart = echarts.init(supplierRef.value)
  const data = mockReportData.supplierAnalysis

  chart.setOption({
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: ¥{c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'center'
    },
    series: [
      {
        name: '供应商采购',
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

onMounted(() => {
  nextTick(() => {
    initStockValueChart()
    initInboundOutboundChart()
    initTopProductsChart()
    initSupplierChart()
  })
})
</script>
