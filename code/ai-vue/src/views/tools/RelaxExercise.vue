<template>
  <div class="relax-exercise">
    <!-- 导航标签 -->
    <el-tabs v-model="activeTab" class="relax-tabs">
      <el-tab-pane label="呼吸训练" name="breathing">
        <!-- 呼吸训练内容 -->
        <el-card class="exercise-card">
          <template #header>
            <h3>呼吸训练</h3>
          </template>
          
          <div class="breathing-exercise">
            <!-- 呼吸类型选择 -->
            <div class="breathing-types">
              <el-radio-group v-model="selectedBreathingType" size="large">
                <el-radio-button value="4-7-8">4-7-8呼吸法</el-radio-button>
                <el-radio-button value="4-4-4">4-4-4呼吸法</el-radio-button>
                <el-radio-button value="box">箱式呼吸</el-radio-button>
              </el-radio-group>
            </div>
            
            <!-- 呼吸指导 -->
            <div class="breathing-guide">
              <div class="breathing-circle" :class="breathingPhase">
                <div class="circle-text">{{ breathingText }}</div>
              </div>
              <div class="breathing-timer">{{ remainingTime }}秒</div>
            </div>
            
            <!-- 控制按钮 -->
            <div class="exercise-controls">
              <el-button 
                type="primary" 
                :loading="isBreathing"
                @click="toggleBreathing"
              >
                {{ isBreathing ? '停止' : '开始' }}
              </el-button>
              <el-button @click="resetBreathing">重置</el-button>
            </div>
            
            <!-- 呼吸说明 -->
            <div class="breathing-info">
              <h4>{{ selectedBreathingType }}呼吸法说明</h4>
              <p>{{ breathingInstructions }}</p>
            </div>
          </div>
        </el-card>
      </el-tab-pane>
      
      <el-tab-pane label="正念冥想" name="meditation">
        <!-- 冥想内容 -->
        <el-card class="exercise-card">
          <template #header>
            <h3>正念冥想</h3>
          </template>
          
          <div class="meditation-exercise">
            <!-- 冥想时长选择 -->
            <div class="meditation-duration">
              <h4>选择时长</h4>
              <div class="duration-buttons">
                <el-button 
                  v-for="duration in meditationDurations" 
                  :key="duration"
                  :type="selectedMeditationDuration === duration ? 'primary' : 'default'"
                  @click="selectMeditationDuration(duration)"
                >
                  {{ duration }}分钟
                </el-button>
              </div>
            </div>
            
            <!-- 冥想计时器 -->
            <div class="meditation-timer">
              <div class="timer-display">{{ formattedTime }}</div>
              <div class="timer-progress">
                <el-progress 
                  :percentage="meditationProgress" 
                  :stroke-width="10"
                  :color="meditationProgressColor"
                />
              </div>
            </div>
            
            <!-- 控制按钮 -->
            <div class="exercise-controls">
              <el-button 
                type="primary" 
                :loading="isMeditating"
                @click="toggleMeditation"
              >
                {{ isMeditating ? '停止' : '开始冥想' }}
              </el-button>
              <el-button @click="resetMeditation">重置</el-button>
            </div>
            
            <!-- 冥想指导 -->
            <div class="meditation-guide">
              <h4>冥想指导</h4>
              <ul>
                <li>找一个安静舒适的地方</li>
                <li>保持坐姿，背部挺直</li>
                <li>闭上眼睛或半睁半闭</li>
                <li>专注于你的呼吸</li>
                <li>当思绪飘走时，温柔地拉回注意力</li>
              </ul>
            </div>
          </div>
        </el-card>
      </el-tab-pane>
      
      <el-tab-pane label="白噪音" name="whitenoise">
        <!-- 白噪音内容 -->
        <el-card class="exercise-card">
          <template #header>
            <h3>白噪音播放器</h3>
          </template>
          
          <div class="whitenoise-player">
            <!-- 噪音类型选择 -->
            <div class="noise-types">
              <h4>选择声音</h4>
              <div class="noise-buttons">
                <el-button 
                  v-for="noise in noiseTypes" 
                  :key="noise.id"
                  :type="selectedNoise === noise.id ? 'primary' : 'default'"
                  @click="selectNoise(noise.id)"
                  class="noise-button"
                >
                  <el-icon><component :is="noise.icon" /></el-icon>
                  {{ noise.name }}
                </el-button>
              </div>
            </div>
            
            <!-- 播放器控制 -->
            <div class="player-controls">
              <el-button 
                type="primary" 
                :icon="isPlaying ? 'VideoPause' : 'VideoPlay'"
                size="large"
                @click="togglePlayback"
              >
                {{ isPlaying ? '暂停' : '播放' }}
              </el-button>
              <el-slider 
                v-model="volume"
                :min="0"
                :max="100"
                show-input
              />
            </div>
            
            <!-- 声音可视化 -->
            <div class="audio-visualizer">
              <div 
                v-for="i in 20" 
                :key="i"
                class="visualizer-bar"
                :style="{ height: `${Math.random() * 100}%` }"
              ></div>
            </div>
            
            <!-- 播放时间 -->
            <div class="playback-time">
              {{ formattedPlaybackTime }}
            </div>
          </div>
        </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { 
  VideoPlay, VideoPause, Headset, Sunny, 
  Cloudy, Lightning
} from '@element-plus/icons-vue'

