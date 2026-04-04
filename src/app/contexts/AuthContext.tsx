import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth } from '../services/firebase';
import { getUserById, createUser } from '../services/firestore';
import type { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    email: string,
    password: string,
    name: string,
    role: 'buyer' | 'farmer',
    phone?: string,
    location?: string,
  ) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const profile = await getUserById(firebaseUser.uid);
        if (profile) {
          setUser(profile);
        } else {
          // Firebase Auth user exists but no Firestore profile — sign out
          await signOut(auth);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsub;
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const profile = await getUserById(cred.user.uid);

      if (!profile) return false;

      // Check farmer approval
      if (profile.role === 'farmer' && !profile.approved) {
        await signOut(auth);
        return false;
      }

      setUser(profile);
      return true;
    } catch {
      return false;
    }
  };

  const register = async (
    email: string,
    password: string,
    name: string,
    role: 'buyer' | 'farmer',
    phone?: string,
    location?: string,
  ): Promise<boolean> => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);

      const newUser: Omit<User, 'id'> = {
        email,
        name,
        role,
        phone,
        location,
        createdAt: new Date().toISOString(),
        approved: role === 'buyer', // Buyers auto-approved
      };

      await createUser(cred.user.uid, newUser);

      if (role === 'buyer') {
        setUser({ id: cred.user.uid, ...newUser });
      }

      return true;
    } catch {
      return false;
    }
  };

  const logout = () => {
    signOut(auth);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
