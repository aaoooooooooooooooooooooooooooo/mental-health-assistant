<template>
  <div class="dashboard">
    <!-- 欢迎卡片 -->
    <el-card class="welcome-card">
      <div class="welcome-content">
        <div class="welcome-text">
          <h1>欢迎回来，{{ userName }}！</h1>
          <p>{{ welcomeMessage }}</p>
        </div>
        <div class="welcome-stats">
          <div class="stat-item">
            <div class="stat-value">{{ emotionStats.positive }}</div>
            <div class="stat-label">积极情绪</div>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <div class="stat-value">{{ emotionStats.neutral }}</div>
            <div class="stat-label">中性情绪</div>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <div class="stat-value">{{ emotionStats.negative }}</div>
            <div class="stat-label">消极情绪</div>
          </div>
        </div>
      </div>
    </el-card>
    
    <!-- 快捷入口 -->
    <div class="quick-access">
      <el-card class="quick-card" @click="goToChat">
        <div class="quick-icon chat-icon">
          <el-icon><ChatRound /></el-icon>
        </div>
        <h3>AI对话</h3>
        <p>和AI聊聊天，释放心情</p>
      </el-card>
      
      <el-card class="quick-card" @click="goToEmotion">
        <div class="quick-icon emotion-icon">
          <el-icon><Collection /></el-icon>
        </div>
        <h3>情绪记录</h3>
        <p>记录今天的心情</p>
      </el-card>
      
      <el-card class="quick-card" @click="goToTools">
        <div class="quick-icon tools-icon">
          <el-icon><Tools /></el-icon>
        </div>
        <h3>自助工具</h3>
        <p>放松练习和心理测试</p>
      </el-card>
      
      <el-card class="quick-card" @click="goToAnalytics">
        <div class="quick-icon analytics-icon">
          <el-icon><Histogram /></el-icon>
        </div>
        <h3>数据看板</h3>
        <p>查看情绪趋势分析</p>
      </el-card>
    </div>
    
    <!-- 最近动态 -->
    <el-card class="recent-activity">
      <template #header>
        <div class="card-header">
          <h3>最近动态</h3>
          <el-button link @click="viewAll">查看全部</el-button>
        </div>
      </template>
      
      <div class="activity-list">
        <div 
          v-for="activity in recentActivities" 
          :key="activity.id"
          class="activity-item"
        >
          <div class="activity-icon" :class="activity.type">
            <el-icon><component :is="activity.icon" /></el-icon>
          </div>
          <div class="activity-content">
            <div class="activity-text">{{ activity.text }}</div>
            <div class="activity-time">{{ activity.time }}</div>
          </div>
        </div>
      </div>
    </el-card>
    
    <!-- 今日建议 -->
    <el-card class="daily-tips">
      <template #header>
        <div class="card-header">
          <h3>今日建议</h3>
          <el-button link @click="refreshTips">
            <el-icon><Refresh /></el-icon>
          </el-button>
        </div>
      </template>
      
      <div class="tips-content">
        <el-icon class="tips-icon"><Lightning /></el-icon>
        <div class="tips-text">{{ dailyTips }}</div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { 
  ChatRound, Collection, Tools, Histogram, 
  Message, DocumentCopy, Timer, Refresh, Lightning
} from '@element-plus/icons-vue'

const router = useRouter()
const authStore = useAuthStore()

// 用户信息
const userName = computed(() => authStore.user?.username || '用户')

// 欢迎消息
const welcomeMessage = computed(() => {
  const hour = new Date().getHours()
  if (hour< 6) return '夜深了，早点休息吧'
  if (hour < 12) return '早上好！新的一天开始了'
  if (hour < 14) return '中午好！记得休息一下'
  if (hour < 18) return '下午好！保持良好的工作状态'
  return '晚上好！今天过得怎么样？'
})

// 情绪统计
const emotionStats = ref({
  positive: 12,
  neutral: 8,
  negative: 3
})

// 最近活动
const recentActivities = ref([
  {
    id: 1,
    type: 'chat',
    icon: 'Message',
    text: '和AI进行了15分钟的对话',
    time: '今天 14:30'
  },
  {
    id: 2,
    type: 'emotion',
    icon: 'DocumentCopy',
    text: '记录了今天的情绪状态',
    time: '今天 09:15'
  },
  {
    id: 3,
    type: 'tools',
    icon: 'Timer',
    text: '完成了一次呼吸训练',
    time: '昨天 20:45'
  }
])

