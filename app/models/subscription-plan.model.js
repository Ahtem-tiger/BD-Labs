module.exports = (sequelize, DataTypes) => sequelize.define('SubscriptionPlan', {
  planId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: 'plan_id' },
  planName: { type: DataTypes.STRING(40), allowNull: false, unique: true, field: 'plan_name' },
  monthlyPrice: { type: DataTypes.DECIMAL(8, 2), allowNull: false, validate: { min: 0 }, field: 'monthly_price' },
  maxVideoQuality: { type: DataTypes.ENUM('HD', 'Full HD', '4K'), allowNull: false, field: 'max_video_quality' },
  simultaneousStreams: { type: DataTypes.SMALLINT, allowNull: false, validate: { min: 1, max: 10 }, field: 'simultaneous_streams' },
}, { tableName: 'subscription_plans', underscored: true, timestamps: true });
