'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { apiFetch, getAuthHeaders } from '@/utils/api';

export default function QuizzesPage() {
  const { user } = useUser();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  if (!user) return <div>Please log in first</div>;
  if (loading) return <div>Loading quizzes...</div>;
  if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;

  return (
    <div>
      <h1>Available Quizzes</h1>
      {quizzes.length === 0 ? (
        <p>No quizzes available yet.</p>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {quizzes.map((quiz) => (
            <div
              key={quiz._id}
              style={{
                border: '1px solid #ddd',
                padding: '1rem',
                borderRadius: '8px',
                background: '#f9f9f9',
              }}
            >
              <h3>{quiz.title}</h3>
              <p>{quiz.description}</p>
              <p>Questions: {quiz.totalQuestions} | Time Limit: {quiz.timeLimit} seconds</p>
              <Link href={`/quiz/${quiz._id}`}>
                <button style={{ padding: '0.5rem 1rem', cursor: 'pointer', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px' }}>
                  Start Quiz
                </button>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