// 每日建议
const dailyTips = ref('今天是适合进行冥想的好日子，试试10分钟的正念冥想吧！')

// 跳转到AI对话
const goToChat = () =>{
  router.push('/chat')
}

// 跳转到情绪记录
const goToEmotion = () => {
  router.push('/emotion')
}

// 跳转到工具页面
const goToTools = () => {
  router.push('/tools')
}

// 跳转到数据看板
const goToAnalytics = () => {
  router.push('/analytics')
}

// 查看全部活动
const viewAll = () => {
  router.push('/analytics')
}

// 刷新建议
const refreshTips = () => {
  const tips = [
    '今天是适合进行冥想的好日子，试试10分钟的正念冥想吧！',
    '记得保持规律的作息，充足的睡眠对心理健康很重要。',
    '适当的运动可以帮助释放压力，今天去散步吧！',
    '和朋友聊聊天，分享一下你的感受。',
    '尝试写日记记录今天的心情变化。',
    '听一些舒缓的音乐，放松一下心情。'
  ]
  dailyTips.value = tips[Math.floor(Math.random() * tips.length)]
}

// 组件挂载时刷新建议
onMounted(() => {
  refreshTips()
})
</script>

<style scoped lang="scss">
.dashboard {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
}

.welcome-card {
  grid-column: 1 / -1;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  
  .welcome-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .welcome-text {
      h1 {
        margin: 0 0 10px 0;
        font-size: 28px;
        font-weight: 600;
      }
      
      p {
        margin: 0;
        font-size: 16px;
        opacity: 0.9;
      }
    }
    
    .welcome-stats {
      display: flex;
      gap: 30px;
      align-items: center;
      
      .stat-item {
        text-align: center;
        
        .stat-value {
          font-size: 24px;
          font-weight: 700;
          margin-bottom: 4px;
        }
        
        .stat-label {
          font-size: 14px;
          opacity: 0.8;
        }
      }
      
      .stat-divider {
        width: 1px;
        height: 40px;
        background: rgba(255, 255, 255, 0.3);
      }
    }
  }
}

.quick-access {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.quick-card {
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
  }
  
  .quick-icon {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    margin-bottom: 16px;
    
    &.chat-icon {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }
    
    &.emotion-icon {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
    }
    
    &.tools-icon {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      color: white;
    }
    
    &.analytics-icon {
      background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      color: white;
    }
  }
  
  h3 {
    margin: 0 0 8px 0;
    font-size: 16px;
    font-weight: 600;
    color: #333;
  }
  
  p {
    margin: 0;
    font-size: 14px;
    color: #666;
  }
}

.recent-activity,
.daily-tips {
  grid-column: span 2;
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
    }
  }
}

.activity-list {
  .activity-item {
    display: flex;
    gap: 16px;
    padding: 12px 0;
    border-bottom: 1px solid #f0f0f0;
    
    &:last-child {
      border-bottom: none;
    }
    
    .activity-icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      
      &.chat {
        background: #ecf5ff;
        color: #409eff;
      }
      
      &.emotion {
        background: #fff7e6;
        color: #e6a23c;
      }
      
      &.tools {
        background: #f0f9eb;
        color: #67c23a;
      }
    }
    
    .activity-content {
      flex: 1;
      
      .activity-text {
        font-size: 14px;
        color: #333;
        margin-bottom: 4px;
      }
      
      .activity-time {
        font-size: 12px;
        color: #999;
      }
    }
  }
}

.tips-content {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  
  .tips-icon {
    font-size: 24px;
    color: #e6a23c;
    margin-top: 4px;
  }
  
  .tips-text {
    flex: 1;
    font-size: 16px;
    line-height: 1.6;
    color: #333;
  }
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .recent-activity,
  .daily-tips {
    grid-column: span 1;
  }
}

@media (max-width: 768px) {
  .dashboard {
    grid-template-columns: 1fr;
  }
  
  .welcome-card .welcome-content {
    flex-direction: column;
    text-align: center;
    gap: 20px;
  }
  
  .welcome-stats {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .quick-access {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .quick-access {
    grid-template-columns: 1fr;
  }
}</style>