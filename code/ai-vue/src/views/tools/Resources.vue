<template>
  <div class="knowledge-container">
    <!-- 头部区域 -->
    <div class="header-section">
      <div class="header-content">
        <h2>知识库</h2>
      </div>
    </div>
    
    <!-- 内容区域 -->
    <div class="content">
      <!-- 推荐部分 -->
      <div class="recommend-section">
        <div class="section-title">
          <span>推荐阅读</span>
        </div>
        <div class="recommend-list">
          <div 
            v-for="resource in recommendedResources" 
            :key="resource.id"
            class="recommend-item"
            @click="openResource(resource)"
          >
            <h4>{{ resource.title }}</h4>
            <div class="read-count">
              <span>阅读量：{{ resource.readCount || 0 }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 文章列表 -->
      <div class="article-list">
        <!-- 搜索和筛选 -->
        <div class="search-filter">
          <el-input
            v-model="searchQuery"
            placeholder="搜索资源..."
            clearable
            @input="filterResources"
          >
            <template #append>
              <el-button type="primary">搜索</el-button>
            </template>
          </el-input>
          
          <el-select 
            v-model="selectedCategory" 
            placeholder="选择分类" 
            clearable
            @change="filterResources"
          >
            <el-option label="全部" value="" />
            <el-option label="文章" value="article" />
            <el-option label="视频" value="video" />
            <el-option label="音频" value="audio" />
            <el-option label="热线" value="hotline" />
          </el-select>
        </div>
        
        <!-- 资源列表 -->
        <div 
          v-for="resource in filteredResources" 
          :key="resource.id"
          class="article-item"
          @click="openResource(resource)"
        >
          <div class="resource-icon" :class="resource.type">
            <el-icon><component :is="getIcon(resource.type)" /></el-icon>
          </div>
          <div class="info">
            <div class="title">
              <h4>{{ resource.title }}</h4>
            </div>
            <p class="resource-summary">{{ resource.summary }}</p>
            <div class="resource-meta">
              <span class="resource-category">{{ resource.category }}</span>
              <span class="resource-date">{{ resource.date }}</span>
            </div>
          </div>
        </div>
        
        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            layout="prev, pager, next"
            :total="filteredResources.length"
            :page-size="10"
          />
        </div>
      </div>
    </div>
    
    <!-- 资源详情对话框 -->
    <el-dialog
      v-model="showResourceDialog"
      :title="selectedResource?.title"
      width="80%"
      top="5vh"
    >
      <div v-if="selectedResource">
        <div v-if="selectedResource.type === 'article'" class="dialog-article">
          <div v-html="selectedResource.content"></div>
        </div>
        
        <div v-else-if="selectedResource.type === 'video'" class="dialog-video">
          <el-video 
            :src="selectedResource.url"
            controls
            width="100%"
            height="480"
          />
        </div>
        
        <div v-else-if="selectedResource.type === 'audio'" class="dialog-audio">
          <el-audio 
            :src="selectedResource.url"
            controls
          />
        </div>
        
        <div v-else-if="selectedResource.type === 'hotline'" class="dialog-hotline">
          <div class="hotline-info">
            <div class="hotline-item">
              <span class="hotline-label">热线电话：</span>
              <span class="hotline-value">{{ selectedResource.phone }}</span>
            </div>
            <div class="hotline-item">
              <span class="hotline-label">服务时间：</span>
              <span class="hotline-value">{{ selectedResource.serviceHours }}</span>
            </div>
            <div class="hotline-item">
              <span class="hotline-label">服务范围：</span>
              <span class="hotline-value">{{ selectedResource.serviceArea }}</span>
            </div>
            <div class="hotline-item">
              <span class="hotline-label">服务内容：</span>
              <span class="hotline-value">{{ selectedResource.serviceContent }}</span>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'


// 搜索和筛选
const searchQuery = ref('')
const selectedCategory = ref('')
const expandedResourceId = ref(null)
const showResourceDialog = ref(false)
const selectedResource = ref(null)

// 资源分类
const categories = ref([
  {
    id: 'mental-health',
    name: '心理健康文章',
    resources: [
      {
        id: 1,
        type: 'article',
        title: '如何应对压力和焦虑',
        summary: '本文介绍了有效的压力管理方法和焦虑缓解技巧，帮助您在日常生活中保持心理健康。',
        category: '心理健康',
        date: '2024-01-15',
        content: `
          <h4>压力管理的重要性</h4>
          <p>压力是现代生活中不可避免的一部分，但长期的压力会对身心健康造成负面影响。学会有效地管理压力对于维持良好的心理状态至关重要。</p>
          
          <h4>有效的压力管理方法</h4>
          <ol>
            <li><strong>深呼吸练习：</strong>4-7-8呼吸法是一种简单有效的放松技巧，通过控制呼吸节奏来缓解紧张情绪。</li>
            <li><strong>正念冥想：</strong>通过专注于当下，观察自己的思维和感受，可以帮助您更好地应对压力。</li>
            <li><strong>体育锻炼：</strong>运动可以释放内啡肽，改善情绪，减轻压力。</li>
            <li><strong>时间管理：</strong>合理安排时间，避免过度承诺，可以减少压力源。</li>
            <li><strong>社交支持：</strong>与亲友交流，分享感受，可以获得情感支持。</li>
          </ol>
          
          <h4>焦虑缓解技巧</h4>
          <p>当感到焦虑时，可以尝试以下方法：</p>
          <ul>
            <li>练习渐进式肌肉放松</li>
            <li>进行自我对话，挑战消极思维</li>
            <li>保持规律的作息和饮食习惯</li>
            <li>寻求专业心理咨询师的帮助</li>
          </ul>
        `
      },
      {
        id: 2,
        type: 'article',
        title: '睡眠质量对心理健康的影响',
        summary: '良好的睡眠对于维持心理健康至关重要，本文探讨了睡眠与心理健康的关系以及改善睡眠质量的方法。',
        category: '睡眠健康',
        date: '2024-01-10',
        content: `
          <h4>睡眠与心理健康的关系</h4>
          <p>睡眠不仅影响身体健康，也对心理健康有着深远的影响。充足的睡眠可以帮助调节情绪，改善记忆力，增强免疫力。</p>
          
          <h4>睡眠不足的影响</h4>
          <ul>
            <li>情绪波动增加</li>
            <li>注意力不集中</li>
            <li>记忆力下降</li>
            <li>增加焦虑和抑郁风险</li>
          </ul>
          
          <h4>改善睡眠质量的方法</h4>
          <ol>
            <li><strong>建立规律的睡眠时间表：</strong>每天在同一时间上床睡觉和起床。</li>
            <li><strong>创造舒适的睡眠环境：</strong>保持卧室安静、黑暗、凉爽。</li>
            <li><strong>避免睡前使用电子设备：</strong>屏幕发出的蓝光会影响褪黑素的分泌。</li>
            <li><strong>避免咖啡因和酒精：</strong>睡前几小时内避免摄入咖啡因和酒精。</li>
            <li><strong>进行放松活动：</strong>睡前可以进行阅读、冥想或温水浴。</li>
          </ol>
        `
      }
    ]
  },
  {
    id: 'relaxation',
    name: '放松技巧视频',
    resources: [
      {
        id: 3,
        type: 'video',
        title: '10分钟正念冥想引导',
        summary: '跟随专业冥想导师进行10分钟的正念冥想，帮助您放松身心，减轻压力。',
        category: '冥想',
        date: '2024-01-12',
        url: 'https://example.com/meditation-video.mp4'
      },
      {
        id: 4,
        type: 'video',
        title: '呼吸训练指导',
        summary: '学习正确的呼吸方法，通过呼吸练习来缓解焦虑和压力。',
        category: '呼吸训练',
        date: '2024-01-08',
        url: 'https://example.com/breathing-video.mp4'
      }
    ]
  },
  {
    id: 'audio-resources',
    name: '放松音频资源',
    resources: [
      {
        id: 5,
        type: 'audio',
        title: '白噪音：雨声',
        summary: '舒缓的雨声白噪音，帮助您放松身心，改善睡眠质量。',
        category: '白噪音',
        date: '2024-01-14',
        url: 'https://example.com/rain-sound.mp3'
      },
      {
        id: 6,
        type: 'audio',
        title: '冥想音乐：森林之声',
        summary: '自然的森林声音，配合轻柔的背景音乐，营造宁静的冥想环境。',
        category: '冥想音乐',
        date: '2024-01-09',
        url: 'https://example.com/forest-sound.mp3'
      }
    ]
  },
  {
    id: 'crisis',
    name: '危机热线信息',
    resources: [
      {
        id: 7,
        type: 'hotline',
        title: '全国心理援助热线',
        summary: '提供24小时心理援助服务，帮助您应对心理危机。',
        category: '危机干预',
        date: '2024-01-01',
        phone: '400-161-9995',
        serviceHours: '24小时',
        serviceArea: '全国',
        serviceContent: '心理健康咨询、危机干预、心理支持'
      },
      {
        id: 8,
        type: 'hotline',
        title: '青少年心理援助热线',
        summary: '专门为青少年提供心理健康支持和咨询服务。',
        category: '青少年服务',
        date: '2024-01-01',
        phone: '12355',
        serviceHours: '9:00-21:00',
        serviceArea: '全国',
        serviceContent: '青少年心理健康咨询、成长指导'
      }
    ]
  }
])

// 获取图标
const getIcon = (type) => {
  switch (type) {
    case 'article': return 'Document'
    case 'video': return 'VideoPlay'
    case 'audio': return 'Headset'
    case 'hotline': return 'Phone'
    default: return 'Document'
  }
}

// 推荐资源（取前3个文章）
const recommendedResources = computed(() => {
  const allArticles = []
  categories.value.forEach(category => {
    allArticles.push(...category.resources.filter(r => r.type === 'article'))
  })
  return allArticles.slice(0, 3).map(r => ({ ...r, readCount: Math.floor(Math.random() * 1000) }))
})

// 过滤资源
const filteredResources = computed(() => {
  const allResources = []
  categories.value.forEach(category => {
    allResources.push(...category.resources)
  })
  
  return allResources.filter(resource => {
    const matchesSearch = !searchQuery.value || 
      resource.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      resource.summary.toLowerCase().includes(searchQuery.value.toLowerCase())
    
    const matchesCategory = !selectedCategory.value || resource.type === selectedCategory.value
    
    return matchesSearch && matchesCategory
  })
})

// 打开资源详情
const openResource = (resource) => {
  selectedResource.value = resource
  showResourceDialog.value = true
}

// 组件挂载
onMounted(() => {
  // 可以在这里加载更多资源
})
</script>

<style scoped lang="scss">
.knowledge-container {
  background: linear-gradient(135deg, #fafbfc 0%, #f7f9fc 50%, #f2f6fa 100%);
  
  .flex-box {
    display: flex;
    align-items: center;
    span {
      margin-left: 10px;
    }
  }
  
  .header-section {
    background: linear-gradient(135deg, #f59e0b 0%, #8b5cf6 100%);
    color: white;
    padding: 48px;
    
    .header-content {
      display: flex;
      align-items: center;
      gap: 12px;
    }
  }
  
  .content {
    display: flex;
    gap: 20px;
    margin: 0 auto;
    width: 1200px;
    padding: 20px;
    
    .recommend-section {
      width: 280px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
      padding: 15px;
      height: 400px;
      
      .section-title {
        font-size: 12px;
        font-weight: 600;
        color: #374151;
        margin-bottom: 10px;
        display: flex;
        align-items: center;
        gap: 5px;
      }
      
      .recommend-list {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        
        .recommend-item {
          border-left: 4px solid #f59e0b;
          padding-left: 10px;
          cursor: pointer;
          
          h4 {
            margin: 0;
            font-size: 14px;
            font-weight: 500;
            color: #374151;
          }
          
          .read-count {
            margin-top: 15px;
            font-size: 12px;
            color: #6b7280;
            display: flex;
            align-items: center;
            gap: 10px;
          }
        }
      }
    }
    
    .article-list {
      flex: 1;
      
      .search-filter {
        display: flex;
        gap: 16px;
        margin-bottom: 20px;
        
        .el-input {
          flex: 1;
        }
        
        .el-select {
          width: 150px;
        }
      }
      
      .article-item {
        background: white;
        border-radius: 12px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
        padding: 15px;
        margin-bottom: 20px;
        display: flex;
        cursor: pointer;
        transition: all 0.3s ease;
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        
        .resource-icon {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          flex-shrink: 0;
          
          &.article {
            background: #ecf5ff;
            color: #409eff;
          }
          
          &.video {
            background: #fff7e6;
            color: #e6a23c;
          }
          
          &.audio {
            background: #f0f9eb;
            color: #67c23a;
          }
          
          &.hotline {
            background: #fef0f0;
            color: #f56c6c;
          }
        }
        
        .info {
          margin-left: 20px;
          flex: 1;
          
          .title {
            display: flex;
            align-items: center;
            gap: 10px;
            
            h4 {
              margin: 0 0 8px 0;
              font-size: 16px;
              font-weight: 600;
              color: #374151;
            }
          }
          
          .resource-summary {
            margin: 0 0 8px 0;
            font-size: 14px;
            color: #666;
            line-height: 1.5;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
          
          .resource-meta {
            display: flex;
            gap: 16px;
            font-size: 12px;
            color: #909399;
            
            .resource-category {
              background: #f5f7fa;
              padding: 2px 8px;
              border-radius: 10px;
            }
          }
        }
      }
    }
  }
  
  .pagination-wrapper {
    display: flex;
    justify-content: center;
    padding-bottom: 30px;
  }
}

/* 对话框样式 */
.dialog-article {
  max-height: 60vh;
  overflow-y: auto;
  padding: 20px;
  line-height: 1.6;
  color: #666;
  
  h4 {
    margin: 16px 0 8px 0;
    font-size: 16px;
    font-weight: 600;
    color: #333;
  }
  
  p {
    margin: 8px 0;
  }
  
  ol, ul {
    padding-left: 20px;
    margin: 8px 0;
    
    li {
      margin-bottom: 4px;
    }
  }
}

.dialog-video, .dialog-audio {
  display: flex;
  justify-content: center;
  padding: 20px;
}

.dialog-hotline {
  padding: 20px;
  
  .hotline-info {
    .hotline-item {
      margin-bottom: 16px;
      
      .hotline-label {
        font-weight: 600;
        margin-right: 12px;
        display: inline-block;
        width: 80px;
      }
      
      .hotline-value {
        color: #666;
      }
    }
  }
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .knowledge-container .content {
    width: 100%;
    flex-direction: column;
    
    .recommend-section {
      width: 100%;
      height: auto;
    }
  }
}

@media (max-width: 768px) {
  .knowledge-container .content .article-list .search-filter {
    flex-direction: column;
    
    .el-select {
      width: 100%;
    }
  }
  
  .knowledge-container .content .article-list .article-item {
    flex-direction: column;
    align-items: flex-start;
    
    .resource-icon {
      margin-bottom: 12px;
    }
    
    .info {
      margin-left: 0;
    }
  }
}
</style>