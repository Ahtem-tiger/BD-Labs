module.exports = (sequelize, DataTypes) => sequelize.define('Subscription', {
  subscriptionId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: 'subscription_id' },
  viewerId: { type: DataTypes.INTEGER, allowNull: false, field: 'viewer_id' },
  planId: { type: DataTypes.INTEGER, allowNull: false, field: 'plan_id' },
  startedOn: { type: DataTypes.DATEONLY, allowNull: false, field: 'started_on' },
  expiresOn: { type: DataTypes.DATEONLY, allowNull: false, field: 'expires_on', validate: { isAfterStart(value) { if (value < this.startedOn) throw new Error('expiresOn must not be before startedOn'); } } },
  status: { type: DataTypes.ENUM('active', 'paused', 'expired'), allowNull: false, defaultValue: 'active' },
}, { tableName: 'subscriptions', underscored: true, timestamps: true });
