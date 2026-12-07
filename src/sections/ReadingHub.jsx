import { useState, useMemo } from 'react';
import {
  Library,
  Heart,
  BookOpen,
  CheckCircle2,
  Clock,
  Target,
  Flame,
  Play,
  Pause,
  RotateCcw,
  Trash2,
  Plus,
  Sparkles,
  Award,
} from 'lucide-react';
import BookCover from '../components/BookCover';
import ProgressBar from '../components/ProgressBar';
import { getPersonalizedRecommendations } from '../utils/recommendationRules';

const GOAL_OPTIONS = [15, 20, 30, 60];

function formatDuration(totalSeconds) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

function formatClock(seconds) {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function ReadingHub({
  books,
  tracker,
  demoUser,
  onViewDetails,
  onNavigate,
}) {
  const [libraryFilter, setLibraryFilter] = useState('all');
  const [quickAddBookId, setQuickAddBookId] = useState(books[0]?.id || '');

  const bookMap = useMemo(() => {
    const map = {};
    books.forEach((b) => {
      map[b.id] = b;
    });
    return map;
  }, [books]);

  const favoriteBooks = useMemo(
    () => tracker.favorites.map((id) => bookMap[id]).filter(Boolean),
    [tracker.favorites, bookMap]
  );

  const libraryBooks = useMemo(
    () =>
      tracker.library
        .map((entry) => ({
          entry,
          book: bookMap[entry.bookId],
        }))
        .filter((item) => Boolean(item.book)),
    [tracker.library, bookMap]
  );

  const filteredLibraryBooks = useMemo(() => {
    if (libraryFilter === 'all') return libraryBooks;
    return libraryBooks.filter((item) => item.entry.status === libraryFilter);
  }, [libraryBooks, libraryFilter]);

  const recentBooks = useMemo(
    () => tracker.recentBookIds.map((id) => bookMap[id]).filter(Boolean),
    [tracker.recentBookIds, bookMap]
  );

  const personalized = useMemo(
    () => getPersonalizedRecommendations(books, tracker.library, tracker.favorites),
    [books, tracker.library, tracker.favorites]
  );

  const availableToAdd = useMemo(() => {
    const existing = new Set(tracker.library.map((i) => i.bookId));
    return books.filter((b) => !existing.has(b.id));
  }, [books, tracker.library]);

  const handleQuickAdd = (e) => {
    e.preventDefault();
    const targetId =
      availableToAdd.some((b) => b.id === quickAddBookId)
        ? quickAddBookId
        : availableToAdd[0]?.id;
    if (targetId) {
      tracker.addToLibrary(targetId, 'want');
    }
  };

  return (
    <section className="page-section">
      <div className="container section-stack-md">
        {/* Feature A: Reading Dashboard Header & Stats */}
        <div className="hub-hero">
          <div>
            <span className="eyebrow">Personal Reading Dashboard</span>
            <h1>
              {demoUser
                ? `Welcome back, ${demoUser.name}`
                : 'Welcome to Your Reading Hub'}
            </h1>
            <p>
              Organize your library, update chapter progress, time your reading sessions, and
              build daily momentum—saved locally in this browser.
            </p>
          </div>
          {tracker.library.length === 0 && tracker.favorites.length === 0 && (
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={tracker.loadSampleShelf}
            >
              <Sparkles size={15} aria-hidden="true" />
              Load Sample Starter Shelf
            </button>
          )}
        </div>

        {/* Stat Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-card__icon">
              <Library size={20} aria-hidden="true" />
            </div>
            <div>
              <span className="stat-card__value">{tracker.libraryCounts.total}</span>
              <span className="stat-card__label">In My Library</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--rose">
              <Heart size={20} aria-hidden="true" />
            </div>
            <div>
              <span className="stat-card__value">{tracker.favorites.length}</span>
              <span className="stat-card__label">Favorite Books</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--amber">
              <BookOpen size={20} aria-hidden="true" />
            </div>
            <div>
              <span className="stat-card__value">{tracker.libraryCounts.reading}</span>
              <span className="stat-card__label">Currently Reading</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--emerald">
              <CheckCircle2 size={20} aria-hidden="true" />
            </div>
            <div>
              <span className="stat-card__value">{tracker.libraryCounts.completed}</span>
              <span className="stat-card__label">Completed Books</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--indigo">
              <Clock size={20} aria-hidden="true" />
            </div>
            <div>
              <span className="stat-card__value">
                {formatDuration(tracker.readingStats.totalSeconds || 0)}
              </span>
              <span className="stat-card__label">Total Reading Time</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--teal">
              <Target size={20} aria-hidden="true" />
            </div>
            <div>
              <span className="stat-card__value">{tracker.dailyGoalPercent}%</span>
              <span className="stat-card__label">Daily Goal Progress</span>
            </div>
          </div>
        </div>

        {/* Features E, F, G: Timer, Daily Goal & Streak */}
        <div className="hub-trackers-grid">
          {/* Feature E: Reading Time Tracker */}
          <div className="panel-card">
            <div className="panel-card__head">
              <div>
                <h3>
                  <Clock size={18} aria-hidden="true" /> Reading Time Tracker
                </h3>
                <p>Live stopwatch synced with your daily goal and browser storage.</p>
              </div>
              <span className={`status-dot ${tracker.isRunning ? 'is-live' : ''}`}>
                {tracker.isRunning ? 'Tracking' : 'Paused'}
              </span>
            </div>

            <div className="timer-display" aria-live="polite">
              <span className="timer-display__clock">
                {formatClock(tracker.sessionSeconds)}
              </span>
              <span className="timer-display__meta">
                Current session · Today: {formatDuration(tracker.todaySeconds)}
              </span>
            </div>

            <div className="timer-controls">
              {!tracker.isRunning ? (
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={tracker.startTimer}
                >
                  <Play size={16} aria-hidden="true" />
                  {tracker.sessionSeconds > 0 ? 'Resume' : 'Start'}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn--accent"
                  onClick={tracker.pauseTimer}
                >
                  <Pause size={16} aria-hidden="true" />
                  Pause
                </button>
              )}
              <button
                type="button"
                className="btn btn--outline"
                onClick={tracker.resetTimer}
                title="Reset current session stopwatch"
              >
                <RotateCcw size={16} aria-hidden="true" />
                Reset
              </button>
              <button
                type="button"
                className="btn btn--soft btn--sm"
                onClick={() => tracker.logManualMinutes(5)}
                title="Add 5 minutes of offline reading to today's log"
              >
                +5m Log
              </button>
            </div>
          </div>

          {/* Feature F: Daily Reading Goals */}
          <div className="panel-card">
            <div className="panel-card__head">
              <div>
                <h3>
                  <Target size={18} aria-hidden="true" /> Daily Reading Goal
                </h3>
                <p>Choose your target minutes per day.</p>
              </div>
            </div>

            <div className="goal-options" role="group" aria-label="Daily reading goal minutes">
              {GOAL_OPTIONS.map((mins) => {
                const active = tracker.readingStats.dailyGoalMinutes === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    className={`filter-pill ${active ? 'is-active' : ''}`}
                    onClick={() => tracker.setDailyGoalMinutes(mins)}
                    aria-pressed={active}
                  >
                    {mins} min
                  </button>
                );
              })}
            </div>

            <div className="goal-progress-box">
              <ProgressBar
                value={tracker.todayMinutes}
                max={tracker.readingStats.dailyGoalMinutes}
                label={`${tracker.todayMinutes.toFixed(1)} / ${tracker.readingStats.dailyGoalMinutes} min today`}
                variant={tracker.goalReached ? 'success' : 'primary'}
              />
            </div>

            {tracker.goalReached ? (
              <div className="goal-message goal-message--done">
                <Award size={18} aria-hidden="true" />
                <span>
                  Daily goal reached! Fantastic focus—keep enjoying your book at your own pace.
                </span>
              </div>
            ) : (
              <p className="goal-hint">
                {Math.max(
                  0,
                  tracker.readingStats.dailyGoalMinutes - tracker.todayMinutes
                ).toFixed(1)}{' '}
                minutes remaining to reach today’s reading target.
              </p>
            )}
          </div>

          {/* Feature G: Reading Streak */}
          <div className="panel-card">
            <div className="panel-card__head">
              <div>
                <h3>
                  <Flame size={18} aria-hidden="true" /> Reading Streak
                </h3>
                <p>Consecutive days with reading activity recorded in this browser.</p>
              </div>
            </div>

            <div className="streak-banner">
              <span className="streak-banner__count">
                {tracker.streakInfo.currentStreak}
              </span>
              <div>
                <strong>
                  {tracker.streakInfo.currentStreak === 1 ? 'Day' : 'Days'} Streak
                </strong>
                <span>
                  {tracker.streakInfo.hasLoggedToday
                    ? 'Today’s reading activity is recorded!'
                    : 'Start the timer or log minutes to mark today.'}
                </span>
              </div>
            </div>

            <div className="week-strip" aria-label="Last 7 days reading activity">
              {tracker.streakInfo.weekDays.map((day) => (
                <div
                  key={day.dateKey}
                  className={`week-day ${day.isActive ? 'is-active' : ''} ${
                    day.isToday ? 'is-today' : ''
                  }`}
                  title={`${day.dateKey}: ${day.minutes} min logged`}
                >
                  <span className="week-day__name">{day.dayLabel}</span>
                  <span className="week-day__circle">{day.dayNum}</span>
                </div>
              ))}
            </div>
            <p className="browser-note">
              Streak & weekly calendar reflect activity recorded locally in this browser.
            </p>
          </div>
        </div>

        {/* Features C & D: My Library & Reading Progress Tracker */}
        <div className="panel-card">
          <div className="library-header">
            <div>
              <h2>My Library & Progress Tracker</h2>
              <p>
                Categorize books across Want to Read, Currently Reading, and Completed—and slide
                your reading progress as you go.
              </p>
            </div>

            {availableToAdd.length > 0 && (
              <form className="quick-add-form" onSubmit={handleQuickAdd}>
                <label htmlFor="quick-add-book" className="sr-only">
                  Select a book to add to library
                </label>
                <select
                  id="quick-add-book"
                  className="select-input"
                  value={
                    availableToAdd.some((b) => b.id === quickAddBookId)
                      ? quickAddBookId
                      : availableToAdd[0].id
                  }
                  onChange={(e) => setQuickAddBookId(e.target.value)}
                >
                  {availableToAdd.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} — {b.author}
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn btn--primary btn--sm">
                  <Plus size={15} aria-hidden="true" />
                  Add to Shelf
                </button>
              </form>
            )}
          </div>

          <div className="library-tabs" role="tablist" aria-label="Library categories">
            {[
              { id: 'all', label: `All (${tracker.libraryCounts.total})` },
              { id: 'want', label: `Want to Read (${tracker.libraryCounts.want})` },
              { id: 'reading', label: `Currently Reading (${tracker.libraryCounts.reading})` },
              { id: 'completed', label: `Completed (${tracker.libraryCounts.completed})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={libraryFilter === tab.id}
                className={`tab-btn ${libraryFilter === tab.id ? 'is-active' : ''}`}
                onClick={() => setLibraryFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {filteredLibraryBooks.length === 0 ? (
            <div className="empty-state empty-state--compact">
              <Library size={32} aria-hidden="true" />
              <h3>No books in this category yet</h3>
              <p>
                Use the Quick Add selector above or browse Explore to add books to your library.
              </p>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => onNavigate('explore')}
              >
                Explore Books
              </button>
            </div>
          ) : (
            <div className="library-list">
              {filteredLibraryBooks.map(({ book, entry }) => (
                <article key={book.id} className="library-item">
                  <div className="library-item__cover">
                    <BookCover book={book} size="sm" />
                  </div>

                  <div className="library-item__info">
                    <div className="library-item__head">
                      <div>
                        <span className="genre-tag">{book.genre}</span>
                        <h3>{book.title}</h3>
                        <p>by {book.author}</p>
                      </div>

                      <div className="library-item__actions">
                        <label htmlFor={`status-${book.id}`} className="sr-only">
                          Reading status for {book.title}
                        </label>
                        <select
                          id={`status-${book.id}`}
                          className="select-input select-input--sm"
                          value={entry.status}
                          onChange={(e) =>
                            tracker.updateLibraryStatus(book.id, e.target.value)
                          }
                        >
                          <option value="want">Want to Read</option>
                          <option value="reading">Currently Reading</option>
                          <option value="completed">Completed</option>
                        </select>

                        <button
                          type="button"
                          className="btn btn--outline btn--xs"
                          onClick={() => onViewDetails(book)}
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          className="btn btn--ghost btn--xs btn--danger-text"
                          onClick={() => tracker.removeFromLibrary(book.id)}
                          aria-label={`Remove ${book.title} from My Library`}
                          title="Remove from library"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    {/* Feature D: Progress Tracker */}
                    <div className="library-item__progress">
                      <ProgressBar
                        value={entry.progress}
                        label={
                          entry.status === 'completed'
                            ? 'Completed'
                            : entry.status === 'reading'
                              ? 'Reading Progress'
                              : 'Not Started'
                        }
                        variant={entry.status === 'completed' ? 'success' : 'primary'}
                      />

                      <div className="progress-controls">
                        <label htmlFor={`range-${book.id}`} className="progress-range-label">
                          Update progress:
                        </label>
                        <input
                          id={`range-${book.id}`}
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={entry.progress}
                          onChange={(e) =>
                            tracker.updateReadingProgress(book.id, Number(e.target.value))
                          }
                          aria-label={`Progress percentage for ${book.title}`}
                        />
                        {entry.status !== 'completed' && (
                          <button
                            type="button"
                            className="btn btn--soft btn--xs"
                            onClick={() => tracker.updateReadingProgress(book.id, 100)}
                          >
                            <CheckCircle2 size={14} aria-hidden="true" />
                            Mark Completed
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Feature B: Favorites */}
        <div className="panel-card">
          <div className="panel-card__head">
            <div>
              <h2>
                <Heart size={20} aria-hidden="true" /> Favorites ({favoriteBooks.length})
              </h2>
              <p>Synchronized immediately with Explore, Discover, and Book Details.</p>
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => onNavigate('explore')}
            >
              Browse More
            </button>
          </div>

          {favoriteBooks.length === 0 ? (
            <div className="empty-state empty-state--compact">
              <Heart size={30} aria-hidden="true" />
              <h3>No favorite books yet</h3>
              <p>Click the heart icon on any book card in Explore or Home to save it here.</p>
            </div>
          ) : (
            <div className="favorites-grid">
              {favoriteBooks.map((book) => (
                <article key={book.id} className="favorite-item">
                  <BookCover book={book} size="sm" />
                  <div className="favorite-item__body">
                    <span className="genre-tag">{book.genre}</span>
                    <h4>{book.title}</h4>
                    <p>by {book.author}</p>
                    <div className="favorite-item__actions">
                      <button
                        type="button"
                        className="btn btn--primary btn--xs"
                        onClick={() => onViewDetails(book)}
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        className="btn btn--outline btn--xs"
                        onClick={() => tracker.toggleFavorite(book.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Feature H: Personalized Reading Insights & Rule-Based Picks */}
        <div className="hub-personalized-grid">
          <div className="panel-card">
            <h3>Your Top Genres & Recent Activity</h3>
            {personalized.topGenres.length > 0 ? (
              <div className="tag-row">
                {personalized.topGenres.map((g) => (
                  <span key={g.name} className="chip chip--warm">
                    {g.name} ({g.count})
                  </span>
                ))}
              </div>
            ) : (
              <p className="muted-text">
                Save books to Favorites or My Library to surface your top genres automatically.
              </p>
            )}

            <h4 className="subhead-sm">Recently Explored Books</h4>
            {recentBooks.length > 0 ? (
              <div className="recent-list">
                {recentBooks.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    className="recent-pill"
                    onClick={() => onViewDetails(b)}
                  >
                    <strong>{b.title}</strong>
                    <span>{b.author}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="muted-text">
                Open any book’s details modal to see your recent browsing trail here.
              </p>
            )}
          </div>

          <div className="panel-card">
            <div className="panel-card__head">
              <div>
                <h3>Rule-Based Picks for Your Shelf</h3>
                <p>
                  {personalized.isPersonalized
                    ? 'Matched via shared genres & themes in your library and favorites (non-AI rules).'
                    : 'Starter classics across genres — add books to personalize these rule-based picks.'}
                </p>
              </div>
            </div>

            <div className="rec-mini-grid">
              {personalized.recommendations.map(({ book, reason }) => (
                <article key={book.id} className="rec-mini-card">
                  <BookCover book={book} size="sm" />
                  <div>
                    <strong>{book.title}</strong>
                    <small>{book.author}</small>
                    <p className="rec-mini-card__reason">{reason}</p>
                    <button
                      type="button"
                      className="text-link-btn"
                      onClick={() => onViewDetails(book)}
                    >
                      View Details
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
