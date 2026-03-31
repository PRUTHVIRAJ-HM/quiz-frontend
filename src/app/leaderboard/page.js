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
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    selectContainer: {
      marginBottom: '1.5rem',
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
    },
    label: {
      fontSize: '0.95rem',
      fontWeight: '600',
      color: 'var(--text-primary)',
    },
    select: {
      padding: '0.65rem 0.75rem',
      border: '1px solid var(--border-color)',
      borderRadius: '6px',
      fontSize: '0.9rem',
      fontFamily: 'Bricolage Grotesque, sans-serif',
      minWidth: '250px',
      cursor: 'pointer',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
    },
    tableHeader: {
      background: '#f8fafc',
      borderBottom: '2px solid var(--border-color)',
    },
    th: {
      padding: '1rem',
      textAlign: 'left',
      fontWeight: '600',
      fontSize: '0.9rem',
      color: 'var(--text-primary)',
    },
    tr: {
      borderBottom: '1px solid var(--border-color)',
      transition: 'background 0.2s',
    },
    td: {
      padding: '1rem',
      fontSize: '0.95rem',
      color: 'var(--text-primary)',
    },
    rank: (position) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontWeight: '600',
      fontSize: '1rem',
    }),
    rankBadge: (position) => {
      const colors = {
        0: { bg: '#fbbf24', color: '#b45309', icon: 'crown' },
        1: { bg: '#c7d2fe', color: '#3730a3', icon: 'medal' },
        2: { bg: '#fed7aa', color: '#92400e', icon: 'medal' },
      };
      return colors[position] || { bg: '#e5e7eb', color: '#4b5563', icon: 'star' };
    },
    score: {
      fontWeight: '600',
      fontSize: '1rem',
      color: 'var(--accent-blue)',
    },
    emptyState: {
      textAlign: 'center',
      padding: '2rem',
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

  if (!user) return null;
  if (loadingQuizzes) return <div style={styles.loadingState}>Loading leaderboard...</div>;
  if (error) return <div style={styles.errorState}>{error}</div>;
  if (quizzes.length === 0) {
    return <div style={styles.emptyState}>No quizzes found for this account yet.</div>;
  }

  const currentQuiz = quizzes.find(q => q._id === quizId);

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.title}>
          <Trophy size={32} color="var(--accent-blue)" />
          Leaderboard
        </h1>
      </div>

      <div style={styles.selectContainer}>
        <label htmlFor="quiz-select" style={styles.label}>
          Select Quiz:
        </label>
        <select
          id="quiz-select"
          value={quizId}
          onChange={(e) => setQuizId(e.target.value)}
          style={styles.select}
        >
          {quizzes.map((quiz) => (
            <option key={quiz._id} value={quiz._id}>
              {quiz.title}
            </option>
          ))}
        </select>
      </div>

      {loadingLeaders ? (
        <div style={styles.loadingState}>
          <p>Loading scores...</p>
        </div>
      ) : leaders.length === 0 ? (
        <div style={styles.emptyState}>
          <Trophy size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <p>No scores yet for this quiz.</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={styles.table}>
            <thead style={styles.tableHeader}>
              <tr>
                <th style={styles.th}>Rank</th>
                <th style={styles.th}>Student</th>
                <th style={styles.th}>Score</th>
                <th style={styles.th}>Time Taken</th>
              </tr>
            </thead>
            <tbody>
              {leaders.map((leader, i) => {
                const badgeInfo = styles.rankBadge(i);
                return (
                  <tr
                    key={leader._id || i}
                    style={{...styles.tr}}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'white')}
                  >
                    <td style={styles.td}>
                      <div style={styles.rank(i)}>
                        <span style={{ display: 'flex', alignItems: 'center' }}>
                          {badgeInfo.icon === 'crown' && <Crown size={20} />}
                          {badgeInfo.icon === 'medal' && <Medal size={20} />}
                          {badgeInfo.icon === 'star' && <Star size={20} />}
                        </span>
                        #{i + 1}
                      </div>
                    </td>
                    <td style={styles.td}>
                      <span style={{ fontWeight: '600' }}>
                        {formatStudentName(leader)}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <span style={styles.score}>
                        {leader.score || 0} pts
                      </span>
                    </td>
                    <td style={styles.td}>
                      {leader.timeTaken ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Zap size={16} />
                          {Math.round(leader.timeTaken / 1000)}s
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
