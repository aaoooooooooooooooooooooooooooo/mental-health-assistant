<template>
    <div class="emotional-container">
        <PageHead title="情感分析">
            <template #buttons>
                <el-button type="primary">导出分析</el-button>
            </template>
        </PageHead>
        
        <!-- 统计卡片 -->
        <div class="emotion-stats">
            <el-card class="stat-card">
                <div class="stat-content">
                    <div class="stat-icon positive-icon"></div>
                    <div class="stat-info">
                        <div class="stat-value">{{ emotionData.emotionStats.positive }}</div>
                        <div class="stat-label">积极情感</div>
                    </div>
                </div>
            </el-card>
            
            <el-card class="stat-card">
                <div class="stat-content">
                    <div class="stat-icon neutral-icon"></div>
                    <div class="stat-info">
                        <div class="stat-value">{{ emotionData.emotionStats.neutral }}</div>
                        <div class="stat-label">中性情感</div>
                    </div>
                </div>
            </el-card>
            
            <el-card class="stat-card">
                <div class="stat-content">
                    <div class="stat-icon negative-icon"></div>
                    <div class="stat-info">
                        <div class="stat-value">{{ emotionData.emotionStats.negative }}</div>
                        <div class="stat-label">消极情感</div>
                    </div>
                </div>
            </el-card>
        </div>
        
        <!-- 情感分析列表 -->
        <el-card class="list-card">
            <template #header>
                <div class="card-header">
                    <h3>情感分析记录</h3>
                    <div class="search-box">
                        <el-input 
                            v-model="searchQuery" 
                            placeholder="搜索内容..." 
                            clearable
                            style="width: 300px;"
                        >
                            <template #append>
                                <el-button @click="handleSearch">搜索</el-button>
                            </template>
                        </el-input>
                    </div>
                </div>
            </template>
            
            <el-table :data="filteredData" style="width: 100%" stripe>
                <el-table-column prop="id" label="ID" width="80" />
                <el-table-column label="用户" min-width="120">
                    <template #default="scope">
                        <div class="user-info">
                            <el-avatar :size="32">{{ scope.row.username.charAt(0) }}</el-avatar>
                            <span>{{ scope.row.username }}</span>
                        </div>
                    </template>
                </el-table-column>
                <el-table-column prop="content" label="内容" min-width="300" />
                <el-table-column label="情感" width="100">
                    <template #default="scope">
                        <el-tag :type="getEmotionType(scope.row.emotion)">
                            {{ getEmotionLabel(scope.row.emotion) }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="得分" width="100">
                    <template #default="scope">
                        <el-progress 
                            :percentage="Math.round(scope.row.score * 100)" 
                            :color="getScoreColor(scope.row.score)"
                            :show-text="true"
                            :stroke-width="8"
                        />
                    </template>
                </el-table-column>
                <el-table-column prop="createdAt" label="分析时间" width="180" />
                <el-table-column label="操作" width="120">
                    <template #default="scope">
                        <div class="action-buttons">
                            <el-button text type="primary" size="small">详情</el-button>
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
                    :total="emotionData.total"
                />
            </div>
        </el-card>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import PageHead from '@/components/PageHead.vue'
import { emotionMockData } from '@/mock'

// Mock数据
const emotionData = ref(emotionMockData)
const searchQuery = ref('')

// 分页参数
const pagination = ref({
    currentPage: 1,
    pageSize: 10
})

// 过滤后的数据
const filteredData = computed(() => {
    if (!searchQuery.value) {
        return emotionData.value.records
    }
    return emotionData.value.records.filter(item => 
        item.content.includes(searchQuery.value) ||
        item.username.includes(searchQuery.value)
    )
})

// 搜索
const handleSearch = () => {
    pagination.value.currentPage = 1
}

// 分页事件
const handleSizeChange = (val) => {
    pagination.value.pageSize = val
}

const handleCurrentChange = (val) => {
    pagination.value.currentPage = val
}

// 获取情感类型
const getEmotionType = (emotion) => {
    switch (emotion) {
        case 'positive':
            return 'success'
        case 'neutral':
            return 'warning'
        case 'negative':
            return 'danger'
        default:
            return 'info'
    }
}

// 获取情感标签
const getEmotionLabel = (emotion) => {
    switch (emotion) {
        case 'positive':
            return '积极'
        case 'neutral':
            return '中性'
        case 'negative':
            return '消极'
        default:
            return '未知'
    }
}

// 获取得分颜色
const getScoreColor = (score) => {
    if (score >= 0.7) return '#67c23a'
    if (score >= 0.4) return '#e6a23c'
    return '#f56c6c'
}
</script>

<style scoped lang="scss">
.emotional-container {
    width: 100%;
    padding: 20px;
    box-sizing: border-box;
}

.emotion-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;
    margin-bottom: 30px;
}

.stat-card {
    height: 120px;
}

.stat-content {
    display: flex;
    align-items: center;
    gap: 20px;
    height: 100%;
}

.stat-icon {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
}

.positive-icon {
    background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
    color: white;
}

.neutral-icon {
    background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
    color: white;
}

.negative-icon {
    background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
    color: white;
}

.stat-info {
    flex: 1;
}

.stat-value {
    font-size: 32px;
    font-weight: bold;
    color: #303133;
    margin-bottom: 4px;
}

.stat-label {
    font-size: 14px;
    color: #606266;
}

.list-card {
    margin-bottom: 20px;
}

.card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.card-header h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 500;
    color: #303133;
}

.search-box {
    display: flex;
    gap: 10px;
}

.user-info {
    display: flex;
    align-items: center;
    gap: 8px;
}

.action-buttons {
    display: flex;
    gap: 6px;
}

.pagination {
    display: flex;
    justify-content: center;
    margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
    .emotion-stats {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media (max-width: 768px) {
    .emotion-stats {
        grid-template-columns: 1fr;
    }
    
    .emotional-container {
        padding: 15px;
    }
    
    .search-box {
        flex-direction: column;
    }
}
</style>