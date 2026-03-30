'use client';

import { useEffect, useState } from 'react';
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
  const [tabSwitches, setTabSwitches] = useState(0);

  useEffect(() => {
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

    // Track tab switches
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitches((prev) => prev + 1);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [user, id]);

  if (!user) return <div>Please log in first</div>;
  if (loading) return <div>Loading quiz...</div>;
  if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;
  if (!quiz || questions.length === 0) return <div>No questions found</div>;

  if (submitted && result) {
    return (
      <div style={{ textAlign: 'center' }}>
        <h1>Quiz Submitted!</h1>
        <h2>Your Score: {result.score}</h2>
        <p>Time Taken: {result.timeTaken} seconds</p>
        <p>Tab Switches: {result.tabSwitchCount || 0}</p>
        <button onClick={() => router.push('/quizzes')} style={{ padding: '0.75rem 2rem', cursor: 'pointer' }}>
          Back to Quizzes
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const selectedAnswer = answers[currentQuestion._id];

  async function handleSubmitQuiz() {
    if (Object.keys(answers).length !== questions.length) {
      setError('Please answer all questions');
      return;
    }

    setLoading(true);
    try {
      const timeTaken = Math.floor((Date.now() - startTime) / 1000);
      const res = await apiFetch(`/api/student/quiz/${id}/submit`, {
        method: 'POST',
        headers: getAuthHeaders(user.userRole, user.userId),
        body: JSON.stringify({
          answers,
          timeTaken,
          tabSwitchCount: tabSwitches,
        }),
      });
      setResult(res);
      setSubmitted(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>{quiz.title}</h1>
      <div style={{ marginBottom: '2rem', color: '#666' }}>
        Question {currentIndex + 1} of {questions.length}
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
