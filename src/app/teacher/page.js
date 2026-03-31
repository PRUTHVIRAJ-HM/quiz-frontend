'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { apiFetch, getAuthHeaders } from '@/utils/api';
import { Download, Upload, Edit, Trash2, Plus, Search, MoreVertical, AlertCircle } from 'lucide-react';
import TeacherAnalyticsPanel from '@/components/TeacherAnalyticsPanel';

const getColorForQuiz = (index) => {
  const colors = [
    { bg: '#FAFAF8', border: '#FDD835', icon: '📋', emoji: '✨', accent: '#FDD835' },
    { bg: '#FAFAF8', border: '#10b981', icon: '📚', emoji: '📖', accent: '#10b981' },
    { bg: '#FAFAF8', border: '#EC407A', icon: '🎯', emoji: '🎪', accent: '#EC407A' },
    { bg: '#FAFAF8', border: '#2196F3', icon: '📊', emoji: '💡', accent: '#2196F3' },
    { bg: '#FAFAF8', border: '#FF9800', icon: '🏆', emoji: '⚡', accent: '#FF9800' },
  ];
  return colors[index % colors.length];
};

const getStatusBadge = (quiz) => {
  if (!quiz.isPublished) return { text: 'Pending', color: '#1A1A1A', bg: '#FFE4E1', icon: '⏳' };
  if (quiz.isPublished) return { text: 'Published', color: '#FFFFFF', bg: '#10b981', icon: '✓' };
  return { text: 'Closed', color: '#FFFFFF', bg: '#FF9800', icon: '✕' };
};

const timeLimitOptions = [
  { label: '1 min', value: 60 },
  { label: '2 min', value: 120 },
  { label: '5 min', value: 300 },
  { label: '10 min', value: 600 },
  { label: '15 min', value: 900 },
  { label: '30 min', value: 1800 },
];

