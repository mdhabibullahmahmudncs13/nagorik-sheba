import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import { getPublishedNotices, getLatestNotice } from '../lib/database';
import { getCachedData, setCachedData, CACHE_KEYS } from '../lib/cache';
import { Notice } from '../lib/types';

// ============================================================================
// State & Actions
// ============================================================================

interface AppState {
  notices: Notice[];
  latestNotice: Notice | null;
  isOffline: boolean;
  isLoadingNotices: boolean;
}

type AppAction =
  | { type: 'SET_NOTICES'; payload: Notice[] }
  | { type: 'SET_LATEST_NOTICE'; payload: Notice | null }
  | { type: 'SET_OFFLINE'; payload: boolean }
  | { type: 'SET_LOADING_NOTICES'; payload: boolean };

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_NOTICES':
      return { ...state, notices: action.payload };
    case 'SET_LATEST_NOTICE':
      return { ...state, latestNotice: action.payload };
    case 'SET_OFFLINE':
      return { ...state, isOffline: action.payload };
    case 'SET_LOADING_NOTICES':
      return { ...state, isLoadingNotices: action.payload };
    default:
      return state;
  }
}

const initialState: AppState = {
  notices: [],
  latestNotice: null,
  isOffline: false,
  isLoadingNotices: false,
};

// ============================================================================
// Context
// ============================================================================

interface AppContextValue extends AppState {
  fetchNotices: () => Promise<void>;
  fetchLatestNotice: () => Promise<void>;
  setOffline: (offline: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

// ============================================================================
// Provider
// ============================================================================

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const fetchNotices = useCallback(async () => {
    dispatch({ type: 'SET_LOADING_NOTICES', payload: true });
    try {
      // Try cache first
      const cached = await getCachedData<Notice[]>(CACHE_KEYS.NOTICES);
      if (cached) {
        dispatch({ type: 'SET_NOTICES', payload: cached });
        dispatch({ type: 'SET_LOADING_NOTICES', payload: false });
        return;
      }

      const notices = await getPublishedNotices();
      dispatch({ type: 'SET_NOTICES', payload: notices });
      await setCachedData(CACHE_KEYS.NOTICES, notices);
    } catch {
      // Use cached data if available even if expired
    } finally {
      dispatch({ type: 'SET_LOADING_NOTICES', payload: false });
    }
  }, []);

  const fetchLatestNotice = useCallback(async () => {
    try {
      const cached = await getCachedData<Notice>(CACHE_KEYS.LATEST_NOTICE);
      if (cached) {
        dispatch({ type: 'SET_LATEST_NOTICE', payload: cached });
        return;
      }

      const notice = await getLatestNotice();
      dispatch({ type: 'SET_LATEST_NOTICE', payload: notice });
      if (notice) {
        await setCachedData(CACHE_KEYS.LATEST_NOTICE, notice);
      }
    } catch {
      // Silently fail
    }
  }, []);

  const setOffline = useCallback((offline: boolean) => {
    dispatch({ type: 'SET_OFFLINE', payload: offline });
  }, []);

  return (
    <AppContext.Provider value={{ ...state, fetchNotices, fetchLatestNotice, setOffline }}>
      {children}
    </AppContext.Provider>
  );
}

// ============================================================================
// Hook
// ============================================================================

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
