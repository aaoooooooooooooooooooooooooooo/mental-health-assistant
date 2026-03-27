<template>
    <el-dialog
        title="新增文章"
        v-model="dialogVisible"
        width="90%"
        @close="handleClose"
        class="article-dialog">
        <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
            <el-form-item label="文章标题" prop="title">
                <el-input v-model="form.title" placeholder="请输入文章标题" maxlength="200" show-word-limit clearable />
            </el-form-item>
            
            <el-form-item label="所属分类" prop="categoryId">
                <el-select v-model="form.categoryId" placeholder="请选择分类">
                    <el-option v-for="item in categories" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
            </el-form-item>
            
            <el-form-item label="文章摘要" prop="summary">
                <el-input
                    v-model="form.summary"
                    type="textarea"
                    placeholder="请输入文章摘要"
                    maxlength="500"
                    show-word-limit
                    :rows="4"
                />
            </el-form-item>
            
            <el-form-item label="标签" prop="tags">
                <el-input v-model="form.tags" placeholder="请输入标签，多个标签用逗号分隔" clearable />
            </el-form-item>
            
            <el-form-item label="封面图片" prop="coverImage">
                <div class="cover-upload-section">
                    <!-- 上传按钮区域 -->
                    <div v-if="!form.coverImage" class="upload-controls">
                        <el-upload
                            class="cover-upload"
                            :action="API_BASE_URL + '/api/file/upload'"
                            :show-file-list="false"
                            accept="image/*"
                            :headers="uploadHeaders"
                            :data="uploadData"
                            :before-upload="beforeUploadCover"
                            :on-success="handleCoverSuccess"
                            :on-error="handleCoverError"
                            :disabled="uploading"
                        >
                            <el-button type="primary" :loading="uploading">
                                {{ uploading ? '上传中...' : '上传封面' }}
                            </el-button>
                        </el-upload>
                    </div>
                    
                    <!-- 上传状态提示 -->
                    <div v-if="uploadStatus" class="upload-status" :class="{'success': uploadSuccess, 'error': !uploadSuccess}">
                        {{ uploadStatus }}
                    </div>
                    
                    <!-- 上传进度 -->
                    <div v-if="uploadProgress > 0 && !uploadSuccess" class="upload-progress">
                        <el-progress :percentage="uploadProgress" :status="uploadProgress === 100 ? 'success' : 'info'" />
                    </div>
                    
                    <!-- 上传成功后的图片预览 -->
                    <div v-if="form.coverImage" class="cover-preview-area">
                        <div class="preview-container">
                            <h4>封面预览：</h4>
                            <div class="cover-preview">
                                <div class="cover-image-wrapper">
                                    <img :src="form.coverImage" alt="封面图片" />
                                    <div class="cover-overlay">
                                        <div class="overlay-content">
                                            <span class="cover-status">✅ 上传成功</span>
                                            <div class="cover-actions">
                                                <el-button 
                                                    type="warning" 
                                                    size="small" 
                                                    @click="replaceCover"
                                                >
                                                    替换
                                                </el-button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="cover-info">
                                    <p><strong>图片URL：</strong></p>
                                    <div class="url-container">
                                        <code class="image-url">{{ form.coverImage }}</code>
                                        <el-button 
                                            link 
                                            size="small"
                                            @click="copyImageUrl"
                                        >
                                            复制
                                        </el-button>
                                    </div>
                                    <p class="preview-hint">在下方富文本编辑器中可插入此图片</p>
                                </div>
                            </div>
                            <el-button 
                                type="danger" 
                                size="small" 
                                @click="removeCoverImage"
                                class="remove-btn"
                            >
                                🗑️ 移除封面
                            </el-button>
                        </div>
                    </div>
                    
                    <!-- 错误提示 -->
                    <div v-if="uploadError" class="upload-error">{{ uploadError }}</div>
                </div>
            </el-form-item>
            
            <el-form-item label="文章内容" prop="content">
                <div class="editor-container">
                    <Toolbar
                        :editor="editorRef"
                        :defaultConfig="toolbarConfig"
                        :mode="mode"
                        style="border-bottom: 1px solid #ccc"
                    />
                    <Editor
                        v-model="form.content"
                        :defaultConfig="editorConfig"
                        :mode="mode"
                        @onCreated="handleCreated"
                        style="height: 400px; overflow-y: hidden;"
                    />
                </div>
            </el-form-item>
        </el-form>
        
        <template #footer>
            <span class="dialog-footer">
                <el-button @click="handleClose">取消</el-button>
                <el-button type="primary" @click="handleSubmit">提交</el-button>
            </span>
        </template>
    </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, shallowRef, onMounted, onBeforeUnmount } from 'vue'
