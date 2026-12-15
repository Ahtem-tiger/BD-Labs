module.exports = (sequelize, DataTypes) => sequelize.define('WatchHistory', {
  watchId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: 'watch_id' },
  viewerId: { type: DataTypes.INTEGER, allowNull: false, field: 'viewer_id' },
  movieId: { type: DataTypes.INTEGER, allowNull: false, field: 'movie_id' },
  watchedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'watched_at' },
  watchedMinutes: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: 0, validate: { min: 0 }, field: 'watched_minutes' },
  completed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
}, { tableName: 'watch_history', underscored: true, timestamps: true });
