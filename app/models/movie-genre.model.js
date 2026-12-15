module.exports = (sequelize, DataTypes) => sequelize.define('MovieGenre', {
  movieId: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false, field: 'movie_id' },
  genreId: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false, field: 'genre_id' },
}, { tableName: 'movie_genres', underscored: true, timestamps: true });
