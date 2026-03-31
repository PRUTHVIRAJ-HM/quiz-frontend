'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { User, BookOpen, Sparkles, ArrowRight, Lightbulb } from 'lucide-react';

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
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1rem',
      fontFamily: 'Bricolage Grotesque, sans-serif',
    }}>
      <div style={{
        maxWidth: '900px',
        width: '100%',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '3rem',
        alignItems: 'center',
      }}>
        {/* Left Section - Branding */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}>
          <div style={{
            marginBottom: '2rem',
          }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: '#1A1A1A',
              color: '#FAFAF8',
              padding: '0.5rem 1.2rem',
              borderRadius: '99px',
              marginBottom: '1.5rem',
              width: 'fit-content',
            }}>
              <Sparkles size={18} color='#FDD835' />
              <span style={{ fontSize: '1rem', fontWeight: '800', letterSpacing: '-0.3px' }}>AI Quiz</span>
            </div>
          </div>
          
          <h1 style={{
            fontSize: '2.5rem',
            fontWeight: '800',
            color: '#1A1A1A',
            marginBottom: '1rem',
            lineHeight: '1.2',
          }}>
            Test Your Knowledge with AI
          </h1>
          
          <p style={{
            fontSize: '1.1rem',
            color: '#666666',
            marginBottom: '2rem',
            lineHeight: '1.6',
          }}>
            Join thousands of students and teachers using AI Quiz to learn smarter, teach better, and track progress in real-time.
          </p>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem',
            }}>
              <div style={{
                background: '#FDD835',
                borderRadius: '50%',
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: '2px',
              }}>
                <span style={{ fontSize: '14px', fontWeight: '800', color: '#1A1A1A' }}>✓</span>
              </div>
              <span style={{ color: '#1A1A1A', fontSize: '0.95rem', fontWeight: '500' }}>AI-powered question generation</span>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem',
            }}>
              <div style={{
                background: '#10b981',
                borderRadius: '50%',
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: '2px',
              }}>
                <span style={{ fontSize: '14px', fontWeight: '800', color: 'white' }}>✓</span>
              </div>
              <span style={{ color: '#1A1A1A', fontSize: '0.95rem', fontWeight: '500' }}>Real-time analytics dashboard</span>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem',
            }}>
              <div style={{
                background: '#EC407A',
                borderRadius: '50%',
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: '2px',
              }}>
                <span style={{ fontSize: '14px', fontWeight: '800', color: 'white' }}>✓</span>
              </div>
              <span style={{ color: '#1A1A1A', fontSize: '0.95rem', fontWeight: '500' }}>Competitive leaderboards</span>
            </div>
          </div>
        </div>

        {/* Right Section - Login Form */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '2.5rem',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
        }}>
          <h2 style={{
            fontSize: '1.75rem',
            fontWeight: '700',
            color: '#1A1A1A',
            marginBottom: '0.5rem',
            textAlign: 'center',
          }}>
            Get Started
          </h2>
          
          <p style={{
            fontSize: '0.95rem',
            color: '#999999',
            marginBottom: '2rem',
            textAlign: 'center',
          }}>
            Select your role to continue
          </p>

          <form onSubmit={handleSubmit}>
            {/* Role Selection */}
            <div style={{ marginBottom: '2rem' }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '1rem',
              }}>
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  style={{
                    padding: '1.5rem 1rem',
                    border: role === 'student' ? '2px solid #FDD835' : '2px solid #E8E8E0',
                    borderRadius: '12px',
                    background: role === 'student' ? '#FFFBF0' : 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.75rem',
                    transition: 'all 0.2s',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    color: role === 'student' ? '#1A1A1A' : '#999999',
                  }}
                  onMouseEnter={(e) => {
                    if (role !== 'student') {
                      e.currentTarget.style.borderColor = '#FDD835';
                      e.currentTarget.style.background = '#FFFBF0';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (role !== 'student') {
                      e.currentTarget.style.borderColor = '#E8E8E0';
                      e.currentTarget.style.background = 'white';
                    }
                  }}
                >
                  <User size={28} color={role === 'student' ? '#FDD835' : '#999999'} />
                  <span>Student</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('teacher')}
                  style={{
                    padding: '1.5rem 1rem',
                    border: role === 'teacher' ? '2px solid #FDD835' : '2px solid #E8E8E0',
                    borderRadius: '12px',
                    background: role === 'teacher' ? '#FFFBF0' : 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.75rem',
                    transition: 'all 0.2s',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    color: role === 'teacher' ? '#1A1A1A' : '#999999',
                  }}
                  onMouseEnter={(e) => {
                    if (role !== 'teacher') {
                      e.currentTarget.style.borderColor = '#FDD835';
                      e.currentTarget.style.background = '#FFFBF0';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (role !== 'teacher') {
                      e.currentTarget.style.borderColor = '#E8E8E0';
                      e.currentTarget.style.background = 'white';
                    }
                  }}
                >
                  <BookOpen size={28} color={role === 'teacher' ? '#FDD835' : '#999999'} />
                  <span>Teacher</span>
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div style={{
                background: '#FEE2E2',
                border: '1px solid #FECACA',
                color: '#DC2626',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                marginBottom: '1.5rem',
                fontSize: '0.9rem',
                textAlign: 'center',
              }}>
                {error}
              </div>
            )}

            {/* Google Sign In Button */}
            <button
              type="submit"
              disabled={loading || !role}
              style={{
                width: '100%',
                padding: '0.85rem 1.5rem',
                background: role ? '#FDD835' : '#E8E8E0',
                color: '#1A1A1A',
                border: 'none',
                borderRadius: '99px',
                cursor: role && !loading ? 'pointer' : 'not-allowed',
                fontSize: '1rem',
                fontWeight: '700',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.8rem',
                opacity: loading ? 0.8 : 1,
              }}
              onMouseEnter={(e) => {
                if (!loading && role) {
                  e.currentTarget.style.background = '#F5C518';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 16px rgba(253, 216, 53, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (!loading && role) {
                  e.currentTarget.style.background = '#FDD835';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }
              }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: '18px',
                    height: '18px',
                    border: '2px solid #1A1A1A',
                    borderTop: '2px solid transparent',
                    borderRadius: '50%',
                    animation: 'spin 0.6s linear infinite',
                  }} />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
                    <path fill="#EA4335" d="M24 9.5c3.35 0 6.35 1.15 8.72 3.4l6.5-6.5C35.28 2.83 30.06.5 24 .5 14.94.5 7.12 5.72 3.32 13.32l7.58 5.88C12.63 13.27 17.88 9.5 24 9.5z"/>
                    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.14-3.14-.4-4.64H24v9h12.68c-.54 2.9-2.18 5.35-4.64 7l7.15 5.56c4.17-3.84 6.61-9.5 6.61-16.92z"/>
                    <path fill="#FBBC05" d="M10.9 28.8A14.67 14.67 0 0 1 10.1 24c0-1.67.29-3.28.8-4.8l-7.58-5.88A23.47 23.47 0 0 0 .5 24c0 3.77.9 7.35 2.82 10.68l7.58-5.88z"/>
                    <path fill="#34A853" d="M24 47.5c6.06 0 11.15-2 14.86-5.43l-7.15-5.56c-1.98 1.33-4.5 2.11-7.71 2.11-6.12 0-11.37-3.77-13.1-9.7l-7.58 5.88C7.12 42.28 14.94 47.5 24 47.5z"/>
                  </svg>
                  <span>Sign in with Google</span>
                </>
              )}
            </button>

            {/* Info Box */}
            <div style={{
              marginTop: '1.5rem',
              padding: '1rem',
              background: '#F0F9FF',
              borderRadius: '8px',
              display: 'flex',
              gap: '0.75rem',
              fontSize: '0.85rem',
              color: '#666666',
              lineHeight: '1.5',
            }}>
              <Lightbulb size={16} style={{ flexShrink: 0, marginTop: '2px', color: '#FDD835' }} />
              <p>
                <strong>Tip:</strong> Your role is linked to your Google account. You can switch to a different role by signing in again.
              </p>
            </div>
          </form>
        </div>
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


