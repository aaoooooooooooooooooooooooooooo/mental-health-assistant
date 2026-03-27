<template>
    <div class="knowledge-container">
        <PageHead title="知识文章">
            <!-- 插槽的使用 -->
            <template #buttons>
                <el-button type="primary" @click="dialogVisible = true">新增</el-button>
            </template>
        </PageHead>
        <div class="search-container">
            <TableSearch :forItem="formItem" @search="handleSearch" />
        </div>
        <div class="table-container">
            <el-table :data="tableData" style="width:100%" class="article-table">
                <el-table-column label="文章标题" min-width="180" fixed="left">
                    <template #default="scope">
                        <div style="display:flex;align-items:center;">
                            <el-icon><Timer /></el-icon>
                            <span>{{ scope.row.title }}</span>
                        </div>
                    </template>
                </el-table-column>
                <el-table-column prop="authorName" min-width="120" label="作者" />
                <el-table-column prop="readCount" min-width="100" label="阅读量" />
                <el-table-column prop="publishedAt" min-width="140" label="发布时间" />
                <el-table-column label="分类" min-width="120">
                    <template #default="scope">
                        <span>{{ categoryMap[scope.row.categoryId] }}</span>
                    </template>
                </el-table-column>
                <el-table-column label="操作" min-width="240" fixed="right">
                   <template #default="scope">
                    <div class="action-buttons">
                        <el-button text type="primary" @click="handleEdit(scope.row)">编辑</el-button>
                        <el-button v-if="scope.row.status === 0 || scope.row.status === 2" text type="success">发布</el-button>
                        <el-button v-if="scope.row.status === 1" text type="warning">下线</el-button>
                        <el-button text type="danger">删除</el-button>
                    </div>
                   </template>
                </el-table-column>
            </el-table>
        </div>
        <div class="pagination-container">
            <el-pagination 
              :page-size="pagination.size"
              :total="pagination.total"
              layout="prev,pager,next"
              @change="handleCurrentChange"/>
        </div>
          <ArticleDialog v-model:modelValue="dialogVisible" :categories="categories" :edit-data="currentArticle" @submit="handleArticleSubmit" />
    </div>
</template>

<script setup>
import { onMounted,reactive, ref } from 'vue'
import PageHead from '@/components/PageHead.vue'
import TableSearch from '@/components/tableSearch.vue'
import { categoryTree, articlePage, saveArticle } from '@/api/admin'
import { Timer } from '@element-plus/icons-vue'
import ArticleDialog from '@/components/ArticleDialog.vue'
import { ElMessage } from 'element-plus'

const dialogVisible = ref(false)
const currentArticle = ref(null)

const formItem = [
    {comp: 'input',prop:'title',label:'文章标题',placeholder:'请输入文章标题'},
    {comp:'select', prop:'category', label: '分类',placeholder:'请选择分类'},
    {comp:'select', prop:'states', label: '状态',placeholder:'请选择状态',options:[
        {label:'草稿',value:0},
        {label:'已发布',value:1},
        {label:'已下线',value:2}]
    }
]

//分页参数
const pagination = reactive({
    currentPage:1,
    size:10,
    total:0
})

const handleSearch = async (formData = {}) => {
    console.log(formData,'查询参数')
    const params = {
        ...pagination,//分页参数
        ...formData,//业务参数
    }
    try {
        const data = await articlePage(params)
        console.log(data,'分页数据')
        tableData.value = data.records || []
        pagination.total = data.total || 0
    } catch (error) {
        console.error('查询文章失败:', error)
        // 如果接口失败，使用模拟数据
        tableData.value = mockData
    }
}

const handleCurrentChange = (pages) => {
    pagination.currentPage = pages
    handleSearch()
}

const handleArticleSubmit = async (articleData) => {
    try {
        console.log('提交文章数据:', articleData)
        const response = await saveArticle(articleData)
        if (response.code === 200) {
            ElMessage.success('文章保存成功')
            // 重新加载文章列表
            await handleSearch()
        } else {
            ElMessage.error(response.msg || '文章保存失败')
        }
    } catch (error) {
        console.error('保存文章失败:', error)
        ElMessage.error('保存文章失败，请重试')
    }
}

// 编辑文章
const handleEdit = async (article) => {
    try {
        // 设置当前编辑的文章数据
        currentArticle.value = article
        // 打开编辑对话框
        dialogVisible.value = true
    } catch (error) {
        console.error('编辑文章失败:', error)
        ElMessage.error('加载文章数据失败')
    }
}

//分类映射
const categoryMap = reactive({})
//分类列表
const categories= ref([])
//列表数据
const tableData = ref([])

// 模拟分类数据
const mockCategories = [
    { id: 1, categoryName: '心理健康' },
    { id: 2, categoryName: '情感疏导' },
    { id: 3, categoryName: '心理咨询' },
    { id: 4, categoryName: '心理健康测评' },
    { id: 5, categoryName: '心理健康知识' }
]

