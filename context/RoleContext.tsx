import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type UserRole = 'dominant' | 'submissive';

const ROLE_KEY = 'user_role';

interface RoleContextValue {
  role: UserRole | null;
  setRole: (role: UserRole) => Promise<void>;
  loading: boolean;
}

const RoleContext = createContext<RoleContextValue | null>(null);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(ROLE_KEY).then((stored) => {
      if (stored === 'dominant' || stored === 'submissive') {
        setRoleState(stored);
      }
      setLoading(false);
    });
  }, []);

  const setRole = useCallback(async (newRole: UserRole) => {
    await AsyncStorage.setItem(ROLE_KEY, newRole);
    setRoleState(newRole);
  }, []);

  return (
    <RoleContext.Provider value={{ role, setRole, loading }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error('useRole must be used within RoleProvider');
  return ctx;
}
