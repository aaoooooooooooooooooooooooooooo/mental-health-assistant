<template>
  <div class="chat-container">
    <!-- 聊天头部 -->
    <div class="chat-header">
      <div class="chat-title">
        <el-icon><ChatRound /></el-icon>
        <h2>AI对话助手</h2>
      </div>
      <div class="chat-actions">
        <el-button link @click="clearChat">
          <el-icon><Delete /></el-icon>
          清空
        </el-button>
        <el-button link @click="saveChat">
          <el-icon><Download /></el-icon>
          保存
        </el-button>
      </div>
    </div>
    
    <!-- 聊天内容区域 -->
    <div class="chat-messages" ref="messagesContainer">
      <div 
        v-for="message in messages" 
        :key="message.id"
        class="message"
        :class="{ 'user-message': message.role === 'user', 'ai-message': message.role === 'assistant' }"
      >
        <div class="message-avatar">
          <el-avatar v-if="message.role === 'user'" :size="40">
            {{ userName.charAt(0) }}
          </el-avatar>
          <el-avatar v-else :size="40" :src="aiAvatar">
            AI
          </el-avatar>
        </div>
        
        <div class="message-content">
          <div class="message-header">
            <span class="message-name">{{ message.role === 'user' ? userName : 'AI助手' }}</span>
            <span class="message-time">{{ message.timestamp }}</span>
          </div>
          
          <div class="message-text">{{ message.content }}</div>
          
          <div class="message-actions" v-if="message.role === 'user'">
            <el-button link size="small" @click="retryMessage(message)">
              <el-icon><Refresh /></el-icon>
              重试
            </el-button>
          </div>
        </div>
      </div>
      
      <!-- 加载状态 - 流式输出时不显示打字指示器 -->
      <div v-if="loading && !hasStreamingMessage" class="message ai-message">
        <div class="message-avatar">
          <el-avatar :size="40" :src="aiAvatar">
            AI
          </el-avatar>
        </div>
        <div class="message-content">
          <div class="typing-indicator">
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 快捷问题 -->
    <div class="quick-questions">
      <div 
        v-for="question in quickQuestions" 
        :key="question"
        class="quick-question"
        @click="sendQuickQuestion(question)"
      >
        {{ question }}
      </div>
    </div>
    
    <!-- 输入区域 -->
    <div class="chat-input-area">
      <el-input
        v-model="inputMessage"
        type="textarea"
        :rows="3"
        placeholder="输入您的问题，按Ctrl+Enter发送..."
        @keyup.ctrl.enter="sendMessage"
        resize="none"
      />
      <div class="input-actions">
        <el-button type="primary" @click="sendMessage" :disabled="!inputMessage.trim() || loading">
          <el-icon><Position /></el-icon>
          发送
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'
import { localStorageUtil, STORAGE_KEYS } from '@/utils/storage'
import { 
  ChatRound, Delete, Download, Refresh, Position 
} from '@element-plus/icons-vue'
import axios from 'axios'

const authStore = useAuthStore()

// API配置
const API_BASE_URL = 'http://localhost:3000/api'

