const express = require('express');
const router = express.Router();
const taskController = require('../controllers/task.controller');
const { verifyToken } = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');

router.post('/', verifyToken, upload.single('attachment'), taskController.createTask);
router.get('/', verifyToken, taskController.getTasks);
router.get('/:id', verifyToken, taskController.getTaskById);
router.put('/:id', verifyToken, upload.single('attachment'), taskController.updateTask);
router.delete('/:id', verifyToken, taskController.deleteTask);
router.get('/:id/download', verifyToken, taskController.downloadAttachment);

module.exports = taskRoutes = router;
