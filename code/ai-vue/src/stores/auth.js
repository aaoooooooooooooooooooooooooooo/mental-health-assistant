import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { localStorageUtil, STORAGE_KEYS } from '@/utils/storage'
import { useRouter } from 'vue-router'

// 认证状态管理
export const useAuthStore = defineStore('auth', () => {
  // 状态
  const token = ref(localStorageUtil.get(STORAGE_KEYS.TOKEN) || '')
  const user = ref(localStorageUtil.get(STORAGE_KEYS.USER) || null)
  const isLoggedIn = computed(() => !!token.value && !!user.value)
  const isAdmin = computed(() => user.value?.userType === 'admin')

  // 登录
  const login = (userData) => {
    // 模拟登录成功，生成token
    const mockToken = 'mock_token_' + Date.now()
    
    // 保存数据到localStorage
    localStorageUtil.set(STORAGE_KEYS.TOKEN, mockToken)
    localStorageUtil.set(STORAGE_KEYS.USER, userData)
    
    // 更新状态
    token.value = mockToken
    user.value = userData
  }

  // 注册
  const register = (userData) => {
    // 模拟注册成功
    const newUser = {
      ...userData,
      id: Date.now(),
      createdAt: new Date().toISOString()
    }
    
    // 保存到localStorage
    localStorageUtil.set(STORAGE_KEYS.USER, newUser)
    localStorageUtil.set(STORAGE_KEYS.TOKEN, 'mock_token_' + Date.now())
    
    // 更新状态
    user.value = newUser
    token.value = 'mock_token_' + Date.now()
  }

  // 登出
const logout = () => {
  localStorageUtil.remove(STORAGE_KEYS.TOKEN)
  localStorageUtil.remove(STORAGE_KEYS.USER)
  token.value = ''
  user.value = null
  
  // 跳转到登录页面
  window.location.href = '/login'
}

  // 更新用户信息
  const updateProfile = (updates) => {
    if (user.value) {
      user.value = { ...user.value, ...updates }
      localStorageUtil.set(STORAGE_KEYS.USER, user.value)
    }
  }

  return {
    user,
    token,
    isLoggedIn,
    isAdmin,
    login,
    register,
    logout,
    updateProfile
  }
})