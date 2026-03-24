// hooks/useAuth.js
import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useAuthStore } from '../store';
import { User } from '../lib/api';

export function useAuth() {
  const { user, loading, setUser, clearUser } = useAuthStore();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Sync profile to backend (creates if first login)
        try {
          await User.getMe();
        } catch {}
        setUser({
          uid:       firebaseUser.uid,
          name:      firebaseUser.displayName || firebaseUser.phoneNumber || 'User',
          email:     firebaseUser.email,
          phone:     firebaseUser.phoneNumber,
          photoURL:  firebaseUser.photoURL,
          initials:  getInitials(firebaseUser.displayName || firebaseUser.phoneNumber || 'U'),
        });
      } else {
        clearUser();
      }
    });
    return () => unsub();
  }, []);

  return { user, loading, isLoggedIn: !!user };
}

function getInitials(name) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}
