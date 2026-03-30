'use client';

import React, { createContext, useState, useContext, useEffect } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';

const UserContext = createContext();

function getRoleStorageKey(uid) {
  return `quiz_app_role_${uid}`;
}

function normalizeUser(firebaseUser, role) {
  return {
    userRole: role,
    userId: firebaseUser.email || firebaseUser.uid,
    uid: firebaseUser.uid,
    email: firebaseUser.email || '',
    name: firebaseUser.displayName || 'User',
  };
}

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setAuthLoading(false);
        return;
      }

      const savedRole = localStorage.getItem(getRoleStorageKey(firebaseUser.uid));
      if (!savedRole) {
        setUser(null);
        setAuthLoading(false);
        return;
      }

      setUser(normalizeUser(firebaseUser, savedRole));
      setAuthLoading(false);
    });

    return () => unsub();
  }, []);

  const loginWithGoogle = async (selectedRole) => {
    if (!selectedRole) {
      throw new Error('Please select Student or Teacher before continuing.');
    }

    const result = await signInWithPopup(auth, googleProvider);
    const firebaseUser = result.user;

    localStorage.setItem(getRoleStorageKey(firebaseUser.uid), selectedRole);
    const nextUser = normalizeUser(firebaseUser, selectedRole);
    setUser(nextUser);
    return nextUser;
  };

  const logout = async () => {
    if (auth.currentUser) {
      localStorage.removeItem(getRoleStorageKey(auth.currentUser.uid));
    }
    await signOut(auth);
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, authLoading, loginWithGoogle, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