// 当前激活的标签
const activeTab = ref('breathing')

// ========== 呼吸训练 ==========
const selectedBreathingType = ref('4-7-8')
const isBreathing = ref(false)
const breathingPhase = ref('inhale') // inhale, hold, exhale, rest
const breathingText = ref('吸气')
const remainingTime = ref(4)
let breathingTimer = null

// 呼吸时长配置
const breathingConfig = {
  '4-7-8': { inhale: 4, hold: 7, exhale: 8, rest: 0 },
  '4-4-4': { inhale: 4, hold: 4, exhale: 4, rest: 4 },
  'box': { inhale: 4, hold: 4, exhale: 4, rest: 4 }
}

// 呼吸说明
const breathingInstructions = computed(() => {
  const config = breathingConfig[selectedBreathingType.value]
  return `按照以下节奏呼吸：吸气${config.inhale}秒，屏息${config.hold}秒，呼气${config.exhale}秒，休息${config.rest}秒。重复练习，有助于缓解焦虑和压力。`
})

// 切换呼吸训练
const toggleBreathing = () => {
  if (isBreathing.value) {
    stopBreathing()
  } else {
    startBreathing()
  }
}

// 开始呼吸训练
const startBreathing = () => {
  isBreathing.value = true
  startBreathingCycle()
}

// 停止呼吸训练
const stopBreathing = () => {
  isBreathing.value = false
  if (breathingTimer) {
    clearInterval(breathingTimer)
    breathingTimer = null
  }
}

// 重置呼吸训练
const resetBreathing = () => {
  stopBreathing()
  breathingPhase.value = 'inhale'
  breathingText.value = '吸气'
  remainingTime.value = breathingConfig[selectedBreathingType.value].inhale
}

// 开始呼吸周期
const startBreathingCycle = () => {
  const phases = ['inhale', 'hold', 'exhale', 'rest']
  let currentPhaseIndex = 0
  
  const nextPhase = () => {
    const phase = phases[currentPhaseIndex]
    const config = breathingConfig[selectedBreathingType.value]
    
    switch (phase) {
      case 'inhale':
        breathingPhase.value = 'inhale'
        breathingText.value = '吸气'
        remainingTime.value = config.inhale
        break
      case 'hold':
        breathingPhase.value = 'hold'
        breathingText.value = '屏息'
        remainingTime.value = config.hold
        break
      case 'exhale':
        breathingPhase.value = 'exhale'
        breathingText.value = '呼气'
        remainingTime.value = config.exhale
        break
      case 'rest':
        breathingPhase.value = 'rest'
        breathingText.value = '休息'
        remainingTime.value = config.rest
        break
    }
    
    // 更新当前阶段索引
    currentPhaseIndex = (currentPhaseIndex + 1) % phases.length
  }
  
  // 初始阶段
  nextPhase()
  
  // 每秒更新
  breathingTimer = setInterval(() => {
    if (remainingTime.value > 0) {
      remainingTime.value--
    } else {
      nextPhase()
    }
  }, 1000)
}

