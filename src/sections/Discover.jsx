import { useState, useMemo } from 'react';
import {
  Sparkles,
  Smile,
  HelpCircle,
  Network,
  RotateCcw,
  BookOpen,
  Heart,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { MOODS, QUIZ_QUESTIONS, UNIVERSE_NODES } from '../data/moodRecommendations';
import { getBooksByMood, runMatchmakerQuiz } from '../utils/recommendationRules';
import BookCard from '../components/BookCard';

export default function Discover({
  books,
  isFavorite,
  onToggleFavorite,
  onViewDetails,
  getLibraryEntry,
}) {
  // Feature A: Mood state
  const [selectedMood, setSelectedMood] = useState('Curious');

  // Feature B: Quiz state
  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({
    genre: '',
    experience: '',
    length: '',
    mood: '',
  });
  const [quizCompleted, setQuizCompleted] = useState(false);

  // Feature C: Book Universe Explorer state
  const [activeNodeId, setActiveNodeId] = useState('center');
  const [hoveredNodeId, setHoveredNodeId] = useState(null);

  const moodBooks = useMemo(
    () => getBooksByMood(books, selectedMood),
    [books, selectedMood]
  );

  const quizResults = useMemo(() => {
    if (!quizCompleted) return [];
    return runMatchmakerQuiz(books, quizAnswers);
  }, [books, quizAnswers, quizCompleted]);

  const currentQuestion = QUIZ_QUESTIONS[quizStep];

  const handleSelectQuizOption = (questionId, value) => {
    const nextAnswers = { ...quizAnswers, [questionId]: value };
    setQuizAnswers(nextAnswers);

    if (quizStep < QUIZ_QUESTIONS.length - 1) {
      setQuizStep((prev) => prev + 1);
    } else {
      setQuizCompleted(true);
    }
  };

  const handleRestartQuiz = () => {
    setQuizAnswers({ genre: '', experience: '', length: '', mood: '' });
    setQuizStep(0);
    setQuizCompleted(false);
  };

  // Book Universe helpers
  const inspectedNodeId = hoveredNodeId || activeNodeId;
  const inspectedNode =
    UNIVERSE_NODES.find((n) => n.id === inspectedNodeId) || UNIVERSE_NODES[0];
  const connectedSet = new Set([inspectedNode.id, ...(inspectedNode.connections || [])]);

  // Build unique SVG edges
  const universeEdges = useMemo(() => {
    const seen = new Set();
    const edges = [];
    UNIVERSE_NODES.forEach((node) => {
      (node.connections || []).forEach((targetId) => {
        const key = [node.id, targetId].sort().join('--');
        if (seen.has(key)) return;
        const target = UNIVERSE_NODES.find((n) => n.id === targetId);
        if (target) {
          seen.add(key);
          edges.push({ key, from: node, to: target });
        }
      });
    });
    return edges;
  }, []);

  const inspectedBook = inspectedNode.bookId
    ? books.find((b) => b.id === inspectedNode.bookId)
    : null;

  return (
    <section className="page-section">
      <div className="container section-stack-md">
        <div className="page-header">
          <span className="eyebrow">
            <Sparkles size={13} aria-hidden="true" />
            Interactive Discovery (Rule-Based)
          </span>
          <h1>Discover Books in New Ways</h1>
          <p>
            Follow your current mood, take the 4-question Book Matchmaker Quiz, or wander through
            the Book Universe connection map—powered by transparent frontend rules without AI.
          </p>
        </div>

        {/* FEATURE A: Mood-Based Book Discovery */}
        <div className="discover-block">
          <div className="discover-block__header">
            <div>
              <span className="eyebrow eyebrow--warm">
                <Smile size={13} aria-hidden="true" />
                Feature A · Mood Discovery
              </span>
              <h2>What Are You in the Mood to Read?</h2>
              <p>Pick a mood card below to reveal curated stories suited to your headspace.</p>
            </div>
          </div>

          <div className="mood-grid" role="group" aria-label="Reading moods">
            {MOODS.map((mood) => {
              const isActive = selectedMood === mood.id;
              return (
                <button
                  key={mood.id}
                  type="button"
                  className={`mood-card ${isActive ? 'is-active' : ''}`}
                  style={{
                    '--mood-color': mood.color,
                    '--mood-bg': mood.bgSoft,
                  }}
                  onClick={() => setSelectedMood(mood.id)}
                  aria-pressed={isActive}
                >
                  <span className="mood-card__dot" aria-hidden="true" />
                  <strong>{mood.label}</strong>
                  <span>{mood.subtitle}</span>
                </button>
              );
            })}
          </div>

          <div className="mood-results">
            <div className="mood-results__bar">
              <h3>
                Curated for a <span>{selectedMood}</span> Mood ({moodBooks.length} books)
              </h3>
            </div>
            <div className="book-grid">
              {moodBooks.map((book) => (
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
          </div>
        </div>

        {/* FEATURE B: Book Matchmaker Quiz */}
        <div className="discover-block discover-block--card">
          <div className="discover-block__header">
            <div>
              <span className="eyebrow">
                <HelpCircle size={13} aria-hidden="true" />
                Feature B · Book Matchmaker Quiz
              </span>
              <h2>Find Your Ideal Next Read</h2>
              <p>
                Answer four quick questions and our deterministic matching rules will suggest books
                with clear reasons why each fits.
              </p>
            </div>
            {(quizStep > 0 || quizCompleted) && (
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={handleRestartQuiz}
              >
                <RotateCcw size={14} aria-hidden="true" />
                Restart Quiz
              </button>
            )}
          </div>

          {!quizCompleted ? (
            <div className="quiz-box">
              <div className="quiz-progress">
                <span>
                  Question {quizStep + 1} of {QUIZ_QUESTIONS.length}
                </span>
                <div className="quiz-progress__dots" aria-hidden="true">
                  {QUIZ_QUESTIONS.map((q, idx) => (
                    <span
                      key={q.id}
                      className={`quiz-dot ${idx === quizStep ? 'is-current' : idx < quizStep ? 'is-done' : ''}`}
                    />
                  ))}
                </div>
              </div>

              <h3 className="quiz-question">{currentQuestion.question}</h3>

              <div className="quiz-options">
                {currentQuestion.options.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`quiz-option ${
                      quizAnswers[currentQuestion.id] === opt.value ? 'is-selected' : ''
                    }`}
                    onClick={() => handleSelectQuizOption(currentQuestion.id, opt.value)}
                  >
                    <span>{opt.label}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                ))}
              </div>

              {quizStep > 0 && (
                <div className="quiz-nav">
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => setQuizStep((prev) => Math.max(0, prev - 1))}
                  >
                    Back to Previous Question
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="quiz-results">
              <div className="quiz-results__banner">
                <CheckCircle2 size={20} aria-hidden="true" />
                <div>
                  <strong>Your Rule-Based Book Matches</strong>
                  <p>
                    Matched for:{' '}
                    <em>{quizAnswers.genre === 'any' ? 'Any Genre' : quizAnswers.genre}</em> ·{' '}
                    <em>{quizAnswers.mood} Mood</em> ·{' '}
                    <em>{quizAnswers.length === 'any' ? 'Any Length' : `${quizAnswers.length} read`}</em>
                  </p>
                </div>
              </div>

              <div className="quiz-match-grid">
                {quizResults.map(({ book, reasons }) => {
                  const fav = isFavorite(book.id);
                  return (
                    <article key={book.id} className="quiz-match-card">
                      <div className="quiz-match-card__head">
                        <span className="genre-tag">{book.genre}</span>
                        <button
                          type="button"
                          className={`icon-fav-btn ${fav ? 'is-favorite' : ''}`}
                          onClick={() => onToggleFavorite(book.id)}
                          aria-label={
                            fav
                              ? `Remove ${book.title} from favorites`
                              : `Add ${book.title} to favorites`
                          }
                          aria-pressed={fav}
                        >
                          <Heart size={17} fill={fav ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                      <h4>{book.title}</h4>
                      <p className="quiz-match-card__author">by {book.author}</p>
                      <ul className="quiz-reasons">
                        {reasons.map((r) => (
                          <li key={r}>{r}</li>
                        ))}
                      </ul>
                      <div className="quiz-match-card__actions">
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => onViewDetails(book)}
                        >
                          <BookOpen size={14} aria-hidden="true" />
                          View Details
                        </button>
                        <button
                          type="button"
                          className="btn btn--outline btn--sm"
                          onClick={() => onToggleFavorite(book.id)}
                        >
                          {fav ? 'Favorited' : 'Add to Favorites'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* FEATURE C: Book Universe Explorer */}
        <div className="discover-block">
          <div className="discover-block__header">
            <div>
              <span className="eyebrow">
                <Network size={13} aria-hidden="true" />
                Feature C · Book Universe Explorer
              </span>
              <h2>Explore How Books & Themes Connect</h2>
              <p>
                Hover or click any hub, theme cluster, author, or book node to trace shared ideas.
                Clicking a book node opens its full details.
              </p>
            </div>
          </div>

          <div className="universe-layout">
            {/* Interactive Visual Map */}
            <div className="universe-canvas" role="region" aria-label="Book Universe visual map">
              <svg
                className="universe-svg"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {universeEdges.map((edge) => {
                  const highlighted =
                    connectedSet.has(edge.from.id) && connectedSet.has(edge.to.id);
                  return (
                    <line
                      key={edge.key}
                      x1={edge.from.x}
                      y1={edge.from.y}
                      x2={edge.to.x}
                      y2={edge.to.y}
                      className={`universe-edge ${highlighted ? 'is-highlighted' : ''}`}
                    />
                  );
                })}
              </svg>

              {UNIVERSE_NODES.map((node) => {
                const isSelected = inspectedNode.id === node.id;
                const isConnected = connectedSet.has(node.id);
                return (
                  <button
                    key={node.id}
                    type="button"
                    className={`universe-node universe-node--${node.type} ${
                      isSelected ? 'is-selected' : ''
                    } ${isConnected ? 'is-connected' : 'is-dimmed'}`}
                    style={{ left: `${node.x}%`, top: `${node.y}%` }}
                    onMouseEnter={() => setHoveredNodeId(node.id)}
                    onMouseLeave={() => setHoveredNodeId(null)}
                    onClick={() => {
                      setActiveNodeId(node.id);
                      if (node.bookId) {
                        const targetBook = books.find((b) => b.id === node.bookId);
                        if (targetBook) onViewDetails(targetBook);
                      }
                    }}
                    aria-label={`${node.label} (${node.subtitle})`}
                  >
                    <span className="universe-node__label">{node.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Mobile-friendly quick node list + Inspector Panel */}
            <div className="universe-inspector">
              <div className="universe-inspector__card">
                <span className="genre-tag">{inspectedNode.subtitle}</span>
                <h3>{inspectedNode.label}</h3>
                <p>{inspectedNode.description}</p>

                {inspectedBook && (
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => onViewDetails(inspectedBook)}
                  >
                    <BookOpen size={15} aria-hidden="true" />
                    Open {inspectedBook.title} Details
                  </button>
                )}

                <div className="universe-connections">
                  <strong>Connected Nodes:</strong>
                  <div className="tag-row">
                    {(inspectedNode.connections || []).map((cid) => {
                      const target = UNIVERSE_NODES.find((n) => n.id === cid);
                      if (!target) return null;
                      return (
                        <button
                          key={cid}
                          type="button"
                          className="chip chip--interactive"
                          onClick={() => setActiveNodeId(target.id)}
                        >
                          {target.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="universe-legend">
                <strong>Node Legend:</strong>
                <div className="universe-legend__items">
                  <span><i className="dot dot--hub" /> Central Hub</span>
                  <span><i className="dot dot--theme" /> Theme Cluster</span>
                  <span><i className="dot dot--author" /> Author</span>
                  <span><i className="dot dot--book" /> Book (opens details)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
