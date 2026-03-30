'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { apiFetch, getAuthHeaders } from '@/utils/api';

const emptyQuestion = {
  questionText: '',
  options: ['', '', '', ''],
  correctAnswer: '',
  difficulty: 'medium',
  points: 1,
};

export default function ManageQuizPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const [question, setQuestion] = useState(emptyQuestion);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!user) return <div>Please log in first</div>;
  if (user.userRole !== 'teacher') return <div>Access denied. Teachers only.</div>;

  const authHeaders = getAuthHeaders(user.userRole, user.userId);

  function updateOption(index, value) {
    setQuestion((prev) => {
      const next = [...prev.options];
      next[index] = value;
      return { ...prev, options: next };
    });
  }

  async function handleAddQuestion(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const hasEmptyOption = question.options.some((opt) => !opt.trim());
    if (!question.questionText.trim() || hasEmptyOption || !question.correctAnswer.trim()) {
      setError('Fill question, all 4 options, and correct answer.');
      return;
    }

    setSaving(true);
    try {
      await apiFetch(`/api/quiz/${id}/questions`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ questions: [question] }),
      });

      setQuestion(emptyQuestion);
      setSuccess('Question added successfully.');
    } catch (e) {
      setError(e.message || 'Failed to add question');
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish() {
    setPublishing(true);
    setError('');
    setSuccess('');
    try {
      await apiFetch(`/api/quiz/${id}/publish`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({}),
      });
      setSuccess('Quiz published successfully.');
      router.push('/teacher');
    } catch (e) {
      setError(e.message || 'Failed to publish quiz');
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div style={{ maxWidth: 760 }}>
      <h1>Manage Quiz</h1>
      <p>Add questions, then publish.</p>

      {error && <div style={{ color: 'red', marginBottom: '0.75rem' }}>{error}</div>}
      {success && <div style={{ color: 'green', marginBottom: '0.75rem' }}>{success}</div>}

      <form onSubmit={handleAddQuestion} style={{ display: 'grid', gap: '0.75rem' }}>
        <textarea
          placeholder="Question text"
          value={question.questionText}
          onChange={(e) => setQuestion((prev) => ({ ...prev, questionText: e.target.value }))}
        />

        {question.options.map((opt, idx) => (
          <input
            key={idx}
            type="text"
            placeholder={`Option ${idx + 1}`}
            value={opt}
            onChange={(e) => updateOption(idx, e.target.value)}
          />
        ))}

        <input
          type="text"
          placeholder="Correct answer (must match one option exactly)"
          value={question.correctAnswer}
          onChange={(e) => setQuestion((prev) => ({ ...prev, correctAnswer: e.target.value }))}
        />

        <select
          value={question.difficulty}
          onChange={(e) => setQuestion((prev) => ({ ...prev, difficulty: e.target.value }))}
        >
          <option value="easy">easy</option>
          <option value="medium">medium</option>
          <option value="hard">hard</option>
        </select>

        <input
          type="number"
          min="1"
          max="100"
          value={question.points}
          onChange={(e) => setQuestion((prev) => ({ ...prev, points: Number(e.target.value) }))}
        />

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Add Question'}</button>
          <button type="button" onClick={handlePublish} disabled={publishing}>
            {publishing ? 'Publishing...' : 'Publish Quiz'}
          </button>
        </div>
      </form>
    </div>
  );
}
