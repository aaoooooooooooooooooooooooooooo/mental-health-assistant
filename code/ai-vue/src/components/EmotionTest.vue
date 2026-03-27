<template>
  <div class="emotion-tracker">
    <h1>情绪追踪测试页面</h1>
    <p>这是一个测试页面，用于确认路由是否正常工作</p>
    <p>当前时间: {{ new Date().toLocaleString() }}</p>
    <div class="debug-info">
      <h3>调试信息</h3>
      <p>路由路径: {{ $route.path }}</p>
      <p>组件名称: EmotionTest</p>
    </div>
  </div>
</template>

<script setup>
// 简单组件，确认路由能正常渲染
</script>

<style scoped>
.emotion-tracker {
  padding: 40px;
  background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%);
  border-radius: 10px;
  min-height: 500px;
}

h1 {
  color: #333;
  margin-bottom: 20px;
}

p {
  color: #666;
  margin-bottom: 10px;
}

.debug-info {
  margin-top: 30px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 8px;
}

.debug-info h3 {
  color: #409eff;
  margin-bottom: 10px;
}
</style>
