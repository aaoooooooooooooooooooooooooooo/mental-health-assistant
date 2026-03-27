<template>
  <div class="article-publish">
    <div class="page-header">
      <h1>发布文章</h1>
      <p class="page-subtitle">创建新的心理健康文章内容</p>
    </div>

    <el-card class="publish-card">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        label-width="100px"
      >
        <!-- 文章标题 -->
        <el-form-item label="文章标题" prop="title">
          <el-input
            v-model="form.title"
            placeholder="请输入文章标题"
            size="large"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <!-- 文章分类 -->
        <el-form-item label="文章分类" prop="category">
          <el-select
            v-model="form.category"
            placeholder="请选择文章分类"
            size="large"
            style="width: 100%"
          >
            <el-option
              v-for="category in categories"
              :key="category.value"
              :label="category.label"
              :value="category.value"
            />
          </el-select>
        </el-form-item>

        <!-- 封面图片 -->
        <el-form-item label="封面图片">
          <el-upload
            class="cover-upload"
            :action="uploadUrl"
            :headers="uploadHeaders"
            :on-success="handleCoverUploadSuccess"
            :on-error="handleCoverUploadError"
            :before-upload="beforeCoverUpload"
            :auto-upload="false"
            :on-change="handleCoverChange"
          >
            <template #trigger>
              <el-button type="primary" size="large">选择封面</el-button>
            </template>
            <template #tip>
              <div class="upload-tip">
                支持 JPG、PNG 格式，建议尺寸 1200×600px，大小不超过 2MB
              </div>
            </template>
            <div v-if="form.cover" class="cover-preview">
              <img :src="form.cover" alt="封面预览" />
              <el-button
                type="danger"
                size="small"
                @click="removeCover"
              >
                删除
              </el-button>
            </div>
          </el-upload>
        </el-form-item>

        <!-- 文章内容 -->
        <el-form-item label="文章内容" prop="content">
          <div class="editor-container">
            <Toolbar
              style="border-bottom: 1px solid #ccc"
              :editor="editor"
              :defaultConfig="toolbarConfig"
              :mode="mode"
            />
            <Editor
              v-model="form.content"
              style="height: 500px; overflow-y: hidden"
              :defaultConfig="editorConfig"
              :mode="mode"
              @onCreated="handleEditorCreated"
            />
          </div>
        </el-form-item>

        <!-- 文章摘要 -->
        <el-form-item label="文章摘要">
          <el-input
            v-model="form.summary"
            type="textarea"
            placeholder="请输入文章摘要（可选）"
            :rows="3"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <!-- 发布设置 -->
        <el-form-item>
          <div class="publish-settings">
            <el-switch
              v-model="form.status"
              active-text="发布"
              inactive-text="草稿"
            />
            <span class="settings-label">
              {{ form.status ? '立即发布' : '保存为草稿' }}
            </span>
          </div>
        </el-form-item>

        <!-- 操作按钮 -->
        <el-form-item>
          <div class="form-actions">
            <el-button
              size="large"
              @click="resetForm"
            >
              重置
            </el-button>
            <el-button
              type="primary"
              size="large"
              :loading="loading"
              @click="submitForm"
            >
              {{ form.status ? '发布文章' : '保存草稿' }}
            </el-button>
          </div>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import '@wangeditor/editor/dist/css/style.css'

// 表单引用
const formRef = ref(null)

// 加载状态
const loading = ref(false)

// 编辑器实例
const editor = ref(null)

// 编辑器配置
const mode = 'default'
const toolbarConfig = {
  excludeKeys: [
    'group-video',
    'insertTable',
    'codeBlock',
    'fullScreen'
  ]
}

const editorConfig = {
  placeholder: '请输入文章内容...',
  pasteFilterStyle: true,
  autoFocus: true,
  readOnly: false,
  hoverbarKeys: {
    link: {
      menuKeys: ['viewLink', 'editLink', 'unLink', 'viewLink']
    }
  }
}

// 表单数据
const form = reactive({
  title: '',
  category: '',
  cover: '',
  content: '',
  summary: '',
  status: true // true: 发布, false: 草稿
})

// 表单验证规则
const rules = {
  title: [
    { required: true, message: '请输入文章标题', trigger: 'blur' },
    { min: 5, max: 100, message: '标题长度在 5 到 100 个字符', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择文章分类', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入文章内容', trigger: 'blur' },
    { min: 20, message: '内容长度不能少于 20 个字符', trigger: 'blur' }
  ]
}

