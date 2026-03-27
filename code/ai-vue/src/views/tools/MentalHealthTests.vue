<template>
  <div class="mental-health-tests">
    <!-- 导航标签 -->
    <el-tabs v-model="activeTab" class="test-tabs">
      <el-tab-pane label="焦虑自评量表(SAS)" name="anxiety">
        <!-- 焦虑测试内容 -->
        <el-card class="test-card">
          <template #header>
            <h3>焦虑自评量表（SAS）</h3>
          </template>
          
          <div class="test-content">
            <!-- 测试说明 -->
            <div class="test-instructions" v-if="!showQuestions">
              <h4>测试说明</h4>
              <p>焦虑自评量表（Self-Rating Anxiety Scale，SAS）是一种用于评估焦虑程度的心理量表。请根据您最近一周的实际感受进行评分。</p>
              <ul>
                <li>1分：没有或很少时间有</li>
                <li>2分：小部分时间有</li>
                <li>3分：相当多时间有</li>
                <li>4分：绝大部分或全部时间都有</li>
              </ul>
              <el-button type="primary" @click="startTest('anxiety')">开始测试</el-button>
            </div>
            
            <!-- 测试问题 -->
            <div class="test-questions" v-else>
              <div class="progress-info">
                <span>问题 {{ currentQuestion + 1 }} / {{ anxietyQuestions.length }}</span>
                <el-progress 
                  :percentage="((currentQuestion + 1) / anxietyQuestions.length) * 100" 
                  :stroke-width="8"
                />
              </div>
              
              <div class="question-item">
                <h4>{{ anxietyQuestions[currentQuestion].question }}</h4>
                <el-radio-group v-model="anxietyAnswers[currentQuestion]" size="large">
                  <el-radio :label="1">没有或很少时间</el-radio>
                  <el-radio :label="2">小部分时间</el-radio>
                  <el-radio :label="3">相当多时间</el-radio>
                  <el-radio :label="4">绝大部分或全部时间</el-radio>
                </el-radio-group>
              </div>
              
              <div class="test-controls">
                <el-button @click="prevQuestion" :disabled="currentQuestion === 0">上一题</el-button>
                <el-button 
                  type="primary" 
                  @click="nextQuestion"
                  :disabled="!anxietyAnswers[currentQuestion]"
                >
                  {{ currentQuestion === anxietyQuestions.length - 1 ? '提交' : '下一题' }}
                </el-button>
              </div>
            </div>
            
            <!-- 测试结果 -->
            <div class="test-results" v-if="showAnxietyResults">
              <div class="result-summary">
                <h4>测试结果</h4>
                <div class="result-score">
                  <span class="score-label">原始分：</span>
                  <span class="score-value">{{ anxietyRawScore }}</span>
                </div>
                <div class="result-score">
                  <span class="score-label">标准分：</span>
                  <span class="score-value">{{ anxietyStandardScore }}</span>
                </div>
                <div class="result-level" :class="anxietyLevel.class">
                  <span class="level-label">焦虑程度：</span>
                  <span class="level-value">{{ anxietyLevel.label }}</span>
                </div>
              </div>
              
              <div class="result-analysis">
                <h4>结果分析</h4>
                <p>{{ anxietyAnalysis }}</p>
              </div>
              
              <div class="result-suggestions">
                <h4>建议</h4>
                <ul>
                  <li v-for="(suggestion, index) in anxietySuggestions" :key="index">
                    {{ suggestion }}
                  </li>
                </ul>
              </div>
              
              <div class="result-actions">
                <el-button @click="saveAnxietyResult">保存结果</el-button>
                <el-button type="primary" @click="restartTest('anxiety')">重新测试</el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-tab-pane>
      
      <el-tab-pane label="抑郁自评量表(SDS)" name="depression">
        <!-- 抑郁测试内容 -->
        <el-card class="test-card">
          <template #header>
            <h3>抑郁自评量表（SDS）</h3>
          </template>
          
          <div class="test-content">
            <!-- 测试说明 -->
            <div class="test-instructions" v-if="!showDepressionQuestions">
              <h4>测试说明</h4>
              <p>抑郁自评量表（Self-Rating Depression Scale，SDS）是一种用于评估抑郁程度的心理量表。请根据您最近一周的实际感受进行评分。</p>
              <ul>
                <li>1分：没有或很少时间有</li>
                <li>2分：小部分时间有</li>
                <li>3分：相当多时间有</li>
                <li>4分：绝大部分或全部时间都有</li>
              </ul>
              <el-button type="primary" @click="startTest('depression')">开始测试</el-button>
            </div>
            
            <!-- 测试问题 -->
            <div class="test-questions" v-else>
              <div class="progress-info">
                <span>问题 {{ depressionCurrentQuestion + 1 }} / {{ depressionQuestions.length }}</span>
                <el-progress 
                  :percentage="((depressionCurrentQuestion + 1) / depressionQuestions.length) * 100" 
                  :stroke-width="8"
                />
              </div>
              
              <div class="question-item">
                <h4>{{ depressionQuestions[depressionCurrentQuestion].question }}</h4>
                <el-radio-group v-model="depressionAnswers[depressionCurrentQuestion]" size="large">
                  <el-radio :label="1">没有或很少时间</el-radio>
                  <el-radio :label="2">小部分时间</el-radio>
                  <el-radio :label="3">相当多时间</el-radio>
                  <el-radio :label="4">绝大部分或全部时间</el-radio>
                </el-radio-group>
              </div>
              
              <div class="test-controls">
                <el-button @click="depressionPrevQuestion" :disabled="depressionCurrentQuestion === 0">上一题</el-button>
                <el-button 
                  type="primary" 
                  @click="depressionNextQuestion"
                  :disabled="!depressionAnswers[depressionCurrentQuestion]"
                >
                  {{ depressionCurrentQuestion === depressionQuestions.length - 1 ? '提交' : '下一题' }}
                </el-button>
              </div>
            </div>
            
            <!-- 测试结果 -->
            <div class="test-results" v-if="showDepressionResults">
              <div class="result-summary">
                <h4>测试结果</h4>
                <div class="result-score">
                  <span class="score-label">原始分：</span>
                  <span class="score-value">{{ depressionRawScore }}</span>
                </div>
                <div class="result-score">
                  <span class="score-label">标准分：</span>
                  <span class="score-value">{{ depressionStandardScore }}</span>
                </div>
                <div class="result-level" :class="depressionLevel.class">
                  <span class="level-label">抑郁程度：</span>
                  <span class="level-value">{{ depressionLevel.label }}</span>
                </div>
              </div>
              
              <div class="result-analysis">
                <h4>结果分析</h4>
                <p>{{ depressionAnalysis }}</p>
              </div>
              
              <div class="result-suggestions">
                <h4>建议</h4>
                <ul>
                  <li v-for="(suggestion, index) in depressionSuggestions" :key="index">
                    {{ suggestion }}
                  </li>
                </ul>
              </div>
              
              <div class="result-actions">
                <el-button @click="saveDepressionResult">保存结果</el-button>
                <el-button type="primary" @click="restartTest('depression')">重新测试</el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-tab-pane>
      
      <el-tab-pane label="压力测试问卷" name="stress">
        <!-- 压力测试内容 -->
        <el-card class="test-card">
          <template #header>
            <h3>压力测试问卷</h3>
          </template>
          
          <div class="test-content">
            <!-- 测试说明 -->
            <div class="test-instructions" v-if="!showStressQuestions">
              <h4>测试说明</h4>
              <p>请根据您最近一个月的感受进行评分，评估您的压力水平。</p>
              <ul>
                <li>0分：从不</li>
                <li>1分：偶尔</li>
                <li>2分：经常</li>
                <li>3分：总是</li>
              </ul>
              <el-button type="primary" @click="startTest('stress')">开始测试</el-button>
            </div>
            
            <!-- 测试问题 -->
            <div class="test-questions" v-else>
              <div class="progress-info">
                <span>问题 {{ stressCurrentQuestion + 1 }} / {{ stressQuestions.length }}</span>
                <el-progress 
                  :percentage="((stressCurrentQuestion + 1) / stressQuestions.length) * 100" 
                  :stroke-width="8"
                />
              </div>
              
              <div class="question-item">
                <h4>{{ stressQuestions[stressCurrentQuestion].question }}</h4>
                <el-radio-group v-model="stressAnswers[stressCurrentQuestion]" size="large">
                  <el-radio :label="0">从不</el-radio>
                  <el-radio :label="1">偶尔</el-radio>
                  <el-radio :label="2">经常</el-radio>
                  <el-radio :label="3">总是</el-radio>
                </el-radio-group>
              </div>
              
              <div class="test-controls">
                <el-button @click="stressPrevQuestion" :disabled="stressCurrentQuestion === 0">上一题</el-button>
                <el-button 
                  type="primary" 
                  @click="stressNextQuestion"
                  :disabled="stressAnswers[stressCurrentQuestion] === undefined"
                >
                  {{ stressCurrentQuestion === stressQuestions.length - 1 ? '提交' : '下一题' }}
                </el-button>
              </div>
            </div>
            
            <!-- 测试结果 -->
            <div class="test-results" v-if="showStressResults">
              <div class="result-summary">
                <h4>测试结果</h4>
                <div class="result-score">
                  <span class="score-label">总得分：</span>
                  <span class="score-value">{{ stressScore }}</span>
                </div>
                <div class="result-level" :class="stressLevel.class">
                  <span class="level-label">压力水平：</span>
                  <span class="level-value">{{ stressLevel.label }}</span>
                </div>
              </div>
              
              <div class="result-analysis">
                <h4>结果分析</h4>
                <p>{{ stressAnalysis }}</p>
              </div>
              
              <div class="result-suggestions">
                <h4>建议</h4>
                <ul>
                  <li v-for="(suggestion, index) in stressSuggestions" :key="index">
                    {{ suggestion }}
                  </li>
                </ul>
              </div>
              
              <div class="result-actions">
                <el-button @click="saveStressResult">保存结果</el-button>
                <el-button type="primary" @click="restartTest('stress')">重新测试</el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-tab-pane>
      
      <el-tab-pane label="测试历史" name="history">
        <!-- 测试历史 -->
        <el-card class="test-card">
          <template #header>
            <h3>测试历史记录</h3>
          </template>
          
          <div class="test-history">
            <el-empty v-if="testHistory.length === 0" description="暂无测试记录" />
            
            <el-timeline v-else>
              <el-timeline-item 
                v-for="(record, index) in testHistory" 
                :key="index"
                :timestamp="record.timestamp"
                :type="record.type"
              >
                <el-card class="history-card">
                  <div class="history-content">
                    <h4>{{ record.testName }}</h4>
                    <div class="history-results">
                      <span class="history-score">{{ record.score }}</span>
                      <span class="history-level">{{ record.level }}</span>
                    </div>
                    <p class="history-note">{{ record.note }}</p>
                  </div>
                </el-card>
              </el-timeline-item>
            </el-timeline>
          </div>
        </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { localStorageUtil, STORAGE_KEYS } from '@/utils/storage'

