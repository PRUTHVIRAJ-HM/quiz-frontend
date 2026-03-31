'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { User, BookOpen, BookMarked, Lightbulb } from 'lucide-react';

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

  const containerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
    padding: '1rem',
  };

  const cardStyle = {
    background: 'white',
    borderRadius: '12px',
    padding: '3rem',
    maxWidth: '500px',
    width: '100%',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.08)',
  };

  const headerStyle = {
    textAlign: 'center',
    marginBottom: '2.5rem',
  };

  const logoStyle = {
    fontSize: '2.5rem',
    marginBottom: '1rem',
  };

  const titleStyle = {
    fontSize: '1.75rem',
    fontWeight: '700',
    color: 'var(--text-primary)',
    marginBottom: '0.5rem',
  };

  const subtitleStyle = {
    fontSize: '0.95rem',
    color: 'var(--text-muted)',
  };

  const roleContainerStyle = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
    marginBottom: '2rem',
  };

  const roleButtonStyle = (isSelected) => ({
    padding: '1.5rem',
    border: isSelected ? '2px solid var(--accent-blue)' : '2px solid var(--border-color)',
    borderRadius: '8px',
    background: isSelected ? '#eff6ff' : 'white',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.75rem',
    transition: 'all 0.2s',
    fontSize: '0.9rem',
    fontWeight: '500',
    color: isSelected ? 'var(--accent-blue)' : 'var(--text-primary)',
  });

  const roleIconStyle = {
    fontSize: '1.75rem',
  };

  const submitButtonStyle = {
    width: '100%',
    padding: '0.72rem 1.1rem',
    background: 'white',
    color: '#202124',
    border: '1px solid #8e918f',
    borderRadius: '9999px',
    cursor: 'pointer',
    fontSize: '1.04rem',
    fontWeight: '600',
    transition: 'all 0.2s',
    fontFamily: 'Bricolage Grotesque, sans-serif',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.8rem',
    boxShadow: '0 0 0 0 rgba(0, 0, 0, 0)',
  };

  const errorStyle = {
    background: '#fee2e2',
    color: '#dc2626',
    padding: '0.75rem',
    borderRadius: '6px',
    marginBottom: '1.5rem',
    fontSize: '0.9rem',
  };

  const infoStyle = {
    marginTop: '1.5rem',
    padding: '1rem',
    background: '#f0f9ff',
    borderRadius: '6px',
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    textAlign: 'center',
    lineHeight: '1.5',
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={headerStyle}>
          <div style={{...logoStyle, display: 'flex', justifyContent: 'center'}}>
            <BookMarked size={48} color="var(--accent-blue)" />
          </div>
          <h1 style={titleStyle}>Welcome to Nuexus</h1>
          <p style={subtitleStyle}>Sign in to continue to your dashboard</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '2rem' }}>
            <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: '600', marginBottom: '1rem', color: 'var(--text-primary)' }}>
              Select Your Role
            </label>
            <div style={roleContainerStyle}>
              <button
                type="button"
                onClick={() => setRole('student')}
                style={roleButtonStyle(role === 'student')}
                onMouseEnter={(e) => {
                  if (role !== 'student') {
                    e.target.closest('button').style.borderColor = 'var(--accent-blue)';
                    e.target.closest('button').style.background = 'white';
                  }
                }}
                onMouseLeave={(e) => {
                  if (role !== 'student') {
                    e.target.closest('button').style.borderColor = 'var(--border-color)';
                  }
                }}
              >
                <User size={24} />
                <span>Student</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('teacher')}
                style={roleButtonStyle(role === 'teacher')}
                onMouseEnter={(e) => {
                  if (role !== 'teacher') {
                    e.target.closest('button').style.borderColor = 'var(--accent-blue)';
                    e.target.closest('button').style.background = 'white';
                  }
                }}
                onMouseLeave={(e) => {
                  if (role !== 'teacher') {
                    e.target.closest('button').style.borderColor = 'var(--border-color)';
                  }
                }}
              >
                <BookOpen size={24} />
                <span>Teacher</span>
              </button>
            </div>
          </div>

          {error && <div style={errorStyle}>{error}</div>}

          <button
            type="submit"
            disabled={loading || !role}
            style={{
              ...submitButtonStyle,
              opacity: loading || !role ? 0.5 : 1,
              cursor: loading || !role ? 'not-allowed' : 'pointer',
            }}
            onMouseEnter={(e) => {
              if (!loading && role) {
                e.target.style.background = '#f8f9fa';
                e.target.style.borderColor = '#5f6368';
              }
            }}
            onMouseLeave={(e) => {
              if (!loading && role) {
                e.target.style.background = 'white';
                e.target.style.borderColor = '#8e918f';
              }
            }}
          >
            {loading ? (
              <>
                <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid #3c4043', borderTop: '2px solid transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
                Signing in...
              </>
            ) : (
              <>
                <svg width="22" height="22" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
                  <path fill="#EA4335" d="M24 9.5c3.35 0 6.35 1.15 8.72 3.4l6.5-6.5C35.28 2.83 30.06.5 24 .5 14.94.5 7.12 5.72 3.32 13.32l7.58 5.88C12.63 13.27 17.88 9.5 24 9.5z"/>
                  <path fill="#4285F4" d="M46.5 24.5c0-1.6-.14-3.14-.4-4.64H24v9h12.68c-.54 2.9-2.18 5.35-4.64 7l7.15 5.56c4.17-3.84 6.61-9.5 6.61-16.92z"/>
                  <path fill="#FBBC05" d="M10.9 28.8A14.67 14.67 0 0 1 10.1 24c0-1.67.29-3.28.8-4.8l-7.58-5.88A23.47 23.47 0 0 0 .5 24c0 3.77.9 7.35 2.82 10.68l7.58-5.88z"/>
                  <path fill="#34A853" d="M24 47.5c6.06 0 11.15-2 14.86-5.43l-7.15-5.56c-1.98 1.33-4.5 2.11-7.71 2.11-6.12 0-11.37-3.77-13.1-9.7l-7.58 5.88C7.12 42.28 14.94 47.5 24 47.5z"/>
                </svg>
                Sign in with Google
              </>
            )}
          </button>

          <div style={infoStyle}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <Lightbulb size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
              <p>
                <strong>{role === 'student' ? 'Student Access' : role === 'teacher' ? 'Teacher Access' : 'Note'}:</strong> Your selected role is saved for this Google account. Student and Teacher access remain separated by your selected role.
              </p>
            </div>
          </div>
        </form>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

