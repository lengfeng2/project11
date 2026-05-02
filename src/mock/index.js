import dayjs from 'dayjs'

const generateId = () => Date.now() + Math.floor(Math.random() * 1000)

export const mockProducts = (() => {
  const categories = ['电子产品', '办公用品', '生活用品', '食品饮料', '服装鞋帽']
  const units = ['件', '台', '个', '箱', '盒', '套']
  const statuses = [1, 0]
  const products = []

  const productNames = [
    '华为笔记本电脑 MateBook 14', '联想台式机 ThinkCentre', '戴尔显示器 27英寸',
    '惠普打印机 LaserJet Pro', '爱普生扫描仪 V600', '罗技无线键鼠套装',
    '小米手环 8', '苹果无线耳机 AirPods', '三星固态硬盘 1TB', '金士顿内存条 16GB',
    'A4打印纸 70g', '中性笔 黑色 12支', '文件夹 蓝色', '订书机 标准型',
    '计算器 12位', '保温杯 500ml', '雨伞 自动折叠', '笔记本 商务款',
    '抽纸 3层100抽', '洗手液 500ml'
  ]

  for (let i = 1; i <= 50; i++) {
    products.push({
      id: i,
      code: `PROD${String(i).padStart(6, '0')}`,
      name: productNames[i % productNames.length],
      categoryId: (i % 5) + 1,
      categoryName: categories[i % 5],
      unit: units[i % 6],
      spec: `规格${i}`,
      purchasePrice: (Math.random() * 5000 + 100).toFixed(2),
      salePrice: (Math.random() * 8000 + 200).toFixed(2),
      minStock: Math.floor(Math.random() * 10) + 1,
      maxStock: Math.floor(Math.random() * 100) + 50,
      status: statuses[i % 2],
      createTime: dayjs().subtract(Math.floor(Math.random() * 365), 'day').format('YYYY-MM-DD HH:mm:ss'),
      remark: i % 3 === 0 ? `备注信息${i}` : ''
    })
  }
  return products
})()

export const mockCategories = [
  { id: 1, name: '电子产品', code: 'ELEC', sort: 1, status: 1, createTime: '2024-01-01 10:00:00' },
  { id: 2, name: '办公用品', code: 'OFFI', sort: 2, status: 1, createTime: '2024-01-02 10:00:00' },
  { id: 3, name: '生活用品', code: 'LIFE', sort: 3, status: 1, createTime: '2024-01-03 10:00:00' },
  { id: 4, name: '食品饮料', code: 'FOOD', sort: 4, status: 0, createTime: '2024-01-04 10:00:00' },
  { id: 5, name: '服装鞋帽', code: 'CLOT', sort: 5, status: 1, createTime: '2024-01-05 10:00:00' }
]

export const mockWarehouses = [
  { id: 1, name: '北京中心仓库', code: 'BJ001', address: '北京市朝阳区建国路88号', manager: '张三', phone: '13800138001', status: 1, createTime: '2024-01-01 10:00:00' },
  { id: 2, name: '上海分仓库', code: 'SH001', address: '上海市浦东新区陆家嘴金融中心', manager: '李四', phone: '13800138002', status: 1, createTime: '2024-01-02 10:00:00' },
  { id: 3, name: '广州保税仓库', code: 'GZ001', address: '广州市天河区珠江新城', manager: '王五', phone: '13800138003', status: 1, createTime: '2024-01-03 10:00:00' },
  { id: 4, name: '成都西部仓库', code: 'CD001', address: '成都市高新区天府大道', manager: '赵六', phone: '13800138004', status: 0, createTime: '2024-01-04 10:00:00' },
  { id: 5, name: '深圳前海仓库', code: 'SZ001', address: '深圳市南山区前海自贸区', manager: '钱七', phone: '13800138005', status: 1, createTime: '2024-01-05 10:00:00' }
]

