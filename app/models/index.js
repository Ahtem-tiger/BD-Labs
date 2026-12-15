const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Viewer = require('./viewer.model')(sequelize, DataTypes);
const SubscriptionPlan = require('./subscription-plan.model')(sequelize, DataTypes);
const Subscription = require('./subscription.model')(sequelize, DataTypes);
const Movie = require('./movie.model')(sequelize, DataTypes);
const Genre = require('./genre.model')(sequelize, DataTypes);
const MovieGenre = require('./movie-genre.model')(sequelize, DataTypes);
const WatchHistory = require('./watch-history.model')(sequelize, DataTypes);

Viewer.hasMany(Subscription, { foreignKey: 'viewerId', as: 'subscriptions' });
Subscription.belongsTo(Viewer, { foreignKey: 'viewerId', as: 'viewer' });
SubscriptionPlan.hasMany(Subscription, { foreignKey: 'planId', as: 'subscriptions' });
Subscription.belongsTo(SubscriptionPlan, { foreignKey: 'planId', as: 'plan' });
Movie.belongsToMany(Genre, { through: MovieGenre, foreignKey: 'movieId', otherKey: 'genreId', as: 'genres' });
Genre.belongsToMany(Movie, { through: MovieGenre, foreignKey: 'genreId', otherKey: 'movieId', as: 'movies' });
Viewer.hasMany(WatchHistory, { foreignKey: 'viewerId', as: 'watchHistory' });
WatchHistory.belongsTo(Viewer, { foreignKey: 'viewerId', as: 'viewer' });
Movie.hasMany(WatchHistory, { foreignKey: 'movieId', as: 'watchHistory' });
WatchHistory.belongsTo(Movie, { foreignKey: 'movieId', as: 'movie' });

module.exports = { sequelize, Viewer, SubscriptionPlan, Subscription, Movie, Genre, MovieGenre, WatchHistory };
