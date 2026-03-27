<template>
  <div class="emotion-tracker">
    <!-- 头部区域 -->
    <div class="header-section">
      <div class="header-content">
        <h2>情绪日记</h2>
      </div>
    </div>
    
    <!-- 内容区域 -->
    <div class="content">
      <!-- 今日情绪记录 -->
      <div class="emotion-card">
        <div class="today-emotion">
          <div class="emotion-date">{{ todayDate }}</div>
          
          <!-- 情绪选择 -->
          <div class="emotion-selector">
            <h4>今天的心情怎么样？</h4>
            <div class="emotion-options">
              <div 
                v-for="emotion in emotions" 
                :key="emotion.value"
                class="emotion-option"
                :class="{ 'selected': selectedEmotion === emotion.value }"
                @click="selectEmotion(emotion.value)"
              >
                <div class="emotion-icon">{{ emotion.icon }}</div>
                <div class="emotion-label">{{ emotion.label }}</div>
              </div>
            </div>
          </div>
          
          <!-- 情绪标签 -->
          <div class="emotion-tags">
            <h4>相关标签（可多选）</h4>
            <div class="tag-options">
              <el-tag
                v-for="tag in emotionTags"
                :key="tag"
                :effect="selectedTags.includes(tag) ? 'dark' : 'plain'"
                :class="{ 'selected': selectedTags.includes(tag) }"
                @click="toggleTag(tag)"
              >
                {{ tag }}
              </el-tag>
            </div>
          </div>
          
          <!-- 日记输入 -->
          <div class="emotion-note">
            <h4>今日记录（选填）</h4>
            <el-input
              v-model="emotionNote"
              type="textarea"
              placeholder="记录今天的心情..."
              :rows="4"
            />
          </div>
          
          <!-- 操作按钮 -->
          <div class="emotion-actions">
            <el-button type="primary" @click="saveEmotion">保存记录</el-button>
            <el-button @click="resetForm">重置</el-button>
          </div>
        </div>
      </div>
      
      <!-- 情绪日历 -->
      <el-card class="calendar-card">
        <template #header>
          <div class="card-header">
            <h3>情绪日历</h3>
            <div class="calendar-controls">
              <el-button 
                link 
                @click="previousMonth"
                :disabled="isFirstMonth"
              >
                <el-icon><ArrowLeft /></el-icon>
              </el-button>
              <span class="calendar-title">{{ currentMonth }}</span>
              <el-button 
                link 
                @click="nextMonth"
                :disabled="isCurrentMonth"
              >
                <el-icon><ArrowRight /></el-icon>
              </el-button>
            </div>
          </div>
        </template>
        
        <div class="calendar">
          <!-- 星期标题 -->
          <div class="calendar-weekdays">
            <div class="weekday" v-for="day in weekdays" :key="day">{{ day }}</div>
          </div>
          
          <!-- 日期格子 -->
          <div class="calendar-days">
            <!-- 上个月的日期 -->
            <div 
              v-for="day in prevMonthDays" 
              :key="'prev-' + day"
              class="calendar-day disabled"
            >
              {{ day }}
            </div>
            
            <!-- 当前月的日期 -->
            <div 
              v-for="day in currentMonthDays" 
              :key="day"
              class="calendar-day"
              :class="{ 
                'today': day === todayDay && isCurrentMonth,
                'has-emotion': hasEmotionRecord(day)
              }"
              @click="viewEmotionRecord(day)"
            >
              {{ day }}
              <div 
                v-if="hasEmotionRecord(day)"
                class="emotion-indicator"
                :class="getEmotionClass(getEmotionForDay(day))"
              ></div>
            </div>
            
            <!-- 下个月的日期 -->
            <div 
              v-for="day in nextMonthDays" 
              :key="'next-' + day"
              class="calendar-day disabled"
            >
              {{ day }}
            </div>
          </div>
        </div>
      </el-card>
      
      <!-- 情绪趋势分析 -->
      <el-card class="trend-card">
        <template #header>
          <h3>情绪趋势分析</h3>
        </template>
        
        <div class="trend-controls">
          <el-radio-group v-model="trendPeriod" size="small">
            <el-radio-button value="week">周</el-radio-button>
            <el-radio-button value="month">月</el-radio-button>
            <el-radio-button value="year">年</el-radio-button>
          </el-radio-group>
        </div>
        
        <div class="trend-chart">
          <div ref="chartContainer" class="chart"></div>
        </div>
      </el-card>
      
      <!-- 情绪统计 -->
      <el-card class="stats-card">
        <template #header>
          <h3>情绪统计</h3>
        </template>
        
        <div class="emotion-stats">
          <div class="stat-item" v-for="stat in emotionStats" :key="stat.type">
            <div class="stat-icon" :class="stat.type"></div>
            <div class="stat-info">
              <div class="stat-value">{{ stat.count }}</div>
              <div class="stat-label">{{ stat.label }}</div>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { localStorageUtil, STORAGE_KEYS } from '@/utils/storage'
