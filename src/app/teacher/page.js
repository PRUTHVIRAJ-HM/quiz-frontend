'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { apiFetch, getAuthHeaders } from '@/utils/api';

export default function TeacherPage() {
  const { user } = useUser();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('list');

  const [manualForm, setManualForm] = useState({
    title: '',
    description: '',
    timeLimit: 600,
    questionsToShow: 10,
  });

  const [aiForm, setAiForm] = useState({
    title: '',
    topic: '',
    difficulty: 'medium',
    numberOfQuestions: 10,
  });

  const [creating, setCreating] = useState(false);

  const authHeaders = user ? getAuthHeaders(user.userRole, user.userId) : {};

  async function loadTeacherQuizzes() {
    if (!user || user.userRole !== 'teacher') return;

    try {
      setLoading(true);
      const data = await apiFetch('/api/quiz/teacher', {
        headers: authHeaders,
      });
      setQuizzes(data.quizzes || []);
      setError('');
    } catch (e) {
      setError(e.message || 'Failed to fetch quizzes');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTeacherQuizzes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function handleCreateManualQuiz(e) {
    e.preventDefault();
    if (!manualForm.title.trim()) {
      setError('Title is required');
      return;
    }

    setCreating(true);
    setError('');
    try {
      await apiFetch('/api/quiz', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          title: manualForm.title,
          description: manualForm.description || undefined,
          timeLimit: Number(manualForm.timeLimit),
          questionsToShow: Number(manualForm.questionsToShow),
        }),
      });

      setManualForm({ title: '', description: '', timeLimit: 600, questionsToShow: 10 });
      setTab('list');
      await loadTeacherQuizzes();
    } catch (e) {
      setError(e.message || 'Failed to create quiz');
    } finally {
      setCreating(false);
    }
  }

  async function handleCreateAiQuiz(e) {
    e.preventDefault();
    if (!aiForm.title.trim() || !aiForm.topic.trim()) {
      setError('Title and topic are required');
      return;
    }

    setCreating(true);
    setError('');
    try {
      await apiFetch('/api/quiz/ai-generate', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          title: aiForm.title,
          topic: aiForm.topic,
          difficulty: aiForm.difficulty,
          numberOfQuestions: Number(aiForm.numberOfQuestions),
        }),
      });

      setAiForm({ title: '', topic: '', difficulty: 'medium', numberOfQuestions: 10 });
      setTab('list');
      await loadTeacherQuizzes();
    } catch (e) {
      setError(e.message || 'Failed to generate AI quiz');
    } finally {
      setCreating(false);
    }
  }

  async function handlePublishQuiz(quizId) {
    try {
      setError('');
      await apiFetch(`/api/quiz/${quizId}/publish`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({}),
      });
      await loadTeacherQuizzes();
    } catch (e) {
      setError(e.message || 'Failed to publish quiz');
    }
  }

  async function handleDeleteQuiz(quizId) {
    try {
      setError('');
      await apiFetch(`/api/quiz/${quizId}`, {
        method: 'DELETE',
        headers: authHeaders,
      });
      await loadTeacherQuizzes();
    } catch (e) {
      setError(e.message || 'Failed to delete quiz');
    }
  }

  if (!user) return <div>Please log in first</div>;
  if (user.userRole !== 'teacher') return <div>Access denied. Teachers only.</div>;

  return (
    <div>
      <h1>Teacher Dashboard</h1>

      <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button onClick={() => setTab('list')}>My Quizzes</button>
        <button onClick={() => setTab('create-manual')}>Create Quiz</button>
        <button onClick={() => setTab('create-ai')}>Generate AI Quiz</button>
      </div>

      {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

      {tab === 'list' && (
        <div>
          {loading ? (
            <div>Loading...</div>
          ) : quizzes.length === 0 ? (
            <p>No quizzes yet. Create one first.</p>
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {quizzes.map((quiz) => (
                <div
                  key={quiz._id}
                  style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '8px' }}
                >
                  <h3>{quiz.title}</h3>
                  <p>{quiz.description || 'No description'}</p>
                  <p>Questions: {quiz.totalQuestions}</p>
                  <p>Questions to show: {quiz.questionsToShow}</p>
                  <p>Time limit: {quiz.timeLimit}s</p>
                  <p>Status: {quiz.isPublished ? 'Published' : 'Draft'}</p>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <Link href={`/teacher/quiz/${quiz._id}/manage`}>
                      <button>Manage Questions</button>
                    </Link>
                    <Link href={`/teacher/quiz/${quiz._id}`}>
                      <button>Analytics</button>
                    </Link>
                    {!quiz.isPublished && (
                      <button
                        onClick={() => handlePublishQuiz(quiz._id)}
                        disabled={quiz.totalQuestions === 0}
                        title={quiz.totalQuestions === 0 ? 'Add questions before publishing' : 'Publish quiz'}
                      >
                        Publish
                      </button>
                    )}
                    {!quiz.isPublished && quiz.totalQuestions === 0 && (
                      <span style={{ color: '#b45309', alignSelf: 'center' }}>
                        Add questions before publishing
                      </span>
                    )}
                    <button
                      onClick={() => handleDeleteQuiz(quiz._id)}
                      style={{ background: '#b91c1c', color: '#fff', border: 'none', padding: '0.4rem 0.8rem' }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'create-manual' && (
        <form onSubmit={handleCreateManualQuiz} style={{ display: 'grid', gap: '0.75rem', maxWidth: 520 }}>
          <input
            type="text"
            placeholder="Quiz title"
            value={manualForm.title}
            onChange={(e) => setManualForm((prev) => ({ ...prev, title: e.target.value }))}
          />
          <textarea
            placeholder="Description (optional)"
            value={manualForm.description}
            onChange={(e) => setManualForm((prev) => ({ ...prev, description: e.target.value }))}
          />
          <input
            type="number"
            min="1"
            max="7200"
            value={manualForm.timeLimit}
            onChange={(e) => setManualForm((prev) => ({ ...prev, timeLimit: e.target.value }))}
          />
          <input
            type="number"
            min="1"
            max="100"
            value={manualForm.questionsToShow}
            onChange={(e) => setManualForm((prev) => ({ ...prev, questionsToShow: e.target.value }))}
          />
          <button type="submit" disabled={creating}>{creating ? 'Creating...' : 'Create Quiz'}</button>
        </form>
      )}

      {tab === 'create-ai' && (
        <form onSubmit={handleCreateAiQuiz} style={{ display: 'grid', gap: '0.75rem', maxWidth: 520 }}>
          <input
            type="text"
            placeholder="Quiz title"
            value={aiForm.title}
            onChange={(e) => setAiForm((prev) => ({ ...prev, title: e.target.value }))}
          />
          <input
            type="text"
            placeholder="Topic"
            value={aiForm.topic}
            onChange={(e) => setAiForm((prev) => ({ ...prev, topic: e.target.value }))}
          />
          <select
            value={aiForm.difficulty}
            onChange={(e) => setAiForm((prev) => ({ ...prev, difficulty: e.target.value }))}
          >
            <option value="easy">easy</option>
            <option value="medium">medium</option>
            <option value="hard">hard</option>
          </select>
          <input
            type="number"
            min="1"
            max="50"
            value={aiForm.numberOfQuestions}
            onChange={(e) => setAiForm((prev) => ({ ...prev, numberOfQuestions: e.target.value }))}
          />
          <button type="submit" disabled={creating}>{creating ? 'Generating...' : 'Generate AI Quiz'}</button>
        </form>
      )}
    </div>
  );
}
