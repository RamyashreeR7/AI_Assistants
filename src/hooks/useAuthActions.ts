import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import { signIn as signInService, signUp as signUpService, signOut as signOutService } from '@/services/authService';

export const useAuthActions = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      setLoading(true);
      await signInService(email, password);
      navigate('/');
    } catch (error) {
      toast({
        title: 'Error signing in',
        description: error instanceof Error ? error.message : 'An error occurred',
        variant: 'destructive',
      });
      throw error;
    } finally {
      setLoading(false);
    }
  }, [navigate, toast]);

  const signUp = useCallback(async (email: string, password: string, fullName?: string) => {
    try {
      setLoading(true);
      await signUpService(email, password, fullName);
      toast({
        title: 'Sign up successful!',
        description: 'Please check your email to confirm your account.',
      });
      navigate('/signin');
    } catch (error) {
      toast({
        title: 'Error signing up',
        description: error instanceof Error ? error.message : 'An error occurred',
        variant: 'destructive',
      });
      throw error;
    } finally {
      setLoading(false);
    }
  }, [navigate, toast]);

  const signOut = useCallback(async () => {
    try {
      setLoading(true);
      await signOutService();
      navigate('/signin');
    } catch (error) {
      toast({
        title: 'Error signing out',
        description: error instanceof Error ? error.message : 'An error occurred',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [navigate, toast]);

  return {
    signIn,
    signUp,
    signOut,
    loading,
  };
};
