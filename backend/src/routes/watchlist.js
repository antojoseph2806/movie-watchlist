const express = require('express');
const { authenticateUser, supabase } = require('../middleware/auth');
const { z } = require('zod');

const router = express.Router();

const addMovieSchema = z.object({
  movie_api_id: z.string(),
  title: z.string(),
  year: z.string().optional(),
  poster_url: z.string().optional()
});

// GET /api/watchlist - Fetch user's watchlist
router.get('/', authenticateUser, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('watchlist')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/watchlist - Add movie to watchlist
router.post('/', authenticateUser, async (req, res) => {
  try {
    const movieData = addMovieSchema.parse(req.body);
    
    const { data, error } = await supabase
      .from('watchlist')
      .insert({
        user_id: req.user.id,
        movie_api_id: movieData.movie_api_id,
        title: movieData.title,
        year: movieData.year,
        poster_url: movieData.poster_url,
        status: 'Not Watched'
      })
      .select();

    if (error) {
      // Handle unique constraint violation (duplicate)
      if (error.code === '23505') {
        return res.status(409).json({ 
          error: 'This movie is already in your watchlist' 
        });
      }
      throw error;
    }

    res.status(201).json(data[0]);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid movie data' });
    }
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/watchlist/:id - Toggle watch status
router.patch('/:id', authenticateUser, async (req, res) => {
  try {
    // First, fetch the current row to verify ownership and get current status
    const { data: existing, error: fetchError } = await supabase
      .from('watchlist')
      .select('status')
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .single();

    if (fetchError || !existing) {
      return res.status(404).json({ error: 'Movie not found in your watchlist' });
    }

    // Toggle status
    const newStatus = existing.status === 'Watched' ? 'Not Watched' : 'Watched';

    const { data, error } = await supabase
      .from('watchlist')
      .update({ status: newStatus })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select();

    if (error) throw error;
    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/watchlist/:id - Remove movie from watchlist
router.delete('/:id', authenticateUser, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('watchlist')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select();

    if (error) throw error;
    
    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'Movie not found in your watchlist' });
    }

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
