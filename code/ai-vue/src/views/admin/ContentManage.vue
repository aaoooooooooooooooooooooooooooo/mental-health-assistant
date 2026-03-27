<template>
  <div class="content-manage">
    <div class="page-header">
      <h1>内容管理</h1>
      <p class="page-subtitle">管理所有文章内容</p>
    </div>

    <el-card class="manage-card">
      <!-- 搜索和筛选 -->
      <div class="search-filter">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索文章标题"
          clearable
          @input="handleSearch"
        >
          <template #append>
            <el-button @click="handleSearch">搜索</el-button>
          </template>
        </el-input>

        <el-select
          v-model="filterCategory"
          placeholder="按分类筛选"
          clearable
          @change="handleSearch"
        >
          <el-option
            v-for="category in categories"
            :key="category.value"
            :label="category.label"
            :value="category.value"
          />
        </el-select>

        <el-select
          v-model="filterStatus"
          placeholder="按状态筛选"
          clearable
          @change="handleSearch"
        >
          <el-option label="已发布" value="published" />
          <el-option label="草稿" value="draft" />
        </el-select>

        <el-button
          type="primary"
          @click="handleRefresh"
        >
          刷新
        </el-button>
      </div>

      <!-- 文章列表 -->
      <el-table
        :data="articles"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        
        <el-table-column
          prop="title"
          label="标题"
          min-width="200"
        >
          <template #default="scope">
            <div class="article-title">
              {{ scope.row.title }}
            </div>
          </template>
        </el-table-column>
        
        <el-table-column
          prop="category"
          label="分类"
          width="120"
        >
          <template #default="scope">
            <el-tag size="small">
              {{ getCategoryLabel(scope.row.category) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column
          prop="status"
          label="状态"
          width="100"
        >
          <template #default="scope">
            <el-tag
              :type="scope.row.status === 'published' ? 'success' : 'info'"
              size="small"
            >
              {{ scope.row.status === 'published' ? '已发布' : '草稿' }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column
          prop="createdAt"
          label="创建时间"
          width="180"
        />
        
        <el-table-column
          prop="updatedAt"
          label="更新时间"
          width="180"
        />
        
        <el-table-column
          label="操作"
          width="200"
          fixed="right"
        >
          <template #default="scope">
            <div class="action-buttons">
              <el-button
                type="primary"
                size="small"
                link
                @click="handleEdit(scope.row)"
              >
                编辑
              </el-button>
              
              <el-button
                type="success"
                size="small"
                link
                @click="handlePublish(scope.row)"
                :disabled="scope.row.status === 'published'"
              >
                {{ scope.row.status === 'published' ? '已发布' : '发布' }}
              </el-button>
              
              <el-button
                type="danger"
                size="small"
                link
                @click="handleDelete(scope.row)"
              >
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()

// 搜索和筛选条件
const searchKeyword = ref('')
const filterCategory = ref('')
const filterStatus = ref('')

// 分页相关
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(100)

// 表格选中项
const selectedArticles = ref([])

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

// 模拟文章数据
const articles = ref([
  {
    id: 1,
    title: '如何有效管理压力',
    category: 'stress',
    status: 'published',
    createdAt: '2024-01-15 10:30:00',
    updatedAt: '2024-01-15 10:30:00'
  },
  {
    id: 2,
    title: '情绪管理的实用技巧',
    category: 'emotion',
    status: 'published',
    createdAt: '2024-01-14 14:20:00',
    updatedAt: '2024-01-14 14:20:00'
  },
  {
    id: 3,
    title: '改善睡眠质量的方法',
    category: 'sleep',
    status: 'draft',
    createdAt: '2024-01-13 09:15:00',
    updatedAt: '2024-01-13 09:15:00'
  },
  {
    id: 4,
    title: '正念冥想入门指南',
    category: 'mindfulness',
    status: 'published',
    createdAt: '2024-01-12 16:45:00',
    updatedAt: '2024-01-12 16:45:00'
  },
  {
    id: 5,
    title: '人际关系沟通技巧',
    category: 'relationship',
    status: 'draft',
    createdAt: '2024-01-11 11:20:00',
    updatedAt: '2024-01-11 11:20:00'
  }
])

// 获取分类标签
const getCategoryLabel = (value) => {
  const category = categories.find(cat => cat.value === value)
  return category ? category.label : value
}

// 搜索处理
const handleSearch = () => {
  // 这里可以添加搜索逻辑
  ElMessage.success('搜索功能开发中...')
}

// 刷新数据
const handleRefresh = () => {
  // 刷新数据逻辑
  ElMessage.success('数据已刷新')
}

// 编辑文章
const handleEdit = (article) => {
  // 跳转到编辑页面
  router.push(`/admin/articles/${article.id}/edit`)
}

// 发布文章
const handlePublish = (article) => {
  ElMessageBox.confirm(
    `确定要发布文章"${article.title}"吗？`,
    '确认发布',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    // 更新文章状态
    article.status = 'published'
    article.updatedAt = new Date().toLocaleString()
    ElMessage.success('文章发布成功！')
  }).catch(() => {
    // 取消操作
  })
}

// 删除文章
const handleDelete = (article) => {
  ElMessageBox.confirm(
    `确定要删除文章"${article.title}"吗？此操作不可恢复。`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    }
  ).then(() => {
    // 删除文章逻辑
    const index = articles.value.findIndex(a => a.id === article.id)
    if (index > -1) {
      articles.value.splice(index, 1)
    }
    ElMessage.success('文章删除成功！')
  }).catch(() => {
    // 取消操作
  })
}

// 表格选择变化
const handleSelectionChange = (val) => {
  selectedArticles.value = val
}

// 分页大小变化
const handleSizeChange = (size) => {
  pageSize.value = size
  // 重新获取数据
}

// 页码变化
const handleCurrentChange = (page) => {
  currentPage.value = page
  // 重新获取数据
}

// 组件挂载时初始化
onMounted(() => {
  // 可以在这里加载数据
})
</script>

<style scoped lang="scss">
.content-manage {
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

.manage-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.search-filter {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
  
  .el-input {
    width: 300px;
  }
  
  .el-select {
    width: 180px;
  }
}

.article-title {
  font-weight: 500;
  color: #333;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .content-manage {
    padding: 15px;
  }
  
  .search-filter {
    flex-direction: column;
    
    .el-input,
    .el-select {
      width: 100%;
    }
  }
  
  .page-header h1 {
    font-size: 20px;
  }
}

@media (max-width: 480px) {
  .content-manage {
    padding: 10px;
  }
  
  .page-header h1 {
    font-size: 18px;
  }
  
  .page-subtitle {
    font-size: 13px;
  }
}
</style>