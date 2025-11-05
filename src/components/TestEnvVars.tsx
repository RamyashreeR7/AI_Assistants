import { useEffect } from 'react';

export const TestEnvVars = () => {
  useEffect(() => {
    // Only log in development
    if (import.meta.env.DEV) {
      console.log('=== Environment Variables Loaded ===');
      console.log('VITE_SUPABASE_URL:', import.meta.env.VITE_SUPABASE_URL ? '*** (configured) ***' : 'Not found');
      console.log('VITE_SUPABASE_ANON_KEY:', import.meta.env.VITE_SUPABASE_ANON_KEY ? '*** (configured) ***' : 'Not found');
      console.log('===================================');
    }
  }, []);

  // Return null to render nothing
  return null;
};