import { useAuthStore } from '@/stores/auth'
import { ArrowLeft, ArrowRight } from '@element-plus/icons-vue'

const authStore = useAuthStore()

// 当前日期
const today = new Date()
const todayDate = computed(() => today.toLocaleDateString('zh-CN', { 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric',
  weekday: 'long'
}))
const todayDay = today.getDate()

// 情绪选项
const emotions = [
  { value: 'happy', label: '开心', icon: '😊' },
  { value: 'neutral', label: '平静', icon: '😐' },
  { value: 'sad', label: '难过', icon: '😢' },
  { value: 'angry', label: '生气', icon: '😠' },
  { value: 'anxious', label: '焦虑', icon: '😰' },
  { value: 'excited', label: '兴奋', icon: '🤗' }
]

// 选中的情绪
const selectedEmotion = ref('')

// 情绪标签
const emotionTags = [
  '工作', '学习', '家庭', '朋友', '健康', '运动',
  '休息', '娱乐', '社交', '压力', '成就', '挑战'
]

// 选中的标签
const selectedTags = ref([])

// 日记内容
const emotionNote = ref('')

// 保存状态
const saving = ref(false)

// 情绪记录数据
const emotionRecords = ref([])

// 加载情绪记录
const loadEmotionRecords = () => {
  const allRecords = localStorageUtil.get(STORAGE_KEYS.EMOTION_RECORDS) || []
  const userId = authStore.user?.id || 'default'
  
  const userRecords = allRecords.filter(record => record.userId === userId)
  
  if (userRecords && userRecords.length > 0) {
    emotionRecords.value = userRecords
  } else {
    // 默认数据
    emotionRecords.value = [
      { date: '2024-01-15', emotion: 'happy', tags: ['工作', '成就'], note: '今天完成了一个重要项目', userId },
      { date: '2024-01-14', emotion: 'neutral', tags: ['学习'], note: '普通的一天', userId },
      { date: '2024-01-13', emotion: 'anxious', tags: ['工作', '压力'], note: '工作压力有点大', userId },
      { date: '2024-01-12', emotion: 'happy', tags: ['朋友'], note: '和朋友聚会很开心', userId },
      { date: '2024-01-11', emotion: 'sad', tags: ['家庭'], note: '有点想家', userId },
      { date: '2024-01-10', emotion: 'excited', tags: ['运动'], note: '运动后心情很好', userId }
    ]
    // 保存默认数据
    const updatedRecords = [...allRecords, ...emotionRecords.value]
    localStorageUtil.set(STORAGE_KEYS.EMOTION_RECORDS, updatedRecords)
  }
}

// 日历相关
const currentDate = ref(new Date())
const weekdays = ['日', '一', '二', '三', '四', '五', '六']

const currentMonth = computed(() => {
  return currentDate.value.toLocaleDateString('zh-CN', { 
    year: 'numeric', 
    month: 'long' 
  })
})

const isFirstMonth = computed(() => {
  return currentDate.value.getMonth() === 0 && currentDate.value.getFullYear() === 2024
})

const isCurrentMonth = computed(() => {
  return currentDate.value.getMonth() === today.getMonth() && 
         currentDate.value.getFullYear() === today.getFullYear()
})

const currentMonthDays = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  return Array.from({ length: daysInMonth }, (_, i) => i + 1)
})

const prevMonthDays = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  return Array.from({ length: firstDay }, (_, i) => {
    const prevMonthDays = new Date(year, month, 0).getDate()
    return prevMonthDays - firstDay + i + 1
  })
})

const nextMonthDays = computed(() => {
  const totalCells = 42 // 6行 × 7列
  const filledCells = prevMonthDays.value.length + currentMonthDays.value.length
  const remainingCells = totalCells - filledCells
  return Array.from({ length: remainingCells }, (_, i) => i + 1)
})

