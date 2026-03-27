<template>
  <div class="tools">
    <el-card class="tools-overview">
      <template #header>
        <h3>自助工具箱</h3>
      </template>
      
      <div class="tool-categories">
        <div 
          class="tool-category"
          @click="goToRelax"
        >
          <div class="category-icon relax-icon">
            <el-icon><Timer /></el-icon>
          </div>
          <h4>放松练习</h4>
          <p>呼吸训练、冥想、白噪音</p>
        </div>
        
        <div 
          class="tool-category"
          @click="goToTests"
        >
          <div class="category-icon test-icon">
            <el-icon><Document /></el-icon>
          </div>
          <h4>心理健康测试</h4>
          <p>SAS焦虑测试、SDS抑郁测试</p>
        </div>
        
        <div 
          class="tool-category"
          @click="goToResources"
        >
          <div class="category-icon resource-icon">
            <el-icon><collection /></el-icon>
          </div>
          <h4>资源中心</h4>
          <p>心理健康文章、视频资源</p>
        </div>
      </div>
    </el-card>
    
    <!-- 快速访问 -->
    <el-card class="quick-access">
      <template #header>
        <h3>快速访问</h3>
      </template>
      
      <div class="quick-tools">
        <el-button 
          type="primary" 
          class="quick-tool"
          @click="startBreathingExercise"
        >
          <el-icon><position /></el-icon>
          开始呼吸训练
        </el-button>
        
        <el-button 
          type="success" 
          class="quick-tool"
          @click="startMeditation"
        >
          <el-icon><moon /></el-icon>
          开始冥想
        </el-button>
        
        <el-button 
          type="info" 
          class="quick-tool"
          @click="takeAnxietyTest"
        >
          <el-icon><document /></el-icon>
          焦虑测试
        </el-button>
      </div>
    </el-card>
    
    <!-- 使用统计 -->
    <el-card class="usage-stats">
      <template #header>
        <h3>使用统计</h3>
      </template>
      
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-value">{{ totalSessions }}</div>
          <div class="stat-label">总使用次数</div>
        </div>
        
        <div class="stat-item">
          <div class="stat-value">{{ totalMinutes }}</div>
          <div class="stat-label">总使用时长（分钟）</div>
        </div>
        
        <div class="stat-item">
          <div class="stat-value">{{ favoriteTool }}</div>
          <div class="stat-label">最常使用</div>
        </div>
      </div>
    </el-card>
    
    <!-- 推荐工具 -->
    <el-card class="recommended-tools">
      <template #header>
        <h3>为您推荐</h3>
      </template>
      
      <div class="recommended-list">
        <div 
          v-for="tool in recommendedTools" 
          :key="tool.id"
          class="recommended-item"
          @click="openTool(tool)"
        >
          <div class="tool-icon" :class="tool.type">
            <el-icon><component :is="tool.icon" /></el-icon>
          </div>
          <div class="tool-info">
            <h4>{{ tool.name }}</h4>
            <p>{{ tool.description }}</p>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Timer, Document, Collection, Position, 
  Moon 
} from '@element-plus/icons-vue'

const router = useRouter()

// 跳转到放松练习
const goToRelax = () => {
  router.push('/tools/relax')
}

// 跳转到测试
const goToTests = () => {
  router.push('/tools/tests')
}

// 跳转到资源中心
const goToResources = () => {
  router.push('/tools/resources')
}

// 开始呼吸训练
const startBreathingExercise = () => {
  router.push('/tools/relax#breathing')
}

// 开始冥想
const startMeditation = () => {
  router.push('/tools/relax#meditation')
}

// 焦虑测试
const takeAnxietyTest = () => {
  router.push('/tools/tests#anxiety')
}

// 打开工具
const openTool = (tool) => {
  if (tool.type === 'relax') {
    router.push(`/tools/relax#${tool.id}`)
  } else if (tool.type === 'test') {
    router.push(`/tools/tests#${tool.id}`)
  } else {
    router.push(`/tools/resources#${tool.id}`)
  }
}

// 使用统计
const totalSessions = ref(42)
const totalMinutes = ref(312)
const favoriteTool = ref('呼吸训练')

// 推荐工具
const recommendedTools = ref([
  {
    id: 'breathing',
    name: '4-7-8呼吸法',
    description: '有效缓解焦虑和压力',
    type: 'relax',
    icon: 'Position'
  },
  {
    id: 'anxiety',
    name: '焦虑自评量表',
    description: '评估您的焦虑程度',
    type: 'test',
    icon: 'Document'
  },
  {
    id: 'meditation',
    name: '正念冥想',
    description: '提升专注力和内心平静',
    type: 'relax',
    icon: 'Moon'
  }
])
</script>

<style scoped lang="scss">
.tools {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
}

.tools-overview {
  grid-column: 1 / -1;
  
  .tool-categories {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;
    
    .tool-category {
      padding: 24px;
      background: #fafafa;
      border-radius: 12px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      
      &:hover {
        transform: translateY(-5px);
        box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
        background: #f5f7fa;
      }
      
      .category-icon {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        margin: 0 auto 16px;
        
        &.relax-icon {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }
        
        &.test-icon {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          color: white;
        }
        
        &.resource-icon {
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
          color: white;
        }
      }
      
      h4 {
        margin: 0 0 8px 0;
        font-size: 18px;
        font-weight: 600;
      }
      
      p {
        margin: 0;
        color: #666;
        font-size: 14px;
      }
    }
  }
}

.quick-access {
  .quick-tools {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    
    .quick-tool {
      flex: 1;
      min-width: 120px;
    }
  }
}

.usage-stats {
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    
    .stat-item {
      text-align: center;
      
      .stat-value {
        font-size: 28px;
        font-weight: 700;
        color: #333;
        margin-bottom: 4px;
      }
      
      .stat-label {
        font-size: 14px;
        color: #666;
      }
    }
  }
}

.recommended-tools {
  .recommended-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
    
    .recommended-item {
      display: flex;
      gap: 16px;
      padding: 16px;
      background: #fafafa;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
      
      &:hover {
        background: #f5f7fa;
      }
      
      .tool-icon {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        flex-shrink: 0;
        
        &.relax {
          background: #ecf5ff;
          color: #409eff;
        }
        
        &.test {
          background: #fff7e6;
          color: #e6a23c;
        }
        
        &.resource {
          background: #f0f9eb;
          color: #67c23a;
        }
      }
      
      .tool-info {
        flex: 1;
        
        h4 {
          margin: 0 0 4px 0;
          font-size: 16px;
          font-weight: 500;
        }
        
        p {
          margin: 0;
          font-size: 14px;
          color: #666;
        }
      }
    }
  }
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .tools {
    grid-template-columns: 1fr;
  }
  
  .tools-overview .tool-categories {
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  }
  
  .usage-stats .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .tools-overview .tool-categories {
    grid-template-columns: 1fr;
  }
  
  .usage-stats .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-access .quick-tools {
    flex-direction: column;
  }
}
</style>