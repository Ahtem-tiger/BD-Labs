const assert = require('node:assert/strict');
const db = require('./app/models');
const app = require('./app/server');
const log = [];
let server;
async function main() {
  if (!db.sequelize.config.database.endsWith('_test'))
    throw new Error('Use a separate DB_NAME ending in _test');
  await db.sequelize.sync();
  if ((await Promise.all(Object.values(db.sequelize.models).map(m => m.count()))).some(Boolean))
    throw new Error('Test database must be empty');
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  async function request(url, body, method = body ? 'POST' : 'GET', code = body ? 201 : 200) {
    const r = await fetch('http://127.0.0.1:' + server.address().port + url, {
      method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    const data = r.status === 204 ? null : await r.json();
    log.push({method, url, body, status: r.status, data});
    console.log(r.status, method, url);
    assert.equal(r.status, code);
    return data;
  }
  await request('/health');
  await request('/api');
  const g = await request('/api/genres', {genreName:'Приключения'});
  const g2 = await request('/api/genres', {genreName:'Семейный'});
  const m = await request('/api/movies', {title:'Путь к маяку',releaseYear:2025,durationMin:94,ageRating:'6+'});
  const v = await request('/api/viewers', {fullName:'Тестовый зритель',email:'viewer@example.org'});
  const p = await request('/api/plans', {planName:'Базовый',monthlyPrice:299,maxVideoQuality:'HD',simultaneousStreams:1});
  const movieId=m.movieId, viewerId=v.viewerId, genreId=g.genreId;
  for (const id of [genreId,g2.genreId]) await request('/api/movie-genres',{movieId,genreId:id});
  await request('/api/subscriptions',{viewerId,planId:p.planId,startedOn:'2026-12-01',expiresOn:'2026-12-31',status:'active'});
  await request('/api/history',{viewerId,movieId,watchedMinutes:94,completed:true});
  await request('/api/genres');
  await request('/api/movies/'+movieId);
  const movie='/api/movies/'+movieId, viewer='/api/viewers/'+viewerId;
  const names=await request(movie+'/genre-names');
  assert.deepEqual(names.map(x=>x.genreName),['Приключения','Семейный']);
  assert.equal((await request(movie+'/genres'))[1].genreId,g2.genreId);
  for (const url of ['/api/genres/'+genreId+'/movies', viewer+'/history',viewer+'/finished',
    viewer+'/subscriptions?status=active',viewer+'/plans?date=2026-12-31',movie+'/viewers'])
    assert.equal((await request(url)).length,1);
  for (const url of [viewer+'/plans?date=2027-01-01',viewer+'/subscriptions?status=paused'])
    assert.equal((await request(url)).length,0);
  await request('/api/movies/x/genres',undefined,'GET',400);
  await request('/api/genres',{genreName:'Семейный'},'POST',409);
  const key='/api/movie-genres/'+movieId+'/'+g2.genreId;
  await request(key,undefined,'DELETE',204);
  await request(key,undefined,'GET',404);
  assert.equal((await request(movie+'/genres')).length,1);
  await request('/api/movie-genres',{movieId,genreId:g2.genreId});
  const updated=await request(movie,{description:'История путешествия'},'PATCH',200);
  assert.equal(updated.description,'История путешествия');
  if (process.env.RESULTS) require('fs').writeFileSync(process.env.RESULTS,JSON.stringify(log,null,2));
  console.log(log.length,'checks passed');
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{
  if(server) server.close();
  await db.sequelize.close();
});
