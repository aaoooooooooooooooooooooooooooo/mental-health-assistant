import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// 公共页面
import Login from '@/views/auth/Login.vue'
import NotFound from '@/views/NotFound.vue'

// 用户布局和页面
import UserLayout from '@/layouts/UserLayout.vue'
import Chat from '@/views/chat/Chat.vue'
import EmotionTracker from '@/views/emotion/EmotionTracker.vue'
import Tools from '@/views/tools/Tools.vue'
import DataAnalytics from '@/views/analytics/DataAnalytics.vue'
import Profile from '@/views/profile/Profile.vue'

// 管理员布局和页面
import AdminLayout from '@/layouts/AdminLayout.vue'
import ArticlePublish from '@/views/admin/ArticlePublish.vue'
import ContentManage from '@/views/admin/ContentManage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    // 重定向根路径到登录页
    {
      path: '/',
      redirect: '/login'
    },
    
    // 登录页
    {
      path: '/login',
      name: 'login',
      component: Login,
      meta: { public: true, title: '登录' }
    },
    
    // 用户路由（需要登录）
    {
      path: '/user',
      component: UserLayout,
      meta: { requiresAuth: true, role: 'user' },
      children: [
        {
          path: '',
          redirect: '/user/chat'
        },
        {
          path: 'chat',
          name: 'ai-chat',
          component: Chat,
          meta: { title: 'AI聊天' }
        },
        {
          path: 'emotion',
          name: 'mood-tracker',
          component: EmotionTracker,
          meta: { title: '情绪追踪' }
        },
        {
          path: 'tools',
          name: 'self-service',
          component: Tools,
          meta: { title: '自助工具' },
          children: [
            {
              path: 'relax',
              component: () => import('@/views/tools/RelaxExercise.vue'),
              meta: { title: '放松练习' }
            },
            {
              path: 'tests',
              component: () => import('@/views/tools/MentalHealthTests.vue'),
              meta: { title: '心理健康测试' }
            },
            {
              path: 'resources',
              component: () => import('@/views/tools/Resources.vue'),
              meta: { title: '资源中心' }
            }
          ]
        },
        {
          path: 'analytics',
          name: 'data-analytics',
          component: DataAnalytics,
          meta: { title: '数据中心' }
        },
        {
          path: 'profile',
          name: 'user-profile',
          component: Profile,
          meta: { title: '个人中心' }
        }
      ]
    },
    
    // 管理员路由（需要管理员权限）
    {
      path: '/admin',
      component: AdminLayout,
      meta: { requiresAuth: true, role: 'admin' },
      children: [
        {
          path: '',
          redirect: '/admin/articles'
        },
        {
          path: 'articles',
          name: 'admin-articles',
          component: ArticlePublish,
          meta: { title: '发布文章' }
        },
        {
          path: 'manage',
          name: 'admin-manage',
          component: ContentManage,
          meta: { title: '内容管理' }
        },
        {
          path: 'profile',
          name: 'admin-profile',
          component: Profile,
          meta: { title: '个人中心' }
        }
      ]
    },
    
    // 404页面
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFound,
      meta: { public: true, title: '页面未找到' }
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 心理健康AI助手`
  }
  
  const authStore = useAuthStore()
  
  // 公开页面直接放行
  if (to.meta.public) {
    return next()
  }
  
  // 检查登录状态
  if (!authStore.isLoggedIn) {
    return next('/login')
  }
  
  // 检查角色权限
  if (to.meta.role) {
    const isAdmin = authStore.isAdmin
    
    if (to.meta.role === 'admin' && !isAdmin) {
      // 非管理员试图访问管理员页面
      return next('/user/dashboard')
    }
    
    if (to.meta.role === 'user' && isAdmin) {
      // 管理员可以访问用户页面，但默认重定向到管理页面
      if (to.path.startsWith('/user')) {
        return next()
      }
    }
  }
  
  next()
})

export default router