// 当前激活的标签
const activeTab = ref('anxiety')

// ========== 焦虑测试 ==========
const showQuestions = ref(false)
const showAnxietyResults = ref(false)
const currentQuestion = ref(0)
const anxietyAnswers = ref([])

// 焦虑测试问题
const anxietyQuestions = [
  { question: '我觉得比平常容易紧张和着急' },
  { question: '我无缘无故地感到害怕' },
  { question: '我容易心里烦乱或觉得惊恐' },
  { question: '我觉得我可能将要发疯' },
  { question: '我觉得一切都很好，也不会发生什么不幸' },
  { question: '我手脚发抖打颤' },
  { question: '我因为头痛、颈痛和背痛而苦恼' },
  { question: '我感觉容易衰弱和疲乏' },
  { question: '我觉得心平气和，并且容易安静坐着' },
  { question: '我觉得心跳得很快' },
  { question: '我因为一阵阵头晕而苦恼' },
  { question: '我有晕倒发作，或觉得要晕倒似的' },
  { question: '我吸气呼气都感到很容易' },
  { question: '我手脚麻木和刺痛' },
  { question: '我因为胃痛和消化不良而苦恼' },
  { question: '我常常要小便' },
  { question: '我的手脚常常是干燥温暖的' },
  { question: '我脸红发热' },
  { question: '我容易入睡并且一夜睡得很好' },
  { question: '我做噩梦' }
]

