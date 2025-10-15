import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { Pool, neonConfig } from '@neondatabase/serverless';
import jwt from 'jsonwebtoken';
import ws from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from mobile/.env
dotenv.config({ path: join(__dirname, '..', '.env') });

// Configure Neon database
neonConfig.webSocketConstructor = ws;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const app = express();
const PORT = process.env.MOBILE_BACKEND_PORT || 3001;

// Middleware
app.use(cors({
  origin: [
    'http://localhost:8081',
    'http://127.0.0.1:8081',
    'http://localhost:8082',
    'http://127.0.0.1:8082',
    'http://localhost:19006',
    'http://127.0.0.1:19006',
    'exp://localhost:8081',
    'exp://127.0.0.1:8081',
  ],
  credentials: true,
}));
app.use(express.json());

// Google OAuth configuration
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const AUTH_SECRET = process.env.AUTH_SECRET;
const WEATHER_API_KEY = process.env.WEATHER_API_KEY;

// Store for temporary OAuth states (in production, use Redis)
const oauthStates = new Map();

// Sign up with credentials
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    console.log('📱 Mobile: Sign up request:', email);

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Check if user already exists
    const existingUser = await pool.query(
      'SELECT id FROM auth_users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'EmailCreateAccount' });
    }

    // Create new user (password will be hashed in production)
    const userResult = await pool.query(
      'INSERT INTO auth_users (name, email, "emailVerified") VALUES ($1, $2, $3) RETURNING id, email, name, image',
      [name || email.split('@')[0], email, new Date()]
    );

    const user = userResult.rows[0];

    // Create credentials account
    await pool.query(
      'INSERT INTO auth_accounts ("userId", type, provider, "providerAccountId", password) VALUES ($1, $2, $3, $4, $5)',
      [user.id, 'credentials', 'credentials-signup', email, password]
    );

    // Generate JWT token
    const token = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        name: user.name,
      },
      AUTH_SECRET,
      { expiresIn: '30d' }
    );

    console.log('✅ Mobile: Sign up successful:', user.id);

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
      },
      token,
    });
  } catch (error) {
    console.error('❌ Mobile: Sign up error:', error);
    res.status(500).json({ error: 'CredentialsSignup' });
  }
});

// Sign in with credentials
app.post('/api/auth/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('📱 Mobile: Sign in request:', email);

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const userResult = await pool.query(
      'SELECT id, email, name, image FROM auth_users WHERE email = $1',
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: 'CredentialsSignin' });
    }

    const user = userResult.rows[0];

    // Verify credentials (password will be hashed in production)
    const accountResult = await pool.query(
      'SELECT password FROM auth_accounts WHERE "userId" = $1 AND provider = $2',
      [user.id, 'credentials-signup']
    );

    if (accountResult.rows.length === 0 || accountResult.rows[0].password !== password) {
      return res.status(401).json({ error: 'CredentialsSignin' });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        name: user.name,
      },
      AUTH_SECRET,
      { expiresIn: '30d' }
    );

    console.log('✅ Mobile: Sign in successful:', user.id);

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
      },
      token,
    });
  } catch (error) {
    console.error('❌ Mobile: Sign in error:', error);
    res.status(500).json({ error: 'CredentialsSignin' });
  }
});

// Get Google OAuth URL
app.post('/api/auth/google/signin', (req, res) => {
  try {
    console.log('📱 Mobile: Generating Google OAuth URL');

    if (!GOOGLE_CLIENT_ID) {
      return res.status(500).json({ error: 'Google OAuth not configured' });
    }

    // Generate state for CSRF protection
    const state = Math.random().toString(36).substring(7);
    oauthStates.set(state, { timestamp: Date.now() });

    // Clean up old states (older than 10 minutes)
    for (const [key, value] of oauthStates.entries()) {
      if (Date.now() - value.timestamp > 600000) {
        oauthStates.delete(key);
      }
    }

    const params = new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      redirect_uri: `http://localhost:${PORT}/api/auth/google/callback`,
      response_type: 'code',
      scope: 'openid email profile',
      state,
    });

    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;

    console.log('✅ Mobile: Generated OAuth URL');
    res.json({ url: googleAuthUrl });
  } catch (error) {
    console.error('❌ Mobile: Error generating OAuth URL:', error);
    res.status(500).json({ error: 'Failed to generate OAuth URL' });
  }
});