export default function TeacherPage({ showAnalytics: initialShowAnalytics = true }) {
  const { user } = useUser();
  const router = useRouter();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createMode, setCreateMode] = useState('manual');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(initialShowAnalytics);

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
  if (user.userRole !== 'teacher') return (
    <div style={{
      padding: '3rem 2rem',
      textAlign: 'center',
      background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
      minHeight: '100vh'
    }}>
      <AlertCircle size={48} style={{ color: '#EC407A', marginBottom: '1rem' }} />
      <h2 style={{ color: '#1A1A1A', fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' }}>Access Denied</h2>
      <p style={{ color: '#666', fontSize: '1rem' }}>Teachers only. Please log in with a teacher account.</p>
    </div>
  );

  const handleToggleAnalytics = () => {
    setShowAnalytics(!showAnalytics);
  };

  if (showAnalytics) {
    return (
      <div style={{ padding: '2rem', background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)', minHeight: '100vh' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '2rem',
          paddingBottom: '1rem',
          borderBottom: '2px solid #FDD835'
        }}>
          <div>
            <h1 style={{
              fontSize: '2rem',
              fontWeight: '800',
              color: '#1A1A1A',
              margin: 0,
              fontFamily: 'Bricolage Grotesque, sans-serif'
            }}>📊 Dashboard Analytics</h1>
            <p style={{ color: '#666', fontSize: '0.95rem', margin: '0.5rem 0 0' }}>View comprehensive quiz performance metrics</p>
          </div>
          <button
            onClick={handleToggleAnalytics}
            style={{
              padding: '0.65rem 1.5rem',
              background: '#FDD835',
              color: '#1A1A1A',
              border: 'none',
              borderRadius: '99px',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: '700',
              transition: 'all 0.2s',
              boxShadow: '0 2px 8px rgba(253, 216, 53, 0.3)'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#F5C518';
              e.target.style.boxShadow = '0 8px 24px rgba(253, 216, 53, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = '#FDD835';
              e.target.style.boxShadow = '0 2px 8px rgba(253, 216, 53, 0.3)';
            }}
          >
            ← Back to Quizzes
          </button>
        </div>

        {error && (
          <div style={{
            background: '#FFE4E1',
            color: '#EC407A',
            padding: '1rem 1.5rem',
            borderRadius: '12px',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            border: '1px solid rgba(236, 64, 122, 0.2)',
            fontWeight: '500'
          }}>
            <AlertCircle size={20} />
            {error}
          </div>
        )}
        <TeacherAnalyticsPanel quizzes={quizzes} user={user} />
      </div>
    );
  }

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
        <div>
          <h1 style={{
            fontSize: '2.2rem',
            fontWeight: '800',
            color: '#1A1A1A',
            margin: 0,
            fontFamily: 'Bricolage Grotesque, sans-serif'
          }}>🎓 Quiz Management</h1>
          <p style={{ color: '#666', fontSize: '0.95rem', margin: '0.5rem 0 0', fontFamily: 'Bricolage Grotesque, sans-serif' }}>Create, manage, and analyze your quizzes</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            onClick={() => setShowAnalytics(true)}
            style={{
              padding: '0.65rem 1.5rem',
              background: '#2196F3',
              color: 'white',
              border: 'none',
              borderRadius: '99px',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: '700',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              boxShadow: '0 2px 8px rgba(33, 150, 243, 0.3)'
            }}
            onMouseEnter={(e) => (e.target.style.boxShadow = '0 8px 24px rgba(33, 150, 243, 0.4)')}
            onMouseLeave={(e) => (e.target.style.boxShadow = '0 2px 8px rgba(33, 150, 243, 0.3)')}
            title="View analytics dashboard"
          >
            📊 Analytics
          </button>
          <button
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.65rem 1.5rem',
              background: '#FDD835',
              color: '#1A1A1A',
              border: 'none',
              borderRadius: '99px',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: '700',
              transition: 'all 0.2s',
              boxShadow: '0 2px 8px rgba(253, 216, 53, 0.3)'
            }}
            onClick={() => setShowCreateForm(!showCreateForm)}
            onMouseEnter={(e) => {
              e.target.style.background = '#F5C518';
              e.target.style.boxShadow = '0 8px 24px rgba(253, 216, 53, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = '#FDD835';
              e.target.style.boxShadow = '0 2px 8px rgba(253, 216, 53, 0.3)';
            }}
          >
            <Plus size={18} />
            {showCreateForm ? 'Hide' : 'Create Quiz'}
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div style={{
          background: '#FFE4E1',
          color: '#EC407A',
          padding: '1rem 1.5rem',
          borderRadius: '12px',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          border: '1px solid rgba(236, 64, 122, 0.2)',
          fontWeight: '500',
          fontFamily: 'Bricolage Grotesque, sans-serif'
        }}>
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {/* Create Form */}
      {showCreateForm && (
        <div style={{
          background: 'white',
          border: '2px solid #FDD835',
          borderRadius: '16px',
          padding: '2rem',
          marginBottom: '2.5rem',
          boxShadow: '0 8px 24px rgba(253, 216, 53, 0.15)'
        }}>
          {/* Mode Selector */}
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid #eee', paddingBottom: '1.5rem' }}>
            <button
              onClick={() => setCreateMode('manual')}
              style={{
                padding: '0.75rem 1.5rem',
                background: createMode === 'manual' ? '#FDD835' : 'white',
                color: createMode === 'manual' ? '#1A1A1A' : '#666',
                border: '2px solid ' + (createMode === 'manual' ? '#FDD835' : '#eee'),
                borderRadius: '99px',
                cursor: 'pointer',
                fontWeight: '700',
                transition: 'all 0.2s',
                fontFamily: 'Bricolage Grotesque, sans-serif'
              }}
            >
              ✍️ Custom Quiz
            </button>
            <button
              onClick={() => setCreateMode('ai')}
              style={{
                padding: '0.75rem 1.5rem',
                background: createMode === 'ai' ? '#10b981' : 'white',
                color: createMode === 'ai' ? 'white' : '#666',
                border: '2px solid ' + (createMode === 'ai' ? '#10b981' : '#eee'),
                borderRadius: '99px',
                cursor: 'pointer',
                fontWeight: '700',
                transition: 'all 0.2s',
                fontFamily: 'Bricolage Grotesque, sans-serif'
              }}
            >
              ✨ AI Quiz
            </button>
          </div>

          {/* Manual Quiz Form */}
          {createMode === 'manual' && (
            <form onSubmit={handleCreateManualQuiz} style={{ display: 'grid', gap: '1.5rem' }}>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.95rem',
                  fontWeight: '700',
                  marginBottom: '0.5rem',
                  color: '#1A1A1A',
                  fontFamily: 'Bricolage Grotesque, sans-serif'
                }}>
                  Quiz Title <span style={{ color: '#EC407A' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter an engaging quiz title..."
                  value={manualForm.title}
                  onChange={(e) => setManualForm((prev) => ({ ...prev, title: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    fontSize: '0.95rem',
                    boxSizing: 'border-box',
                    fontFamily: 'Bricolage Grotesque, sans-serif',
                    transition: 'all 0.2s'
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#FDD835')}
                  onBlur={(e) => (e.target.style.borderColor = '#ddd')}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.95rem',
                  fontWeight: '700',
                  marginBottom: '0.5rem',
                  color: '#1A1A1A',
                  fontFamily: 'Bricolage Grotesque, sans-serif'
                }}>Description</label>
                <textarea
                  placeholder="Add an optional description to help students understand the quiz..."
                  value={manualForm.description}
                  onChange={(e) => setManualForm((prev) => ({ ...prev, description: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    fontSize: '0.95rem',
                    minHeight: '90px',
                    boxSizing: 'border-box',
                    fontFamily: 'Bricolage Grotesque, sans-serif',
                    transition: 'all 0.2s'
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#FDD835')}
                  onBlur={(e) => (e.target.style.borderColor = '#ddd')}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.95rem',
                    fontWeight: '700',
                    marginBottom: '0.5rem',
                    color: '#1A1A1A',
                    fontFamily: 'Bricolage Grotesque, sans-serif'
                  }}>Time Limit</label>
                  <select
                    value={manualForm.timeLimit}
                    onChange={(e) => setManualForm((prev) => ({ ...prev, timeLimit: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      border: '1px solid #ddd',
                      borderRadius: '8px',
                      fontSize: '0.95rem',
                      boxSizing: 'border-box',
                      fontFamily: 'Bricolage Grotesque, sans-serif',
                      cursor: 'pointer'
                    }}
                  >
                    {timeLimitOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.95rem',
                    fontWeight: '700',
                    marginBottom: '0.5rem',
                    color: '#1A1A1A',
                    fontFamily: 'Bricolage Grotesque, sans-serif'
                  }}>Number of Questions</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={manualForm.questionsToShow}
                    onChange={(e) => setManualForm((prev) => ({ ...prev, questionsToShow: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      border: '1px solid #ddd',
                      borderRadius: '8px',
                      fontSize: '0.95rem',
                      boxSizing: 'border-box',
                      fontFamily: 'Bricolage Grotesque, sans-serif'
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={creating}
                style={{
                  padding: '0.85rem 1.5rem',
                  background: '#FDD835',
                  color: '#1A1A1A',
                  border: 'none',
                  borderRadius: '99px',
                  cursor: creating ? 'not-allowed' : 'pointer',
                  fontSize: '0.95rem',
                  fontWeight: '700',
                  transition: 'all 0.2s',
                  opacity: creating ? 0.6 : 1,
                  boxShadow: '0 2px 8px rgba(253, 216, 53, 0.3)',
                  fontFamily: 'Bricolage Grotesque, sans-serif'
                }}
                onMouseEnter={(e) => !creating && (e.target.style.boxShadow = '0 8px 24px rgba(253, 216, 53, 0.4)')}
                onMouseLeave={(e) => !creating && (e.target.style.boxShadow = '0 2px 8px rgba(253, 216, 53, 0.3)')}
              >
                {creating ? '⏳ Creating...' : '✍️ Create Quiz'}
              </button>
            </form>
          )}

          {/* AI Quiz Form */}
          {createMode === 'ai' && (
            <form onSubmit={handleCreateAiQuiz} style={{ display: 'grid', gap: '1.5rem' }}>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.95rem',
                  fontWeight: '700',
                  marginBottom: '0.5rem',
                  color: '#1A1A1A',
                  fontFamily: 'Bricolage Grotesque, sans-serif'
                }}>
                  Quiz Title <span style={{ color: '#EC407A' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter an engaging quiz title..."
                  value={aiForm.title}
                  onChange={(e) => setAiForm((prev) => ({ ...prev, title: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    fontSize: '0.95rem',
                    boxSizing: 'border-box',
                    fontFamily: 'Bricolage Grotesque, sans-serif',
                    transition: 'all 0.2s'
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#10b981')}
                  onBlur={(e) => (e.target.style.borderColor = '#ddd')}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.95rem',
                  fontWeight: '700',
                  marginBottom: '0.5rem',
                  color: '#1A1A1A',
                  fontFamily: 'Bricolage Grotesque, sans-serif'
                }}>
                  Topic <span style={{ color: '#EC407A' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="What topic should the AI quiz cover?..."
                  value={aiForm.topic}
                  onChange={(e) => setAiForm((prev) => ({ ...prev, topic: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    fontSize: '0.95rem',
                    boxSizing: 'border-box',
                    fontFamily: 'Bricolage Grotesque, sans-serif',
                    transition: 'all 0.2s'
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#10b981')}
                  onBlur={(e) => (e.target.style.borderColor = '#ddd')}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.95rem',
                    fontWeight: '700',
                    marginBottom: '0.5rem',
                    color: '#1A1A1A',
                    fontFamily: 'Bricolage Grotesque, sans-serif'
                  }}>Difficulty</label>
                  <select
                    value={aiForm.difficulty}
                    onChange={(e) => setAiForm((prev) => ({ ...prev, difficulty: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      border: '1px solid #ddd',
                      borderRadius: '8px',
                      fontSize: '0.95rem',
                      boxSizing: 'border-box',
                      fontFamily: 'Bricolage Grotesque, sans-serif',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="easy">🎯 Easy</option>
                    <option value="medium">📚 Medium</option>
                    <option value="hard">⚡ Hard</option>
                  </select>
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.95rem',
                    fontWeight: '700',
                    marginBottom: '0.5rem',
                    color: '#1A1A1A',
                    fontFamily: 'Bricolage Grotesque, sans-serif'
                  }}>Time Limit</label>
                  <select
                    value={aiForm.timeLimit}
                    onChange={(e) => setAiForm((prev) => ({ ...prev, timeLimit: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      border: '1px solid #ddd',
                      borderRadius: '8px',
                      fontSize: '0.95rem',
                      boxSizing: 'border-box',
                      fontFamily: 'Bricolage Grotesque, sans-serif',
                      cursor: 'pointer'
                    }}
                  >
                    {timeLimitOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.95rem',
                    fontWeight: '700',
                    marginBottom: '0.5rem',
                    color: '#1A1A1A',
                    fontFamily: 'Bricolage Grotesque, sans-serif'
                  }}># Questions</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={aiForm.numberOfQuestions}
                    onChange={(e) => setAiForm((prev) => ({ ...prev, numberOfQuestions: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      border: '1px solid #ddd',
                      borderRadius: '8px',
                      fontSize: '0.95rem',
                      boxSizing: 'border-box',
                      fontFamily: 'Bricolage Grotesque, sans-serif'
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={creating}
                style={{
                  padding: '0.85rem 1.5rem',
                  background: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '99px',
                  cursor: creating ? 'not-allowed' : 'pointer',
                  fontSize: '0.95rem',
                  fontWeight: '700',
                  transition: 'all 0.2s',
                  opacity: creating ? 0.6 : 1,
                  boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)',
                  fontFamily: 'Bricolage Grotesque, sans-serif'
                }}
                onMouseEnter={(e) => !creating && (e.target.style.boxShadow = '0 8px 24px rgba(16, 185, 129, 0.4)')}
                onMouseLeave={(e) => !creating && (e.target.style.boxShadow = '0 2px 8px rgba(16, 185, 129, 0.3)')}
              >
                {creating ? '⏳ Generating...' : '✨ Generate Quiz'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Quizzes List */}
      <div>
        {loading ? (
          <div style={{
            textAlign: 'center',
            padding: '3rem 2rem',
            background: 'white',
            borderRadius: '16px',
            border: '1px solid #eee'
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
            <p style={{ color: '#666', fontFamily: 'Bricolage Grotesque, sans-serif', fontSize: '1rem' }}>Loading your quizzes...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : quizzes.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '3rem 2rem',
            background: 'white',
            borderRadius: '16px',
            border: '2px dashed #FDD835'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📝</div>
            <h3 style={{ color: '#1A1A1A', fontSize: '1.25rem', fontWeight: '700', margin: '0 0 0.5rem', fontFamily: 'Bricolage Grotesque, sans-serif' }}>No Quizzes Yet</h3>
            <p style={{ color: '#666', fontSize: '0.95rem', fontFamily: 'Bricolage Grotesque, sans-serif' }}>Click "Create Quiz" above to generate your first quiz</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {quizzes.map((quiz, idx) => {
              const colorObj = getColorForQuiz(idx);
              const status = getStatusBadge(quiz);
              return (
                <div
                  key={quiz._id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'auto 1fr auto',
                    gap: '1.5rem',
                    alignItems: 'center',
                    padding: '1.5rem',
                    background: 'white',
                    border: `2px solid ${colorObj.border}`,
                    borderRadius: '12px',
                    transition: 'all 0.2s',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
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
                  {/* Icon */}
                  <div style={{
                    width: '60px',
                    height: '60px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.8rem',
                    background: 'linear-gradient(135deg, ' + colorObj.border + '20 0%, ' + colorObj.border + '10 100%)',
                    borderRadius: '12px',
                    border: `2px solid ${colorObj.border}`,
                  }}>
                    {colorObj.icon}
                  </div>

                  {/* Info */}
                  <div>
                    <div style={{
                      fontSize: '1.1rem',
                      fontWeight: '700',
                      color: '#1A1A1A',
                      marginBottom: '0.5rem',
                      fontFamily: 'Bricolage Grotesque, sans-serif'
                    }}>
                      {quiz.title}
                    </div>
                    <div style={{
                      display: 'flex',
                      gap: '1.5rem',
                      fontSize: '0.9rem',
                      color: '#666',
                      marginBottom: '0.5rem',
                      fontFamily: 'Bricolage Grotesque, sans-serif',
                      flexWrap: 'wrap'
                    }}>
                      <span>📋 {quiz.totalQuestions} questions</span>
                      <span>⏱️ {Math.floor(quiz.timeLimit / 60)}min</span>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        padding: '0.3rem 0.75rem',
                        background: status.bg,
                        color: status.color,
                        borderRadius: '99px',
                        fontSize: '0.85rem',
                        fontWeight: '700'
                      }}>
                        {status.icon} {status.text}
                      </span>
                    </div>
                    {quiz.description && (
                      <p style={{
                        fontSize: '0.85rem',
                        color: '#999',
                        margin: 0,
                        fontFamily: 'Bricolage Grotesque, sans-serif'
                      }}>
                        {quiz.description}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{
                    display: 'flex',
                    gap: '0.75rem',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    justifyContent: 'flex-end'
                  }}>
                    <Link href={`/teacher/quiz/${quiz._id}/manage`} style={{ textDecoration: 'none' }}>
                      <button
                        style={{
                          padding: '0.65rem 1rem',
                          background: colorObj.accent,
                          color: colorObj.accent === '#FDD835' ? '#1A1A1A' : 'white',
                          border: 'none',
                          borderRadius: '99px',
                          cursor: 'pointer',
                          fontSize: '0.85rem',
                          fontWeight: '700',
                          transition: 'all 0.2s',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          fontFamily: 'Bricolage Grotesque, sans-serif',
                          boxShadow: `0 2px 8px ${colorObj.accent}30`
                        }}
                        onMouseEnter={(e) => (e.target.style.boxShadow = `0 8px 24px ${colorObj.accent}40`)}
                        onMouseLeave={(e) => (e.target.style.boxShadow = `0 2px 8px ${colorObj.accent}30`)}
                      >
                        <Edit size={16} />
                        Edit
                      </button>
                    </Link>
                    <Link href={`/teacher/quiz/${quiz._id}`} style={{ textDecoration: 'none' }}>
                      <button
                        style={{
                          padding: '0.65rem 1rem',
                          background: '#2196F3',
                          color: 'white',
                          border: 'none',
                          borderRadius: '99px',
                          cursor: 'pointer',
                          fontSize: '0.85rem',
                          fontWeight: '700',
                          transition: 'all 0.2s',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          fontFamily: 'Bricolage Grotesque, sans-serif',
                          boxShadow: '0 2px 8px rgba(33, 150, 243, 0.3)'
                        }}
                        onMouseEnter={(e) => (e.target.style.boxShadow = '0 8px 24px rgba(33, 150, 243, 0.4)')}
                        onMouseLeave={(e) => (e.target.style.boxShadow = '0 2px 8px rgba(33, 150, 243, 0.3)')}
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
                          padding: '0.65rem 1rem',
                          background: '#10b981',
                          color: 'white',
                          border: 'none',
                          borderRadius: '99px',
                          cursor: quiz.totalQuestions === 0 ? 'not-allowed' : 'pointer',
                          fontSize: '0.85rem',
                          fontWeight: '700',
                          transition: 'all 0.2s',
                          opacity: quiz.totalQuestions === 0 ? 0.5 : 1,
                          fontFamily: 'Bricolage Grotesque, sans-serif',
                          boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
                        }}
                        onMouseEnter={(e) => quiz.totalQuestions > 0 && (e.target.style.boxShadow = '0 8px 24px rgba(16, 185, 129, 0.4)')}
                        onMouseLeave={(e) => quiz.totalQuestions > 0 && (e.target.style.boxShadow = '0 2px 8px rgba(16, 185, 129, 0.3)')}
                      >
                        🚀 Publish
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteQuiz(quiz._id)}
                      style={{
                        padding: '0.65rem 1rem',
                        background: '#FFE4E1',
                        color: '#EC407A',
                        border: '1px solid rgba(236, 64, 122, 0.3)',
                        borderRadius: '99px',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        fontWeight: '700',
                        transition: 'all 0.2s',
                        fontFamily: 'Bricolage Grotesque, sans-serif'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = '#FFCCDD';
                        e.target.style.borderColor = '#EC407A';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = '#FFE4E1';
                        e.target.style.borderColor = 'rgba(236, 64, 122, 0.3)';
                      }}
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