import { uploadFile } from '@/api/admin'
import { ElMessage } from 'element-plus'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import '@wangeditor/editor/dist/css/style.css'

const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false
    },
    categories: {
        type: Array,
        default: () => []
    },
    editData: {
        type: Object,
        default: null
    }
})

const emit = defineEmits(['update:modelValue', 'submit', 'update:editData'])

const dialogVisible = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
})

const formRef = ref(null)

// 监听对话框打开和编辑数据变化
watch([() => props.modelValue, () => props.editData], ([visible, editData]) => {
    if (visible && editData) {
        // 对话框打开且有编辑数据，填充表单
        Object.assign(form, editData)
    }
}, { immediate: true })

const form = reactive({
    id: '',
    title: '',
    categoryId: null,
    summary: '',
    tags: '',
    coverImage: '',
    content: ''
})

// 上传状态
const uploading = ref(false)
const uploadError = ref('')
const uploadStatus = ref('')
const uploadSuccess = ref(false)
const uploadProgress = ref(0)

const rules = {
    title: [
        { required: true, message: '请输入文章标题', trigger: 'blur' }
    ],
    categoryId: [
        { required: true, message: '请选择所属分类', trigger: 'change' }
    ],
    summary: [
        { required: true, message: '请输入文章摘要', trigger: 'blur' },
        { max: 500, message: '摘要不能超过500字', trigger: 'blur' }
    ],
    tags: [
        { required: true, message: '请输入标签', trigger: 'blur' }
    ],
    coverImage: [
        { required: true, message: '请上传封面图片', trigger: 'change' }
    ],
    content: [
        { required: true, message: '请输入文章内容', trigger: 'blur' },
        { max: 5000, message: '内容不能超过5000字', trigger: 'blur' }
    ]
}

const tagOptions = [
    '心理健康', '情感疏导', '心理咨询', '心理测评',
    '压力管理', '情绪调节', '人际关系', '自我成长'
]

// 编辑器配置
const editorRef = shallowRef()
const mode = 'default'

const toolbarConfig = {
    excludeKeys: [
        'group-video',
        'fullScreen'
    ]
}

// API地址配置（使用Vite代理）
const API_BASE_URL = ''

// 上传配置
const uploadHeaders = computed(() => {
    return {
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`
    }
})

const uploadData = reactive({
    businessType: 'article',
    businessField: 'cover'
})

const editorConfig = {
    placeholder: '请输入文章内容...',
    MENU_CONF: {
        uploadImage: {
            server: API_BASE_URL + '/api/file/upload',
            fieldName: 'file',
            maxFileSize: 5 * 1024 * 1024,
            // 自定义上传参数
            customUpload: async (resultFiles, insertFn) => {
                const file = resultFiles[0]
                try {
                    const formData = new FormData()
                    formData.append('file', file)
                    formData.append('businessType', 'article')
                    formData.append('businessField', 'cover')
                    
                    const response = await fetch(API_BASE_URL + '/upload', {
                        method: 'POST',
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem('token') || ''}`
                        },
                        body: formData
                    })
                    
                    const res = await response.json()
                    if (res.code === 200) {
                        insertFn(res.data.url)
                    } else {
                        console.error('图片上传失败:', res)
                        ElMessage.error(res.msg || '图片上传失败')
                    }
                } catch (error) {
                    console.error('图片上传失败:', error)
                    ElMessage.error('图片上传失败，请重试')
                }
            }
        }
    }
}

