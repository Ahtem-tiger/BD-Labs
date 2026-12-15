const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Viewer = require('./viewer.model')(sequelize, DataTypes);
const SubscriptionPlan = require('./subscription-plan.model')(sequelize, DataTypes);
const Subscription = require('./subscription.model')(sequelize, DataTypes);
const Movie = require('./movie.model')(sequelize, DataTypes);
const Genre = require('./genre.model')(sequelize, DataTypes);
const MovieGenre = require('./movie-genre.model')(sequelize, DataTypes);
const WatchHistory = require('./watch-history.model')(sequelize, DataTypes);

const db = { sequelize, Viewer, SubscriptionPlan, Subscription, Movie, Genre, MovieGenre, WatchHistory };
require('./references.model')(db);
module.exports = db;
