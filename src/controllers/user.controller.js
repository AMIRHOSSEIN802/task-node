const { User, Role, Task } = require('../models');
const { Op } = require('sequelize');

async function getUsers(req, res) {
    try {
      const { page = 1, limit = 10, sortBy = 'createdAt', order = 'DESC', search = '' } = req.query;
      const offset = (page - 1) * limit;

      const users = await User.findAndCountAll({
        where: {
          [Op.or]: [
            { username: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } },
            { phone: { [Op.like]: `%${search}%` } }
          ]
        },
        include: Role,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [[sortBy, order]]
      });

      res.json({
        total: users.count,
        page: parseInt(page),
        totalPages: Math.ceil(users.count / limit),
        data: users.rows
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
}

async function updateUser(req, res) {
    try {
      const { id } = req.params;
      const { username, email, phone, roleId } = req.body;

      const user = await User.findByPk(id);
      if (!user) return res.status(404).json({ error: 'User not found' });

      await user.update({ username, email, phone, roleId });
      res.json({ message: 'User updated successfully', user });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
}

async function deleteUser(req, res) {
    try {
      const { id } = req.params;
      const user = await User.findByPk(id);
      if (!user) return res.status(404).json({ error: 'User not found' });

      await Task.destroy({ where: { userId: id } });
      await user.destroy();

      res.json({ message: 'User and related tasks deleted' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
}

async function changeUserRole(req, res) {
    try {
      const { id } = req.params;
      const { roleId } = req.body;

      const user = await User.findByPk(id);
      if (!user) return res.status(404).json({ error: 'User not found' });

      const role = await Role.findByPk(roleId);
      if (!role) return res.status(404).json({ error: 'Role not found' });

      await user.update({ roleId });
      res.json({ message: 'User role updated', user });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
}

module.exports = {
  getUsers,
  updateUser,
  deleteUser,
  changeUserRole,
}
