const axios = require('axios');

async function testAPI() {
  console.log('=== 测试修复后的API ===');
  
  try {
    const response = await axios.post('http://localhost:3000/api/messages', {
      sessionId: 1,
      content: '测试DeepSeek API调用'
    });
    
    console.log('✅ API调用成功!');
    console.log('响应:', response.data);
    
  } catch (error) {
    console.log('❌ API调用失败!');
    if (error.response) {
      console.log('状态码:', error.response.status);
      console.log('响应数据:', error.response.data);
    } else {
      console.log('错误:', error.message);
    }
  }
}

testAPI();