// ========== 正念冥想 ==========
const meditationDurations = [5, 10, 15, 20, 30]
const selectedMeditationDuration = ref(10)
const isMeditating = ref(false)
const meditationTimeLeft = ref(selectedMeditationDuration.value * 60)
const meditationProgress = ref(0)
let meditationTimer = null

// 格式化时间
const formattedTime = computed(() => {
  const minutes = Math.floor(meditationTimeLeft.value / 60)
  const seconds = meditationTimeLeft.value % 60
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
})

// 冥想进度颜色
const meditationProgressColor = computed(() => {
  if (meditationProgress.value< 30) return '#409eff'
  if (meditationProgress.value < 70) return '#67c23a'
  return '#e6a23c'
})

// 选择冥想时长
const selectMeditationDuration = (duration) =>{
  selectedMeditationDuration.value = duration
  meditationTimeLeft.value = duration * 60
  updateMeditationProgress()
}

// 切换冥想
const toggleMeditation = () => {
  if (isMeditating.value) {
    stopMeditation()
  } else {
    startMeditation()
  }
}

// 开始冥想
const startMeditation = () => {
  isMeditating.value = true
  meditationTimer = setInterval(() => {
    if (meditationTimeLeft.value > 0) {
      meditationTimeLeft.value--
      updateMeditationProgress()
    } else {
      stopMeditation()
    }
  }, 1000)
}

// 停止冥想
const stopMeditation = () => {
  isMeditating.value = false
  if (meditationTimer) {
    clearInterval(meditationTimer)
    meditationTimer = null
  }
}

// 重置冥想
const resetMeditation = () => {
  stopMeditation()
  meditationTimeLeft.value = selectedMeditationDuration.value * 60
  updateMeditationProgress()
}

// 更新冥想进度
const updateMeditationProgress = () => {
  const totalSeconds = selectedMeditationDuration.value * 60
  meditationProgress.value = Math.round(((totalSeconds - meditationTimeLeft.value) / totalSeconds) * 100)
}

// ========== 白噪音 ==========
const noiseTypes = [
  { id: 'rain', name: '雨声', icon: Cloudy },
  { id: 'forest', name: '森林', icon: Sunny },
  { id: 'waves', name: '海浪', icon: Cloudy },
  { id: 'wind', name: '风声', icon: Lightning },
  { id: 'white', name: '白噪音', icon: Cloudy }
]
const selectedNoise = ref('rain')
const isPlaying = ref(false)
const volume = ref(50)
const playbackTime = ref(0)
let playbackTimer = null

// 格式化播放时间
const formattedPlaybackTime = computed(() => {
  const minutes = Math.floor(playbackTime.value / 60)
  const seconds = playbackTime.value % 60
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
})

// 选择噪音
const selectNoise = (noiseId) => {
  selectedNoise.value = noiseId
}

// 切换播放
const togglePlayback = () => {
  isPlaying.value = !isPlaying.value
  
  if (isPlaying.value) {
    startPlayback()
  } else {
    stopPlayback()
  }
}

// 开始播放
const startPlayback = () => {
  playbackTimer = setInterval(() => {
    playbackTime.value++
  }, 1000)
}

// 停止播放
const stopPlayback = () => {
  if (playbackTimer) {
    clearInterval(playbackTimer)
    playbackTimer = null
  }
}

// 组件卸载时清理定时器
onUnmounted(() => {
  stopBreathing()
  stopMeditation()
  stopPlayback()
})
</script>

<style scoped lang="scss">
.relax-exercise {
  .relax-tabs {
    .el-tabs__content {
      padding: 20px 0;
    }
  }
  
  .exercise-card {
    margin-bottom: 20px;
  }
}