// 趋势分析
const trendPeriod = ref('week')

// 图表容器
const chartContainer = ref(null)

// 情绪统计
const emotionStats = computed(() => {
  const stats = {
    happy: { count: 0, label: '开心', type: 'happy' },
    neutral: { count: 0, label: '平静', type: 'neutral' },
    sad: { count: 0, label: '难过', type: 'sad' },
    angry: { count: 0, label: '生气', type: 'angry' },
    anxious: { count: 0, label: '焦虑', type: 'anxious' },
    excited: { count: 0, label: '兴奋', type: 'excited' }
  }
  
  emotionRecords.value.forEach(record => {
    if (stats[record.emotion]) {
      stats[record.emotion].count++
    }
  })
  
  return Object.values(stats)
})

// 选择情绪
const selectEmotion = (emotion) => {
  selectedEmotion.value = emotion
}

// 切换标签
const toggleTag = (tag) => {
  const index = selectedTags.value.indexOf(tag)
  if (index > -1) {
    selectedTags.value.splice(index, 1)
  } else {
    selectedTags.value.push(tag)
  }
}

// 保存情绪记录
const saveEmotion = () => {
  if (!selectedEmotion.value) {
    ElMessage.warning('请选择您的情绪')
    return
  }
  
  saving.value = true
  
  setTimeout(() => {
    const userId = authStore.user?.id || 'default'
    const record = {
      date: today.toISOString().split('T')[0],
      emotion: selectedEmotion.value,
      tags: [...selectedTags.value],
      note: emotionNote.value,
      userId
    }
    
    // 检查是否已有今天的记录
    const existingIndex = emotionRecords.value.findIndex(r => r.date === record.date)
    if (existingIndex > -1) {
      emotionRecords.value[existingIndex] = record
    } else {
      emotionRecords.value.push(record)
    }
    
    // 保存到本地存储
    const allRecords = localStorageUtil.get(STORAGE_KEYS.EMOTION_RECORDS) || []
    const otherRecords = allRecords.filter(r => r.userId !== userId)
    const updatedRecords = [...otherRecords, ...emotionRecords.value]
    localStorageUtil.set(STORAGE_KEYS.EMOTION_RECORDS, updatedRecords)
    
    ElMessage.success('情绪记录已保存')
    resetForm()
    saving.value = false
  }, 1000)
}

// 重置表单
const resetForm = () => {
  selectedEmotion.value = ''
  selectedTags.value = []
  emotionNote.value = ''
}

