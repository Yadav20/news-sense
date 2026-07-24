// server.js
import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import { supabase } from './src/lib/supabaseServer.js';

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = 5000;

app.use(cors());
// ✅ Use a universal body parser configuration
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Middleware to check if Supabase is configured
const checkSupabase = (req, res, next) => {
  if (!supabase) {
    console.error("Supabase client is not configured. Check your .env file and supabaseServer.js.");
    return res.status(500).json({ success: false, error: 'Authentication service is not available. Please check server configuration.' });
  }
  next();
};

// Mock AI analysis function
const analyzeWithAI = async (text) => {
  const credibilityScore = Math.floor(Math.random() * 50) + 50;
  let verdict;
  let reasoning;

  if (credibilityScore >= 80) {
    verdict = "Highly Credible";
    reasoning = "The article's content is consistent with known facts and is supported by reliable sources.";
  } else if (credibilityScore >= 60) {
    verdict = "Moderately Credible";
    reasoning = "The article contains some subjective language or could benefit from more diverse sourcing.";
  } else {
    verdict = "Low Credibility";
    reasoning = "The article uses emotionally charged language and contains unverified claims.";
  }

  return {
    score: credibilityScore,
    verdict: verdict,
    reasoning: reasoning,
  };
};

// Route for fake news detector
app.post('/api/fake-news-check', async (req, res) => {
  const { url, text } = req.body;
  let articleContent = text;

  if (url) {
    try {
      new URL(url);
    } catch (error) {
      return res.status(400).json({ success: false, error: 'Invalid URL format.' });
    }
  }

  if (url) {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      articleContent = await response.text();
    } catch (error) {
      console.error('Error fetching article content:', error);
      return res.status(500).json({ success: false, error: `Failed to fetch article from URL: ${error.message}` });
    }
  }

  if (!articleContent) {
    return res.status(400).json({ success: false, error: 'No article content to analyze.' });
  }

  try {
    const analysis = await analyzeWithAI(articleContent);
    return res.json({ success: true, ...analysis });
  } catch (error) {
    console.error('AI analysis error:', error);
    return res.status(500).json({ success: false, error: 'AI analysis failed.' });
  }
});

// ✅ Apply the middleware to all authentication routes
app.use('/api/auth', checkSupabase);

// Route for User Registration
app.post('/api/auth/register', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Email and password are required.' });
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    if (error.message.includes('User already registered')) {
      return res.status(400).json({ success: false, error: 'User already registered.' });
    }
    return res.status(500).json({ success: false, error: error.message });
  }

  return res.status(200).json({ success: true, message: 'User registered successfully!' });
});

// Route for User Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Email and password are required.' });
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (error.message.includes('Invalid login credentials')) {
      return res.status(400).json({ success: false, error: 'Invalid email or password.' });
    }
    return res.status(500).json({ success: false, error: error.message });
  }

  return res.status(200).json({ success: true, message: 'Login successful!' });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
