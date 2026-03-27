<template>
  <div class="login-form">
    <h2>登录</h2>
    <p class="form-subtitle">欢迎回来，请登录您的账户</p>
    
    <el-form 
      ref="loginFormRef"
      :model="loginForm"
      :rules="loginRules"
      label-position="top"
      class="form"
    >
      <el-form-item label="用户名/邮箱" prop="username">
        <el-input
          v-model="loginForm.username"
          placeholder="请输入用户名或邮箱"
          size="large"
          prefix-icon="User"
        />
      </el-form-item>
      
      <el-form-item label="密码" prop="password">
        <el-input
          v-model="loginForm.password"
          type="password"
          placeholder="请输入密码"
          size="large"
          prefix-icon="Lock"
          show-password
        />
      </el-form-item>
      
      <!-- 用户类型选择 -->
      <el-form-item label="用户类型">
        <el-radio-group v-model="loginForm.userType" size="large">
          <el-radio-button label="user">用户</el-radio-button>
          <el-radio-button label="admin">管理员</el-radio-button>
        </el-radio-group>
      </el-form-item>
      
      <div class="form-options">
        <el-checkbox v-model="loginForm.remember">记住我</el-checkbox>
        <router-link to="/auth/forgot-password" class="forgot-password">忘记密码？</router-link>
      </div>
      
      <el-button
        type="primary"
        size="large"
        class="login-button"
        :loading="loading"
        @click="handleLogin"
      >
        {{ loading ? '登录中...' : '登录' }}
      </el-button>
    </el-form>
    
    <div class="form-footer">
      <span>还没有账户？</span>
      <router-link to="/auth/register" class="register-link">立即注册</router-link>
    </div>
    
    <!-- 第三方登录 -->
    <div class="social-login">
      <div class="divider">
        <span>其他登录方式</span>
      </div>
      
      <div class="social-buttons">
        <el-button
          type="primary"
          plain
          class="social-button"
          @click="handleWechatLogin"
        >
          <el-icon><Message /></el-icon>
          微信登录
        </el-button>
        
        <el-button
          type="info"
          plain
          class="social-button"
          @click="handleQQLogin"
        >
          <el-icon><ChatLineSquare /></el-icon>
          QQ登录
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { Message } from '@element-plus/icons-vue'

const router = useRouter()
const authStore = useAuthStore()

// 表单引用
const loginFormRef = ref(null)

// 加载状态
const loading = ref(false)

// 自动登录（开发环境）
onMounted(() => {
  // 检查是否启用自动登录
  const autoLogin = import.meta.env.VITE_AUTO_LOGIN === 'true'
  const autoUser = import.meta.env.VITE_AUTO_LOGIN_USER
  const autoPassword = import.meta.env.VITE_AUTO_LOGIN_PASSWORD
  
  if (autoLogin && autoUser && autoPassword) {
    // 自动填充表单
    loginForm.value.username = autoUser
    loginForm.value.password = autoPassword
    
    // 延迟自动登录，让用户看到自动填充
    setTimeout(() => {
      handleLogin()
    }, 500)
  }
})

// 登录表单
const loginForm = ref({
  username: '',
  password: '',
  remember: false,
  userType: 'user' // user: 用户, admin: 管理员
})

// 表单验证规则
const loginRules = {
  username: [
    { required: true, message: '请输入用户名或邮箱', trigger: 'blur' },
    { min: 3, max: 50, message: '长度在 3 到 50 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6个字符', trigger: 'blur' }
  ]
}

// 处理登录
const handleLogin = async () => {
  // 表单验证
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate((valid) => {
    if (valid) {
      loading.value = true
      
      // 模拟登录请求（纯前端模拟）
      setTimeout(() => {
        // 模拟登录成功
        const mockUser = {
          id: 1,
          username: loginForm.value.username,
          email: loginForm.value.username.includes('@') ? loginForm.value.username : `${loginForm.value.username}@example.com`,
          avatar: '',
          userType: loginForm.value.userType, // user: 用户, admin: 管理员
          createdAt: new Date().toISOString()
        }
        
        authStore.login(mockUser)
        
        // 根据用户类型跳转到对应页面
        if (loginForm.value.userType === 'admin') {
          router.push('/admin')
        } else {
          router.push('/user')
        }
        
        loading.value = false
      }, 1000)
    }
  })
}

// 微信登录（模拟）
const handleWechatLogin = () => {
  // 模拟第三方登录
  const mockUser = {
    id: 2,
    username: '微信用户',
    email: 'wechat@example.com',
    avatar: '',
    userType: 'user', // 第三方登录默认为普通用户
    createdAt: new Date().toISOString()
  }
  
  authStore.login(mockUser)
  router.push('/user')
}

// QQ登录（模拟）
const handleQQLogin = () => {
  // 模拟第三方登录
  const mockUser = {
    id: 3,
    username: 'QQ用户',
    email: 'qq@example.com',
    avatar: '',
    userType: 'user', // 第三方登录默认为普通用户
    createdAt: new Date().toISOString()
  }
  
  authStore.login(mockUser)
  router.push('/user')
}
</script>

<style scoped lang="scss">
.login-form {
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
  padding: 40px 20px;
}

.login-form h2 {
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

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.forgot-password {
  color: #409eff;
  text-decoration: none;
  font-size: 14px;
  
  &:hover {
    text-decoration: underline;
  }
}

.login-button {
  width: 100%;
  height: 44px;
  font-size: 16px;
}

.form-footer {
  text-align: center;
  margin-bottom: 30px;
  font-size: 14px;
  color: #666;
}

.register-link {
  color: #409eff;
  text-decoration: none;
  
  &:hover {
    text-decoration: underline;
  }
}

.social-login {
  margin-top: 30px;
}

.divider {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  
  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: #e9ecef;
  }
  
  span {
    padding: 0 16px;
    color: #999;
    font-size: 14px;
  }
}

.social-buttons {
  display: flex;
  gap: 12px;
}

.social-button {
  flex: 1;
  height: 40px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-form {
    padding: 30px 15px;
    max-width: 100%;
  }
  
  .login-form h2 {
    font-size: 20px;
  }
  
  .form-subtitle {
    margin-bottom: 20px;
  }
  
  .form-options {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .forgot-password {
    align-self: flex-end;
  }
  
  .social-buttons {
    flex-direction: column;
    gap: 10px;
  }
  
  .social-button {
    width: 100%;
    height: 36px;
  }
}

@media (max-width: 480px) {
  .login-form {
    padding: 20px 15px;
  }
  
  .login-form h2 {
    font-size: 18px;
  }
  
  .form-subtitle {
    font-size: 13px;
    margin-bottom: 16px;
  }
  
  .login-button {
    height: 40px;
    font-size: 14px;
  }
  
  .form-footer {
    font-size: 13px;
    margin-bottom: 20px;
  }
  
  .divider span {
    padding: 0 12px;
    font-size: 13px;
  }
  
  .social-button {
    height: 34px;
    font-size: 13px;
  }
}
</style>