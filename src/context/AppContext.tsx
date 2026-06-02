import React, { createContext, useContext, useReducer, useCallback } from 'react';

interface AppState {
  refreshKey: number;
}

interface AppContextValue extends AppState {
  triggerRefresh: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const initialState: AppState = { refreshKey: 0 };

function reducer(state: AppState, action: { type: string }): AppState {
  switch (action.type) {
    case 'REFRESH': return { ...state, refreshKey: state.refreshKey + 1 };
    default: return state;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const triggerRefresh = useCallback(() => dispatch({ type: 'REFRESH' }), []);
  return (
    <AppContext.Provider value={{ ...state, triggerRefresh }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser usado dentro de AppProvider');
  return ctx;
}