export const mockSuppliers = (() => {
  const suppliers = []
  const supplierNames = ['华为技术有限公司', '联想集团', '戴尔中国', '惠普中国', '爱普生中国', '罗技科技', '小米科技', '苹果中国', '三星电子', '金士顿科技']
  
  for (let i = 0; i < supplierNames.length; i++) {
    suppliers.push({
      id: i + 1,
      name: supplierNames[i],
      code: `SUP${String(i + 1).padStart(4, '0')}`,
      contact: `联系人${i + 1}`,
      phone: `13800${String(i + 1).padStart(6, '0')}`,
      email: `supplier${i + 1}@example.com`,
      address: `地址${i + 1}`,
      status: i % 3 === 0 ? 0 : 1,
      createTime: dayjs().subtract(Math.floor(Math.random() * 365), 'day').format('YYYY-MM-DD HH:mm:ss'),
      remark: i % 2 === 0 ? `备注信息${i + 1}` : ''
    })
  }
  return suppliers
})()

export const mockInventory = (() => {
  const inventory = []
  for (let i = 1; i <= 30; i++) {
    const product = mockProducts[i - 1]
    const quantity = Math.floor(Math.random() * 500) + 10
    inventory.push({
      id: i,
      productId: product.id,
      productCode: product.code,
      productName: product.name,
      categoryId: product.categoryId,
      categoryName: product.categoryName,
      warehouseId: (i % 5) + 1,
      warehouseName: mockWarehouses[i % 5].name,
      unit: product.unit,
      quantity: quantity,
      lockQuantity: Math.floor(quantity * 0.1),
      minStock: product.minStock,
      maxStock: product.maxStock,
      lastInTime: dayjs().subtract(Math.floor(Math.random() * 30), 'day').format('YYYY-MM-DD HH:mm:ss'),
      lastOutTime: dayjs().subtract(Math.floor(Math.random() * 15), 'day').format('YYYY-MM-DD HH:mm:ss')
    })
  }
  return inventory
})()

export const mockStockIn = (() => {
  const stockIn = []
  const types = [
    { value: 1, label: '采购入库' },
    { value: 2, label: '调拨入库' },
    { value: 3, label: '退货入库' },
    { value: 4, label: '盘盈入库' }
  ]
  const statuses = [
    { value: 0, label: '待审核' },
    { value: 1, label: '已审核' },
    { value: 2, label: '已作废' }
  ]

  for (let i = 1; i <= 40; i++) {
    const type = types[i % types.length]
    const status = statuses[i % statuses.length]
    stockIn.push({
      id: i,
      orderNo: `SI${dayjs().format('YYYYMMDD')}${String(i).padStart(6, '0')}`,
      type: type.value,
      typeName: type.label,
      warehouseId: (i % 5) + 1,
      warehouseName: mockWarehouses[i % 5].name,
      supplierId: (i % 10) + 1,
      supplierName: mockSuppliers[i % 10].name,
      totalAmount: (Math.random() * 50000 + 1000).toFixed(2),
      status: status.value,
      statusName: status.label,
      createUser: `用户${(i % 5) + 1}`,
      createTime: dayjs().subtract(Math.floor(Math.random() * 90), 'day').format('YYYY-MM-DD HH:mm:ss'),
      auditTime: status.value >= 1 ? dayjs().subtract(Math.floor(Math.random() * 90), 'day').format('YYYY-MM-DD HH:mm:ss') : null,
      remark: i % 4 === 0 ? `入库备注${i}` : ''
    })
  }
  return stockIn
})()

export const mockStockOut = (() => {
  const stockOut = []
  const types = [
    { value: 1, label: '销售出库' },
    { value: 2, label: '调拨出库' },
    { value: 3, label: '领用出库' },
    { value: 4, label: '盘亏出库' }
  ]
  const statuses = [
    { value: 0, label: '待审核' },
    { value: 1, label: '已审核' },
    { value: 2, label: '已作废' }
  ]

  for (let i = 1; i <= 35; i++) {
    const type = types[i % types.length]
    const status = statuses[i % statuses.length]
    stockOut.push({
      id: i,
      orderNo: `SO${dayjs().format('YYYYMMDD')}${String(i).padStart(6, '0')}`,
      type: type.value,
      typeName: type.label,
      warehouseId: (i % 5) + 1,
      warehouseName: mockWarehouses[i % 5].name,
      customer: `客户${i}`,
      totalAmount: (Math.random() * 40000 + 500).toFixed(2),
      status: status.value,
      statusName: status.label,
      createUser: `用户${(i % 5) + 1}`,
      createTime: dayjs().subtract(Math.floor(Math.random() * 90), 'day').format('YYYY-MM-DD HH:mm:ss'),
      auditTime: status.value >= 1 ? dayjs().subtract(Math.floor(Math.random() * 90), 'day').format('YYYY-MM-DD HH:mm:ss') : null,
      remark: i % 4 === 0 ? `出库备注${i}` : ''
    })
  }
  return stockOut
})()

