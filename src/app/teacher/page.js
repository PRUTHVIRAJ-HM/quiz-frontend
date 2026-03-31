'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { apiFetch, getAuthHeaders } from '@/utils/api';
import { Download, Upload, Edit, Trash2, Plus, Search, MoreVertical } from 'lucide-react';
import TeacherAnalyticsPanel from '@/components/TeacherAnalyticsPanel';

const getColorForQuiz = (index) => {
  const colors = [
    { bg: '#fee2e2', color: '#dc2626', name: 'Red' },
    { bg: '#fed7aa', color: '#ea580c', name: 'Orange' },
    { bg: '#dbeafe', color: '#0284c7', name: 'Blue' },
    { bg: '#dcfce7', color: '#22c55e', name: 'Green' },
  ];
  return colors[index % colors.length];
};

const getStatusBadge = (quiz) => {
  if (!quiz.isPublished) return { text: 'Pending', color: '#ef4444', bg: '#fee2e2' };
  if (quiz.isPublished) return { text: 'Published', color: '#10b981', bg: '#dcfce7' };
  return { text: 'Closed', color: '#f97316', bg: '#fed7aa' };
};

const timeLimitOptions = [
  { label: '1 min', value: 60 },
  { label: '2 min', value: 120 },
  { label: '5 min', value: 300 },
  { label: '10 min', value: 600 },
  { label: '15 min', value: 900 },
  { label: '30 min', value: 1800 },
];

