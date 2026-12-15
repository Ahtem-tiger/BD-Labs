module.exports = (sequelize, DataTypes) => sequelize.define('Movie', {
  movieId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: 'movie_id' },
  title: { type: DataTypes.STRING(200), allowNull: false },
  releaseYear: { type: DataTypes.SMALLINT, allowNull: false, field: 'release_year', validate: { min: 1895, max: 2100 } },
  durationMin: { type: DataTypes.SMALLINT, allowNull: false, field: 'duration_min', validate: { min: 1 } },
  ageRating: { type: DataTypes.ENUM('0+', '6+', '12+', '16+', '18+'), allowNull: false, field: 'age_rating' },
  description: { type: DataTypes.TEXT, allowNull: true },
  isAvailable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_available' },
}, { tableName: 'movies', underscored: true, timestamps: true, indexes: [{ unique: true, fields: ['title', 'release_year'] }] });