export const mockStockCheck = (() => {
  const stockCheck = []
  const types = [
    { value: 1, label: '全盘' },
    { value: 2, label: '抽盘' }
  ]
  const statuses = [
    { value: 0, label: '进行中' },
    { value: 1, label: '已完成' },
    { value: 2, label: '已作废' }
  ]

  for (let i = 1; i <= 20; i++) {
    const type = types[i % types.length]
    const status = statuses[i % statuses.length]
    stockCheck.push({
      id: i,
      orderNo: `SC${dayjs().format('YYYYMM')}${String(i).padStart(6, '0')}`,
      type: type.value,
      typeName: type.label,
      warehouseId: (i % 5) + 1,
      warehouseName: mockWarehouses[i % 5].name,
      totalQty: Math.floor(Math.random() * 500) + 100,
      profitQty: Math.floor(Math.random() * 20),
      lossQty: Math.floor(Math.random() * 15),
      status: status.value,
      statusName: status.label,
      createUser: `用户${(i % 5) + 1}`,
      createTime: dayjs().subtract(Math.floor(Math.random() * 180), 'day').format('YYYY-MM-DD HH:mm:ss'),
      finishTime: status.value === 1 ? dayjs().subtract(Math.floor(Math.random() * 180), 'day').format('YYYY-MM-DD HH:mm:ss') : null,
      remark: i % 3 === 0 ? `盘点备注${i}` : ''
    })
  }
  return stockCheck
})()

export const mockStockTransfer = (() => {
  const stockTransfer = []
  const statuses = [
    { value: 0, label: '待审核' },
    { value: 1, label: '已审核' },
    { value: 2, label: '已作废' }
  ]

  for (let i = 1; i <= 25; i++) {
    const status = statuses[i % statuses.length]
    const fromWarehouse = mockWarehouses[i % 5]
    const toWarehouse = mockWarehouses[(i + 1) % 5]
    stockTransfer.push({
      id: i,
      orderNo: `ST${dayjs().format('YYYYMMDD')}${String(i).padStart(6, '0')}`,
      fromWarehouseId: fromWarehouse.id,
      fromWarehouseName: fromWarehouse.name,
      toWarehouseId: toWarehouse.id,
      toWarehouseName: toWarehouse.name,
      totalQty: Math.floor(Math.random() * 200) + 10,
      status: status.value,
      statusName: status.label,
      createUser: `用户${(i % 5) + 1}`,
      createTime: dayjs().subtract(Math.floor(Math.random() * 90), 'day').format('YYYY-MM-DD HH:mm:ss'),
      auditTime: status.value >= 1 ? dayjs().subtract(Math.floor(Math.random() * 90), 'day').format('YYYY-MM-DD HH:mm:ss') : null,
      remark: i % 4 === 0 ? `调拨备注${i}` : ''
    })
  }
  return stockTransfer
})()

export const mockStockJournal = (() => {
  const stockJournal = []
  const types = [
    { value: 1, label: '入库', direction: 1 },
    { value: 2, label: '出库', direction: -1 }
  ]
  const bizTypes = [
    '采购入库', '销售出库', '调拨入库', '调拨出库', '盘盈入库', '盘亏出库', '领用出库', '退货入库'
  ]

  for (let i = 1; i <= 100; i++) {
    const type = types[i % types.length]
    const product = mockProducts[i % mockProducts.length]
    const warehouse = mockWarehouses[i % mockWarehouses.length]
    const quantity = Math.floor(Math.random() * 100) + 1
    stockJournal.push({
      id: i,
      bizNo: `BIZ${dayjs().format('YYYYMMDD')}${String(i).padStart(8, '0')}`,
      type: type.value,
      typeName: type.label,
      bizType: bizTypes[i % bizTypes.length],
      productId: product.id,
      productCode: product.code,
      productName: product.name,
      categoryId: product.categoryId,
      categoryName: product.categoryName,
      warehouseId: warehouse.id,
      warehouseName: warehouse.name,
      unit: product.unit,
      quantity: type.direction * quantity,
      beforeQty: Math.floor(Math.random() * 500),
      afterQty: Math.floor(Math.random() * 500),
      createUser: `用户${(i % 5) + 1}`,
      createTime: dayjs().subtract(Math.floor(Math.random() * 180), 'day').format('YYYY-MM-DD HH:mm:ss'),
      remark: i % 5 === 0 ? `流水备注${i}` : ''
    })
  }
  return stockJournal
})()

