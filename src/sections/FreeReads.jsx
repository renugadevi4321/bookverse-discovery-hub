import { useState, useMemo, useRef } from 'react';
import {
  Globe,
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  HelpCircle,
  BookOpen,
  RotateCcw,
  BookX,
} from 'lucide-react';
import { GENRES } from '../data/books';
import SearchBar from '../components/SearchBar';
import GenreFilter from '../components/GenreFilter';
import BookCover from '../components/BookCover';

function buildExternalSearchFallback(query) {
  const encoded = encodeURIComponent(query.trim());
  return [
    {
      platformId: 'gutenberg',
      platformName: 'Project Gutenberg',
      shortCode: 'PG',
      brandColor: '#2c5282',
      url: `https://www.gutenberg.org/ebooks/search/?query=${encoded}`,
      isVerifiedDirect: false,
      availabilityStatus: 'Check Availability on Website',
      accessType: 'Availability Unknown',
      note: 'Search Project Gutenberg for public-domain editions.',
    },
    {
      platformId: 'internet-archive',
      platformName: 'Internet Archive',
      shortCode: 'IA',
      brandColor: '#1a202c',
      url: `https://archive.org/search?query=${encoded}`,
      isVerifiedDirect: false,
      availabilityStatus: 'Check Availability on Website',
      accessType: 'Availability Unknown',
      note: 'Search Internet Archive texts and borrowable library scans.',
    },
    {
      platformId: 'google-books',
      platformName: 'Google Books',
      shortCode: 'GB',
      brandColor: '#2b6cb0',
      url: `https://www.google.com/search?tbm=bks&q=${encoded}`,
      isVerifiedDirect: false,
      availabilityStatus: 'Check Availability on Website',
      accessType: 'Availability Unknown',
      note: 'Check Google Books for Free Preview, Full View, or publication records.',
    },
    {
      platformId: 'open-library',
      platformName: 'Open Library',
      shortCode: 'OL',
      brandColor: '#9c4221',
      url: `https://openlibrary.org/search?q=${encoded}`,
      isVerifiedDirect: false,
      availabilityStatus: 'Check Availability on Website',
      accessType: 'Availability Unknown',
      note: 'Check Open Library for borrowable or readable editions.',
    },
  ];
}

function getAccessBadgeClass(accessType) {
  switch (accessType) {
    case 'Free to Read':
      return 'access-badge--free';
    case 'Free Preview':
      return 'access-badge--preview';
    case 'Borrowing Required':
      return 'access-badge--borrow';
    default:
      return 'access-badge--unknown';
  }
}

