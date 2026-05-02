<template>
  <div class="page-container">
    <el-form :inline="true" :model="searchForm" class="search-form">
      <el-form-item label="操作模块">
        <el-select
          v-model="searchForm.module"
          placeholder="请选择模块"
          clearable
          style="width: 140px"
        >
          <el-option label="商品管理" value="商品管理" />
          <el-option label="仓库管理" value="仓库管理" />
          <el-option label="供应商管理" value="供应商管理" />
          <el-option label="入库管理" value="入库管理" />
          <el-option label="出库管理" value="出库管理" />
          <el-option label="库存盘点" value="库存盘点" />
          <el-option label="库存调拨" value="库存调拨" />
          <el-option label="用户管理" value="用户管理" />
          <el-option label="系统设置" value="系统设置" />
        </el-select>
      </el-form-item>
      <el-form-item label="操作类型">
        <el-select
          v-model="searchForm.type"
          placeholder="请选择类型"
          clearable
          style="width: 120px"
        >
          <el-option label="新增" :value="1" />
          <el-option label="修改" :value="2" />
          <el-option label="删除" :value="3" />
          <el-option label="审核" :value="4" />
          <el-option label="登录" :value="5" />
          <el-option label="导出" :value="6" />
        </el-select>
      </el-form-item>
      <el-form-item label="操作状态">
        <el-select
          v-model="searchForm.status"
          placeholder="请选择状态"
          clearable
          style="width: 120px"
        >
          <el-option label="成功" :value="1" />
          <el-option label="失败" :value="0" />
        </el-select>
      </el-form-item>
      <el-form-item label="操作人">
        <el-input
          v-model="searchForm.keyword"
          placeholder="请输入操作人"
          clearable
          style="width: 150px"
        />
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
        <el-table-column prop="module" label="操作模块" width="120" />
        <el-table-column prop="typeName" label="操作类型" width="80" />
        <el-table-column prop="content" label="操作内容" min-width="180" show-overflow-tooltip />
        <el-table-column prop="requestUrl" label="请求URL" min-width="150" show-overflow-tooltip />
        <el-table-column prop="requestMethod" label="请求方式" width="80" align="center">
          <template #default="{ row }">
            <el-tag size="small">{{ row.requestMethod }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="ip" label="IP地址" width="130" />
        <el-table-column prop="browser" label="浏览器" width="100" />
        <el-table-column prop="os" label="操作系统" width="100" />
        <el-table-column prop="statusName" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
              {{ row.statusName }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="executeTime" label="执行时间" width="90" align="right">
          <template #default="{ row }">
            {{ row.executeTime }}ms
          </template>
        </el-table-column>
        <el-table-column prop="createUser" label="操作人" width="90" />
        <el-table-column prop="createTime" label="操作时间" width="160" />
        <el-table-column label="操作" width="100" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">详情</el-button>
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
      v-model="detailVisible"
      title="日志详情"
      width="700px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="操作模块">{{ currentLog.module }}</el-descriptions-item>
        <el-descriptions-item label="操作类型">{{ currentLog.typeName }}</el-descriptions-item>
        <el-descriptions-item label="操作内容" :span="2">{{ currentLog.content }}</el-descriptions-item>
        <el-descriptions-item label="请求URL" :span="2">{{ currentLog.requestUrl }}</el-descriptions-item>
        <el-descriptions-item label="请求方式">{{ currentLog.requestMethod }}</el-descriptions-item>
        <el-descriptions-item label="操作状态">
          <el-tag :type="currentLog.status === 1 ? 'success' : 'danger'">
            {{ currentLog.statusName }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="请求参数" :span="2">
          <pre style="margin: 0; white-space: pre-wrap; word-break: break-all;">{{ currentLog.requestParams }}</pre>
        </el-descriptions-item>
        <el-descriptions-item label="响应结果" :span="2">
          <pre style="margin: 0; white-space: pre-wrap; word-break: break-all;">{{ currentLog.responseResult }}</pre>
        </el-descriptions-item>
        <el-descriptions-item label="IP地址">{{ currentLog.ip }}</el-descriptions-item>
        <el-descriptions-item label="地理位置">{{ currentLog.location }}</el-descriptions-item>
        <el-descriptions-item label="浏览器">{{ currentLog.browser }}</el-descriptions-item>
        <el-descriptions-item label="操作系统">{{ currentLog.os }}</el-descriptions-item>
        <el-descriptions-item label="执行时间">{{ currentLog.executeTime }}ms</el-descriptions-item>
        <el-descriptions-item label="操作人">{{ currentLog.createUser }}</el-descriptions-item>
        <el-descriptions-item label="操作时间" :span="2">{{ currentLog.createTime }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { mockOperationLogs, getMockList } from '@/mock'

const loading = ref(false)
const detailVisible = ref(false)
const currentLog = ref({})

const searchForm = reactive({
  keyword: '',
  module: '',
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
    let result = [...mockOperationLogs]
    
    if (searchForm.keyword) {
      const keyword = searchForm.keyword.toLowerCase()
      result = result.filter(item => item.createUser.toLowerCase().includes(keyword))
    }
    if (searchForm.module) {
      result = result.filter(item => item.module === searchForm.module)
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
  searchForm.module = ''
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
  currentLog.value = row
  detailVisible.value = true
}

onMounted(() => {
  loadData()
})
</script>