// 反向计分题目
const anxietyReverseQuestions = [4, 8, 12, 16]

// 开始测试
const startTest = (testType) => {
  if (testType === 'anxiety') {
    showQuestions.value = true
    showAnxietyResults.value = false
    currentQuestion.value = 0
    anxietyAnswers.value = new Array(anxietyQuestions.length).fill(null)
  } else if (testType === 'depression') {
    showDepressionQuestions.value = true
    showDepressionResults.value = false
    depressionCurrentQuestion.value = 0
    depressionAnswers.value = new Array(depressionQuestions.length).fill(null)
  } else if (testType === 'stress') {
    showStressQuestions.value = true
    showStressResults.value = false
    stressCurrentQuestion.value = 0
    stressAnswers.value = new Array(stressQuestions.length).fill(null)
  }
}

// 上一题
const prevQuestion = () => {
  if (currentQuestion.value > 0) {
    currentQuestion.value--
  }
}

// 下一题
const nextQuestion = () => {
  if (currentQuestion.value< anxietyQuestions.length - 1) {
    currentQuestion.value++
  } else {
    calculateAnxietyResults()
  }
}

// 计算焦虑测试结果
const anxietyRawScore = ref(0)
const anxietyStandardScore = ref(0)
const anxietyLevel = ref({ label: '', class: '' })
const anxietyAnalysis = ref('')
const anxietySuggestions = ref([])

