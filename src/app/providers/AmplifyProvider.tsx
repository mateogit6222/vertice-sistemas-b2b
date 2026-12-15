import type { ReactNode } from 'react';
import { ensureAmplifyConfigured } from '../../config/amplifyConfig';

// Ensure synchronous configuration before child useEffect hooks invoke generateClient()
ensureAmplifyConfigured();

interface AmplifyProviderProps {
  children: ReactNode;
}

export function AmplifyProvider({ children }: AmplifyProviderProps) {
  ensureAmplifyConfigured();
  return <>{children}</>;
}
