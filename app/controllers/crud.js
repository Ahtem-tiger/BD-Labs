module.exports = function controller(model) {
  const keys = model.primaryKeyAttributes;
  function key(req) {
    const where = {};
    for (const k of keys) {
      const value = Number(req.params[k]);
      if (!Number.isInteger(value) || value < 1 || value > 2147483647)
        throw Object.assign(new Error('Некорректный ключ'), { status: 400 });
      where[k] = value;
    }
    return where;
  }
  function fields(body, create) {
    return Object.keys(model.rawAttributes).filter(k =>
      (create || Object.hasOwn(body, k)) && !['createdAt', 'updatedAt'].includes(k) &&
      (!keys.includes(k) || (create && !model.rawAttributes[k].autoIncrement)));
  }
  return {
    async list(req, res) {
      res.json(await model.findAll({ order: keys.map(k => [k, 'ASC']) }));
    },
    async create(req, res) {
      const row = await model.create(req.body, { fields: fields(req.body, true) });
      res.status(201).json(row);
    },
    async item(req, res) {
      const row = await model.findOne({ where: key(req) });
      if (!row) return res.status(404).json({ error: 'Запись не найдена' });
      if (req.method === 'DELETE') {
        await row.destroy();
        return res.sendStatus(204);
      }
      if (req.method === 'PUT' || req.method === 'PATCH')
        await row.update(req.body, { fields: fields(req.body, false) });
      res.json(row);
    }
  };
};
