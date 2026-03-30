'use client';

import Link from 'next/link';
import { useUser } from '@/context/UserContext';

export default function HomePage() {
  const { user } = useUser();

  if (!user) {
    return (
      <div style={{ textAlign: 'center' }}>
        <h1>Welcome to AI Quiz App</h1>
        <p>Sign in to get started</p>
        <Link href="/login">
          <button style={{ padding: '0.75rem 2rem', fontSize: '1rem', cursor: 'pointer' }}>
            Login
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1>Welcome, {user.userId}!</h1>

      {user.userRole === 'student' && (
        <div>
          <h2>Student Dashboard</h2>
          <Link href="/quizzes">
            <button
              style={{
                padding: '0.75rem 2rem',
                fontSize: '1rem',
                cursor: 'pointer',
                marginRight: '1rem',
              }}
            >
              Take a Quiz
            </button>
          </Link>
          <Link href="/leaderboard">
            <button style={{ padding: '0.75rem 2rem', fontSize: '1rem', cursor: 'pointer' }}>
              View Leaderboard
            </button>
          </Link>
        </div>
      )}

      {user.userRole === 'teacher' && (
        <div>
          <h2>Teacher Dashboard</h2>
          <Link href="/teacher">
            <button style={{ padding: '0.75rem 2rem', fontSize: '1rem', cursor: 'pointer' }}>
              Manage Quizzes
            </button>
          </Link>
        </div>
      )}
    </div>
  );
}
