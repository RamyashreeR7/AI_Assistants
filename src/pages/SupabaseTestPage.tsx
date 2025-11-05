import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import SupabaseTest from '@/components/SupabaseTest';
import { supabaseConfig } from '@/config/supabase';

export default function SupabaseTestPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const supabase = supabaseConfig.getClient();

  // Check if user is authenticated
  useEffect(() => {
    const checkAuth = async () => {
      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          toast({
            title: 'Authentication Required',
            description: 'You need to be signed in to access this page.',
            variant: 'destructive',
          });
          navigate('/signin');
        }
      }
    };

    checkAuth();
  }, [navigate, supabase, toast]);

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
      navigate('/signin');
      toast({
        title: 'Signed out successfully',
        description: 'You have been signed out.',
      });
    }
  };

  if (!supabase) {
    return (
      <div className="p-6 max-w-2xl mx-auto text-center">
        <h1 className="text-2xl font-bold mb-4">Supabase Connection Error</h1>
        <p className="text-red-500 mb-4">Failed to initialize Supabase client. Please check your configuration.</p>
        <Button onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-xl font-semibold text-gray-900">Supabase Test Page</h1>
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={() => navigate('/')}>
              Back to Home
            </Button>
            <Button variant="outline" onClick={handleSignOut}>
              Sign Out
            </Button>
          </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Supabase Connection Test</h2>
          <p className="text-gray-600 mb-4">
            This page demonstrates a real-time connection to your Supabase database. 
            Any changes made to the test table will be reflected here immediately.
          </p>
          <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h2a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-blue-700">
                  Make sure you've run the database migration to create the test table.
                  Check the <code className="bg-blue-100 px-1 rounded">supabase/migrations</code> directory for the SQL file.
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <SupabaseTest />
      </main>
    </div>
  );
}
