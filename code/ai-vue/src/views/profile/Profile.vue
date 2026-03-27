<template>
  <div class="profile">
    <el-card class="profile-card">
      <!-- 个人信息卡片 -->
      <div class="profile-header">
        <el-avatar :size="100" :src="userAvatar" class="profile-avatar">
          {{ userName.charAt(0) }}
        </el-avatar>
        <div class="profile-info">
          <h2>{{ userName }}</h2>
          <p>{{ userEmail }}</p>
          <el-tag size="small" type="success">已认证</el-tag>
        </div>
      </div>
    </el-card>
    
    <!-- 个人资料编辑 -->
    <el-card class="profile-section">
      <template #header>
        <h3>个人资料</h3>
      </template>
      
      <el-form 
        ref="profileFormRef"
        :model="profileForm"
        :rules="profileRules"
        label-position="top"
        class="profile-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="用户名" prop="username">
              <el-input v-model="profileForm.username" placeholder="请输入用户名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="昵称" prop="nickname">
              <el-input v-model="profileForm.nickname" placeholder="请输入昵称（选填）" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="profileForm.email" type="email" placeholder="请输入邮箱地址" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="profileForm.phone" placeholder="请输入手机号（选填）" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="个性签名" prop="bio">
          <el-input
            v-model="profileForm.bio"
            type="textarea"
            :rows="3"
            placeholder="请输入个性签名（选填）"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="saveProfile" :loading="saving">
            {{ saving ? '保存中...' : '保存修改' }}
          </el-button>
          <el-button @click="resetForm">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <!-- 心情偏好设置 -->
    <el-card class="profile-section">
      <template #header>
        <h3>心情偏好</h3>
      </template>
      
      <div class="preferences-section">
        <h4>兴趣爱好</h4>
        <div class="preference-tags">
          <el-tag
            v-for="tag in interestTags"
            :key="tag"
            :closable="true"
            @close="removeInterestTag(tag)"
            class="preference-tag"
          >
            {{ tag }}
          </el-tag>
          <el-input
            v-model="newInterestTag"
            placeholder="添加兴趣爱好"
            class="tag-input"
            @keyup.enter="addInterestTag"
          />
        </div>
        
        <h4>情绪关注</h4>
        <div class="emotion-preferences">
          <el-checkbox-group v-model="emotionPreferences">
            <el-checkbox label="焦虑" />
            <el-checkbox label="压力" />
            <el-checkbox label="抑郁" />
            <el-checkbox label="愤怒" />
            <el-checkbox label="孤独" />
            <el-checkbox label="自卑" />
          </el-checkbox-group>
        </div>
        
        <el-button type="primary" @click="savePreferences" :loading="saving">
          {{ saving ? '保存中...' : '保存偏好' }}
        </el-button>
      </div>
    </el-card>
    
    <!-- 隐私设置 -->
    <el-card class="profile-section">
      <template #header>
        <h3>隐私设置</h3>
      </template>
      
      <div class="privacy-section">
        <div class="privacy-item">
          <div class="privacy-label">
            <span>允许AI分析我的对话内容</span>
            <el-tooltip content="帮助AI更好地理解您的需求" placement="top">
              <el-icon><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
          <el-switch v-model="privacySettings.allowAiAnalysis" />
        </div>
        
        <div class="privacy-item">
          <div class="privacy-label">
            <span>分享匿名数据用于研究</span>
            <el-tooltip content="帮助我们改进服务" placement="top">
              <el-icon><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
          <el-switch v-model="privacySettings.shareAnonymousData" />
        </div>
        
        <div class="privacy-item">
          <div class="privacy-label">
            <span>接收心理健康资讯推送</span>
            <el-tooltip content="获取最新的心理健康资讯" placement="top">
              <el-icon><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
          <el-switch v-model="privacySettings.receiveNotifications" />
        </div>
        
        <el-button type="primary" @click="savePrivacySettings" :loading="saving">
          {{ saving ? '保存中...' : '保存设置' }}
        </el-button>
      </div>
    </el-card>
    
    <!-- 账户安全 -->
    <el-card class="profile-section">
      <template #header>
        <h3>账户安全</h3>
      </template>
      
      <div class="security-section">
        <div class="security-item">
          <div class="security-info">
            <h4>修改密码</h4>
            <p>定期修改密码可以提高账户安全性</p>
          </div>
          <el-button type="primary" plain @click="changePassword">修改</el-button>
        </div>
        
        <div class="security-item">
          <div class="security-info">
            <h4>绑定手机</h4>
            <p>{{ profileForm.phone || '未绑定' }}</p>
          </div>
          <el-button type="primary" plain @click="bindPhone">绑定</el-button>
        </div>
        
        <div class="security-item">
          <div class="security-info">
            <h4>第三方登录</h4>
            <p>微信、QQ</p>
          </div>
          <el-button type="primary" plain @click="manageSocialLogin">管理</el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'
