import { useState, useEffect, useMemo } from 'react';
import { onAuthStateChange } from '@/services/authService';
import type { AuthUser } from '@/services/authService';
import type { AuthContextType } from './auth-context.types';
import { AuthContext } from './auth-context';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // The onAuthStateChange function returns a subscription object
    const { subscription } = onAuthStateChange((event, user) => {
      setUser(user);
      setLoading(false);
    });

    // Cleanup function to unsubscribe when component unmounts
    return () => {
      if (subscription && typeof subscription.unsubscribe === 'function') {
        subscription.unsubscribe();
      }
    };
  }, []);

  // Memoize the context value to prevent unnecessary re-renders
  const value = useMemo(() => ({
    user,
    loading,
  }), [user, loading]);

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