export default function TeacherPage({ showAnalytics = true }) {
  const { user } = useUser();
  const router = useRouter();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createMode, setCreateMode] = useState('manual');
  const [showCreateForm, setShowCreateForm] = useState(false);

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
    timeLimit: 600,
    numberOfQuestions: 10,
  });

  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/');
    }
  }, [user, router]);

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
      setShowCreateForm(false);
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
          timeLimit: Number(aiForm.timeLimit),
          numberOfQuestions: Number(aiForm.numberOfQuestions),
        }),
      });

      setAiForm({ title: '', topic: '', difficulty: 'medium', timeLimit: 600, numberOfQuestions: 10 });
      setShowCreateForm(false);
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
    if (window.confirm('Are you sure you want to delete this quiz?')) {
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
  }

  if (!user) return null;
  if (user.userRole !== 'teacher') return <div style={{ padding: '2rem', textAlign: 'center' }}>Access denied. Teachers only.</div>;

  const styles = {
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '2rem',
      paddingBottom: '1rem',
      borderBottom: '1px solid var(--border-color)',
    },
    title: {
      fontSize: '1.75rem',
      fontWeight: '700',
      color: 'var(--text-primary)',
    },
    createButton: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.65rem 1rem',
      background: 'var(--btn-primary)',
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '0.9rem',
      fontWeight: '600',
      transition: 'all 0.2s',
    },
    quizCard: {
      display: 'flex',
      gap: '1rem',
      padding: '1.25rem',
      background: 'white',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      alignItems: 'stretch',
      transition: 'all 0.2s',
    },
    quizIcon: (colorObj) => ({
      width: '60px',
      height: '60px',
      minWidth: '60px',
      background: colorObj.bg,
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: '600',
      fontSize: '1.5rem',
      color: colorObj.color,
    }),
    quizInfo: {
      flex: 1,
    },
    quizTitle: {
      fontSize: '1rem',
      fontWeight: '600',
      color: 'var(--text-primary)',
      marginBottom: '0.25rem',
    },
    quizMeta: {
      display: 'flex',
      gap: '1rem',
      fontSize: '0.85rem',
      color: 'var(--text-muted)',
      alignItems: 'center',
      marginBottom: '0.5rem',
    },
    badge: (status) => ({
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.25rem 0.75rem',
      background: status.bg,
      color: status.color,
      borderRadius: '4px',
      fontSize: '0.8rem',
      fontWeight: '600',
    }),
    quizActions: {
      display: 'flex',
      gap: '0.5rem',
      alignItems: 'center',
    },
    actionButton: (type = 'secondary') => ({
      padding: '0.65rem 1rem',
      background: type === 'primary' ? 'var(--btn-primary)' : 'white',
      color: type === 'primary' ? 'white' : 'var(--text-primary)',
      border: '1px solid ' + (type === 'primary' ? 'transparent' : 'var(--border-color)'),
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '0.85rem',
      fontWeight: '600',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      transition: 'all 0.2s',
    }),
    formContainer: {
      background: '#f8fafc',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: '1.5rem',
      marginBottom: '2rem',
    },
    formTitle: {
      fontSize: '1.1rem',
      fontWeight: '600',
      marginBottom: '1rem',
      color: 'var(--text-primary)',
    },
    formGroup: {
      marginBottom: '1rem',
    },
    label: {
      display: 'block',
      fontSize: '0.9rem',
      fontWeight: '500',
      marginBottom: '0.5rem',
      color: 'var(--text-primary)',
    },
    input: {
      width: '100%',
      padding: '0.65rem 0.75rem',
      border: '1px solid var(--border-color)',
      borderRadius: '6px',
      fontSize: '0.9rem',
      fontFamily: 'Bricolage Grotesque, sans-serif',
      boxSizing: 'border-box',
    },
    errorMessage: {
      background: '#fee2e2',
      color: '#dc2626',
      padding: '0.75rem 1rem',
      borderRadius: '6px',
      marginBottom: '1rem',
      fontSize: '0.9rem',
    },
    loadingMessage: {
      textAlign: 'center',
      padding: '2rem',
      color: 'var(--text-muted)',
    },
    emptyMessage: {
      textAlign: 'center',
      padding: '2rem',
      color: 'var(--text-muted)',
    },
  };

  if (showAnalytics) {
    return (
      <div>
        <div style={styles.header}>
          <h1 style={styles.title}>Dashboard Analytics</h1>
        </div>

        {error && <div style={styles.errorMessage}>{error}</div>}
        <TeacherAnalyticsPanel quizzes={quizzes} user={user} />
      </div>
    );
  }

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.title}>Quiz Management</h1>
        <button
          style={styles.createButton}
          onClick={() => setShowCreateForm(!showCreateForm)}
          onMouseEnter={(e) => (e.target.style.background = '#0e172a')}
          onMouseLeave={(e) => (e.target.style.background = 'var(--btn-primary)')}
        >
          <Plus size={18} />
          {showCreateForm ? 'Hide Options' : 'Create Quiz'}
        </button>
      </div>

      {error && <div style={styles.errorMessage}>{error}</div>}

      {showCreateForm && (
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
            <button
              onClick={() => setCreateMode('manual')}
              style={{
                padding: '0.75rem 1.5rem',
                background: createMode === 'manual' ? 'var(--btn-primary)' : 'white',
                color: createMode === 'manual' ? 'white' : 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              Custom Quiz
            </button>
            <button
              onClick={() => setCreateMode('ai')}
              style={{
                padding: '0.75rem 1.5rem',
                background: createMode === 'ai' ? 'var(--btn-primary)' : 'white',
                color: createMode === 'ai' ? 'white' : 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              AI Quiz
            </button>
          </div>

          {createMode === 'manual' && (
            <form onSubmit={handleCreateManualQuiz} style={styles.formContainer}>
              <h3 style={styles.formTitle}>Create New Quiz</h3>
              <div style={styles.formGroup}>
                <label style={styles.label}>Quiz Title *</label>
                <input
                  type="text"
                  placeholder="Enter quiz title"
                  value={manualForm.title}
                  onChange={(e) => setManualForm((prev) => ({ ...prev, title: e.target.value }))}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Description</label>
                <textarea
                  placeholder="Enter quiz description (optional)"
                  value={manualForm.description}
                  onChange={(e) => setManualForm((prev) => ({ ...prev, description: e.target.value }))}
                  style={{ ...styles.input, minHeight: '100px', fontFamily: 'Bricolage Grotesque, sans-serif' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Time Limit</label>
                  <select
                    value={manualForm.timeLimit}
                    onChange={(e) => setManualForm((prev) => ({ ...prev, timeLimit: e.target.value }))}
                    style={styles.input}
                  >
                    {timeLimitOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Questions to Show</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={manualForm.questionsToShow}
                    onChange={(e) => setManualForm((prev) => ({ ...prev, questionsToShow: e.target.value }))}
                    style={styles.input}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={creating}
                style={{
                  ...styles.actionButton('primary'),
                  width: '100%',
                  padding: '0.75rem',
                  marginTop: '1rem',
                  opacity: creating ? 0.6 : 1,
                }}
                onMouseEnter={(e) => !creating && (e.target.style.background = '#0e172a')}
                onMouseLeave={(e) => !creating && (e.target.style.background = 'var(--btn-primary)')}
              >
                {creating ? 'Creating...' : 'Create Quiz'}
              </button>
            </form>
          )}

          {createMode === 'ai' && (
            <form onSubmit={handleCreateAiQuiz} style={styles.formContainer}>
              <h3 style={styles.formTitle}>Generate AI-Powered Quiz</h3>
              <div style={styles.formGroup}>
                <label style={styles.label}>Quiz Title *</label>
                <input
                  type="text"
                  placeholder="Enter quiz title"
                  value={aiForm.title}
                  onChange={(e) => setAiForm((prev) => ({ ...prev, title: e.target.value }))}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Topic *</label>
                <input
                  type="text"
                  placeholder="Enter the topic to generate questions about"
                  value={aiForm.topic}
                  onChange={(e) => setAiForm((prev) => ({ ...prev, topic: e.target.value }))}
                  style={styles.input}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Difficulty</label>
                  <select
                    value={aiForm.difficulty}
                    onChange={(e) => setAiForm((prev) => ({ ...prev, difficulty: e.target.value }))}
                    style={styles.input}
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Time Limit</label>
                  <select
                    value={aiForm.timeLimit}
                    onChange={(e) => setAiForm((prev) => ({ ...prev, timeLimit: e.target.value }))}
                    style={styles.input}
                  >
                    {timeLimitOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Number of Questions</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={aiForm.numberOfQuestions}
                    onChange={(e) => setAiForm((prev) => ({ ...prev, numberOfQuestions: e.target.value }))}
                    style={styles.input}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={creating}
                style={{
                  ...styles.actionButton('primary'),
                  width: '100%',
                  padding: '0.75rem',
                  marginTop: '1rem',
                  opacity: creating ? 0.6 : 1,
                }}
                onMouseEnter={(e) => !creating && (e.target.style.background = '#0e172a')}
                onMouseLeave={(e) => !creating && (e.target.style.background = 'var(--btn-primary)')}
              >
                {creating ? 'Generating...' : 'Generate Quiz'}
              </button>
            </form>
          )}
        </div>
      )}

      <div>
        {loading ? (
          <div style={styles.loadingMessage}>Loading quizzes...</div>
        ) : quizzes.length === 0 ? (
          <div style={styles.emptyMessage}>
            <p>No quizzes yet. Create your first quiz to get started.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {quizzes.map((quiz, idx) => {
              const colorObj = getColorForQuiz(idx);
              const status = getStatusBadge(quiz);
              return (
                <div key={quiz._id} style={styles.quizCard}
                  onMouseEnter={(e) => (e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)')}
                  onMouseLeave={(e) => (e.currentTarget.style.boxShadow = 'none')}
                >
                  <div style={styles.quizIcon(colorObj)}>
                    📋
                  </div>
                  <div style={styles.quizInfo}>
                    <div style={styles.quizTitle}>{quiz.title}</div>
                    <div style={styles.quizMeta}>
                      <span>📄 {quiz.totalQuestions} questions</span>
                      <span>⏱️ {quiz.timeLimit}s</span>
                      <div style={styles.badge(status)}>
                        {status.text}
                      </div>
                    </div>
                    {quiz.description && (
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                        {quiz.description}
                      </div>
                    )}
                  </div>
                  <div style={styles.quizActions}>
                    <Link href={`/teacher/quiz/${quiz._id}/manage`} style={{ textDecoration: 'none' }}>
                      <button
                        style={styles.actionButton('secondary')}
                        onMouseEnter={(e) => (e.target.style.background = '#f1f5f9')}
                        onMouseLeave={(e) => (e.target.style.background = 'white')}
                      >
                        <Edit size={16} />
                        Manage
                      </button>
                    </Link>
                    <Link href={`/teacher/quiz/${quiz._id}`} style={{ textDecoration: 'none' }}>
                      <button
                        style={styles.actionButton('secondary')}
                        onMouseEnter={(e) => (e.target.style.background = '#f1f5f9')}
                        onMouseLeave={(e) => (e.target.style.background = 'white')}
                      >
                        <Upload size={16} />
                        Analytics
                      </button>
                    </Link>
                    {!quiz.isPublished && (
                      <button
                        onClick={() => handlePublishQuiz(quiz._id)}
                        disabled={quiz.totalQuestions === 0}
                        style={{
                          ...styles.actionButton('primary'),
                          opacity: quiz.totalQuestions === 0 ? 0.5 : 1,
                          cursor: quiz.totalQuestions === 0 ? 'not-allowed' : 'pointer',
                        }}
                        onMouseEnter={(e) => quiz.totalQuestions > 0 && (e.target.style.background = '#0e172a')}
                        onMouseLeave={(e) => quiz.totalQuestions > 0 && (e.target.style.background = 'var(--btn-primary)')}
                      >
                        Publish
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteQuiz(quiz._id)}
                      style={{
                        ...styles.actionButton('secondary'),
                        color: '#dc2626',
                        borderColor: '#fecaca',
                      }}
                      onMouseEnter={(e) => (e.target.style.background = '#fee2e2')}
                      onMouseLeave={(e) => (e.target.style.background = 'white')}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

