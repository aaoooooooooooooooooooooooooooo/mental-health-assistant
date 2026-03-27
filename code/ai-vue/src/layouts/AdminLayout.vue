<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useLayoutStore } from '@/stores/layout'
import { 
  HomeFilled, DocumentAdd, Document, User, 
  ArrowDown, Menu, Expand, Fold 
} from '@element-plus/icons-vue'

const authStore = useAuthStore()
const layoutStore = useLayoutStore()

const adminMenuItems = [
  { name: '管理首页', icon: HomeFilled, path: '/admin' },
  { name: '发布文章', icon: DocumentAdd, path: '/admin/articles' },
  { name: '内容管理', icon: Document, path: '/admin/manage' },
  { name: '个人中心', icon: User, path: '/admin/profile' }
]
</script>

<template>
  <div class="admin-layout">
    <!-- 侧边栏 -->
    <el-aside
      :width="layoutStore.sidebarCollapsed ? '64px' : '200px'"
      class="sidebar"
    >
      <div class="logo">
        <h3 v-if="!layoutStore.sidebarCollapsed">管理中心</h3>
        <span v-else>A</span>
      </div>
      
      <el-menu
        :default-active="$route.path"
        router
        :collapse="layoutStore.sidebarCollapsed"
        :collapse-transition="false"
      >
        <el-menu-item
          v-for="item in adminMenuItems"
          :key="item.path"
          :index="item.path"
        >
          <el-icon>
            <component :is="item.icon" />
          </el-icon>
          <template #title>{{ item.name }}</template>
        </el-menu-item>
      </el-menu>
      
      <div class="sidebar-footer">
        <el-button
          link
          @click="layoutStore.toggleSidebar"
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
          <el-button
            link
            @click="layoutStore.toggleSidebar"
            class="sidebar-toggle"
          >
            <el-icon><Menu /></el-icon>
          </el-button>
          <span class="header-title">管理后台</span>
        </div>
        
        <div class="user-info">
          <el-dropdown trigger="click">
            <div class="user-dropdown">
              <img
                :src="authStore.user?.avatar || ''"
                alt="管理员头像"
                class="user-avatar"
              />
              <span>{{ authStore.user?.username }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="() => $router.push('/admin/profile')">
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
.admin-layout {
  display: flex;
  height: 100vh;
  background: #f5f7fa;
}

.sidebar {
  border-right: 1px solid #dcdfe6;
  transition: width 0.3s;
  background: #fff;
  
  .logo {
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-bottom: 1px solid #dcdfe6;
    background: #67c23a;
    color: #fff;
    font-size: 16px;
    font-weight: 600;
  }
  
  .sidebar-footer {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 10px;
    border-top: 1px solid #dcdfe6;
    text-align: center;
  }
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.header {
  height: 60px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #dcdfe6;
  background: #fff;
  
  .header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    
    .sidebar-toggle {
      font-size: 20px;
    }
    
    .header-title {
      font-size: 18px;
      font-weight: 600;
      color: #333;
    }
  }
  
  .user-info {
    .user-dropdown {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      
      .user-avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 1px solid #dcdfe6;
      }
    }
  }
}

.content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    bottom: 0;
    z-index: 1000;
    transform: translateX(-100%);
    transition: transform 0.3s;
    
    &.is-opened {
      transform: translateX(0);
    }
  }
  
  .header {
    padding: 0 15px;
    
    .header-title {
      font-size: 16px;
    }
  }
  
  .content {
    padding: 15px;
  }
}
</style>