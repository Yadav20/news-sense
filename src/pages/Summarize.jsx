import React, { useState, useEffect } from "react";
import { Copy, Loader2, Save, FileText, Link, Sparkles } from "lucide-react";
import { saveSummaryToDatabase } from "../lib/aiServices";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import toast from "react-hot-toast";
import { useLocation } from "react-router-dom";

/**
 * Summarize component provides a tool to generate AI summaries for articles,
 * either by URL (which needs external extraction) or by pasted text.
 * It uses the Hugging Face API and integrates with the user's saved data.
 */
const Summarize = () => {
  const location = useLocation();
  // Parse the URL parameters to check for an incoming article URL from another page
  const params = new URLSearchParams(location.search);
  const incomingUrl = params.get("url");

  // --- State Management ---
  const [articleUrl, setArticleUrl] = useState("");
  const [articleText, setArticleText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [summaryResult, setSummaryResult] = useState(null);
  
  const { user } = useAuth(); // Check user authentication for saving summaries

  /**
   * Effect to pre-fill the article URL input field if a URL was passed
   * via the route's query parameters (e.g., from a NewsCard click).
   */
  useEffect(() => {
    if (incomingUrl) {
      setArticleUrl(incomingUrl);
    }
  }, [incomingUrl]);

  /**
   * Handles initiating the summarization process by calling the Hugging Face API.
   * Prioritizes pasted text over the URL (since URL scraping would need a backend service).
   */
  const handleSummarize = async () => {
    if (!articleUrl && !articleText) {
      toast.error("Please provide either a URL or article text");
      return;
    }

    setIsLoading(true);
    try {
      // Determine content source: use pasted text, or send URL for backend extraction/summarization
      const content = articleText || `Summarize this article: ${articleUrl}`;

      const response = await fetch(
        "https://api-inference.huggingface.co/models/facebook/bart-large-cnn",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_HF_API_KEY}`,
            "Content-Type": "application/json",
          },
          // Send the determined content/URL request to the Hugging Face model
          body: JSON.stringify({ inputs: content }),
        }
      );

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const summaryText = data[0]?.summary_text || "No summary generated.";

      // Normalize and set the result structure for display
      setSummaryResult({
        summary: [summaryText], // Store summary as an array of points
        tags: ["AI", "Summary"],
        sources: [articleUrl || "Custom Input"],
        keyPoints: 1, // Simplified metric
        credibility: { score: 90 }, // Mock credibility score
      });

      toast.success("AI summary generated!");
    } catch (error) {
      toast.error("Failed to summarize article");
      console.error("Summarization error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Copies the generated summary text to the user's clipboard.
   */
  const handleCopy = () => {
    if (summaryResult) {
      // Join summary points with newlines before copying
      navigator.clipboard.writeText(summaryResult.summary.join("\n\n"));
      toast.success("Summary copied to clipboard");
    }
  };

  /**
   * Saves the generated summary data to the user's account via a dedicated service.
   */
  const handleSave = () => {
    if (summaryResult && user) {
      const summaryData = {
        articleUrl: articleUrl,
        originalContent: articleText,
        summary: summaryResult.summary.join("\n\n"),
        summaryType: "default", 
        tags: summaryResult.tags,
        credibilityScore: summaryResult.credibility.score,
      };

      // Call the service function to save to the database
      saveSummaryToDatabase(user.id, summaryData).then((result) => {
        if (result.success) {
          toast.success("Summary saved to your account");
        } else {
          toast.error("Error saving summary");
        }
      });
    } else if (!user) {
      toast.error("Please sign in to save summaries");
    }
  };

  return (
    <div className="min-h-screen bg-white font-serif">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 border-b-2 border-black pb-1">Summarise Article</h1>
          <p className="text-gray-700 font-sans">
            Get AI-powered summaries of news articles and long-form content
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Input Section (Left) */}
          <div className="bg-white border border-gray-300 p-6">
            <div className="space-y-6">
              
              {/* URL Input */}
              <div>
                <label
                  htmlFor="article-url"
                  className="block text-sm font-medium text-gray-700 mb-2 font-sans"
                >
                  <Link className="w-4 h-4 inline mr-2" />
                  Article URL
                </label>
                <input
                  type="url"
                  id="article-url"
                  value={articleUrl}
                  onChange={(e) => setArticleUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-400 rounded-none focus:outline-none focus:ring-2 focus:ring-black focus:border-black font-sans"
                  placeholder="https://example.com/news/ai-markets-rally"
                />
              </div>

              <div className="text-center text-gray-500 font-sans font-bold">OR</div>

              {/* Text Input */}
              <div>
                <label
                  htmlFor="article-text"
                  className="block text-sm font-medium text-gray-700 mb-2 font-sans"
                >
                  <FileText className="w-4 h-4 inline mr-2" />
                  Paste Article Text
                </label>
                <textarea
                  id="article-text"
                  value={articleText}
                  onChange={(e) => setArticleText(e.target.value)}
                  rows={8}
                  className="w-full px-3 py-2 border border-gray-400 rounded-none focus:outline-none focus:ring-2 focus:ring-black focus:border-black resize-none font-sans"
                  placeholder="Full article text pasted..."
                />
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4 border-t border-gray-200">
                <button
                  onClick={handleSummarize}
                  disabled={isLoading || (!articleUrl && !articleText)}
                  // Primary Action Button: Black fill
                  className="flex-1 bg-black text-white py-3 px-6 rounded-none hover:bg-gray-800 transition-colors duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 font-sans"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate Summary</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Results Section (Right) */}
          <div className="bg-white border border-gray-300 p-6">
            {!summaryResult ? (
              // Empty state when no summary is generated
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="font-sans">Ready to analyze the content</p>
                </div>
              </div>
            ) : (
              // Display Summary Results
              <div className="space-y-6">
                
                {/* Summary Header */}
                <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 border border-black rounded-full flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-gray-900" />
                    </div>
                    <span className="font-bold text-gray-900 font-serif">AI Summary</span>
                  </div>
                  <div className="text-sm text-gray-500 font-sans">
                    {new Date().toLocaleTimeString()} • {summaryResult.keyPoints} key points
                  </div>
                </div>

                {/* Summary Content Points */}
                <div className="space-y-4">
                  {summaryResult.summary.map((point, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-black rounded-full mt-2 flex-shrink-0"></div>
                      <p className="text-gray-900 leading-relaxed font-serif">{point}</p>
                    </div>
                  ))}
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
                  {summaryResult.tags.map((tag) => (
                    <span
                      key={tag}
                      // Monochromatic Tag Style
                      className="px-3 py-1 border border-gray-400 bg-gray-50 text-gray-700 rounded-none text-xs font-sans font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Sources & Action Buttons */}
                <div className="border-t pt-4">
                  <p className="text-sm text-gray-700 mb-4 font-sans">
                    Source: {summaryResult.sources.join(", ")}
                  </p>
                  
                  <div className="flex space-x-2">
                    {/* Copy Button */}
                    <button
                      onClick={handleCopy}
                      className="flex-1 bg-white border border-black text-black py-2 px-4 rounded-none hover:bg-black hover:text-white transition-colors duration-200 font-medium flex items-center justify-center space-x-2 font-sans"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Copy Summary</span>
                    </button>
                    
                    {/* Save Button */}
                    <button
                      onClick={handleSave}
                      className="flex-1 bg-white border border-gray-400 text-gray-700 py-2 px-4 rounded-none hover:bg-gray-100 transition-colors duration-200 font-medium flex items-center justify-center space-x-2 font-sans"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Summary</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Summarize;
