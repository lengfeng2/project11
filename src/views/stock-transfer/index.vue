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
      <el-form-item label="状态">
        <el-select
          v-model="searchForm.status"
          placeholder="请选择状态"
          clearable
          style="width: 120px"
        >
          <el-option label="待审核" :value="0" />
          <el-option label="已审核" :value="1" />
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
        新增调拨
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
        <el-table-column prop="fromWarehouseName" label="调出仓库" width="140" />
        <el-table-column prop="toWarehouseName" label="调入仓库" width="140" />
        <el-table-column prop="totalQty" label="调拨数量" width="100" align="right" />
        <el-table-column prop="statusName" label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ row.statusName }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createUser" label="制单人" width="90" />
        <el-table-column prop="createTime" label="制单时间" width="160" />
        <el-table-column prop="auditTime" label="审核时间" width="160" />
        <el-table-column label="操作" width="250" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button
              v-if="row.status === 0"
              type="success"
              link
              @click="handleAudit(row)"
            >
              审核
            </el-button>
            <el-button
              v-if="row.status === 0"
              type="warning"
              link
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.status === 0"
              type="danger"
              link
              @click="handleInvalid(row)"
            >
              作废
            </el-button>
            <el-button
              v-if="row.status === 1"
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
      :title="dialogTitle"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        class="dialog-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="调出仓库" prop="fromWarehouseId">
              <el-select v-model="form.fromWarehouseId" placeholder="请选择调出仓库" style="width: 100%">
                <el-option
                  v-for="wh in warehouses"
                  :key="wh.id"
                  :label="wh.name"
                  :value="wh.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="调入仓库" prop="toWarehouseId">
              <el-select v-model="form.toWarehouseId" placeholder="请选择调入仓库" style="width: 100%">
                <el-option
                  v-for="wh in warehouses"
                  :key="wh.id"
                  :label="wh.name"
                  :value="wh.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="调拨明细">
          <el-table :data="form.details" border style="width: 100%">
            <el-table-column label="商品" min-width="150">
              <template #default="{ $index }">
                <el-select
                  v-model="form.details[$index].productId"
                  placeholder="请选择商品"
                  style="width: 100%"
                >
                  <el-option
                    v-for="p in products"
                    :key="p.id"
                    :label="p.name"
                    :value="p.id"
                  />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="数量" width="120">
              <template #default="{ $index }">
                <el-input-number
                  v-model="form.details[$index].quantity"
                  :min="1"
                  style="width: 100%"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" align="center">
              <template #default="{ $index }">
                <el-button type="danger" link @click="removeDetail($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <div style="margin-top: 10px;">
            <el-button type="primary" link @click="addDetail">
              <el-icon><Plus /></el-icon>
              添加商品
            </el-button>
          </div>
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
      title="调拨单详情"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="单据编号">{{ viewData.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="调拨数量">{{ viewData.totalQty }}</el-descriptions-item>
        <el-descriptions-item label="调出仓库">{{ viewData.fromWarehouseName }}</el-descriptions-item>
        <el-descriptions-item label="调入仓库">{{ viewData.toWarehouseName }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(viewData.status)">{{ viewData.statusName }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="制单人">{{ viewData.createUser }}</el-descriptions-item>
        <el-descriptions-item label="制单时间">{{ viewData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="审核时间">{{ viewData.auditTime || '未审核' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ viewData.remark || '无' }}</el-descriptions-item>
      </el-descriptions>
      <div style="margin-top: 20px;">
        <div style="margin-bottom: 10px; font-weight: bold;">调拨明细：</div>
        <el-table :data="viewDetails" border style="width: 100%">
          <el-table-column prop="productName" label="商品名称" min-width="150" />
          <el-table-column prop="productCode" label="商品编码" width="120" />
          <el-table-column prop="quantity" label="数量" width="80" align="center" />
        </el-table>
      </div>
      <template #footer>
        <el-button @click="viewDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { mockStockTransfer, mockWarehouses, mockProducts, getMockList } from '@/mock'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const formRef = ref(null)

const viewData = ref({})
const viewDetails = ref([])

const warehouses = mockWarehouses
const products = mockProducts

const searchForm = reactive({
  keyword: '',
  status: null
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref([])

const defaultForm = {
  id: null,
  fromWarehouseId: null,
  toWarehouseId: null,
  details: [{ productId: null, quantity: 1 }],
  remark: ''
}

const form = reactive({ ...defaultForm })

const isEdit = computed(() => !!form.id)
const dialogTitle = computed(() => isEdit.value ? '编辑调拨单' : '新增调拨单')

const rules = {
  fromWarehouseId: [{ required: true, message: '请选择调出仓库', trigger: 'change' }],
  toWarehouseId: [{ required: true, message: '请选择调入仓库', trigger: 'change' }]
}

function getStatusType(status) {
  const map = { 0: 'warning', 1: 'success', 2: 'info' }
  return map[status] || 'info'
}

function loadData() {
  loading.value = true
  setTimeout(() => {
    let result = [...mockStockTransfer]
    
    if (searchForm.keyword) {
      const keyword = searchForm.keyword.toLowerCase()
      result = result.filter(item => item.orderNo.toLowerCase().includes(keyword))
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
  Object.assign(form, { ...defaultForm })
  form.details = [{ productId: null, quantity: 1 }]
  dialogVisible.value = true
}

function generateMockDetails(totalQty) {
  const detailCount = Math.floor(Math.random() * 3) + 1
  const details = []
  const avgQty = Math.ceil(totalQty / detailCount)

  for (let i = 0; i < detailCount; i++) {
    const product = products[i % products.length]
    const quantity = i < detailCount - 1 ? avgQty : totalQty - avgQty * (detailCount - 1)
    details.push({
      productId: product?.id || null,
      productName: product?.name || '',
      productCode: product?.code || '',
      quantity: Math.max(1, quantity)
    })
  }
  return details
}

function handleEdit(row) {
  Object.assign(form, { ...row })
  const mockDetails = generateMockDetails(row.totalQty || 1)
  form.details = mockDetails.map(d => ({
    productId: d.productId,
    quantity: d.quantity
  }))
  dialogVisible.value = true
}

function handleView(row) {
  viewData.value = { ...row }
  viewDetails.value = generateMockDetails(row.totalQty || 1)
  viewDialogVisible.value = true
}

function addDetail() {
  form.details.push({ productId: null, quantity: 1 })
}

function removeDetail(index) {
  if (form.details.length > 1) {
    form.details.splice(index, 1)
  } else {
    ElMessage.warning('至少需要一条明细')
  }
}

async function handleSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  setTimeout(() => {
    const fromWh = warehouses.find(w => w.id === form.fromWarehouseId)
    const toWh = warehouses.find(w => w.id === form.toWarehouseId)
    mockStockTransfer.unshift({
      id: Date.now(),
      orderNo: `ST${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(Math.floor(Math.random() * 1000000)).padStart(6, '0')}`,
      fromWarehouseId: form.fromWarehouseId,
      fromWarehouseName: fromWh?.name || '',
      toWarehouseId: form.toWarehouseId,
      toWarehouseName: toWh?.name || '',
      totalQty: form.details.reduce((sum, d) => sum + d.quantity, 0),
      status: 0,
      statusName: '待审核',
      createUser: '当前用户',
      createTime: new Date().toLocaleString(),
      auditTime: null,
      remark: form.remark
    })
    ElMessage.success('新增成功')
    submitLoading.value = false
    dialogVisible.value = false
    loadData()
  }, 500)
}

function handleAudit(row) {
  ElMessageBox.confirm(`确定要审核调拨单「${row.orderNo}」吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = mockStockTransfer.findIndex(item => item.id === row.id)
    if (index !== -1) {
      mockStockTransfer[index].status = 1
      mockStockTransfer[index].statusName = '已审核'
      mockStockTransfer[index].auditTime = new Date().toLocaleString()
    }
    ElMessage.success('审核成功')
    loadData()
  }).catch(() => {})
}

function handleInvalid(row) {
  ElMessageBox.confirm(`确定要作废调拨单「${row.orderNo}」吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = mockStockTransfer.findIndex(item => item.id === row.id)
    if (index !== -1) {
      mockStockTransfer[index].status = 2
      mockStockTransfer[index].statusName = '已作废'
    }
    ElMessage.success('作废成功')
    loadData()
  }).catch(() => {})
}

onMounted(() => {
  loadData()
})
</script>
