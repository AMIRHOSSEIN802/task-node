module.exports = (sequelize, DataTypes) => {
  const FileAttachment = sequelize.define('FileAttachment', {
    fileName: { type: DataTypes.STRING, allowNull: false },
    filePath: { type: DataTypes.STRING, allowNull: false },
    userId: { type: DataTypes.INTEGER },
    taskId: { type: DataTypes.INTEGER }
  }, {});
  FileAttachment.associate = function(models) {
    FileAttachment.belongsTo(models.User, { foreignKey: 'userId' });
    FileAttachment.belongsTo(models.Task, { foreignKey: 'taskId' });
  };
  return FileAttachment;
};
