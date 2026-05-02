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
      <el-form-item label="商品分类">
        <el-select
          v-model="searchForm.categoryId"
          placeholder="请选择分类"
          clearable
          style="width: 150px"
        >
          <el-option
            v-for="cat in categories"
            :key="cat.id"
            :label="cat.name"
            :value="cat.id"
          />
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
        <el-table-column prop="productCode" label="商品编码" width="140" />
        <el-table-column prop="productName" label="商品名称" min-width="200" />
        <el-table-column prop="categoryName" label="商品分类" width="100" />
        <el-table-column prop="warehouseName" label="所属仓库" width="140" />
        <el-table-column prop="unit" label="单位" width="60" align="center" />
        <el-table-column prop="quantity" label="当前库存" width="100" align="right">
          <template #default="{ row }">
            <span :style="{ color: getStockColor(row) }">{{ row.quantity }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="lockQuantity" label="锁定库存" width="90" align="right" />
        <el-table-column prop="minStock" label="预警下限" width="80" align="center" />
        <el-table-column prop="maxStock" label="预警上限" width="80" align="center" />
        <el-table-column prop="lastInTime" label="最后入库" width="160" />
        <el-table-column prop="lastOutTime" label="最后出库" width="160" />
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { mockInventory, mockCategories, mockWarehouses, getMockList } from '@/mock'

const loading = ref(false)

const categories = mockCategories
const warehouses = mockWarehouses

const searchForm = reactive({
  keyword: '',
  categoryId: null,
  warehouseId: null
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref([])

function getStockColor(row) {
  if (row.quantity <= row.minStock) {
    return '#f56c6c'
  }
  if (row.quantity >= row.maxStock) {
    return '#e6a23c'
  }
  return '#333'
}

function loadData() {
  loading.value = true
  setTimeout(() => {
    let result = [...mockInventory]
    
    if (searchForm.keyword) {
      const keyword = searchForm.keyword.toLowerCase()
      result = result.filter(item => 
        item.productCode.toLowerCase().includes(keyword) ||
        item.productName.toLowerCase().includes(keyword)
      )
    }
    if (searchForm.categoryId) {
      result = result.filter(item => item.categoryId === searchForm.categoryId)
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
  searchForm.categoryId = null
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

onMounted(() => {
  loadData()
})
</script>
