# 心理健康AI助手后端服务

## 项目结构
```
backend/
├── config/
│   └── database.js          # 数据库连接配置
├── controllers/
│   ├── authController.js    # 认证相关控制器
│   ├── sessionController.js # 会话相关控制器
│   └── messageController.js # 消息相关控制器
├── middleware/
│   └── auth.js              # JWT认证中间件
├── routes/
│   ├── auth.js              # 认证路由
│   ├── sessions.js          # 会话路由
│   └── messages.js          # 消息路由
├── .env                     # 环境变量配置
├── package.json             # 项目依赖
├── server.js                # 服务器入口文件
└── README.md               # 项目说明
```

## 安装依赖

由于PowerShell执行策略限制，需要手动安装依赖：

1. 打开命令提示符（CMD）
2. 切换到backend目录：
   ```bash
   cd D:\心理健康助手\backend
   ```
3. 安装依赖：
   ```bash
   npm install
   ```

## 配置环境变量

编辑 `.env` 文件，配置数据库连接信息：

```
# 数据库配置
DB_HOST=localhost
DB_USER=assistant_app
DB_PASSWORD=AppPassword123!
DB_NAME=mental_assistant
DB_PORT=3306

# JWT配置
JWT_SECRET=your_jwt_secret_key_here
```

## 启动服务

在CMD中运行：

```bash
node server.js
```

服务启动后，API地址为：http://localhost:3000

## API接口说明

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录

### 会话接口
- `GET /api/sessions` - 获取会话列表
- `POST /api/sessions` - 创建新会话
- `GET /api/sessions/:id` - 获取会话详情
- `PUT /api/sessions/:id` - 更新会话

### 消息接口
- `GET /api/messages/session/:sessionId` - 获取会话消息
- `POST /api/messages` - 发送消息

## 测试API

### 1. 注册用户
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","age":25,"gender":"男"}'
```

### 2. 用户登录
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser"}'
```

### 3. 创建会话
```bash
curl -X POST http://localhost:3000/api/sessions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"mood_before":"neutral"}'
```

### 4. 发送消息
```bash
curl -X POST http://localhost:3000/api/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"session_id":1,"content":"我最近感觉压力很大"}'
```

### 5. 获取消息历史
```bash
curl -X GET http://localhost:3000/api/messages/session/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 健康检查

访问：http://localhost:3000/api/health

## 注意事项

1. 确保MySQL服务正在运行
2. 确保数据库 `mental_assistant` 已创建
3. 确保数据库用户 `assistant_app` 有正确的权限
4. JWT密钥需要在 `.env` 文件中配置