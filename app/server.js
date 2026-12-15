const express = require('express');
const models = require('./models');
const app = express();
const port = Number(process.env.PORT || 8080);
app.get('/health', (_req, res) => res.json({ status: 'ok', models: Object.keys(models).filter((key) => key !== 'sequelize') }));
async function start() {
  await models.sequelize.authenticate();
  await models.sequelize.sync();
  app.listen(port, '0.0.0.0', () => console.log(`Internet cinema models synchronized; server listening on ${port}`));
}
start().catch((error) => { console.error('Application startup failed:', error.message); process.exit(1); });
