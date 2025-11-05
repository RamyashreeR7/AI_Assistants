import { supabaseConfig } from '@/config/supabase';

interface UserMetadata {
  full_name?: string;
  // Add other known metadata fields here
  [key: string]: unknown; // Use unknown instead of any for better type safety
}

export interface AuthUser {
	id: string;
	email: string | null;
	fullName?: string | null;
}

const getClient = () => {
	const client = supabaseConfig.getClient();
	if (!client) throw new Error('Supabase is not configured');
	return client;
};

export const signUp = async (email: string, password: string, fullName?: string) => {
	const supabase = getClient();
	const { data, error } = await supabase.auth.signUp({
		email,
		password,
		options: {
			data: fullName ? { full_name: fullName } : undefined,
			emailRedirectTo: undefined,
		},
	});
	if (error) throw error;
	// Create profile row (optional, safe to ignore if table missing)
	if (data.user) {
		// Use a separate async IIFE to handle the promise without awaiting it
		(async () => {
			try {
				await supabase.from('profiles').upsert({
					id: data.user!.id,
					full_name: fullName ?? null,
				});
			} catch (e) {
				// Silently fail if profiles table doesn't exist or on other errors
				console.error('Failed to update profile:', e);
			}
		})();
	}

	// Attempt immediate sign-in for dev convenience if session not established
	if (!data.session) {
		const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
		if (signInErr) {
			// If email confirmation is required, surface a meaningful error
			throw new Error(signInErr.message || 'Sign-in required. Please check your email for a confirmation link.');
		}
		// Persist current user id for local scoping
		if (signInData.user?.id) {
			try { localStorage.setItem('currentUserId', signInData.user.id); } catch (_) { /* no-op */ }
		}
		return signInData.user;
	}

	// Persist current user id if session exists
	try {
		if (data.user?.id) {
			localStorage.setItem('currentUserId', data.user.id);
		}
	} catch (_) { /* no-op */ }

	return data.user;
};

export const signIn = async (email: string, password: string) => {
	const supabase = getClient();
	const { data, error } = await supabase.auth.signInWithPassword({ email, password });
	if (error) throw error;
	// Persist current user id for local scoping
	try {
		if (data.user?.id) {
			localStorage.setItem('currentUserId', data.user.id);
		}
	} catch (_) { /* no-op */ }
	return data.user;
};

export const signOut = async () => {
	const supabase = getClient();
	const { error } = await supabase.auth.signOut();
	if (error) throw error;
	// Clear local scoping key
	try { localStorage.removeItem('currentUserId'); } catch (_) { /* no-op */ }
};

export const getCurrentUser = async (): Promise<AuthUser | null> => {
  const supabase = getClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) return null;

  return {
    id: user.id,
    email: user.email,
    fullName: (user.user_metadata as UserMetadata)?.full_name ?? null,
  };
};

export const onAuthStateChange = (
  callback: (event: string, user: AuthUser | null) => void
) => {
  const supabase = getClient();
  const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
    const currentUser = session?.user ? {
      id: session.user.id,
      email: session.user.email,
      fullName: (session.user.user_metadata as UserMetadata)?.full_name ?? null,
    } : null;
    
    // Keep local scoping key in sync
    try {
      if (currentUser?.id) {
        localStorage.setItem('currentUserId', currentUser.id);
      } else {
        localStorage.removeItem('currentUserId');
      }
    } catch (error) {
      console.error('Error syncing auth state:', error);
    }
    
    callback(event, currentUser);
  });
  
  return data;
};
