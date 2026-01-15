const express = require('express');
const axios = require('axios');
const { authenticateUser } = require('../middleware/auth');

const router = express.Router();

router.get('/search', authenticateUser, async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || query.trim() === '') {
      return res.json({ results: [], message: "Enter a movie title" });
    }

    const apiKey = process.env.MDB_API_KEY.split('apikey=')[1].split('&')[0];
    const response = await axios.get(`https://www.omdbapi.com/?apikey=${apiKey}&s=${query}&type=movie`);

    if (response.data.Response === 'False') {
      return res.json({ results: [], message: response.data.Error || "No results found" });
    }

    const results = response.data.Search.map(movie => ({
      movie_api_id: movie.imdbID,
      title: movie.Title,
      year: movie.Year,
      poster_url: movie.Poster !== 'N/A' ? movie.Poster : null
    }));

    res.json({ results });
  } catch (error) {
    res.status(500).json({ results: [], message: "Failed to search movies" });
  }
});

router.get('/:imdbId', authenticateUser, async (req, res) => {
  try {
    const apiKey = process.env.MDB_API_KEY.split('apikey=')[1].split('&')[0];
    const response = await axios.get(`https://www.omdbapi.com/?apikey=${apiKey}&i=${req.params.imdbId}`);
    
    if (response.data.Response === 'False') {
      return res.status(404).json({ error: response.data.Error || "Movie not found" });
    }

    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch movie details" });
  }
});

module.exports = router;
