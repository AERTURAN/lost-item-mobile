import { createContext } from 'react';

// Context to prevent redundant navigation during app initialization
export const NavigationGuardContext = createContext<{
  initialNavigationDoneRef: React.MutableRefObject<boolean>;
} | null>(null);