// 创建axios实例
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
apiClient.interceptors.request.use(config => {
  const token = localStorageUtil.get(STORAGE_KEYS.TOKEN)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 用户信息
const userName = computed(() => authStore.user?.username || '用户')
const aiAvatar = ref('@/assets/profile picture_AI.png')

// 当前会话ID
const currentSessionId = ref(null)

// 消息容器引用
const messagesContainer = ref(null)

// 消息列表
const messages = ref([])

// 输入消息
const inputMessage = ref('')

// 加载状态
const loading = ref(false)

// 是否有流式消息正在显示
const hasStreamingMessage = ref(false)

// 创建新会话
const createNewSession = async () => { 
  try { 
    const userId = authStore.user?.id || 1  // 使用用户实际ID，默认1
    const { data } = await axios.post("http://localhost:3000/api/messages/session", { 
      userId: userId  // 使用用户实际ID
    }); 
    currentSessionId.value = data.sessionId; 
    console.log("✅ 会话创建成功：", currentSessionId.value); 
  } catch (err) { 
    console.error("❌ 创建会话失败：", err); 
  } 
 }

// 获取会话消息
const loadChatHistory = async () => { 
   // 关键：如果 sessionId 还没生成，直接跳过！ 
   if (!currentSessionId.value || currentSessionId.value === "null") { 
     console.log("等待会话创建..."); 
     return; 
   } 
 
   try { 
     const { data } = await axios.get(`http://localhost:3000/api/messages/${currentSessionId.value}`); 
     messages.value = data.map(msg => ({
      id: msg.id,
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content,
      timestamp: new Date(msg.created_at).toLocaleTimeString()
    })); 
     console.log("✅ 聊天记录加载成功"); 
   } catch (err) { 
     console.error("❌ 加载聊天记录失败", err); 
   } 
 };

// 快捷问题
const quickQuestions = [
  '我最近感觉压力很大',
  '如何缓解焦虑情绪？',
  '推荐一些放松的方法',
  '如何改善睡眠质量？',
  '如何保持积极心态？'
]

// 格式化AI回复内容
const formatAIResponse = (content) => {
  // 去掉所有*号
  let formatted = content.replace(/\*/g, '')
  
  // 添加分段：根据句号、问号、感叹号分割
  formatted = formatted.replace(/([。？！])/g, '$1\n')
  
  // 去除多余的空行
  formatted = formatted.replace(/\n+/g, '\n').trim()
  
  return formatted
}

// 发送消息
const sendMessage = async () => {
  if (!inputMessage.value.trim() || loading.value) return
  
  const message = inputMessage.value.trim()
  inputMessage.value = ''
  
  // 如果没有会话ID，创建新会话
  if (!currentSessionId.value) {
    await createNewSession()
  }
  
  // 添加用户消息
  const userMessage = {
    id: Date.now(),
    role: 'user',
    content: message,
    timestamp: new Date().toLocaleTimeString()
  }
  messages.value.push(userMessage)
  
  // 滚动到底部
  scrollToBottom()
  
  // AI回复
  loading.value = true
  
  try {
    // 调用后端API发送消息并获取AI回复
    const response = await axios.post('http://localhost:3000/api/messages', {
      sessionId: currentSessionId.value,
      content: message
    })
    
    // 获取AI回复（新API返回的是reply字段）
    let aiResponse = response.data.reply
    
    // 格式化AI回复内容
    aiResponse = formatAIResponse(aiResponse)
    
    // 添加AI回复到界面（初始为空）
    const aiMessageId = Date.now() + 1
    const aiMessage = {
      id: aiMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toLocaleTimeString()
    }
    messages.value.push(aiMessage)
    
    // 设置流式消息状态
    hasStreamingMessage.value = true
    
    // 滚动到底部
    scrollToBottom()
    
    // 实现流式输出效果
    let currentIndex = 0
    const contentLength = aiResponse.length
    
    const typeInterval = setInterval(() => {
      if (currentIndex< contentLength) {
        // 找到对应的AI消息并更新内容
        const messageIndex = messages.value.findIndex(msg =>msg.id === aiMessageId)
        if (messageIndex !== -1) {
          messages.value[messageIndex].content = aiResponse.substring(0, currentIndex + 1)
          scrollToBottom()
        }
        currentIndex++
      } else {
        clearInterval(typeInterval)
        loading.value = false
        hasStreamingMessage.value = false
      }
    }, 30) // 每30毫秒显示一个字符
    
  } catch (error) {
    console.error('发送消息失败:', error)
    ElMessage.error('发送消息失败，请稍后重试')
    
    // 添加错误提示
    const errorMessage = {
      id: Date.now() + 1,
      role: 'assistant',
      content: '抱歉，消息发送失败，请稍后重试',
      timestamp: new Date().toLocaleTimeString()
    }
    messages.value.push(errorMessage)
    loading.value = false
    hasStreamingMessage.value = false
  }
}

// 发送快捷问题
const sendQuickQuestion = (question) => {
  inputMessage.value = question
  sendMessage()
}

// 重试消息
const retryMessage = (message) => {
  inputMessage.value = message.content
  sendMessage()
}

// 清空聊天（创建新会话）
const clearChat = async () => {
  try {
    await createNewSession()
    messages.value = [
      {
        id: 1,
        role: 'assistant',
        content: '你好！我是您的心理健康AI助手。有什么我可以帮助您的吗？',
        timestamp: new Date().toLocaleTimeString()
      }
    ]
    ElMessage.success('已开始新的对话')
  } catch (error) {
    console.error('清空聊天失败:', error)
    ElMessage.error('创建新会话失败')
  }
}

// 保存聊天（提示用户）
const saveChat = () => {
  ElMessage.success('聊天记录已自动保存到服务器')
}

// 滚动到底部
const scrollToBottom = () => {
  setTimeout(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  }, 100)
}

// 监听消息变化，自动滚动
watch(messages, () => {
  scrollToBottom()
}, { deep: true })

// 组件挂载时加载聊天记录并滚动到底部
onMounted(async () => {
  await loadChatHistory()
  scrollToBottom()
})
</script>

<style scoped lang="scss">
.chat-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  max-width: 800px;
  margin: 0 auto;
  background: linear-gradient(135deg, #f8f9fa 0%, #e8f4f8 50%, #f0f9eb 100%);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
  position: relative;
  overflow: hidden;
  
  /* 水彩晕染背景 */
  &::before {
    content: '';
    position: absolute;
    top: -20%;
    left: -20%;
    width: 140%;
    height: 140%;
    background: radial-gradient(circle at 20% 30%, rgba(148, 187, 233, 0.1) 0%, transparent 50%),
                radial-gradient(circle at 80% 70%, rgba(189, 236, 209, 0.1) 0%, transparent 50%),
                radial-gradient(circle at 40% 80%, rgba(255, 228, 196, 0.1) 0%, transparent 50%);
    pointer-events: none;
    z-index: 0;
  }
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(200, 215, 230, 0.3);
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  
  .chat-title {
    display: flex;
    align-items: center;
    gap: 12px;
    
    h2 {
      margin: 0;
      font-size: 22px;
      font-weight: 500;
      color: #4a5568;
      font-family: 'Helvetica Neue', 'PingFang SC', sans-serif;
    }
  }
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  position: relative;
  z-index: 1;
}

.message {
  display: flex;
  gap: 16px;
  
  &.user-message {
    flex-direction: row-reverse;
    
    .message-content {
      align-items: flex-end;
      
      .message-header {
        justify-content: flex-end;
      }
      
      .message-text {
        background: linear-gradient(135deg, #63b3ed 0%, #4299e1 100%);
        color: white;
        border-radius: 16px 16px 4px 16px;
        box-shadow: 0 2px 8px rgba(66, 153, 225, 0.3);
      }
    }
  }
  
  &.ai-message {
    .message-text {
      background: rgba(255, 255, 255, 0.9);
      color: #2d3748;
      border-radius: 16px 16px 16px 4px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      border: 1px solid rgba(200, 215, 230, 0.3);
    }
  }
  
  .message-avatar {
    flex-shrink: 0;
    display: flex;
    align-items: flex-end;
  }
  
  .message-content {
    flex: 1;
    max-width: 70%;
    display: flex;
    flex-direction: column;
    
    .message-header {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      gap: 8px;
      margin-bottom: 6px;
      
      .message-name {
        font-size: 14px;
        font-weight: 500;
        color: #718096;
        font-family: 'Helvetica Neue', 'PingFang SC', sans-serif;
      }
      
      .message-time {
        font-size: 12px;
        color: #a0aec0;
      }
    }
    
    .message-text {
      padding: 16px 20px;
      border-radius: 16px;
      line-height: 1.6;
      word-break: break-word;
      white-space: pre-line;
      font-family: 'Helvetica Neue', 'PingFang SC', sans-serif;
      font-size: 15px;
      transition: all 0.3s ease;
      
      &:hover {
        transform: translateY(-1px);
      }
    }
    
    .message-actions {
      margin-top: 8px;
      text-align: right;
    }
  }
}

.typing-indicator {
  display: flex;
  gap: 4px;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 12px;
  
  .typing-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #999;
    animation: typing 1.4s infinite ease-in-out both;
    
    &:nth-child(1) {
      animation-delay: -0.32s;
    }
    
    &:nth-child(2) {
      animation-delay: -0.16s;
    }
  }
}

@keyframes typing {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

.quick-questions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 16px 0;
  border-top: 1px solid #e9ecef;
  border-bottom: 1px solid #e9ecef;
  
  .quick-question {
    padding: 8px 16px;
    background: #f5f7fa;
    border-radius: 20px;
    font-size: 14px;
    color: #666;
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:hover {
      background: #ecf5ff;
      color: #409eff;
    }
  }
}

.chat-input-area {
  padding: 20px 0;
  
  .input-actions {
    display: flex;
    justify-content: flex-end;
    margin-top: 12px;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .chat-container {
    height: calc(100vh - 120px);
  }
  
  .message {
    .message-content {
      max-width: 85%;
    }
  }
  
  .quick-questions {
    gap: 8px;
    
    .quick-question {
      padding: 6px 12px;
      font-size: 13px;
    }
  }
}
</style>