const calculateAnxietyResults = () =>{
  // 计算原始分
  let rawScore = 0
  anxietyAnswers.value.forEach((answer, index) => {
    if (anxietyReverseQuestions.includes(index)) {
      // 反向计分
      rawScore += 5 - answer
    } else {
      rawScore += answer
    }
  })
  
  anxietyRawScore.value = rawScore
  anxietyStandardScore.value = Math.round(rawScore * 1.25)
  
  // 评估焦虑程度
  if (anxietyStandardScore.value< 50) {
    anxietyLevel.value = { label: '无焦虑', class: 'level-normal' }
    anxietyAnalysis.value = '您目前没有明显的焦虑症状，心理状态良好。'
    anxietySuggestions.value = [
      '继续保持良好的生活习惯',
      '定期进行自我心理检查',
      '保持积极乐观的心态'
    ]
  } else if (anxietyStandardScore.value< 60) {
    anxietyLevel.value = { label: '轻度焦虑', class: 'level-mild' }
    anxietyAnalysis.value = '您有轻度焦虑症状，可能会感到紧张和不安。'
    anxietySuggestions.value = [
      '尝试放松训练和深呼吸',
      '保持规律的作息时间',
      '适当进行体育锻炼'
    ]
  } else if (anxietyStandardScore.value < 70) {
    anxietyLevel.value = { label: '中度焦虑', class: 'level-moderate' }
    anxietyAnalysis.value = '您有中度焦虑症状，可能会影响日常生活。'
    anxietySuggestions.value = [
      '考虑寻求专业心理咨询师的帮助',
      '学习压力管理技巧',
      '保持良好的社交活动'
    ]
  } else {
    anxietyLevel.value = { label: '重度焦虑', class: 'level-severe' }
    anxietyAnalysis.value = '您有重度焦虑症状，建议尽快寻求专业帮助。'
    anxietySuggestions.value = [
      '立即寻求专业心理医生的帮助',
      '考虑药物治疗的可能性',
      '避免独自承受压力'
    ]
  }
  
  showAnxietyResults.value = true
}

