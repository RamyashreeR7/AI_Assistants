
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';

// Type for Supabase configuration
interface SupabaseConfig {
  isConfigured: boolean;
  supabaseUrl: string;
  supabaseAnonKey: string;
  getClient: () => SupabaseClient<Database>;
}

// Get Supabase configuration from environment variables
const getEnvVars = () => {
  // Debug log all available env vars
  if (typeof window !== 'undefined') {
    console.log('[DEBUG] Available environment variables:', Object.keys(import.meta.env).filter(key => key.startsWith('VITE_')));
  }

  // Try both import.meta.env and process.env for better compatibility
  const env = {
    VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL || '',
    VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || ''
  };

  // Debug log the values we're getting
  console.log('[DEBUG] Supabase URL:', env.VITE_SUPABASE_URL ? '*** (exists) ***' : 'NOT FOUND');
  console.log('[DEBUG] Supabase Anon Key:', env.VITE_SUPABASE_ANON_KEY ? '*** (exists) ***' : 'NOT FOUND');

  if (process.env.NODE_ENV === 'development' && (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_ANON_KEY)) {
    console.error('[Supabase Config] Missing Supabase environment variables. Check your .env.local file.');
    console.error('[Supabase Config] Make sure your .env.local file is in the root directory and contains:');
    console.error('VITE_SUPABASE_URL=your_project_url_here');
    console.error('VITE_SUPABASE_ANON_KEY=your_anon_key_here');
  }

  return env;
};

const { VITE_SUPABASE_URL: supabaseUrl, VITE_SUPABASE_ANON_KEY: supabaseAnonKey } = getEnvVars();

// Create and export Supabase configuration
export const supabaseConfig: SupabaseConfig = {
  isConfigured: Boolean(supabaseUrl && supabaseAnonKey),
  supabaseUrl,
  supabaseAnonKey,
  
  // Lazy singleton initialization of Supabase client
  getClient: () => {
    // Only create client if configuration is available
    if (!supabaseUrl || !supabaseAnonKey) {
      console.error('[Supabase Config] Supabase is not properly configured. Missing URL or Anonymous Key.');
      throw new Error('Supabase is not configured. Please check your environment variables.');
    }
    
    try {
      // Reuse a single client across the app to avoid multiple GoTrue instances
      interface CustomWindow extends Window {
        __supabaseClient?: SupabaseClient<Database>;
      }
      const w = (typeof window !== 'undefined' ? window : undefined) as CustomWindow | undefined;
      if (w && w.__supabaseClient) {
        return w.__supabaseClient;
      }
      const client = createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          storageKey: 'aimarketplace-auth',
          persistSession: true,
          autoRefreshToken: true,
        },
      });
      if (w) w.__supabaseClient = client;
      return client;
    } catch (error) {
      console.error('[Supabase Config] Error creating Supabase client:', error);
      return null;
    }
  }
};

// Log configuration state on initialization (helps with debugging)
// console.log(`[Supabase Config] Supabase is ${supabaseConfig.isConfigured ? 'properly configured' : 'NOT configured'}`);
