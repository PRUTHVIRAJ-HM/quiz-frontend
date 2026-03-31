'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { apiFetch, getAuthHeaders } from '@/utils/api';

export default function QuizPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [startTime] = useState(Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [autoSubmitted, setAutoSubmitted] = useState(false);
  const submitInProgressRef = useRef(false);

  function formatSeconds(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
  }

  useEffect(() => {
    if (!user) {
      router.push('/');
      return;
    }

    if (!user || user.userRole !== 'student') return;

    const startQuiz = async () => {
      try {
        const data = await apiFetch(`/api/student/quiz/${id}/start`, {
          headers: getAuthHeaders(user.userRole, user.userId),
        });
        setQuiz(data.quiz);
        setQuestions(data.questions || []);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    startQuiz();
  }, [user, id]);

  useEffect(() => {
    if (!quiz || submitted) return;

    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const limit = Number(quiz.timeLimit || 0);
      setElapsedSeconds(elapsed);
      setRemainingSeconds(Math.max(limit - elapsed, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz, submitted, startTime]);

  useEffect(() => {
    if (!quiz || submitted) return;
    if (remainingSeconds > 0) return;
    if (elapsedSeconds === 0) return;

    handleSubmitQuiz(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSeconds, elapsedSeconds, quiz, submitted]);

  async function handleSubmitQuiz(forceSubmit = false) {
    if (!forceSubmit && Object.keys(answers).length !== questions.length) {
      setError('Please answer all questions');
      return;
    }

    if (submitInProgressRef.current) {
      return;
    }

    submitInProgressRef.current = true;

    setLoading(true);
    try {
      const computed = Math.floor((Date.now() - startTime) / 1000);
      const limit = Number(quiz.timeLimit || 0);
      const timeTaken = limit > 0 ? Math.min(computed, limit) : computed;

      const res = await apiFetch(`/api/student/quiz/${id}/submit`, {
        method: 'POST',
        headers: getAuthHeaders(user.userRole, user.userId),
        body: JSON.stringify({
          answers,
          timeTaken,
          studentName: user.name || '',
        }),
      });
      setResult(res);
      setSubmitted(true);
      if (forceSubmit) {
        setAutoSubmitted(true);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      submitInProgressRef.current = false;
    }
  }

  if (!user) return null;

  if (loading) {
    return (
      <div style={{
        width: '100%',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
      }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '1.1rem', fontWeight: '500', color: '#999999', marginBottom: '1rem' }}>
            📖 Loading quiz...
          </p>
          <div style={{
            display: 'inline-block',
            width: '40px',
            height: '40px',
            border: '4px solid #E8E8E0',
            borderTop: '4px solid #FDD835',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        width: '100%',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
      }}>
        <div style={{ maxWidth: '500px', width: '100%' }}>
          <div style={{
            background: '#FEE2E2',
            border: '2px solid #FECACA',
            color: '#DC2626',
            borderRadius: '12px',
            padding: '1.5rem',
            marginBottom: '1.5rem',
          }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', fontWeight: '700' }}>⚠️ Error</h3>
            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.95rem', lineHeight: '1.5' }}>{error}</p>
          </div>
          <button
            onClick={() => router.push('/quizzes')}
            style={{
              width: '100%',
              padding: '0.9rem 1.5rem',
              background: '#1A1A1A',
              color: 'white',
              border: 'none',
              borderRadius: '99px',
              cursor: 'pointer',
              fontWeight: '700',
              fontSize: '1rem',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '0.9';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '1';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            ← Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  if (!quiz || questions.length === 0) {
    return (
      <div style={{
        width: '100%',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
      }}>
        <p style={{ fontSize: '1.1rem', color: '#999999' }}>❌ No questions found</p>
      </div>
    );
  }

  if (submitted && result) {
    const totalPoints = questions.length * 10;
    const percentage = Math.round((result.score / totalPoints) * 100);
    let congrats = '🎉';
    let bgColor = '#ECFDF3';
    let accentColor = '#10b981';

    if (percentage >= 90) {
      congrats = '🏆';
    } else if (percentage >= 70) {
      congrats = '👏';
    } else if (percentage >= 50) {
      congrats = '💪';
      bgColor = '#FFF7ED';
      accentColor = '#FF9800';
    } else {
      congrats = '📚';
      bgColor = '#EFF6FF';
      accentColor = '#2196F3';
    }

    return (
      <div style={{
        width: '100%',
        minHeight: '100vh',
        background: `linear-gradient(135deg, ${bgColor} 0%, #FAFAF8 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
      }}>
        <div style={{
          maxWidth: '500px',
          width: '100%',
          background: 'white',
          borderRadius: '20px',
          padding: '3rem 2rem',
          textAlign: 'center',
          border: `2px solid ${accentColor}`,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
        }}>
          <div style={{
            fontSize: '4rem',
            marginBottom: '1rem',
            animation: 'bounce 0.6s ease-in-out',
          }}>
            {congrats}
          </div>

          <h1 style={{
            fontSize: '2rem',
            fontWeight: '800',
            color: '#1A1A1A',
            margin: '0 0 0.5rem 0',
          }}>
            Quiz Completed!
          </h1>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1rem',
            margin: '2rem 0',
            padding: '1.5rem',
            background: '#F5F5EF',
            borderRadius: '12px',
          }}>
            <div>
              <p style={{ fontSize: '0.9rem', color: '#999999', margin: '0 0 0.5rem 0', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.05em' }}>
                Your Score
              </p>
              <p style={{
                fontSize: '2rem',
                fontWeight: '800',
                color: accentColor,
                margin: 0,
              }}>
                {result.score}/{totalPoints}
              </p>
            </div>
            <div>
              <p style={{ fontSize: '0.9rem', color: '#999999', margin: '0 0 0.5rem 0', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.05em' }}>
                Percentage
              </p>
              <p style={{
                fontSize: '2rem',
                fontWeight: '800',
                color: accentColor,
                margin: 0,
              }}>
                {percentage}%
              </p>
            </div>
          </div>

          <div style={{
            padding: '1rem',
            background: accentColor + '15',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            justifyContent: 'center',
          }}>
            <span>⏱️</span>
            <span style={{ color: '#1A1A1A', fontWeight: '600' }}>
              Time Taken: {formatSeconds(result.timeTaken || 0)}
            </span>
          </div>

          {autoSubmitted && (
            <div style={{
              padding: '1rem',
              background: '#FFE8D6',
              border: '1px solid #FFD0B0',
              borderRadius: '8px',
              marginBottom: '1.5rem',
              color: '#B45309',
              fontWeight: '600',
              fontSize: '0.95rem',
            }}>
              ⏰ Time limit reached. Quiz auto-submitted.
            </div>
          )}

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1rem',
          }}>
            <button
              onClick={() => router.push('/quizzes')}
              style={{
                padding: '0.9rem 1.5rem',
                background: '#E8E8E0',
                color: '#1A1A1A',
                border: 'none',
                borderRadius: '99px',
                cursor: 'pointer',
                fontWeight: '700',
                fontSize: '0.95rem',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#D8D8D0';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#E8E8E0';
              }}
            >
              ← Back
            </button>
            <button
              onClick={() => router.push('/')}
              style={{
                padding: '0.9rem 1.5rem',
                background: accentColor,
                color: 'white',
                border: 'none',
                borderRadius: '99px',
                cursor: 'pointer',
                fontWeight: '700',
                fontSize: '0.95rem',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = `0 4px 16px ${accentColor}40`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              Home →
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const selectedAnswer = answers[currentQuestion._id];
  const isAnswered = !!selectedAnswer;
  const allAnswered = Object.keys(answers).length === questions.length;
  const isLastQuestion = currentIndex === questions.length - 1;
  const progressPercentage = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div style={{
      width: '100%',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
      padding: '2rem 0',
    }}>
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 2rem' }}>
        {/* Header */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '1.5rem',
          marginBottom: '2rem',
          border: '1px solid #E8E8E0',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        }}>
          <h1 style={{
            fontSize: '1.75rem',
            fontWeight: '800',
            color: '#1A1A1A',
            margin: '0 0 1.5rem 0',
          }}>
            📝 {quiz.title}
          </h1>

          {/* Progress Bar */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.75rem',
            }}>
              <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#1A1A1A' }}>
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span style={{
                fontSize: '0.85rem',
                fontWeight: '600',
                color: '#999999',
                background: '#F5F5EF',
                padding: '0.25rem 0.75rem',
                borderRadius: '99px',
              }}>
                {Math.round(progressPercentage)}%
              </span>
            </div>
            <div style={{
              width: '100%',
              height: '8px',
              background: '#E8E8E0',
              borderRadius: '99px',
              overflow: 'hidden',
            }}>
              <div style={{
                height: '100%',
                background: 'linear-gradient(90deg, #FDD835 0%, #10b981 100%)',
                width: `${progressPercentage}%`,
                transition: 'width 0.3s ease',
              }} />
            </div>
          </div>

          {/* Timer Section */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1rem',
          }}>
            <div style={{
              background: '#ECFDF3',
              border: '2px solid #10b981',
              borderRadius: '12px',
              padding: '1rem',
              textAlign: 'center',
            }}>
              <p style={{ fontSize: '0.8rem', color: '#999999', margin: '0 0 0.5rem 0', fontWeight: '600', textTransform: 'uppercase' }}>
                Elapsed
              </p>
              <p style={{ fontSize: '1.5rem', fontWeight: '800', color: '#10b981', margin: 0 }}>
                ✓ {formatSeconds(elapsedSeconds)}
              </p>
            </div>
            <div style={{
              background: remainingSeconds <= 15 ? '#FEE2E2' : '#FFFBF0',
              border: `2px solid ${remainingSeconds <= 15 ? '#DC2626' : '#FDD835'}`,
              borderRadius: '12px',
              padding: '1rem',
              textAlign: 'center',
            }}>
              <p style={{ fontSize: '0.8rem', color: '#999999', margin: '0 0 0.5rem 0', fontWeight: '600', textTransform: 'uppercase' }}>
                Remaining
              </p>
              <p style={{
                fontSize: '1.5rem',
                fontWeight: '800',
                color: remainingSeconds <= 15 ? '#DC2626' : '#FDD835',
                margin: 0,
              }}>
                {remainingSeconds <= 15 ? '⚠️' : '⏱️'} {formatSeconds(remainingSeconds)}
              </p>
            </div>
          </div>
        </div>

        {/* Question Card */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '2rem',
          marginBottom: '2rem',
          border: '1px solid #E8E8E0',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        }}>
          <h2 style={{
            fontSize: '1.4rem',
            fontWeight: '700',
            color: '#1A1A1A',
            margin: '0 0 2rem 0',
            lineHeight: '1.6',
          }}>
            {currentQuestion.questionText}
          </h2>

          {/* Options */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}>
            {currentQuestion.options.map((option, i) => {
              const isSelected = selectedAnswer === option;
              return (
                <label
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    cursor: 'pointer',
                    padding: '1rem',
                    background: isSelected ? '#FFFBF0' : '#F5F5EF',
                    border: `2px solid ${isSelected ? '#FDD835' : '#E8E8E0'}`,
                    borderRadius: '12px',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.borderColor = '#FDD835';
                      e.currentTarget.style.background = '#FFFBF0';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.borderColor = '#E8E8E0';
                      e.currentTarget.style.background = '#F5F5EF';
                    }
                  }}
                >
                  <input
                    type="radio"
                    name={`q_${currentQuestion._id}`}
                    value={option}
                    checked={isSelected}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        [currentQuestion._id]: e.target.value,
                      }))
                    }
                    style={{
                      width: '20px',
                      height: '20px',
                      cursor: 'pointer',
                      accentColor: '#FDD835',
                    }}
                  />
                  <span style={{
                    marginLeft: '1rem',
                    fontSize: '1rem',
                    fontWeight: '500',
                    color: '#1A1A1A',
                  }}>
                    {option}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            background: '#FEE2E2',
            border: '2px solid #FECACA',
            color: '#DC2626',
            borderRadius: '12px',
            padding: '1rem',
            marginBottom: '2rem',
            fontWeight: '600',
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Navigation Buttons */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '1rem',
        }}>
          <button
            onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentIndex === 0}
            style={{
              padding: '1rem',
              background: currentIndex === 0 ? '#E8E8E0' : '#1A1A1A',
              color: currentIndex === 0 ? '#999999' : 'white',
              border: 'none',
              borderRadius: '99px',
              cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
              fontWeight: '700',
              fontSize: '1rem',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              if (currentIndex !== 0) {
                e.currentTarget.style.opacity = '0.9';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }
            }}
            onMouseLeave={(e) => {
              if (currentIndex !== 0) {
                e.currentTarget.style.opacity = '1';
                e.currentTarget.style.transform = 'translateY(0)';
              }
            }}
          >
            ← Previous
          </button>

          {!isLastQuestion ? (
            <button
              onClick={() => setCurrentIndex((prev) => prev + 1)}
              disabled={!isAnswered}
              style={{
                padding: '1rem',
                background: isAnswered ? '#10b981' : '#E8E8E0',
                color: isAnswered ? 'white' : '#999999',
                border: 'none',
                borderRadius: '99px',
                cursor: isAnswered ? 'pointer' : 'not-allowed',
                fontWeight: '700',
                fontSize: '1rem',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                if (isAnswered) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 16px rgba(16, 185, 129, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (isAnswered) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }
              }}
            >
              Next →
            </button>
          ) : (
            <button
              onClick={handleSubmitQuiz}
              disabled={loading || !allAnswered}
              style={{
                padding: '1rem',
                background: allAnswered ? '#EC407A' : '#E8E8E0',
                color: allAnswered ? 'white' : '#999999',
                border: 'none',
                borderRadius: '99px',
                cursor: allAnswered && !loading ? 'pointer' : 'not-allowed',
                fontWeight: '700',
                fontSize: '1rem',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
              }}
              onMouseEnter={(e) => {
                if (allAnswered && !loading) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 16px rgba(236, 64, 122, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (allAnswered && !loading) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }
              }}
            >
              {loading ? (
                <>
                  <span style={{
                    display: 'inline-block',
                    width: '16px',
                    height: '16px',
                    border: '2px solid #EC407A',
                    borderTop: '2px solid white',
                    borderRadius: '50%',
                    animation: 'spin 0.6s linear infinite',
                  }} />
                  Submitting...
                </>
              ) : (
                <>
                  🎯 Submit Quiz
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
      `}</style>
    </div>
  );
}
