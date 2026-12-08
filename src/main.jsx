import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDown, ArrowLeft, ArrowRight, Bookmark, Check, ChevronDown, Clapperboard,
  Film, Filter, Grid2X2, Heart, List, Menu, Plus, Search, Send, Settings2,
  Shuffle, SlidersHorizontal, Sparkles, Star, X
} from "lucide-react";
import "./styles.css";
import { api } from "./api";

const seedMovies = [
  { id: 1, title: "Arrival", year: 2016, genre: "Sci-Fi", rating: 9.5, status: "Re-watched", date: "Nov 28, 2026", review: "A beautiful reminder that the way we understand time can change everything.", tone: "arrival", art: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=900&q=85" },
  { id: 2, title: "The Shawshank Redemption", year: 1994, genre: "Drama", rating: 9.7, status: "Watched", date: "Nov 20, 2026", review: "Hope is a powerful thing. A near-perfect film.", tone: "shawshank", art: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=900&q=85" },
  { id: 3, title: "Taxi Driver", year: 1976, genre: "Thriller", rating: 9.0, status: "Re-watched", date: "Nov 12, 2026", review: "Uncomfortable, hypnotic and impossible to forget.", tone: "taxi", art: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900&q=85" },
  { id: 4, title: "Interstellar", year: 2014, genre: "Sci-Fi", rating: 10, status: "Re-watched", date: "Oct 30, 2026", review: "Some films stay with you. This one lives there.", tone: "interstellar", art: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=900&q=85" },
  { id: 5, title: "The Grand Budapest Hotel", year: 2014, genre: "Comedy", rating: 8.8, status: "Watched", date: "Oct 18, 2026", review: "A little world crafted with extraordinary care.", tone: "budapest", art: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=900&q=85" },
  { id: 6, title: "Memories of Murder", year: 2003, genre: "Crime", rating: 9.2, status: "Watched", date: "Oct 04, 2026", review: "The final moments hit harder the longer you think about them.", tone: "memories", art: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900&q=85" },
];
const lists = [
  { name: "Sci-Fi & Beyond", count: 21, description: "Worlds beyond our own", color: "violet", films: ["Arrival", "Interstellar", "Blade Runner 2049"] },
  { name: "Mind Games", count: 14, description: "Stories that stay in your head", color: "blue", films: ["Shutter Island", "Memento", "The Prestige"] },
  { name: "Crime & Mystery", count: 18, description: "Follow every clue", color: "amber", films: ["Memories of Murder", "Se7en", "Zodiac"] },
  { name: "Comfort Watches", count: 9, description: "A familiar kind of magic", color: "rose", films: ["The Grand Budapest Hotel", "About Time", "Chef"] },
];

function App() {
  const [page, setPage] = useState("Home");
  const [movies, setMovies] = useState(seedMovies);
  const [listsData, setListsData] = useState(lists);
  const [owner, setOwner] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [randomMovie, setRandomMovie] = useState(null);
  const [suggestion, setSuggestion] = useState("");
  const [sent, setSent] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPoster, setNewPoster] = useState("");
  const [newYear, setNewYear] = useState(String(new Date().getFullYear()));
  const [newGenre, setNewGenre] = useState("Drama");
  const [newStatus, setNewStatus] = useState("Watched");
  const [newRating, setNewRating] = useState("8.0");
  const [newReview, setNewReview] = useState("");
  const [editingMovie, setEditingMovie] = useState(null);

  useEffect(() => {
    Promise.all([api.movies(), api.lists(), api.me().catch(() => null)])
      .then(([movieData, listData, authData]) => {
        if (movieData.movies.length) setMovies(movieData.movies.map((movie) => ({
          ...movie,
          id: movie.id || movie._id,
          art: movie.posterUrl || movie.backdropUrl || seedMovies[0].art,
          tone: "new",
        })));
        if (listData.lists.length) setListsData(listData.lists.map((list) => ({
          ...list,
          count: list.movieIds?.length || 0,
          films: (list.movieIds || []).map((movie) => movie.title || movie),
        })));
        setOwner(authData?.user || null);
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  const toggleOwner = async () => {
    setError("");
    try {
      if (owner) {
        await api.logout();
        setOwner(null);
        setAdminMode(false);
        return;
      }
      setShowLogin(true);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const filtered = useMemo(() => movies.filter(m =>
    (activeFilter === "All" || m.genre === activeFilter || m.status === activeFilter) &&
    m.title.toLowerCase().includes(search.toLowerCase())
  ), [movies, activeFilter, search]);

  const latest = movies.find((movie) => movie.status === "Watched" || movie.status === "Re-watched") || movies[0];

  const pickRandom = () => {
    const pool = movies.filter(m => m.status === "Watched" || m.status === "Re-watched");
    if (pool.length) setRandomMovie(pool[Math.floor(Math.random() * pool.length)]);
  };

  const login = async (e) => {
    e.preventDefault();
    try {
      const result = await api.login(loginEmail, loginPassword);
      setOwner(result.user); setAdminMode(true); setShowLogin(false); setLoginPassword("");
    } catch (requestError) { setError(requestError.message); }
  };

  const addMovie = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const movie = {
      title: newTitle.trim(), year: Number(newYear) || new Date().getFullYear(), posterUrl: newPoster.trim(),
      genre: newGenre, rating: Number(newRating), status: newStatus,
      date: "Just added", review: newReview.trim(), tone: "new",
      art: newPoster.trim() || "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=900&q=85"
    };
    const operation = editingMovie ? api.updateMovie(editingMovie.id, movie) : api.addMovie(movie);
    operation.then(({ movie: saved }) => {
      const normalized = { ...saved, id: saved.id || saved._id, art: saved.posterUrl || movie.art, tone: "new" };
      setMovies(editingMovie ? movies.map((item) => item.id === editingMovie.id ? { ...item, ...normalized } : item) : [normalized, ...movies]);
      setShowAdd(false); setEditingMovie(null); setNewTitle(""); setNewPoster(""); setNewYear(String(new Date().getFullYear())); setNewReview("");
    }).catch((requestError) => setError(requestError.message));
  };

  const editMovie = (movie) => {
    setEditingMovie(movie); setNewTitle(movie.title); setNewPoster(movie.posterUrl || movie.art || ""); setNewYear(String(movie.year || new Date().getFullYear())); setNewGenre(movie.genre); setNewStatus(movie.status || "Watched"); setNewRating(String(movie.rating)); setNewReview(movie.review || ""); setShowAdd(true);
  };

  const deleteMovie = async (movie) => {
    if (!window.confirm(`Delete ${movie.title}?`)) return;
    try { await api.deleteMovie(movie.id); setMovies(movies.filter((item) => item.id !== movie.id)); }
    catch (requestError) { setError(requestError.message); }
  };

  const rewatchMovie = async (movie) => {
    try { await api.addViewing(movie.id); setMovies(movies.map((item) => item.id === movie.id ? { ...item, status: "Re-watched", date: "Just watched" } : item)); }
    catch (requestError) { setError(requestError.message); }
  };

  const createList = async () => {
    const name = window.prompt("List name");
    if (!name?.trim()) return;
    try {
      const result = await api.addList({ name: name.trim(), description: "A personal collection", color: "violet" });
      setListsData([...listsData, { ...result.list, count: 0, films: [] }]);
    } catch (requestError) { setError(requestError.message); }
  };

  return <div className="app-shell">
    <header className="topbar">
      <button className="brand" onClick={() => setPage("Home")} aria-label="Go home">
        <span className="brand-mark"><Clapperboard size={19}/></span>
        <span>ABHAY<span className="brand-light">.</span></span>
      </button>
      <nav className="main-nav">
        {["Home", "Lists", "Suggest"].map(item =>
          <button key={item} className={`nav-link ${page === item ? "active" : ""}`} onClick={() => setPage(item)}>{item}</button>
        )}
      </nav>
      <div className="top-actions">
        <button className="icon-btn" title="Search" onClick={() => document.getElementById("movie-search")?.focus()}><Search size={18}/></button>
        <button className="admin-toggle" onClick={toggleOwner}><Settings2 size={15}/><span>{adminMode ? "Editing on" : "Owner"}</span></button>
        <button className="mobile-menu" onClick={() => setPage(page === "Home" ? "Lists" : "Home")}><Menu/></button>
      </div>
    </header>

    {error && <div role="alert" style={{position:"fixed",top:88,right:20,zIndex:30,background:"#3b2030",border:"1px solid #d77",padding:"12px 16px",borderRadius:10,fontSize:12}}>{error}</div>}

    {page === "Home" && <>
      <section className="hero" style={{"--hero-image": `url(${latest?.art})`}}>
        <div className="hero-shade"></div>
        <div className="hero-content">
          <div className="eyebrow"><span className="eyebrow-line"></span> THE LATEST FRAME <span className="eyebrow-year">{latest?.date}</span></div>
          <h1>{latest?.title || "Your next favourite film."}</h1>
          <div className="hero-meta">
            <span className="rating"><Star size={15} fill="currentColor"/>{latest?.rating?.toFixed(1)}<small>/10</small></span>
            <i></i><span>{latest?.year}</span><i></i><span>{latest?.genre}</span>
            <span className={`status-pill ${latest?.status === "Re-watched" ? "rewatched" : ""}`}>{latest?.status}</span>
          </div>
          <p className="hero-review">{latest?.review}</p>
          <div className="hero-buttons">
            <button className="primary-btn" onClick={() => setPage("Home")}><Film size={16}/> Explore my archive</button>
            <button className="secondary-btn" onClick={pickRandom}><Shuffle size={16}/> Surprise me</button>
          </div>
        </div>
        <div className="hero-bottom"><span>01 <b>/</b> {String(movies.length).padStart(2,"0")}</span><span>AN ARCHIVE OF STORIES</span><ArrowDown size={17}/></div>
      </section>

      <main className="content-wrap">
        <section className="section-head">
          <div><div className="eyebrow muted">THE COLLECTION</div><h2>Films I've <em>experienced.</em></h2><p>A record of stories watched, revisited and remembered.</p></div>
          <div className="head-tools">
            <button className="dice-btn" onClick={pickRandom}><Shuffle size={16}/><span>Random film</span></button>
            {adminMode && <button className="add-btn" onClick={() => { setEditingMovie(null); setShowAdd(true); }}><Plus size={17}/> Add movie</button>}
          </div>
        </section>

        <div className="filter-row">
          <div className="filter-tabs">
            {["All", "Watchlist", "Watched", "Re-watched", "Sci-Fi", "Thriller", "Drama", "Crime"].map(f =>
              <button key={f} className={activeFilter === f ? "selected" : ""} onClick={() => setActiveFilter(f)}>{f}</button>
            )}
          </div>
          <label className="search-box"><Search size={16}/><input id="movie-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Find a film..."/></label>
        </div>

        <div className="movie-grid">
          {filtered.map((movie, i) => <MovieCard key={movie.id} movie={movie} index={i} onOpen={() => setRandomMovie(movie)} owner={owner} onEdit={() => editMovie(movie)} onDelete={() => deleteMovie(movie)} onRewatch={() => rewatchMovie(movie)}/>)}
        </div>
        <div className="archive-footer"><span>YOU'VE REACHED THE END OF THIS REEL</span><span>{movies.length} FILMS IN THE ARCHIVE</span></div>
      </main>
    </>}

    {page === "Lists" && <main className="page-wrap lists-page">
      <div className="page-kicker">A LITTLE ORDER TO THE OBSESSION</div>
      <div className="page-title-row"><div><h1>My <em>Lists.</em></h1><p>Collections by mood, genre, director or whatever makes sense to me.</p></div>{adminMode && <button className="add-btn" onClick={createList}><Plus size={17}/> Create a list</button>}</div>
      <div className="list-grid">{listsData.map((list, i) => <article className={`list-card ${list.color}`} key={list.name}>
        <div className="list-art">
          {list.films.map((film, j) => <div className={`mini-poster p${j+1}`} key={film}><span>{film}</span></div>)}
          <div className="list-count"><List size={14}/>{String(list.count).padStart(2,"0")} FILMS</div>
        </div>
        <div className="list-info"><div><h3>{list.name}</h3><p>{list.description}</p></div><button className="round-arrow"><ArrowRight size={17}/></button></div>
      </article>)}</div>
      <div className="archive-footer"><span>PERSONAL COLLECTIONS</span><span>{listsData.length} LISTS</span></div>
    </main>}

    {page === "Suggest" && <main className="suggest-page">
      <div className="suggest-orb orb-one"></div><div className="suggest-orb orb-two"></div>
      <div className="suggest-card">
        <div className="suggest-icon"><Sparkles size={22}/></div>
        <div className="page-kicker">PASS THE PROJECTOR</div>
        <h1>What's a film<br/>I <em>need</em> to see?</h1>
        <p className="suggest-intro">Got a movie that deserves a place in my watchlist? Leave it here. Your recommendation will land in my private inbox.</p>
        {sent ? <div className="success-state"><div className="success-check"><Check/></div><h3>Recommendation received.</h3><p>Thanks for adding a new possibility to the watchlist.</p><button className="text-btn" onClick={() => {setSent(false);setSuggestion("");}}>Suggest another <ArrowRight size={15}/></button></div> :
          <form onSubmit={async e => {e.preventDefault(); if(!suggestion.trim()) return; try { await api.sendSuggestion(suggestion.trim()); setSent(true); } catch (requestError) { setError(requestError.message); }}}>
            <label className="field-label" htmlFor="suggestion">THE MOVIE TITLE</label>
            <textarea id="suggestion" value={suggestion} onChange={e => setSuggestion(e.target.value)} placeholder="A title, maybe a year or a reason why..." required maxLength={500}/>
            <div className="form-foot"><span>ANONYMOUS · PRIVATE TO ABHAY</span><span>{suggestion.length}/500</span></div>
            <button className="primary-btn submit-btn" type="submit">Send recommendation <Send size={16}/></button>
          </form>
        }
        <div className="privacy-note"><span className="privacy-dot"></span> No account needed. Your name isn't collected.</div>
      </div>
    </main>}

    <footer className="site-footer"><span>ABHAY<span className="brand-light">.</span> <small>A PERSONAL CINEMA ARCHIVE</small></span><span>MADE FOR THE LOVE OF STORIES <Heart size={12}/></span></footer>

    {randomMovie && <div className="modal-backdrop" onClick={() => setRandomMovie(null)}><div className="movie-modal" onClick={e => e.stopPropagation()}>
      <button className="modal-close" onClick={() => setRandomMovie(null)}><X size={18}/></button>
      <div className="modal-art" style={{backgroundImage:`url(${randomMovie.art})`}}></div>
      <div className="modal-copy"><div className="eyebrow muted">PULLED FROM THE ARCHIVE</div><h2>{randomMovie.title}</h2><div className="hero-meta"><span className="rating"><Star size={14} fill="currentColor"/>{randomMovie.rating.toFixed(1)}</span><i></i>{randomMovie.year}<i></i>{randomMovie.genre}<span className={`status-pill ${randomMovie.status === "Re-watched" ? "rewatched" : ""}`}>{randomMovie.status}</span></div><p>{randomMovie.review}</p><button className="secondary-btn" onClick={pickRandom}><Shuffle size={15}/> Another random film</button></div>
    </div></div>}

    {showLogin && <div className="modal-backdrop" onClick={() => setShowLogin(false)}><form className="add-modal" onSubmit={login} onClick={e => e.stopPropagation()}>
      <button type="button" className="modal-close" onClick={() => setShowLogin(false)}><X size={18}/></button>
      <div className="eyebrow muted">PRIVATE ARCHIVE</div><h2>Owner sign in</h2>
      <label>Email<input type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required autoComplete="username"/></label>
      <label>Password<input type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required autoComplete="current-password"/></label>
      <button className="primary-btn submit-btn" type="submit">Unlock editing <Settings2 size={16}/></button>
    </form></div>}

    {showAdd && <div className="modal-backdrop" onClick={() => setShowAdd(false)}><form className="add-modal" onSubmit={addMovie} onClick={e => e.stopPropagation()}>
      <button type="button" className="modal-close" onClick={() => setShowAdd(false)}><X size={18}/></button>
      <div className="eyebrow muted">UPDATE THE ARCHIVE</div><h2>{editingMovie ? "Edit film" : "Add a film"}</h2>
      <label>Movie title<input value={newTitle} onChange={e=>setNewTitle(e.target.value)} placeholder="Enter a title" required/></label>
      <div className="form-two"><label>Release year<input type="number" min="1888" max="3000" value={newYear} onChange={e=>setNewYear(e.target.value)} required/></label><label>Genre<select value={newGenre} onChange={e=>setNewGenre(e.target.value)}>{["Drama","Sci-Fi","Thriller","Crime","Comedy","Horror","Romance","Action"].map(x=><option key={x}>{x}</option>)}</select></label></div>
      <div className="form-two"><label>Viewing status<select value={newStatus} onChange={e=>setNewStatus(e.target.value)}><option>Watchlist</option><option>Watched</option><option>Re-watched</option></select></label><label>Poster URL<input type="url" value={newPoster} onChange={e=>setNewPoster(e.target.value)} placeholder="https://..."/></label></div>
      <label>Your rating<input type="number" min="0" max="10" step="0.1" value={newRating} onChange={e=>setNewRating(e.target.value)}/></label>
      <label>Short review<textarea value={newReview} onChange={e=>setNewReview(e.target.value)} placeholder="What stayed with you?"/></label>
      <button className="primary-btn submit-btn" type="submit">{editingMovie ? "Save changes" : "Add to my archive"} <Plus size={16}/></button>
    </form></div>}
  </div>;
}

function MovieCard({movie, index, onOpen, owner, onEdit, onDelete, onRewatch}) {
  return <article className="movie-card" onClick={onOpen}>
    <div className={`poster poster-${movie.tone}`} style={{backgroundImage:`linear-gradient(180deg, transparent 25%, rgba(5,8,18,.88)), url(${movie.art})`}}>
      <span className={`card-status ${movie.status === "Re-watched" ? "rewatched" : ""}`}>{movie.status === "Re-watched" ? "↻ RE-WATCHED" : "✓ WATCHED"}</span>
      <span className="poster-index">№ {String(index+1).padStart(2,"0")}</span>
      <div className="poster-bottom"><span>{movie.genre.toUpperCase()}</span><span>{movie.year}</span></div>
    </div>
    <div className="movie-info"><div className="movie-title-row"><h3>{movie.title}</h3><span className="small-rating"><Star size={12} fill="currentColor"/>{Number(movie.rating || 0).toFixed(1)}</span></div><p>{movie.review || "A story added to the archive."}</p><div className="movie-date">{movie.date}</div>{owner && <div style={{display:"flex",gap:6,marginTop:10}} onClick={e => e.stopPropagation()}><button className="secondary-btn" style={{padding:"7px 9px",fontSize:10}} onClick={onEdit}>Edit</button><button className="secondary-btn" style={{padding:"7px 9px",fontSize:10}} onClick={onRewatch}>Re-watch</button><button className="secondary-btn" style={{padding:"7px 9px",fontSize:10}} onClick={onDelete}>Delete</button></div>}</div>
  </article>
}

createRoot(document.getElementById("root")).render(<App/>);
