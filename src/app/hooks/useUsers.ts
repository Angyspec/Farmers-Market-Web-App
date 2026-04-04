import { useState, useEffect } from 'react';
import type { User } from '../types';
import {
  onUsersSnapshot,
  updateUser as firestoreUpdateUser,
} from '../services/firestore';

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onUsersSnapshot((u) => {
      setUsers(u);
      setLoading(false);
    });

    return unsub;
  }, []);

  const updateUser = async (uid: string, data: Partial<User>) => {
    await firestoreUpdateUser(uid, data);
  };

  return { users, loading, error, updateUser };
}
