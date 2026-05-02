<template>
  <div class="page-container">
    <el-form :inline="true" :model="searchForm" class="search-form">
      <el-form-item label="单据编号">
        <el-input
          v-model="searchForm.keyword"
          placeholder="请输入单据编号"
          clearable
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item label="盘点类型">
        <el-select
          v-model="searchForm.type"
          placeholder="请选择类型"
          clearable
          style="width: 120px"
        >
          <el-option label="全盘" :value="1" />
          <el-option label="抽盘" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态">
        <el-select
          v-model="searchForm.status"
          placeholder="请选择状态"
          clearable
          style="width: 120px"
        >
          <el-option label="进行中" :value="0" />
          <el-option label="已完成" :value="1" />
          <el-option label="已作废" :value="2" />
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

    <div style="margin-bottom: 15px;">
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新增盘点
      </el-button>
    </div>

    <div class="table-container">
      <el-table
        :data="tableData"
        v-loading="loading"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="orderNo" label="单据编号" width="180" />
        <el-table-column prop="typeName" label="盘点类型" width="100" />
        <el-table-column prop="warehouseName" label="盘点仓库" width="140" />
        <el-table-column prop="totalQty" label="盘点商品数" width="110" align="right" />
        <el-table-column prop="profitQty" label="盘盈数量" width="90" align="right">
          <template #default="{ row }">
            <span style="color: #67c23a">{{ row.profitQty }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="lossQty" label="盘亏数量" width="90" align="right">
          <template #default="{ row }">
            <span style="color: #f56c6c">{{ row.lossQty }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="statusName" label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ row.statusName }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createUser" label="盘点人" width="90" />
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column prop="finishTime" label="完成时间" width="160" />
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button
              v-if="row.status === 0"
              type="success"
              link
              @click="handleFinish(row)"
            >
              完成
            </el-button>
            <el-button
              v-if="row.status === 0"
              type="danger"
              link
              @click="handleInvalid(row)"
            >
              作废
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
      v-model="dialogVisible"
      title="新增盘点"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        class="dialog-form"
      >
        <el-form-item label="盘点类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio :value="1">全盘</el-radio>
            <el-radio :value="2">抽盘</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="盘点仓库" prop="warehouseId">
          <el-select v-model="form.warehouseId" placeholder="请选择盘点仓库" style="width: 100%">
            <el-option
              v-for="wh in warehouses"
              :key="wh.id"
              :label="wh.name"
              :value="wh.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="viewDialogVisible"
      title="盘点单详情"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="单据编号">{{ viewData.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="盘点类型">{{ viewData.typeName }}</el-descriptions-item>
        <el-descriptions-item label="盘点仓库">{{ viewData.warehouseName }}</el-descriptions-item>
        <el-descriptions-item label="盘点商品数">{{ viewData.totalQty }}</el-descriptions-item>
        <el-descriptions-item label="盘盈数量">
          <span style="color: #67c23a">{{ viewData.profitQty }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="盘亏数量">
          <span style="color: #f56c6c">{{ viewData.lossQty }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(viewData.status)">{{ viewData.statusName }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="盘点人">{{ viewData.createUser }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ viewData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="完成时间">{{ viewData.finishTime || '未完成' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ viewData.remark || '无' }}</el-descriptions-item>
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
import { mockStockCheck, mockWarehouses, getMockList } from '@/mock'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const formRef = ref(null)

const viewData = ref({})
const warehouses = mockWarehouses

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

const defaultForm = {
  type: 1,
  warehouseId: null,
  remark: ''
}

const form = reactive({ ...defaultForm })

const rules = {
  type: [{ required: true, message: '请选择盘点类型', trigger: 'change' }],
  warehouseId: [{ required: true, message: '请选择盘点仓库', trigger: 'change' }]
}

function getStatusType(status) {
  const map = { 0: 'warning', 1: 'success', 2: 'info' }
  return map[status] || 'info'
}

function loadData() {
  loading.value = true
  setTimeout(() => {
    let result = [...mockStockCheck]
    
    if (searchForm.keyword) {
      const keyword = searchForm.keyword.toLowerCase()
      result = result.filter(item => item.orderNo.toLowerCase().includes(keyword))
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

function handleAdd() {
  Object.assign(form, defaultForm)
  dialogVisible.value = true
}

function handleView(row) {
  viewData.value = { ...row }
  viewDialogVisible.value = true
}

async function handleSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  setTimeout(() => {
    const warehouse = warehouses.find(w => w.id === form.warehouseId)
    mockStockCheck.unshift({
      id: Date.now(),
      orderNo: `SC${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(Math.floor(Math.random() * 1000000)).padStart(6, '0')}`,
      type: form.type,
      typeName: form.type === 1 ? '全盘' : '抽盘',
      warehouseId: form.warehouseId,
      warehouseName: warehouse?.name || '',
      totalQty: 0,
      profitQty: 0,
      lossQty: 0,
      status: 0,
      statusName: '进行中',
      createUser: '当前用户',
      createTime: new Date().toLocaleString(),
      finishTime: null,
      remark: form.remark
    })
    ElMessage.success('新增成功')
    submitLoading.value = false
    dialogVisible.value = false
    loadData()
  }, 500)
}

function handleFinish(row) {
  ElMessageBox.confirm(`确定要完成盘点单「${row.orderNo}」吗？完成后不可修改。`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = mockStockCheck.findIndex(item => item.id === row.id)
    if (index !== -1) {
      mockStockCheck[index].status = 1
      mockStockCheck[index].statusName = '已完成'
      mockStockCheck[index].finishTime = new Date().toLocaleString()
    }
    ElMessage.success('盘点完成')
    loadData()
  }).catch(() => {})
}

function handleInvalid(row) {
  ElMessageBox.confirm(`确定要作废盘点单「${row.orderNo}」吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = mockStockCheck.findIndex(item => item.id === row.id)
    if (index !== -1) {
      mockStockCheck[index].status = 2
      mockStockCheck[index].statusName = '已作废'
    }
    ElMessage.success('作废成功')
    loadData()
  }).catch(() => {})
}

onMounted(() => {
  loadData()
})
</script>
