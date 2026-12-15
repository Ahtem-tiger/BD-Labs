module.exports = (sequelize, DataTypes) => sequelize.define('Genre', {
  genreId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: 'genre_id' },
  genreName: { type: DataTypes.STRING(50), allowNull: false, unique: true, field: 'genre_name' },
}, { tableName: 'genres', underscored: true, timestamps: true });
