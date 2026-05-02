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
      <el-form-item label="业务类型">
        <el-select
          v-model="searchForm.type"
          placeholder="请选择类型"
          clearable
          style="width: 120px"
        >
          <el-option label="入库" :value="1" />
          <el-option label="出库" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="仓库">
        <el-select
          v-model="searchForm.warehouseId"
          placeholder="请选择仓库"
          clearable
          style="width: 150px"
        >
          <el-option
            v-for="wh in warehouses"
            :key="wh.id"
            :label="wh.name"
            :value="wh.id"
          />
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
        <el-table-column prop="bizNo" label="业务单号" width="180" />
        <el-table-column prop="typeName" label="出入库类型" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.type === 1 ? 'success' : 'danger'">
              {{ row.typeName }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="bizType" label="业务类型" width="100" />
        <el-table-column prop="productCode" label="商品编码" width="120" />
        <el-table-column prop="productName" label="商品名称" min-width="150" />
        <el-table-column prop="categoryName" label="商品分类" width="100" />
        <el-table-column prop="warehouseName" label="仓库" width="120" />
        <el-table-column prop="unit" label="单位" width="60" align="center" />
        <el-table-column prop="beforeQty" label="变动前数量" width="100" align="right" />
        <el-table-column prop="quantity" label="变动数量" width="100" align="right">
          <template #default="{ row }">
            <span :style="{ color: row.quantity > 0 ? '#67c23a' : '#f56c6c' }">
              {{ row.quantity > 0 ? '+' : '' }}{{ row.quantity }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="afterQty" label="变动后数量" width="100" align="right" />
        <el-table-column prop="createUser" label="操作人" width="90" />
        <el-table-column prop="createTime" label="操作时间" width="160" />
        <el-table-column label="操作" width="100" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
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
      title="库存流水详情"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="业务单号">{{ viewData.bizNo }}</el-descriptions-item>
        <el-descriptions-item label="出入库类型">
          <el-tag :type="viewData.type === 1 ? 'success' : 'danger'">{{ viewData.typeName }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="业务类型">{{ viewData.bizType }}</el-descriptions-item>
        <el-descriptions-item label="商品编码">{{ viewData.productCode }}</el-descriptions-item>
        <el-descriptions-item label="商品名称">{{ viewData.productName }}</el-descriptions-item>
        <el-descriptions-item label="商品分类">{{ viewData.categoryName }}</el-descriptions-item>
        <el-descriptions-item label="仓库">{{ viewData.warehouseName }}</el-descriptions-item>
        <el-descriptions-item label="单位">{{ viewData.unit }}</el-descriptions-item>
        <el-descriptions-item label="变动前数量">{{ viewData.beforeQty }}</el-descriptions-item>
        <el-descriptions-item label="变动数量">
          <span :style="{ color: viewData.quantity > 0 ? '#67c23a' : '#f56c6c' }">
            {{ viewData.quantity > 0 ? '+' : '' }}{{ viewData.quantity }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="变动后数量">{{ viewData.afterQty }}</el-descriptions-item>
        <el-descriptions-item label="操作人">{{ viewData.createUser }}</el-descriptions-item>
        <el-descriptions-item label="操作时间" :span="2">{{ viewData.createTime }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="viewDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { mockStockJournal, mockWarehouses, getMockList } from '@/mock'

const loading = ref(false)
const viewDialogVisible = ref(false)
const viewData = ref({})

const warehouses = mockWarehouses

const searchForm = reactive({
  keyword: '',
  type: null,
  warehouseId: null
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
    let result = [...mockStockJournal]
    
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
    if (searchForm.warehouseId) {
      result = result.filter(item => item.warehouseId === searchForm.warehouseId)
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
  searchForm.warehouseId = null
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

onMounted(() => {
  loadData()
})
</script>
