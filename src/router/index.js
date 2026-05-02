import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    component: () => import('@/layout/index.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '首页仪表盘', icon: 'HomeFilled' }
      },
      {
        path: 'product',
        name: 'Product',
        component: () => import('@/views/product/index.vue'),
        meta: { title: '商品管理', icon: 'Goods' }
      },
      {
        path: 'category',
        name: 'Category',
        component: () => import('@/views/category/index.vue'),
        meta: { title: '商品分类', icon: 'Menu' }
      },
      {
        path: 'warehouse',
        name: 'Warehouse',
        component: () => import('@/views/warehouse/index.vue'),
        meta: { title: '仓库管理', icon: 'OfficeBuilding' }
      },
      {
        path: 'supplier',
        name: 'Supplier',
        component: () => import('@/views/supplier/index.vue'),
        meta: { title: '供应商管理', icon: 'TrendCharts' }
      },
      {
        path: 'inventory',
        name: 'Inventory',
        component: () => import('@/views/inventory/index.vue'),
        meta: { title: '当前库存', icon: 'Box' }
      },
      {
        path: 'stock-in',
        name: 'StockIn',
        component: () => import('@/views/stock-in/index.vue'),
        meta: { title: '入库管理', icon: 'Download' }
      },
      {
        path: 'stock-out',
        name: 'StockOut',
        component: () => import('@/views/stock-out/index.vue'),
        meta: { title: '出库管理', icon: 'Upload' }
      },
      {
        path: 'stock-check',
        name: 'StockCheck',
        component: () => import('@/views/stock-check/index.vue'),
        meta: { title: '库存盘点', icon: 'List' }
      },
      {
        path: 'stock-transfer',
        name: 'StockTransfer',
        component: () => import('@/views/stock-transfer/index.vue'),
        meta: { title: '库存调拨', icon: 'Share' }
      },
      {
        path: 'stock-journal',
        name: 'StockJournal',
        component: () => import('@/views/stock-journal/index.vue'),
        meta: { title: '库存流水', icon: 'Document' }
      },
      {
        path: 'stock-alarm',
        name: 'StockAlarm',
        component: () => import('@/views/stock-alarm/index.vue'),
        meta: { title: '库存预警', icon: 'Warning' }
      },
      {
        path: 'report',
        name: 'Report',
        component: () => import('@/views/report/index.vue'),
        meta: { title: '报表统计', icon: 'PieChart' }
      },
      {
        path: 'user',
        name: 'User',
        component: () => import('@/views/user/index.vue'),
        meta: { title: '用户管理', icon: 'User' }
      },
      {
        path: 'operation-log',
        name: 'OperationLog',
        component: () => import('@/views/operation-log/index.vue'),
        meta: { title: '操作日志', icon: 'Clock' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  if (to.path === '/login') {
    next()
  } else {
    if (userStore.token) {
      next()
    } else {
      next('/login')
    }
  }
})

export default router
