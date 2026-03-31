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

function getProfileStorageKey(uid) {
  return `quiz_app_profile_${uid}`;
}

function getStoredProfile(uid) {
  const raw = localStorage.getItem(getProfileStorageKey(uid));
  if (!raw) return {};

  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function getAvatarUrl(firebaseUser) {
  return (
    firebaseUser.photoURL ||
    firebaseUser.providerData?.[0]?.photoURL ||
    firebaseUser.reloadUserInfo?.photoUrl ||
    ''
  );
}

function normalizeUser(firebaseUser, role, storedProfile = {}) {
  return {
    userRole: role,
    userId: firebaseUser.email || firebaseUser.uid,
    uid: firebaseUser.uid,
    email: firebaseUser.email || '',
    name: storedProfile.name || firebaseUser.displayName || 'User',
    avatarUrl: getAvatarUrl(firebaseUser),
    gender: storedProfile.gender || '',
    phone: storedProfile.phone || '',
    bio: storedProfile.bio || '',
  };
}

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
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

      const storedProfile = getStoredProfile(firebaseUser.uid);
      try {
        await firebaseUser.reload();
      } catch {
        // Keep current auth payload if reload fails.
      }

      const latestUser = auth.currentUser || firebaseUser;
      setUser(normalizeUser(latestUser, savedRole, storedProfile));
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

    try {
      await firebaseUser.reload();
    } catch {
      // Continue with immediate sign-in payload.
    }

    localStorage.setItem(getRoleStorageKey(firebaseUser.uid), selectedRole);
    const storedProfile = getStoredProfile(firebaseUser.uid);
    const latestUser = auth.currentUser || firebaseUser;
    const nextUser = normalizeUser(latestUser, selectedRole, storedProfile);
    setUser(nextUser);
    return nextUser;
  };

  const updateProfile = (updates) => {
    if (!user || !user.uid) return;

    const sanitized = {
      name: (updates.name || '').trim(),
      gender: updates.gender || '',
      phone: (updates.phone || '').trim(),
      bio: (updates.bio || '').trim(),
    };

    const profileToStore = {
      name: sanitized.name || user.name || '',
      gender: sanitized.gender,
      phone: sanitized.phone,
      bio: sanitized.bio,
    };

    localStorage.setItem(getProfileStorageKey(user.uid), JSON.stringify(profileToStore));
    setUser((prev) => ({
      ...prev,
      ...profileToStore,
    }));
  };

  const logout = async () => {
    if (auth.currentUser) {
      localStorage.removeItem(getRoleStorageKey(auth.currentUser.uid));
    }
    await signOut(auth);
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, authLoading, loginWithGoogle, logout, updateProfile }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
