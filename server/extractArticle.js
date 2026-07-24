// server/extractArticle.js
import express from "express";
import fetch from "node-fetch";
import * as unfluff from "unfluff";

const router = express.Router();

router.post("/extract-article", async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "Missing URL" });
    }

    // Fetch raw HTML
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch page: ${response.status}`);
    }
    const html = await response.text();

    // Extract article content
    const parsed = unfluff(html);

    res.json({
      success: true,
      title: parsed.title || "Untitled",
      text: parsed.text || "",
      description: parsed.description || "",
      image: parsed.image || null,
      author: parsed.author || "",
      date: parsed.date || "",
    });
  } catch (error) {
    console.error(" extractArticle error:", error.message);
    res.status(500).json({ error: "Failed to extract article" });
  }
});

export default router;

