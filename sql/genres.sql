SELECT m.movie_id, m.title, g.genre_id, g.genre_name
FROM movies m JOIN movie_genres mg USING (movie_id)
JOIN genres g USING (genre_id)
WHERE m.movie_id = 1 ORDER BY g.genre_id;
