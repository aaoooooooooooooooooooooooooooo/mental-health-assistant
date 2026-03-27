const mysql = require('mysql2/promise');

async function cleanDatabase() {
  try {
    const db = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: 'Djy.781215',
      database: 'mental_assistant'
    });

    console.log('开始清理数据库中的异常数据...');
    
    // 删除所有包含问号的异常数据
    const [result1] = await db.query(
      "DELETE FROM chat_messages WHERE content LIKE '%?%'"
    );
    console.log('删除了', result1.affectedRows, '条包含问号的异常数据');

    // 检查剩余数据
    const [rows] = await db.query('SELECT COUNT(*) as count FROM chat_messages');
    console.log('清理后剩余消息数:', rows[0].count);

    // 显示最近几条正常数据
    const [messages] = await db.query('SELECT id, role, content FROM chat_messages ORDER BY id DESC LIMIT 10');
    console.log('最近10条正常消息:', messages);

    await db.end();
    console.log('数据库清理完成！');
    
  } catch (error) {
    console.error('清理数据库时出错:', error);
  }
}

cleanDatabase();