import { QuestionFilled } from '@element-plus/icons-vue'

const authStore = useAuthStore()

// 表单引用
const profileFormRef = ref(null)

// 加载状态
const saving = ref(false)

// 用户信息
const userName = computed(() => authStore.user?.username || '用户')
const userEmail = computed(() => authStore.user?.email || '')
const userAvatar = computed(() => authStore.user?.avatar || '')

// 个人资料表单
const profileForm = ref({
  username: '',
  nickname: '',
  email: '',
  phone: '',
  bio: ''
})

// 表单验证规则
const profileRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur' }
  ]
}

// 兴趣爱好标签
const interestTags = ref(['阅读', '音乐', '运动'])
const newInterestTag = ref('')

// 情绪偏好
const emotionPreferences = ref(['焦虑', '压力'])

// 隐私设置
const privacySettings = ref({
  allowAiAnalysis: true,
  shareAnonymousData: false,
  receiveNotifications: true
})

// 添加兴趣标签
const addInterestTag = () => {
  if (newInterestTag.value && !interestTags.value.includes(newInterestTag.value)) {
    interestTags.value.push(newInterestTag.value)
    newInterestTag.value = ''
  }
}

// 移除兴趣标签
const removeInterestTag = (tag) => {
  const index = interestTags.value.indexOf(tag)
  if (index > -1) {
    interestTags.value.splice(index, 1)
  }
}

// 保存个人资料
const saveProfile = async () => {
  if (!profileFormRef.value) return
  
  await profileFormRef.value.validate((valid) => {
    if (valid) {
      saving.value = true
      
      // 更新用户信息
      authStore.updateProfile(profileForm.value)
      
      setTimeout(() => {
        ElMessage.success('个人资料更新成功')
        saving.value = false
      }, 1000)
    }
  })
}

// 重置表单
const resetForm = () => {
  if (profileFormRef.value) {
    profileFormRef.value.resetFields()
    initForm()
  }
}

// 保存偏好设置
const savePreferences = () => {
  saving.value = true
  
  setTimeout(() => {
    ElMessage.success('偏好设置保存成功')
    saving.value = false
  }, 1000)
}

// 保存隐私设置
const savePrivacySettings = () => {
  saving.value = true
  
  setTimeout(() => {
    ElMessage.success('隐私设置保存成功')
    saving.value = false
  }, 1000)
}

// 修改密码
const changePassword = () => {
  ElMessage.info('修改密码功能开发中')
}

// 绑定手机
const bindPhone = () => {
  ElMessage.info('绑定手机功能开发中')
}

// 管理第三方登录
const manageSocialLogin = () => {
  ElMessage.info('第三方登录管理功能开发中')
}

// 初始化表单数据
const initForm = () => {
  profileForm.value = {
    username: authStore.user?.username || '',
    nickname: authStore.user?.nickname || '',
    email: authStore.user?.email || '',
    phone: authStore.user?.phone || '',
    bio: authStore.user?.bio || ''
  }
}

// 组件挂载时初始化
onMounted(() => {
  initForm()
})
</script>

<style scoped lang="scss">
.profile {
  display: grid;
  gap: 20px;
}

.profile-card {
  text-align: center;
}

.profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  
  .profile-avatar {
    margin-bottom: 16px;
  }
  
  .profile-info {
    h2 {
      margin: 0 0 8px 0;
      font-size: 24px;
      font-weight: 600;
    }
    
    p {
      margin: 0 0 12px 0;
      color: #666;
    }
  }
}

.profile-section {
  .profile-form {
    max-width: 800px;
  }
}

.preferences-section {
  h4 {
    margin: 20px 0 12px 0;
    font-size: 16px;
    font-weight: 600;
  }
  
  .preference-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 20px;
    align-items: center;
    
    .preference-tag {
      margin-bottom: 8px;
    }
    
    .tag-input {
      width: 120px;
    }
  }
  
  .emotion-preferences {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    margin-bottom: 20px;
  }
}

.privacy-section {
  .privacy-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 0;
    border-bottom: 1px solid #f0f0f0;
    
    &:last-child {
      border-bottom: none;
    }
    
    .privacy-label {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  }
}

.security-section {
  .security-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 0;
    border-bottom: 1px solid #f0f0f0;
    
    &:last-child {
      border-bottom: none;
    }
    
    .security-info {
      h4 {
        margin: 0 0 4px 0;
        font-size: 16px;
        font-weight: 500;
      }
      
      p {
        margin: 0;
        color: #666;
        font-size: 14px;
      }
    }
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .profile-header {
    gap: 16px;
  }
  
  .preferences-section .preference-tags {
    flex-direction: column;
    align-items: stretch;
    
    .tag-input {
      width: 100%;
    }
  }
  
  .emotion-preferences {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>