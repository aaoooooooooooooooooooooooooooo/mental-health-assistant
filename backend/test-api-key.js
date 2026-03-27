const https = require('https');

// 您的API密钥
const apiKey = 'sk-69a0d2bc2d0e48b99966756ea799a34f';

console.log('=== 开始验证API密钥 ===');
console.log('密钥长度:', apiKey.length);
console.log('密钥内容:', JSON.stringify(apiKey));
console.log('密钥是否有前后空格:', apiKey !== apiKey.trim());

// 测试不同的模型名称
const testModels = [
  "deepseek-chat",
  "deepseek-r1-chat", 
  "deepseek-r1-plus-chat"
];

async function testModel(modelName) {
  console.log(`\n=== 测试模型: ${modelName} ===`);
  
  const requestBody = {
    model: modelName,
    messages: [{ role: "user", content: "Hello" }],
    temperature: 0.7
  };

  const postData = JSON.stringify(requestBody);
  
  const options = {
    hostname: 'api.deepseek.com',
    path: '/chat/completions',
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey.trim()}`,
      'Content-Type': 'application/json',
      'Content-Length': postData.length
    }
  };

  return new Promise((resolve) => {
    const req = https.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        console.log(`状态码: ${res.statusCode}`);
        console.log(`响应: ${data}`);
        resolve({ model: modelName, status: res.statusCode, response: data });
      });
    });

    req.on('error', (e) => {
      console.error('请求错误:', e);
      resolve({ model: modelName, status: 500, response: e.message });
    });

    req.write(postData);
    req.end();
  });
}

// 测试所有模型
(async () => {
  for (const model of testModels) {
    await testModel(model);
    // 等待一下避免请求太频繁
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
})();