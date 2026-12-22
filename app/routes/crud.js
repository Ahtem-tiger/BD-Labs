/**
 * @swagger
 * components:
 *   parameters:
 *     id:
 *       name: id
 *       in: path
 *       required: true
 *       schema: { type: integer, minimum: 1, maximum: 2147483647 }
 *       example: 1
 *   schemas:
 *     Error:
 *       type: object
 *       required: [error]
 *       properties:
 *         error: { type: string, example: Запись не найдена }
 *     GenreName:
 *       type: object
 *       properties:
 *         genreName: { type: string, example: Приключения }
 *     Health:
 *       type: object
 *       properties:
 *         status: { type: string, example: ok }
 *         models: { type: array, items: { type: string } }
 *   responses:
 *     BadRequest:
 *       description: Некорректный параметр или тело запроса
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Error'
 *     NotFound:
 *       description: Запись не найдена
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Error'
 *     Conflict:
 *       description: Нарушено ограничение данных
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Error'
 *     ServerError:
 *       description: Ошибка сервера
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Error'
 * /health:
 *   get:
 *     tags: [Сервис]
 *     summary: Проверить соединение с базой данных
 *     responses:
 *       200:
 *         description: Доступные модели
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Health'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 * /api:
 *   get:
 *     tags: [Сервис]
 *     summary: Получить имена ресурсов
 *     responses:
 *       200:
 *         description: Список ресурсов
 *         content:
 *           application/json:
 *             schema: { type: array, items: { type: string } }
 */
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
