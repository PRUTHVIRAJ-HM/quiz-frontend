'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { apiFetch, getAuthHeaders } from '@/utils/api';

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
  if (user.userRole !== 'teacher') return <div>Access denied</div>;
  if (loading) return <div>Loading analytics...</div>;
  if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;
  if (!analytics) return <div>No analytics available</div>;

  return (
    <div>
      <h1>Quiz Analytics</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
        <div style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '8px' }}>
          <h3>Attempts</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{analytics.attemptCount || 0}</p>
        </div>
        <div style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '8px' }}>
          <h3>Average Score</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{(analytics.averageScore || 0).toFixed(2)}</p>
        </div>
        <div style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '8px' }}>
          <h3>Score Buckets</h3>
          <p style={{ fontSize: '1rem', fontWeight: 'bold' }}>{Object.keys(analytics.scoreDistribution || {}).length}</p>
        </div>
        <div style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '8px' }}>
          <h3>Question Metrics</h3>
          <p style={{ fontSize: '1rem', fontWeight: 'bold' }}>{Object.keys(analytics.questionAccuracy || {}).length}</p>
        </div>
      </div>
    </div>
  );
}
