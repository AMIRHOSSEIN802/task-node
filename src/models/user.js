module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    username: { type: DataTypes.STRING, allowNull: false, unique: true },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    phone: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    profileImage: { type: DataTypes.STRING },
    roleId: { type: DataTypes.INTEGER }
  }, {});
  User.associate = function(models) {
    User.belongsTo(models.Role, { foreignKey: 'roleId' });
    User.hasMany(models.Task, { foreignKey: 'userId', onDelete: 'CASCADE' });
  };
  return User;
};
