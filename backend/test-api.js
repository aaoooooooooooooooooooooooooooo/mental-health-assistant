const https = require('https');

const API_KEY = 'sk-69a0d2bc2d0e48b99966756ea799a34f';
const postData = JSON.stringify({
  model: "deepseek-chat",
  messages: [
    { role: "system", content: "你是心理健康助手" },
    { role: "user", content: "你好" }
  ],
  temperature: 0.7,
  max_tokens: 1000
});

console.log("=== 开始测试 DeepSeek API ===");
console.log("API Key长度:", API_KEY.length);
console.log("请求数据:", postData);

const options = {
  hostname: 'api.deepseek.com',
  path: '/chat/completions',
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${API_KEY}`,
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  },
  timeout: 30000
};

const req = https.request(options, (res) => {
  console.log('状态码:', res.statusCode);
  console.log('响应头:', JSON.stringify(res.headers));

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
        }
      } catch (error) {
        console.error('解析失败:', error.message);
      }
    } else {
      console.error('请求失败');
    }
  });
});

req.on('error', (e) => {
  console.error('请求错误:', e);
  console.error('错误堆栈:', e.stack);
});

req.on('timeout', () => {
  console.error('请求超时');
  req.destroy();
});

req.write(postData);
req.end();
console.log("HTTP请求已发送");
