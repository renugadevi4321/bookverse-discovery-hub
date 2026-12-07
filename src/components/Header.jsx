import { useState } from 'react';
import { BookOpenText, Menu, X, LogIn, UserPlus, LogOut, User } from 'lucide-react';
import { NAV_SECTIONS } from '../data/navigation';

export default function Header({
  activeSection,
  onNavigate,
  onOpenLogin,
  onOpenSignup,
  demoUser,
  onDemoLogout,
  hubBadgeCount = 0,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId) => {
    onNavigate(sectionId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <a
          href="#home"
          className="brand-logo"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          aria-label="BOOKVERSE Home"
        >
          <span className="brand-logo__mark" aria-hidden="true">
            <BookOpenText size={22} />
          </span>
          <span className="brand-logo__text">
            <span className="brand-logo__name">BOOKVERSE</span>
            <span className="brand-logo__tagline">
              Discover Books. Explore Ideas. Grow Your Knowledge.
            </span>
          </span>
        </a>

        {/* Exactly six main navigation sections */}
        <nav className="main-nav" aria-label="Main navigation">
          <ul className="main-nav__list">
            {NAV_SECTIONS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`main-nav__link ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span>{item.label}</span>
                    {item.id === 'reading-hub' && hubBadgeCount > 0 && (
                      <span
                        className="nav-badge"
                        aria-label={`${hubBadgeCount} saved items`}
                      >
                        {hubBadgeCount}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Separate Login and Sign Up header actions */}
        <div className="header-actions">
          {demoUser ? (
            <div className="demo-user-pill">
              <User size={15} aria-hidden="true" />
              <span title={`Demo user: ${demoUser.email}`}>
                {demoUser.name}
              </span>
              <button
                type="button"
                className="btn btn--ghost btn--xs"
                onClick={onDemoLogout}
                aria-label="Sign out of demo session"
              >
                <LogOut size={14} aria-hidden="true" />
                Sign Out
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={onOpenLogin}
              >
                <LogIn size={15} aria-hidden="true" />
                Login
              </button>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={onOpenSignup}
              >
                <UserPlus size={15} aria-hidden="true" />
                Sign Up
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation-menu"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Responsive Mobile Navigation Menu */}
      {mobileMenuOpen && (
        <div id="mobile-navigation-menu" className="mobile-nav">
          <ul className="mobile-nav__list">
            {NAV_SECTIONS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`mobile-nav__link ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span>{item.label}</span>
                    {item.id === 'reading-hub' && hubBadgeCount > 0 && (
                      <span className="nav-badge">{hubBadgeCount}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mobile-nav__auth">
            {demoUser ? (
              <div className="mobile-nav__user">
                <span>Signed in (Demo): <strong>{demoUser.name}</strong></span>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => {
                    onDemoLogout();
                    setMobileMenuOpen(false);
                  }}
                >
                  <LogOut size={15} aria-hidden="true" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="mobile-nav__auth-btns">
                <button
                  type="button"
                  className="btn btn--outline btn--full"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenLogin();
                  }}
                >
                  <LogIn size={15} aria-hidden="true" />
                  Login
                </button>
                <button
                  type="button"
                  className="btn btn--primary btn--full"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenSignup();
                  }}
                >
                  <UserPlus size={15} aria-hidden="true" />
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
