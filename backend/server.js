const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const https = require('https');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// 数据库
const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'Djy.781215',
  database: 'mental_assistant',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// =========================
// DeepSeek AI 配置
// =========================
const DEEPSEEK_API_KEY = 'sk-69a0d2bc2d0e48b99966756ea799a34f';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions';

// 增加启动时的 API Key 校验
if (!DEEPSEEK_API_KEY || DEEPSEEK_API_KEY.trim() === '') {
  console.error('❌ 致命错误：未配置 DeepSeek API Key');
  process.exit(1); // 直接退出进程，避免启动无效服务
}

// 创建会话
app.post("/api/messages/session", async (req, res) => {
  try {
    const [result] = await db.query(
      "INSERT INTO chat_sessions (user_id) VALUES (?)",
      [req.body.userId || 1]
    );
    res.json({ sessionId: result.insertId });
  } catch (e) {
    res.status(500).json({ error: "创建会话失败" });
  }
});

// 获取聊天记录
app.get("/api/messages/:sessionId", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC",
      [req.params.sessionId]
    );
    res.json(rows);
  } catch (e) {
    res.json([]);
  }
});

// 发送消息 + AI 回复
app.post("/api/messages", async (req, res) => {
  try {
    const { sessionId, content } = req.body;
    if (!sessionId || !content) {
      return res.status(400).json({ error: "缺少参数" });
    }

    console.log("=== 开始处理消息 ===");
    console.log("用户消息:", content);

    // 1. 保存用户消息
    await db.query(
      "INSERT INTO chat_messages (session_id, content, role) VALUES (?, ?, 'user')",
      [sessionId, content]
    );

    // 2. 获取历史消息
    const [historyRows] = await db.query(
      "SELECT role, content FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC",
      [sessionId]
    );

    // 3. 构建请求
    const historyMessages = historyRows.map(row => ({ role: row.role, content: row.content }));
    const maxContextCount = 15;
    const limitedMessages = historyMessages.slice(-maxContextCount);
    
    const messages = [
      { role: "system", content: "你是专业温暖的心理健康助手，只回答心理健康相关内容，共情、安全、治愈。" },
      ...limitedMessages
    ];

    const postData = JSON.stringify({
      model: "deepseek-chat", // 使用正确的模型名称
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000
    });

    // 关键修复：使用 Buffer 计算真实字节长度
    const contentLength = Buffer.byteLength(postData, 'utf8');

    let aiReply;

    try {
      const options = {
        hostname: 'api.deepseek.com',
        path: '/chat/completions',
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${DEEPSEEK_API_KEY.trim()}`,
          'Content-Type': 'application/json',
          'Content-Length': contentLength
        },
        timeout: 30000
      };

      aiReply = await new Promise((resolve, reject) => {
        const request = https.request(options, (response) => {
          let data = '';
          
          response.on('data', (chunk) => data += chunk);
          
          response.on('end', () => {
            // 【关键修改】无论状态码是多少，都先打印完整响应，方便调试
            console.log(`API 响应状态码: ${response.statusCode}`);
            console.log(`API 原始响应内容: ${data}`);

            if (response.statusCode === 200) {
              try {
                const result = JSON.parse(data);
                if (result.choices && result.choices.length > 0 && result.choices[0].message) {
                  resolve(result.choices[0].message.content);
                } else {
                  reject(new Error("API 返回格式异常: 没有找到 choices"));
                }
              } catch (parseErr) {
                // 如果解析失败，也走备用逻辑
                reject(new Error(`API 响应格式错误，非 JSON: ${data}`));
              }
            } else {
              // 这里会捕获 401, 402, 403, 500 等错误
              reject(new Error(`API 请求失败 (${response.statusCode}): ${data}`));
            }
          });
        });

        request.on('error', (e) => reject(e));
        request.on('timeout', () => {
          request.destroy();
          reject(new Error('请求超时'));
        });

        request.write(postData);
        request.end();
      });

    } catch (apiErr) {
      console.error("❌ DeepSeek API 调用失败，详细错误信息:");
      console.error(apiErr.message);
      // 如果 apiErr.message 包含 "401" 或 "Invalid API key"，那就是 Key 的问题
      
      // --- 备用回复逻辑保持不变 ---
      const fallbackReplies = {
        压力: ["压力大时可以试试深呼吸，慢慢放松～", "我们可以一起梳理让你有压力的事情"],
        焦虑: ["焦虑很正常，我在这里陪着你", "可以试着把担心的事情说出来，会轻松很多"],
        抑郁: ["感受到你的困扰，我在这里陪着你", "你的感受很重要，慢慢来"],
        失眠: ["睡前放松、不看手机，睡眠会好很多", "规律作息对睡眠非常重要"],
        伤心: ["难过的时候有人陪伴很重要", "我在这里倾听你"],
        default: ["我在这里倾听你，慢慢说～", "谢谢你愿意分享，我会一直陪着你"]
      };

      // 查找匹配的关键词
      const userMessage = content.toLowerCase();
      let matchedReply = fallbackReplies.default[0];
      let matchedKeyword = 'default';
      
      for (const [keyword, replies] of Object.entries(fallbackReplies)) {
        if (keyword !== 'default' && userMessage.includes(keyword)) {
          matchedReply = replies[Math.floor(Math.random() * replies.length)];
          matchedKeyword = keyword;
          break;
        }
      }
      
      aiReply = matchedReply;
      console.log("⚠️ 已切换至本地备用回复，匹配关键词:", matchedKeyword, "回复:", aiReply);
    }

    // 4. 保存并返回
    await db.query(
      "INSERT INTO chat_messages (session_id, content, role) VALUES (?, ?, 'assistant')",
      [sessionId, aiReply]
    );

    res.json({ success: true, reply: aiReply });

  } catch (err) {
    console.error("服务器内部错误:", err);
    res.status(500).json({ success: false, error: "服务器错误", message: err.message });
  }
});

app.listen(port, async () => {
  try {
    // 测试数据库连接
    const [rows] = await db.query('SELECT 1');
    console.log("✅ 数据库连接成功");
  } catch (error) {
    console.error("❌ 数据库连接失败:", error.message);
  }
  
  console.log("✅ 服务器运行在 http://localhost:3000");
  console.log("✅ AI 对话 + 上下文记忆 已开启");
});