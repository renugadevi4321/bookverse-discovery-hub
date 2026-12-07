import { useState } from 'react';
import { BookOpen, Compass, Feather, Moon, Sparkles, Waves } from 'lucide-react';

function MotifIcon({ motif, color }) {
  const props = { size: 28, strokeWidth: 1.5, style: { color } };
  switch (motif) {
    case 'compass':
    case 'wave':
      return motif === 'wave' ? <Waves {...props} /> : <Compass {...props} />;
    case 'moon':
      return <Moon {...props} />;
    case 'portal':
    case 'star':
    case 'lightning':
      return <Sparkles {...props} />;
    case 'quill':
      return <Feather {...props} />;
    default:
      return <BookOpen {...props} />;
  }
}

/**
 * Renders an official book cover image and gracefully falls back to a bespoke
 * literary book-cover illustration if the remote image is unavailable.
 */
export default function BookCover({ book, size = 'md', className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const theme = book?.coverTheme || {
    bg: '#1e3a5f',
    accent: '#d4a373',
    text: '#fdf8f0',
    motif: 'book',
  };

  const showFallback = !book?.coverImage || imgFailed;

  return (
    <div
      className={`book-cover book-cover--${size} ${className}`}
      style={{
        background: `linear-gradient(145deg, ${theme.bg} 0%, #0f172a 100%)`,
        color: theme.text,
      }}
      aria-label={`${book?.title || 'Book'} cover`}
    >
      {!showFallback && (
        <img
          src={book.coverImage}
          alt={`Cover of ${book.title} by ${book.author}`}
          className="book-cover__img"
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      )}

      {showFallback && (
        <div className="book-cover__fallback">
          <div className="book-cover__spine" aria-hidden="true" />
          <div
            className="book-cover__frame"
            style={{ borderColor: `${theme.accent}55` }}
          >
            <span
              className="book-cover__genre"
              style={{ color: theme.accent }}
            >
              {book?.genre || 'Classic'}
            </span>
            <div className="book-cover__emblem" style={{ borderColor: `${theme.accent}66` }}>
              <MotifIcon motif={theme.motif} color={theme.accent} />
            </div>
            <div className="book-cover__meta">
              <strong className="book-cover__title">{book?.title}</strong>
              <span className="book-cover__author">{book?.author}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
