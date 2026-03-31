'use client';

import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { BookOpen, BarChart3, Users, Zap, ArrowRight, Trophy, Sparkles } from 'lucide-react';
import StudentAnalyticsPanel from '@/components/StudentAnalyticsPanel';

export default function HomePage() {
  const { user } = useUser();
  const displayName = user?.name?.trim() || user?.userId || 'User';

  if (!user) {
    return (
      <div style={{
        width: '100%',
        background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
        minHeight: '100vh',
        padding: '2rem 0',
      }}>
        {/* Hero Section */}
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          padding: '3rem 2rem',
          textAlign: 'center',
          marginBottom: '3rem',
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: '#1A1A1A',
            color: '#FAFAF8',
            padding: '0.5rem 1.2rem',
            borderRadius: '99px',
            marginBottom: '1.5rem',
          }}>
            <Sparkles size={18} color='#FDD835' />
            <span style={{ fontSize: '0.95rem', fontWeight: '800', letterSpacing: '-0.3px' }}>AI Quiz</span>
          </div>
          
          <h1 style={{
            fontSize: '3.5rem',
            fontWeight: '800',
            color: '#1A1A1A',
            marginBottom: '1rem',
            lineHeight: '1.1',
          }}>
            Learn Smarter with AI
          </h1>
          
          <p style={{
            fontSize: '1.25rem',
            color: '#666666',
            marginBottom: '2rem',
            lineHeight: '1.6',
            maxWidth: '600px',
            margin: '0 auto 2rem',
          }}>
            Interactive quizzes, real-time analytics, and competitive learning powered by artificial intelligence.
          </p>

          <Link href="/login" style={{ textDecoration: 'none', display: 'inline-block' }} >
            <button
              style={{
                background: '#FDD835',
                color: '#1A1A1A',
                border: 'none',
                padding: '1rem 2rem',
                borderRadius: '99px',
                fontSize: '1.1rem',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#F5C518';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(253, 216, 53, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#FDD835';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <span>Get Started →</span>
            </button>
          </Link>
        </div>

        {/* Features Grid */}
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          padding: '0 2rem',
          marginBottom: '4rem',
        }}>
          <h2 style={{
            fontSize: '1.75rem',
            fontWeight: '700',
            color: '#1A1A1A',
            marginBottom: '2rem',
            textAlign: 'center',
          }}>
            Why Choose AI Quiz?
          </h2>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '2rem',
          }}>
            {/* Feature 1 */}
            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '2rem',
              border: '1px solid #E8E8E0',
              transition: 'all 0.2s',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.12)';
                e.currentTarget.style.transform = 'translateY(-4px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.08)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{
                width: '56px',
                height: '56px',
                background: '#FDD835',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}>
                <Sparkles size={28} color='#1A1A1A' />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '600', color: '#1A1A1A', marginBottom: '0.75rem' }}>
                AI-Powered Questions
              </h3>
              <p style={{ fontSize: '0.95rem', color: '#999999', lineHeight: '1.5' }}>
                Unique questions generated by advanced AI to enhance learning and prevent cheating
              </p>
            </div>

            {/* Feature 2 */}
            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '2rem',
              border: '1px solid #E8E8E0',
              transition: 'all 0.2s',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.12)';
                e.currentTarget.style.transform = 'translateY(-4px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.08)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{
                width: '56px',
                height: '56px',
                background: '#10b981',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}>
                <BarChart3 size={28} color='white' />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '600', color: '#1A1A1A', marginBottom: '0.75rem' }}>
                Real-Time Analytics
              </h3>
              <p style={{ fontSize: '0.95rem', color: '#999999', lineHeight: '1.5' }}>
                Comprehensive dashboards showing performance metrics and progress tracking
              </p>
            </div>

            {/* Feature 3 */}
            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '2rem',
              border: '1px solid #E8E8E0',
              transition: 'all 0.2s',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.12)';
                e.currentTarget.style.transform = 'translateY(-4px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.08)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{
                width: '56px',
                height: '56px',
                background: '#EC407A',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}>
                <Trophy size={28} color='white' />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '600', color: '#1A1A1A', marginBottom: '0.75rem' }}>
                Leaderboards
              </h3>
              <p style={{ fontSize: '0.95rem', color: '#999999', lineHeight: '1.5' }}>
                Compete with classmates and stay motivated with live rankings and achievements
              </p>
            </div>

            {/* Feature 4 */}
            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '2rem',
              border: '1px solid #E8E8E0',
              transition: 'all 0.2s',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.12)';
                e.currentTarget.style.transform = 'translateY(-4px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.08)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{
                width: '56px',
                height: '56px',
                background: '#2196F3',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}>
                <Users size={28} color='white' />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '600', color: '#1A1A1A', marginBottom: '0.75rem' }}>
                For Teachers
              </h3>
              <p style={{ fontSize: '0.95rem', color: '#999999', lineHeight: '1.5' }}>
                Teacher dashboard to manage quizzes, monitor student progress, and generate reports
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const studentDashboard = user.userRole === 'student' ? (
    <div style={{
      width: '100%',
      background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
      minHeight: '100vh',
      padding: '2rem 0',
    }}>
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '0 2rem',
      }}>
        {/* Welcome Section */}
        <div style={{
          marginBottom: '3rem',
          paddingBottom: '2rem',
          borderBottom: '1px solid #E8E8E0',
        }}>
          <h1 style={{
            fontSize: '2.5rem',
            fontWeight: '800',
            color: '#1A1A1A',
            marginBottom: '0.5rem',
          }}>
            Welcome back, {displayName}! 🎓
          </h1>
          <p style={{
            fontSize: '1.1rem',
            color: '#999999',
            lineHeight: '1.6',
          }}>
            Ready to challenge yourself? Let's keep learning!
          </p>
        </div>

        {/* Quick Actions */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.5rem',
          marginBottom: '3rem',
        }}>
          <Link href="/quizzes" style={{ textDecoration: 'none' }}>
            <button style={{
              width: '100%',
              padding: '1.5rem',
              background: '#FDD835',
              color: '#1A1A1A',
              border: 'none',
              borderRadius: '12px',
              fontSize: '1rem',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              transition: 'all 0.2s',
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#F5C518';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#FDD835';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <BookOpen size={20} />
              <span>Take a Quiz</span>
            </button>
          </Link>

          <Link href="/leaderboard" style={{ textDecoration: 'none' }}>
            <button style={{
              width: '100%',
              padding: '1.5rem',
              background: '#EC407A',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '1rem',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              transition: 'all 0.2s',
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.opacity = '0.9';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.opacity = '1';
              }}
            >
              <Trophy size={20} />
              <span>Leaderboard</span>
            </button>
          </Link>

          <Link href="/" style={{ textDecoration: 'none' }}>
            <button style={{
              width: '100%',
              padding: '1.5rem',
              background: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '1rem',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              transition: 'all 0.2s',
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.opacity = '0.9';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.opacity = '1';
              }}
            >
              <BarChart3 size={20} />
              <span>View Stats</span>
            </button>
          </Link>
        </div>

        {/* Analytics Section */}
        <StudentAnalyticsPanel user={user} />
      </div>
    </div>
  ) : (
    <div style={{
      width: '100%',
      background: 'linear-gradient(135deg, #FAFAF8 0%, #F5F5EF 100%)',
      minHeight: '100vh',
      padding: '2rem 0',
    }}>
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '0 2rem',
      }}>
        {/* Welcome Section */}
        <div style={{
          marginBottom: '3rem',
          paddingBottom: '2rem',
          borderBottom: '1px solid #E8E8E0',
        }}>
          <h1 style={{
            fontSize: '2.5rem',
            fontWeight: '800',
            color: '#1A1A1A',
            marginBottom: '0.5rem',
          }}>
            Welcome back, {displayName}! 👨‍🏫
          </h1>
          <p style={{
            fontSize: '1.1rem',
            color: '#999999',
            lineHeight: '1.6',
          }}>
            Manage your quizzes and track student progress
          </p>
        </div>

        {/* Quick Actions */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.5rem',
          marginBottom: '3rem',
        }}>
          <Link href="/teacher" style={{ textDecoration: 'none' }}>
            <button style={{
              width: '100%',
              padding: '1.5rem',
              background: '#FDD835',
              color: '#1A1A1A',
              border: 'none',
              borderRadius: '12px',
              fontSize: '1rem',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              transition: 'all 0.2s',
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#F5C518';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#FDD835';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <BarChart3 size={20} />
              <span>Dashboard</span>
            </button>
          </Link>

          <Link href="/teacher/quiz" style={{ textDecoration: 'none' }}>
            <button style={{
              width: '100%',
              padding: '1.5rem',
              background: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '1rem',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              transition: 'all 0.2s',
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.opacity = '0.9';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.opacity = '1';
              }}
            >
              <BookOpen size={20} />
              <span>Manage Quizzes</span>
            </button>
          </Link>

          <Link href="/teacher" style={{ textDecoration: 'none' }}>
            <button style={{
              width: '100%',
              padding: '1.5rem',
              background: '#2196F3',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '1rem',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              transition: 'all 0.2s',
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.opacity = '0.9';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.opacity = '1';
              }}
            >
              <Users size={20} />
              <span>View Analytics</span>
            </button>
          </Link>
        </div>
      </div>
    </div>
  );

  return studentDashboard;
}

