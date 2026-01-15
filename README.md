# Movie Watchlist Application

A full-stack movie watchlist application with Netflix-inspired design, allowing users to search for movies, add them to their personal watchlist, and track their watch status.

## 🎯 Tech Stack

### Frontend
- **React** (v18+) - UI library
- **Vite** - Build tool and dev server
- **React Router DOM** - Client-side routing
- **Supabase JS Client** - Authentication and API client
- **Axios** - HTTP client for API requests

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Supabase** - Authentication and database
- **Zod** - Schema validation
- **Morgan** - HTTP request logger
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

### External APIs
- **OMDb API** - Movie data and search

## 🗄️ Database

**Database Provider:** Supabase (PostgreSQL)

### Database Schema

#### `watchlist` Table
```sql
CREATE TABLE watchlist (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  movie_api_id TEXT NOT NULL,
  title TEXT NOT NULL,
  year TEXT,
  poster_url TEXT,
  status TEXT DEFAULT 'Not Watched' CHECK (status IN ('Watched', 'Not Watched')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, movie_api_id)
);

-- Index for faster queries
CREATE INDEX idx_watchlist_user_id ON watchlist(user_id);
CREATE INDEX idx_watchlist_created_at ON watchlist(created_at DESC);
```

### Row Level Security (RLS) Policies

```sql
-- Enable RLS
ALTER TABLE watchlist ENABLE ROW LEVEL SECURITY;

-- Users can only read their own watchlist
CREATE POLICY "Users can view own watchlist" 
  ON watchlist FOR SELECT 
  USING (auth.uid() = user_id);

-- Users can only insert their own movies
CREATE POLICY "Users can insert own movies" 
  ON watchlist FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Users can only update their own movies
CREATE POLICY "Users can update own movies" 
  ON watchlist FOR UPDATE 
  USING (auth.uid() = user_id);

-- Users can only delete their own movies
CREATE POLICY "Users can delete own movies" 
  ON watchlist FOR DELETE 
  USING (auth.uid() = user_id);
```

## 🔐 Authentication Method

**Authentication Provider:** Supabase Auth

### Authentication Flow
1. **Sign Up:** User creates account with email/password
2. **Sign In:** User logs in with credentials
3. **JWT Token:** Supabase issues a JWT access token
4. **Token Storage:** Token stored securely by Supabase client (localStorage with encryption)
5. **API Requests:** Token sent in `Authorization: Bearer <token>` header
6. **Token Validation:** Backend validates token using Supabase Admin SDK

### JWT Validation Implementation

The backend validates JWT tokens on every protected endpoint:

```javascript
// middleware/auth.js
const authenticateUser = async (req, res, next) => {
  // 1. Extract token from Authorization header
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  // 2. Validate token using Supabase Admin SDK
  const { data: { user }, error } = await supabase.auth.getUser(token);

  if (error || !user) {
    return res.status(401).json({ error: 'Invalid token' });
  }

  // 3. Attach user to request object
  req.user = user;
  next();
};
```

**Key Security Features:**
- Token validated server-side using Supabase Admin API
- User ID extracted from verified token (never from client request)
- All database operations use `req.user.id` to ensure user isolation
- Tokens expire automatically (managed by Supabase)

## 🔒 API Key Protection

### OMDb API Key Security

The OMDb API key is **only stored and used on the backend**, never exposed to the frontend:

1. **Environment Variable:** Key stored in `backend/.env`
2. **Server-Side Only:** All OMDb API calls made from backend
3. **Protected Endpoint:** Frontend calls backend endpoint, which then calls OMDb
4. **No Client Exposure:** API key never sent to browser

```javascript
// Backend route (movies.js)
router.get('/search', authenticateUser, async (req, res) => {
  // API key accessed only on server
  const apiKey = process.env.MDB_API_KEY.split('apikey=')[1].split('&')[0];
  
  // Server makes request to OMDb
  const response = await axios.get(`https://www.omdbapi.com/?apikey=${apiKey}&s=${query}&type=movie`);
  
  // Only movie data returned to client
  res.json({ results });
});
```

## 🚀 Local Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Supabase account
- OMDb API key

### 1. Clone Repository
```bash
git clone <repository-url>
cd movie-watchlist
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your credentials
# Required variables:
# - PORT=4000
# - SUPABASE_URL=your_supabase_project_url
# - SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
# - MDB_API_KEY=https://www.omdbapi.com/?apikey=your_key&t=Inception

# Start backend server
npm start
```

Backend will run on `http://localhost:4000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory (from root)
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your credentials
# Required variables:
# - VITE_SUPABASE_URL=your_supabase_project_url
# - VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
# - VITE_BACKEND_URL=http://localhost:4000/api

# Start frontend dev server
npm run dev
```

Frontend will run on `http://localhost:5173`

### 4. Database Setup

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run the database schema SQL (see Database Schema section above)
4. Enable Row Level Security policies
5. (Optional) Disable email confirmation in Authentication settings for development

## 🔑 Environment Variables

### Backend (`backend/.env`)
```env
PORT=4000
SUPABASE_URL=https://lcsjckxriunjfhbkspqp.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_secret_Ldbjt0HqdeKBRMhBgKKmog_ou51Eaxd
MDB_API_KEY=https://www.omdbapi.com/?apikey=3dc8d814&t=Inception
```

### Frontend (`frontend/.env`)
```env
VITE_SUPABASE_URL=https://lcsjckxriunjfhbkspqp.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable__1QOiDVJ4XkMbIkRxPpURg_pvFDgjOI
VITE_BACKEND_URL=http://localhost:4000/api
```

