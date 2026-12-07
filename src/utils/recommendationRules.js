// Deterministic, rule-based book discovery and recommendation logic (no AI).

import { getLocalDateKey } from './localStorage.js';

/**
 * Filter books matching a selected mood ID.
 */
export function getBooksByMood(books, moodId) {
  if (!moodId) return [];
  return books
    .filter((book) => book.moods.includes(moodId))
    .sort((a, b) => b.rating - a.rating);
}

/**
 * Score and rank books for the Book Matchmaker Quiz using explicit rules.
 */
export function runMatchmakerQuiz(books, answers) {
  const { genre, experience, length, mood } = answers;

  const experienceLabels = {
    'character-study': 'rich character depth',
    'fast-paced-mystery': 'brisk mystery & intrigue',
    'immersive-world': 'immersive world-building',
    'philosophical-journey': 'thought-provoking themes',
  };

  const lengthLabels = {
    short: 'compact length',
    medium: 'balanced classic length',
    long: 'long immersive scope',
  };

  const scored = books.map((book) => {
    let score = 0;
    const reasons = [];

    if (genre === 'any') {
      score += 1;
    } else if (book.genre === genre || book.genres.includes(genre)) {
      score += 4;
      reasons.push(`Matches your ${genre} interest`);
    }

    if (experience && book.experienceType === experience) {
      score += 3;
      reasons.push(`Offers ${experienceLabels[experience]}`);
    }

    if (length === 'any') {
      score += 1;
    } else if (book.lengthCategory === length) {
      score += 2;
      reasons.push(`Fits your ${lengthLabels[length]} preference`);
    }

    if (mood && book.moods.includes(mood)) {
      score += 3;
      reasons.push(`Aligned with a ${mood.toLowerCase()} mood`);
    }

    // Fallback reason if book only matched partially
    if (reasons.length === 0) {
      reasons.push(`Classic ${book.genre} highlight (${book.year})`);
    }

    return {
      book,
      score,
      reasons,
    };
  });

  return scored
    .sort((a, b) => b.score - a.score || b.book.rating - a.book.rating)
    .slice(0, 4);
}

/**
 * Derive favorite genres and rule-based recommendations from user library & favorites.
 */
export function getPersonalizedRecommendations(books, libraryItems, favoriteIds) {
  const libraryIds = new Set(libraryItems.map((item) => item.bookId));
  const seedIds = new Set([...libraryIds, ...favoriteIds]);
  const seedBooks = books.filter((b) => seedIds.has(b.id));

  if (seedBooks.length === 0) {
    return {
      isPersonalized: false,
      topGenres: [],
      recommendations: books
        .filter((b) => b.isFeatured)
        .slice(0, 4)
        .map((book) => ({
          book,
          reason: `Featured ${book.genre} classic (${book.year})`,
        })),
    };
  }

  const genreCounts = {};
  const themeCounts = {};

  seedBooks.forEach((book) => {
    book.genres.forEach((g) => {
      genreCounts[g] = (genreCounts[g] || 0) + 1;
    });
    book.themes.forEach((t) => {
      themeCounts[t] = (themeCounts[t] || 0) + 1;
    });
  });

  const topGenres = Object.entries(genreCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name, count]) => ({ name, count }));

  const candidates = books.filter((b) => !libraryIds.has(b.id));
  const pool = candidates.length > 0 ? candidates : books;

  const ranked = pool
    .map((book) => {
      let score = 0;
      const matchedGenres = book.genres.filter((g) => genreCounts[g]);
      const matchedThemes = book.themes.filter((t) => themeCounts[t]);

      matchedGenres.forEach((g) => {
        score += genreCounts[g] * 2;
      });
      matchedThemes.forEach((t) => {
        score += themeCounts[t] * 3;
      });

      let reason = `Highly rated ${book.genre} classic`;
      if (matchedThemes.length > 0) {
        reason = `Shares theme "${matchedThemes[0]}" with your shelf`;
      } else if (matchedGenres.length > 0) {
        reason = `Matches your interest in ${matchedGenres[0]}`;
      }

      return { book, score, reason };
    })
    .sort((a, b) => b.score - a.score || b.book.rating - a.book.rating)
    .slice(0, 4);

  return {
    isPersonalized: true,
    topGenres,
    recommendations: ranked,
  };
}

/**
 * Compute consecutive active reading days and build a 7-day calendar strip.
 * activityByDate stores { 'YYYY-MM-DD': seconds }.
 */
export function computeReadingStreak(activityByDate = {}) {
  const today = new Date();
  const todayKey = getLocalDateKey(today);

  // Build last 7 days ending today for the weekly strip
  const weekDays = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getLocalDateKey(d);
    const seconds = activityByDate[key] || 0;
    weekDays.push({
      dateKey: key,
      dayLabel: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: d.getDate(),
      seconds,
      minutes: Math.round((seconds / 60) * 10) / 10,
      isActive: seconds > 0,
      isToday: key === todayKey,
    });
  }

  // Count consecutive active days ending today (or yesterday if today hasn't started yet)
  let streak = 0;
  const cursor = new Date(today);
  const hasToday = (activityByDate[todayKey] || 0) > 0;

  if (!hasToday) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (true) {
    const key = getLocalDateKey(cursor);
    if ((activityByDate[key] || 0) > 0) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return {
    currentStreak: streak,
    hasLoggedToday: hasToday,
    weekDays,
  };
}
