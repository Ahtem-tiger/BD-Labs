module.exports = function connect({ sequelize, Viewer, SubscriptionPlan, Subscription, Movie, Genre, MovieGenre, WatchHistory }) {
  Viewer.hasMany(Subscription, { foreignKey: 'viewerId', as: 'subscriptions' });
  Subscription.belongsTo(Viewer, { foreignKey: 'viewerId', as: 'viewer' });
  SubscriptionPlan.hasMany(Subscription, { foreignKey: 'planId', as: 'subscriptions' });
  Subscription.belongsTo(SubscriptionPlan, { foreignKey: 'planId', as: 'plan' });
  Movie.belongsToMany(Genre, { through: MovieGenre, foreignKey: 'movieId', otherKey: 'genreId', as: 'genres' });
  Genre.belongsToMany(Movie, { through: MovieGenre, foreignKey: 'genreId', otherKey: 'movieId', as: 'movies' });
  MovieGenre.belongsTo(Movie, { foreignKey: 'movieId', as: 'movie' });
  MovieGenre.belongsTo(Genre, { foreignKey: 'genreId', as: 'genre' });
  Viewer.belongsToMany(SubscriptionPlan, {
    through: { model: Subscription, unique: false },
    foreignKey: 'viewerId', otherKey: 'planId', as: 'plans',
    constraints: false
  });
};