export const mockStockAlarm = (() => {
  const stockAlarm = []
  const types = [
    { value: 1, label: '库存不足' },
    { value: 2, label: '库存超限' }
  ]
  const statuses = [
    { value: 0, label: '未处理' },
    { value: 1, label: '已处理' }
  ]

  for (let i = 1; i <= 15; i++) {
    const type = types[i % types.length]
    const status = statuses[i % statuses.length]
    const product = mockProducts[i % mockProducts.length]
    const warehouse = mockWarehouses[i % mockWarehouses.length]
    stockAlarm.push({
      id: i,
      type: type.value,
      typeName: type.label,
      productId: product.id,
      productCode: product.code,
      productName: product.name,
      warehouseId: warehouse.id,
      warehouseName: warehouse.name,
      currentQty: type.value === 1 ? Math.floor(Math.random() * 5) : Math.floor(Math.random() * 200) + 150,
      limitQty: type.value === 1 ? product.minStock : product.maxStock,
      status: status.value,
      statusName: status.label,
      alarmTime: dayjs().subtract(Math.floor(Math.random() * 30), 'day').format('YYYY-MM-DD HH:mm:ss'),
      handleTime: status.value === 1 ? dayjs().subtract(Math.floor(Math.random() * 30), 'day').format('YYYY-MM-DD HH:mm:ss') : null,
      handleUser: status.value === 1 ? `用户${(i % 5) + 1}` : '',
      remark: i % 3 === 0 ? `预警备注${i}` : ''
    })
  }
  return stockAlarm
})()

export const mockUsers = (() => {
  const users = []
  const roles = [
    { value: 1, label: '系统管理员' },
    { value: 2, label: '仓库管理员' },
    { value: 3, label: '普通用户' }
  ]
  const statuses = [
    { value: 1, label: '启用' },
    { value: 0, label: '禁用' }
  ]

  for (let i = 1; i <= 15; i++) {
    const role = roles[i % roles.length]
    const status = statuses[i % statuses.length]
    users.push({
      id: i,
      username: `user${i}`,
      nickname: `用户${i}`,
      password: '',
      roleId: role.value,
      roleName: role.label,
      phone: `13800${String(i).padStart(7, '0')}`,
      email: `user${i}@example.com`,
      status: status.value,
      statusName: status.label,
      createTime: dayjs().subtract(Math.floor(Math.random() * 365), 'day').format('YYYY-MM-DD HH:mm:ss'),
      lastLoginTime: dayjs().subtract(Math.floor(Math.random() * 30), 'day').format('YYYY-MM-DD HH:mm:ss'),
      remark: i % 3 === 0 ? `用户备注${i}` : ''
    })
  }
  return users
})()

export const mockOperationLogs = (() => {
  const logs = []
  const modules = [
    '商品管理', '仓库管理', '供应商管理', '入库管理', '出库管理',
    '库存盘点', '库存调拨', '用户管理', '系统设置'
  ]
  const types = [
    { value: 1, label: '新增' },
    { value: 2, label: '修改' },
    { value: 3, label: '删除' },
    { value: 4, label: '审核' },
    { value: 5, label: '登录' },
    { value: 6, label: '导出' }
  ]
  const statuses = [
    { value: 1, label: '成功' },
    { value: 0, label: '失败' }
  ]

  for (let i = 1; i <= 200; i++) {
    const type = types[i % types.length]
    const status = statuses[i % statuses.length]
    const module = modules[i % modules.length]
    logs.push({
      id: i,
      module: module,
      type: type.value,
      typeName: type.label,
      content: `${type.label}了${module}中的某条数据`,
      requestUrl: '/api/' + module.replace(/[\u4e00-\u9fa5]/g, '').toLowerCase() + '/action',
      requestMethod: ['GET', 'POST', 'PUT', 'DELETE'][i % 4],
      requestParams: JSON.stringify({ id: i, name: `测试数据${i}` }),
      responseResult: status.value === 1 ? '{"code":200,"message":"操作成功"}' : '{"code":500,"message":"操作失败"}',
      ip: `192.168.1.${(i % 255) + 1}`,
      location: `北京市 ${i % 10 + 1}号机房`,
      browser: ['Chrome', 'Firefox', 'Safari', 'Edge'][i % 4],
      os: ['Windows 10', 'Windows 11', 'macOS', 'Linux'][i % 4],
      status: status.value,
      statusName: status.label,
      executeTime: Math.floor(Math.random() * 500) + 1,
      createUser: `用户${(i % 5) + 1}`,
      createTime: dayjs().subtract(Math.floor(Math.random() * 180), 'day').format('YYYY-MM-DD HH:mm:ss'),
      remark: i % 10 === 0 ? `日志备注${i}` : ''
    })
  }
  return logs
})()

