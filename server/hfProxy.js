// server/hfProxy.js
import express from "express";
import fetch from "node-fetch";

const router = express.Router();

router.post("/huggingface", async (req, res) => {
  try {
    const { text } = req.body;

    const response = await fetch(
      "https://api-inference.huggingface.co/models/mrm8488/bert-tiny-finetuned-fake-news-detection",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.HF_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ inputs: text }),
      }
    );

    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error("HF Proxy error:", err);
    res.status(500).json({ error: "Failed to query Hugging Face" });
  }
});

export default router;
