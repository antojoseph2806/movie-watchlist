require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const moviesRouter = require('./routes/movies');
const watchlistRouter = require('./routes/watchlist');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/movies', moviesRouter);
app.use('/api/watchlist', watchlistRouter);

// Centralized error handler
app.use((err, req, res, next) => {
  // Log error without sensitive data
  console.error('Error:', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
