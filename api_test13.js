const assert = require('node:assert/strict');
const parser = require('@apidevtools/swagger-parser');
const base = process.env.BASE_URL || 'http://127.0.0.1:8080';

async function main() {
  const page = await fetch(base + '/api-docs/');
  assert.match(await page.text(), /swagger-ui/);
  const spec = await (await fetch(base + '/openapi.json')).json();
  await parser.validate(structuredClone(spec));
  console.log('OpenAPI', spec.openapi, 'валидна. Swagger UI доступен.');
  const paths = Object.entries(spec.paths);
  const methods = ['get', 'post', 'put', 'patch', 'delete'];
  const count = paths.reduce((sum, [, ops]) =>
    sum + methods.filter(m => ops[m]).length, 0);
  assert.equal(paths.length, 24);
  assert.equal(count, 52);
  console.log(paths.length, 'пути,', count, 'операции,',
    Object.keys(spec.components.schemas).length, 'схем');
  let checked = 0;
  for (const [path, ops] of paths) {
    if (!ops.get) continue;
    const url = new URL(path.replace(/\{\w+\}/g, '1'), base);
    for (const p of ops.get.parameters || []) {
      if (p.in === 'query') url.searchParams.set(p.name, p.example);
    }
    const response = await fetch(url);
    assert.equal(response.status, 200, url.href);
    const data = await response.json();
    if (Array.isArray(data)) assert.ok(data.length, url.href);
    console.log(response.status, 'GET', url.pathname + url.search);
    checked++;
  }
  assert.equal(checked, 24);
  console.log('GET с ответом 200:', checked);
  const after = await fetch(base + '/api/viewers/1/plans?date=2027-01-01');
  assert.deepEqual(await after.json(), []);
  for (const [path, code] of [
    ['/api/viewers/1/plans', 400], ['/api/genres/999999', 404]
  ]) {
    const response = await fetch(base + path);
    assert.equal(response.status, code);
    console.log(code, 'GET', path);
  }
  console.log('Границы периода и ответы 400, 404 проверены.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
