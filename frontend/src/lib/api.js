import { supabase } from './supabaseClient';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000/api';

const apiFetch = async (path, options = {}) => {
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session?.access_token) {
    throw new Error('No access token available');
  }

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${session.access_token}`,
    ...options.headers
  };

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  return response;
};

export const searchMovies = async (query) => {
  const response = await apiFetch(`/movies/search?query=${encodeURIComponent(query)}`);
  return response.json();
};

export const getWatchlist = async () => {
  const response = await apiFetch('/watchlist');
  return response.json();
};

export const addToWatchlist = async (movie) => {
  const response = await apiFetch('/watchlist', {
    method: 'POST',
    body: JSON.stringify(movie)
  });
  return response.json();
};

export const toggleWatchStatus = async (id) => {
  const response = await apiFetch(`/watchlist/${id}`, {
    method: 'PATCH'
  });
  return response.json();
};

export const removeFromWatchlist = async (id) => {
  const response = await apiFetch(`/watchlist/${id}`, {
    method: 'DELETE'
  });
  return response;
};