// 上传前验证
const beforeUploadCover = (file) => {
    uploadError.value = ''
    uploadStatus.value = ''
    uploadSuccess.value = false
    uploadProgress.value = 0
    
    // 文件类型验证
    const isImage = file.type.startsWith('image/')
    if (!isImage) {
        uploadError.value = '只能上传图片文件'
        return false
    }
    
    // 文件大小验证 (5MB)
    const isLt5M = file.size / 1024 / 1024< 5
    if (!isLt5M) {
        uploadError.value = '图片大小不能超过5MB'
        return false
    }
    
    uploading.value = true
    uploadStatus.value = '正在上传图片...'
    
    return true
}

// 上传成功处理
const handleCoverSuccess = (response, file) => {
    uploading.value = false
    uploadProgress.value = 100
    
    // 后端API返回格式
    if (response.code === 200) {
        form.coverImage = response.data.url
        uploadSuccess.value = true
        uploadStatus.value = '✅ 封面上传成功！'
        ElMessage.success('封面上传成功')
        
        // 3秒后隐藏成功提示
        setTimeout(() => {
            uploadStatus.value = ''
            uploadSuccess.value = false
        }, 3000)
    } else {
        uploadError.value = response.msg || '封面上传失败'
        uploadStatus.value = '❌ 上传失败'
        ElMessage.error(uploadError.value)
    }
}

// 上传错误处理
const handleCoverError = (error, file) => {
    uploading.value = false
    uploadSuccess.value = false
    uploadProgress.value = 0
    console.error('封面上传失败:', error)
    
    // 更详细的错误信息
    if (error.message === 'Network Error') {
        uploadError.value = '网络连接失败，请检查：\n1. 服务器是否运行\n2. 网络连接是否正常\n3. 地址配置是否正确'
    } else if (error.response?.status === 404) {
        uploadError.value = 'API接口不存在，请检查服务器配置'
    } else if (error.response?.status === 500) {
        uploadError.value = '服务器内部错误'
    } else if (error.response?.status === 403) {
        uploadError.value = '权限不足，请先登录'
    } else {
        uploadError.value = error.response?.data?.msg || '上传失败，请重试'
    }
    
    uploadStatus.value = '❌ 上传失败'
    ElMessage.error(uploadError.value)
}



// 替换封面
const replaceCover = () => {
    // 清空现有封面
    form.coverImage = ''
    uploadStatus.value = ''
    uploadSuccess.value = false
    uploadProgress.value = 0
    uploadError.value = ''
}

// 移除封面
const removeCoverImage = () => {
    form.coverImage = ''
    uploadStatus.value = ''
    uploadSuccess.value = false
    uploadProgress.value = 0
    uploadError.value = ''
    ElMessage.info('封面已移除')
}

// 复制图片URL
const copyImageUrl = async () => {
    try {
        await navigator.clipboard.writeText(form.coverImage)
        ElMessage.success('图片URL已复制到剪贴板')
    } catch (error) {
        console.error('复制失败:', error)
        ElMessage.error('复制失败，请手动复制')
    }
}

// 编辑器相关函数
const handleCreated = (editor) => {
    editorRef.value = editor
}

// 组件挂载和卸载时处理编辑器
onMounted(() => {
    // 编辑器已经在模板中通过@onCreated初始化
})

onBeforeUnmount(() => {
    if (editorRef.value == null) return
    editorRef.value.destroy()
})

const handleClose = () => {
    emit('update:modelValue', false)
    resetForm()
}

const resetForm = () => {
    form.id = ''
    form.title = ''
    form.categoryId = null
    form.summary = ''
    form.tags = ''
    form.coverImage = ''
    form.content = ''
    formRef.value?.resetFields()
    // 清空编辑数据引用
    emit('update:editData', null)
}

const handleSubmit = async () => {
    if (!formRef.value) return
    
    // 生成唯一ID
    form.id = 'article_' + Date.now()
    
    // 确保categoryId是number类型
    if (form.categoryId !== null && typeof form.categoryId === 'string') {
        form.categoryId = parseInt(form.categoryId)
    }
    
    await formRef.value.validate((valid) => {
        if (valid) {
            emit('submit', { ...form })
            handleClose()
        }
    })
}
</script>

