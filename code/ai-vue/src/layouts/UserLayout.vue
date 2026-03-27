<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useLayoutStore } from '@/stores/layout'
import { useRoute } from 'vue-router'
import { 
  HomeFilled, ChatRound, Collection, Tools, 
  Histogram, User, ArrowDown, Menu, Expand, Fold 
} from '@element-plus/icons-vue'

const authStore = useAuthStore()
const layoutStore = useLayoutStore()
const route = useRoute()

// 根据当前路由获取页面标题
const currentPageTitle = computed(() => {
  return route.meta.title || '心理健康助手'
})

const userMenuItems = [
  { name: 'AI聊天', icon: ChatRound, path: '/user/chat' },
  { name: '情绪追踪', icon: Collection, path: '/user/emotion' },
  { name: '自助工具', icon: Tools, path: '/user/tools' },
  { name: '数据中心', icon: Histogram, path: '/user/analytics' },
  { name: '个人中心', icon: User, path: '/user/profile' }
]
</script>

<template>
  <div class="user-layout">
    <!-- 背景装饰层 -->
    <div class="bg-decoration">
      <div class="watercolor-blob blob-1"></div>
      <div class="watercolor-blob blob-2"></div>
      <div class="watercolor-blob blob-3"></div>
      <div class="mountain-line"></div>
      <div class="plant-line"></div>
    </div>

    <!-- 侧边栏 -->
    <el-aside
      :width="layoutStore.sidebarCollapsed ? '80px' : '240px'"
      class="sidebar"
    >
      <div class="logo-wrapper">
        <div class="logo-icon">
          <span class="heart-shape">🌿</span>
        </div>
        <h3 class="logo-text" v-if="!layoutStore.sidebarCollapsed">心理健康AI助手</h3>
      </div>
      
      <el-menu
        :default-active="$route.path"
        router
        :collapse="layoutStore.sidebarCollapsed"
        :collapse-transition="false"
        class="warm-menu"
      >
        <el-menu-item
          v-for="item in userMenuItems"
          :key="item.path"
          :index="item.path"
        >
          <el-icon class="menu-icon">
            <component :is="item.icon" />
          </el-icon>
          <template #title><span class="menu-title">{{ item.name }}</span></template>
        </el-menu-item>
      </el-menu>
      
      <div class="sidebar-footer">
        <el-button
          link
          @click="layoutStore.toggleSidebar"
          class="toggle-btn"
        >
          <el-icon>
            <component :is="layoutStore.sidebarCollapsed ? Expand : Fold" />
          </el-icon>
        </el-button>
      </div>
    </el-aside>
    
    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 顶部栏 -->
      <header class="header">
        <div class="header-left">
          <span class="header-title">{{ currentPageTitle }}</span>
        </div>
        
        <div class="user-info">
          <el-dropdown trigger="click">
            <div class="user-dropdown">
              <img
                :src="authStore.user?.avatar || ''"
                alt="用户头像"
                class="user-avatar"
              />
              <span class="username-display">{{ authStore.user?.username }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="() => $router.push('/user/profile')">
                  个人中心
                </el-dropdown-item>
                <el-dropdown-item divided @click="authStore.logout">
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>
      
      <!-- 页面内容 -->
      <main class="content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped lang="scss">
/* 定义温暖治愈系的变量 */
$color-bg: #fdfbf7;
$color-sidebar: rgba(255, 255, 255, 0.85);
$color-primary: #6b9080;
$color-primary-light: #eaf4f4;
$color-text-main: #4a5d56;
$color-text-sub: #8da399;
$color-accent: #e07a5f;
$color-border: #f0ebe5;
$shadow-soft: 0 4px 20px rgba(107, 144, 128, 0.08);
$radius-lg: 24px;
$radius-md: 16px;
$radius-sm: 12px;

.user-layout {
  display: flex;
  height: 100vh;
  background-color: $color-bg;
  position: relative;
  overflow: hidden;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  color: $color-text-main;
}

/* ========== 背景装饰层 ========== */
.bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;

  .watercolor-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(40px);
    opacity: 0.6;
  }

  .blob-1 {
    width: 400px;
    height: 400px;
    background: radial-gradient(circle, #d4eac8 0%, transparent 70%);
    top: -100px;
    right: -100px;
  }

  .blob-2 {
    width: 300px;
    height: 300px;
    background: radial-gradient(circle, #e8dccf 0%, transparent 70%);
    bottom: -50px;
    left: -50px;
  }

  .blob-3 {
    width: 200px;
    height: 200px;
    background: radial-gradient(circle, #c9e4de 0%, transparent 70%);
    top: 50%;
    left: 10%;
  }

  .mountain-line {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 120px;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 320'%3E%3Cpath fill='%23d4eac8' fill-opacity='0.4' d='M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z'%3E%3C/path%3E%3C/svg%3E");
    background-size: cover;
    background-repeat: no-repeat;
    background-position: bottom;
    opacity: 0.6;
  }

  .plant-line {
    position: absolute;
    top: 100px;
    right: 50px;
    width: 150px;
    height: 200px;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238da399' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 2v20M12 2c-3 0-5 2-5 5s2 5 5 5 5-2 5-5-2-5-5-5zM12 22c3 0 5-2 5-5s-2-5-5-5-5 2-5 5 2 5 5 5z'/%3E%3C/svg%3E");
    background-size: contain;
    background-repeat: no-repeat;
    opacity: 0.3;
    transform: rotate(15deg);
  }
}

/* ========== 侧边栏 ========== */
.sidebar {
  background: $color-sidebar;
  backdrop-filter: blur(10px);
  border-right: none;
  box-shadow: $shadow-soft;
  z-index: 10;
  display: flex;
  flex-direction: column;
  transition: width 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  position: relative;
  
  .logo-wrapper {
    height: 80px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 20px;
    gap: 12px;
    
    .logo-icon {
      width: 36px;
      height: 36px;
      background: linear-gradient(135deg, $color-primary, #a7c4bc);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 20px;
      box-shadow: 0 4px 10px rgba(107, 144, 128, 0.3);
      
      .heart-shape {
        margin-top: -2px;
      }
    }
    
    .logo-text {
      font-size: 18px;
      font-weight: 600;
      color: $color-text-main;
      letter-spacing: 1px;
      white-space: nowrap;
      opacity: 1;
      transition: opacity 0.3s;
    }
  }
  
  .warm-menu {
    flex: 1;
    border-right: none;
    background: transparent;
    padding: 10px 12px;
    
    /* 覆盖 Element Plus 默认样式 */
    :deep(.el-menu-item) {
      height: 50px;
      line-height: 50px;
      margin-bottom: 8px;
      border-radius: $radius-md;
      color: $color-text-sub;
      font-size: 15px;
      transition: all 0.3s ease;
      
      &:hover {
        background-color: #f7faf9;
        color: $color-primary;
      }
      
      &.is-active {
        background-color: $color-primary-light;
        color: $color-primary;
        font-weight: 600;
        box-shadow: 0 2px 8px rgba(107, 144, 128, 0.1);
        
        .menu-icon {
          color: $color-primary;
        }
      }
      
      .menu-icon {
        font-size: 20px;
        margin-right: 12px;
        color: $color-text-sub;
        transition: color 0.3s;
      }
      
      .menu-title {
        font-weight: 500;
      }
    }
  }
  
  .sidebar-footer {
    padding: 20px;
    text-align: center;
    border-top: 1px solid rgba($color-border, 0.5);
    
    .toggle-btn {
      color: $color-text-sub;
      font-size: 18px;
      padding: 8px;
      border-radius: 50%;
      
      &:hover {
        background-color: #f7faf9;
        color: $color-primary;
      }
    }
  }
}

/* ========== 主内容区 ========== */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  z-index: 1;
}

.header {
  height: 70px;
  padding: 0 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba($color-sidebar, 0.6);
  backdrop-filter: blur(10px); /* 毛玻璃效果 */
  border-bottom: 1px solid rgba($color-border, 0.3);
  
  .header-left {
    .header-title {
      font-size: 18px;
      font-weight: 600;
      color: $color-text-main;
    }
  }
  
  .user-info {
    .user-dropdown {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 12px;
      border-radius: $radius-md;
      transition: all 0.3s ease;
      
      &:hover {
        background-color: rgba($color-primary-light, 0.5);
      }
      
      .user-avatar {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: 2px solid $color-primary-light;
        transition: all 0.3s ease;
        
        &:hover {
          border-color: $color-primary;
          transform: scale(1.05);
        }
      }
      
      .username-display {
        font-weight: 500;
        color: $color-text-main;
        white-space: nowrap;
      }
    }
  }
}

.content {
  flex: 1;
  padding: 24px 32px;
  overflow-y: auto;
  background: transparent;
  animation: fadeInUp 0.6s ease-out;
}

/* 淡入上浮动画 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ========== 响应式设计 ========== */
@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    bottom: 0;
    z-index: 1000;
    transform: translateX(-100%);
    transition: transform 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
    
    &.is-opened {
      transform: translateX(0);
    }
  }
  
  .header {
    padding: 0 20px;
    
    .header-left {
      .greeting-box {
        font-size: 14px;
        
        .username-text {
          font-size: 16px;
        }
      }
    }
  }
  
  .content {
    padding: 20px;
  }
}
</style>
