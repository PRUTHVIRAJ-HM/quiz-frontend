'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Radar, PolarArea } from 'react-chartjs-2';
import { apiFetch, getAuthHeaders } from '@/utils/api';
import { BarChart3 } from 'lucide-react';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  Filler
);

function normalizeAnalyticsResponse(payload) {
  const raw = payload?.analytics || payload || {};

  return {
    attemptCount: Number(raw.attemptCount || 0),
    averageScore: Number(raw.averageScore || 0),
    scoreDistribution: raw.scoreDistribution || {},
    questionAccuracy: raw.questionAccuracy || {},
  };
}

export default function TeacherAnalyticsPanel({ quizzes, user }) {
  const [selectedQuizId, setSelectedQuizId] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!quizzes?.length) {
      setSelectedQuizId('');
      return;
    }

    setSelectedQuizId((prev) => {
      if (prev && quizzes.some((q) => q._id === prev)) return prev;
      return quizzes[0]._id;
    });
  }, [quizzes]);

  useEffect(() => {
    if (!selectedQuizId || !user) {
      setAnalytics(null);
      return;
    }

    async function fetchAnalytics() {
      setLoading(true);
      setError('');

      try {
        const data = await apiFetch(`/api/quiz/analytics/${selectedQuizId}`, {
          headers: getAuthHeaders(user.userRole, user.userId),
        });

        setAnalytics(normalizeAnalyticsResponse(data));
      } catch (e) {
        setError(e.message || 'Failed to load analytics');
        setAnalytics(null);
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, [selectedQuizId, user]);

  const computed = useMemo(() => {
    const safe = analytics || {
      attemptCount: 0,
      averageScore: 0,
      scoreDistribution: {},
      questionAccuracy: {},
    };

    const bucketOrder = ['0-20', '20-40', '40-60', '60-80', '80-100'];
    const distValues = bucketOrder.map((b) => Number(safe.scoreDistribution?.[b] || 0));
    const totalAttemptsFromDistribution = distValues.reduce((acc, val) => acc + val, 0);
    const totalAttempts = Math.max(safe.attemptCount, totalAttemptsFromDistribution);

    const bucketMid = {
      '0-20': 10,
      '20-40': 30,
      '40-60': 50,
      '60-80': 70,
      '80-100': 90,
    };

    const weighted = bucketOrder.reduce((sum, key, idx) => sum + distValues[idx] * bucketMid[key], 0);
    const estimatedAvgPercentage = totalAttempts > 0 ? weighted / totalAttempts : 0;

    const passRate = totalAttempts > 0 ? ((distValues[3] + distValues[4]) / totalAttempts) * 100 : 0;
    const highPerformerRate = totalAttempts > 0 ? (distValues[4] / totalAttempts) * 100 : 0;
    const atRiskRate = totalAttempts > 0 ? ((distValues[0] + distValues[1]) / totalAttempts) * 100 : 0;

    const questionEntries = Object.entries(safe.questionAccuracy || {});
    const questionRows = questionEntries.map(([qid, stats], idx) => {
      const attempts = Number(stats?.attempts || 0);
      const correct = Number(stats?.correct || 0);
      const accuracy = attempts > 0 ? (correct / attempts) * 100 : 0;
      return {
        label: `Q${idx + 1}`,
        qid,
        attempts,
        correct,
        accuracy,
      };
    });

    const questionAccuracyAvg = questionRows.length
      ? questionRows.reduce((sum, q) => sum + q.accuracy, 0) / questionRows.length
      : 0;

    const topQuestionRows = [...questionRows]
      .sort((a, b) => b.attempts - a.attempts)
      .slice(0, 8);

    return {
      totalAttempts,
      averageScore: safe.averageScore,
      estimatedAvgPercentage,
      passRate,
      highPerformerRate,
      atRiskRate,
      questionCoverage: questionRows.length,
      questionAccuracyAvg,
      bucketOrder,
      distValues,
      topQuestionRows,
    };
  }, [analytics]);

  const doughnutData = {
    labels: computed.bucketOrder,
    datasets: [
      {
        label: 'Students',
        data: computed.distValues,
        backgroundColor: ['#ef4444', '#f97316', '#f59e0b', '#0ea5e9', '#22c55e'],
        borderColor: '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  const barData = {
    labels: computed.topQuestionRows.map((q) => q.label),
    datasets: [
      {
        label: 'Accuracy %',
        data: computed.topQuestionRows.map((q) => Number(q.accuracy.toFixed(2))),
        backgroundColor: '#0ea5e9',
        borderRadius: 6,
      },
    ],
  };

  const radarData = {
    labels: ['Avg %', 'Pass Rate', 'High Performers', 'Question Accuracy', 'Low-Risk Rate'],
    datasets: [
      {
        label: 'Performance Profile',
        data: [
          Number(computed.estimatedAvgPercentage.toFixed(2)),
          Number(computed.passRate.toFixed(2)),
          Number(computed.highPerformerRate.toFixed(2)),
          Number(computed.questionAccuracyAvg.toFixed(2)),
          Number((100 - computed.atRiskRate).toFixed(2)),
        ],
        backgroundColor: 'rgba(14, 165, 233, 0.2)',
        borderColor: '#0284c7',
        borderWidth: 2,
        pointBackgroundColor: '#0284c7',
      },
    ],
  };

  const polarData = {
    labels: ['At Risk (0-40)', 'Developing (40-60)', 'Strong (60-100)'],
    datasets: [
      {
        label: 'Learner Segments',
        data: [
          computed.distValues[0] + computed.distValues[1],
          computed.distValues[2],
          computed.distValues[3] + computed.distValues[4],
        ],
        backgroundColor: ['rgba(239, 68, 68, 0.7)', 'rgba(245, 158, 11, 0.7)', 'rgba(34, 197, 94, 0.7)'],
        borderWidth: 1,
      },
    ],
  };

  const styles = {
    wrapper: {
      marginBottom: '2rem',
      border: '1px solid var(--border-color)',
      borderRadius: '12px',
      background: 'white',
      padding: '1.25rem',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '1rem',
      marginBottom: '1rem',
      flexWrap: 'wrap',
    },
    titleWrap: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.6rem',
    },
    title: {
      fontSize: '1.2rem',
      fontWeight: '700',
      color: 'var(--text-primary)',
      margin: 0,
    },
    subtitle: {
      margin: '0.2rem 0 0',
      color: 'var(--text-muted)',
      fontSize: '0.88rem',
    },
    select: {
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: '0.55rem 0.65rem',
      fontSize: '0.9rem',
      fontFamily: 'Bricolage Grotesque, sans-serif',
      minWidth: '250px',
      color: 'var(--text-primary)',
      background: 'white',
    },
    kpiGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '0.75rem',
      marginBottom: '1rem',
    },
    kpiCard: {
      border: '1px solid var(--border-color)',
      borderRadius: '10px',
      padding: '0.75rem 0.85rem',
      background: '#f8fafc',
    },
    kpiLabel: {
      fontSize: '0.8rem',
      color: 'var(--text-muted)',
      marginBottom: '0.35rem',
    },
    kpiValue: {
      fontSize: '1.15rem',
      fontWeight: '700',
      color: 'var(--text-primary)',
    },
    chartsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '1rem',
    },
    chartCard: {
      border: '1px solid var(--border-color)',
      borderRadius: '10px',
      padding: '0.9rem',
      background: '#ffffff',
      minHeight: '320px',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.7rem',
    },
    chartTitle: {
      fontSize: '0.95rem',
      fontWeight: '600',
      color: 'var(--text-primary)',
      margin: 0,
    },
    chartWrap: {
      position: 'relative',
      flex: 1,
      minHeight: '250px',
    },
    message: {
      padding: '0.75rem 0.9rem',
      borderRadius: '8px',
      fontSize: '0.9rem',
      marginBottom: '0.75rem',
    },
    error: {
      background: '#fee2e2',
      border: '1px solid #fecaca',
      color: '#b91c1c',
    },
    neutral: {
      background: '#f8fafc',
      border: '1px solid var(--border-color)',
      color: 'var(--text-muted)',
    },
  };

  if (!quizzes?.length) {
    return (
      <div style={styles.wrapper}>
        <div style={{ ...styles.message, ...styles.neutral }}>
          No quizzes found yet. Create a quiz to unlock analytics.
        </div>
      </div>
    );
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <div>
          <div style={styles.titleWrap}>
            <BarChart3 size={20} color="var(--accent-blue)" />
            <h2 style={styles.title}>Analytics Dashboard</h2>
          </div>
          <p style={styles.subtitle}>Track performance trends, risk levels, and question quality.</p>
        </div>
        <select
          style={styles.select}
          value={selectedQuizId}
          onChange={(e) => setSelectedQuizId(e.target.value)}
        >
          {quizzes.map((quiz) => (
            <option key={quiz._id} value={quiz._id}>{quiz.title}</option>
          ))}
        </select>
      </div>

      {error && <div style={{ ...styles.message, ...styles.error }}>{error}</div>}
      {loading && <div style={{ ...styles.message, ...styles.neutral }}>Loading analytics...</div>}

      {!loading && !error && (
        <>
          <div style={styles.kpiGrid}>
            <div style={styles.kpiCard}>
              <div style={styles.kpiLabel}>Total Attempts</div>
              <div style={styles.kpiValue}>{computed.totalAttempts}</div>
            </div>
            <div style={styles.kpiCard}>
              <div style={styles.kpiLabel}>Average Score</div>
              <div style={styles.kpiValue}>{computed.averageScore.toFixed(2)}</div>
            </div>
            <div style={styles.kpiCard}>
              <div style={styles.kpiLabel}>Estimated Avg %</div>
              <div style={styles.kpiValue}>{computed.estimatedAvgPercentage.toFixed(1)}%</div>
            </div>
            <div style={styles.kpiCard}>
              <div style={styles.kpiLabel}>Pass Rate</div>
              <div style={styles.kpiValue}>{computed.passRate.toFixed(1)}%</div>
            </div>
            <div style={styles.kpiCard}>
              <div style={styles.kpiLabel}>High Performers</div>
              <div style={styles.kpiValue}>{computed.highPerformerRate.toFixed(1)}%</div>
            </div>
            <div style={styles.kpiCard}>
              <div style={styles.kpiLabel}>Question Coverage</div>
              <div style={styles.kpiValue}>{computed.questionCoverage}</div>
            </div>
          </div>

          <div style={styles.chartsGrid}>
            <div style={styles.chartCard}>
              <h3 style={styles.chartTitle}>Score Distribution</h3>
              <div style={styles.chartWrap}>
                <Doughnut data={doughnutData} options={{ maintainAspectRatio: false }} />
              </div>
            </div>

            <div style={styles.chartCard}>
              <h3 style={styles.chartTitle}>Question Accuracy</h3>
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
              <h3 style={styles.chartTitle}>Performance Radar</h3>
              <div style={styles.chartWrap}>
                <Radar
                  data={radarData}
                  options={{
                    maintainAspectRatio: false,
                    scales: {
                      r: {
                        min: 0,
                        max: 100,
                        ticks: { stepSize: 20 },
                      },
                    },
                  }}
                />
              </div>
            </div>

            <div style={styles.chartCard}>
              <h3 style={styles.chartTitle}>Learner Segments</h3>
              <div style={styles.chartWrap}>
                <PolarArea data={polarData} options={{ maintainAspectRatio: false }} />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
