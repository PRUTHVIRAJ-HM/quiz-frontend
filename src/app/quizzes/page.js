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

  const styles = {
    header: {
      marginBottom: '2rem',
      paddingBottom: '1rem',
      borderBottom: '1px solid var(--border-color)',
    },
    title: {
      fontSize: '1.75rem',
      fontWeight: '700',
      color: 'var(--text-primary)',
      marginBottom: '0.5rem',
    },
    subtitle: {
      fontSize: '0.95rem',
      color: 'var(--text-muted)',
    },
    container: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
      gap: '1.5rem',
    },
    card: {
      background: 'white',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: '1.5rem',
      transition: 'all 0.3s',
      cursor: 'pointer',
    },
    attendedBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.35rem',
      background: '#ecfdf3',
      color: '#047857',
      border: '1px solid #a7f3d0',
      borderRadius: '9999px',
      padding: '0.2rem 0.55rem',
      fontSize: '0.75rem',
      fontWeight: '600',
      marginBottom: '0.75rem',
    },
    cardTitle: {
      fontSize: '1.1rem',
      fontWeight: '600',
      color: 'var(--text-primary)',
      marginBottom: '0.5rem',
    },
    cardDescription: {
      fontSize: '0.9rem',
      color: 'var(--text-muted)',
      marginBottom: '1rem',
      lineHeight: '1.4',
    },
    meta: {
      display: 'flex',
      gap: '1rem',
      marginBottom: '1rem',
      fontSize: '0.85rem',
      color: 'var(--text-muted)',
    },
    metaItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
    },
    button: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '0.75rem',
      width: '100%',
      padding: '0.75rem',
      background: 'var(--btn-primary)',
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      fontWeight: '600',
      fontSize: '0.9rem',
      transition: 'all 0.2s',
    },
    attendedButton: {
      background: '#e2e8f0',
      color: '#475569',
      cursor: 'not-allowed',
    },
    emptyState: {
      textAlign: 'center',
      padding: '3rem 1rem',
      color: 'var(--text-muted)',
    },
    loadingState: {
      textAlign: 'center',
      padding: '2rem',
      color: 'var(--text-muted)',
    },
    errorState: {
      background: '#fee2e2',
      color: '#dc2626',
      padding: '1rem',
      borderRadius: '6px',
      marginBottom: '1.5rem',
    },
  };

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.title}>Available Quizzes</h1>
        <p style={styles.subtitle}>
          {quizzes.length} {quizzes.length === 1 ? 'quiz' : 'quizzes'} available for you
        </p>
      </div>

      {error && <div style={styles.errorState}>{error}</div>}

      {loading ? (
        <div style={styles.loadingState}>
          <p>Loading quizzes...</p>
        </div>
      ) : quizzes.length === 0 ? (
        <div style={styles.emptyState}>
          <BookOpen size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>No Quizzes Available</h3>
          <p>Check back later for new quizzes.</p>
        </div>
      ) : (
        <div style={styles.container}>
          {quizzes.map((quiz) => (
            <div
              key={quiz._id}
              style={styles.card}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                e.currentTarget.style.transform = 'translateY(-4px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  background: '#dbeafe',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem',
                }}
              >
                <FileText size={22} color="var(--accent-blue)" />
              </div>
              {quiz.attended && (
                <div style={styles.attendedBadge}>
                  <CheckCircle2 size={13} />
                  Attended
                </div>
              )}
              <h3 style={styles.cardTitle}>{quiz.title}</h3>
              {quiz.description && (
                <p style={styles.cardDescription}>{quiz.description}</p>
              )}
              <div style={styles.meta}>
                <div style={styles.metaItem}>
                  <BookOpen size={16} />
                  {quiz.totalQuestions} questions
                </div>
                <div style={styles.metaItem}>
                  <Clock size={16} />
                  {Math.round(quiz.timeLimit / 60)} min
                </div>
              </div>
              {quiz.attended ? (
                <button style={{ ...styles.button, ...styles.attendedButton }} disabled>
                  <CheckCircle2 size={18} />
                  Already Attended
                </button>
              ) : (
                <Link href={`/quiz/${quiz._id}`} style={{ textDecoration: 'none' }}>
                  <button
                    style={styles.button}
                    onMouseEnter={(e) => (e.target.style.background = '#0e172a')}
                    onMouseLeave={(e) => (e.target.style.background = 'var(--btn-primary)')}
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