export default function FreeReads({
  books,
  selectedFreeBookId,
  onSelectFreeBookId,
  onViewDetails,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const finderRef = useRef(null);

  const matchingBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return books.filter((book) => {
      const matchesGenre =
        selectedGenre === 'All' ||
        book.genre === selectedGenre ||
        book.genres.includes(selectedGenre);
      if (!matchesGenre) return false;
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q)
      );
    });
  }, [books, searchQuery, selectedGenre]);

  // Determine which book is displayed in "Where Can You Read This Book?"
  const activeBook = useMemo(() => {
    if (matchingBooks.length === 0) return null;
    const explicit = matchingBooks.find((b) => b.id === selectedFreeBookId);
    return explicit || matchingBooks[0];
  }, [matchingBooks, selectedFreeBookId]);

  const handleSelectBookForSources = (book) => {
    onSelectFreeBookId(book.id);
    if (finderRef.current) {
      finderRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedGenre('All');
  };

  const customQuerySources = useMemo(() => {
    if (matchingBooks.length > 0 || !searchQuery.trim()) return [];
    return buildExternalSearchFallback(searchQuery);
  }, [matchingBooks.length, searchQuery]);

  return (
    <section className="page-section">
      <div className="container section-stack-md">
        {/* 1. Free Reads Header */}
        <div className="free-hero">
          <span className="eyebrow">
            <Globe size={13} aria-hidden="true" />
            Book Availability Finder
          </span>
          <h1>Find Books You Can Read for Free</h1>
          <p>
            Discover books and explore websites where you can read them online. BOOKVERSE never
            hosts full books—we connect you directly to legitimate digital libraries.
          </p>

          <div className="free-hero__search">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search by book title or author name (e.g., Pride and Prejudice, Jane Austen)..."
              ariaLabel="Search books to find reading sources"
            />
          </div>

          <GenreFilter
            genres={GENRES}
            selectedGenre={selectedGenre}
            onSelectGenre={setSelectedGenre}
            onReset={handleResetFilters}
          />
        </div>

        {/* 2 & 3. Matching Book + Where Can You Read This Book? */}
        <div ref={finderRef} className="panel-card finder-panel">
          {activeBook ? (
            <>
              <div className="finder-book-summary">
                <BookCover book={activeBook} size="md" />
                <div className="finder-book-summary__meta">
                  <div className="finder-book-summary__tags">
                    <span className="genre-tag">{activeBook.genre}</span>
                    <span className="year-tag">Published {activeBook.year}</span>
                  </div>
                  <h2>{activeBook.title}</h2>
                  <p className="finder-author">by {activeBook.author}</p>
                  <p className="finder-desc">{activeBook.description}</p>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => onViewDetails(activeBook)}
                  >
                    <BookOpen size={15} aria-hidden="true" />
                    View Full Book Details
                  </button>
                </div>
              </div>

              <div className="sources-section">
                <div className="sources-section__head">
                  <div>
                    <h3>Where Can You Read This Book?</h3>
                    <p>
                      Select an external platform below to open the original website in a new tab.
                      Search links require checking availability directly on that platform.
                    </p>
                  </div>
                </div>

                <div className="sources-grid">
                  {activeBook.sources.map((source) => (
                    <article key={source.platformId} className="source-card">
                      <div className="source-card__top">
                        <div className="source-brand">
                          <span
                            className="source-brand__logo"
                            style={{ backgroundColor: source.brandColor }}
                            aria-hidden="true"
                          >
                            {source.shortCode}
                          </span>
                          <div>
                            <h4>{source.platformName}</h4>
                            <span
                              className={`source-status ${
                                source.isVerifiedDirect ? 'is-verified' : 'is-unverified'
                              }`}
                            >
                              {source.isVerifiedDirect ? (
                                <CheckCircle2 size={13} aria-hidden="true" />
                              ) : (
                                <HelpCircle size={13} aria-hidden="true" />
                              )}
                              {source.availabilityStatus}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`access-badge ${getAccessBadgeClass(
                            source.accessType
                          )}`}
                        >
                          {source.accessType}
                        </span>
                      </div>

                      <p className="source-card__note">{source.note}</p>

                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`btn ${
                          source.isVerifiedDirect ? 'btn--primary' : 'btn--outline'
                        } btn--sm btn--full`}
                      >
                        <span>
                          {source.isVerifiedDirect ? 'Read Free · Open Website' : 'Open Website'}
                        </span>
                        <ExternalLink size={14} aria-hidden="true" />
                      </a>
                    </article>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <BookX size={38} aria-hidden="true" />
              <h3>No matching books in our curated catalog</h3>
              <p>
                No curated entry matched &ldquo;{searchQuery.trim() || selectedGenre}&rdquo;. You
                can reset filters below or search major external digital libraries directly.
              </p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleResetFilters}
              >
                <RotateCcw size={15} aria-hidden="true" />
                Reset Search & Filters
              </button>

              {customQuerySources.length > 0 && (
                <div className="custom-lookup">
                  <h4>
                    Where Can You Check Availability for &ldquo;{searchQuery.trim()}&rdquo;?
                  </h4>
                  <div className="sources-grid">
                    {customQuerySources.map((source) => (
                      <article key={source.platformId} className="source-card">
                        <div className="source-card__top">
                          <div className="source-brand">
                            <span
                              className="source-brand__logo"
                              style={{ backgroundColor: source.brandColor }}
                              aria-hidden="true"
                            >
                              {source.shortCode}
                            </span>
                            <div>
                              <h4>{source.platformName}</h4>
                              <span className="source-status is-unverified">
                                <HelpCircle size={13} aria-hidden="true" />
                                {source.availabilityStatus}
                              </span>
                            </div>
                          </div>
                          <span className="access-badge access-badge--unknown">
                            {source.accessType}
                          </span>
                        </div>
                        <p className="source-card__note">{source.note}</p>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn--outline btn--sm btn--full"
                        >
                          Open Website
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 8. Featured Classics Grid */}
        <div className="discover-block">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Featured Classics</span>
              <h2>Browse Curated Classics ({matchingBooks.length})</h2>
              <p>
                Click &ldquo;Find Reading Sources&rdquo; on any book to inspect its verified links
                and external library searches above.
              </p>
            </div>
          </div>

          {matchingBooks.length > 0 && (
            <div className="book-grid">
              {matchingBooks.map((book) => {
                const isSelected = activeBook?.id === book.id;
                return (
                  <article
                    key={book.id}
                    className={`book-card ${isSelected ? 'book-card--selected' : ''}`}
                  >
                    <div className="book-card__media">
                      <BookCover book={book} size="md" />
                      <span className="book-card__ribbon">{book.year}</span>
                    </div>
                    <div className="book-card__body">
                      <div className="book-card__top-meta">
                        <span className="genre-tag">{book.genre}</span>
                      </div>
                      <h3 className="book-card__title">{book.title}</h3>
                      <p className="book-card__author">by {book.author}</p>
                      <p className="book-card__desc">{book.description}</p>
                      <div className="book-card__actions">
                        <button
                          type="button"
                          className={`btn ${
                            isSelected ? 'btn--accent' : 'btn--primary'
                          } btn--sm book-card__details-btn`}
                          onClick={() => handleSelectBookForSources(book)}
                        >
                          <Globe size={15} aria-hidden="true" />
                          {isSelected ? 'Viewing Sources Above' : 'Find Reading Sources'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* 9. Legal & Copyright Note */}
        <div className="legal-notice">
          <ShieldAlert size={20} aria-hidden="true" />
          <div>
            <strong>Copyright & External Platform Notice</strong>
            <p>
              BOOKVERSE does not host, upload, or redistribute complete books. All reading links
              open legitimate external websites in a new tab. Public-domain status depends on
              your country’s copyright laws—please verify availability and licensing directly on the
              destination platform.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