// 保存焦虑测试结果
const saveAnxietyResult = () => {
  const result = {
    testName: '焦虑自评量表(SAS)',
    score: `原始分：${anxietyRawScore.value}，标准分：${anxietyStandardScore.value}`,
    level: anxietyLevel.value.label,
    timestamp: new Date().toLocaleString('zh-CN'),
    type: 'primary'
  }
  
  saveTestResult(result)
}

// ========== 抑郁测试 ==========
const showDepressionQuestions = ref(false)
const showDepressionResults = ref(false)
const depressionCurrentQuestion = ref(0)
const depressionAnswers = ref([])

// 抑郁测试问题
const depressionQuestions = [
  { question: '我觉得闷闷不乐，情绪低沉' },
  { question: '我觉得一天之中早晨最好' },
  { question: '我一阵阵哭出来或觉得想哭' },
  { question: '我晚上睡眠不好' },
  { question: '我吃得跟平常一样多' },
  { question: '我与异性密切接触时和以往一样感到愉快' },
  { question: '我发觉我的体重在下降' },
  { question: '我有便秘的苦恼' },
  { question: '我心跳比平时快' },
  { question: '我无缘无故地感到疲乏' },
  { question: '我的头脑跟平常一样清楚' },
  { question: '我觉得经常做的事情并没有困难' },
  { question: '我觉得不安而平静不下来' },
  { question: '我对将来抱有希望' },
  { question: '我比平常容易生气激动' },
  { question: '我觉得作出决定是容易的' },
  { question: '我觉得自己是个有用的人，有人需要我' },
  { question: '我的生活过得很有意思' },
  { question: '我认为如果我死了别人会生活得更好些' },
  { question: '平常感兴趣的事我仍然照样感兴趣' }
]

// 反向计分题目
const depressionReverseQuestions = [1, 4, 5, 6, 10, 11, 13, 14, 16, 17, 18, 19, 20]

// 上一题
const depressionPrevQuestion = () => {
  if (depressionCurrentQuestion.value > 0) {
    depressionCurrentQuestion.value--
  }
}

// 下一题
const depressionNextQuestion = () => {
  if (depressionCurrentQuestion.value< depressionQuestions.length - 1) {
    depressionCurrentQuestion.value++
  } else {
    calculateDepressionResults()
  }
}

// 计算抑郁测试结果
const depressionRawScore = ref(0)
const depressionStandardScore = ref(0)
const depressionLevel = ref({ label: '', class: '' })
const depressionAnalysis = ref('')
const depressionSuggestions = ref([])

const calculateDepressionResults = () =>{
  // 计算原始分
  let rawScore = 0
  depressionAnswers.value.forEach((answer, index) => {
    if (depressionReverseQuestions.includes(index)) {
      // 反向计分
      rawScore += 5 - answer
    } else {
      rawScore += answer
    }
  })
  
  depressionRawScore.value = rawScore
  depressionStandardScore.value = Math.round(rawScore * 1.25)
  
  // 评估抑郁程度
  if (depressionStandardScore.value< 53) {
    depressionLevel.value = { label: '无抑郁', class: 'level-normal' }
    depressionAnalysis.value = '您目前没有明显的抑郁症状，心理状态良好。'
    depressionSuggestions.value = [
      '继续保持良好的生活习惯',
      '定期进行自我心理检查',
      '保持积极乐观的心态'
    ]
  } else if (depressionStandardScore.value< 63) {
    depressionLevel.value = { label: '轻度抑郁', class: 'level-mild' }
    depressionAnalysis.value = '您有轻度抑郁症状，可能会感到情绪低落。'
    depressionSuggestions.value = [
      '多参加社交活动',
      '保持规律的作息时间',
      '适当进行体育锻炼'
    ]
  } else if (depressionStandardScore.value < 73) {
    depressionLevel.value = { label: '中度抑郁', class: 'level-moderate' }
    depressionAnalysis.value = '您有中度抑郁症状，可能会影响日常生活。'
    depressionSuggestions.value = [
      '考虑寻求专业心理咨询师的帮助',
      '学习情绪管理技巧',
      '保持良好的社交支持'
    ]
  } else {
    depressionLevel.value = { label: '重度抑郁', class: 'level-severe' }
    depressionAnalysis.value = '您有重度抑郁症状，建议尽快寻求专业帮助。'
    depressionSuggestions.value = [
      '立即寻求专业心理医生的帮助',
      '考虑药物治疗的可能性',
      '避免独自承受情绪困扰'
    ]
  }
  
  showDepressionResults.value = true
}

