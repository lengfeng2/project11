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
      <el-form-item label="入库类型">
        <el-select
          v-model="searchForm.type"
          placeholder="请选择类型"
          clearable
          style="width: 130px"
        >
          <el-option label="采购入库" :value="1" />
          <el-option label="调拨入库" :value="2" />
          <el-option label="退货入库" :value="3" />
          <el-option label="盘盈入库" :value="4" />
        </el-select>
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
        新增入库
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
        <el-table-column prop="typeName" label="入库类型" width="100" />
        <el-table-column prop="warehouseName" label="入库仓库" width="140" />
        <el-table-column prop="supplierName" label="供应商" width="140" />
        <el-table-column prop="totalAmount" label="入库金额" width="120" align="right">
          <template #default="{ row }">
            ¥{{ row.totalAmount }}
          </template>
        </el-table-column>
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
            <el-form-item label="入库类型" prop="type">
              <el-select v-model="form.type" placeholder="请选择入库类型" style="width: 100%">
                <el-option label="采购入库" :value="1" />
                <el-option label="调拨入库" :value="2" />
                <el-option label="退货入库" :value="3" />
                <el-option label="盘盈入库" :value="4" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入库仓库" prop="warehouseId">
              <el-select v-model="form.warehouseId" placeholder="请选择入库仓库" style="width: 100%">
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
        <el-form-item label="供应商" prop="supplierId">
          <el-select v-model="form.supplierId" placeholder="请选择供应商" style="width: 100%">
            <el-option
              v-for="sup in suppliers"
              :key="sup.id"
              :label="sup.name"
              :value="sup.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="入库明细">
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
            <el-table-column label="数量" width="100">
              <template #default="{ $index }">
                <el-input-number
                  v-model="form.details[$index].quantity"
                  :min="1"
                  style="width: 100%"
                />
              </template>
            </el-table-column>
            <el-table-column label="单价" width="120">
              <template #default="{ $index }">
                <el-input-number
                  v-model="form.details[$index].price"
                  :min="0"
                  :precision="2"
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
      title="入库单详情"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="单据编号">{{ viewData.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="入库类型">{{ viewData.typeName }}</el-descriptions-item>
        <el-descriptions-item label="入库仓库">{{ viewData.warehouseName }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ viewData.supplierName }}</el-descriptions-item>
        <el-descriptions-item label="入库金额">¥{{ viewData.totalAmount }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(viewData.status)">{{ viewData.statusName }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="制单人">{{ viewData.createUser }}</el-descriptions-item>
        <el-descriptions-item label="制单时间">{{ viewData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="审核时间">{{ viewData.auditTime || '未审核' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ viewData.remark || '无' }}</el-descriptions-item>
      </el-descriptions>
      <div style="margin-top: 20px;">
        <div style="margin-bottom: 10px; font-weight: bold;">入库明细：</div>
        <el-table :data="viewDetails" border style="width: 100%">
          <el-table-column prop="productName" label="商品名称" min-width="150" />
          <el-table-column prop="productCode" label="商品编码" width="120" />
          <el-table-column prop="quantity" label="数量" width="80" align="center" />
          <el-table-column prop="price" label="单价" width="100" align="right">
            <template #default="{ row }">
              ¥{{ row.price }}
            </template>
          </el-table-column>
          <el-table-column prop="amount" label="金额" width="120" align="right">
            <template #default="{ row }">
              ¥{{ row.amount }}
            </template>
          </el-table-column>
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
import { mockStockIn, mockWarehouses, mockSuppliers, mockProducts, getMockList } from '@/mock'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const formRef = ref(null)

const viewData = ref({})
const viewDetails = ref([])

const warehouses = mockWarehouses
const suppliers = mockSuppliers
const products = mockProducts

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
  id: null,
  type: 1,
  warehouseId: null,
  supplierId: null,
  details: [{ productId: null, quantity: 1, price: 0 }],
  remark: ''
}

const form = reactive({ ...defaultForm })

const isEdit = computed(() => !!form.id)
const dialogTitle = computed(() => isEdit.value ? '编辑入库单' : '新增入库单')

const rules = {
  type: [{ required: true, message: '请选择入库类型', trigger: 'change' }],
  warehouseId: [{ required: true, message: '请选择入库仓库', trigger: 'change' }]
}

function getStatusType(status) {
  const map = { 0: 'warning', 1: 'success', 2: 'info' }
  return map[status] || 'info'
}

function loadData() {
  loading.value = true
  setTimeout(() => {
    let result = [...mockStockIn]
    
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
  Object.assign(form, { ...defaultForm })
  form.details = [{ productId: null, quantity: 1, price: 0 }]
  dialogVisible.value = true
}

function generateMockDetails(totalAmount) {
  const detailCount = Math.floor(Math.random() * 3) + 1
  const details = []
  const avgPrice = totalAmount / detailCount

  for (let i = 0; i < detailCount; i++) {
    const product = products[i % products.length]
    const quantity = Math.floor(Math.random() * 10) + 1
    const price = i < detailCount - 1 ? avgPrice : totalAmount - avgPrice * (detailCount - 1)
    details.push({
      productId: product?.id || null,
      productName: product?.name || '',
      productCode: product?.code || '',
      quantity,
      price: price.toFixed(2)
    })
  }
  return details
}

function handleEdit(row) {
  Object.assign(form, { ...row })
  const mockDetails = generateMockDetails(parseFloat(row.totalAmount || '0'))
  form.details = mockDetails.map(d => ({
    productId: d.productId,
    quantity: d.quantity,
    price: parseFloat(d.price)
  }))
  dialogVisible.value = true
}

function handleView(row) {
  viewData.value = { ...row }
  const mockDetails = generateMockDetails(parseFloat(row.totalAmount || '0'))
  viewDetails.value = mockDetails.map(d => ({
    ...d,
    amount: (d.quantity * parseFloat(d.price)).toFixed(2)
  }))
  viewDialogVisible.value = true
}

function addDetail() {
  form.details.push({ productId: null, quantity: 1, price: 0 })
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
    const warehouse = warehouses.find(w => w.id === form.warehouseId)
    const supplier = suppliers.find(s => s.id === form.supplierId)
    mockStockIn.unshift({
      id: Date.now(),
      orderNo: `SI${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(Math.floor(Math.random() * 1000000)).padStart(6, '0')}`,
      type: form.type,
      typeName: ['采购入库', '调拨入库', '退货入库', '盘盈入库'][form.type - 1],
      warehouseId: form.warehouseId,
      warehouseName: warehouse?.name || '',
      supplierId: form.supplierId,
      supplierName: supplier?.name || '',
      totalAmount: (form.details.reduce((sum, d) => sum + d.quantity * d.price, 0)).toFixed(2),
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
  ElMessageBox.confirm(`确定要审核入库单「${row.orderNo}」吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = mockStockIn.findIndex(item => item.id === row.id)
    if (index !== -1) {
      mockStockIn[index].status = 1
      mockStockIn[index].statusName = '已审核'
      mockStockIn[index].auditTime = new Date().toLocaleString()
    }
    ElMessage.success('审核成功')
    loadData()
  }).catch(() => {})
}

function handleInvalid(row) {
  ElMessageBox.confirm(`确定要作废入库单「${row.orderNo}」吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = mockStockIn.findIndex(item => item.id === row.id)
    if (index !== -1) {
      mockStockIn[index].status = 2
      mockStockIn[index].statusName = '已作废'
    }
    ElMessage.success('作废成功')
    loadData()
  }).catch(() => {})
}

onMounted(() => {
  loadData()
})
</script>
