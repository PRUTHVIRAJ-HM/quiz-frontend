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

  if (!user) return null;
  if (loading) return <div>Loading quiz...</div>;
  if (error) {
    return (
      <div style={{ padding: '2rem', maxWidth: '620px', margin: '0 auto' }}>
        <div style={{
          background: '#fee2e2',
          color: '#b91c1c',
          border: '1px solid #fecaca',
          borderRadius: '8px',
          padding: '1rem',
          marginBottom: '1rem',
        }}>
          Error: {error}
        </div>
        <button
          onClick={() => router.push('/quizzes')}
          style={{
            padding: '0.7rem 1rem',
            background: 'var(--btn-primary)',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
          }}
        >
          Back to Quizzes
        </button>
      </div>
    );
  }
  if (!quiz || questions.length === 0) return <div>No questions found</div>;

  if (submitted && result) {
    return (
      <div style={{ maxWidth: '560px', margin: '2rem auto', textAlign: 'center', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '2rem', background: 'white' }}>
        <h1 style={{ marginTop: 0, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Quiz Submitted!</h1>
        <h2 style={{ marginTop: 0, marginBottom: '1rem', color: 'var(--text-primary)' }}>Your Score: {result.score}</h2>
        <p style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>Time Taken: {formatSeconds(result.timeTaken || 0)}</p>
        {autoSubmitted && (
          <p style={{ marginTop: '-0.5rem', marginBottom: '1.2rem', color: '#b45309', fontWeight: '600' }}>
            Time limit reached. Quiz auto-submitted.
          </p>
        )}
        <button
          onClick={() => router.push('/quizzes')}
          style={{
            padding: '0.75rem 1.25rem',
            borderRadius: '8px',
            border: 'none',
            background: 'var(--btn-primary)',
            color: 'white',
            fontWeight: '600',
            cursor: 'pointer',
            fontFamily: 'Bricolage Grotesque, sans-serif',
          }}
        >
          Back to Quizzes
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const selectedAnswer = answers[currentQuestion._id];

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

  return (
    <div>
      <h1>{quiz.title}</h1>
      <div style={{ marginBottom: '2rem', color: '#666' }}>
        Question {currentIndex + 1} of {questions.length}
      </div>
      <div style={{ marginBottom: '1rem', color: 'var(--text-primary)', fontWeight: '600' }}>
        Time Elapsed: {formatSeconds(elapsedSeconds)}
      </div>
      <div style={{ marginBottom: '1rem', color: remainingSeconds <= 15 ? '#b91c1c' : 'var(--text-primary)', fontWeight: '600' }}>
        Time Remaining: {formatSeconds(remainingSeconds)}
      </div>

      <div style={{ margniBottom: '2rem', padding: '1rem', background: '#f9f9f9', borderRadius: '8px' }}>
        <h3>{currentQuestion.questionText}</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
          {currentQuestion.options.map((option, i) => (
            <label key={i} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
              <input
                type="radio"
                name={`q_${currentQuestion._id}`}
                value={option}
                checked={selectedAnswer === option}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [currentQuestion._id]: e.target.value }))}
              />
              <span style={{ marginLeft: '0.5rem' }}>{option}</span>
            </label>
          ))}
        </div>
      </div>

      {error && <div style={{ color: 'red', marginBottom: '1rem' }}>Error: {error}</div>}

      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'space-between' }}>
        <button
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          disabled={currentIndex === 0}
          style={{ padding: '0.75rem 1rem', cursor: currentIndex === 0 ? 'not-allowed' : 'pointer' }}
        >
          Previous
        </button>

        {currentIndex < questions.length - 1 ? (
          <button
            onClick={() => setCurrentIndex((prev) => prev + 1)}
            disabled={!selectedAnswer}
            style={{ padding: '0.75rem 1rem', cursor: !selectedAnswer ? 'not-allowed' : 'pointer' }}
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleSubmitQuiz}
            disabled={loading || Object.keys(answers).length !== questions.length}
            style={{
              padding: '0.75rem 1rem',
              background: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            {loading ? 'Submitting...' : 'Submit Quiz'}
          </button>
        )}
      </div>
    </div>
  );
}
