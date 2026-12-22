const assert = require('node:assert/strict');
const fs = require('node:fs');
const text = fs.readFileSync('README.md', 'utf8');
const base = process.env.BASE_URL || 'http://127.0.0.1:8080';

async function main() {
  assert.ok(text.startsWith('# Интернет-кинотеатр\n'));
  const sections = ['Установка', 'Использование', 'Вклад',
    'Документация', 'Лицензия', 'Контакты', 'Благодарности'];
  for (const title of sections) {
    assert.ok(text.includes('\n## ' + title + '\n'), title);
  }
  const links = [...text.matchAll(/\]\(([^)]+)\)/g)]
    .map(m => m[1]).filter(href => !href.startsWith('http'));
  assert.ok(links.includes('db-schema.svg'));
  for (const href of links) assert.ok(fs.existsSync(href), href);
  const spec = await (await fetch(base + '/openapi.json')).json();
  const urls = [...text.matchAll(/\x60(\/api\/[^\x60]+)\x60/g)]
    .map(m => m[1]);
  assert.equal(new Set(urls).size, 15);
  for (const url of urls) {
    const path = url.split('?')[0];
    assert.ok(spec.paths[path]?.get, path);
    const res = await fetch(base + url.replace('{id}', '1'));
    assert.equal(res.status, 200, url);
    assert.ok(Array.isArray(await res.json()));
    console.log(res.status, url);
  }
  console.log('Разделов:', sections.length + 1,
    'Локальных ссылок:', links.length, 'Путей API:', urls.length);
}
main().catch(error => { console.error(error); process.exitCode = 1; });
