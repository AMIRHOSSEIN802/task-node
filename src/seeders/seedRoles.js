require('dotenv').config();
const mysql = require('mysql2/promise');
const { sequelize, Role, User } = require('../models');

async function ensureDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS
  });
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\`;`);
  console.log(`Database "${process.env.DB_NAME}" is ready`);
  await connection.end();
}

async function seed() {
  try {
    await ensureDatabase();

    await sequelize.authenticate();
    await sequelize.sync();

    const roles = ['admin', 'user'];
    for (const name of roles) {
      const [r, created] = await Role.findOrCreate({ where: { name }, defaults: { name } });
      if (created) console.log(`Created role: ${name}`);
    }

    const admin = await User.findOne({ where: { username: 'admin' } });
    if (!admin) {
      const bcrypt = require('bcrypt');
      const hashed = await bcrypt.hash('Admin1234', 10);
      const role = await Role.findOne({ where: { name: 'admin' } });
      await User.create({
        username: 'admin',
        email: 'admin@example.com',
        phone: '09123456780',
        password: hashed,
        roleId: role ? role.id : null
      });
      console.log('Created default admin -> username: admin | password: Admin1234');
    } else {
      console.log(' Default admin already exists');
    }

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeder failed:', err);
    process.exit(1);
  }
}

seed();
