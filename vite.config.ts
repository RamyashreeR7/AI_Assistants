import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load .env, .env.local, .env.[mode], .env.[mode].local
  const env = loadEnv(mode, process.cwd(), '');
  
  // Log the environment variables being loaded (only in development)
  if (mode === 'development') {
    console.log('Environment variables being loaded:', {
      VITE_SUPABASE_URL: env.VITE_SUPABASE_URL ? '*** (exists) ***' : 'undefined',
      VITE_SUPABASE_ANON_KEY: env.VITE_SUPABASE_ANON_KEY ? '*** (exists) ***' : 'undefined',
    });
  }
  
  return {
    // Expose .env variables to your app
    define: {
      'import.meta.env': JSON.stringify(env),
      'process.env': JSON.stringify(env),
    },
    server: {
      host: "::",
      port: 8080,
    },
    plugins: [
      react(),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
