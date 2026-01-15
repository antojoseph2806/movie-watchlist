import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { searchMovies, getWatchlist, addToWatchlist, toggleWatchStatus, removeFromWatchlist } from '../lib/api';

export const Watchlist = () => {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(false);
  const [addingMovieId, setAddingMovieId] = useState(null);
  const [message, setMessage] = useState('');
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadWatchlist();
  }, []);

  const loadWatchlist = async () => {
    try {
      const data = await getWatchlist();
      setWatchlist(data);
    } catch (error) {
      console.error('Failed to load watchlist:', error);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setSearchResults([]);
      setMessage('Enter a movie title');
      return;
    }

    setLoading(true);
    setMessage('');
    try {
      const data = await searchMovies(query);
      setSearchResults(data.results || []);
      if (data.results && data.results.length === 0) {
        setMessage('No results found');
      } else {
        setMessage(data.message || '');
      }
    } catch (error) {
      setMessage('Failed to search movies');
    }
    setLoading(false);
  };

  const handleAdd = async (movie) => {
    const movieData = {
      movie_api_id: movie.movie_api_id,
      title: movie.title,
      year: movie.year,
      poster_url: movie.poster_url
    };
    
    setAddingMovieId(movie.movie_api_id);
    try {
      const result = await addToWatchlist(movieData);
      if (result.error) {
        if (result.error.includes('already in your watchlist')) {
          alert('Already in watchlist');
        } else {
          alert(result.error);
        }
      } else {
        loadWatchlist();
        setSearchResults([]);
        setQuery('');
      }
    } catch (error) {
      alert('Failed to add movie');
    }
    setAddingMovieId(null);
  };

  const handleToggle = async (id) => {
    try {
      await toggleWatchStatus(id);
      loadWatchlist();
    } catch (error) {
      alert('Failed to toggle status');
    }
  };

  const handleRemove = async (id) => {
    try {
      await removeFromWatchlist(id);
      loadWatchlist();
    } catch (error) {
      alert('Failed to remove movie');
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#141414',
      color: '#fff'
    }}>
      {/* Netflix-style Header */}
      <header style={{
        background: '#000',
        padding: '20px 4%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        borderBottom: '1px solid #2f2f2f'
      }}>
        <h1 style={{ 
          color: '#e50914', 
          fontSize: '28px', 
          fontWeight: '700',
          margin: 0,
          letterSpacing: '2px',
          fontFamily: 'Netflix Sans, Helvetica Neue, Segoe UI, Roboto, sans-serif'
        }}>
          WATCHLIST
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <span style={{ color: '#e5e5e5', fontSize: '14px' }}>{user?.email}</span>
          <button 
            onClick={handleSignOut}
            style={{
              background: 'transparent',
              border: '1px solid #e5e5e5',
              color: '#e5e5e5',
              padding: '6px 16px',
              borderRadius: '2px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.3s',
              fontFamily: 'Netflix Sans, Helvetica Neue, Segoe UI, Roboto, sans-serif'
            }}
            onMouseOver={(e) => {
              e.target.style.background = '#e5e5e5';
              e.target.style.color = '#000';
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'transparent';
              e.target.style.color = '#e5e5e5';
            }}
          >
            Sign Out
          </button>
        </div>
      </header>

      <div style={{ padding: '40px 4%', maxWidth: '1800px', margin: '0 auto' }}>
        {/* Search Section */}
        <div style={{ marginBottom: '60px' }}>
          <h2 style={{
            fontSize: '20px',
            fontWeight: '600',
            marginBottom: '20px',
            color: '#e5e5e5',
            fontFamily: 'Netflix Sans, Helvetica Neue, Segoe UI, Roboto, sans-serif'
          }}>
            Search Movies
          </h2>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '12px', maxWidth: '700px' }}>
            <input
              type="text"
              placeholder="Search for movies..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                flex: 1,
                padding: '16px 20px',
                background: '#2f2f2f',
                border: '1px solid #404040',
                borderRadius: '2px',
                color: '#fff',
                fontSize: '15px',
                outline: 'none',
                fontFamily: 'Netflix Sans, Helvetica Neue, Segoe UI, Roboto, sans-serif',
                transition: 'border-color 0.3s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#e5e5e5'}
              onBlur={(e) => e.target.style.borderColor = '#404040'}
            />
            <button 
              type="submit" 
              disabled={loading}
              style={{
                padding: '16px 40px',
                background: '#e50914',
                border: 'none',
                borderRadius: '2px',
                color: '#fff',
                fontSize: '15px',
                fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                transition: 'background 0.3s',
                fontFamily: 'Netflix Sans, Helvetica Neue, Segoe UI, Roboto, sans-serif',
                letterSpacing: '0.5px'
              }}
              onMouseOver={(e) => !loading && (e.target.style.background = '#f40612')}
              onMouseOut={(e) => !loading && (e.target.style.background = '#e50914')}
            >
              {loading ? 'SEARCHING...' : 'SEARCH'}
            </button>
          </form>
          {message && <p style={{ marginTop: '15px', color: '#b3b3b3', fontSize: '14px' }}>{message}</p>}
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div style={{ marginBottom: '80px' }}>
            <h2 style={{ 
              fontSize: '24px', 
              fontWeight: '600',
              marginBottom: '30px',
              color: '#e5e5e5',
              fontFamily: 'Netflix Sans, Helvetica Neue, Segoe UI, Roboto, sans-serif'
            }}>
              Search Results
            </h2>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', 
              gap: '24px' 
            }}>
              {searchResults.map((movie) => (
                <div 
                  key={movie.movie_api_id} 
                  style={{ 
                    position: 'relative',
                    transition: 'transform 0.3s ease',
                    cursor: 'pointer'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                  onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <div style={{ 
                    background: '#1f1f1f',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
                  }}>
                    {movie.poster_url ? (
                      <img 
                        src={movie.poster_url} 
                        alt={movie.title} 
                        style={{ 
                          width: '100%', 
                          height: '300px',
                          objectFit: 'cover',
                          display: 'block'
                        }} 
                      />
                    ) : (
                      <div style={{
                        width: '100%',
                        height: '300px',
                        background: '#2f2f2f',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#808080',
                        fontSize: '14px'
                      }}>
                        No Poster
                      </div>
                    )}
                    <div style={{ padding: '16px' }}>
                      <h3 style={{ 
                        fontSize: '15px', 
                        fontWeight: '600',
                        margin: '0 0 6px 0',
                        color: '#e5e5e5',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        fontFamily: 'Netflix Sans, Helvetica Neue, Segoe UI, Roboto, sans-serif'
                      }}>
                        {movie.title}
                      </h3>
                      <p style={{ 
                        fontSize: '13px', 
                        color: '#808080',
                        margin: '0 0 16px 0',
                        fontWeight: '500'
                      }}>
                        {movie.year}
                      </p>
                      <button 
                        onClick={() => handleAdd(movie)}
                        disabled={addingMovieId === movie.movie_api_id}
                        style={{
                          width: '100%',
                          padding: '10px',
                          background: addingMovieId === movie.movie_api_id ? '#404040' : '#e50914',
                          border: 'none',
                          borderRadius: '2px',
                          color: '#fff',
                          fontSize: '13px',
                          fontWeight: '700',
                          cursor: addingMovieId === movie.movie_api_id ? 'not-allowed' : 'pointer',
                          transition: 'background 0.3s',
                          fontFamily: 'Netflix Sans, Helvetica Neue, Segoe UI, Roboto, sans-serif',
                          letterSpacing: '0.5px'
                        }}
                        onMouseOver={(e) => addingMovieId !== movie.movie_api_id && (e.target.style.background = '#f40612')}
                        onMouseOut={(e) => addingMovieId !== movie.movie_api_id && (e.target.style.background = '#e50914')}
                      >
                        {addingMovieId === movie.movie_api_id ? 'ADDING...' : '+ ADD TO LIST'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Watchlist */}
        <div>
          <h2 style={{ 
            fontSize: '24px', 
            fontWeight: '600',
            marginBottom: '30px',
            color: '#e5e5e5',
            fontFamily: 'Netflix Sans, Helvetica Neue, Segoe UI, Roboto, sans-serif'
          }}>
            My Watchlist
          </h2>
          {watchlist.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '80px 20px',
              color: '#808080'
            }}>
              <p style={{ fontSize: '18px', marginBottom: '10px' }}>Your watchlist is empty</p>
              <p style={{ fontSize: '14px' }}>Search for movies above to add them to your list</p>
            </div>
          ) : (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', 
              gap: '24px' 
            }}>
              {watchlist.map((movie) => (
                <div 
                  key={movie.id} 
                  style={{ 
                    position: 'relative',
                    transition: 'transform 0.3s ease'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                  onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <div style={{ 
                    background: '#1f1f1f',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    position: 'relative',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
                  }}>
                    {/* Status Badge */}
                    <div style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      padding: '6px 12px',
                      borderRadius: '2px',
                      background: movie.status === 'Watched' ? '#46d369' : '#ffa500',
                      color: '#000',
                      fontSize: '11px',
                      fontWeight: '700',
                      zIndex: 1,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.4)'
                    }}>
                      {movie.status === 'Watched' ? '✓ WATCHED' : 'NOT WATCHED'}
                    </div>
                    
                    {movie.poster_url ? (
                      <img 
                        src={movie.poster_url} 
                        alt={movie.title} 
                        style={{ 
                          width: '100%', 
                          height: '300px',
                          objectFit: 'cover',
                          display: 'block'
                        }} 
                      />
                    ) : (
                      <div style={{
                        width: '100%',
                        height: '300px',
                        background: '#2f2f2f',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#808080',
                        fontSize: '14px'
                      }}>
                        No Poster
                      </div>
                    )}
                    
                    <div style={{ padding: '16px' }}>
                      <h3 style={{ 
                        fontSize: '15px', 
                        fontWeight: '600',
                        margin: '0 0 6px 0',
                        color: '#e5e5e5',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        fontFamily: 'Netflix Sans, Helvetica Neue, Segoe UI, Roboto, sans-serif'
                      }}>
                        {movie.title}
                      </h3>
                      <p style={{ 
                        fontSize: '13px', 
                        color: '#808080',
                        margin: '0 0 16px 0',
                        fontWeight: '500'
                      }}>
                        {movie.year}
                      </p>
                      
                      {/* Quick Toggle */}
                      <div 
                        onClick={() => handleToggle(movie.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '12px',
                          background: movie.status === 'Watched' ? 'rgba(70, 211, 105, 0.15)' : 'rgba(255, 165, 0, 0.15)',
                          borderRadius: '2px',
                          cursor: 'pointer',
                          marginBottom: '10px',
                          transition: 'all 0.3s',
                          border: `1px solid ${movie.status === 'Watched' ? '#46d369' : '#ffa500'}`
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.background = movie.status === 'Watched' ? 'rgba(70, 211, 105, 0.25)' : 'rgba(255, 165, 0, 0.25)';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.background = movie.status === 'Watched' ? 'rgba(70, 211, 105, 0.15)' : 'rgba(255, 165, 0, 0.15)';
                        }}
                      >
                        <div style={{
                          width: '22px',
                          height: '22px',
                          borderRadius: '50%',
                          background: movie.status === 'Watched' ? '#46d369' : '#666',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '14px',
                          fontWeight: 'bold',
                          color: movie.status === 'Watched' ? '#000' : '#999',
                          transition: 'all 0.3s',
                          flexShrink: 0
                        }}>
                          {movie.status === 'Watched' ? '✓' : ''}
                        </div>
                        <span style={{
                          fontSize: '13px',
                          fontWeight: '600',
                          color: movie.status === 'Watched' ? '#46d369' : '#ffa500',
                          fontFamily: 'Netflix Sans, Helvetica Neue, Segoe UI, Roboto, sans-serif'
                        }}>
                          {movie.status === 'Watched' ? 'Watched' : 'Mark as Watched'}
                        </span>
                      </div>
                      
                      <button 
                        onClick={() => handleRemove(movie.id)}
                        style={{
                          width: '100%',
                          padding: '10px',
                          background: 'transparent',
                          border: '1px solid #e50914',
                          borderRadius: '2px',
                          color: '#e50914',
                          fontSize: '13px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          transition: 'all 0.3s',
                          fontFamily: 'Netflix Sans, Helvetica Neue, Segoe UI, Roboto, sans-serif',
                          letterSpacing: '0.5px'
                        }}
                        onMouseOver={(e) => {
                          e.target.style.background = '#e50914';
                          e.target.style.color = '#fff';
                        }}
                        onMouseOut={(e) => {
                          e.target.style.background = 'transparent';
                          e.target.style.color = '#e50914';
                        }}
                      >
                        REMOVE
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