export const mockDashboardData = {
  stats: [
    { label: '商品总数', value: 1568, icon: 'Goods', type: 'primary' },
    { label: '仓库总数', value: 12, icon: 'OfficeBuilding', type: 'success' },
    { label: '今日入库', value: 256, icon: 'Download', type: 'warning' },
    { label: '库存预警', value: 8, icon: 'Warning', type: 'danger' }
  ],
  stockTrend: {
    categories: ['1月', '2月', '3月', '4月', '5月', '6月'],
    series: [
      { name: '入库数量', data: [1200, 1500, 1800, 1600, 2000, 2200] },
      { name: '出库数量', data: [900, 1200, 1500, 1300, 1700, 1900] }
    ]
  },
  categoryDistribution: {
    data: [
      { name: '电子产品', value: 35 },
      { name: '办公用品', value: 25 },
      { name: '生活用品', value: 20 },
      { name: '服装鞋帽', value: 12 },
      { name: '食品饮料', value: 8 }
    ]
  },
  warehouseStock: {
    categories: ['北京仓库', '上海仓库', '广州仓库', '深圳仓库', '成都仓库'],
    series: [
      { name: '库存数量', data: [5680, 4230, 3890, 3120, 2560] }
    ]
  },
  recentActivities: [
    { id: 1, type: 'in', content: '采购入库 100 件华为笔记本电脑', time: '10分钟前' },
    { id: 2, type: 'out', content: '销售出库 50 台联想台式机', time: '30分钟前' },
    { id: 3, type: 'alarm', content: '小米手环库存不足预警', time: '1小时前' },
    { id: 4, type: 'check', content: '北京仓库月度盘点完成', time: '2小时前' },
    { id: 5, type: 'transfer', content: '从北京仓库调拨 200 件商品到上海仓库', time: '3小时前' }
  ]
}

export const mockReportData = {
  stockValue: {
    categories: ['1月', '2月', '3月', '4月', '5月', '6月'],
    series: [
      { name: '库存金额', data: [1250000, 1380000, 1520000, 1450000, 1680000, 1850000] }
    ]
  },
  inboundOutbound: {
    categories: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    series: [
      { name: '入库金额', data: [85000, 92000, 78000, 105000, 98000, 65000, 42000] },
      { name: '出库金额', data: [72000, 85000, 69000, 92000, 88000, 58000, 35000] }
    ]
  },
  topProducts: {
    categories: ['华为笔记本', '联想台式机', '戴尔显示器', '惠普打印机', '小米手环'],
    series: [
      { name: '销量', data: [256, 198, 175, 142, 128] }
    ]
  },
  supplierAnalysis: {
    data: [
      { name: '华为技术', value: 350000 },
      { name: '联想集团', value: 280000 },
      { name: '戴尔中国', value: 220000 },
      { name: '惠普中国', value: 180000 },
      { name: '小米科技', value: 150000 },
      { name: '其他', value: 120000 }
    ]
  }
}

export function getMockList(list, query = {}) {
  let result = [...list]
  
  if (query.keyword) {
    const keyword = query.keyword.toLowerCase()
    result = result.filter(item => {
      return Object.values(item).some(val => 
        String(val).toLowerCase().includes(keyword)
      )
    })
  }
  
  const status = query.status
  if (status !== undefined && status !== null && status !== '') {
    result = result.filter(item => item.status === Number(status))
  }
  
  const page = query.page || 1
  const pageSize = query.pageSize || 10
  const start = (page - 1) * pageSize
  const end = start + pageSize
  
  return {
    total: result.length,
    list: result.slice(start, end),
    page,
    pageSize
  }
}
