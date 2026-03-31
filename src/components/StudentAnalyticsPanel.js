'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { apiFetch, getAuthHeaders } from '@/utils/api';
import { BarChart3 } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend);

function formatSeconds(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}m ${secs}s`;
}

export default function StudentAnalyticsPanel({ user }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    if (!user || user.userRole !== 'student') return;

    async function loadAnalytics() {
      try {
        setLoading(true);
        setError('');
        const data = await apiFetch('/api/student/quiz/analytics/summary', {
          headers: getAuthHeaders(user.userRole, user.userId),
        });
        setAnalytics(data);
      } catch (e) {
        setError(e.message || 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, [user]);

  const stats = useMemo(() => {
    const summary = analytics?.summary || {};
    const attempts = analytics?.recentAttempts || [];
    const dist = analytics?.distribution || {
      '0-20': 0,
      '20-40': 0,
      '40-60': 0,
      '60-80': 0,
      '80-100': 0,
    };

    return {
      summary: {
        attemptedQuizzes: Number(summary.attemptedQuizzes || 0),
        avgScore: Number(summary.avgScore || 0),
        avgPercentage: Number(summary.avgPercentage || 0),
        bestScore: Number(summary.bestScore || 0),
        totalTimeTaken: Number(summary.totalTimeTaken || 0),
      },
      attempts,
      dist,
    };
  }, [analytics]);

  const lineData = {
    labels: stats.attempts.map((a, idx) => `Attempt ${idx + 1}`),
    datasets: [
      {
        label: 'Score',
        data: stats.attempts.map((a) => a.score),
        borderColor: '#0284c7',
        backgroundColor: 'rgba(2, 132, 199, 0.2)',
        tension: 0.3,
        fill: true,
      },
    ],
  };

  const barData = {
    labels: stats.attempts.map((a, idx) => `A${idx + 1}`),
    datasets: [
      {
        label: 'Percentage',
        data: stats.attempts.map((a) => a.percentage),
        backgroundColor: '#22c55e',
        borderRadius: 6,
      },
    ],
  };

  const doughnutData = {
    labels: ['0-20', '20-40', '40-60', '60-80', '80-100'],
    datasets: [
      {
        data: [
          stats.dist['0-20'],
          stats.dist['20-40'],
          stats.dist['40-60'],
          stats.dist['60-80'],
          stats.dist['80-100'],
        ],
        backgroundColor: ['#ef4444', '#f97316', '#f59e0b', '#0ea5e9', '#22c55e'],
        borderColor: '#fff',
        borderWidth: 2,
      },
    ],
  };

  const styles = {
    section: {
      marginBottom: '2.5rem',
      border: '1px solid var(--border-color)',
      borderRadius: '12px',
      padding: '1.25rem',
      background: 'white',
      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.6rem',
      marginBottom: '1rem',
    },
    title: {
      margin: 0,
      fontSize: '1.2rem',
      color: 'var(--text-primary)',
      fontWeight: '700',
    },
    kpiGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
      gap: '0.8rem',
      marginBottom: '1rem',
    },
    kpi: {
      border: '1px solid var(--border-color)',
      borderRadius: '10px',
      background: '#f8fafc',
      padding: '0.75rem 0.85rem',
    },
    kpiLabel: {
      fontSize: '0.8rem',
      color: 'var(--text-muted)',
      marginBottom: '0.35rem',
    },
    kpiVal: {
      fontWeight: '700',
      color: 'var(--text-primary)',
      fontSize: '1.1rem',
    },
    charts: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '1rem',
    },
    chartCard: {
      border: '1px solid var(--border-color)',
      borderRadius: '10px',
      padding: '0.85rem',
      minHeight: '300px',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.65rem',
    },
    chartTitle: {
      margin: 0,
      fontSize: '0.95rem',
      fontWeight: '600',
      color: 'var(--text-primary)',
    },
    chartWrap: {
      position: 'relative',
      flex: 1,
      minHeight: '230px',
    },
    info: {
      color: 'var(--text-muted)',
      fontSize: '0.9rem',
      padding: '0.75rem',
      background: '#f8fafc',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
    },
    error: {
      color: '#b91c1c',
      background: '#fee2e2',
      border: '1px solid #fecaca',
      padding: '0.75rem',
      borderRadius: '8px',
      fontSize: '0.9rem',
    },
  };

  return (
    <section style={styles.section}>
      <div style={styles.header}>
        <BarChart3 size={20} color="var(--accent-blue)" />
        <h2 style={styles.title}>Your Analytics</h2>
      </div>

      {error && <div style={styles.error}>{error}</div>}
      {loading && <div style={styles.info}>Loading your analytics...</div>}

      {!loading && !error && (
        <>
          <div style={styles.kpiGrid}>
            <div style={styles.kpi}>
              <div style={styles.kpiLabel}>Attempted Quizzes</div>
              <div style={styles.kpiVal}>{stats.summary.attemptedQuizzes}</div>
            </div>
            <div style={styles.kpi}>
              <div style={styles.kpiLabel}>Average Score</div>
              <div style={styles.kpiVal}>{stats.summary.avgScore.toFixed(2)}</div>
            </div>
            <div style={styles.kpi}>
              <div style={styles.kpiLabel}>Average Percentage</div>
              <div style={styles.kpiVal}>{stats.summary.avgPercentage.toFixed(1)}%</div>
            </div>
            <div style={styles.kpi}>
              <div style={styles.kpiLabel}>Best Score</div>
              <div style={styles.kpiVal}>{stats.summary.bestScore}</div>
            </div>
            <div style={styles.kpi}>
              <div style={styles.kpiLabel}>Total Time Spent</div>
              <div style={styles.kpiVal}>{formatSeconds(stats.summary.totalTimeTaken)}</div>
            </div>
          </div>

          {stats.summary.attemptedQuizzes === 0 ? (
            <div style={styles.info}>No attempts yet. Complete a quiz to see your performance charts.</div>
          ) : (
            <div style={styles.charts}>
              <div style={styles.chartCard}>
                <h3 style={styles.chartTitle}>Score Trend</h3>
                <div style={styles.chartWrap}>
                  <Line data={lineData} options={{ maintainAspectRatio: false }} />
                </div>
              </div>

              <div style={styles.chartCard}>
                <h3 style={styles.chartTitle}>Percentage by Attempt</h3>
                <div style={styles.chartWrap}>
                  <Bar
                    data={barData}
                    options={{
                      maintainAspectRatio: false,
                      scales: {
                        y: {
                          beginAtZero: true,
                          max: 100,
                          ticks: { callback: (v) => `${v}%` },
                        },
                      },
                    }}
                  />
                </div>
              </div>

              <div style={styles.chartCard}>
                <h3 style={styles.chartTitle}>Score Distribution</h3>
                <div style={styles.chartWrap}>
                  <Doughnut data={doughnutData} options={{ maintainAspectRatio: false }} />
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
