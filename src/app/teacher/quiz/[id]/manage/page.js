'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { apiFetch, getAuthHeaders } from '@/utils/api';
import { PlusCircle, Rocket, ArrowLeft, CircleCheck, CircleAlert } from 'lucide-react';
import Link from 'next/link';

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
      setSuccess('âœ“ Question added successfully.');
      setTimeout(() => setSuccess(''), 3000);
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
      setSuccess('Quiz published successfully!');
      setTimeout(() => router.push('/teacher'), 2000);
    } catch (e) {
      setError(e.message || 'Failed to publish quiz');
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div style={{
      maxWidth: '900px',
      margin: '0 auto',
      padding: '2rem',
      background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
      minHeight: '100vh'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '2.5rem',
        paddingBottom: '1.5rem',
        borderBottom: '2px solid #FDD835'
      }}>
        <div>
          <h1 style={{
            margin: 0,
            fontSize: '2rem',
            color: '#1A1A1A',
            fontWeight: '800',
            fontFamily: 'Bricolage Grotesque, sans-serif'
          }}>Manage Quiz</h1>
          <p style={{
            margin: '0.5rem 0 0',
            color: '#666',
            fontSize: '0.95rem',
            fontFamily: 'Bricolage Grotesque, sans-serif'
          }}>Add questions, set answers, and publish when ready</p>
        </div>
        <Link href="/teacher" style={{ textDecoration: 'none' }}>
          <button
            type="button"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.65rem 1.5rem',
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
            Back to Quizzes
          </button>
        </Link>
      </div>

      {/* Error & Success Messages */}
      {error && (
        <div style={{
          background: '#FFE4E1',
          border: '1px solid rgba(236, 64, 122, 0.2)',
          color: '#EC407A',
          padding: '1rem 1.5rem',
          borderRadius: '12px',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          fontSize: '0.95rem',
          fontWeight: '600',
          fontFamily: 'Bricolage Grotesque, sans-serif',
          animation: 'slideDown 0.2s ease'
        }}>
          <CircleAlert size={20} />
          {error}
          <style>{`@keyframes slideDown { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </div>
      )}

      {success && (
        <div style={{
          background: '#ECFDF3',
          border: '1px solid rgba(16, 185, 129, 0.2)',
          color: '#10b981',
          padding: '1rem 1.5rem',
          borderRadius: '12px',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          fontSize: '0.95rem',
          fontWeight: '600',
          fontFamily: 'Bricolage Grotesque, sans-serif',
          animation: 'slideDown 0.2s ease'
        }}>
          <CircleCheck size={20} />
          {success}
          <style>{`@keyframes slideDown { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </div>
      )}

      {/* Question Form Card */}
      <div style={{
        background: 'white',
        border: '2px solid #FDD835',
        borderRadius: '16px',
        padding: '2rem',
        boxShadow: '0 8px 24px rgba(253, 216, 53, 0.15)'
      }}>
        <form onSubmit={handleAddQuestion} style={{ display: 'grid', gap: '1.5rem' }}>
          {/* Question Text */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '0.95rem',
              fontWeight: '700',
              marginBottom: '0.5rem',
              color: '#1A1A1A',
              fontFamily: 'Bricolage Grotesque, sans-serif'
            }}>
              Question Text <span style={{ color: '#EC407A' }}>*</span>
            </label>
            <textarea
              placeholder="Type your question here..."
              value={question.questionText}
              onChange={(e) => setQuestion((prev) => ({ ...prev, questionText: e.target.value }))}
              style={{
                width: '100%',
                padding: '0.85rem 1rem',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '0.95rem',
                minHeight: '100px',
                resize: 'vertical',
                boxSizing: 'border-box',
                fontFamily: 'Bricolage Grotesque, sans-serif',
                transition: 'all 0.2s'
              }}
              onFocus={(e) => (e.target.style.borderColor = '#FDD835')}
              onBlur={(e) => (e.target.style.borderColor = '#ddd')}
            />
          </div>

          {/* Options Grid */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '0.95rem',
              fontWeight: '700',
              marginBottom: '0.75rem',
              color: '#1A1A1A',
              fontFamily: 'Bricolage Grotesque, sans-serif'
            }}>
              Answer Options <span style={{ color: '#EC407A' }}>*</span>
            </label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem'
            }}>
              {question.options.map((opt, idx) => (
                <div key={idx}>
                  <input
                    type="text"
                    placeholder={`Option ${idx + 1}`}
                    value={opt}
                    onChange={(e) => updateOption(idx, e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.85rem 1rem',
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
              ))}
            </div>
          </div>

          {/* Correct Answer */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '0.95rem',
              fontWeight: '700',
              marginBottom: '0.5rem',
              color: '#1A1A1A',
              fontFamily: 'Bricolage Grotesque, sans-serif'
            }}>
              Correct Answer <span style={{ color: '#EC407A' }}>*</span>
            </label>
            <input
              type="text"
              placeholder="Must exactly match one of the options above"
              value={question.correctAnswer}
              onChange={(e) => setQuestion((prev) => ({ ...prev, correctAnswer: e.target.value }))}
              style={{
                width: '100%',
                padding: '0.85rem 1rem',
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
            <p style={{
              margin: '0.4rem 0 0',
              fontSize: '0.85rem',
              color: '#999',
              fontFamily: 'Bricolage Grotesque, sans-serif'
            }}>
              Use exact capitalization and spacing to match your option
            </p>
          </div>

          {/* Difficulty & Points */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1rem'
          }}>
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
                value={question.difficulty}
                onChange={(e) => setQuestion((prev) => ({ ...prev, difficulty: e.target.value }))}
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  boxSizing: 'border-box',
                  fontFamily: 'Bricolage Grotesque, sans-serif',
                  cursor: 'pointer'
                }}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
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
              }}>Points</label>
              <input
                type="number"
                min="1"
                max="100"
                value={question.points}
                onChange={(e) => setQuestion((prev) => ({ ...prev, points: Number(e.target.value) }))}
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  boxSizing: 'border-box',
                  fontFamily: 'Bricolage Grotesque, sans-serif'
                }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            gap: '0.75rem',
            justifyContent: 'flex-end',
            paddingTop: '1rem',
            flexWrap: 'wrap'
          }}>
            <button
              type="submit"
              disabled={saving}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.85rem 1.5rem',
                background: '#FDD835',
                color: '#1A1A1A',
                border: 'none',
                borderRadius: '99px',
                cursor: saving ? 'not-allowed' : 'pointer',
                fontSize: '0.95rem',
                fontWeight: '700',
                transition: 'all 0.2s',
                opacity: saving ? 0.6 : 1,
                fontFamily: 'Bricolage Grotesque, sans-serif',
                boxShadow: '0 2px 8px rgba(253, 216, 53, 0.3)'
              }}
              onMouseEnter={(e) => !saving && (e.target.style.boxShadow = '0 8px 24px rgba(253, 216, 53, 0.4)')}
              onMouseLeave={(e) => !saving && (e.target.style.boxShadow = '0 2px 8px rgba(253, 216, 53, 0.3)')}
            >
              <PlusCircle size={18} />
              {saving ? 'Saving...' : 'Add Question'}
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.85rem 1.5rem',
                background: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '99px',
                cursor: publishing ? 'not-allowed' : 'pointer',
                fontSize: '0.95rem',
                fontWeight: '700',
                transition: 'all 0.2s',
                opacity: publishing ? 0.6 : 1,
                fontFamily: 'Bricolage Grotesque, sans-serif',
                boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
              }}
              onMouseEnter={(e) => !publishing && (e.target.style.boxShadow = '0 8px 24px rgba(16, 185, 129, 0.4)')}
              onMouseLeave={(e) => !publishing && (e.target.style.boxShadow = '0 2px 8px rgba(16, 185, 129, 0.3)')}
            >
              <Rocket size={18} />
              {publishing ? 'Publishing...' : 'ðŸš€ Publish Quiz'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
