const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { verifyToken } = require('../middleware/auth');

router.use(verifyToken);

router.get('/session/:sessionId', messageController.getMessagesBySession);
router.post('/', messageController.createMessage);

module.exports = router;