const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Request failed");
  }
  return response.status === 204 ? null : response.json();
}

export const api = {
  movies: () => request("/movies"),
  lists: () => request("/lists"),
  login: (email, password) => request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  logout: () => request("/auth/logout", { method: "POST" }),
  me: () => request("/auth/me"),
  addMovie: (movie) => request("/movies", { method: "POST", body: JSON.stringify(movie) }),
  updateMovie: (id, movie) => request(`/movies/${id}`, { method: "PATCH", body: JSON.stringify(movie) }),
  deleteMovie: (id) => request(`/movies/${id}`, { method: "DELETE" }),
  addViewing: (id, viewing = {}) => request(`/movies/${id}/viewings`, { method: "POST", body: JSON.stringify(viewing) }),
  addList: (list) => request("/lists", { method: "POST", body: JSON.stringify(list) }),
  sendSuggestion: (title) => request("/suggestions", { method: "POST", body: JSON.stringify({ title }) }),
};
