import { useMemo } from 'react';
import { ArrowUpDown, BookX, RotateCcw } from 'lucide-react';
import { GENRES } from '../data/books';
import SearchBar from '../components/SearchBar';
import GenreFilter from '../components/GenreFilter';
import BookCard from '../components/BookCard';

export default function Explore({
  books,
  searchQuery,
  onSearchChange,
  selectedGenre,
  onSelectGenre,
  sortBy,
  onSortChange,
  onResetFilters,
  isFavorite,
  onToggleFavorite,
  onViewDetails,
  getLibraryEntry,
}) {
  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = books.filter((book) => {
      const matchesGenre =
        selectedGenre === 'All' ||
        book.genre === selectedGenre ||
        book.genres.includes(selectedGenre);

      if (!matchesGenre) return false;
      if (!q) return true;

      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.genre.toLowerCase().includes(q) ||
        book.genres.some((g) => g.toLowerCase().includes(q))
      );
    });

    const sorted = [...matched];
    switch (sortBy) {
      case 'title-asc':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'title-desc':
        sorted.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'author-asc':
        sorted.sort((a, b) => a.author.localeCompare(b.author));
        break;
      case 'rating-desc':
        sorted.sort((a, b) => b.rating - a.rating || a.title.localeCompare(b.title));
        break;
      case 'year-asc':
        sorted.sort((a, b) => a.year - b.year);
        break;
      case 'year-desc':
        sorted.sort((a, b) => b.year - a.year);
        break;
      default:
        break;
    }
    return sorted;
  }, [books, searchQuery, selectedGenre, sortBy]);

  const hasActiveFilters = searchQuery.trim() !== '' || selectedGenre !== 'All';

  return (
    <section className="page-section">
      <div className="container">
        {/* 1. Explore Header */}
        <div className="page-header">
          <span className="eyebrow">Catalog & Search</span>
          <h1>Explore Your Next Favorite Book</h1>
          <p>
            Browse our curated collection by title, author, or genre. Open any book for full
            author notes, spoiler-free previews, and one-click saving to Favorites or My Library.
          </p>
        </div>

        {/* 2. Search, Genre Filters, and Sorting */}
        <div className="explore-controls">
          <div className="explore-controls__top">
            <SearchBar
              value={searchQuery}
              onChange={onSearchChange}
              placeholder="Search by book title, author name, or genre..."
              ariaLabel="Search books by title, author, or genre"
            />

            <div className="sort-control">
              <label htmlFor="explore-sort" className="sort-control__label">
                <ArrowUpDown size={15} aria-hidden="true" />
                <span>Sort by</span>
              </label>
              <select
                id="explore-sort"
                className="select-input"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
              >
                <option value="rating-desc">Highest Rating (Demo)</option>
                <option value="title-asc">Title (A–Z)</option>
                <option value="title-desc">Title (Z–A)</option>
                <option value="author-asc">Author (A–Z)</option>
                <option value="year-asc">Publication Year (Oldest)</option>
                <option value="year-desc">Publication Year (Newest)</option>
              </select>
            </div>
          </div>

          <GenreFilter
            genres={GENRES}
            selectedGenre={selectedGenre}
            onSelectGenre={onSelectGenre}
            onReset={onResetFilters}
          />
        </div>

        {/* Status Bar */}
        <div className="results-bar">
          <p>
            Showing <strong>{filteredBooks.length}</strong> of <strong>{books.length}</strong>{' '}
            books
            {selectedGenre !== 'All' && (
              <span>
                {' '}
                in <strong>{selectedGenre}</strong>
              </span>
            )}
            {searchQuery.trim() && (
              <span>
                {' '}
                matching &ldquo;<strong>{searchQuery.trim()}</strong>&rdquo;
              </span>
            )}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={onResetFilters}
            >
              <RotateCcw size={14} aria-hidden="true" />
              Clear All Filters
            </button>
          )}
        </div>

        {/* 4. Book Collection Grid or Empty State */}
        {filteredBooks.length === 0 ? (
          <div className="empty-state">
            <BookX size={40} aria-hidden="true" />
            <h3>No matching books found</h3>
            <p>
              Try adjusting your search keywords or resetting the active genre filter to browse the
              full collection.
            </p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={onResetFilters}
            >
              Reset Search & Filters
            </button>
          </div>
        ) : (
          <div className="book-grid">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                isFavorite={isFavorite(book.id)}
                onToggleFavorite={onToggleFavorite}
                onViewDetails={onViewDetails}
                libraryEntry={getLibraryEntry(book.id)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
