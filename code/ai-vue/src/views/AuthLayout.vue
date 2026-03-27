<template>
  <div class="auth-layout">
    <div class="auth-container">
      <div class="auth-header">
        <h1 class="app-title">心理健康AI助手</h1>
        <p class="app-subtitle">关注您的心理健康，提供专业的心理支持</p>
      </div>
      
      <div class="auth-content">
        <slot></slot>
      </div>
      
      <div class="auth-footer">
        <p>&copy; {{ new Date().getFullYear() }} 心理健康AI助手. 保留所有权利.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
// 认证页面布局组件
</script>

<style scoped lang="scss">
.auth-layout {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.auth-container {
  width: 100%;
  max-width: 480px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.auth-header {
  padding: 40px 30px 20px;
  text-align: center;
}

.app-title {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin: 0 0 10px 0;
}

.app-subtitle {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.auth-content {
  padding: 0 30px 40px;
}

.auth-footer {
  padding: 20px 30px;
  text-align: center;
  border-top: 1px solid #eee;
  background: #fafafa;
}

.auth-footer p {
  margin: 0;
  font-size: 12px;
  color: #999;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .auth-container {
    margin: 0;
    border-radius: 0;
    box-shadow: none;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }
  
  .auth-header {
    padding: 30px 20px 15px;
  }
  
  .app-title {
    font-size: 24px;
  }
  
  .auth-content {
    padding: 0 20px 30px;
    flex: 1;
  }
  
  .auth-footer {
    padding: 15px 20px;
  }
}
</style>