// 保存抑郁测试结果
const saveDepressionResult = () => {
  const result = {
    testName: '抑郁自评量表(SDS)',
    score: `原始分：${depressionRawScore.value}，标准分：${depressionStandardScore.value}`,
    level: depressionLevel.value.label,
    timestamp: new Date().toLocaleString('zh-CN'),
    type: 'success'
  }
  
  saveTestResult(result)
}

// ========== 压力测试 ==========
const showStressQuestions = ref(false)
const showStressResults = ref(false)
const stressCurrentQuestion = ref(0)
const stressAnswers = ref([])

// 压力测试问题
const stressQuestions = [
  { question: '我感到紧张不安' },
  { question: '我感到容易疲劳' },
  { question: '我难以集中注意力' },
  { question: '我感到头痛' },
  { question: '我感到胃部不适' },
  { question: '我睡眠质量下降' },
  { question: '我感到情绪低落' },
  { question: '我感到烦躁易怒' },
  { question: '我感到心跳加快' },
  { question: '我感到呼吸困难' }
]

// 上一题
const stressPrevQuestion = () => {
  if (stressCurrentQuestion.value > 0) {
    stressCurrentQuestion.value--
  }
}

// 下一题
const stressNextQuestion = () => {
  if (stressCurrentQuestion.value< stressQuestions.length - 1) {
    stressCurrentQuestion.value++
  } else {
    calculateStressResults()
  }
}

// 计算压力测试结果
const stressScore = ref(0)
const stressLevel = ref({ label: '', class: '' })
const stressAnalysis = ref('')
const stressSuggestions = ref([])

const calculateStressResults = () =>{
  // 计算总分
  stressScore.value = stressAnswers.value.reduce((sum, answer) => sum + answer, 0)
  
  // 评估压力水平
  if (stressScore.value< 10) {
    stressLevel.value = { label: '低压力', class: 'level-normal' }
    stressAnalysis.value = '您目前的压力水平较低，心理状态良好。'
    stressSuggestions.value = [
      '继续保持良好的生活方式',
      '定期进行自我心理检查',
      '保持积极乐观的心态'
    ]
  } else if (stressScore.value< 20) {
    stressLevel.value = { label: '中等压力', class: 'level-mild' }
    stressAnalysis.value = '您处于中等压力水平，需要适当调节。'
    stressSuggestions.value = [
      '学习时间管理技巧',
      '进行放松训练和冥想',
      '保持良好的作息时间'
    ]
  } else {
    stressLevel.value = { label: '高压力', class: 'level-severe' }
    stressAnalysis.value = '您处于高压力状态，需要积极应对。'
    stressSuggestions.value = [
      '寻求专业心理咨询师的帮助',
      '学习压力管理技巧',
      '适当减少工作量，保证休息时间'
    ]
  }
  
  showStressResults.value = true
}

// 保存压力测试结果
const saveStressResult = () => {
  const result = {
    testName: '压力测试问卷',
    score: `总分：${stressScore.value}`,
    level: stressLevel.value.label,
    timestamp: new Date().toLocaleString('zh-CN'),
    type: 'warning'
  }
  
  saveTestResult(result)
}

// ========== 测试历史 ==========
const testHistory = ref([])

// 加载测试历史
const loadTestHistory = () => {
  const history = localStorageUtil.get(STORAGE_KEYS.TEST_HISTORY)
  if (history && history.length > 0) {
    testHistory.value = history
  }
}

// 保存测试结果
const saveTestResult = (result) => {
  testHistory.value.unshift(result)
  
  // 只保留最近20条记录
  if (testHistory.value.length > 20) {
    testHistory.value = testHistory.value.slice(0, 20)
  }
  
  localStorageUtil.set(STORAGE_KEYS.TEST_HISTORY, testHistory.value)
  ElMessage.success('测试结果已保存')
}

