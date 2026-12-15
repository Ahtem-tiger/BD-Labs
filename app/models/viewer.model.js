module.exports = (sequelize, DataTypes) => sequelize.define('Viewer', {
  viewerId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: 'viewer_id' },
  fullName: { type: DataTypes.STRING(120), allowNull: false, field: 'full_name' },
  email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
  registeredAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'registered_at' },
}, { tableName: 'viewers', underscored: true, timestamps: true });
