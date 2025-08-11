const { User } = require('../models');
const Joi = require('joi');
const path = require('path');

const profileSchema = Joi.object({
  email: Joi.string().email().optional(),
  phone: Joi.string().pattern(/^09\d{9}$/).optional()
});


async function getProfile(req, res) {
    try {
      const user = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } });
      if (!user) return res.status(404).json({ error: 'User not found' });
      res.json(user);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
}

async function updateProfile(req, res) {
    try {
      const { error } = profileSchema.validate(req.body);
      if (error) return res.status(400).json({ error: error.details[0].message });

      const user = await User.findByPk(req.user.id);
      if (!user) return res.status(404).json({ error: 'User not found' });

      const { email, phone } = req.body;
      await user.update({ email, phone });

      res.json({ message: 'Profile updated successfully', user });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
}

async function uploadProfileImage(req, res) {
    try {
      if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

      const user = await User.findByPk(req.user.id);
      if (!user) return res.status(404).json({ error: 'User not found' });

      const imagePath = path.join('uploads', req.file.filename);
      await user.update({ profileImage: imagePath });

      res.json({ message: 'Profile image updated', imagePath });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
}

module.exports = {
  getProfile,
  updateProfile,
  uploadProfileImage
}