import { useEffect } from 'react';
import {
  X,
  Heart,
  Star,
  Clock,
  BookOpen,
  Calendar,
  User,
  Sparkles,
  ExternalLink,
  Check,
  Trash2,
} from 'lucide-react';
import BookCover from './BookCover';
import { BOOK_INSIGHTS } from '../data/bookInsights';

const LIBRARY_STATUS_OPTIONS = [
  { id: 'want', label: 'Want to Read' },
  { id: 'reading', label: 'Currently Reading' },
  { id: 'completed', label: 'Completed' },
];

export default function BookDetailsModal({
  book,
  onClose,
  isFavorite,
  onToggleFavorite,
  libraryEntry,
  onAddToLibrary,
  onUpdateLibraryStatus,
  onRemoveFromLibrary,
  onOpenInsights,
  onOpenFreeReads,
}) {
  useEffect(() => {
    if (!book) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [book, onClose]);

  if (!book) return null;

  const insight = BOOK_INSIGHTS[book.id];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-card modal-card--wide"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close book details"
        >
          <X size={20} />
        </button>

        <div className="book-detail">
          <div className="book-detail__aside">
            <BookCover book={book} size="lg" />

            <div className="book-detail__quick-facts">
              <div className="fact-item">
                <Calendar size={15} aria-hidden="true" />
                <span>Published {book.year}</span>
              </div>
              <div className="fact-item">
                <BookOpen size={15} aria-hidden="true" />
                <span>{book.pages} pages (approx.)</span>
              </div>
              <div className="fact-item">
                <Clock size={15} aria-hidden="true" />
                <span>Est. reading time: {book.readingTimeEstimate}</span>
              </div>
            </div>

            <div className="book-detail__cross-links">
              <button
                type="button"
                className="btn btn--outline btn--sm btn--full"
                onClick={() => {
                  onOpenInsights(book.id);
                  onClose();
                }}
              >
                <Sparkles size={15} aria-hidden="true" />
                Inspect Book DNA & Insights
              </button>
              <button
                type="button"
                className="btn btn--soft btn--sm btn--full"
                onClick={() => {
                  onOpenFreeReads(book);
                  onClose();
                }}
              >
                <ExternalLink size={15} aria-hidden="true" />
                Find Free Reading Sources
              </button>
            </div>
          </div>

          <div className="book-detail__content">
            <div className="book-detail__genres">
              {book.genres.map((g) => (
                <span key={g} className="genre-tag">
                  {g}
                </span>
              ))}
            </div>

            <h2 id="book-modal-title" className="book-detail__title">
              {book.title}
            </h2>
            <p className="book-detail__author">by {book.author}</p>

            {/* Sample rating & demo editorial note */}
            <div className="book-detail__rating-box">
              <span className="rating-pill rating-pill--lg">
                <Star size={16} fill="currentColor" aria-hidden="true" />
                <strong>{book.rating.toFixed(1)}</strong>
                <span>/ 5.0</span>
              </span>
              <span className="book-detail__demo-note">
                {book.reviewCount.toLocaleString()} sample ratings · Demo editorial showcase (not live user reviews)
              </span>
            </div>

            <p className="book-detail__description">{book.fullDescription}</p>

            {/* Themes & Moods */}
            <div className="book-detail__tags-group">
              <span className="meta-label">Themes:</span>
              <div className="tag-row">
                {book.themes.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="book-detail__tags-group">
              <span className="meta-label">Reading Moods:</span>
              <div className="tag-row">
                {book.moods.map((m) => (
                  <span key={m} className="chip chip--warm">
                    {m}
                  </span>
                ))}
              </div>
            </div>

            {/* Sample spoiler-free reading note */}
            {insight && (
              <div className="book-detail__insight-box">
                <h4>Spoiler-Free Reading Preview (Sample Content)</h4>
                <p>{insight.spoilerFreeInsights.whatReadersEnjoy}</p>
                <small>
                  <strong>Atmosphere:</strong> {insight.spoilerFreeInsights.storyAtmosphere} ·{' '}
                  <strong>Style:</strong> {insight.dna.storyStyle}
                </small>
              </div>
            )}

            {/* Publication & Author Info */}
            <div className="book-detail__author-box">
              <div className="author-box__header">
                <User size={16} aria-hidden="true" />
                <strong>About the Author — {book.author}</strong>
              </div>
              <p>{book.authorBio}</p>
              <p className="publication-note">{book.publisherNote}</p>
            </div>

            {/* Interactive Favorites & My Library Actions */}
            <div className="book-detail__actions">
              <button
                type="button"
                className={`btn ${isFavorite ? 'btn--accent' : 'btn--outline'}`}
                onClick={() => onToggleFavorite(book.id)}
                aria-pressed={isFavorite}
              >
                <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
                {isFavorite ? 'Saved in Favorites' : 'Add to Favorites'}
              </button>

              {!libraryEntry ? (
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => onAddToLibrary(book.id, 'want')}
                >
                  Add to My Library
                </button>
              ) : (
                <div className="library-status-bar">
                  <span className="library-status-bar__label">
                    <Check size={14} aria-hidden="true" /> In My Library:
                  </span>
                  <div className="library-status-bar__pills">
                    {LIBRARY_STATUS_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`status-btn ${libraryEntry.status === opt.id ? 'is-active' : ''}`}
                        onClick={() => onUpdateLibraryStatus(book.id, opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="status-btn status-btn--danger"
                      onClick={() => onRemoveFromLibrary(book.id)}
                      title="Remove from My Library"
                      aria-label="Remove from My Library"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
