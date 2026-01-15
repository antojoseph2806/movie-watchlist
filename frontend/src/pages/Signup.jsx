import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Signup = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { data, error } = await signUp(email, password);
    
    if (error) {
      setError(error.message);
    } else {
      // If email confirmation is disabled, user is logged in immediately
      if (data.session) {
        navigate('/watchlist');
      } else {
        // If email confirmation is enabled, redirect to login
        navigate('/login');
      }
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(to bottom, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.8) 100%), url("https://assets.nflxext.com/ffe/siteui/vlv3/fc164b4b-f085-44ee-bb7f-ec7df8539eff/d23a1608-7d90-4da1-93d6-bae2fe60a69b/IN-en-20230814-popsignuptwoweeks-perspective_alpha_website_large.jpg")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        background: 'rgba(0, 0, 0, 0.75)',
        padding: '60px 68px 40px',
        borderRadius: '4px',
        maxWidth: '450px',
        width: '100%'
      }}>
        <h1 style={{ 
          color: '#fff', 
          fontSize: '32px', 
          fontWeight: '700',
          marginBottom: '28px',
          fontFamily: 'Netflix Sans, Helvetica Neue, Segoe UI, Roboto, sans-serif'
        }}>
          Sign Up
        </h1>
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '16px 20px',
                background: '#333',
                border: 'none',
                borderRadius: '4px',
                color: '#fff',
                fontSize: '16px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>
          
          <div style={{ marginBottom: '16px' }}>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '16px 20px',
                background: '#333',
                border: 'none',
                borderRadius: '4px',
                color: '#fff',
                fontSize: '16px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>
          
          {error && (
            <div style={{ 
              color: '#e87c03', 
              fontSize: '13px', 
              marginBottom: '16px',
              padding: '10px',
              background: '#e87c0320',
              borderRadius: '4px'
            }}>
              {error}
            </div>
          )}
          
          <button 
            type="submit" 
            disabled={loading}
            style={{
              width: '100%',
              padding: '16px',
              background: '#e50914',
              border: 'none',
              borderRadius: '4px',
              color: '#fff',
              fontSize: '16px',
              fontWeight: '700',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: '24px',
              opacity: loading ? 0.7 : 1,
              transition: 'background 0.2s',
              fontFamily: 'Netflix Sans, Helvetica Neue, Segoe UI, Roboto, sans-serif'
            }}
            onMouseOver={(e) => !loading && (e.target.style.background = '#f40612')}
            onMouseOut={(e) => !loading && (e.target.style.background = '#e50914')}
          >
            {loading ? 'Signing up...' : 'Sign Up'}
          </button>
        </form>
        
        <div style={{ 
          marginTop: '16px',
          color: '#737373',
          fontSize: '16px',
          textAlign: 'center'
        }}>
          Already have an account?{' '}
          <Link 
            to="/login" 
            style={{ 
              color: '#fff',
              textDecoration: 'none',
              fontWeight: '500'
            }}
          >
            Sign in now
          </Link>
        </div>
      </div>
    </div>
  );
};
