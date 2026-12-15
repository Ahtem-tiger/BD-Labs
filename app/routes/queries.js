const router = require('express').Router();
const { QueryTypes } = require('sequelize');
const db = require('../models');

function query(path, model, sql, param) {
  router.get(path, async (req, res, next) => {
    const id = Number(req.params.id);
    const replacements = { id };
    if (!Number.isInteger(id) || id < 1 || id > 2147483647)
      return res.status(400).json({ error: 'Некорректный id' });
    if (param) {
      const value = req.query[param];
      if (typeof value !== 'string' || !(param === 'date'
        ? /^\d{4}-\d{2}-\d{2}$/.test(value)
        : ['active', 'paused', 'expired'].includes(value)))
        return res.status(400).json({ error: 'Проверьте ' + param });
      replacements[param] = value;
    }
    try {
      const rows = await db.sequelize.query(sql, {
        type: QueryTypes.SELECT, replacements, model, mapToModel: true
      });
      res.json(rows);
    } catch (error) { next(error); }
  });
}
const join = ' FROM genres g JOIN movie_genres mg USING (genre_id) ' +
  'WHERE mg.movie_id = :id ORDER BY g.genre_id';
query('/movies/:id/genre-names', db.Genre, 'SELECT g.genre_name' + join);
query('/movies/:id/genres', db.Genre, 'SELECT g.*' + join);
query('/genres/:id/movies', db.Movie, `
  SELECT m.* FROM movies m JOIN movie_genres mg USING (movie_id)
  WHERE mg.genre_id = :id AND m.is_available ORDER BY m.movie_id`);
query('/viewers/:id/history', db.WatchHistory, `
  SELECT * FROM watch_history WHERE viewer_id = :id ORDER BY watched_at DESC`);
query('/viewers/:id/finished', db.Movie, `
  SELECT DISTINCT m.* FROM movies m JOIN watch_history h USING (movie_id)
  WHERE h.viewer_id = :id AND h.completed ORDER BY m.movie_id`);
query('/viewers/:id/subscriptions', db.Subscription, `
  SELECT * FROM subscriptions WHERE viewer_id = :id AND status = :status
  ORDER BY started_on DESC`, 'status');
query('/viewers/:id/plans', db.SubscriptionPlan, `
  SELECT DISTINCT p.* FROM subscription_plans p JOIN subscriptions s USING (plan_id)
  WHERE s.viewer_id = :id AND :date BETWEEN s.started_on AND s.expires_on
  ORDER BY p.plan_id`, 'date');
query('/movies/:id/viewers', db.Viewer, `
  SELECT DISTINCT v.* FROM viewers v JOIN watch_history h USING (viewer_id)
  WHERE h.movie_id = :id ORDER BY v.viewer_id`);
module.exports = router;