<style scoped lang="scss">
.article-dialog :deep(.el-dialog__wrapper) {
    position: fixed;
    top: 0;
    left: 200px;
    right: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 2000;
}

.article-dialog :deep(.el-dialog) {
    position: relative;
    left: auto;
    right: auto;
    top: auto;
    bottom: auto;
    width: 90%;
    max-width: 1400px;
    margin: 0;
    transform: none;
    box-sizing: border-box;
    padding: 0 20px;
}

.article-dialog :deep(.el-dialog__body) {
    max-height: 70vh;
    overflow-y: auto;
    padding: 20px;
}

.cover-upload-section {
    width: 100%;
}

.upload-controls {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
}

.upload-status {
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 13px;
    margin-bottom: 12px;
    transition: all 0.3s ease;
}

.upload-status.success {
    background-color: #f0f9eb;
    color: #67c23a;
    border: 1px solid #b7eb8f;
}

.upload-status.error {
    background-color: #fff2f0;
    color: #f56c6c;
    border: 1px solid #ffccc7;
}

.upload-progress {
    margin-bottom: 16px;
}

.cover-preview-area {
    margin-top: 20px;
}

.preview-container {
    background: #fafafa;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    padding: 20px;
}

.preview-container h4 {
    margin: 0 0 16px 0;
    font-size: 16px;
    font-weight: 500;
    color: #303133;
}

.cover-preview {
    display: flex;
    gap: 20px;
    align-items: flex-start;
    margin-bottom: 16px;
}

.cover-image-wrapper {
    position: relative;
    width: 200px;
    height: 150px;
    border-radius: 8px;
    overflow: hidden;
    border: 2px solid #409eff;
    box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
}

.cover-image-wrapper img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.cover-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.3s ease;
}

.cover-image-wrapper:hover .cover-overlay {
    opacity: 1;
}

.overlay-content {
    text-align: center;
}

.cover-status {
    color: #fff;
    font-size: 14px;
    font-weight: 500;
    background: rgba(64, 158, 255, 0.9);
    padding: 4px 12px;
    border-radius: 12px;
    margin-bottom: 8px;
    display: inline-block;
}

.cover-actions {
    display: flex;
    gap: 8px;
}

.cover-info {
    flex: 1;
    min-width: 0;
}

.cover-info p {
    margin: 0 0 8px 0;
    font-size: 13px;
    color: #606266;
}

.url-container {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
    flex-wrap: wrap;
}

.image-url {
    flex: 1;
    min-width: 0;
    word-break: break-all;
    font-size: 12px;
    background: #f5f7fa;
    padding: 6px 10px;
    border-radius: 4px;
    border: 1px solid #dcdfe6;
    color: #606266;
    max-width: 400px;
}

.preview-hint {
    font-size: 12px;
    color: #909399;
    margin: 0;
    font-style: italic;
}

.remove-btn {
    margin-top: 8px;
}

.upload-error {
    color: #f56c6c;
    font-size: 12px;
    margin-top: 8px;
    line-height: 1.4;
}

.editor-container {
    border: 1px solid #e0e0e0;
    border-radius: 4px;
    overflow: hidden;
    margin-top: 8px;
}

.upload-error {
    color: #f56c6c;
    font-size: 12px;
    margin-top: 8px;
    line-height: 1.4;
}

@media (max-width: 1200px) {
    .article-dialog :deep(.el-dialog) {
        width: 95%;
        max-width: none;
    }
}

@media (max-width: 768px) {
    .article-dialog :deep(.el-dialog__wrapper) {
        left: 0;
    }
    
    .article-dialog :deep(.el-dialog) {
        width: 98%;
        padding: 0 10px;
    }
    
    .article-dialog :deep(.el-dialog__body) {
        max-height: 60vh;
        padding: 15px;
    }
    
    .article-dialog :deep(.el-form-item__label) {
        width: 80px;
        font-size: 13px;
    }
    
    .article-dialog :deep(.el-form-item__content) {
        margin-left: 90px;
    }
    
    .cover-preview img {
        width: 100px;
        height: 60px;
    }
}
</style>