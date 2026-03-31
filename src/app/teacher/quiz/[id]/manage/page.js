'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { apiFetch, getAuthHeaders } from '@/utils/api';
import { PlusCircle, Rocket, ArrowLeft, CircleCheck, CircleAlert } from 'lucide-react';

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

  useEffect(() => {
    if (!user) {
      router.push('/');
    }
  }, [user, router]);

  if (!user) return null;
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

  const styles = {
    page: {
      maxWidth: '860px',
      margin: '0 auto',
      width: '100%',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: '1rem',
      marginBottom: '1.5rem',
      borderBottom: '1px solid var(--border-color)',
      paddingBottom: '1rem',
    },
    title: {
      margin: 0,
      fontSize: '1.7rem',
      color: 'var(--text-primary)',
      fontWeight: '700',
    },
    subtitle: {
      margin: '0.4rem 0 0',
      color: 'var(--text-muted)',
      fontSize: '0.95rem',
      lineHeight: '1.5',
    },
    card: {
      background: 'white',
      border: '1px solid var(--border-color)',
      borderRadius: '12px',
      padding: '1.5rem',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
    },
    form: {
      display: 'grid',
      gap: '1rem',
    },
    label: {
      display: 'block',
      marginBottom: '0.45rem',
      fontSize: '0.88rem',
      color: 'var(--text-primary)',
      fontWeight: '600',
    },
    input: {
      width: '100%',
      boxSizing: 'border-box',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: '0.7rem 0.8rem',
      fontSize: '0.93rem',
      fontFamily: 'Bricolage Grotesque, sans-serif',
      color: 'var(--text-primary)',
      outline: 'none',
      background: 'white',
    },
    textarea: {
      minHeight: '100px',
      resize: 'vertical',
    },
    optionsGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '0.8rem',
    },
    twoCol: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '1rem',
    },
    note: {
      marginTop: '0.3rem',
      fontSize: '0.78rem',
      color: 'var(--text-muted)',
    },
    errorBox: {
      background: '#fee2e2',
      border: '1px solid #fecaca',
      color: '#b91c1c',
      borderRadius: '8px',
      padding: '0.75rem 0.9rem',
      marginBottom: '1rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontSize: '0.9rem',
      fontWeight: '500',
    },
    successBox: {
      background: '#ecfdf3',
      border: '1px solid #a7f3d0',
      color: '#047857',
      borderRadius: '8px',
      padding: '0.75rem 0.9rem',
      marginBottom: '1rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontSize: '0.9rem',
      fontWeight: '500',
    },
    actions: {
      display: 'flex',
      gap: '0.75rem',
      justifyContent: 'flex-end',
      marginTop: '0.5rem',
      flexWrap: 'wrap',
    },
    btn: {
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      background: 'white',
      color: 'var(--text-primary)',
      padding: '0.68rem 1rem',
      fontSize: '0.9rem',
      fontWeight: '600',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.45rem',
      fontFamily: 'Bricolage Grotesque, sans-serif',
    },
    primaryBtn: {
      background: 'var(--btn-primary)',
      color: 'white',
      border: '1px solid var(--btn-primary)',
    },
    secondaryBtn: {
      background: '#0b4a6f',
      color: 'white',
      border: '1px solid #0b4a6f',
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Manage Quiz</h1>
          <p style={styles.subtitle}>Add questions, verify answers, and publish when ready.</p>
        </div>
        <button
          type="button"
          onClick={() => router.push('/teacher/quiz')}
          style={styles.btn}
        >
          <ArrowLeft size={16} />
          Back to Quiz List
        </button>
      </div>

      {error && (
        <div style={styles.errorBox}>
          <CircleAlert size={17} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div style={styles.successBox}>
          <CircleCheck size={17} />
          <span>{success}</span>
        </div>
      )}

      <div style={styles.card}>
        <form onSubmit={handleAddQuestion} style={styles.form}>
          <div>
            <label style={styles.label}>Question Text</label>
            <textarea
              placeholder="Type your question here"
              value={question.questionText}
              onChange={(e) => setQuestion((prev) => ({ ...prev, questionText: e.target.value }))}
              style={{ ...styles.input, ...styles.textarea }}
            />
          </div>

          <div>
            <label style={styles.label}>Options</label>
            <div style={styles.optionsGrid}>
              {question.options.map((opt, idx) => (
                <input
                  key={idx}
                  type="text"
                  placeholder={`Option ${idx + 1}`}
                  value={opt}
                  onChange={(e) => updateOption(idx, e.target.value)}
                  style={styles.input}
                />
              ))}
            </div>
          </div>

          <div>
            <label style={styles.label}>Correct Answer</label>
            <input
              type="text"
              placeholder="Must exactly match one of the options"
              value={question.correctAnswer}
              onChange={(e) => setQuestion((prev) => ({ ...prev, correctAnswer: e.target.value }))}
              style={styles.input}
            />
            <div style={styles.note}>Tip: use the same capitalization and spacing as the chosen option.</div>
          </div>

          <div style={styles.twoCol}>
            <div>
              <label style={styles.label}>Difficulty</label>
              <select
                value={question.difficulty}
                onChange={(e) => setQuestion((prev) => ({ ...prev, difficulty: e.target.value }))}
                style={styles.input}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div>
              <label style={styles.label}>Points</label>
              <input
                type="number"
                min="1"
                max="100"
                value={question.points}
                onChange={(e) => setQuestion((prev) => ({ ...prev, points: Number(e.target.value) }))}
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.actions}>
            <button
              type="submit"
              disabled={saving}
              style={{ ...styles.btn, ...styles.primaryBtn, opacity: saving ? 0.65 : 1, cursor: saving ? 'not-allowed' : 'pointer' }}
            >
              <PlusCircle size={16} />
              {saving ? 'Saving...' : 'Add Question'}
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              style={{ ...styles.btn, ...styles.secondaryBtn, opacity: publishing ? 0.65 : 1, cursor: publishing ? 'not-allowed' : 'pointer' }}
            >
              <Rocket size={16} />
              {publishing ? 'Publishing...' : 'Publish Quiz'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