// 文章分类
const categories = [
  { value: 'emotion', label: '情绪管理' },
  { value: 'stress', label: '压力缓解' },
  { value: 'relationship', label: '人际关系' },
  { value: 'sleep', label: '睡眠健康' },
  { value: 'anxiety', label: '焦虑处理' },
  { value: 'depression', label: '抑郁干预' },
  { value: 'mindfulness', label: '正念冥想' },
  { value: 'therapy', label: '心理治疗' }
]

// 上传配置
const uploadUrl = '/api/file/upload'
const uploadHeaders = {
  // 这里可以添加认证token等
}

// 编辑器创建回调
const handleEditorCreated = (editorInstance) => {
  editor.value = editorInstance
}

// 组件销毁前销毁编辑器
onBeforeUnmount(() => {
  if (editor.value) {
    editor.value.destroy()
  }
})

// 封面上传前检查
const beforeCoverUpload = (file) => {
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024< 2

  if (!isJPG) {
    ElMessage.error('封面图片只能是 JPG/PNG 格式!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('封面图片大小不能超过 2MB!')
    return false
  }
  return true
}

// 封面上传成功
const handleCoverUploadSuccess = (response, file) =>{
  if (response.success) {
    form.cover = response.data.url
    ElMessage.success('封面上传成功')
  } else {
    ElMessage.error('封面上传失败：' + response.message)
  }
}

// 封面上传失败
const handleCoverUploadError = (error) => {
  ElMessage.error('封面上传失败：' + error.message)
}

// 封面文件变化
const handleCoverChange = (file) => {
  if (file.status === 'ready') {
    // 自动上传
    file.status = 'uploading'
    file.onSuccess = handleCoverUploadSuccess
    file.onError = handleCoverUploadError
    file.upload()
  }
}

// 移除封面
const removeCover = () => {
  form.cover = ''
}

// 重置表单
const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
    form.content = ''
    form.summary = ''
    form.status = true
  }
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return

  await formRef.value.validate((valid) => {
    if (valid) {
      loading.value = true

      // 模拟提交请求
      setTimeout(() => {
        ElMessage.success(form.status ? '文章发布成功！' : '草稿保存成功！')
        
        // 重置表单
        resetForm()
        loading.value = false
      }, 1500)
    }
  })
}
</script>

<style scoped lang="scss">
.article-publish {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 20px;
  
  h1 {
    font-size: 24px;
    font-weight: 600;
    color: #333;
    margin: 0 0 8px 0;
  }
  
  .page-subtitle {
    font-size: 14px;
    color: #666;
    margin: 0;
  }
}

.publish-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.editor-container {
  border: 1px solid #eaeaea;
  border-radius: 4px;
  overflow: hidden;
  
  :deep(.w-e-toolbar) {
    border: none;
    background: #fafafa;
  }
  
  :deep(.w-e-text-container) {
    background: #fff;
  }
}

.cover-upload {
  .cover-preview {
    margin-top: 10px;
    display: flex;
    align-items: center;
    gap: 10px;
    
    img {
      width: 200px;
      height: 100px;
      object-fit: cover;
      border: 1px solid #eaeaea;
      border-radius: 4px;
    }
  }
}

.upload-tip {
  font-size: 12px;
  color: #999;
  margin-top: 8px;
}

.publish-settings {
  display: flex;
  align-items: center;
  gap: 10px;
  
  .settings-label {
    font-size: 14px;
    color: #666;
  }
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  
  .el-button {
    width: 120px;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .article-publish {
    padding: 15px;
  }
  
  .page-header h1 {
    font-size: 20px;
  }
  
  .editor-container {
    :deep(.w-e-toolbar) {
      padding: 8px;
    }
  }
  
  .cover-preview img {
    width: 150px;
    height: 75px;
  }
  
  .form-actions {
    flex-direction: column;
    
    .el-button {
      width: 100%;
    }
  }
}

@media (max-width: 480px) {
  .article-publish {
    padding: 10px;
  }
  
  .page-header h1 {
    font-size: 18px;
  }
  
  .page-subtitle {
    font-size: 13px;
  }
  
  .editor-container {
    height: 400px !important;
  }
}
</style>