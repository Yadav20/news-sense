const API_URL = "http://localhost:5000/api";

export async function fetchRecommendations(userId) {
  const res = await fetch(`${API_URL}/recommend/${userId}`);
  return res.json();
}

export async function sendFeedback(userId, articleId, liked) {
  await fetch(`${API_URL}/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, articleId, liked }),
  });
}
