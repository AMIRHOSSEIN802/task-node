const { Task } = require('../models');
const { Op } = require('sequelize');
const path = require('path');


async function createTask(req, res) {
    try {
      const { title, description } = req.body;
      let attachment = null;
      if (req.file) {
        attachment = path.join('uploads', req.file.filename);
      }
      const task = await Task.create({
        title,
        description,
        attachment,
        userId: req.user.id
      });
      res.status(201).json({ message: 'Task created successfully', task });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
}

async function getTasks(req, res) {
    try {
      const { page = 1, limit = 10, search = '' } = req.query;
      const offset = (page - 1) * limit;

      const tasks = await Task.findAndCountAll({
        where: {
          userId: req.user.id,
          title: { [Op.like]: `%${search}%` }
        },
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['createdAt', 'DESC']]
      });

      res.json({
        total: tasks.count,
        page: parseInt(page),
        totalPages: Math.ceil(tasks.count / limit),
        data: tasks.rows
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
}

async function getTaskById(req, res) {
    try {
      const { id } = req.params;
      const task = await Task.findOne({ where: { id, userId: req.user.id } });
      if (!task) return res.status(404).json({ error: 'Task not found' });
      res.json(task);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
}

async function updateTask(req, res) {
    try {
      const { id } = req.params;
      const { title, description } = req.body;
      const task = await Task.findOne({ where: { id, userId: req.user.id } });
      if (!task) return res.status(404).json({ error: 'Task not found' });

      let attachment = task.attachment;
      if (req.file) {
        attachment = path.join('uploads', req.file.filename);
      }

      await task.update({ title, description, attachment });
      res.json({ message: 'Task updated successfully', task });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
}

async function deleteTask(req, res) {
    try {
      const { id } = req.params;
      const task = await Task.findOne({ where: { id, userId: req.user.id } });
      if (!task) return res.status(404).json({ error: 'Task not found' });

      await task.destroy();
      res.json({ message: 'Task deleted successfully' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
}

async function downloadAttachment(req, res) {
    try {
      const { id } = req.params;
      const task = await Task.findOne({ where: { id, userId: req.user.id } });
      if (!task || !task.attachment) return res.status(404).json({ error: 'Attachment not found' });

      res.download(task.attachment);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
}
module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  downloadAttachment
}
