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
import { BarChart3, TrendingUp, Star, Clock, CheckCircle2, Percent } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend);

function formatSeconds(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}m ${secs}s`;
}

const KPI_CONFIG = [
  { key: 'attemptedQuizzes', label: 'Quizzes Done', icon: CheckCircle2, format: (v) => v, accent: '#F5C518' },
  { key: 'avgScore', label: 'Avg Score', icon: TrendingUp, format: (v) => v.toFixed(2), accent: '#A8E6CF' },
  { key: 'avgPercentage', label: 'Avg Percentage', icon: Percent, format: (v) => `${v.toFixed(1)}%`, accent: '#FFD3B6' },
  { key: 'bestScore', label: 'Best Score', icon: Star, format: (v) => v, accent: '#D4A5FF' },
  { key: 'totalTimeTaken', label: 'Time Spent', icon: Clock, format: (v) => formatSeconds(v), accent: '#A5D8FF' },
];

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
    const dist = analytics?.distribution || { '0-20': 0, '20-40': 0, '40-60': 0, '60-80': 0, '80-100': 0 };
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

  const chartDefaults = {
    font: { family: 'Bricolage Grotesque, sans-serif', size: 12 },
    color: '#888',
  };

  const lineData = {
    labels: stats.attempts.map((_, idx) => `#${idx + 1}`),
    datasets: [{
      label: 'Score',
      data: stats.attempts.map((a) => a.score),
      borderColor: '#1A1A1A',
      backgroundColor: 'rgba(245, 197, 24, 0.15)',
      tension: 0.4,
      fill: true,
      pointBackgroundColor: '#F5C518',
      pointBorderColor: '#1A1A1A',
      pointBorderWidth: 2,
      pointRadius: 5,
    }],
  };

  const barData = {
    labels: stats.attempts.map((_, idx) => `#${idx + 1}`),
    datasets: [{
      label: 'Percentage',
      data: stats.attempts.map((a) => a.percentage),
      backgroundColor: stats.attempts.map((a) =>
        a.percentage >= 80 ? '#1A1A1A' : a.percentage >= 50 ? '#F5C518' : '#E8E8E0'
      ),
      borderRadius: 8,
      borderSkipped: false,
    }],
  };

  const doughnutData = {
    labels: ['0–20', '20–40', '40–60', '60–80', '80–100'],
    datasets: [{
      data: [stats.dist['0-20'], stats.dist['20-40'], stats.dist['40-60'], stats.dist['60-80'], stats.dist['80-100']],
      backgroundColor: ['#E8E8E0', '#FFD3B6', '#F5C518', '#A8E6CF', '#1A1A1A'],
      borderColor: '#F5F5EF',
      borderWidth: 3,
      hoverOffset: 6,
    }],
  };

  const chartOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { ...chartDefaults, boxWidth: 10, borderRadius: 4 } },
      tooltip: { bodyFont: chartDefaults.font, titleFont: chartDefaults.font },
    },
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@10..48,100;10..48,200;10..48,300;10..48,400;10..48,500;10..48,600;10..48,700;10..48,800&display=swap');

        .analytics-panel {
          font-family: 'Bricolage Grotesque', sans-serif;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .analytics-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .analytics-header-icon {
          background: #F5C518;
          border-radius: 12px;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .analytics-title {
          font-size: 1.3rem;
          font-weight: 800;
          color: #1A1A1A;
          margin: 0;
          letter-spacing: -0.4px;
        }

        .analytics-subtitle {
          font-size: 0.8rem;
          color: #999;
          font-weight: 600;
          margin: 0;
        }

        /* KPI Grid */
        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 0.75rem;
        }

        .kpi-card {
          background: #fff;
          border: 2px solid #E8E8E0;
          border-radius: 16px;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          transition: transform 0.15s, border-color 0.15s;
        }

        .kpi-card:hover {
          transform: translateY(-2px);
          border-color: #D0D0C8;
        }

        .kpi-icon-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .kpi-icon {
          width: 32px;
          height: 32px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .kpi-label {
          font-size: 0.75rem;
          font-weight: 700;
          color: #999;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .kpi-value {
          font-size: 1.4rem;
          font-weight: 800;
          color: #1A1A1A;
          letter-spacing: -0.5px;
          line-height: 1;
        }

        /* Charts */
        .charts-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1rem;
        }

        .chart-card {
          background: #fff;
          border: 2px solid #E8E8E0;
          border-radius: 16px;
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .chart-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .chart-card-title {
          font-size: 0.9rem;
          font-weight: 800;
          color: #1A1A1A;
          margin: 0;
        }

        .chart-card-badge {
          background: #F5F5EF;
          border: 2px solid #E8E8E0;
          border-radius: 999px;
          font-size: 0.7rem;
          font-weight: 700;
          color: #777;
          padding: 0.2rem 0.6rem;
        }

        .chart-wrap {
          position: relative;
          height: 220px;
        }

        /* States */
        .analytics-loading {
          background: #fff;
          border: 2px solid #E8E8E0;
          border-radius: 16px;
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: #999;
          font-weight: 600;
          font-size: 0.9rem;
        }

        .analytics-loading-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #F5C518;
          animation: pulse 1s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }

        .analytics-error {
          background: #fff5f5;
          border: 2px solid #fecaca;
          border-radius: 16px;
          padding: 1rem 1.25rem;
          color: #b91c1c;
          font-weight: 600;
          font-size: 0.875rem;
        }

        .analytics-empty {
          background: #F5F5EF;
          border: 2px dashed #D8D8D0;
          border-radius: 16px;
          padding: 2rem;
          text-align: center;
          color: #999;
          font-weight: 600;
          font-size: 0.9rem;
        }

        .analytics-empty strong {
          display: block;
          color: #1A1A1A;
          font-size: 1rem;
          font-weight: 800;
          margin-bottom: 0.3rem;
        }
      `}</style>

      <div className="analytics-panel">
        {/* Header */}
        <div className="analytics-header">
          <div className="analytics-header-icon">
            <BarChart3 size={20} color="#1A1A1A" strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="analytics-title">Your Analytics</h2>
            <p className="analytics-subtitle">Track your quiz performance over time</p>
          </div>
        </div>

        {/* States */}
        {error && <div className="analytics-error">⚠️ {error}</div>}

        {loading && (
          <div className="analytics-loading">
            <div className="analytics-loading-dot" />
            Loading your analytics...
          </div>
        )}

        {!loading && !error && (
          <>
            {/* KPI Cards */}
            <div className="kpi-grid">
              {KPI_CONFIG.map(({ key, label, icon: Icon, format, accent }) => (
                <div className="kpi-card" key={key}>
                  <div className="kpi-icon-row">
                    <div className="kpi-icon" style={{ background: accent + '33' }}>
                      <Icon size={16} color={accent === '#F5C518' ? '#1A1A1A' : accent} strokeWidth={2.5} />
                    </div>
                  </div>
                  <div className="kpi-label">{label}</div>
                  <div className="kpi-value">{format(stats.summary[key])}</div>
                </div>
              ))}
            </div>

            {/* Charts or Empty */}
            {stats.summary.attemptedQuizzes === 0 ? (
              <div className="analytics-empty">
                <strong>No attempts yet</strong>
                Complete a quiz to see your performance charts here.
              </div>
            ) : (
              <div className="charts-grid">
                <div className="chart-card">
                  <div className="chart-card-header">
                    <h3 className="chart-card-title">Score Trend</h3>
                    <span className="chart-card-badge">{stats.attempts.length} attempts</span>
                  </div>
                  <div className="chart-wrap">
                    <Line data={lineData} options={{ ...chartOptions, scales: { x: { grid: { color: '#F0F0E8' } }, y: { grid: { color: '#F0F0E8' }, beginAtZero: true } } }} />
                  </div>
                </div>

                <div className="chart-card">
                  <div className="chart-card-header">
                    <h3 className="chart-card-title">Percentage by Attempt</h3>
                    <span className="chart-card-badge">%</span>
                  </div>
                  <div className="chart-wrap">
                    <Bar
                      data={barData}
                      options={{
                        ...chartOptions,
                        scales: {
                          x: { grid: { display: false } },
                          y: { beginAtZero: true, max: 100, grid: { color: '#F0F0E8' }, ticks: { callback: (v) => `${v}%` } },
                        },
                      }}
                    />
                  </div>
                </div>

                <div className="chart-card">
                  <div className="chart-card-header">
                    <h3 className="chart-card-title">Score Distribution</h3>
                    <span className="chart-card-badge">ranges</span>
                  </div>
                  <div className="chart-wrap">
                    <Doughnut data={doughnutData} options={{ ...chartOptions, cutout: '65%' }} />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
