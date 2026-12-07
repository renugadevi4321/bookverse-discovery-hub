import { Heart, Star, BookOpen, BookmarkCheck } from 'lucide-react';
import BookCover from './BookCover';

export default function BookCard({
  book,
  isFavorite,
  onToggleFavorite,
  onViewDetails,
  libraryEntry,
  badgeLabel,
  compact = false,
}) {
  return (
    <article className={`book-card ${compact ? 'book-card--compact' : ''}`}>
      <div className="book-card__media">
        <BookCover book={book} size="md" />
        {badgeLabel && (
          <span className="book-card__ribbon">{badgeLabel}</span>
        )}
        <button
          type="button"
          className={`book-card__fav ${isFavorite ? 'is-favorite' : ''}`}
          onClick={() => onToggleFavorite(book.id)}
          aria-label={
            isFavorite
              ? `Remove ${book.title} from favorites`
              : `Add ${book.title} to favorites`
          }
          aria-pressed={isFavorite}
          title={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
        >
          <Heart size={17} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="book-card__body">
        <div className="book-card__top-meta">
          <span className="genre-tag">{book.genre}</span>
          {book.year && <span className="year-tag">{book.year}</span>}
        </div>

        <h3 className="book-card__title">{book.title}</h3>
        <p className="book-card__author">by {book.author}</p>

        {!compact && (
          <p className="book-card__desc">{book.description}</p>
        )}

        <div className="book-card__stats">
          <span
            className="rating-pill"
            title="Sample demo rating for illustration"
          >
            <Star size={14} fill="currentColor" aria-hidden="true" />
            <span>{book.rating.toFixed(1)}</span>
            <span className="rating-pill__demo">demo</span>
          </span>

          {libraryEntry && (
            <span className="library-pill">
              <BookmarkCheck size={13} aria-hidden="true" />
              {libraryEntry.status === 'want'
                ? 'Want to Read'
                : libraryEntry.status === 'reading'
                  ? `Reading (${libraryEntry.progress}%)`
                  : 'Completed'}
            </span>
          )}
        </div>

        <div className="book-card__actions">
          <button
            type="button"
            className="btn btn--primary btn--sm book-card__details-btn"
            onClick={() => onViewDetails(book)}
          >
            <BookOpen size={15} aria-hidden="true" />
            View Details
          </button>
        </div>
      </div>
    </article>
  );
}
