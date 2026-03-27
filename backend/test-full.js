const https = require('https');
const mysql = require('mysql2/promise');

// 数据库配置
const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'Djy.781215',
  database: 'mental_assistant'
});

// DeepSeek API配置
const DEEPSEEK_API_KEY = 'sk-69a0d2bc2d0e48b99966756ea799a34f';

// 创建会话
async function createSession() {
    console.log("=== 创建会话 ===");
    try {
        const [result] = await db.query(
            "INSERT INTO chat_sessions (user_id) VALUES (?)",
            [1]
        );
        console.log("会话创建成功，sessionId:", result.insertId);
        return result.insertId;
    } catch (e) {
        console.error("创建会话失败:", e.message);
        throw e;
    }
}

// 发送消息
async function sendMessage(sessionId, content) {
    console.log(`=== 发送消息 (sessionId: ${sessionId}) ===`);
    console.log("用户消息:", content);
    
    try {
        // 1. 保存用户消息
        await db.query(
            "INSERT INTO chat_messages (session_id, content, role) VALUES (?, ?, 'user')",
            [sessionId, content]
        );
        console.log("用户消息已保存");

        // 2. 获取历史消息
        const [historyRows] = await db.query(
            "SELECT role, content FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC",
            [sessionId]
        );
        console.log("历史消息数量:", historyRows.length);

        // 3. 构建请求
        const messages = [
            { role: "system", content: "你是专业温暖的心理健康助手，只回答心理健康相关内容，共情、安全、治愈。" },
            ...historyRows.map(row => ({ role: row.role, content: row.content }))
        ];

        const postData = JSON.stringify({
            model: "deepseek-chat",
            messages: messages,
            temperature: 0.7,
            max_tokens: 1000
        });

        console.log("请求数据:", postData);

        // 4. 调用DeepSeek API
        let aiReply;
        try {
            const options = {
                hostname: 'api.deepseek.com',
                path: '/chat/completions',
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${DEEPSEEK_API_KEY.trim()}`,
                    'Content-Type': 'application/json'
                },
                timeout: 30000
            };

            aiReply = await new Promise((resolve, reject) => {
                const req = https.request(options, (res) => {
                    console.log('API响应状态码:', res.statusCode);
                    console.log('API响应头:', JSON.stringify(res.headers));
                    
                    let data = '';
                    res.on('data', (chunk) => {
                        data += chunk;
                    });
                    
                    res.on('end', () => {
                        console.log('API响应内容:', data);
                        
                        if (res.statusCode === 200) {
                            try {
                                const result = JSON.parse(data);
                                if (result.choices && result.choices.length > 0 && result.choices[0].message) {
                                    resolve(result.choices[0].message.content);
                                } else {
                                    reject(new Error("API返回格式异常: 没有找到choices"));
                                }
                            } catch (e) {
                                reject(new Error(`JSON解析失败: ${e.message}`));
                            }
                        } else {
                            reject(new Error(`API请求失败 (${res.statusCode}): ${data}`));
                        }
                    });
                });

                req.on('error', (e) => {
                    console.error('网络请求错误:', e);
                    reject(e);
                });

                req.on('timeout', () => {
                    console.error('请求超时');
                    req.destroy();
                    reject(new Error('请求超时'));
                });

                req.write(postData);
                req.end();
            });

        } catch (apiErr) {
            console.error("❌ DeepSeek API调用失败:", apiErr.message);
            
            // 本地备用回复
            const fallbackReplies = {
                压力: ["压力大时可以试试深呼吸，慢慢放松～", "我们可以一起梳理让你有压力的事情"],
                焦虑: ["焦虑很正常，我在这里陪着你", "可以试着把担心的事情说出来，会轻松很多"],
                抑郁: ["感受到你的困扰，我在这里陪着你", "你的感受很重要，慢慢来"],
                失眠: ["睡前放松、不看手机，睡眠会好很多", "规律作息对睡眠非常重要"],
                伤心: ["难过的时候有人陪伴很重要", "我在这里倾听你"],
                default: ["我在这里倾听你，慢慢说～", "谢谢你愿意分享，我会一直陪着你"]
            };

            const userMessage = content.toLowerCase();
            let matchedReply = fallbackReplies.default[0];
            
            for (const [keyword, replies] of Object.entries(fallbackReplies)) {
                if (keyword !== 'default' && userMessage.includes(keyword)) {
                    matchedReply = replies[Math.floor(Math.random() * replies.length)];
                    break;
                }
            }
            
            aiReply = matchedReply;
            console.log("⚠️ 使用本地备用回复:", aiReply);
        }

        // 5. 保存AI回复
        await db.query(
            "INSERT INTO chat_messages (session_id, content, role) VALUES (?, ?, 'assistant')",
            [sessionId, aiReply]
        );
        console.log("AI回复已保存:", aiReply.substring(0, 50) + "...");

        return aiReply;

    } catch (err) {
        console.error("服务器处理错误:", err);
        throw err;
    }
}

// 测试完整流程
async function testFullFlow() {
    console.log("=== 测试完整流程开始 ===");
    
    try {
        // 测试数据库连接
        await db.getConnection();
        console.log("✅ 数据库连接成功");
        
        // 1. 创建会话
        const sessionId = await createSession();
        
        // 2. 发送消息
        const reply = await sendMessage(sessionId, "你好，我今天感觉有点焦虑");
        
        console.log("=== 测试成功 ===");
        console.log("AI回复:", reply);
        
    } catch (error) {
        console.error("=== 测试失败 ===");
        console.error("错误:", error.message);
        process.exit(1);
    } finally {
        await db.end();
    }
}

// 运行测试
testFullFlow();
