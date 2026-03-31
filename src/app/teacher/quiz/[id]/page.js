'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { apiFetch, getAuthHeaders } from '@/utils/api';
import { ArrowLeft, AlertCircle, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default function QuizAnalyticsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      router.push('/');
    }
  }, [user, router]);

  useEffect(() => {
    if (!user || user.userRole !== 'teacher') return;

    const fetchAnalytics = async () => {
      try {
        const data = await apiFetch(`/api/quiz/analytics/${id}`, {
          headers: getAuthHeaders(user.userRole, user.userId),
        });
        setAnalytics(data.analytics || data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [user, id]);

  if (!user) return null;
  if (user.userRole !== 'teacher') return (
    <div style={{
      padding: '3rem 2rem',
      textAlign: 'center',
      background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
      minHeight: '100vh'
    }}>
      <AlertCircle size={48} style={{ color: '#EC407A', marginBottom: '1rem' }} />
      <h2 style={{ color: '#1A1A1A', fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' }}>Access Denied</h2>
      <p style={{ color: '#666', fontSize: '1rem' }}>Teachers only.</p>
    </div>
  );

  if (loading) return (
    <div style={{
      padding: '3rem 2rem',
      textAlign: 'center',
      background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
      minHeight: '100vh'
    }}>
      <div style={{
        width: '40px',
        height: '40px',
        border: '3px solid #FDD835',
        borderTop: '3px solid transparent',
        borderRadius: '50%',
        margin: '0 auto 1rem',
        animation: 'spin 0.8s linear infinite'
      }} />
      <p style={{ color: '#666', fontFamily: 'Bricolage Grotesque, sans-serif', fontSize: '1rem' }}>Loading analytics...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (error) return (
    <div style={{
      padding: '3rem 2rem',
      background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
      minHeight: '100vh'
    }}>
      <div style={{
        background: '#FFE4E1',
        color: '#EC407A',
        padding: '1.5rem',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        border: '1px solid rgba(236, 64, 122, 0.2)',
        fontWeight: '500'
      }}>
        <AlertCircle size={20} />
        {error}
      </div>
    </div>
  );

  if (!analytics) return (
    <div style={{
      padding: '3rem 2rem',
      background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
      minHeight: '100vh',
      textAlign: 'center'
    }}>
      <h2 style={{ color: '#1A1A1A', fontSize: '1.5rem', fontWeight: '700', fontFamily: 'Bricolage Grotesque, sans-serif' }}>No Data Available</h2>
      <p style={{ color: '#666', fontSize: '1rem', fontFamily: 'Bricolage Grotesque, sans-serif' }}>This quiz hasn't been taken yet.</p>
    </div>
  );

  const metrics = [
    { label: 'ðŸ“Š Attempts', value: analytics.attemptCount || 0, icon: 'ðŸ‘¥', color: '#EC407A' },
    { label: 'ðŸ“ˆ Average Score', value: ((analytics.averageScore || 0).toFixed(2)) + '%', icon: 'â­', color: '#FDD835' },
    { label: 'ðŸŽ¯ Score Variance', value: Object.keys(analytics.scoreDistribution || {}).length + ' buckets', icon: 'ðŸ“Š', color: '#10b981' },
    { label: 'â“ Question Count', value: Object.keys(analytics.questionAccuracy || {}).length, icon: 'ðŸ’¡', color: '#2196F3' },
  ];

  return (
    <div style={{
      padding: '2rem',
      background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
      minHeight: '100vh'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '2.5rem',
        paddingBottom: '1.5rem',
        borderBottom: '2px solid #FDD835'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link href="/teacher" style={{ textDecoration: 'none' }}>
            <button
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.65rem 1rem',
                background: 'white',
                color: '#1A1A1A',
                border: '1px solid #ddd',
                borderRadius: '99px',
                cursor: 'pointer',
                fontSize: '0.9rem',
                fontWeight: '700',
                transition: 'all 0.2s',
                fontFamily: 'Bricolage Grotesque, sans-serif'
              }}
              onMouseEnter={(e) => (e.target.style.background = '#f5f5f5')}
              onMouseLeave={(e) => (e.target.style.background = 'white')}
            >
              <ArrowLeft size={18} />
              Back
            </button>
          </Link>
          <div>
            <h1 style={{
              fontSize: '2.2rem',
              fontWeight: '800',
              color: '#1A1A1A',
              margin: 0,
              fontFamily: 'Bricolage Grotesque, sans-serif'
            }}>ðŸ“Š Quiz Analytics</h1>
            <p style={{ color: '#666', fontSize: '0.95rem', margin: '0.5rem 0 0', fontFamily: 'Bricolage Grotesque, sans-serif' }}>Detailed performance metrics</p>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2.5rem'
      }}>
        {metrics.map((metric, i) => (
          <div
            key={i}
            style={{
              background: 'white',
              border: `2px solid ${metric.color}20`,
              borderRadius: '12px',
              padding: '1.5rem',
              transition: 'all 0.2s',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              marginBottom: '1rem'
            }}>
              <div style={{
                width: '50px',
                height: '50px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                background: `${metric.color}15`,
                borderRadius: '10px',
                border: `2px solid ${metric.color}40`
              }}>
                {metric.icon}
              </div>
              <p style={{
                margin: 0,
                color: '#666',
                fontSize: '0.9rem',
                fontWeight: '600',
                fontFamily: 'Bricolage Grotesque, sans-serif'
              }}>
                {metric.label}
              </p>
            </div>
            <p style={{
              fontSize: '1.8rem',
              fontWeight: '800',
              color: metric.color,
              margin: 0,
              fontFamily: 'Bricolage Grotesque, sans-serif'
            }}>
              {metric.value}
            </p>
          </div>
        ))}
      </div>

      {/* Score Distribution */}
      {analytics.scoreDistribution && Object.keys(analytics.scoreDistribution).length > 0 && (
        <div style={{
          background: 'white',
          border: '1px solid #eee',
          borderRadius: '12px',
          padding: '1.5rem',
          marginBottom: '1.5rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }}>
          <h2 style={{
            fontSize: '1.2rem',
            fontWeight: '700',
            color: '#1A1A1A',
            margin: '0 0 1rem',
            fontFamily: 'Bricolage Grotesque, sans-serif',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <TrendingUp size={24} style={{ color: '#FDD835' }} />
            Score Distribution
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
            gap: '1rem'
          }}>
            {Object.entries(analytics.scoreDistribution).map(([range, count], i) => (
              <div
                key={i}
                style={{
                  background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  padding: '1rem',
                  textAlign: 'center'
                }}
              >
                <p style={{
                  margin: '0 0 0.5rem',
                  color: '#666',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  fontFamily: 'Bricolage Grotesque, sans-serif'
                }}>
                  {range}
                </p>
                <p style={{
                  margin: 0,
                  fontSize: '1.5rem',
                  fontWeight: '800',
                  color: '#FDD835',
                  fontFamily: 'Bricolage Grotesque, sans-serif'
                }}>
                  {count}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Question Accuracy */}
      {analytics.questionAccuracy && Object.keys(analytics.questionAccuracy).length > 0 && (
        <div style={{
          background: 'white',
          border: '1px solid #eee',
          borderRadius: '12px',
          padding: '1.5rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }}>
          <h2 style={{
            fontSize: '1.2rem',
            fontWeight: '700',
            color: '#1A1A1A',
            margin: '0 0 1rem',
            fontFamily: 'Bricolage Grotesque, sans-serif',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            â“ Question Accuracy
          </h2>
          <div style={{
            display: 'grid',
            gap: '0.75rem'
          }}>
            {Object.entries(analytics.questionAccuracy).map(([qId, accuracy], i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.75rem',
                  background: '#f9fafb',
                  borderRadius: '8px'
                }}
              >
                <p style={{
                  margin: 0,
                  color: '#666',
                  fontSize: '0.9rem',
                  fontFamily: 'Bricolage Grotesque, sans-serif',
                  flex: 1
                }}>
                  Question {i + 1}
                </p>
                <div style={{
                  width: '150px',
                  height: '8px',
                  background: '#ddd',
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${accuracy}%`,
                      background: accuracy >= 70 ? '#10b981' : accuracy >= 40 ? '#FDD835' : '#EC407A',
                      borderRadius: '4px',
                      transition: 'width 0.3s ease'
                    }}
                  />
                </div>
                <p style={{
                  margin: 0,
                  color: '#1A1A1A',
                  fontWeight: '700',
                  fontSize: '0.9rem',
                  fontFamily: 'Bricolage Grotesque, sans-serif',
                  width: '50px',
                  textAlign: 'right'
                }}>
                  {accuracy.toFixed(0)}%
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
