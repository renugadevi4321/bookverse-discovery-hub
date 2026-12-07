import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  STORAGE_KEYS,
  readStorage,
  writeStorage,
  getLocalDateKey,
} from '../utils/localStorage.js';
import { computeReadingStreak } from '../utils/recommendationRules.js';

const DEFAULT_READING_STATS = {
  dailyGoalMinutes: 20,
  totalSeconds: 0,
  activityByDate: {},
};

export function useReadingTracker() {
  const [favorites, setFavorites] = useState(() =>
    readStorage(STORAGE_KEYS.FAVORITES, [])
  );

  const [library, setLibrary] = useState(() =>
    readStorage(STORAGE_KEYS.LIBRARY, [])
  );

  const [recentBookIds, setRecentBookIds] = useState(() =>
    readStorage(STORAGE_KEYS.RECENT_BOOKS, [])
  );

  const [readingStats, setReadingStats] = useState(() =>
    readStorage(STORAGE_KEYS.READING_STATS, DEFAULT_READING_STATS)
  );

  // Stopwatch session state
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  // Persist favorites, library, recent books, and stats
  useEffect(() => {
    writeStorage(STORAGE_KEYS.FAVORITES, favorites);
  }, [favorites]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.LIBRARY, library);
  }, [library]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.RECENT_BOOKS, recentBookIds);
  }, [recentBookIds]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.READING_STATS, readingStats);
  }, [readingStats]);

  // Active reading timer tick
  useEffect(() => {
    if (!isRunning) return undefined;

    const intervalId = window.setInterval(() => {
      const todayKey = getLocalDateKey();
      setSessionSeconds((prev) => prev + 1);
      setReadingStats((prev) => ({
        ...prev,
        totalSeconds: (prev.totalSeconds || 0) + 1,
        activityByDate: {
          ...prev.activityByDate,
          [todayKey]: (prev.activityByDate?.[todayKey] || 0) + 1,
        },
      }));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  // Favorites actions
  const toggleFavorite = useCallback((bookId) => {
    setFavorites((prev) =>
      prev.includes(bookId)
        ? prev.filter((id) => id !== bookId)
        : [...prev, bookId]
    );
  }, []);

  const isFavorite = useCallback(
    (bookId) => favorites.includes(bookId),
    [favorites]
  );

  // Recent explored tracking
  const recordExploredBook = useCallback((bookId) => {
    if (!bookId) return;
    setRecentBookIds((prev) => {
      const next = [bookId, ...prev.filter((id) => id !== bookId)];
      return next.slice(0, 6);
    });
  }, []);

  // Library actions
  const addToLibrary = useCallback((bookId, status = 'want') => {
    setLibrary((prev) => {
      const existing = prev.find((item) => item.bookId === bookId);
      const nextProgress =
        status === 'completed'
          ? 100
          : existing
            ? existing.progress
            : status === 'reading'
              ? 10
              : 0;

      if (existing) {
        return prev.map((item) =>
          item.bookId === bookId
            ? {
                ...item,
                status,
                progress: nextProgress,
                updatedAt: new Date().toISOString(),
              }
            : item
        );
      }

      return [
        {
          bookId,
          status,
          progress: nextProgress,
          updatedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  }, []);

  const updateLibraryStatus = useCallback((bookId, status) => {
    setLibrary((prev) =>
      prev.map((item) => {
        if (item.bookId !== bookId) return item;
        let nextProgress = item.progress;
        if (status === 'completed') nextProgress = 100;
        else if (status === 'want') nextProgress = 0;
        else if (status === 'reading' && item.progress === 100) nextProgress = 50;

        return {
          ...item,
          status,
          progress: nextProgress,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  }, []);

  const updateReadingProgress = useCallback((bookId, progressValue) => {
    const clamped = Math.max(0, Math.min(100, Number(progressValue) || 0));
    setLibrary((prev) =>
      prev.map((item) => {
        if (item.bookId !== bookId) return item;
        const nextStatus =
          clamped >= 100
            ? 'completed'
            : clamped > 0 && item.status === 'want'
              ? 'reading'
              : item.status === 'completed' && clamped < 100
                ? 'reading'
                : item.status;

        return {
          ...item,
          progress: clamped,
          status: nextStatus,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  }, []);

  const removeFromLibrary = useCallback((bookId) => {
    setLibrary((prev) => prev.filter((item) => item.bookId !== bookId));
  }, []);

  const getLibraryEntry = useCallback(
    (bookId) => library.find((item) => item.bookId === bookId) || null,
    [library]
  );

  // Sample shelf loader for quick demonstration
  const loadSampleShelf = useCallback(() => {
    setFavorites((prev) =>
      prev.length > 0
        ? prev
        : ['pride-and-prejudice', 'sherlock-holmes', 'the-time-machine']
    );
    setLibrary((prev) =>
      prev.length > 0
        ? prev
        : [
            {
              bookId: 'pride-and-prejudice',
              status: 'reading',
              progress: 45,
              updatedAt: new Date().toISOString(),
            },
            {
              bookId: 'the-time-machine',
              status: 'completed',
              progress: 100,
              updatedAt: new Date().toISOString(),
            },
            {
              bookId: 'frankenstein',
              status: 'want',
              progress: 0,
              updatedAt: new Date().toISOString(),
            },
          ]
    );
  }, []);

  // Timer controls
  const startTimer = useCallback(() => setIsRunning(true), []);
  const pauseTimer = useCallback(() => setIsRunning(false), []);
  const resetTimer = useCallback(() => {
    setIsRunning(false);
    setSessionSeconds(0);
  }, []);

  // Manual quick session logger (e.g., logging offline reading minutes)
  const logManualMinutes = useCallback((minutes) => {
    const addSeconds = Math.max(1, Math.round(minutes * 60));
    const todayKey = getLocalDateKey();
    setReadingStats((prev) => ({
      ...prev,
      totalSeconds: (prev.totalSeconds || 0) + addSeconds,
      activityByDate: {
        ...prev.activityByDate,
        [todayKey]: (prev.activityByDate?.[todayKey] || 0) + addSeconds,
      },
    }));
  }, []);

  const setDailyGoalMinutes = useCallback((minutes) => {
    setReadingStats((prev) => ({
      ...prev,
      dailyGoalMinutes: Number(minutes) || 20,
    }));
  }, []);

  // Computed dashboard metrics
  const todayKey = getLocalDateKey();
  const todaySeconds = readingStats.activityByDate?.[todayKey] || 0;
  const todayMinutes = todaySeconds / 60;
  const dailyGoalPercent = Math.min(
    100,
    Math.round((todayMinutes / (readingStats.dailyGoalMinutes || 20)) * 100)
  );
  const goalReached = todayMinutes >= (readingStats.dailyGoalMinutes || 20);

  const streakInfo = useMemo(
    () => computeReadingStreak(readingStats.activityByDate),
    [readingStats.activityByDate]
  );

  const libraryCounts = useMemo(
    () => ({
      total: library.length,
      want: library.filter((i) => i.status === 'want').length,
      reading: library.filter((i) => i.status === 'reading').length,
      completed: library.filter((i) => i.status === 'completed').length,
    }),
    [library]
  );

  return {
    favorites,
    library,
    recentBookIds,
    readingStats,
    sessionSeconds,
    isRunning,
    todaySeconds,
    todayMinutes,
    dailyGoalPercent,
    goalReached,
    streakInfo,
    libraryCounts,
    toggleFavorite,
    isFavorite,
    recordExploredBook,
    addToLibrary,
    updateLibraryStatus,
    updateReadingProgress,
    removeFromLibrary,
    getLibraryEntry,
    loadSampleShelf,
    startTimer,
    pauseTimer,
    resetTimer,
    logManualMinutes,
    setDailyGoalMinutes,
  };
}
