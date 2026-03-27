<template>
  <div class="main-layout">
    <!-- 主内容区 -->
    <main class="main-content">
      <!-- 顶部导航 -->
      <header class="top-nav">
        <div class="nav-left">
          <div class="logo">
            <el-icon><HomeFilled /></el-icon>
            <span>心理健康AI助手</span>
          </div>
          <nav class="header-menu">
            <el-menu
              :default-active="activeMenu"
              mode="horizontal"
              background-color="transparent"
              text-color="#333"
              active-text-color="#409eff"
            >
              <el-menu-item 
                v-for="route in routes" 
                :key="route.path" 
                :index="route.path"
                @click="handleMenuClick(route.path)"
              >
                <el-icon><component :is="route.meta.icon" /></el-icon>
                <template #title>{{ route.meta.title }}</template>
              </el-menu-item>
            </el-menu>
          </nav>
        </div>
        
        <div class="nav-right">
          <div class="quote-container">
            <!-- 调试：确认数据是否生成 -->
            <div style="color: red;">调试：{{ randomQuote }}</div>
            <p class="quote-text">{{ randomQuote }}</p>
          </div>
          <el-dropdown trigger="click">
            <div class="user-info">
              <el-avatar :size="32" :src="userAvatar">
                {{ userName.charAt(0) }}
              </el-avatar>
              <span>{{ userName }}</span>
              <el-icon><arrow-down /></el-icon>
            </div>
            
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="goToProfile">
                  <el-icon><User /></el-icon>
                  个人中心
                </el-dropdown-item>
                <el-dropdown-item @click="handleLogout">
                  <el-icon><SwitchButton /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>
      
      <!-- 内容区域 -->
      <div class="content-wrapper">
        <router-view></router-view>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { 
  HomeFilled, ChatRound, Collection, Tools, 
  Histogram, User, SwitchButton, Menu, 
  Expand, Fold, ArrowDown, DocumentAdd, Document
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

// 随机文案
const quotes = [
  // 温柔治愈风
  '你不必时刻发光，偶尔暗淡也没关系，我会在这里陪你等天亮。',
  '今天的你已经很棒啦，那些没说出口的努力，我都懂。',
  '像星星一样，即使被云层遮住，也依然在悄悄努力呀。',
  '慢慢来，日子会像春天的花一样，一点一点开满枝头的。',
  // 轻鼓励风
  '别担心，所有烦恼都会像云朵一样，被风吹散的。',
  '你值得被世界温柔以待，包括被你自己。',
  '哪怕只进步一点点，也是在向着更好的方向走呀。',
  '今天的你，已经比昨天更勇敢了一点哦。',
  // 诗意短句风
  '风会记得花的香，我会记得你的勇敢。',
  '生活偶尔会下雨，但你的心里可以藏着小太阳。',
  '把心事折成纸飞机，让晚风帮你带走吧。',
  '你就像一颗种子，正在悄悄长成自己喜欢的样子。',
  // 互动感短句
  '悄悄告诉你：今天的你，笑起来一定很好看。',
  '要不要和我分享一件今天开心的小事呀？',
  '累了就歇一会儿，我会一直在这里等你回来。',
  '记住哦，你从来都不是一个人在面对这些。',
  // 自然意象风
  '你看，连月亮都有阴晴圆缺，你又何必要求自己时刻完美呢？',
  '像小树一样，慢慢扎根，慢慢生长，时间会给你答案。',
  '雨后的天空会有彩虹，你的心里也会慢慢放晴的。',
  '每一片落叶都在说：告别过去，是为了更好的新生呀。'
]

// 随机选中一条文案
const randomQuote = ref('')

// 当前激活的菜单
const activeMenu = computed(() => {
  return route.path
})

// 当前路由
const currentRoute = computed(() => route)

// 生成随机文案
const generateRandomQuote = () => {
  const randomIndex = Math.floor(Math.random() * quotes.length)
  randomQuote.value = quotes[randomIndex]
}

// 组件挂载时生成随机文案
onMounted(() => {
  generateRandomQuote()
  // 每30秒更换一次文案
  setInterval(generateRandomQuote, 30000)
})

// 菜单点击事件
const handleMenuClick = (path) => {
  router.push(path)
}

// 用户信息
const userName = computed(() => authStore.user?.username || '用户')
const userAvatar = computed(() => authStore.user?.avatar || '')

// 路由配置 - 根据用户类型显示不同菜单
const userRoutes = [
  { path: '/chat', meta: { title: 'AI聊天', icon: 'ChatRound' } },
  { path: '/emotion', meta: { title: '情绪追踪', icon: 'Collection' } },
  { path: '/tools', meta: { title: '自助工具', icon: 'Tools' } },
  { path: '/analytics', meta: { title: '数据中心', icon: 'Histogram' } },
  { path: '/profile', meta: { title: '个人中心', icon: 'User' } }
]

// 管理员路由配置
const adminRoutes = [
  { path: '/admin/articles', meta: { title: '发布文章', icon: 'DocumentAdd' } },
  { path: '/admin/manage', meta: { title: '内容管理', icon: 'Document' } },
  { path: '/profile', meta: { title: '个人中心', icon: 'User' } }
]

// 根据用户类型选择路由
const routes = computed(() => authStore.isAdmin ? adminRoutes : userRoutes)

// 退出登录
const handleLogout = () => {
  authStore.logout()
  router.push('/auth/login')
}

// 跳转到个人中心
const goToProfile = () => {
  router.push('/profile')
}
</script>

<style scoped lang="scss">
.main-layout {
  min-height: 100vh;
  background: #f5f7fa;
}

.main-content {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.top-nav {
  background: white;
  border-bottom: 1px solid #e9ecef;
  padding: 0 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 30px;
  padding: 15px 0;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 18px;
  color: #333;
}

.header-menu {
  flex: 1;
}

.header-menu .el-menu {
  border-bottom: none;
}

.header-menu .el-menu-item {
  padding: 0 20px;
  height: 50px;
  line-height: 50px;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 30px;
  padding: 15px 0;
}

.quote-container {
  /* 修复：不再限制宽度，而是使用 flex 自适应，或者给一个最小宽度 */
  flex: 1;
  text-align: center;
  margin-right: 20px;
  overflow: hidden; /* 防止文字太长溢出 */
}

.quote-text {
  margin: 0;
  font-family: "Microsoft YaHei", sans-serif; /* 修复：使用系统默认字体，保证可见 */
  font-size: 14px;
  line-height: 1.5;
  color: #606266; /* 修复：使用深灰色，清晰可见 */
  font-style: italic; /* 用斜体代替行楷，更有感觉 */
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.content-wrapper {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .nav-right {
    gap: 20px;
  }
  
  .quote-text {
    font-size: 12px;
  }
}

@media (max-width: 768px) {
  .top-nav {
    padding: 0 15px;
  }
  
  .nav-left {
    gap: 20px;
  }
  
  .logo {
    font-size: 16px;
  }
  
  .header-menu .el-menu-item {
    padding: 0 15px;
  }
  
  .nav-right {
    gap: 15px;
  }
  
  .quote-text {
    font-size: 11px;
  }
  
  .user-info span {
    display: none;
  }
  
  .content-wrapper {
    padding: 15px;
    min-height: calc(100vh - 80px);
  }
}

@media (max-width: 480px) {
  .top-nav {
    padding: 0 10px;
  }
  
  .nav-left {
    gap: 15px;
  }
  
  .logo {
    font-size: 14px;
  }
  
  .header-menu .el-menu-item {
    padding: 0 10px;
    font-size: 12px;
  }
  
  .quote-container {
    display: none;
  }
  
  .user-info .el-avatar {
    width: 28px;
    height: 28px;
  }
  
  .content-wrapper {
    padding: 10px;
  }
}
</style>