// 模拟文章数据
const mockData = [
    { id: 1, categoryId: 1, title: '心理健康的重要性', authorName: '专家', readCount: 1000, publishedAt: '2024-01-01', status: 1 },
    { id: 2, categoryId: 2, title: '情感疏导的方法', authorName: '医生', readCount: 800, publishedAt: '2024-01-02', status: 1 },
    { id: 3, categoryId: 3, title: '心理咨询的流程', authorName: '咨询师', readCount: 600, publishedAt: '2024-01-03', status: 0 }
]

onMounted(async () => {
    try {
        const data = await categoryTree()
        categories.value = data.map(item =>{
            categoryMap[item.id] = item.categoryName
            return {
                label:item.categoryName,
                value: item.id
            }
        })
        formItem[1].options = categories.value
    } catch (error) {
        console.error('获取分类失败:', error)
        // 使用模拟数据作为备用方案
        categories.value = mockCategories.map(item => {
            categoryMap[item.id] = item.categoryName
            return {
                label: item.categoryName,
                value: item.id
            }
        })
        formItem[1].options = categories.value
    }
    
    // 页面加载时自动获取数据
    await handleSearch()
})
</script>

<style scoped lang="scss">
.knowledge-container {
    width: 100%;
    box-sizing: border-box;
    padding: 0 20px;
    height: 100%;
    display: flex;
    flex-direction: column;
}

.search-container {
    width: 100%;
    margin-bottom: 20px;
    flex-shrink: 0;
}

.table-container {
    flex: 1;
    overflow: auto;
    margin-bottom: 20px;
}

.pagination-container {
    flex-shrink: 0;
    margin-top: auto;
}

.article-table {
    width: 100%;
    height: 100%;
}

.article-table :deep(.el-table__inner-wrapper) {
    overflow-x: auto;
    overflow-y: auto;
}

.article-table :deep(.el-table__header-wrapper),
.article-table :deep(.el-table__body-wrapper) {
    min-width: 100%;
}

.article-table :deep(.el-table__row) {
    transition: all 0.3s ease;
}

.article-table :deep(.el-table__row:hover) {
    background-color: #f5f7fa;
}

.action-buttons {
    display: flex;
    gap: 6px;
    align-items: center;
    width: 100%;
}

.action-buttons :deep(.el-button) {
    flex: 0 0 auto;
    white-space: nowrap;
    padding: 4px 8px;
    font-size: 12px;
    min-width: 50px;
}

/* 响应式布局 */
@media (max-width: 1200px) {
    .knowledge-container {
        padding: 0 15px;
    }
    
    .search-container {
        margin-bottom: 15px;
    }
    
    .table-container {
        margin-bottom: 15px;
    }
    
    .action-buttons :deep(.el-button) {
        padding: 3px 6px;
        font-size: 11px;
        min-width: 45px;
    }
}

@media (max-width: 992px) {
    .knowledge-container {
        padding: 0 12px;
    }
    
    .article-table :deep(.el-table__cell) {
        padding: 12px 8px;
    }
    
    .action-buttons {
        gap: 4px;
    }
    
    .action-buttons :deep(.el-button) {
        padding: 2px 5px;
        font-size: 10px;
        min-width: 40px;
    }
}

@media (max-width: 768px) {
    .knowledge-container {
        padding: 0 10px;
    }
    
    .search-container {
        margin-bottom: 12px;
    }
    
    .table-container {
        margin-bottom: 12px;
    }
    
    .article-table :deep(.el-table__cell) {
        padding: 10px 6px;
        font-size: 13px;
    }
    
    .action-buttons :deep(.el-button) {
        padding: 2px 4px;
        font-size: 9px;
        min-width: 38px;
    }
}

@media (max-width: 576px) {
    .knowledge-container {
        padding: 0 8px;
    }
    
    .search-container {
        margin-bottom: 10px;
    }
    
    .table-container {
        margin-bottom: 10px;
    }
    
    .article-table :deep(.el-table__cell) {
        padding: 8px 4px;
        font-size: 12px;
    }
    
    .action-buttons :deep(.el-button) {
        padding: 1px 3px;
        font-size: 8px;
        min-width: 35px;
    }
}

@media (max-width: 480px) {
    .knowledge-container {
        padding: 0 5px;
    }
    
    .article-table :deep(.el-table__header-wrapper),
    .article-table :deep(.el-table__body-wrapper) {
        min-width: 600px;
    }
    
    .article-table :deep(.el-table__cell) {
        padding: 6px 3px;
    }
    
    .action-buttons :deep(.el-button) {
        padding: 1px 2px;
        font-size: 7px;
        min-width: 32px;
    }
}
</style>