import { RotateCcw } from 'lucide-react';

export default function GenreFilter({
  genres,
  selectedGenre,
  onSelectGenre,
  onReset,
  showReset = true,
}) {
  return (
    <div className="genre-filter" role="group" aria-label="Filter books by genre">
      <div className="genre-filter__pills">
        <button
          type="button"
          className={`filter-pill ${selectedGenre === 'All' ? 'is-active' : ''}`}
          onClick={() => onSelectGenre('All')}
          aria-pressed={selectedGenre === 'All'}
        >
          All Books
        </button>
        {genres.map((genre) => {
          const name = typeof genre === 'string' ? genre : genre.name;
          const isActive = selectedGenre === name;
          return (
            <button
              key={name}
              type="button"
              className={`filter-pill ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectGenre(name)}
              aria-pressed={isActive}
            >
              {name}
            </button>
          );
        })}
      </div>
      {showReset && selectedGenre !== 'All' && (
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={onReset}
        >
          <RotateCcw size={14} aria-hidden="true" />
          Reset Filters
        </button>
      )}
    </div>
  );
}
