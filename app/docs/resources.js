const id = { type: 'integer', minimum: 1, maximum: 2147483647, example: 1 };
const timestamp = { type: 'string', format: 'date-time', readOnly: true };
const day = example => ({ type: 'string', format: 'date', example });
const text = (maxLength, example) => ({ type: 'string', maxLength, example });
const choice = (values, example) => ({ type: 'string', enum: values, example });
const ref = name => ({ $ref: '#/components/schemas/' + name });
const json = schema => ({ 'application/json': { schema } });
const reply = (description, schema) => ({ description, content: json(schema) });
const payload = schema => ({ required: true, content: json(schema) });
const error = name => ({ $ref: '#/components/responses/' + name });
const paths = {};
const schemas = {};

function resource(url, name, tag, keys, properties, required) {
  const base = '/api/' + url;
  const composite = keys.length > 1;
  const keyFields = Object.fromEntries(keys.map(key =>
    [key, { ...id, readOnly: !composite }]));
  const fields = { ...keyFields, ...properties };
  schemas[name] = {
    type: 'object', required,
    properties: { ...fields, createdAt: timestamp, updatedAt: timestamp }
  };
  const entry = ref(name);
  const errors = {
    400: error('BadRequest'), 409: error('Conflict'), 500: error('ServerError')
  };
  const op = (summary, responses, body) => ({
    tags: [tag], summary, responses,
    ...(body ? { requestBody: payload(body) } : {})
  });
  paths[base] = {
    get: op('Получить список', {
      200: reply('Список записей', { type: 'array', items: entry }),
      500: error('ServerError')
    }),
    post: op('Добавить запись', {
      201: reply('Запись создана', entry), ...errors
    }, entry)
  };
  const itemPath = base + keys.map(key => '/{' + key + '}').join('');
  const parameters = keys.map(key => ({
    name: key, in: 'path', required: true, schema: id
  }));
  const missing = { ...errors, 404: error('NotFound') };
  const item = paths[itemPath] = {
    parameters,
    get: op('Найти по ключу', { 200: reply('Запись', entry), ...missing }),
    delete: op('Удалить запись', {
      204: { description: 'Запись удалена' }, ...missing
    })
  };
  // Контроллер меняет только переданные поля. Ключи менять нельзя.
  const editable = composite
    ? { type: 'object', additionalProperties: false, example: {} }
    : { type: 'object', properties };
  const saved = { 200: reply('Результат', entry), ...missing };
  const summary = composite ? 'Вернуть связь без изменения ключей' : 'Обновить переданные поля';
  item.put = op(summary, saved, editable);
  item.patch = op(summary, saved, editable);
}

resource('movies', 'Movie', 'Фильмы', ['movieId'], {
  title: text(200, 'Путь к маяку'),
  releaseYear: { type: 'integer', minimum: 1895, maximum: 2100, example: 2025 },
  durationMin: { type: 'integer', minimum: 1, example: 94 },
  ageRating: choice(['0+', '6+', '12+', '16+', '18+'], '6+'),
  description: { type: 'string', nullable: true, example: 'История путешествия' },
  isAvailable: { type: 'boolean', default: true }
}, ['title', 'releaseYear', 'durationMin', 'ageRating']);

resource('genres', 'Genre', 'Жанры', ['genreId'], {
  genreName: text(50, 'Фантастика')
}, ['genreName']);

resource('viewers', 'Viewer', 'Зрители', ['viewerId'], {
  fullName: text(120, 'Тестовый зритель'),
  email: text(255, 'viewer@example.org'),
  registeredAt: { type: 'string', format: 'date-time' }
}, ['fullName', 'email']);

resource('plans', 'SubscriptionPlan', 'Тарифы', ['planId'], {
  planName: text(40, 'Базовый'),
  monthlyPrice: { oneOf: [
    { type: 'number', minimum: 0 }, { type: 'string', example: '299.00' }
  ], example: 299 },
  maxVideoQuality: choice(['HD', 'Full HD', '4K'], 'HD'),
  simultaneousStreams: { type: 'integer', minimum: 1, maximum: 10, example: 1 }
}, ['planName', 'monthlyPrice', 'maxVideoQuality', 'simultaneousStreams']);

resource('subscriptions', 'Subscription', 'Подписки', ['subscriptionId'], {
  viewerId: id, planId: id,
  startedOn: day('2026-12-01'), expiresOn: day('2026-12-31'),
  status: choice(['active', 'paused', 'expired'], 'active')
}, ['viewerId', 'planId', 'startedOn', 'expiresOn']);

resource('movie-genres', 'MovieGenre', 'Жанры фильмов',
  ['movieId', 'genreId'], {}, ['movieId', 'genreId']);

resource('history', 'WatchHistory', 'Просмотры', ['watchId'], {
  viewerId: id, movieId: id,
  watchedAt: { type: 'string', format: 'date-time' },
  watchedMinutes: { type: 'integer', minimum: 0, example: 94 },
  completed: { type: 'boolean', default: false }
}, ['viewerId', 'movieId']);

module.exports = { paths, schemas };
