'use client';

import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { BookOpen } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useUser();

  return (
    <nav style={{
      background: '#333',
      color: 'white',
      padding: '1rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    }}>
      <div>
        <Link href="/" style={{ color: 'white', textDecoration: 'none', fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BookOpen size={28} />
          Quiz App
        </Link>
      </div>
      <div style={{ display: 'flex', gap: '2rem' }}>
        {user ? (
          <>
            <Link href="/" style={{ color: 'white', textDecoration: 'none' }}>Home</Link>
            {user.userRole === 'student' && (
              <>
                <Link href="/quizzes" style={{ color: 'white', textDecoration: 'none' }}>Quizzes</Link>
                <Link href="/leaderboard" style={{ color: 'white', textDecoration: 'none' }}>Leaderboard</Link>
              </>
            )}
            {user.userRole === 'teacher' && (
              <Link href="/teacher" style={{ color: 'white', textDecoration: 'none' }}>Dashboard</Link>
            )}
            <span>{user.userId}</span>
            <button 
              onClick={logout}
              style={{ background: 'red', color: 'white', border: 'none', padding: '0.5rem 1rem', cursor: 'pointer' }}
            >
              Logout
            </button>
          </>
        ) : (
          <Link href="/login" style={{ color: 'white', textDecoration: 'none' }}>Login</Link>
        )}
      </div>
    </nav>
  );
}
