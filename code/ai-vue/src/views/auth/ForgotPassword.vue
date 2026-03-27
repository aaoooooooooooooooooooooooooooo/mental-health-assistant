<template>
  <div class="forgot-password-form">
    <h2>找回密码</h2>
    <p class="form-subtitle">请输入您的邮箱地址，我们将发送重置链接</p>
    
    <el-form 
      ref="forgotFormRef"
      :model="forgotForm"
      :rules="forgotRules"
      label-position="top"
      class="form"
    >
      <el-form-item label="邮箱" prop="email">
        <el-input
          v-model="forgotForm.email"
          type="email"
          placeholder="请输入注册时的邮箱地址"
          size="large"
          prefix-icon="Message"
        />
      </el-form-item>
      
      <el-form-item label="验证码" prop="code">
        <div class="code-input-wrapper">
          <el-input
            v-model="forgotForm.code"
            placeholder="请输入验证码"
            size="large"
            prefix-icon="DocumentCopy"
          />
          <el-button
            type="primary"
            :disabled="countdown > 0"
            @click="sendVerificationCode"
            class="code-button"
          >
            {{ countdown > 0 ? `${countdown}s后重发` : '获取验证码' }}
          </el-button>
        </div>
      </el-form-item>
      
      <el-button
        type="primary"
        size="large"
        class="submit-button"
        :loading="loading"
        @click="handleSubmit"
      >
        {{ loading ? '提交中...' : '提交' }}
      </el-button>
    </el-form>
    
    <div class="form-footer">
      <router-link to="/auth/login" class="back-link">返回登录</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()

// 表单引用
const forgotFormRef = ref(null)

// 加载状态
const loading = ref(false)

// 倒计时
const countdown = ref(0)

// 表单数据
const forgotForm = ref({
  email: '',
  code: ''
})

// 表单验证规则
const forgotRules = {
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { length: 6, message: '验证码长度为6位', trigger: 'blur' }
  ]
}

// 发送验证码
const sendVerificationCode = async () => {
  // 验证邮箱
  if (!forgotForm.value.email) {
    ElMessage.warning('请先输入邮箱地址')
    return
  }
  
  // 模拟发送验证码
  ElMessage.success('验证码已发送到您的邮箱，请查收')
  
  // 开始倒计时
  countdown.value = 60
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value<= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

// 处理提交
const handleSubmit = async () =>{
  // 表单验证
  if (!forgotFormRef.value) return
  
  await forgotFormRef.value.validate((valid) => {
    if (valid) {
      loading.value = true
      
      // 模拟提交请求
      setTimeout(() => {
        ElMessage.success('密码重置链接已发送到您的邮箱，请查收')
        
        // 跳转到登录页面
        router.push('/auth/login')
        
        loading.value = false
      }, 1500)
    }
  })
}
</script>

<style scoped lang="scss">
.forgot-password-form {
  width: 100%;
}

.forgot-password-form h2 {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
  text-align: center;
}

.form-subtitle {
  font-size: 14px;
  color: #666;
  margin: 0 0 30px 0;
  text-align: center;
}

.form {
  margin-bottom: 20px;
}

.code-input-wrapper {
  display: flex;
  gap: 12px;
}

.code-button {
  flex: 0 0 120px;
}

.submit-button {
  width: 100%;
  height: 44px;
  font-size: 16px;
}

.form-footer {
  text-align: center;
  margin-top: 20px;
}

.back-link {
  color: #409eff;
  text-decoration: none;
  font-size: 14px;
  
  &:hover {
    text-decoration: underline;
  }
}

/* 响应式设计 */
@media (max-width: 480px) {
  .code-input-wrapper {
    flex-direction: column;
  }
  
  .code-button {
    width: 100%;
    flex: none;
  }
}
</style>