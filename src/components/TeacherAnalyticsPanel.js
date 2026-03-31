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
import { BarChart3, Users, TrendingUp, Target, Zap, BookOpen, ShieldCheck } from 'lucide-react';

ChartJS.register(
  ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale,
  PointElement, LineElement, BarElement,
  RadialLinearScale, Filler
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

const KPI_CONFIG = [
  { key: 'totalAttempts',          label: 'Total Attempts',      icon: Users,       accent: '#F5C518', format: (v) => v },
  { key: 'averageScore',           label: 'Average Score',       icon: TrendingUp,  accent: '#A8E6CF', format: (v) => v.toFixed(2) },
  { key: 'estimatedAvgPercentage', label: 'Avg Percentage',      icon: Target,      accent: '#FFD3B6', format: (v) => `${v.toFixed(1)}%` },
  { key: 'passRate',               label: 'Pass Rate',           icon: ShieldCheck, accent: '#A5D8FF', format: (v) => `${v.toFixed(1)}%` },
  { key: 'highPerformerRate',      label: 'High Performers',     icon: Zap,         accent: '#D4A5FF', format: (v) => `${v.toFixed(1)}%` },
  { key: 'questionCoverage',       label: 'Question Coverage',   icon: BookOpen,    accent: '#FFDDE1', format: (v) => v },
];

const CHART_FONT = { family: 'Bricolage Grotesque, sans-serif', size: 12 };

export default function TeacherAnalyticsPanel({ quizzes, user }) {
  const [selectedQuizId, setSelectedQuizId] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!quizzes?.length) { setSelectedQuizId(''); return; }
    setSelectedQuizId((prev) => {
      if (prev && quizzes.some((q) => q._id === prev)) return prev;
      return quizzes[0]._id;
    });
  }, [quizzes]);

  useEffect(() => {
    if (!selectedQuizId || !user) { setAnalytics(null); return; }
    async function fetchAnalytics() {
      setLoading(true); setError('');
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
    const safe = analytics || { attemptCount: 0, averageScore: 0, scoreDistribution: {}, questionAccuracy: {} };
    const bucketOrder = ['0-20', '20-40', '40-60', '60-80', '80-100'];
    const distValues = bucketOrder.map((b) => Number(safe.scoreDistribution?.[b] || 0));
    const totalAttemptsFromDist = distValues.reduce((a, v) => a + v, 0);
    const totalAttempts = Math.max(safe.attemptCount, totalAttemptsFromDist);
    const bucketMid = { '0-20': 10, '20-40': 30, '40-60': 50, '60-80': 70, '80-100': 90 };
    const weighted = bucketOrder.reduce((sum, key, idx) => sum + distValues[idx] * bucketMid[key], 0);
    const estimatedAvgPercentage = totalAttempts > 0 ? weighted / totalAttempts : 0;
    const passRate = totalAttempts > 0 ? ((distValues[3] + distValues[4]) / totalAttempts) * 100 : 0;
    const highPerformerRate = totalAttempts > 0 ? (distValues[4] / totalAttempts) * 100 : 0;
    const atRiskRate = totalAttempts > 0 ? ((distValues[0] + distValues[1]) / totalAttempts) * 100 : 0;
    const questionEntries = Object.entries(safe.questionAccuracy || {});
    const questionRows = questionEntries.map(([qid, stats], idx) => {
      const attempts = Number(stats?.attempts || 0);
      const correct = Number(stats?.correct || 0);
      return { label: `Q${idx + 1}`, qid, attempts, correct, accuracy: attempts > 0 ? (correct / attempts) * 100 : 0 };
    });
    const questionAccuracyAvg = questionRows.length
      ? questionRows.reduce((sum, q) => sum + q.accuracy, 0) / questionRows.length : 0;
    const topQuestionRows = [...questionRows].sort((a, b) => b.attempts - a.attempts).slice(0, 8);
    return {
      totalAttempts, averageScore: safe.averageScore, estimatedAvgPercentage,
      passRate, highPerformerRate, atRiskRate,
      questionCoverage: questionRows.length, questionAccuracyAvg,
      bucketOrder, distValues, topQuestionRows,
    };
  }, [analytics]);

  const baseChartOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { font: CHART_FONT, boxWidth: 10, borderRadius: 4, color: '#555' } },
      tooltip: { bodyFont: CHART_FONT, titleFont: CHART_FONT },
    },
  };

  const doughnutData = {
    labels: computed.bucketOrder,
    datasets: [{
      data: computed.distValues,
      backgroundColor: ['#E8E8E0', '#FFD3B6', '#F5C518', '#A8E6CF', '#1A1A1A'],
      borderColor: '#F5F5EF',
      borderWidth: 3,
      hoverOffset: 6,
    }],
  };

  const barData = {
    labels: computed.topQuestionRows.map((q) => q.label),
    datasets: [{
      label: 'Accuracy %',
      data: computed.topQuestionRows.map((q) => Number(q.accuracy.toFixed(2))),
      backgroundColor: computed.topQuestionRows.map((q) =>
        q.accuracy >= 75 ? '#1A1A1A' : q.accuracy >= 50 ? '#F5C518' : '#E8E8E0'
      ),
      borderRadius: 8,
      borderSkipped: false,
    }],
  };

  const radarData = {
    labels: ['Avg %', 'Pass Rate', 'High Performers', 'Q Accuracy', 'Low-Risk Rate'],
    datasets: [{
      label: 'Performance Profile',
      data: [
        +computed.estimatedAvgPercentage.toFixed(2),
        +computed.passRate.toFixed(2),
        +computed.highPerformerRate.toFixed(2),
        +computed.questionAccuracyAvg.toFixed(2),
        +(100 - computed.atRiskRate).toFixed(2),
      ],
      backgroundColor: 'rgba(245, 197, 24, 0.15)',
      borderColor: '#1A1A1A',
      borderWidth: 2,
      pointBackgroundColor: '#F5C518',
      pointBorderColor: '#1A1A1A',
      pointBorderWidth: 2,
      pointRadius: 4,
    }],
  };

  const polarData = {
    labels: ['At Risk (0–40)', 'Developing (40–60)', 'Strong (60–100)'],
    datasets: [{
      data: [
        computed.distValues[0] + computed.distValues[1],
        computed.distValues[2],
        computed.distValues[3] + computed.distValues[4],
      ],
      backgroundColor: ['rgba(232,232,224,0.9)', 'rgba(245,197,24,0.7)', 'rgba(26,26,26,0.8)'],
      borderWidth: 0,
    }],
  };

  if (!quizzes?.length) {
    return (
      <div className="ta-empty-wrap">
        <style>{styles}</style>
        <div className="ta-empty">
          <strong>No quizzes yet</strong>
          Create a quiz to unlock the analytics dashboard.
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="ta-panel">

        {/* Header */}
        <div className="ta-header">
          <div className="ta-header-left">
            <div className="ta-header-icon">
              <BarChart3 size={20} color="#1A1A1A" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="ta-title">Analytics Dashboard</h2>
              <p className="ta-subtitle">Performance trends, risk levels & question quality</p>
            </div>
          </div>
          <select
            className="ta-select"
            value={selectedQuizId}
            onChange={(e) => setSelectedQuizId(e.target.value)}
          >
            {quizzes.map((quiz) => (
              <option key={quiz._id} value={quiz._id}>{quiz.title}</option>
            ))}
          </select>
        </div>

        {/* States */}
        {error && <div className="ta-error">⚠️ {error}</div>}
        {loading && (
          <div className="ta-loading">
            <div className="ta-dot" />
            Loading analytics...
          </div>
        )}

        {!loading && !error && (
          <>
            {/* KPI Grid */}
            <div className="ta-kpi-grid">
              {KPI_CONFIG.map(({ key, label, icon: Icon, accent, format }) => (
                <div className="ta-kpi-card" key={key}>
                  <div className="ta-kpi-icon" style={{ background: accent + '33' }}>
                    <Icon size={15} color={accent === '#F5C518' ? '#1A1A1A' : accent} strokeWidth={2.5} />
                  </div>
                  <div className="ta-kpi-label">{label}</div>
                  <div className="ta-kpi-value">{format(computed[key])}</div>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="ta-charts-grid">
              <div className="ta-chart-card">
                <div className="ta-chart-header">
                  <h3 className="ta-chart-title">Score Distribution</h3>
                  <span className="ta-badge">doughnut</span>
                </div>
                <div className="ta-chart-wrap">
                  <Doughnut data={doughnutData} options={{ ...baseChartOptions, cutout: '62%' }} />
                </div>
              </div>

              <div className="ta-chart-card">
                <div className="ta-chart-header">
                  <h3 className="ta-chart-title">Question Accuracy</h3>
                  <span className="ta-badge">top {computed.topQuestionRows.length}</span>
                </div>
                <div className="ta-chart-wrap">
                  <Bar
                    data={barData}
                    options={{
                      ...baseChartOptions,
                      scales: {
                        x: { grid: { display: false }, ticks: { font: CHART_FONT } },
                        y: { beginAtZero: true, max: 100, grid: { color: '#F0F0E8' }, ticks: { font: CHART_FONT, callback: (v) => `${v}%` } },
                      },
                    }}
                  />
                </div>
              </div>

              <div className="ta-chart-card">
                <div className="ta-chart-header">
                  <h3 className="ta-chart-title">Performance Radar</h3>
                  <span className="ta-badge">radar</span>
                </div>
                <div className="ta-chart-wrap">
                  <Radar
                    data={radarData}
                    options={{
                      ...baseChartOptions,
                      scales: {
                        r: {
                          min: 0, max: 100,
                          ticks: { stepSize: 20, font: CHART_FONT, color: '#999', backdropColor: 'transparent' },
                          grid: { color: '#E8E8E0' },
                          pointLabels: { font: { ...CHART_FONT, weight: '700' }, color: '#555' },
                        },
                      },
                    }}
                  />
                </div>
              </div>

              <div className="ta-chart-card">
                <div className="ta-chart-header">
                  <h3 className="ta-chart-title">Learner Segments</h3>
                  <span className="ta-badge">polar</span>
                </div>
                <div className="ta-chart-wrap">
                  <PolarArea
                    data={polarData}
                    options={{
                      ...baseChartOptions,
                      scales: {
                        r: { ticks: { font: CHART_FONT, color: '#999', backdropColor: 'transparent' }, grid: { color: '#E8E8E0' } },
                      },
                    }}
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@10..48,100;10..48,200;10..48,300;10..48,400;10..48,500;10..48,600;10..48,700;10..48,800&display=swap');

  .ta-panel, .ta-empty-wrap {
    font-family: 'Bricolage Grotesque', sans-serif;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  /* Header */
  .ta-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
  }

  .ta-header-left {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .ta-header-icon {
    background: #F5C518;
    border-radius: 12px;
    width: 42px;
    height: 42px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .ta-title {
    font-size: 1.25rem;
    font-weight: 800;
    color: #1A1A1A;
    margin: 0;
    letter-spacing: -0.4px;
  }

  .ta-subtitle {
    font-size: 0.78rem;
    color: #999;
    font-weight: 600;
    margin: 0;
  }

  .ta-select {
    border: 2px solid #E8E8E0;
    border-radius: 999px;
    padding: 0.5rem 1.1rem;
    font-size: 0.875rem;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-weight: 700;
    color: #1A1A1A;
    background: #fff;
    cursor: pointer;
    outline: none;
    min-width: 220px;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%231A1A1A' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 1rem center;
    padding-right: 2.5rem;
    transition: border-color 0.15s;
  }

  .ta-select:focus {
    border-color: #1A1A1A;
  }

  /* KPI */
  .ta-kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
    gap: 0.75rem;
  }

  .ta-kpi-card {
    background: #fff;
    border: 2px solid #E8E8E0;
    border-radius: 16px;
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    transition: transform 0.15s, border-color 0.15s;
  }

  .ta-kpi-card:hover {
    transform: translateY(-2px);
    border-color: #D0D0C8;
  }

  .ta-kpi-icon {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .ta-kpi-label {
    font-size: 0.72rem;
    font-weight: 700;
    color: #999;
    text-transform: uppercase;
    letter-spacing: 0.07em;
  }

  .ta-kpi-value {
    font-size: 1.35rem;
    font-weight: 800;
    color: #1A1A1A;
    letter-spacing: -0.5px;
    line-height: 1;
  }

  /* Charts */
  .ta-charts-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 1rem;
  }

  .ta-chart-card {
    background: #fff;
    border: 2px solid #E8E8E0;
    border-radius: 16px;
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    min-height: 320px;
  }

  .ta-chart-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .ta-chart-title {
    font-size: 0.9rem;
    font-weight: 800;
    color: #1A1A1A;
    margin: 0;
  }

  .ta-badge {
    background: #F5F5EF;
    border: 2px solid #E8E8E0;
    border-radius: 999px;
    font-size: 0.68rem;
    font-weight: 700;
    color: #888;
    padding: 0.2rem 0.65rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .ta-chart-wrap {
    position: relative;
    flex: 1;
    min-height: 240px;
  }

  /* States */
  .ta-loading {
    background: #fff;
    border: 2px solid #E8E8E0;
    border-radius: 16px;
    padding: 1.25rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    color: #999;
    font-weight: 600;
    font-size: 0.875rem;
  }

  .ta-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #F5C518;
    animation: ta-pulse 1s infinite;
    flex-shrink: 0;
  }

  @keyframes ta-pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.4; transform: scale(0.75); }
  }

  .ta-error {
    background: #fff5f5;
    border: 2px solid #fecaca;
    border-radius: 14px;
    padding: 1rem 1.25rem;
    color: #b91c1c;
    font-weight: 600;
    font-size: 0.875rem;
  }

  .ta-empty {
    background: #F5F5EF;
    border: 2px dashed #D8D8D0;
    border-radius: 16px;
    padding: 2rem;
    text-align: center;
    color: #999;
    font-weight: 600;
    font-size: 0.9rem;
  }

  .ta-empty strong {
    display: block;
    color: #1A1A1A;
    font-size: 1rem;
    font-weight: 800;
    margin-bottom: 0.3rem;
  }
`;
