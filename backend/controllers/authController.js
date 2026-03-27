const { pool } = require('../config/database');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  try {
    const { username, email, age, gender } = req.body;

    if (!username || !email) {
      return res.status(400).json({ error: '用户名和邮箱不能为空' });
    }

    // 检查用户名是否已存在
    const [existingUser] = await pool.query(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );

    if (existingUser.length > 0) {
      return res.status(400).json({ error: '用户名或邮箱已存在' });
    }

    // 创建用户
    const [result] = await pool.query(
      'INSERT INTO users (username, email, age, gender) VALUES (?, ?, ?, ?)',
      [username, email, age, gender]
    );

    const userId = result.insertId;

    // 生成JWT token
    const token = jwt.sign(
      { userId, username, email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.status(201).json({
      success: true,
      message: '注册成功',
      token,
      user: {
        id: userId,
        username,
        email,
        age,
        gender
      }
    });
  } catch (error) {
    console.error('注册失败:', error);
    res.status(500).json({ error: '注册失败，请稍后重试' });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, email } = req.body;

    if (!username && !email) {
      return res.status(400).json({ error: '请输入用户名或邮箱' });
    }

    // 查找用户
    const [users] = await pool.query(
      'SELECT * FROM users WHERE username = ? OR email = ?',
      [username || '', email || '']
    );

    if (users.length === 0) {
      return res.status(401).json({ error: '用户不存在' });
    }

    const user = users[0];

    // 更新最后登录时间
    await pool.query(
      'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?',
      [user.id]
    );

    // 生成JWT token
    const token = jwt.sign(
      { userId: user.id, username: user.username, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      message: '登录成功',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        age: user.age,
        gender: user.gender
      }
    });
  } catch (error) {
    console.error('登录失败:', error);
    res.status(500).json({ error: '登录失败，请稍后重试' });
  }
};