// Google OAuth callback
app.get('/api/auth/google/callback', async (req, res) => {
  try {
    const { code, state } = req.query;

    console.log('📱 Mobile: Received Google OAuth callback');

    if (!code) {
      return res.send(`
        <!DOCTYPE html>
        <html>
        <head><title>Authentication Error</title></head>
        <body>
          <script>
            window.location.href = 'levelup://signin?error=${encodeURIComponent('No authorization code received')}';
          </script>
          <p>Authentication failed. Redirecting back to app...</p>
        </body>
        </html>
      `);
    }

    // Verify state
    if (!oauthStates.has(state)) {
      return res.send(`
        <!DOCTYPE html>
        <html>
        <head><title>Authentication Error</title></head>
        <body>
          <script>
            window.location.href = 'levelup://signin?error=${encodeURIComponent('Invalid state parameter')}';
          </script>
          <p>Authentication failed. Redirecting back to app...</p>
        </body>
        </html>
      `);
    }
    oauthStates.delete(state);

    // Exchange code for tokens
    console.log('🔄 Mobile: Exchanging code for tokens');
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: `http://localhost:${PORT}/api/auth/google/callback`,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('❌ Mobile: Token exchange failed:', errorText);
      return res.send(`
        <!DOCTYPE html>
        <html>
        <head><title>Authentication Error</title></head>
        <body>
          <script>
            window.location.href = 'levelup://signin?error=${encodeURIComponent('Token exchange failed')}';
          </script>
          <p>Authentication failed. Redirecting back to app...</p>
        </body>
        </html>
      `);
    }

    const tokens = await tokenResponse.json();

    // Get user info from Google
    console.log('👤 Mobile: Fetching user info');
    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    if (!userInfoResponse.ok) {
      return res.send(`
        <!DOCTYPE html>
        <html>
        <head><title>Authentication Error</title></head>
        <body>
          <script>
            window.location.href = 'levelup://signin?error=${encodeURIComponent('Failed to get user info')}';
          </script>
          <p>Authentication failed. Redirecting back to app...</p>
        </body>
        </html>
      `);
    }

    const googleUser = await userInfoResponse.json();

    // Create or get user from database directly
    console.log('💾 Mobile: Creating/getting user from database');

    let user;
    let userId;
    let authData;

    try {
      // Check if user exists
      const existingUserResult = await pool.query(
        'SELECT id, email, name, image FROM auth_users WHERE email = $1',
        [googleUser.email]
      );

      if (existingUserResult.rows.length > 0) {
        // User exists
        user = existingUserResult.rows[0];
        userId = user.id;
        console.log('👤 Mobile: Existing user found:', userId);
      } else {
        // Create new user
        const createUserResult = await pool.query(
          'INSERT INTO auth_users (name, email, "emailVerified", image) VALUES ($1, $2, $3, $4) RETURNING id, email, name, image',
          [googleUser.name, googleUser.email, new Date(), googleUser.picture]
        );
        user = createUserResult.rows[0];
        userId = user.id;
        console.log('✅ Mobile: New user created:', userId);
      }

      // Check if Google account is linked
      const accountResult = await pool.query(
        'SELECT * FROM auth_accounts WHERE "userId" = $1 AND provider = $2',
        [userId, 'google']
      );

      if (accountResult.rows.length === 0) {
        // Link Google account (note: id is auto-generated, expires_at, refresh_token, id_token, session_state, password are NULL)
        await pool.query(
          'INSERT INTO auth_accounts ("userId", type, provider, "providerAccountId", access_token, expires_at, refresh_token, id_token, scope, session_state, token_type, password) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)',
          [userId, 'oauth', 'google', googleUser.id, '', null, null, null, 'openid email profile', null, 'bearer', null]
        );
        console.log('🔗 Mobile: Google account linked');
      }

      // Generate JWT token
      const token = jwt.sign(
        {
          sub: userId,
          email: user.email,
          name: user.name,
          picture: user.image,
        },
        AUTH_SECRET,
        { expiresIn: '30d' }
      );

      authData = {
        jwt: token,
        user: {
          id: userId,
          email: user.email,
          name: user.name,
          image: user.image,
        },
      };

      console.log('✅ Mobile: Authentication successful');
    } catch (dbError) {
      console.error('❌ Mobile: Database error:', dbError);
      return res.send(`
        <!DOCTYPE html>
        <html>
        <head><title>Authentication Error</title></head>
        <body>
          <script>
            window.location.href = 'levelup://signin?error=${encodeURIComponent('Database error')}';
          </script>
          <p>Authentication failed. Redirecting back to app...</p>
        </body>
        </html>
      `);
    }

    console.log('✅ Mobile: Authentication successful');

    // Redirect back to app with auth data via deep link
    const userData = encodeURIComponent(JSON.stringify(authData.user));
    const deepLink = `levelup://auth/callback?jwt=${encodeURIComponent(authData.jwt)}&user=${userData}`;

    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Authentication Successful</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            margin: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
          }
          .container {
            text-align: center;
            padding: 40px;
            max-width: 400px;
          }
          .checkmark {
            width: 60px;
            height: 60px;
            border-radius: 50%;
            background: white;
            margin: 0 auto 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 36px;
            animation: scaleIn 0.3s ease-out;
          }
          @keyframes scaleIn {
            from { transform: scale(0); }
            to { transform: scale(1); }
          }
          h1 {
            margin: 0 0 10px;
            font-size: 28px;
            font-weight: 600;
          }
          p {
            margin: 0;
            font-size: 16px;
            opacity: 0.9;
          }
          .spinner {
            margin-top: 20px;
          }
          .spinner div {
            width: 8px;
            height: 8px;
            background: white;
            border-radius: 50%;
            display: inline-block;
            margin: 0 3px;
            animation: bounce 1.4s infinite ease-in-out both;
          }
          .spinner div:nth-child(1) { animation-delay: -0.32s; }
          .spinner div:nth-child(2) { animation-delay: -0.16s; }
          @keyframes bounce {
            0%, 80%, 100% { transform: scale(0); }
            40% { transform: scale(1); }
          }
        </style>
        <meta http-equiv="refresh" content="0;url=${deepLink}">
      </head>
      <body>
        <div class="container">
          <div class="checkmark">✓</div>
          <h1>Authentication Successful!</h1>
          <p>Redirecting you back to the app...</p>
          <div class="spinner">
            <div></div>
            <div></div>
            <div></div>
          </div>
        </div>
        <script>
          // Try to redirect immediately
          setTimeout(() => {
            window.location.href = '${deepLink}';
          }, 100);
        </script>
      </body>
      </html>
    `);
  } catch (error) {
    console.error('❌ Mobile: OAuth callback error:', error);
    res.send(`
      <!DOCTYPE html>
      <html>
      <head><title>Authentication Error</title></head>
      <body>
        <script>
          window.location.href = 'levelup://signin?error=${encodeURIComponent('System error')}';
        </script>
        <p>Authentication failed. Redirecting back to app...</p>
      </body>
      </html>
    `);
  }
});

// ============================================
// DAILY PLANNER API ENDPOINTS
// ============================================

// Get events for a specific date
app.get('/api/events', async (req, res) => {
  try {
    const { date, userId } = req.query;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const result = await pool.query(
      'SELECT * FROM events WHERE user_id = $1 AND event_date = $2 ORDER BY start_time',
      [userId, date]
    );

    res.json({ events: result.rows });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Add new event
app.post('/api/events', async (req, res) => {
  try {
    const { userId, event_date, title, start_time, end_time, category } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const result = await pool.query(
      'INSERT INTO events (user_id, event_date, title, start_time, end_time, category) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [userId, event_date, title, start_time, end_time, category]
    );

    res.json({ event: result.rows[0] });
  } catch (error) {
    console.error('Error adding event:', error);
    res.status(500).json({ error: 'Failed to add event' });
  }
});

// Get todos for a specific date
app.get('/api/todos', async (req, res) => {
  try {
    const { date, userId } = req.query;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const result = await pool.query(
      'SELECT * FROM todos WHERE user_id = $1 AND todo_date = $2 ORDER BY created_at',
      [userId, date]
    );

    res.json({ todos: result.rows });
  } catch (error) {
    console.error('Error fetching todos:', error);
    res.status(500).json({ error: 'Failed to fetch todos' });
  }
});

// Add new todo
app.post('/api/todos', async (req, res) => {
  try {
    const { userId, title, todo_date } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const result = await pool.query(
      'INSERT INTO todos (user_id, title, todo_date, completed) VALUES ($1, $2, $3, $4) RETURNING *',
      [userId, title, todo_date, false]
    );

    res.json({ todo: result.rows[0] });
  } catch (error) {
    console.error('Error adding todo:', error);
    res.status(500).json({ error: 'Failed to add todo' });
  }
});

// Update todo completion status
app.put('/api/todos', async (req, res) => {
  try {
    const { id, completed, userId } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const result = await pool.query(
      'UPDATE todos SET completed = $1 WHERE id = $2 AND user_id = $3 RETURNING *',
      [completed, id, userId]
    );

    res.json({ todo: result.rows[0] });
  } catch (error) {
    console.error('Error updating todo:', error);
    res.status(500).json({ error: 'Failed to update todo' });
  }
});

// Get habits and entries for a specific date
app.get('/api/habits', async (req, res) => {
  try {
    const { userId, date } = req.query;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const result = await pool.query(
      `SELECT h.*,
        COALESCE(he.completed, false) as completed,
        he.entry_date
       FROM habits h
       LEFT JOIN habit_entries he ON h.id = he.habit_id AND he.entry_date = $2
       WHERE h.user_id = $1
       ORDER BY h.created_at`,
      [userId, date]
    );

    res.json({ habits: result.rows });
  } catch (error) {
    console.error('Error fetching habits:', error);
    res.status(500).json({ error: 'Failed to fetch habits' });
  }
});

// Add new habit
app.post('/api/habits', async (req, res) => {
  try {
    const { userId, name, icon, color } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const result = await pool.query(
      'INSERT INTO habits (user_id, name, icon, color) VALUES ($1, $2, $3, $4) RETURNING *',
      [userId, name, icon || '⭐', color || '#6366F1']
    );

    res.json({ habit: result.rows[0] });
  } catch (error) {
    console.error('Error adding habit:', error);
    res.status(500).json({ error: 'Failed to add habit' });
  }
});

// Delete habit
app.delete('/api/habits', async (req, res) => {
  try {
    const { id, userId } = req.query;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    await pool.query(
      'DELETE FROM habits WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting habit:', error);
    res.status(500).json({ error: 'Failed to delete habit' });
  }
});

// Toggle habit entry
app.post('/api/habit-entries', async (req, res) => {
  try {
    const { habit_id, user_id, entry_date, completed } = req.body;

    if (!user_id) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const result = await pool.query(
      `INSERT INTO habit_entries (habit_id, entry_date, completed)
       VALUES ($1, $2, $3)
       ON CONFLICT (habit_id, entry_date)
       DO UPDATE SET completed = $3
       RETURNING *`,
      [habit_id, entry_date, completed]
    );

    res.json({ entry: result.rows[0] });
  } catch (error) {
    console.error('Error toggling habit entry:', error);
    res.status(500).json({ error: 'Failed to toggle habit entry' });
  }
});

// Get wellness data for a specific date
app.get('/api/wellness', async (req, res) => {
  try {
    const { date, userId } = req.query;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const result = await pool.query(
      'SELECT * FROM wellness WHERE user_id = $1 AND wellness_date = $2',
      [userId, date]
    );

    if (result.rows.length === 0) {
      // Return default wellness data if none exists
      return res.json({
        wellness: {
          water_ml: 0,
          steps: 0,
          sleep_hours: 0
        }
      });
    }

    res.json({ wellness: result.rows[0] });
  } catch (error) {
    console.error('Error fetching wellness:', error);
    res.status(500).json({ error: 'Failed to fetch wellness data' });
  }
});

// Update wellness data
app.put('/api/wellness', async (req, res) => {
  try {
    const { userId, wellness_date, field, value } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Check if wellness record exists
    const existing = await pool.query(
      'SELECT * FROM wellness WHERE user_id = $1 AND wellness_date = $2',
      [userId, wellness_date]
    );

    let result;
    if (existing.rows.length === 0) {
      // Create new wellness record
      result = await pool.query(
        `INSERT INTO wellness (user_id, wellness_date, ${field})
         VALUES ($1, $2, $3)
         RETURNING *`,
        [userId, wellness_date, value]
      );
    } else {
      // Update existing wellness record
      result = await pool.query(
        `UPDATE wellness
         SET ${field} = $1
         WHERE user_id = $2 AND wellness_date = $3
         RETURNING *`,
        [value, userId, wellness_date]
      );
    }

    res.json({ wellness: result.rows[0] });
  } catch (error) {
    console.error('Error updating wellness:', error);
    res.status(500).json({ error: 'Failed to update wellness data' });
  }
});

// ============================================
// VISION BOARD API ENDPOINTS
// ============================================

// Get vision photos for a user
app.get('/api/vision-photos', async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const result = await pool.query(
      'SELECT * FROM vision_photos WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );

    res.json({ photos: result.rows });
  } catch (error) {
    console.error('Error fetching vision photos:', error);
    res.status(500).json({ error: 'Failed to fetch vision photos' });
  }
});

// Add new vision photo
app.post('/api/vision-photos', async (req, res) => {
  try {
    const { userId, url, caption } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (!url) {
      return res.status(400).json({ error: 'Photo URL is required' });
    }

    const result = await pool.query(
      'INSERT INTO vision_photos (user_id, url, caption) VALUES ($1, $2, $3) RETURNING *',
      [userId, url, caption || '']
    );

    res.json({ photo: result.rows[0] });
  } catch (error) {
    console.error('Error adding vision photo:', error);
    res.status(500).json({ error: 'Failed to add vision photo' });
  }
});

// Delete vision photo
app.delete('/api/vision-photos', async (req, res) => {
  try {
    const { id, userId } = req.query;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    await pool.query(
      'DELETE FROM vision_photos WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting vision photo:', error);
    res.status(500).json({ error: 'Failed to delete vision photo' });
  }
});

// ============================================
// WEATHER API ENDPOINT
// ============================================

// Get weather for a city
app.get('/api/weather/:city', async (req, res) => {
  try {
    const { city } = req.params;

    if (!city) {
      return res.status(400).json({ error: 'City name is required' });
    }

    if (!WEATHER_API_KEY || WEATHER_API_KEY === 'your_weather_api_key_here') {
      // Return mock weather data if API key is not configured
      console.log('⚠️ Weather API key not configured, returning mock data');
      return res.json({
        location: {
          name: city,
          region: '',
          country: 'US',
        },
        current: {
          temp_c: 22,
          temp_f: 72,
          condition: {
            text: 'Partly cloudy',
            icon: '//cdn.weatherapi.com/weather/64x64/day/116.png',
          },
          wind_kph: 10,
          humidity: 65,
        },
      });
    }

    // Fetch weather from WeatherAPI.com
    const weatherResponse = await fetch(
      `https://api.weatherapi.com/v1/current.json?key=${WEATHER_API_KEY}&q=${encodeURIComponent(city)}&aqi=no`
    );

    if (!weatherResponse.ok) {
      throw new Error('Weather API request failed');
    }

    const weatherData = await weatherResponse.json();
    res.json(weatherData);
  } catch (error) {
    console.error('Error fetching weather:', error);
    res.status(500).json({ error: 'Failed to fetch weather data' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Mobile backend running on http://localhost:${PORT}`);
  console.log(`📱 Also accessible at http://10.0.2.2:${PORT} (Android emulator)`);
  console.log(`📱 Google OAuth callback: http://localhost:${PORT}/api/auth/google/callback`);
});
