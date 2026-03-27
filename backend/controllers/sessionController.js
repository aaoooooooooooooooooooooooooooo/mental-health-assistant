const { pool } = require('../config/database');

exports.getSessions = async (req, res) => {
  try {
    const userId = req.user.userId;

    const [sessions] = await pool.query(
      'SELECT * FROM sessions WHERE user_id = ? ORDER BY start_time DESC',
      [userId]
    );

    res.json({
      success: true,
      sessions
    });
  } catch (error) {
    console.error('获取会话列表失败:', error);
    res.status(500).json({ error: '获取会话列表失败' });
  }
};

exports.createSession = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { mood_before } = req.body;

    const [result] = await pool.query(
      'INSERT INTO sessions (user_id, mood_before) VALUES (?, ?)',
      [userId, mood_before]
    );

    const sessionId = result.insertId;

    // 获取新创建的会话
    const [session] = await pool.query(
      'SELECT * FROM sessions WHERE id = ?',
      [sessionId]
    );

    res.status(201).json({
      success: true,
      message: '会话创建成功',
      session: session[0]
    });
  } catch (error) {
    console.error('创建会话失败:', error);
    res.status(500).json({ error: '创建会话失败' });
  }
};

exports.getSessionById = async (req, res) => {
  try {
    const userId = req.user.userId;
    const sessionId = req.params.id;

    const [session] = await pool.query(
      'SELECT * FROM sessions WHERE id = ? AND user_id = ?',
      [sessionId, userId]
    );

    if (session.length === 0) {
      return res.status(404).json({ error: '会话不存在' });
    }

    res.json({
      success: true,
      session: session[0]
    });
  } catch (error) {
    console.error('获取会话详情失败:', error);
    res.status(500).json({ error: '获取会话详情失败' });
  }
};

exports.updateSession = async (req, res) => {
  try {
    const userId = req.user.userId;
    const sessionId = req.params.id;
    const { mood_after, duration_minutes } = req.body;

    // 检查会话是否存在
    const [session] = await pool.query(
      'SELECT * FROM sessions WHERE id = ? AND user_id = ?',
      [sessionId, userId]
    );

    if (session.length === 0) {
      return res.status(404).json({ error: '会话不存在' });
    }

    await pool.query(
      'UPDATE sessions SET mood_after = ?, duration_minutes = ?, end_time = CURRENT_TIMESTAMP WHERE id = ?',
      [mood_after, duration_minutes, sessionId]
    );

    // 获取更新后的会话
    const [updatedSession] = await pool.query(
      'SELECT * FROM sessions WHERE id = ?',
      [sessionId]
    );

    res.json({
      success: true,
      message: '会话更新成功',
      session: updatedSession[0]
    });
  } catch (error) {
    console.error('更新会话失败:', error);
    res.status(500).json({ error: '更新会话失败' });
  }
};