import type { AuthUser } from '@/services/authService';

export interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
}

export type { AuthUser };
