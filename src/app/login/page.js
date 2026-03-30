'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';

export default function LoginPage() {
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { loginWithGoogle } = useUser();
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!role) {
      setError('Please select a role before signing in.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await loginWithGoogle(role);
      router.push('/');
    } catch (e) {
      setError(e.message || 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '2rem auto', textAlign: 'center' }}>
      <h1>Login to AI Quiz App</h1>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <h3>Select Role</h3>
          <label style={{ marginRight: '2rem' }}>
            <input
              type="radio"
              value="student"
              checked={role === 'student'}
              onChange={(e) => setRole(e.target.value)}
            />
            Student
          </label>
          <label>
            <input
              type="radio"
              value="teacher"
              checked={role === 'teacher'}
              onChange={(e) => setRole(e.target.value)}
            />
            Teacher
          </label>
        </div>

        {error && <div style={{ color: 'red' }}>{error}</div>}

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '0.75rem',
            background: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '1rem',
          }}
        >
          {loading ? 'Signing in...' : 'Continue with Google'}
        </button>
      </form>

      <div style={{ marginTop: '2rem', fontSize: '0.9rem', color: '#666' }}>
        <p>Your selected role is saved for this Google account.</p>
        <p>Student and Teacher access remain separated by the selected role.</p>
      </div>
    </div>
  );
}