/* 呼吸训练样式 */
.breathing-exercise {
  .breathing-types {
    margin-bottom: 30px;
    text-align: center;
  }
  
  .breathing-guide {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    margin-bottom: 30px;
    
    .breathing-circle {
      width: 200px;
      height: 200px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      font-weight: 600;
      color: white;
      transition: all 0.5s ease;
      
      &.inhale {
        background: linear-gradient(135deg, #409eff 0%, #667eea 100%);
        transform: scale(1.1);
      }
      
      &.hold {
        background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
      }
      
      &.exhale {
        background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
        transform: scale(0.9);
      }
      
      &.rest {
        background: linear-gradient(135deg, #909399 0%, #c0c4cc 100%);
      }
    }
    
    .breathing-timer {
      font-size: 36px;
      font-weight: 700;
      color: #333;
    }
  }
  
  .exercise-controls {
    display: flex;
    gap: 12px;
    justify-content: center;
    margin-bottom: 30px;
  }
  
  .breathing-info {
    background: #f5f7fa;
    padding: 20px;
    border-radius: 8px;
    
    h4 {
      margin: 0 0 12px 0;
      font-size: 16px;
      font-weight: 600;
    }
    
    p {
      margin: 0;
      line-height: 1.6;
      color: #666;
    }
  }
}

/* 冥想样式 */
.meditation-exercise {
  .meditation-duration {
    margin-bottom: 30px;
    
    h4 {
      margin: 0 0 16px 0;
      font-size: 16px;
      font-weight: 600;
      text-align: center;
    }
    
    .duration-buttons {
      display: flex;
      justify-content: center;
      gap: 12px;
      flex-wrap: wrap;
    }
  }
  
  .meditation-timer {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    margin-bottom: 30px;
    
    .timer-display {
      font-size: 64px;
      font-weight: 700;
      color: #333;
    }
    
    .timer-progress {
      width: 100%;
      max-width: 400px;
    }
  }
  
  .exercise-controls {
    display: flex;
    gap: 12px;
    justify-content: center;
    margin-bottom: 30px;
  }
  
  .meditation-guide {
    background: #f5f7fa;
    padding: 20px;
    border-radius: 8px;
    
    h4 {
      margin: 0 0 12px 0;
      font-size: 16px;
      font-weight: 600;
    }
    
    ul {
      margin: 0;
      padding-left: 20px;
      
      li {
        margin-bottom: 8px;
        line-height: 1.6;
        color: #666;
      }
    }
  }
}

/* 白噪音样式 */
.whitenoise-player {
  .noise-types {
    margin-bottom: 30px;
    
    h4 {
      margin: 0 0 16px 0;
      font-size: 16px;
      font-weight: 600;
      text-align: center;
    }
    
    .noise-buttons {
      display: flex;
      justify-content: center;
      gap: 12px;
      flex-wrap: wrap;
      
      .noise-button {
        display: flex;
        align-items: center;
        gap: 8px;
      }
    }
  }
  
  .player-controls {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    margin-bottom: 30px;
    
    .el-slider {
      width: 100%;
      max-width: 400px;
    }
  }
  
  .audio-visualizer {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    height: 100px;
    margin-bottom: 20px;
    
    .visualizer-bar {
      width: 4px;
      background: #409eff;
      border-radius: 2px;
      animation: pulse 1s infinite ease-in-out;
      
      @for $i from 1 through 20 {
        &:nth-child(#{$i}) {
          animation-delay: #{$i * 0.05}s;
        }
      }
    }
  }
  
  .playback-time {
    text-align: center;
    font-size: 16px;
    color: #666;
  }
}

@keyframes pulse {
  0%, 100% {
    height: 20%;
  }
  50% {
    height: 100%;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .breathing-exercise .breathing-circle {
    width: 150px;
    height: 150px;
    font-size: 20px;
  }
  
  .meditation-exercise .timer-display {
    font-size: 48px;
  }
  
  .noise-types .noise-buttons {
    flex-direction: column;
    align-items: center;
  }
}
</style>