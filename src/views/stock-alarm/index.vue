<template>
  <div class="page-container">
    <el-form :inline="true" :model="searchForm" class="search-form">
      <el-form-item label="商品名称/编码">
        <el-input
          v-model="searchForm.keyword"
          placeholder="请输入商品名称或编码"
          clearable
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item label="预警类型">
        <el-select
          v-model="searchForm.type"
          placeholder="请选择类型"
          clearable
          style="width: 130px"
        >
          <el-option label="库存不足" :value="1" />
          <el-option label="库存超限" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态">
        <el-select
          v-model="searchForm.status"
          placeholder="请选择状态"
          clearable
          style="width: 120px"
        >
          <el-option label="未处理" :value="0" />
          <el-option label="已处理" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSearch">
          <el-icon><Search /></el-icon>
          搜索
        </el-button>
        <el-button @click="handleReset">
          <el-icon><Refresh /></el-icon>
          重置
        </el-button>
      </el-form-item>
    </el-form>

    <div class="table-container">
      <el-table
        :data="tableData"
        v-loading="loading"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="typeName" label="预警类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.type === 1 ? 'danger' : 'warning'">
              {{ row.typeName }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="productCode" label="商品编码" width="120" />
        <el-table-column prop="productName" label="商品名称" min-width="150" />
        <el-table-column prop="warehouseName" label="所属仓库" width="140" />
        <el-table-column prop="currentQty" label="当前库存" width="100" align="right">
          <template #default="{ row }">
            <span :style="{ color: row.type === 1 ? '#f56c6c' : '#e6a23c' }">
              {{ row.currentQty }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="limitQty" label="预警阈值" width="100" align="right" />
        <el-table-column prop="statusName" label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'warning'">
              {{ row.statusName }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="alarmTime" label="预警时间" width="160" />
        <el-table-column prop="handleUser" label="处理人" width="90" />
        <el-table-column prop="handleTime" label="处理时间" width="160" />
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button
              v-if="row.status === 0"
              type="success"
              link
              @click="handleProcess(row)"
            >
              处理
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="pagination-container">
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <el-dialog
      v-model="viewDialogVisible"
      title="库存预警详情"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="预警类型">
          <el-tag :type="viewData.type === 1 ? 'danger' : 'warning'">{{ viewData.typeName }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="viewData.status === 1 ? 'success' : 'warning'">{{ viewData.statusName }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="商品编码">{{ viewData.productCode }}</el-descriptions-item>
        <el-descriptions-item label="商品名称">{{ viewData.productName }}</el-descriptions-item>
        <el-descriptions-item label="所属仓库">{{ viewData.warehouseName }}</el-descriptions-item>
        <el-descriptions-item label="当前库存">
          <span :style="{ color: viewData.type === 1 ? '#f56c6c' : '#e6a23c' }">{{ viewData.currentQty }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="预警阈值">{{ viewData.limitQty }}</el-descriptions-item>
        <el-descriptions-item label="预警时间">{{ viewData.alarmTime }}</el-descriptions-item>
        <el-descriptions-item label="处理人">{{ viewData.handleUser || '未处理' }}</el-descriptions-item>
        <el-descriptions-item label="处理时间">{{ viewData.handleTime || '未处理' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="viewDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { mockStockAlarm, getMockList } from '@/mock'

const loading = ref(false)
const viewDialogVisible = ref(false)
const viewData = ref({})

const searchForm = reactive({
  keyword: '',
  type: null,
  status: null
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref([])

function loadData() {
  loading.value = true
  setTimeout(() => {
    let result = [...mockStockAlarm]
    
    if (searchForm.keyword) {
      const keyword = searchForm.keyword.toLowerCase()
      result = result.filter(item => 
        item.productCode.toLowerCase().includes(keyword) ||
        item.productName.toLowerCase().includes(keyword)
      )
    }
    if (searchForm.type !== null && searchForm.type !== '') {
      result = result.filter(item => item.type === searchForm.type)
    }
    if (searchForm.status !== null && searchForm.status !== '') {
      result = result.filter(item => item.status === searchForm.status)
    }

    const start = (pagination.page - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    
    tableData.value = result.slice(start, end)
    pagination.total = result.length
    loading.value = false
  }, 300)
}

function handleSearch() {
  pagination.page = 1
  loadData()
}

function handleReset() {
  searchForm.keyword = ''
  searchForm.type = null
  searchForm.status = null
  pagination.page = 1
  loadData()
}

function handleSizeChange(size) {
  pagination.pageSize = size
  loadData()
}

function handleCurrentChange(page) {
  pagination.page = page
  loadData()
}

function handleView(row) {
  viewData.value = { ...row }
  viewDialogVisible.value = true
}

function handleProcess(row) {
  ElMessageBox.confirm(`确定要处理预警「${row.productName}」吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = mockStockAlarm.findIndex(item => item.id === row.id)
    if (index !== -1) {
      mockStockAlarm[index].status = 1
      mockStockAlarm[index].statusName = '已处理'
      mockStockAlarm[index].handleTime = new Date().toLocaleString()
      mockStockAlarm[index].handleUser = '当前用户'
    }
    ElMessage.success('处理成功')
    loadData()
  }).catch(() => {})
}

onMounted(() => {
  loadData()
})
</script>
