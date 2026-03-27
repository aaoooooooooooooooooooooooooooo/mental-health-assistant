<template>
    <div class="consultations-container">
        <PageHead title="资讯管理">
            <template #buttons>
                <el-button type="primary">新增资讯</el-button>
            </template>
        </PageHead>
        
        <!-- 搜索区域 -->
        <div class="search-container">
            <el-card class="search-card">
                <el-form :model="searchForm" layout="inline">
                    <el-form-item label="资讯标题">
                        <el-input 
                            v-model="searchForm.title" 
                            placeholder="请输入资讯标题" 
                            clearable
                            style="width: 250px;"
                        />
                    </el-form-item>
                    <el-form-item label="分类">
                        <el-select 
                            v-model="searchForm.category" 
                            placeholder="请选择分类" 
                            clearable
                            style="width: 180px;"
                        >
                            <el-option 
                                v-for="category in consultationData.categories" 
                                :key="category.id" 
                                :label="category.name" 
                                :value="category.id"
                            />
                        </el-select>
                    </el-form-item>
                    <el-form-item label="状态">
                        <el-select 
                            v-model="searchForm.status" 
                            placeholder="请选择状态" 
                            clearable
                            style="width: 120px;"
                        >
                            <el-option label="已发布" value="published" />
                            <el-option label="草稿" value="draft" />
                            <el-option label="已下线" value="offline" />
                        </el-select>
                    </el-form-item>
                    <el-form-item>
                        <el-button type="primary" @click="handleSearch">搜索</el-button>
                        <el-button @click="resetSearch">重置</el-button>
                    </el-form-item>
                </el-form>
            </el-card>
        </div>
        
        <!-- 资讯列表 -->
        <el-card class="list-card">
            <el-table :data="filteredData" style="width: 100%" stripe>
                <el-table-column prop="id" label="ID" width="80" />
                <el-table-column prop="title" label="资讯标题" min-width="200" />
                <el-table-column prop="author" label="作者" width="120" />
                <el-table-column prop="category" label="分类" width="120" />
                <el-table-column label="状态" width="100">
                    <template #default="scope">
                        <el-tag :type="getStatusType(scope.row.status)">
                            {{ getStatusLabel(scope.row.status) }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column prop="readCount" label="阅读量" width="100" />
                <el-table-column prop="createdAt" label="创建时间" width="180" />
                <el-table-column prop="updatedAt" label="更新时间" width="180" />
                <el-table-column label="操作" width="200">
                    <template #default="scope">
                        <div class="action-buttons">
                            <el-button text type="primary" size="small">编辑</el-button>
                            <el-button 
                                v-if="scope.row.status !== 'published'" 
                                text type="success" 
                                size="small"
                            >
                                发布
                            </el-button>
                            <el-button 
                                v-if="scope.row.status === 'published'" 
                                text type="warning" 
                                size="small"
                            >
                                下线
                            </el-button>
                            <el-button text type="danger" size="small">删除</el-button>
                        </div>
                    </template>
                </el-table-column>
            </el-table>
            
            <!-- 分页 -->
            <div class="pagination">
                <el-pagination
                    @size-change="handleSizeChange"
                    @current-change="handleCurrentChange"
                    :current-page="pagination.currentPage"
                    :page-sizes="[10, 20, 50]"
                    :page-size="pagination.pageSize"
                    layout="total, sizes, prev, pager, next, jumper"
                    :total="consultationData.total"
                />
            </div>
        </el-card>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import PageHead from '@/components/PageHead.vue'
import { consultationMockData } from '@/mock'

// Mock数据
const consultationData = ref(consultationMockData)

// 搜索表单
const searchForm = ref({
    title: '',
    category: '',
    status: ''
})

// 分页参数
const pagination = ref({
    currentPage: 1,
    pageSize: 10
})

// 过滤后的数据
const filteredData = computed(() => {
    let data = consultationData.value.records
    
    // 根据标题搜索
    if (searchForm.value.title) {
        data = data.filter(item => 
            item.title.includes(searchForm.value.title)
        )
    }
    
    // 根据分类搜索
    if (searchForm.value.category) {
        data = data.filter(item => 
            item.category === consultationData.value.categories.find(c => c.id === searchForm.value.category)?.name
        )
    }
    
    // 根据状态搜索
    if (searchForm.value.status) {
        data = data.filter(item => 
            item.status === searchForm.value.status
        )
    }
    
    return data
})

// 搜索
const handleSearch = () => {
    pagination.value.currentPage = 1
}

// 重置搜索
const resetSearch = () => {
    searchForm.value = {
        title: '',
        category: '',
        status: ''
    }
    pagination.value.currentPage = 1
}

// 分页事件
const handleSizeChange = (val) => {
    pagination.value.pageSize = val
}

const handleCurrentChange = (val) => {
    pagination.value.currentPage = val
}

// 获取状态类型
const getStatusType = (status) => {
    switch (status) {
        case 'published':
            return 'success'
        case 'draft':
            return 'info'
        case 'offline':
            return 'danger'
        default:
            return 'warning'
    }
}

// 获取状态标签
const getStatusLabel = (status) => {
    switch (status) {
        case 'published':
            return '已发布'
        case 'draft':
            return '草稿'
        case 'offline':
            return '已下线'
        default:
            return '未知'
    }
}
</script>

<style scoped lang="scss">
.consultations-container {
    width: 100%;
    padding: 20px;
    box-sizing: border-box;
}

.search-container {
    margin-bottom: 20px;
}

.search-card {
    margin-bottom: 20px;
}

.list-card {
    margin-bottom: 20px;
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

.pagination {
    display: flex;
    justify-content: center;
    margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
    .consultations-container {
        padding: 15px;
    }
    
    .action-buttons :deep(.el-button) {
        padding: 3px 6px;
        font-size: 11px;
        min-width: 45px;
    }
}

@media (max-width: 768px) {
    .consultations-container {
        padding: 12px;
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

@media (max-width: 480px) {
    .consultations-container {
        padding: 8px;
    }
    
    .action-buttons :deep(.el-button) {
        padding: 1px 3px;
        font-size: 9px;
        min-width: 35px;
    }
}
</style>