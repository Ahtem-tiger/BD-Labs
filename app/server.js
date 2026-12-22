const app = require('express')();
const db = require('./models');
const port = Number(process.env.PORT || 8080);
app.use(require('express').json());

const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const { paths, schemas } = require('./docs/resources');

const spec = swaggerJsdoc({
  failOnErrors: true,
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Интернет-кинотеатр',
      version: '1.0.0',
      description: 'Каталог фильмов, подписки и история просмотров'
    },
    servers: [{ url: '/' }],
    paths, components: { schemas }
  },
  apis: [__dirname + '/routes/*.js']
});
app.get('/openapi.json', (req, res) => res.json(spec));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(spec, {
  swaggerOptions: { displayRequestDuration: true }
}));

app.get('/health', async (req, res, next) => {
  try {
    await db.sequelize.authenticate();
    res.json({ status: 'ok', models: Object.keys(db.sequelize.models) });
  } catch (error) { next(error); }
});
app.use('/api', require('./routes/queries'));
app.use('/api', require('./routes/crud'));
app.use((err, req, res, next) => {
  const status = err.status || (/Constraint/.test(err.name) ? 409 :
    /Validation|Database/.test(err.name) ? 400 : 500);
  res.status(status).json({ error: status === 500 ? 'Ошибка сервера' :
    status === 409 ? 'Нарушено ограничение данных' : 'Проверьте параметры' });
});
async function start() {
  await db.sequelize.sync();
  app.listen(port, process.env.HTTP_HOST || '127.0.0.1',
    () => console.log('Cinema API listening on port', port));
}
if (require.main === module) start().catch(e => { console.error(e.message); process.exit(1); });
module.exports = app;
