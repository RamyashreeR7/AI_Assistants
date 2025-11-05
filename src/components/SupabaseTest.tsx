import { useState, useEffect, useCallback } from 'react';
import { supabaseConfig } from '../config/supabase';

interface TestData {
  id: number;
  created_at: string;
  test_message?: string;
}

// Type guard to check if an object is a valid TestData
const isTestData = (data: unknown): data is TestData => {
  return (
    typeof data === 'object' && 
    data !== null &&
    'id' in data &&
    'created_at' in data
  );
}

export default function SupabaseTest() {
  const [data, setData] = useState<TestData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');

  const supabase = supabaseConfig.getClient();

  // Fetch test data
  const fetchTestData = useCallback(async () => {
    if (!supabase) {
      setError('Supabase client not initialized');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data: testData, error: fetchError } = await supabase
        .from('test_table')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      // Safely map the data with proper type checking
      const safeData: TestData[] = [];
      
      if (Array.isArray(testData)) {
        for (const item of testData) {
          if (isTestData(item)) {
            safeData.push({
              id: Number(item.id),
              created_at: String(item.created_at),
              test_message: item.test_message ? String(item.test_message) : undefined
            });
          }
        }
      }
      
      setData(safeData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch data';
      setError(errorMessage);
      console.error('Error:', errorMessage);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  // Add new test message
  const addTestMessage = async () => {
    if (!supabase || !newMessage.trim()) return;

    try {
      const { error: insertError } = await supabase
        .from('test_table')
        .insert([{ test_message: newMessage }]);

      if (insertError) throw insertError;
      
      setNewMessage('');
      await fetchTestData(); // Refresh the data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add message');
      console.error('Error:', err);
    }
  };

  // Set up real-time subscription
  useEffect(() => {
    if (!supabase) return;

    // Initial fetch
    fetchTestData();

    // Subscribe to changes
    const channel = supabase
      .channel('test-table-changes')
      .on('postgres_changes', 
        {
          event: '*',
          schema: 'public',
          table: 'test_table'
        }, 
        () => {
          // Just refetch the data on any change
          fetchTestData();
        }
      )
      .subscribe();

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, fetchTestData]);

  if (loading && data.length === 0) {
    return <div className="p-4">Loading test data...</div>;
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Supabase Connection Test</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          Error: {error}
        </div>
      )}

      <div className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Enter test message"
            className="flex-1 p-2 border rounded"
            onKeyPress={(e) => e.key === 'Enter' && addTestMessage()}
          />
          <button
            onClick={addTestMessage}
            disabled={!newMessage.trim()}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            Add Test Message
          </button>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Message
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Created At
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((item) => (
              <tr key={item.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {item.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {item.test_message || 'No message'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(item.created_at).toLocaleString()}
                </td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-4 text-center text-sm text-gray-500">
                  No test data found. Add a message to get started!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
