'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { apiFetch, getAuthHeaders } from '@/utils/api';
import { Trophy, Medal, Zap, Crown, Star } from 'lucide-react';

export default function LeaderboardPage() {
  const { user } = useUser();
  const router = useRouter();
  const [quizzes, setQuizzes] = useState([]);
  const [quizId, setQuizId] = useState('');
  const [leaders, setLeaders] = useState([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(true);
  const [loadingLeaders, setLoadingLeaders] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      router.push('/');
    }
  }, [user, router]);

  useEffect(() => {
    if (!user) return;

    async function loadQuizzes() {
      try {
        setLoadingQuizzes(true);
        setError('');
        const endpoint = user.userRole === 'teacher' ? '/api/quiz/teacher' : '/api/student/quiz/available';
        const data = await apiFetch(endpoint, {
          headers: getAuthHeaders(user.userRole, user.userId),
        });

        const list = data.quizzes || [];
        setQuizzes(list);

        if (list.length > 0) {
          setQuizId(list[0]._id);
        } else {
          setQuizId('');
          setLeaders([]);
        }
      } catch (e) {
        setError(e.message || 'Failed to load quizzes');
      } finally {
        setLoadingQuizzes(false);
      }
    }

    loadQuizzes();
  }, [user]);

  useEffect(() => {
    if (!user || !quizId) return;

    async function loadLeaderboard() {
      try {
        setLoadingLeaders(true);
        setError('');
        const data = await apiFetch(`/api/quiz/${quizId}/leaderboard`, {
          headers: getAuthHeaders(user.userRole, user.userId),
        });
        setLeaders(data.leaderboard || []);
      } catch (e) {
        setError(e.message || 'Failed to load leaderboard');
      } finally {
        setLoadingLeaders(false);
      }
    }

    loadLeaderboard();
  }, [user, quizId]);

  function formatStudentName(leader) {
    const rawName = (leader?.studentName || '').trim();
    if (rawName) return rawName;

    const rawId = (leader?.studentId || '').trim();
    if (!rawId) return 'Unknown';

    if (rawId.includes('@')) {
      const local = rawId.split('@')[0] || 'Student';
      return local.replace(/[._-]+/g, ' ');
    }

    return rawId;
  }

  if (!user) return null;
  if (loadingQuizzes) {
    return (
      <div style={{
        width: '100%',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
      }}>
        <p style={{ fontSize: '1.1rem', fontWeight: '500', color: '#999999' }}>Loading leaderboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '2rem',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
      }}>
        <div style={{
          background: '#FEE2E2',
          border: '1px solid #FECACA',
          color: '#DC2626',
          padding: '1rem 1.5rem',
          borderRadius: '8px',
        }}>
          ⚠️ {error}
        </div>
      </div>
    );
  }

  if (quizzes.length === 0) {
    return (
      <div style={{
        width: '100%',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
      }}>
        <div style={{ textAlign: 'center', color: '#999999' }}>
          <Trophy size={56} style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>No quizzes found for your account yet.</p>
        </div>
      </div>
    );
  }

  const currentQuiz = quizzes.find(q => q._id === quizId);

  return (
    <div style={{
      width: '100%',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
      padding: '2rem 0',
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 2rem',
      }}>
        {/* Header */}
        <div style={{
          marginBottom: '3rem',
          paddingBottom: '2rem',
          borderBottom: '1px solid #E8E8E0',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            marginBottom: '0.5rem',
          }}>
            <Trophy size={40} color='#FDD835' />
            <h1 style={{
              fontSize: '2.5rem',
              fontWeight: '800',
              color: '#1A1A1A',
              margin: 0,
            }}>
              Leaderboard
            </h1>
          </div>
          <p style={{
            fontSize: '1.1rem',
            color: '#999999',
            margin: 0,
          }}>
            See how you rank against your classmates
          </p>
        </div>

        {/* Quiz Select */}
        <div style={{
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem',
          flexWrap: 'wrap',
        }}>
          <label htmlFor="quiz-select" style={{
            fontSize: '1rem',
            fontWeight: '600',
            color: '#1A1A1A',
          }}>
            📝 Select Quiz:
          </label>
          <select
            id="quiz-select"
            value={quizId}
            onChange={(e) => setQuizId(e.target.value)}
            style={{
              padding: '0.75rem 1rem',
              border: '2px solid #E8E8E0',
              borderRadius: '8px',
              fontSize: '0.95rem',
              fontFamily: 'Bricolage Grotesque, sans-serif',
              minWidth: '280px',
              cursor: 'pointer',
              background: 'white',
              fontWeight: '500',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#FDD835';
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(253, 216, 53, 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#E8E8E0';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            {quizzes.map((quiz) => (
              <option key={quiz._id} value={quiz._id}>
                {quiz.title}
              </option>
            ))}
          </select>
        </div>

        {/* Leaderboard Content */}
        {loadingLeaders ? (
          <div style={{
            textAlign: 'center',
            padding: '3rem 2rem',
            background: 'white',
            borderRadius: '16px',
            border: '1px solid #E8E8E0',
          }}>
            <p style={{ fontSize: '1.1rem', fontWeight: '500', color: '#999999' }}>Loading scores...</p>
          </div>
        ) : leaders.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            background: 'white',
            borderRadius: '16px',
            border: '1px solid #E8E8E0',
          }}>
            <Trophy size={56} style={{ marginBottom: '1rem', opacity: 0.3, color: '#999999' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1A1A1A', marginBottom: '0.5rem' }}>
              No Scores Yet
            </h3>
            <p style={{ fontSize: '1rem', color: '#999999' }}>Be the first to complete this quiz!</p>
          </div>
        ) : (
          <div style={{
            background: 'white',
            borderRadius: '16px',
            border: '1px solid #E8E8E0',
            overflow: 'hidden',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
          }}>
            {/* Top 3 Podium */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '1.5rem',
              padding: '2rem',
              background: 'linear-gradient(135deg, #FDD835 0%, #10b981 50%, #EC407A 100%)',
              borderBottom: '1px solid #E8E8E0',
              opacity: 0,
              pointerEvents: 'none',
              maxHeight: 0,
            }}>
              {/* This will be replaced with actual logic if needed */}
            </div>

            {/* Leaderboard Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
              }}>
                <thead>
                  <tr style={{
                    background: '#F5F5EF',
                    borderBottom: '2px solid #E8E8E0',
                  }}>
                    <th style={{
                      padding: '1.5rem',
                      textAlign: 'left',
                      fontWeight: '700',
                      fontSize: '0.9rem',
                      color: '#1A1A1A',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}>
                      Rank
                    </th>
                    <th style={{
                      padding: '1.5rem',
                      textAlign: 'left',
                      fontWeight: '700',
                      fontSize: '0.9rem',
                      color: '#1A1A1A',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}>
                      Student
                    </th>
                    <th style={{
                      padding: '1.5rem',
                      textAlign: 'center',
                      fontWeight: '700',
                      fontSize: '0.9rem',
                      color: '#1A1A1A',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}>
                      Score
                    </th>
                    <th style={{
                      padding: '1.5rem',
                      textAlign: 'center',
                      fontWeight: '700',
                      fontSize: '0.9rem',
                      color: '#1A1A1A',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}>
                      Time
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {leaders.map((leader, i) => {
                    const getRankColor = (position) => {
                      if (position === 0) return { bg: '#FFFBF0', accent: '#FDD835' };
                      if (position === 1) return { bg: '#ECFDF3', accent: '#10b981' };
                      if (position === 2) return { bg: '#FCE7F3', accent: '#EC407A' };
                      return { bg: 'white', accent: '#2196F3' };
                    };

                    const colors = getRankColor(i);

                    const getRankIcon = (position) => {
                      if (position === 0) return '👑';
                      if (position === 1) return '🥈';
                      if (position === 2) return '🥉';
                      return `#${position + 1}`;
                    };

                    return (
                      <tr
                        key={leader._id || i}
                        style={{
                          background: colors.bg,
                          borderBottom: '1px solid #E8E8E0',
                          transition: 'all 0.2s',
                          fontSize: '1rem',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = colors.accent + '15';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = colors.bg;
                        }}
                      >
                        <td style={{
                          padding: '1.5rem',
                          fontWeight: '700',
                          fontSize: '1.15rem',
                          color: colors.accent,
                        }}>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                          }}>
                            <span>{getRankIcon(i)}</span>
                            <span>{i + 1}</span>
                          </div>
                        </td>
                        <td style={{
                          padding: '1.5rem',
                          fontWeight: '600',
                          color: '#1A1A1A',
                        }}>
                          {formatStudentName(leader)}
                        </td>
                        <td style={{
                          padding: '1.5rem',
                          fontWeight: '700',
                          fontSize: '1.1rem',
                          color: colors.accent,
                          textAlign: 'center',
                        }}>
                          {leader.score || 0} pts
                        </td>
                        <td style={{
                          padding: '1.5rem',
                          textAlign: 'center',
                          color: '#999999',
                          fontWeight: '500',
                        }}>
                          {leader.timeTaken ? (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                              background: '#F5F5EF',
                              padding: '0.35rem 0.75rem',
                              borderRadius: '99px',
                              fontSize: '0.9rem',
                            }}>
                              ⏱️ {Math.round(leader.timeTaken / 1000)}s
                            </span>
                          ) : (
                            <span>-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

