'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@/context/UserContext';
import { apiFetch, getAuthHeaders } from '@/utils/api';

export default function LeaderboardPage() {
  const { user } = useUser();
  const [quizzes, setQuizzes] = useState([]);
  const [quizId, setQuizId] = useState('');
  const [leaders, setLeaders] = useState([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(true);
  const [loadingLeaders, setLoadingLeaders] = useState(false);
  const [error, setError] = useState('');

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

  if (!user) return <div>Please log in first</div>;
  if (loadingQuizzes) return <div>Loading leaderboard...</div>;
  if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;
  if (quizzes.length === 0) {
    return <div>No quizzes found for this account yet.</div>;
  }

  return (
    <div>
      <h1>Leaderboard</h1>

      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="quiz-select">Quiz: </label>
        <select id="quiz-select" value={quizId} onChange={(e) => setQuizId(e.target.value)}>
          {quizzes.map((quiz) => (
            <option key={quiz._id} value={quiz._id}>{quiz.title}</option>
          ))}
        </select>
      </div>

      {loadingLeaders ? (
        <p>Loading scores...</p>
      ) : leaders.length === 0 ? (
        <p>No scores yet for this quiz.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #333' }}>
              <th style={{ padding: '0.5rem', textAlign: 'left' }}>Rank</th>
              <th style={{ padding: '0.5rem', textAlign: 'left' }}>Student</th>
              <th style={{ padding: '0.5rem', textAlign: 'left' }}>Score</th>
              <th style={{ padding: '0.5rem', textAlign: 'left' }}>Time (s)</th>
            </tr>
          </thead>
          <tbody>
            {leaders.map((leader, i) => (
              <tr key={leader._id || i} style={{ borderBottom: '1px solid #ddd' }}>
                <td style={{ padding: '0.5rem' }}>{i + 1}</td>
                <td style={{ padding: '0.5rem' }}>{leader.studentId || 'Unknown'}</td>
                <td style={{ padding: '0.5rem' }}>{leader.score || 0}</td>
                <td style={{ padding: '0.5rem' }}>{leader.timeTaken || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
