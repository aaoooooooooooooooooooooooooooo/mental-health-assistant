const { pool } = require('../config/database');

// AI回复库
const responseLibrary = {
  '压力': [
    '我理解你现在有压力，可以试试深呼吸练习：吸气4秒，屏息4秒，呼气6秒',
    '压力是正常的，让我们聊聊是什么让你感到压力？',
    '尝试把大任务分解成小步骤，一步步来会轻松很多',
    '适当的运动可以帮助释放压力，今天去散步吧！'
  ],
  '焦虑': [
    '焦虑时，尝试关注当下的呼吸，感受空气进出鼻腔的感觉',
    '我在这里倾听你的焦虑，愿意多说一些吗？',
    '试试正念冥想，专注于此时此刻',
    '写下来你的担忧，有时候写出来就会好很多'
  ],
  '放松': [
    '推荐4-7-8呼吸法：吸气4秒，屏息7秒，呼气8秒',
    '试试渐进式肌肉放松：从脚趾开始，逐步放松全身肌肉',
    '听一些舒缓的音乐，闭上眼睛休息一会儿',
    '冥想是很好的放松方式，每天10分钟就有效果'
  ],
  '睡眠': [
    '建立规律的睡眠习惯很重要，每天同一时间上床睡觉',
    '睡前避免使用电子设备，蓝光会影响睡眠质量',
    '睡前可以喝一杯温牛奶，有助于睡眠',
    '保持卧室安静、黑暗和凉爽的环境'
  ],
  '积极': [
    '每天记录3件让你感恩的事情，培养感恩心态',
    '多和积极向上的人交往，他们会影响你的情绪',
    '设定小目标，每完成一个就给自己一个奖励',
    '学会自我肯定，每天对自己说一些积极的话'
  ],
  'default': [
    '我在这里倾听你，愿意多说一些你的感受吗？',
    '感谢你分享，这对自我关怀很重要',
    '你的感受是正常的，很多人都会有类似的经历',
    '需要我提供一些心理健康的资源吗？'
  ]
};

// 生成AI回复
const generateAIResponse = (message) => {
  const lowerMessage = message.toLowerCase();
  
  // 关键词匹配
  for (const [keyword, responses] of Object.entries(responseLibrary)) {
    if (lowerMessage.includes(keyword)) {
      return responses[Math.floor(Math.random() * responses.length)];
    }
  }
  
  // 默认回复
  const defaultResponses = responseLibrary.default;
  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
};

exports.getMessagesBySession = async (req, res) => {
  try {
    const userId = req.user.userId;
    const sessionId = req.params.sessionId;

    // 验证会话属于当前用户
    const [session] = await pool.query(
      'SELECT id FROM sessions WHERE id = ? AND user_id = ?',
      [sessionId, userId]
    );

    if (session.length === 0) {
      return res.status(404).json({ error: '会话不存在' });
    }

    const [messages] = await pool.query(
      'SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC',
      [sessionId]
    );

    res.json({
      success: true,
      messages
    });
  } catch (error) {
    console.error('获取消息失败:', error);
    res.status(500).json({ error: '获取消息失败' });
  }
};

exports.createMessage = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { session_id, content } = req.body;

    if (!session_id || !content) {
      return res.status(400).json({ error: '会话ID和消息内容不能为空' });
    }

    // 验证会话属于当前用户
    const [session] = await pool.query(
      'SELECT id FROM sessions WHERE id = ? AND user_id = ?',
      [session_id, userId]
    );

    if (session.length === 0) {
      return res.status(404).json({ error: '会话不存在' });
    }

    // 插入用户消息
    const [userResult] = await pool.query(
      'INSERT INTO messages (session_id, is_user, content) VALUES (?, ?, ?)',
      [session_id, 1, content]
    );

    const userMessageId = userResult.insertId;

    // 生成AI回复
    const aiResponse = generateAIResponse(content);

    // 插入AI回复
    const [aiResult] = await pool.query(
      'INSERT INTO messages (session_id, is_user, content) VALUES (?, ?, ?)',
      [session_id, 0, aiResponse]
    );

    const aiMessageId = aiResult.insertId;

    // 获取两条消息的完整信息
    const [messages] = await pool.query(
      'SELECT * FROM messages WHERE id IN (?, ?) ORDER BY created_at ASC',
      [userMessageId, aiMessageId]
    );

    res.json({
      success: true,
      messages: messages
    });
  } catch (error) {
    console.error('创建消息失败:', error);
    res.status(500).json({ error: '创建消息失败' });
  }
};