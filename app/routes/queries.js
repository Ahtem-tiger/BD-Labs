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

/**
 * @swagger
 * /api/movies/{id}/genre-names:
 *   get:
 *     tags: [Выборки]
 *     summary: Названия жанров фильма
 *     parameters:
 *       - $ref: '#/components/parameters/id'
 *     responses:
 *       200:
 *         description: Результат выборки
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/GenreName'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
query('/movies/:id/genre-names', db.Genre, 'SELECT g.genre_name' + join);

/**
 * @swagger
 * /api/movies/{id}/genres:
 *   get:
 *     tags: [Выборки]
 *     summary: Жанры фильма со всеми полями
 *     parameters:
 *       - $ref: '#/components/parameters/id'
 *     responses:
 *       200:
 *         description: Результат выборки
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Genre'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
query('/movies/:id/genres', db.Genre, 'SELECT g.*' + join);

/**
 * @swagger
 * /api/genres/{id}/movies:
 *   get:
 *     tags: [Выборки]
 *     summary: Доступные фильмы жанра
 *     parameters:
 *       - $ref: '#/components/parameters/id'
 *     responses:
 *       200:
 *         description: Результат выборки
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Movie'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
query('/genres/:id/movies', db.Movie, `
  SELECT m.* FROM movies m JOIN movie_genres mg USING (movie_id)
  WHERE mg.genre_id = :id AND m.is_available ORDER BY m.movie_id`);

/**
 * @swagger
 * /api/viewers/{id}/history:
 *   get:
 *     tags: [Выборки]
 *     summary: Просмотры зрителя по убыванию даты
 *     parameters:
 *       - $ref: '#/components/parameters/id'
 *     responses:
 *       200:
 *         description: Результат выборки
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/WatchHistory'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
query('/viewers/:id/history', db.WatchHistory, `
  SELECT * FROM watch_history WHERE viewer_id = :id ORDER BY watched_at DESC`);

/**
 * @swagger
 * /api/viewers/{id}/finished:
 *   get:
 *     tags: [Выборки]
 *     summary: Досмотренные фильмы без повторов
 *     parameters:
 *       - $ref: '#/components/parameters/id'
 *     responses:
 *       200:
 *         description: Результат выборки
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Movie'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
query('/viewers/:id/finished', db.Movie, `
  SELECT DISTINCT m.* FROM movies m JOIN watch_history h USING (movie_id)
  WHERE h.viewer_id = :id AND h.completed ORDER BY m.movie_id`);

/**
 * @swagger
 * /api/viewers/{id}/subscriptions:
 *   get:
 *     tags: [Выборки]
 *     summary: Подписки зрителя по статусу
 *     parameters:
 *       - $ref: '#/components/parameters/id'
 *       - name: status
 *         in: query
 *         required: true
 *         schema: { type: string, enum: [active, paused, expired] }
 *         example: active
 *     responses:
 *       200:
 *         description: Результат выборки
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Subscription'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
query('/viewers/:id/subscriptions', db.Subscription, `
  SELECT * FROM subscriptions WHERE viewer_id = :id AND status = :status
  ORDER BY started_on DESC`, 'status');

/**
 * @swagger
 * /api/viewers/{id}/plans:
 *   get:
 *     tags: [Выборки]
 *     summary: Тарифы зрителя на выбранную дату
 *     parameters:
 *       - $ref: '#/components/parameters/id'
 *       - name: date
 *         in: query
 *         required: true
 *         description: Дата внутри периода подписки, включая границы
 *         schema: { type: string, format: date }
 *         example: '2026-12-31'
 *     responses:
 *       200:
 *         description: Результат выборки
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/SubscriptionPlan'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
query('/viewers/:id/plans', db.SubscriptionPlan, `
  SELECT DISTINCT p.* FROM subscription_plans p JOIN subscriptions s USING (plan_id)
  WHERE s.viewer_id = :id AND :date BETWEEN s.started_on AND s.expires_on
  ORDER BY p.plan_id`, 'date');

/**
 * @swagger
 * /api/movies/{id}/viewers:
 *   get:
 *     tags: [Выборки]
 *     summary: Зрители фильма без повторов
 *     parameters:
 *       - $ref: '#/components/parameters/id'
 *     responses:
 *       200:
 *         description: Результат выборки
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Viewer'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
query('/movies/:id/viewers', db.Viewer, `
  SELECT DISTINCT v.* FROM viewers v JOIN watch_history h USING (viewer_id)
  WHERE h.movie_id = :id ORDER BY v.viewer_id`);
module.exports = router;
