# Интернет-кинотеатр
Учебный проект по базам данных. Node.js 22, Express, Sequelize 6 и PostgreSQL.

## ЛР 9. Модели
Зрители, тарифы, подписки, фильмы, жанры, жанры фильмов и просмотры.
У пары film/genre составной ключ. Название и год выпуска вместе определяют фильм.

## Запуск
Скопируйте .env.example в .env и задайте собственный DB_PASSWORD.
Запустите `docker compose up --build -d`, затем откройте http://127.0.0.1:8080/health.
Остановка — `docker compose down`. Для локального запуска с готовой базой
укажите DB_HOST, DB_PORT, DB_NAME, DB_USER и DB_PASSWORD, выполните `npm ci` и `npm start`.
Учебный API предназначен для локальной работы на тестовых данных.

## ЛР 10. Связи
В app/models/references.model.js заданы связи между семью моделями.
Через movie_genres у фильма может быть несколько жанров и наоборот.
Повторные подписки зрителя на тариф различаются по subscription_id.
Проверка ограничений в psql — `\i sql/keys.sql`.

## ЛР 11. CRUD
GET /api показывает имена ресурсов. GET и POST работают с коллекцией,
GET, PATCH, PUT и DELETE — с записью по ключу. Пример для составного ключа
— /api/movie-genres/1/2. Для JSON нужен Content-Type application/json.
