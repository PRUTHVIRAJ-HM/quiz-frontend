'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { apiFetch, getAuthHeaders } from '@/utils/api';
import { Play, Clock, BookOpen, FileText, CheckCircle2 } from 'lucide-react';

export default function QuizzesPage() {
  const { user } = useUser();
  const router = useRouter();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      router.push('/');
    }
  }, [user, router]);

  useEffect(() => {
    if (!user || user.userRole !== 'student') return;

    const fetchQuizzes = async () => {
      try {
        const data = await apiFetch('/api/student/quiz/available', {
          headers: getAuthHeaders(user.userRole, user.userId),
        });
        setQuizzes(data.quizzes || []);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, [user]);

  if (!user) return null;

  const containerStyle = {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0 2rem',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
  };

  const headerStyle = {
    paddingTop: '2rem',
    marginBottom: '3rem',
    paddingBottom: '2rem',
    borderBottom: '1px solid #E8E8E0',
  };

  const titleStyle = {
    fontSize: '2.5rem',
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: '0.5rem',
  };

  const subtitleStyle = {
    fontSize: '1.1rem',
    color: '#999999',
  };

  const containerGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '2rem',
    marginBottom: '2rem',
  };

  const cardStyle = {
    background: 'white',
    border: '1px solid #E8E8E0',
    borderRadius: '16px',
    padding: '1.75rem',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  };

  const attendedBadgeStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.35rem',
    background: '#D4EDDA',
    color: '#155724',
    border: '1px solid #C3E6CB',
    borderRadius: '99px',
    padding: '0.35rem 0.75rem',
    fontSize: '0.8rem',
    fontWeight: '600',
    marginBottom: '1rem',
  };

  const cardIconStyle = {
    width: '56px',
    height: '56px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '1rem',
    fontSize: '1.5rem',
  };

  const cardTitleStyle = {
    fontSize: '1.2rem',
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: '0.5rem',
  };

  const cardDescriptionStyle = {
    fontSize: '0.95rem',
    color: '#999999',
    marginBottom: '1rem',
    lineHeight: '1.5',
  };

  const metaStyle = {
    display: 'flex',
    gap: '1.5rem',
    marginBottom: '1.5rem',
    fontSize: '0.9rem',
    color: '#999999',
  };

  const metaItemStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  };

  const buttonStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.7rem',
    width: '100%',
    padding: '0.9rem 1.2rem',
    background: '#FDD835',
    color: '#1A1A1A',
    border: 'none',
    borderRadius: '99px',
    cursor: 'pointer',
    fontWeight: '700',
    fontSize: '0.95rem',
    transition: 'all 0.2s',
  };

  const attendedButtonStyle = {
    background: '#E8E8E0',
    color: '#666666',
    cursor: 'not-allowed',
  };

  const emptyStateStyle = {
    textAlign: 'center',
    padding: '4rem 2rem',
    color: '#999999',
  };

  const loadingStateStyle = {
    textAlign: 'center',
    padding: '2rem',
    color: '#999999',
  };

  const errorStateStyle = {
    background: '#FEE2E2',
    border: '1px solid #FECACA',
    color: '#DC2626',
    padding: '1rem 1.5rem',
    borderRadius: '8px',
    marginBottom: '2rem',
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}> Available Quizzes</h1>
        <p style={subtitleStyle}>
          {quizzes.length} {quizzes.length === 1 ? 'quiz' : 'quizzes'} awaiting your challenge
        </p>
      </div>

      {error && (
        <div style={errorStateStyle}>
          ⚠️ {error}
        </div>
      )}

      {loading ? (
        <div style={loadingStateStyle}>
          <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>Loading quizzes...</p>
        </div>
      ) : quizzes.length === 0 ? (
        <div style={emptyStateStyle}>
          <BookOpen size={56} style={{ marginBottom: '1rem', color: '#DDD', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem', color: '#1A1A1A', fontWeight: '600' }}>
            No Quizzes Available
          </h3>
          <p style={{ fontSize: '1rem' }}>Check back later for new quizzes from your teachers.</p>
        </div>
      ) : (
        <div style={containerGridStyle}>
          {quizzes.map((quiz, idx) => (
            <div
              key={quiz._id}
              style={{
                ...cardStyle,
                borderLeft: `4px solid ${['#FDD835', '#10b981', '#EC407A', '#2196F3', '#FF9800'][idx % 5]}`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.12)';
                e.currentTarget.style.transform = 'translateY(-4px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.08)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div
                style={{
                  ...cardIconStyle,
                  background: ['#FFFBF0', '#ECFDF3', '#FCE7F3', '#EFF6FF', '#FFF7ED'][idx % 5],
                }}
              >
                <FileText
                  size={28}
                  color={['#FDD835', '#10b981', '#EC407A', '#2196F3', '#FF9800'][idx % 5]}
                />
              </div>

              {quiz.attended && (
                <div style={attendedBadgeStyle}>
                  <CheckCircle2 size={14} />
                  Completed
                </div>
              )}

              <h3 style={cardTitleStyle}>{quiz.title}</h3>

              {quiz.description && (
                <p style={cardDescriptionStyle}>{quiz.description}</p>
              )}

              <div style={metaStyle}>
                <div style={metaItemStyle}>
                  <BookOpen size={18} />
                  <span>{quiz.totalQuestions} questions</span>
                </div>
                <div style={metaItemStyle}>
                  <Clock size={18} />
                  <span>{Math.round(quiz.timeLimit / 60)} min</span>
                </div>
              </div>

              {quiz.attended ? (
                <button style={{ ...buttonStyle, ...attendedButtonStyle }} disabled>
                  <CheckCircle2 size={18} />
                  Already Completed
                </button>
              ) : (
                <Link href={`/quiz/${quiz._id}`} style={{ textDecoration: 'none' }}>
                  <button
                    style={buttonStyle}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#F5C518';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 4px 16px rgba(253, 216, 53, 0.3)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#FDD835';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <Play size={18} />
                    Start Quiz
                  </button>
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

