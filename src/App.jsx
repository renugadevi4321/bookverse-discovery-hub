import { useState, useCallback, useEffect } from 'react';
import { BOOKS } from './data/books';
import { useReadingTracker } from './hooks/useReadingTracker';
import { STORAGE_KEYS, readStorage, writeStorage, removeStorage } from './utils/localStorage';

import Header from './components/Header';
import Footer from './components/Footer';
import BookDetailsModal from './components/BookDetailsModal';
import LoginModal from './components/LoginModal';
import SignupModal from './components/SignupModal';

import Home from './sections/Home';
import Explore from './sections/Explore';
import Discover from './sections/Discover';
import ReadingHub from './sections/ReadingHub';
import BookInsights from './sections/BookInsights';
import FreeReads from './sections/FreeReads';

export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [selectedBook, setSelectedBook] = useState(null);

  // Explore section controlled filters (allows Home genre cards to pre-filter Explore)
  const [exploreSearch, setExploreSearch] = useState('');
  const [exploreGenre, setExploreGenre] = useState('All');
  const [exploreSort, setExploreSort] = useState('rating-desc');

  // Cross-section selections
  const [selectedInsightBookId, setSelectedInsightBookId] = useState(BOOKS[0].id);
  const [selectedFreeBookId, setSelectedFreeBookId] = useState(BOOKS[0].id);

  // Auth demo modals (frontend-only, never stores passwords)
  const [loginOpen, setLoginOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [demoUser, setDemoUser] = useState(() =>
    readStorage(STORAGE_KEYS.DEMO_USER, null)
  );

  // Subtle status toast feedback
  const [toast, setToast] = useState('');

  const tracker = useReadingTracker();

  const showToast = useCallback((message) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const navigateToSection = useCallback((sectionId) => {
    setActiveSection(sectionId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToAbout = useCallback(() => {
    setActiveSection('home');
    window.setTimeout(() => {
      const el = document.getElementById('about-bookverse');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
  }, []);

  const handleSelectGenreAndExplore = useCallback(
    (genreName) => {
      setExploreGenre(genreName);
      setExploreSearch('');
      navigateToSection('explore');
    },
    [navigateToSection]
  );

  const handleResetExploreFilters = useCallback(() => {
    setExploreSearch('');
    setExploreGenre('All');
    setExploreSort('rating-desc');
  }, []);

  const handleViewDetails = useCallback(
    (book) => {
      setSelectedBook(book);
      tracker.recordExploredBook(book.id);
    },
    [tracker]
  );

  const handleToggleFavorite = useCallback(
    (bookId) => {
      const wasFav = tracker.isFavorite(bookId);
      const book = BOOKS.find((b) => b.id === bookId);
      tracker.toggleFavorite(bookId);
      if (book) {
        showToast(
          wasFav
            ? `Removed "${book.title}" from Favorites.`
            : `Saved "${book.title}" to Favorites.`
        );
      }
    },
    [tracker, showToast]
  );

  const handleAddToLibrary = useCallback(
    (bookId, status = 'want') => {
      const book = BOOKS.find((b) => b.id === bookId);
      tracker.addToLibrary(bookId, status);
      if (book) {
        showToast(`Added "${book.title}" to My Library.`);
      }
    },
    [tracker, showToast]
  );

  const handleDemoLoginSuccess = useCallback(
    ({ name, email, rememberMe }) => {
      const safeUser = { name, email };
      setDemoUser(safeUser);
      if (rememberMe) {
        writeStorage(STORAGE_KEYS.DEMO_USER, safeUser);
      } else {
        removeStorage(STORAGE_KEYS.DEMO_USER);
      }
      showToast(`Signed in (demo) as ${name}.`);
    },
    [showToast]
  );

  const handleDemoSignupSuccess = useCallback(
    ({ name, email }) => {
      const safeUser = { name, email };
      setDemoUser(safeUser);
      showToast(`Demo profile ready for ${name}.`);
    },
    [showToast]
  );

  const handleDemoLogout = useCallback(() => {
    setDemoUser(null);
    removeStorage(STORAGE_KEYS.DEMO_USER);
    showToast('Signed out of demo session.');
  }, [showToast]);

  const hubBadgeCount = tracker.favorites.length + tracker.library.length;

  return (
    <div className="app-shell">
      <Header
        activeSection={activeSection}
        onNavigate={navigateToSection}
        onOpenLogin={() => {
          setSignupOpen(false);
          setLoginOpen(true);
        }}
        onOpenSignup={() => {
          setLoginOpen(false);
          setSignupOpen(true);
        }}
        demoUser={demoUser}
        onDemoLogout={handleDemoLogout}
        hubBadgeCount={hubBadgeCount}
      />

      <main className="app-main" id="main-content">
        <div key={activeSection} className="section-transition">
          {activeSection === 'home' && (
            <Home
              books={BOOKS}
              isFavorite={tracker.isFavorite}
              onToggleFavorite={handleToggleFavorite}
              onViewDetails={handleViewDetails}
              getLibraryEntry={tracker.getLibraryEntry}
              onNavigate={navigateToSection}
              onSelectGenreAndExplore={handleSelectGenreAndExplore}
            />
          )}

          {activeSection === 'explore' && (
            <Explore
              books={BOOKS}
              searchQuery={exploreSearch}
              onSearchChange={setExploreSearch}
              selectedGenre={exploreGenre}
              onSelectGenre={setExploreGenre}
              sortBy={exploreSort}
              onSortChange={setExploreSort}
              onResetFilters={handleResetExploreFilters}
              isFavorite={tracker.isFavorite}
              onToggleFavorite={handleToggleFavorite}
              onViewDetails={handleViewDetails}
              getLibraryEntry={tracker.getLibraryEntry}
            />
          )}

          {activeSection === 'discover' && (
            <Discover
              books={BOOKS}
              isFavorite={tracker.isFavorite}
              onToggleFavorite={handleToggleFavorite}
              onViewDetails={handleViewDetails}
              getLibraryEntry={tracker.getLibraryEntry}
            />
          )}

          {activeSection === 'reading-hub' && (
            <ReadingHub
              books={BOOKS}
              tracker={tracker}
              demoUser={demoUser}
              onViewDetails={handleViewDetails}
              onNavigate={navigateToSection}
            />
          )}

          {activeSection === 'book-insights' && (
            <BookInsights
              books={BOOKS}
              selectedInsightBookId={selectedInsightBookId}
              onSelectInsightBookId={setSelectedInsightBookId}
              onViewDetails={handleViewDetails}
            />
          )}

          {activeSection === 'free-reads' && (
            <FreeReads
              books={BOOKS}
              selectedFreeBookId={selectedFreeBookId}
              onSelectFreeBookId={setSelectedFreeBookId}
              onViewDetails={handleViewDetails}
            />
          )}
        </div>
      </main>

      <Footer
        onNavigate={navigateToSection}
        onNavigateAbout={navigateToAbout}
      />

      {/* Live Toast Feedback */}
      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      {/* Book Details Modal */}
      <BookDetailsModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
        isFavorite={selectedBook ? tracker.isFavorite(selectedBook.id) : false}
        onToggleFavorite={handleToggleFavorite}
        libraryEntry={selectedBook ? tracker.getLibraryEntry(selectedBook.id) : null}
        onAddToLibrary={handleAddToLibrary}
        onUpdateLibraryStatus={tracker.updateLibraryStatus}
        onRemoveFromLibrary={tracker.removeFromLibrary}
        onOpenInsights={(bookId) => {
          setSelectedInsightBookId(bookId);
          navigateToSection('book-insights');
        }}
        onOpenFreeReads={(book) => {
          setSelectedFreeBookId(book.id);
          navigateToSection('free-reads');
        }}
      />

      {/* Frontend Demo Auth Modals */}
      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSwitchToSignup={() => {
          setLoginOpen(false);
          setSignupOpen(true);
        }}
        onDemoLoginSuccess={handleDemoLoginSuccess}
      />

      <SignupModal
        isOpen={signupOpen}
        onClose={() => setSignupOpen(false)}
        onSwitchToLogin={() => {
          setSignupOpen(false);
          setLoginOpen(true);
        }}
        onDemoSignupSuccess={handleDemoSignupSuccess}
      />
    </div>
  );
}
