// =============================  
// Imports & Configurations
// =============================
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import fetch from "node-fetch"; 
import hfProxy from "./hfProxy.js";
import extractArticle from "./extractArticle.js";
import natural from "natural"; 
import cron from "node-cron";

import path from "path";
import { fileURLToPath } from "url";

// Needed for proper __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from parent directory
dotenv.config({ path: path.resolve(__dirname, "../.env") });

// Debug check
console.log("Loaded ENV keys:", Object.keys(process.env));
console.log("NEWS_API_KEY loaded:", !!process.env.NEWS_API_KEY);


// =============================
// Initialize Express App
// =============================
const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use((req, res, next) => { 
  if (req.path === "/api/tfidf") {
    console.log(" Incoming TF-IDF request:", req.method, req.body);
  }
  next();
});

// =============================
// Supabase Client
// =============================
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
console.log("Using Supabase URL:", process.env.SUPABASE_URL);
console.log("Using Service Role Key:", !!process.env.SUPABASE_SERVICE_ROLE_KEY);

// =============================
// Preload All Categories into Supabase
// =============================
/**
 * Fetches top headlines for several categories from NewsAPI and upserts them into Supabase.
 * This function serves as the primary data ingestion pipeline.
 */
async function preloadAllCategories() {
  const categories = [
    "technology",
    "science",
    "politics",
    "sports",
    "entertainment",
    "business",
    "health",
    "general",
  ];

  for (const category of categories) {
    try {
      const url = `https://newsapi.org/v2/top-headlines?country=us&category=${category}&pageSize=20&apiKey=${process.env.NEWS_API_KEY}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.status !== "ok" || !data.articles?.length) continue;

      for (const article of data.articles) {
        const { error } = await supabase.from("articles").upsert(
          {
            title: article.title,
            description: article.description,
            content: article.content,
            url: article.url,
            url_to_image: article.urlToImage,
            category: category,
            source_name: article.source?.name || "",
            source_url: article.url,
            published_at: article.publishedAt,
          },
          { onConflict: "url" } 
        );
        if (error) console.error(`Error saving ${category} article:`, error.message);
      }

      console.log(`Loaded ${data.articles.length} ${category} articles`);
    } catch (err) {
      console.error(` Failed to load ${category} category:`, err.message);
    }
  }

  // Refresh TF-IDF model after all categories are inserted
  await buildTFIDFModel();
}

// =============================
// Email Transporter
// =============================
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// =============================
// Middleware
// =============================
app.use(cors());
app.use(express.json());

// Mount routes
app.use("/api", hfProxy); // Proxy for Hugging Face requests
app.use("/api", extractArticle); // Route to extract article content from a URL

// =============================
// Password Hash Functions
// =============================
function hashPasswordMD5(password) {
  return crypto.createHash("md5").update(password).digest("hex");
}
function verifyPasswordMD5(password, hash) {
  return crypto.createHash("md5").update(password).digest("hex") === hash;
}

// =============================
// Routes
// =============================

// ---------- Fetch News ----------
console.log("🔑 NEWS_API_KEY loaded:", !!process.env.NEWS_API_KEY);
app.get("/api/news", async (req, res) => {
  try {
    const { category, q, page = 1 } = req.query;
    const pageSize = 25;

    // Build NewsAPI URL
    let url = "https://newsapi.org/v2/";
    let params = new URLSearchParams({
      apiKey: process.env.NEWS_API_KEY,
      pageSize: pageSize.toString(),
      page: page.toString(),
    });

    if (q) {
      url += "everything";
      params.append("q", q);
    } else {
      url += "top-headlines";
      params.append("country", "us"); 
      if (category) params.append("category", category);
    }

    // Fetch news data
    const response = await fetch(`${url}?${params}`);
    const data = await response.json();

    console.log("Raw NewsAPI response status:", data.status);
    console.log("Articles count:", data.articles?.length || 0);
    console.log("Sample article:", data.articles?.[0]);

    // Debug log after data is defined
    console.log(" News API returned:", data.totalResults || 0, "articles for", category || q || "general");

    if (data.status === "ok" && data.articles?.length) {
      // Save/Upsert fetched articles into Supabase and rebuild TF-IDF model
      for (const article of data.articles) {
  const { error } = await supabase.from("articles").upsert(
    {
      title: article.title,
      description: article.description,
      content: article.content,
      url: article.url,
      url_to_image: article.urlToImage,
      category: category || "general",
      source_name: article.source?.name || "",
      source_url: article.url,
      published_at: article.publishedAt,
    },
    { onConflict: "url" }
  );

  if (error) console.error(" Supabase insert error:", error);
  else console.log("Inserted:", article.title);
}

await buildTFIDFModel();// Refresh model with new data
      res.json(data);
    } else {
      // Fallback: If NewsAPI fails, serve cached articles from Supabase
      console.warn("No results from NewsAPI, falling back to stored articles.");
      const { data: articles } = await supabase
        .from("articles")
        .select("*")
        .order("published_at", { ascending: false })
        .limit(25);

      res.json({
        status: "ok",
        articles: articles || [],
        totalResults: articles?.length || 0,
      });
    }
  } catch (error) {
    console.error("News API error:", error);
    // Return cached data even on error
    const { data: articles } = await supabase
      .from("articles")
      .select("*")
      .order("published_at", { ascending: false })
      .limit(25);

    res.json({
      status: "ok",
      articles: articles || [],
      totalResults: articles?.length || 0,
    });
  }
});


// ---------- User Registration ----------
app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Use Supabase's built-in signUp for simplified registration
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });
    if (authError) throw authError;

    // User is created and logged in immediately
    res.json({
      success: true,
      message: "Registration successful. You are now logged in.",
      userId: authData.user.id,
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(400).json({ error: error.message });
  }
});

// ---------- General TF-IDF Recommendations for Home Page ----------
app.get("/api/tfidf", async (req, res) => {
  try {
    if (!articlesCache.length) {
      console.warn("TF-IDF model empty, rebuilding...");
      await buildTFIDFModel();
    }

    if (!articlesCache.length) {
      return res.status(400).json({ error: "No articles loaded into TF-IDF model" });
    }

    // Shuffle the articles randomly to get a mix from all categories
    const shuffled = [...articlesCache].sort(() => Math.random() - 0.5);

    // Group by category to ensure coverage
    const grouped = {};
    for (const article of shuffled) {
      if (!grouped[article.category]) grouped[article.category] = [];
      if (grouped[article.category].length < 3) grouped[article.category].push(article);
    }

    // Flatten and limit to 20 total diverse recommendations
    const recommendations = Object.values(grouped).flat().slice(0, 20);

    res.json({ success: true, recommendations });
  } catch (error) {
    console.error("TF-IDF GET error:", error);
    res.status(500).json({ error: error.message });
  }
});

// ---------- Article Summarization ----------
app.post("/api/summarize", async (req, res) => {
  try {
    const { articleId, content } = req.body;
    // Check for existing summary (caching)
    const { data: existingSummary } = await supabase
      .from("article_summaries")
      .select("summary")
      .eq("article_id", articleId)
      .single();
    if (existingSummary) return res.json({ summary: existingSummary.summary });

    const sentences = content.split(".").filter((s) => s.length > 20);
    const summary = sentences.slice(0, 3).join(".") + ".";
    await supabase.from("article_summaries").insert({
      article_id: articleId,
      summary: summary,
    });
    res.json({ summary });
  } catch (error) {
    console.error("Summarization error:", error);
    res.status(500).json({ error: error.message });
  }
});

// ---------- TF-IDF + Cosine Similarity Recommender ----------
const tfidfModel = new natural.TfIdf();
let articlesCache = [];

/**
 * Build and refresh the TF-IDF model from Supabase articles.
 * Combines title + description + content for richer vectors.
 */
async function buildTFIDFModel() {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select("id, title, description, content, category, url, url_to_image, source_name, published_at")
      .limit(150);

    if (error) {
      console.error("TF-IDF model load error:", error);
      return;
    }

    if (!data || data.length === 0) {
      console.warn("No articles found in Supabase for TF-IDF model.");
      return;
    }

    tfidfModel.documents = []; // clear existing
    articlesCache = data;

    data.forEach((article) => {
      const text =
        [article.title, article.description, article.content]
          .filter(Boolean)
          .join(" ");
      tfidfModel.addDocument(text);
    });

    console.log(`TF-IDF model refreshed with ${data.length} articles.`);
    const counts = data.reduce((acc, a) => {
  acc[a.category] = (acc[a.category] || 0) + 1;
  return acc;
}, {});
console.log("Category breakdown:", counts);

  } catch (err) {
    console.error("Unexpected TF-IDF build error:", err);
  }
}

// Build initial model & refresh every 3 hours
await buildTFIDFModel();
cron.schedule("0 */3 * * *", buildTFIDFModel);

// Personalized recommend route 
app.get("/api/recommend/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ error: "Missing userId" });

    if (!articlesCache.length) {
      await buildTFIDFModel();
      if (!articlesCache.length) return res.status(500).json({ error: "Recommendation model not ready" });
    }
    
    // --- Step 3a: Fetch User Preferences (Categories) ---
    const { data: prefsData } = await supabase
        .from("user_preferences")
        .select("categories")
        .eq("user_id", userId)
        .maybeSingle();
        
    const preferredCategories = prefsData?.categories || [];
    const CATEGORY_BOOST = 1.2;
    
    // --- Step 1a: Define Interaction Weights ---
    const INTERACTION_WEIGHTS = {
      'like': 1.0, 
      'read': 0.25, // Implicit positive interaction
      'dislike': -0.5 // Refined penalty
    };

    // --- Fetch User Interactions (New format: article_interactions) ---
    const { data: interactions } = await supabase
      .from("article_interactions") // Assuming the correct table name from AuthContext
      .select("article_url, interaction_type")
      .eq("user_id", userId);

    const userProfile = {};
    interactions?.forEach(interaction => {
      const { article_url, interaction_type } = interaction;
      const weight = INTERACTION_WEIGHTS[interaction_type] || 0;
      
      const articleInCache = articlesCache.find(x => x.url === article_url);
      if (articleInCache) {
        const docIndex = articlesCache.indexOf(articleInCache);
        tfidfModel.listTerms(docIndex).forEach(t => {
          // Step 1b: Apply weight based on interaction type
          userProfile[t.term] = (userProfile[t.term] || 0) + t.tfidf * weight;
        });
      }
    });

    // --- Cosine similarity & Score Calculation (Step 3b: Apply Category Boost) ---
    const recommendations = articlesCache.map((a, i) => {
      const terms = tfidfModel.listTerms(i);
      let dot = 0, magA = 0, magB = 0;

      // Calculate Cosine Similarity
      terms.forEach(t => {
        const userWeight = userProfile[t.term] || 0;
        dot += userWeight * t.tfidf;
        magA += userWeight ** 2;
        magB += t.tfidf ** 2;
      });
      let similarity = magA && magB ? dot / (Math.sqrt(magA) * Math.sqrt(magB)) : 0;
      
      // Step 3b: Apply Category Boost
      if (preferredCategories.includes(a.category)) {
          similarity *= CATEGORY_BOOST;
      }
      
      return { 
          id: a.id, 
          title: a.title, 
          similarity, 
          url: a.url,
          category: a.category,
          url_to_image: a.url_to_image,
          source_name: a.source_name,
          published_at: a.published_at,
          content: a.content,
      };
    });

    recommendations.sort((a, b) => b.similarity - a.similarity);
    
    // --- Step 2: Implement Hybrid Filtering (Blending) ---
    const PERSONALIZED_COUNT = 7;
    const TRENDING_COUNT = 3;

    // 1. Get the Top N Personalized results
    const personalizedResults = recommendations.slice(0, PERSONALIZED_COUNT);
    const personalizedUrls = personalizedResults.map(r => r.url);

    // 2. Fetch Global Trending Articles (Simple approximation: newest articles)
    const { data: trendingArticles } = await supabase
        .from("articles")
        .select("url, title, url_to_image, source_name, published_at, category, id, content")
        .order("published_at", { ascending: false }) 
        .limit(TRENDING_COUNT * 2); // Fetch more than needed to ensure uniqueness

    // 3. Blend the results
    const uniqueTrending = (trendingArticles || [])
        .filter(t => !personalizedUrls.includes(t.url))
        .map(t => ({ // Normalize trending article structure to match personalized
            ...t,
            similarity: 0, // Set similarity to 0 since it's a popularity boost
        }))
        .slice(0, TRENDING_COUNT); 

    const finalRecommendations = [
      ...personalizedResults, 
      ...uniqueTrending
    ];

    res.json({ success: true, recommendations: finalRecommendations.slice(0, PERSONALIZED_COUNT + TRENDING_COUNT) });
  } catch (error) {
    console.error("Recommendation error:", error);
    res.status(500).json({ error: error.message });
  }
});

// ---------- Feedback (like/dislike) ----------
// NOTE: This route is now redundant as AuthContext handles interactions directly
// via an upsert to the article_interactions table. It is kept for demonstration 
// but is likely unused in the front-end components provided.
app.post("/api/feedback", async (req, res) => {
  try {
    const { userId, articleId, liked } = req.body;
    if (!userId || !articleId)
      return res.status(400).json({ error: "Missing fields" });

    // Assuming a simple record is logged, consistent with 'read' interactions
    const interactionType = liked ? 'like' : 'dislike';
    await supabase
      .from("article_interactions") // Updated table name for consistency
      .upsert({ user_id: userId, article_url: articleId, interaction_type: interactionType });

    res.json({ success: true, message: "Feedback recorded" });
  } catch (error) {
    console.error("Feedback error:", error);
    res.status(500).json({ error: error.message });
  }
});

// ---------- Simple TF-IDF Search ----------
app.post("/api/tfidf", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Text input required" });

    const results = [];
    tfidfModel.tfidfs(text, (i, measure) => {
      results.push({
        articleId: articlesCache[i]?.id,
        title: articlesCache[i]?.title,
        similarity: measure.toFixed(4),
      });
    });
    results.sort((a, b) => b.similarity - a.similarity);
    res.json({ success: true, matches: results.slice(0, 10) });
  } catch (err) {
    console.error("TF-IDF error:", err);
    res.status(500).json({ error: err.message });
  }
});

// =============================
// Build TF-IDF + Preload All Categories
// =============================
await preloadAllCategories();  // Load all categories from NewsAPI
await buildTFIDFModel();       // Build model after preload finishes

// Rebuild every 3 hours to stay fresh
cron.schedule("0 */3 * * *", async () => {
  await preloadAllCategories();
  await buildTFIDFModel();
});


// =============================
// Start Server
// =============================
app.listen(PORT, () => {
  console.log(` Server running on port ${PORT}`);
});