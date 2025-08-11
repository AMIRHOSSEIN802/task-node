const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, Role } = require('../models');
const Joi = require('joi');
const { Op } = require('sequelize');

const registerSchema = Joi.object({
  username: Joi.string().min(3).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().pattern(/^09\d{9}$/).required(),
  password: Joi.string().min(8).required()
});

const loginSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required()
});


async  function register(req, res) {
    try {
      const { error } = registerSchema.validate(req.body);
      if (error) return res.status(400).json({ error: error.details[0].message });

      const { username, email, phone, password } = req.body;

      const exists = await User.findOne({ where: { [Op.or]: [{ username }, { email }, { phone }] } });
      if (exists) return res.status(400).json({ error: 'Username, email or phone already exists' });

      const hashedPassword = await bcrypt.hash(password, 10);

      const role = await Role.findOne({ where: { name: 'user' } });

      const user = await User.create({
        username,
        email,
        phone,
        password: hashedPassword,
        roleId: role ? role.id : null
      });

      res.status(201).json({ message: 'User registered successfully', user: { id: user.id, username: user.username, email: user.email } });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
}
async  function login(req, res) {
    try {
      const { error } = loginSchema.validate(req.body);
      if (error) return res.status(400).json({ error: error.details[0].message });

      const { username, password } = req.body;
      const user = await User.findOne({ where: { username }, include: Role });
      if (!user) return res.status(400).json({ error: 'Invalid credentials' });

      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.status(400).json({ error: 'Invalid credentials' });

      const token = jwt.sign(
        { id: user.id, role: user.Role ? user.Role.name : 'user' },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES || '1d' }
      );

      res.json({ token });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
}

module.exports = {
  register,
  login
}