### Getting Credentials

**Supabase:**
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to Settings → API
4. Copy Project URL for `SUPABASE_URL`
5. Copy `anon/public` key for `VITE_SUPABASE_ANON_KEY`
6. Copy `service_role` key for `SUPABASE_SERVICE_ROLE_KEY`

**OMDb API:**
1. Go to [OMDb API](http://www.omdbapi.com/apikey.aspx)
2. Request a free API key
3. Use format: `https://www.omdbapi.com/?apikey=YOUR_KEY&t=Inception`

## 📡 API Endpoints

### Authentication
All endpoints except `/signup` and `/login` require JWT authentication.

### Movies Endpoints

#### Search Movies
```http
GET /api/movies/search?query=inception
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "results": [
    {
      "movie_api_id": "tt1375666",
      "title": "Inception",
      "year": "2010",
      "poster_url": "https://..."
    }
  ]
}
```

#### Get Movie Details
```http
GET /api/movies/:imdbId
Authorization: Bearer <jwt_token>
```

### Watchlist Endpoints

#### Get User's Watchlist
```http
GET /api/watchlist
Authorization: Bearer <jwt_token>
```

**Response:**
```json
[
  {
    "id": "uuid",
    "user_id": "uuid",
    "movie_api_id": "tt1375666",
    "title": "Inception",
    "year": "2010",
    "poster_url": "https://...",
    "status": "Not Watched",
    "created_at": "2024-01-15T10:30:00Z"
  }
]
```

#### Add Movie to Watchlist
```http
POST /api/watchlist
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "movie_api_id": "tt1375666",
  "title": "Inception",
  "year": "2010",
  "poster_url": "https://..."
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "movie_api_id": "tt1375666",
  "title": "Inception",
  "year": "2010",
  "poster_url": "https://...",
  "status": "Not Watched",
  "created_at": "2024-01-15T10:30:00Z"
}
```

**Response (409 - Duplicate):**
```json
{
  "error": "This movie is already in your watchlist"
}
```

#### Toggle Watch Status
```http
PATCH /api/watchlist/:id
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "id": "uuid",
  "status": "Watched"
}
```

#### Remove from Watchlist
```http
DELETE /api/watchlist/:id
Authorization: Bearer <jwt_token>
```

**Response:** 204 No Content

### Example cURL Requests

```bash
# Get watchlist
curl -X GET http://localhost:4000/api/watchlist \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Search movies
curl -X GET "http://localhost:4000/api/movies/search?query=inception" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Add to watchlist
curl -X POST http://localhost:4000/api/watchlist \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "movie_api_id": "tt1375666",
    "title": "Inception",
    "year": "2010",
    "poster_url": "https://..."
  }'

# Toggle status
curl -X PATCH http://localhost:4000/api/watchlist/uuid-here \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Remove from watchlist
curl -X DELETE http://localhost:4000/api/watchlist/uuid-here \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## 🛡️ Security Features

1. **JWT Authentication:** All protected routes require valid JWT token
2. **User Isolation:** Database queries filtered by authenticated user ID
3. **Row Level Security:** Supabase RLS policies enforce data access rules
4. **API Key Protection:** OMDb key never exposed to frontend
5. **Input Validation:** Zod schemas validate all user inputs
6. **CORS Configuration:** Restricted to specific frontend origin
7. **Duplicate Prevention:** Unique constraint on (user_id, movie_api_id)
8. **Server-Side Validation:** All business logic on backend

## 📁 Project Structure

```
movie-watchlist/
├── backend/
│   ├── src/
│   │   ├── middleware/
│   │   │   └── auth.js          # JWT validation middleware
│   │   ├── routes/
│   │   │   ├── movies.js        # Movie search endpoints
│   │   │   └── watchlist.js     # Watchlist CRUD endpoints
│   │   └── server.js            # Express app setup
│   ├── .env                     # Backend environment variables
│   ├── .env.example             # Environment template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Auth state management
│   │   ├── lib/
│   │   │   ├── api.js           # API client functions
│   │   │   └── supabaseClient.js
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   └── Watchlist.jsx
│   │   ├── App.jsx              # Route configuration
│   │   └── main.jsx
│   ├── .env                     # Frontend environment variables
│   ├── .env.example             # Environment template
│   └── package.json
├── README.md
└── SECURITY.md
```

## 🎨 Features

- ✅ User authentication (signup/login/logout)
- ✅ Movie search with OMDb API
- ✅ Add movies to personal watchlist
- ✅ Mark movies as watched/not watched
- ✅ Remove movies from watchlist
- ✅ Netflix-inspired UI design
- ✅ Responsive layout
- ✅ User-specific data isolation
- ✅ Duplicate prevention
- ✅ Real-time status updates

## 🐛 Troubleshooting

**Backend won't start:**
- Check if `.env` file exists and has correct values
- Verify Supabase URL and service role key
- Ensure port 4000 is not in use

**Frontend shows blank page:**
- Check browser console for errors
- Verify `.env` file has correct Supabase anon key
- Ensure backend is running on port 4000

**Authentication errors:**
- Verify Supabase credentials are correct
- Check if email confirmation is disabled in Supabase (for development)
- Clear browser localStorage and try again

**Movies not loading:**
- Verify OMDb API key is valid
- Check backend logs for API errors
- Ensure JWT token is being sent in requests

## 👨‍💻 Author

Anto Joseph