// 查看情绪记录
const viewEmotionRecord = (day) => {
  const date = `${currentDate.value.getFullYear()}-${String(currentDate.value.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  const record = emotionRecords.value.find(r => r.date === date)
  
  if (record) {
    ElMessage.info(`日期：${date}\n情绪：${emotions.find(e => e.value === record.emotion)?.label}\n标签：${record.tags.join(', ')}\n记录：${record.note || '无'}`)
  } else {
    ElMessage.info(`该日期暂无情绪记录`)
  }
}

// 是否有情绪记录
const hasEmotionRecord = (day) => {
  const date = `${currentDate.value.getFullYear()}-${String(currentDate.value.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  return emotionRecords.value.some(r => r.date === date)
}

// 获取某天的情绪
const getEmotionForDay = (day) => {
  const date = `${currentDate.value.getFullYear()}-${String(currentDate.value.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  const record = emotionRecords.value.find(r => r.date === date)
  return record?.emotion || ''
}

// 获取情绪样式类
const getEmotionClass = (emotion) => {
  return emotion || 'empty'
}

// 上个月
const previousMonth = () => {
  currentDate.value = new Date(
    currentDate.value.getFullYear(),
    currentDate.value.getMonth() - 1,
    1
  )
}

// 下个月
const nextMonth = () => {
  currentDate.value = new Date(
    currentDate.value.getFullYear(),
    currentDate.value.getMonth() + 1,
    1
  )
}

// 组件挂载
onMounted(() => {
  loadEmotionRecords()
  // 可以在这里初始化图表
})
</script>

<style scoped lang="scss">
.emotion-tracker {
  background: linear-gradient(135deg, #fafbfc 0%, #f7f9fc 50%, #f2f6fa 100%);
  padding: 20px;
  min-height: 100vh;
}

.header-section {
  background: linear-gradient(135deg, #7ED321 0%, #F5A623 100%);
  color: white;
  padding: 48px;
  margin-bottom: 20px;
  
  .header-content {
    display: flex;
    align-items: center;
    gap: 12px;
  }
}

.content {
  margin: 0 auto;
  max-width: 980px;
  padding: 20px;
  
  .emotion-card {
    background: white;
    border-radius: 10px;
    padding: 20px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    
    .today-emotion {
      .emotion-date {
        font-size: 25px;
        font-weight: 600;
        margin-bottom: 20px;
        text-align: center;
        color: #374151;
      }
      
      h4 {
        margin: 20px 0 12px 0;
        font-size: 16px;
        font-weight: 600;
        color: #374151;
      }
      
      .emotion-options {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 20px;
        
        .emotion-option {
          padding: 15px;
          border: 2px solid #E5E7EB;
          border-radius: 15px;
          text-align: center;
          cursor: pointer;
          background: #F9FAFB;
          transition: all 0.3s ease;
          
          &:hover {
            transform: translateY(-2px);
          }
          
          &.selected {
            border-color: #7ED321;
            background: #F0FDF4;
            transform: translateY(-3px);
          }
          
          .emotion-icon {
            font-size: 32px;
            margin-bottom: 10px;
          }
          
          .emotion-label {
            font-size: 14px;
            color: #374151;
            padding: 0 15px;
          }
        }
      }
      
      .tag-options {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 20px;
        
        .el-tag {
          cursor: pointer;
          
          &.selected {
            background: #7ED321;
            color: white;
            border-color: #7ED321;
          }
        }
      }
      
      .emotion-actions {
        display: flex;
        gap: 12px;
        justify-content: center;
        margin-top: 40px;
      }
    }
  }
}

.calendar-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .calendar-controls {
      display: flex;
      align-items: center;
      gap: 12px;
      
      .calendar-title {
        font-size: 16px;
        font-weight: 500;
      }
    }
  }
  
  .calendar {
    .calendar-weekdays {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 4px;
      margin-bottom: 8px;
      
      .weekday {
        text-align: center;
        font-weight: 600;
        color: #666;
        padding: 8px;
      }
    }
    
    .calendar-days {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 4px;
      
      .calendar-day {
        aspect-ratio: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s ease;
        
        &:hover {
          background: #f5f7fa;
        }
        
        &.today {
          background: #ecf5ff;
          font-weight: 600;
          color: #409eff;
        }
        
        &.disabled {
          color: #ccc;
          cursor: not-allowed;
        }
        
        &.has-emotion {
          position: relative;
        }
      }
      
      .emotion-indicator {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        margin-top: 4px;
        
        &.happy {
          background: #67c23a;
        }
        
        &.neutral {
          background: #e6a23c;
        }
        
        &.sad {
          background: #f56c6c;
        }
        
        &.angry {
          background: #f56c6c;
        }
        
        &.anxious {
          background: #e6a23c;
        }
        
        &.excited {
          background: #909399;
        }
        
        &.empty {
          background: transparent;
        }
      }
    }
  }
}

.trend-card {
  .trend-controls {
    margin-bottom: 20px;
    text-align: center;
  }
  
  .trend-chart {
    height: 300px;
    
    .chart {
      width: 100%;
      height: 100%;
      background: #fafafa;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #999;
    }
  }
}

.stats-card {
  .emotion-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    
    .stat-item {
      display: flex;
      align-items: center;
      gap: 12px;
      
      .stat-icon {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        
        &.happy {
          background: #f0f9eb;
          color: #67c23a;
        }
        
        &.neutral {
          background: #fff7e6;
          color: #e6a23c;
        }
        
        &.sad {
          background: #fef0f0;
          color: #f56c6c;
        }
        
        &.angry {
          background: #fef0f0;
          color: #f56c6c;
        }
        
        &.anxious {
          background: #fff7e6;
          color: #e6a23c;
        }
        
        &.excited {
          background: #f5f7fa;
          color: #909399;
        }
      }
      
      .stat-info {
        .stat-value {
          font-size: 20px;
          font-weight: 600;
          color: #333;
        }
        
        .stat-label {
          font-size: 14px;
          color: #666;
        }
      }
    }
  }
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .emotion-tracker {
    grid-template-columns: 1fr;
  }
  
  .stats-card .emotion-stats {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .emotion-card .emotion-options {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stats-card .emotion-stats {
    grid-template-columns: 1fr;
  }
}
</style>
