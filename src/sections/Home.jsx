import {
  ArrowRight,
  Compass,
  BookOpen,
  Layers,
  TrendingUp,
  Sparkles,
  Library,
  Timer,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { GENRES } from '../data/books';
import BookCard from '../components/BookCard';
import BookCover from '../components/BookCover';

export default function Home({
  books,
  isFavorite,
  onToggleFavorite,
  onViewDetails,
  getLibraryEntry,
  onNavigate,
  onSelectGenreAndExplore,
}) {
  const featuredBooks = books.filter((b) => b.isFeatured).slice(0, 4);
  const trendingBooks = books.filter((b) => b.isTrending).slice(0, 4);
  const heroStack = featuredBooks.slice(0, 3);

  const genreCounts = GENRES.reduce((acc, g) => {
    acc[g.name] = books.filter(
      (b) => b.genre === g.name || b.genres.includes(g.name)
    ).length;
    return acc;
  }, {});

  return (
    <div className="section-stack">
      {/* 1. Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-badge">
              <Sparkles size={14} aria-hidden="true" />
              <span>BOOKVERSE · Discover Books. Explore Ideas. Grow Your Knowledge.</span>
            </div>
            <h1 className="hero-title">Your Next Great Read Starts Here.</h1>
            <p className="hero-subtitle">
              Explore timeless stories, match books to your current mood, organize your personal
              reading library, track daily reading habits in your browser, and find legitimate free
              editions online—all in one calm, thoughtfully crafted reading space.
            </p>
            <div className="hero-actions">
              <button
                type="button"
                className="btn btn--primary btn--lg"
                onClick={() => onNavigate('explore')}
              >
                Explore Books
                <ArrowRight size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn btn--outline btn--lg"
                onClick={() => onNavigate('discover')}
              >
                <Compass size={18} aria-hidden="true" />
                Discover Your Next Read
              </button>
            </div>
            <div className="hero-highlights">
              <div>
                <strong>{books.length} Classics</strong>
                <span>Curated catalog</span>
              </div>
              <div>
                <strong>8 Moods</strong>
                <span>Rule-based matching</span>
              </div>
              <div>
                <strong>5 Platforms</strong>
                <span>Free Reads finder</span>
              </div>
            </div>
          </div>

          <div className="hero-visual" aria-label="Featured book cover showcase">
            <div className="hero-composition">
              {heroStack.map((book, idx) => (
                <button
                  key={book.id}
                  type="button"
                  className={`hero-stack-card hero-stack-card--${idx + 1}`}
                  onClick={() => onViewDetails(book)}
                  aria-label={`View details for ${book.title} by ${book.author}`}
                >
                  <BookCover book={book} size="md" />
                  <span className="hero-stack-card__caption">
                    <strong>{book.title}</strong>
                    <small>{book.author}</small>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Books */}
      <section className="page-band">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Curated Highlights</span>
              <h2>Featured Books</h2>
              <p>Handpicked literary cornerstones ready to explore, save, and read.</p>
            </div>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => onNavigate('explore')}
            >
              View Full Catalog
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="book-grid">
            {featuredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                isFavorite={isFavorite(book.id)}
                onToggleFavorite={onToggleFavorite}
                onViewDetails={onViewDetails}
                libraryEntry={getLibraryEntry(book.id)}
                badgeLabel="Featured"
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Trending Books */}
      <section className="page-band page-band--tinted">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow eyebrow--warm">
                <TrendingUp size={13} aria-hidden="true" />
                Reader Favorites (Sample)
              </span>
              <h2>Trending Books</h2>
              <p>Popular stories readers are revisiting across Mystery, Sci-Fi, Horror, and Romance.</p>
            </div>
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={() => onNavigate('book-insights')}
            >
              Compare in Book Insights
            </button>
          </div>

          <div className="book-grid">
            {trendingBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                isFavorite={isFavorite(book.id)}
                onToggleFavorite={onToggleFavorite}
                onViewDetails={onViewDetails}
                libraryEntry={getLibraryEntry(book.id)}
                badgeLabel="Trending"
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Explore by Genre */}
      <section className="page-band">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Browse by Category</span>
              <h2>Explore by Genre</h2>
              <p>Select any genre to jump straight into filtered discovery.</p>
            </div>
          </div>

          <div className="genre-grid">
            {GENRES.map((genre) => (
              <button
                key={genre.id}
                type="button"
                className="genre-card"
                onClick={() => onSelectGenreAndExplore(genre.name)}
              >
                <div
                  className="genre-card__accent"
                  style={{ backgroundColor: genre.accent }}
                  aria-hidden="true"
                />
                <div className="genre-card__content">
                  <div className="genre-card__top">
                    <h3>{genre.name}</h3>
                    <span className="genre-card__count">
                      {genreCounts[genre.name] || 0} books
                    </span>
                  </div>
                  <p>{genre.description}</p>
                  <span className="genre-card__cta">
                    Browse {genre.name} <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why BOOKVERSE? */}
      <section className="page-band page-band--tinted">
        <div className="container">
          <div className="section-heading section-heading--centered">
            <span className="eyebrow">Built for Thoughtful Readers</span>
            <h2>Why BOOKVERSE?</h2>
            <p>
              Everything you need to find compelling stories, understand their tone, and stay
              consistent with your reading goals.
            </p>
          </div>

          <div className="benefits-grid">
            <div className="benefit-card">
              <div className="benefit-card__icon">
                <Compass size={22} aria-hidden="true" />
              </div>
              <h3>Creative Discovery</h3>
              <p>
                Find books by mood, take our rule-based Book Matchmaker Quiz, or wander the
                interactive Book Universe connection map.
              </p>
            </div>

            <div className="benefit-card">
              <div className="benefit-card__icon">
                <Library size={22} aria-hidden="true" />
              </div>
              <h3>Personal Organization</h3>
              <p>
                Organize Want to Read, Currently Reading, Completed shelves, and Favorites—all
                automatically synced in your browser.
              </p>
            </div>

            <div className="benefit-card">
              <div className="benefit-card__icon">
                <Timer size={22} aria-hidden="true" />
              </div>
              <h3>Progress & Habit Tracking</h3>
              <p>
                Track chapter progress percentages, run a live reading timer, meet daily minute
                goals, and build your reading streak.
              </p>
            </div>

            <div className="benefit-card">
              <div className="benefit-card__icon">
                <Globe size={22} aria-hidden="true" />
              </div>
              <h3>Legitimate Free Reads</h3>
              <p>
                Locate official public-domain pages and reputable digital library searches without
                leaving safe, legitimate reading ecosystems.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About BOOKVERSE */}
      <section id="about-bookverse" className="page-band">
        <div className="container">
          <div className="about-panel">
            <div className="about-panel__text">
              <span className="eyebrow">About BOOKVERSE</span>
              <h2>A Calm Companion for Lifelong Readers</h2>
              <p>
                <strong>What BOOKVERSE is:</strong> BOOKVERSE is a modern book discovery and digital
                reading companion that brings curated literary browsing, mood-based exploration,
                spoiler-free book insights, personal shelf tracking, and external free-read discovery
                together under one roof.
              </p>
              <p>
                <strong>Our purpose & mission:</strong> Our mission is to make discovering great
                ideas effortless, respectful of copyright, and deeply rewarding—helping readers move
                from curiosity to consistent daily reading habits.
              </p>
            </div>
            <div className="about-panel__highlights">
              <div className="about-mini">
                <Layers size={18} aria-hidden="true" />
                <div>
                  <strong>6 Integrated Sections</strong>
                  <span>Home, Explore, Discover, Reading Hub, Book Insights, Free Reads</span>
                </div>
              </div>
              <div className="about-mini">
                <BookOpen size={18} aria-hidden="true" />
                <div>
                  <strong>Spoiler-Free Depth</strong>
                  <span>Book DNA profiles & side-by-side comparison before you commit</span>
                </div>
              </div>
              <div className="about-mini">
                <ShieldCheck size={18} aria-hidden="true" />
                <div>
                  <strong>Respectful & Transparent</strong>
                  <span>Frontend-only browser storage with clearly labeled demo content</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Call to Action */}
      <section className="page-band">
        <div className="container">
          <div className="cta-banner">
            <div>
              <h2>Ready to Build Your Personal Reading Library?</h2>
              <p>
                Browse the full catalog, save your favorites, or set a 15-minute daily goal in your
                Reading Hub today.
              </p>
            </div>
            <div className="cta-banner__actions">
              <button
                type="button"
                className="btn btn--accent btn--lg"
                onClick={() => onNavigate('explore')}
              >
                Start Exploring Books
              </button>
              <button
                type="button"
                className="btn btn--light btn--lg"
                onClick={() => onNavigate('reading-hub')}
              >
                Open Reading Hub
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
