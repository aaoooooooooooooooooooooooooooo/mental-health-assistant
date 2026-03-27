// Mock数据文件
// 用于模拟后端API返回的数据

// 数据分析 - Dashboard数据
export const dashboardMockData = {
    statistics: {
        totalUsers: 1250,
        activeUsers: 890,
        totalArticles: 356,
        totalConsultations: 210,
        totalEmotions: 580
    },
    trendData: {
        labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
        users: [120, 190, 300, 240, 310, 280, 250],
        consultations: [80, 120, 150, 90, 180, 160, 140],
        emotions: [150, 200, 250, 180, 220, 240, 210]
    },
    categoryData: {
        labels: ['心理健康', '情感疏导', '心理咨询', '心理健康测评', '心理健康知识'],
        data: [85, 68, 52, 45, 38]
    },
    emotionData: {
        labels: ['积极', '中性', '消极'],
        data: [320, 180, 80]
    }
}

// 情感分析数据
export const emotionMockData = {
    records: [
        {
            id: 1,
            userId: 1001,
            username: '张三',
            content: '今天心情很好，工作顺利完成了！',
            emotion: 'positive',
            score: 0.85,
            createdAt: '2024-01-15 09:30:00'
        },
        {
            id: 2,
            userId: 1002,
            username: '李四',
            content: '最近压力有点大，需要调整一下心态',
            emotion: 'neutral',
            score: 0.52,
            createdAt: '2024-01-15 10:15:00'
        },
        {
            id: 3,
            userId: 1003,
            username: '王五',
            content: '今天遇到了一些挫折，感觉很沮丧',
            emotion: 'negative',
            score: 0.23,
            createdAt: '2024-01-15 11:00:00'
        },
        {
            id: 4,
            userId: 1004,
            username: '赵六',
            content: '运动后心情舒畅，感觉充满活力',
            emotion: 'positive',
            score: 0.91,
            createdAt: '2024-01-15 14:20:00'
        },
        {
            id: 5,
            userId: 1005,
            username: '孙七',
            content: '工作进展顺利，团队合作很愉快',
            emotion: 'positive',
            score: 0.88,
            createdAt: '2024-01-15 15:30:00'
        }
    ],
    total: 5,
    emotionStats: {
        positive: 3,
        neutral: 1,
        negative: 1
    }
}

// 资讯管理数据
export const consultationMockData = {
    records: [
        {
            id: 1,
            title: '心理健康的重要性',
            author: '专家',
            category: '心理健康',
            status: 'published',
            readCount: 1250,
            createdAt: '2024-01-10 08:30:00',
            updatedAt: '2024-01-10 09:00:00'
        },
        {
            id: 2,
            title: '情感疏导的方法',
            author: '医生',
            category: '情感疏导',
            status: 'published',
            readCount: 890,
            createdAt: '2024-01-09 10:15:00',
            updatedAt: '2024-01-09 10:45:00'
        },
        {
            id: 3,
            title: '心理咨询的流程',
            author: '咨询师',
            category: '心理咨询',
            status: 'draft',
            readCount: 0,
            createdAt: '2024-01-08 14:20:00',
            updatedAt: '2024-01-08 15:00:00'
        },
        {
            id: 4,
            title: '心理健康测评工具介绍',
            author: '研究员',
            category: '心理健康测评',
            status: 'published',
            readCount: 670,
            createdAt: '2024-01-07 09:30:00',
            updatedAt: '2024-01-07 10:00:00'
        },
        {
            id: 5,
            title: '如何保持良好的心理健康',
            author: '专家',
            category: '心理健康知识',
            status: 'published',
            readCount: 1450,
            createdAt: '2024-01-06 11:00:00',
            updatedAt: '2024-01-06 11:30:00'
        }
    ],
    total: 5,
    categories: [
        { id: 1, name: '心理健康' },
        { id: 2, name: '情感疏导' },
        { id: 3, name: '心理咨询' },
        { id: 4, name: '心理健康测评' },
        { id: 5, name: '心理健康知识' }
    ]
}

// 知识文章数据（已在knowledge.vue中定义）

// 用户数据
export const userMockData = {
    totalUsers: 1250,
    activeUsers: 890,
    newUsers: 120,
    userGrowth: [800, 950, 1020, 1100, 1250]
}

// 情感分析统计数据
export const emotionStatsMockData = {
    positive: 320,
    neutral: 180,
    negative: 80,
    trend: [
        { date: '2024-01-01', positive: 45, neutral: 25, negative: 10 },
        { date: '2024-01-02', positive: 50, neutral: 30, negative: 15 },
        { date: '2024-01-03', positive: 48, neutral: 28, negative: 12 },
        { date: '2024-01-04', positive: 55, neutral: 22, negative: 8 },
        { date: '2024-01-05', positive: 60, neutral: 20, negative: 5 }
    ]
}