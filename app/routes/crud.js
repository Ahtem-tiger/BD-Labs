const router = require('express').Router();
const db = require('../models');
const controller = require('../controllers/crud');
const resources = {
  movies: db.Movie, genres: db.Genre, viewers: db.Viewer,
  plans: db.SubscriptionPlan, subscriptions: db.Subscription,
  'movie-genres': db.MovieGenre, history: db.WatchHistory
};
const run = fn => (req, res, next) => fn(req, res).catch(next);
router.get('/', (req, res) => res.json(Object.keys(resources)));
for (const [path, model] of Object.entries(resources)) {
  const api = controller(model);
  const keys = model.primaryKeyAttributes.map(k => '/:' + k).join('');
  router.route('/' + path).get(run(api.list)).post(run(api.create));
  router.route('/' + path + keys)
    .get(run(api.item)).patch(run(api.item))
    .put(run(api.item)).delete(run(api.item));
}
module.exports = router;
