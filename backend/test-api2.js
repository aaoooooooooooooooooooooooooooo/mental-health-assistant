const https = require('https');

// 测试函数：直接测试DeepSeek API
async function testDeepSeekAPI() {
    console.log("=== DeepSeek API 测试开始 ===");
    
    const API_KEY = 'sk-69a0d2bc2d0e48b99966756ea799a34f';
    console.log("使用的API Key:", API_KEY);
    console.log("API Key长度:", API_KEY.length);
    
    const postData = JSON.stringify({
        model: "deepseek-chat",
        messages: [
            { role: "system", content: "你是专业温暖的心理健康助手" },
            { role: "user", content: "你好，我今天感觉有点焦虑" }
        ],
        temperature: 0.7,
        max_tokens: 1000
    });
    
    console.log("请求数据:", postData);
    
    const options = {
        hostname: 'api.deepseek.com',
        path: '/chat/completions',
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${API_KEY.trim()}`,
            'Content-Type': 'application/json'
        },
        timeout: 30000
    };
    
    return new Promise((resolve, reject) => {
        const req = https.request(options, (res) => {
            console.log('=== 响应信息 ===');
            console.log('状态码:', res.statusCode);
            console.log('响应头:', JSON.stringify(res.headers, null, 2));
            
            let data = '';
            res.on('data', (chunk) => {
                data += chunk;
                console.log('收到数据块，长度:', chunk.length);
            });
            
            res.on('end', () => {
                console.log('响应完整接收，总长度:', data.length);
                console.log('响应体:', data);
                
                if (res.statusCode === 200) {
                    try {
                        const result = JSON.parse(data);
                        console.log('解析成功:', JSON.stringify(result, null, 2));
                        if (result.choices?.[0]?.message?.content) {
                            console.log('AI回复:', result.choices[0].message.content);
                            resolve(result.choices[0].message.content);
                        } else {
                            reject(new Error("API返回格式异常: 没有找到choices"));
                        }
                    } catch (error) {
                        reject(new Error(`JSON解析失败: ${error.message}`));
                    }
                } else {
                    reject(new Error(`API请求失败 (${res.statusCode}): ${data}`));
                }
            });
        });
        
        req.on('error', (e) => {
            console.error('请求错误:', e);
            console.error('错误堆栈:', e.stack);
            reject(e);
        });
        
        req.on('timeout', () => {
            console.error('请求超时');
            req.destroy();
            reject(new Error('请求超时'));
        });
        
        req.write(postData);
        req.end();
        console.log("HTTP请求已发送");
    });
}

// 运行测试
testDeepSeekAPI()
    .then(reply => {
        console.log("=== 测试成功 ===");
        console.log("AI回复:", reply);
    })
    .catch(error => {
        console.error("=== 测试失败 ===");
        console.error("错误:", error.message);
        process.exit(1);
    });