// 重新测试
const restartTest = (testType) => {
  if (testType === 'anxiety') {
    showQuestions.value = false
    showAnxietyResults.value = false
  } else if (testType === 'depression') {
    showDepressionQuestions.value = false
    showDepressionResults.value = false
  } else if (testType === 'stress') {
    showStressQuestions.value = false
    showStressResults.value = false
  }
}

// 组件挂载时加载测试历史
onMounted(() => {
  loadTestHistory()
})
</script>

<style scoped lang="scss">
.mental-health-tests {
  .test-tabs {
    .el-tabs__content {
      padding: 20px 0;
    }
  }
  
  .test-card {
    margin-bottom: 20px;
  }
}

.test-content {
  .test-instructions {
    background: #f5f7fa;
    padding: 30px;
    border-radius: 8px;
    text-align: center;
    
    h4 {
      margin: 0 0 16px 0;
      font-size: 18px;
      font-weight: 600;
    }
    
    p {
      margin: 0 0 20px 0;
      line-height: 1.6;
      color: #666;
    }
    
    ul {
      margin: 0 0 30px 0;
      padding-left: 0;
      list-style: none;
      
      li {
        margin-bottom: 8px;
        color: #666;
      }
    }
  }
  
  .test-questions {
    .progress-info {
      margin-bottom: 30px;
      
      span {
        display: block;
        margin-bottom: 8px;
        font-size: 14px;
        color: #666;
      }
    }
    
    .question-item {
      margin-bottom: 30px;
      
      h4 {
        margin: 0 0 20px 0;
        font-size: 16px;
        font-weight: 500;
        line-height: 1.5;
      }
      
      .el-radio-group {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
    }
    
    .test-controls {
      display: flex;
      gap: 12px;
      justify-content: center;
    }
  }
  
  .test-results {
    .result-summary {
      background: #f5f7fa;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 20px;
      text-align: center;
      
      h4 {
        margin: 0 0 20px 0;
        font-size: 18px;
        font-weight: 600;
      }
      
      .result-score {
        margin-bottom: 12px;
        
        .score-label {
          font-size: 16px;
          color: #666;
          margin-right: 8px;
        }
        
        .score-value {
          font-size: 24px;
          font-weight: 700;
          color: #333;
        }
      }
      
      .result-level {
        padding: 8px 16px;
        border-radius: 20px;
        display: inline-block;
        
        &.level-normal {
          background: #f0f9eb;
          color: #67c23a;
        }
        
        &.level-mild {
          background: #fff7e6;
          color: #e6a23c;
        }
        
        &.level-moderate {
          background: #fff2e8;
          color: #f56c6c;
        }
        
        &.level-severe {
          background: #fef0f0;
          color: #f56c6c;
        }
        
        .level-label {
          font-size: 14px;
          margin-right: 8px;
        }
        
        .level-value {
          font-size: 16px;
          font-weight: 600;
        }
      }
    }
    
    .result-analysis {
      background: #ecf5ff;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 20px;
      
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
    
    .result-suggestions {
      background: #fafafa;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 20px;
      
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
    
    .result-actions {
      display: flex;
      gap: 12px;
      justify-content: center;
    }
  }
}

.test-history {
  .history-card {
    margin-bottom: 16px;
    
    .history-content {
      h4 {
        margin: 0 0 8px 0;
        font-size: 16px;
        font-weight: 600;
      }
      
      .history-results {
        display: flex;
        gap: 16px;
        margin-bottom: 8px;
        
        .history-score {
          font-size: 14px;
          color: #666;
        }
        
        .history-level {
          font-size: 14px;
          font-weight: 600;
          color: #409eff;
        }
      }
      
      .history-note {
        margin: 0;
        font-size: 14px;
        color: #909399;
      }
    }
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .test-content .test-questions .question-item .el-radio-group {
    flex-direction: column;
  }
  
  .test-content .test-controls {
    flex-direction: column;
  }
}
</style>