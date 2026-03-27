# 心理健康AI助手 - 前端项目

## 📋 项目介绍

这是一个基于Vue 3 + Element Plus开发的心理健康AI助手前端应用。该应用提供情绪追踪、AI对话、数据分析等功能，帮助用户管理心理健康。

## ✨ 主要功能特性

### 1. 用户认证系统
- 登录/注册功能
- JWT Token认证
- 用户状态管理

### 2. 情绪追踪系统
- 每日情绪记录
- 情绪日历视图
- 情绪趋势分析
- 情绪统计可视化

### 3. AI对话助手
- 实时对话界面
- 消息历史记录
- AI智能回复

### 4. 数据分析中心
- 多维度数据展示
- 时间范围筛选（周/月/年）
- 数据可视化图表

### 5. 自助工具
- 呼吸放松练习
- 多种呼吸方法选择
- 白噪音播放

### 6. 文章管理
- 富文本编辑器
- 图片上传功能
- 文章分类管理

### 7. 个人中心
- 用户信息展示和编辑
- 资料管理

## 🛠️ 技术栈

- **前端框架**: Vue 3 (Composition API)
- **构建工具**: Vite
- **UI组件库**: Element Plus
- **状态管理**: Pinia
- **路由管理**: Vue Router
- **HTTP客户端**: Axios
- **富文本编辑器**: wangEditor
- **数据可视化**: ECharts
- **样式预处理器**: SCSS

## 📂 项目结构

```
src/
├── api/             # API接口定义
├── assets/          # 静态资源（图片等）
├── components/      # 通用组件
├── config/          # 配置文件
├── mock/            # Mock数据
├── router/          # 路由配置
├── stores/          # Pinia状态管理
├── utils/           # 工具函数
├── views/           # 页面组件
│   ├── analytics/   # 数据分析
│   ├── auth/        # 认证相关
│   ├── chat/        # AI对话
│   ├── emotion/     # 情绪追踪
│   ├── profile/     # 个人中心
│   └── tools/       # 自助工具
├── App.vue          # 根组件
├── main.js          # 应用入口
└── style.css        # 全局样式
```

## 🚀 快速开始

### 环境要求

- Node.js >= 16.x
- npm 或 yarn

### 安装依赖

```bash
# 进入项目目录
cd code/ai-vue

# 安装依赖
npm install
```

### 运行开发服务器

```bash
npm run dev
```

开发服务器启动后，访问 http://localhost:5173

### 构建生产版本

```bash
npm run build
```

构建产物将生成在 `dist` 目录下。

### 预览生产版本

```bash
npm run preview
```

## 📖 使用说明

### 登录和注册

1. 访问首页，点击右上角"登录/注册"按钮
2. 选择登录或注册
3. 输入邮箱/手机号和密码
4. 登录成功后自动跳转到首页

### 情绪追踪

1. 点击侧边栏"情绪追踪"菜单
2. 在今日情绪记录区域选择当前情绪
3. 添加相关标签（可选）
4. 输入日记内容（可选）
5. 点击"保存记录"按钮

### AI对话

1. 点击侧边栏"AI聊天"菜单
2. 在输入框中输入问题或对话内容
3. 点击发送按钮
4. 等待AI回复
5. 可以清空或保存对话记录

### 数据分析

1. 点击侧边栏"数据中心"菜单
2. 选择时间范围（本周/本月/本年）
3. 查看情绪记录和对话统计数据

### 自助工具

1. 点击侧边栏"自助工具"菜单
2. 选择呼吸放松练习或其他工具
3. 按照提示进行操作

## 🎯 核心功能模块说明

### 1. 情绪追踪模块 (EmotionTracker.vue)

该模块允许用户记录每日情绪状态，包含：
- 情绪选择（开心、平静、难过、生气、焦虑、兴奋）
- 情绪标签（工作、学习、家庭、朋友等）
- 日记输入功能
- 情绪日历视图
- 情绪趋势分析图表

### 2. AI对话模块 (Chat.vue)

提供与AI助手的实时对话功能：
- 消息发送和接收
- 用户/AI角色区分
- 消息重试和保存功能
- 消息历史记录

### 3. 数据分析模块 (DataAnalytics.vue)

展示用户的心理健康数据：
- 情绪记录统计
- 对话会话统计
- 时间范围筛选
- 数据可视化图表

### 4. 放松练习模块 (RelaxExercise.vue)

提供呼吸放松练习：
- 4-7-8呼吸法
- 4-4-4呼吸法
- 箱式呼吸
- 白噪音播放功能

## 🔧 配置说明

### 环境变量

项目支持通过环境变量配置API地址等参数：

```bash
# 创建 .env 文件
VITE_API_BASE_URL=http://localhost:3000/api
```

### 路由配置

路由配置文件位于 `src/router/index.js`，定义了应用的所有页面路由。

### 状态管理

状态管理使用Pinia，配置文件位于 `src/stores/` 目录：
- `auth.js` - 用户认证状态
- `admin.js` - 管理员状态
- `layout.js` - 布局状态

## 🤝 贡献指南

1. Fork 本仓库
2. 创建你的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交你的更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开一个 Pull Request

## 📝 常见问题

### Q: 为什么页面显示白屏？

A: 请检查以下几点：
- 是否正确安装了依赖（`npm install`）
- 开发服务器是否正常运行（`npm run dev`）
- 浏览器控制台是否有错误信息

### Q: 登录失败怎么办？

A: 请检查：
- 用户名和密码是否正确
- 网络连接是否正常
- API服务是否运行

### Q: 如何修改API地址？

A: 在 `src/utils/request.js` 文件中修改 `baseURL` 配置。

### Q: 如何添加新的页面？

A: 步骤：
1. 在 `src/views/` 目录下创建新的Vue组件
2. 在 `src/router/index.js` 中添加路由配置
3. 在 `src/views/MainLayout.vue` 的 `routes` 数组中添加菜单项

## 📄 许可证

本项目采用 MIT 许可证。

## 🙏 致谢

感谢以下开源项目：
- Vue 3
- Element Plus
- Pinia
- Vue Router
- Axios
- wangEditor
- ECharts

---

**注意**：这是一个前端项目，需要配合后端API服务才能完整运行。
