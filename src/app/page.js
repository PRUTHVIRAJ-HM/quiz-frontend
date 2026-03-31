'use client';

import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { BookOpen, BarChart3, Users, Zap } from 'lucide-react';
import StudentAnalyticsPanel from '@/components/StudentAnalyticsPanel';

export default function HomePage() {
  const { user } = useUser();
  const displayName = user?.name?.trim() || user?.userId || 'User';

  const styles = {
    container: {
      maxWidth: '1400px',
      margin: '0 auto',
      width: '100%',
    },
    header: {
      marginBottom: '3rem',
      paddingBottom: '2rem',
      borderBottom: '1px solid var(--border-color)',
    },
    welcome: {
      fontSize: '2rem',
      fontWeight: '700',
      color: 'var(--text-primary)',
      marginBottom: '0.5rem',
    },
    subtitle: {
      fontSize: '1rem',
      color: 'var(--text-muted)',
      marginBottom: '1.5rem',
    },
    dashboardSection: {
      marginBottom: '3rem',
    },
    sectionTitle: {
      fontSize: '1.3rem',
      fontWeight: '600',
      color: 'var(--text-primary)',
      marginBottom: '2rem',
    },
    cardGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
      gap: '2rem',
      marginBottom: '2rem',
    },
    card: {
      background: 'white',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: '2rem',
      transition: 'all 0.3s',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
    },
    cardIcon: {
      width: '56px',
      height: '56px',
      background: '#dbeafe',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '1rem',
      fontSize: '1.5rem',
    },
    cardTitle: {
      fontSize: '1.15rem',
      fontWeight: '600',
      color: 'var(--text-primary)',
      marginBottom: '0.75rem',
    },
    cardDescription: {
      fontSize: '0.9rem',
      color: 'var(--text-muted)',
      marginBottom: '1.5rem',
      lineHeight: '1.5',
    },
    button: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '0.5rem',
      padding: '0.75rem 1.5rem',
      background: 'var(--btn-primary)',
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      fontWeight: '600',
      fontSize: '0.95rem',
      transition: 'all 0.2s',
      textDecoration: 'none',
      fontFamily: 'Bricolage Grotesque, sans-serif',
    },
    loginPrompt: {
      textAlign: 'center',
      padding: '4rem 2rem',
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      borderRadius: '12px',
      marginBottom: '3rem',
      border: '1px solid var(--border-color)',
    },
    loginTitle: {
      fontSize: '1.75rem',
      fontWeight: '700',
      color: 'var(--text-primary)',
      marginBottom: '1rem',
    },
    loginDescription: {
      fontSize: '1rem',
      color: 'var(--text-muted)',
      marginBottom: '2rem',
      maxWidth: '500px',
      margin: '0 auto 2rem',
    },
  };

  if (!user) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '1rem' }}>
            Welcome to Nuexus
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
            An intelligent learning platform powered by AI
          </p>
        </div>

        <div style={styles.loginPrompt}>
          <h2 style={styles.loginTitle}>Get Started Today</h2>
          <p style={styles.loginDescription}>
            Sign in to access your personalized quizzes and track your progress
          </p>
          <Link href="/login" style={{ textDecoration: 'none', display: 'inline-block' }}>
            <button
              style={styles.button}
              onMouseEnter={(e) => (e.target.style.background = '#0e172a')}
              onMouseLeave={(e) => (e.target.style.background = 'var(--btn-primary)')}
            >
              <span>Sign In to Continue</span>
            </button>
          </Link>
        </div>

        <div style={styles.dashboardSection}>
          <h2 style={styles.sectionTitle}>Features</h2>
          <div style={styles.cardGrid}>
            <div
              style={styles.card}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ ...styles.cardIcon, background: '#dbeafe' }}>
                <BookOpen size={24} color="#0284c7" />
              </div>
              <h3 style={styles.cardTitle}>Interactive Quizzes</h3>
              <p style={styles.cardDescription}>
                Take engaging quizzes designed by your teachers
              </p>
            </div>

            <div
              style={styles.card}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ ...styles.cardIcon, background: '#dcfce7' }}>
                <Zap size={24} color="#22c55e" />
              </div>
              <h3 style={styles.cardTitle}>AI-Generated Questions</h3>
              <p style={styles.cardDescription}>
                Get unique questions generated by advanced AI
              </p>
            </div>

            <div
              style={styles.card}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ ...styles.cardIcon, background: '#fed7aa' }}>
                <BarChart3 size={24} color="#ea580c" />
              </div>
              <h3 style={styles.cardTitle}>Track Progress</h3>
              <p style={styles.cardDescription}>
                Monitor your performance over time
              </p>
            </div>

            <div
              style={styles.card}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ ...styles.cardIcon, background: '#fee2e2' }}>
                <Users size={24} color="#dc2626" />
              </div>
              <h3 style={styles.cardTitle}>Leaderboard</h3>
              <p style={styles.cardDescription}>
                Compete with your classmates
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const studentDashboard = user.userRole === 'student' ? (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.welcome}>Welcome back, {displayName}!</h1>
        <p style={styles.subtitle}>Ready to take some quizzes?</p>
      </div>

      <StudentAnalyticsPanel user={user} />

      <div style={styles.dashboardSection}>
        <h2 style={styles.sectionTitle}>Quick Actions</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
          <Link href="/quizzes" style={{ textDecoration: 'none' }}>
            <button
              style={{
                ...styles.button,
                width: '100%',
                justifyContent: 'center',
                padding: '1.25rem 1.5rem',
                fontSize: '1rem',
              }}
              onMouseEnter={(e) => (e.target.style.background = '#0e172a')}
              onMouseLeave={(e) => (e.target.style.background = 'var(--btn-primary)')}
            >
              <BookOpen size={20} />
              Take a Quiz
            </button>
          </Link>
          <Link href="/leaderboard" style={{ textDecoration: 'none' }}>
            <button
              style={{
                ...styles.button,
                width: '100%',
                justifyContent: 'center',
                padding: '1.25rem 1.5rem',
                fontSize: '1rem',
              }}
              onMouseEnter={(e) => (e.target.style.background = '#0e172a')}
              onMouseLeave={(e) => (e.target.style.background = 'var(--btn-primary)')}
            >
              <Users size={20} />
              View Leaderboard
            </button>
          </Link>
        </div>
      </div>
    </div>
  ) : (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.welcome}>Welcome back, {displayName}!</h1>
        <p style={styles.subtitle}>Manage your quizzes and track student progress</p>
      </div>

      <div style={styles.dashboardSection}>
        <h2 style={styles.sectionTitle}>Quick Actions</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
          <Link href="/teacher" style={{ textDecoration: 'none' }}>
            <button
              style={{
                ...styles.button,
                width: '100%',
                justifyContent: 'center',
                padding: '1.25rem 1.5rem',
                fontSize: '1rem',
              }}
              onMouseEnter={(e) => (e.target.style.background = '#0e172a')}
              onMouseLeave={(e) => (e.target.style.background = 'var(--btn-primary)')}
            >
              <BookOpen size={20} />
              Go to Dashboard
            </button>
          </Link>
        </div>
      </div>
    </div>
  );

  return studentDashboard;
}
