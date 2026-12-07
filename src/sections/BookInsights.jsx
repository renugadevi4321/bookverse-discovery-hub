import { useState, useMemo } from 'react';
import {
  Dna,
  Eye,
  GitCompareArrows,
  Star,
  BookOpen,
  Info,
} from 'lucide-react';
import { BOOK_INSIGHTS } from '../data/bookInsights';
import BookCover from '../components/BookCover';

function ScaleMeter({ label, score, max = 5, descriptor }) {
  return (
    <div className="scale-meter">
      <div className="scale-meter__top">
        <span>{label}</span>
        <strong>{descriptor}</strong>
      </div>
      <div className="scale-meter__bars" aria-label={`${label}: ${score} out of ${max}`}>
        {Array.from({ length: max }).map((_, i) => (
          <span
            key={i}
            className={`scale-seg ${i < score ? 'is-filled' : ''}`}
          />
        ))}
      </div>
    </div>
  );
}

export default function BookInsights({
  books,
  selectedInsightBookId,
  onSelectInsightBookId,
  onViewDetails,
}) {
  const [compareLeftId, setCompareLeftId] = useState(books[0]?.id || 'pride-and-prejudice');
  const [compareRightId, setCompareRightId] = useState(books[2]?.id || 'frankenstein');

  const activeBook = useMemo(
    () => books.find((b) => b.id === selectedInsightBookId) || books[0],
    [books, selectedInsightBookId]
  );

  const activeInsight = BOOK_INSIGHTS[activeBook.id];

  const leftBook = books.find((b) => b.id === compareLeftId) || books[0];
  const rightBook = books.find((b) => b.id === compareRightId) || books[1];
  const leftInsight = BOOK_INSIGHTS[leftBook.id];
  const rightInsight = BOOK_INSIGHTS[rightBook.id];

  return (
    <section className="page-section">
      <div className="container section-stack-md">
        <div className="page-header">
          <span className="eyebrow">Editorial Depth & Comparison</span>
          <h1>Book Insights & Book DNA</h1>
          <p>
            Look beneath the cover with structured Book DNA profiles, spoiler-free reading notes,
            and side-by-side comparisons. All profiles and ratings are curated sample content.
          </p>
        </div>

        {/* Selector for Features A & B */}
        <div className="insight-selector-bar">
          <label htmlFor="insight-book-select">
            <BookOpen size={16} aria-hidden="true" />
            <span>Select a book to inspect:</span>
          </label>
          <select
            id="insight-book-select"
            className="select-input"
            value={activeBook.id}
            onChange={(e) => onSelectInsightBookId(e.target.value)}
          >
            {books.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title} — {b.author}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={() => onViewDetails(activeBook)}
          >
            Open Full Details
          </button>
        </div>

        {/* FEATURE A: Book DNA */}
        {activeInsight && (
          <div className="panel-card editorial-card">
            <div className="editorial-card__grid">
              <div className="editorial-card__book">
                <BookCover book={activeBook} size="lg" />
                <div className="editorial-card__caption">
                  <span className="genre-tag">{activeBook.genre}</span>
                  <h2>{activeBook.title}</h2>
                  <p>by {activeBook.author} ({activeBook.year})</p>
                </div>
              </div>

              <div className="editorial-card__dna">
                <div className="dna-heading">
                  <span className="eyebrow">
                    <Dna size={13} aria-hidden="true" />
                    Feature A · Book DNA Profile (Predefined Sample Data)
                  </span>
                  <h3>Literary Characteristics</h3>
                </div>

                <div className="dna-meters">
                  <ScaleMeter
                    label="Story Pace"
                    score={activeInsight.dna.paceScore}
                    descriptor={activeInsight.dna.storyPace}
                  />
                  <ScaleMeter
                    label="Reading Complexity"
                    score={activeInsight.dna.complexityScore}
                    descriptor={activeInsight.dna.readingComplexity}
                  />
                </div>

                <div className="dna-facts-grid">
                  <div className="dna-fact">
                    <span>Mood & Tone</span>
                    <strong>{activeInsight.dna.moodAndTone}</strong>
                  </div>
                  <div className="dna-fact">
                    <span>Story Style</span>
                    <strong>{activeInsight.dna.storyStyle}</strong>
                  </div>
                  <div className="dna-fact">
                    <span>Primary Genre</span>
                    <strong>{activeBook.genres.join(' · ')}</strong>
                  </div>
                </div>

                <div className="dna-tags-block">
                  <div>
                    <span className="meta-label">Main Themes</span>
                    <div className="tag-row">
                      {activeInsight.dna.mainThemes.map((t) => (
                        <span key={t} className="chip">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="meta-label">Suitable Reader Interests</span>
                    <div className="tag-row">
                      {activeInsight.dna.suitableInterests.map((interest) => (
                        <span key={interest} className="chip chip--warm">
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* FEATURE B: Spoiler-Free Review Insights */}
        {activeInsight && (
          <div className="panel-card">
            <div className="panel-card__head">
              <div>
                <span className="eyebrow eyebrow--warm">
                  <Eye size={13} aria-hidden="true" />
                  Feature B · Spoiler-Free Reading Insights
                </span>
                <h2>What to Expect in {activeBook.title}</h2>
              </div>
              <span className="sample-label">
                <Info size={14} aria-hidden="true" />
                Sample Editorial Notes (Not real user reviews)
              </span>
            </div>

            <div className="insights-grid">
              <article className="insight-tile">
                <h4>What Readers May Enjoy</h4>
                <p>{activeInsight.spoilerFreeInsights.whatReadersEnjoy}</p>
              </article>
              <article className="insight-tile">
                <h4>Story Atmosphere</h4>
                <p>{activeInsight.spoilerFreeInsights.storyAtmosphere}</p>
              </article>
              <article className="insight-tile">
                <h4>Writing Style</h4>
                <p>{activeInsight.spoilerFreeInsights.writingStyle}</p>
              </article>
              <article className="insight-tile">
                <h4>Main Themes</h4>
                <p>{activeInsight.spoilerFreeInsights.mainThemesNote}</p>
              </article>
              <article className="insight-tile">
                <h4>Reading Experience</h4>
                <p>{activeInsight.spoilerFreeInsights.readingExperience}</p>
              </article>
              <article className="insight-tile">
                <h4>Things to Know Before Reading</h4>
                <p>{activeInsight.spoilerFreeInsights.thingsToKnow}</p>
              </article>
            </div>
          </div>
        )}

        {/* FEATURE C: Book Comparison Tool */}
        <div className="panel-card">
          <div className="panel-card__head">
            <div>
              <span className="eyebrow">
                <GitCompareArrows size={13} aria-hidden="true" />
                Feature C · Interactive Book Comparison
              </span>
              <h2>Compare Two Books Side by Side</h2>
              <p>Select any two books below to compare tone, pace, complexity, and themes.</p>
            </div>
          </div>

          <div className="compare-selectors">
            <div className="compare-selector">
              <label htmlFor="compare-left">First Book</label>
              <select
                id="compare-left"
                className="select-input"
                value={leftBook.id}
                onChange={(e) => setCompareLeftId(e.target.value)}
              >
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} ({b.author})
                  </option>
                ))}
              </select>
            </div>

            <div className="compare-vs" aria-hidden="true">VS</div>

            <div className="compare-selector">
              <label htmlFor="compare-right">Second Book</label>
              <select
                id="compare-right"
                className="select-input"
                value={rightBook.id}
                onChange={(e) => setCompareRightId(e.target.value)}
              >
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} ({b.author})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="compare-grid">
            {[
              { book: leftBook, insight: leftInsight },
              { book: rightBook, insight: rightInsight },
            ].map(({ book, insight }, idx) => (
              <article key={`${book.id}-${idx}`} className="compare-column">
                <div className="compare-column__top">
                  <BookCover book={book} size="md" />
                  <div>
                    <span className="genre-tag">{book.genre}</span>
                    <h3>{book.title}</h3>
                    <p className="compare-author">by {book.author}</p>
                    <span className="rating-pill" title="Sample demo rating">
                      <Star size={14} fill="currentColor" aria-hidden="true" />
                      {book.rating.toFixed(1)} (demo)
                    </span>
                  </div>
                </div>

                <dl className="compare-specs">
                  <div>
                    <dt>Genres</dt>
                    <dd>{book.genres.join(', ')}</dd>
                  </div>
                  <div>
                    <dt>Main Themes</dt>
                    <dd>{insight?.dna.mainThemes.join(', ')}</dd>
                  </div>
                  <div>
                    <dt>Mood & Tone</dt>
                    <dd>{insight?.dna.moodAndTone}</dd>
                  </div>
                  <div>
                    <dt>Reading Complexity</dt>
                    <dd>{insight?.dna.readingComplexity}</dd>
                  </div>
                  <div>
                    <dt>Story Pace</dt>
                    <dd>{insight?.dna.storyPace}</dd>
                  </div>
                  <div>
                    <dt>Length & Year</dt>
                    <dd>
                      ~{book.pages} pages · {book.year}
                    </dd>
                  </div>
                  <div>
                    <dt>Short Description</dt>
                    <dd>{book.description}</dd>
                  </div>
                </dl>

                <button
                  type="button"
                  className="btn btn--outline btn--sm btn--full"
                  onClick={() => onViewDetails(book)}
                >
                  Open Full Details
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
