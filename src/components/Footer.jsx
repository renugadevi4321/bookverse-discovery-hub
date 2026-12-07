import { BookOpenText, ExternalLink, Compass, Heart } from 'lucide-react';
import { NAV_SECTIONS } from '../data/navigation';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({ onNavigate, onNavigateAbout }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <div className="footer-logo">
              <span className="brand-logo__mark" aria-hidden="true">
                <BookOpenText size={20} />
              </span>
              <div>
                <strong className="footer-logo__name">BOOKVERSE</strong>
                <p className="footer-logo__tagline">
                  Discover Books. Explore Ideas. Grow Your Knowledge.
                </p>
              </div>
            </div>
            <p className="site-footer__summary">
              BOOKVERSE is a curated book discovery and digital reading companion designed to help
              readers explore stories by mood and interest, organize personal reading shelves, track
              habits locally, compare literary profiles, and find legitimate free reading sources.
            </p>
          </div>

          <div className="site-footer__col">
            <h4>Explore Platform</h4>
            <ul className="footer-links">
              {NAV_SECTIONS.map((sec) => (
                <li key={sec.id}>
                  <button
                    type="button"
                    className="footer-link-btn"
                    onClick={() => onNavigate(sec.id)}
                  >
                    {sec.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="site-footer__col">
            <h4>Highlights</h4>
            <ul className="footer-links">
              <li>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={onNavigateAbout}
                >
                  About BOOKVERSE
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => onNavigate('free-reads')}
                >
                  Free Reads Finder
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => onNavigate('discover')}
                >
                  Book Matchmaker Quiz
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => onNavigate('book-insights')}
                >
                  Book Comparison Tool
                </button>
              </li>
            </ul>
          </div>

          <div className="site-footer__col">
            <h4>External Sources</h4>
            <p className="footer-note">
              Free Reads links directly to original websites such as Project Gutenberg, Internet
              Archive, Google Books, Open Library, and Wikisource. Copyright status varies by
              jurisdiction.
            </p>
            <button
              type="button"
              className="btn btn--soft btn--sm"
              onClick={() => onNavigate('free-reads')}
            >
              <ExternalLink size={14} aria-hidden="true" />
              Open Free Reads Finder
            </button>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p className="copyright">
            © {CURRENT_YEAR} BOOKVERSE. Crafted with <Heart size={13} aria-hidden="true" /> for readers.
          </p>
          <p className="demo-disclaimer">
            <Compass size={14} aria-hidden="true" />
            BOOKVERSE is a frontend-only demonstration application. Reading lists, goals, and
            streaks are stored locally in your browser; ratings and reviews are sample demo content.
          </p>
        </div>
      </div>
    </footer>
  );
}
