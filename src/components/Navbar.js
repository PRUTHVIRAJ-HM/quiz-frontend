'use client';

import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { BookOpen, LogOut, LayoutDashboard, Trophy, FileText, Home } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useUser();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@10..48,100;10..48,200;10..48,300;10..48,400;10..48,500;10..48,600;10..48,700;10..48,800&display=swap');

        .navbar {
          background: #F5F5EF;
          border-bottom: 2px solid #E8E8E0;
          padding: 0.85rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-family: 'Bricolage Grotesque', sans-serif;
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .navbar-logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          text-decoration: none;
        }

        .navbar-logo-pill {
          background: #1A1A1A;
          color: #F5F5EF;
          display: flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.45rem 1rem;
          border-radius: 999px;
          font-size: 1rem;
          font-weight: 800;
          letter-spacing: -0.3px;
          transition: background 0.18s;
        }

        .navbar-logo-pill:hover {
          background: #333;
        }

        .navbar-logo-icon {
          background: #F5C518;
          border-radius: 50%;
          width: 26px;
          height: 26px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .navbar-links {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          color: #1A1A1A;
          text-decoration: none;
          font-size: 0.875rem;
          font-weight: 600;
          padding: 0.45rem 1rem;
          border-radius: 999px;
          border: 2px solid transparent;
          transition: background 0.15s, border-color 0.15s;
          white-space: nowrap;
        }

        .nav-link:hover {
          background: #E8E8E0;
          border-color: #D8D8D0;
        }

        .nav-user-badge {
          background: #fff;
          border: 2px solid #E8E8E0;
          color: #555;
          font-size: 0.8rem;
          font-weight: 700;
          padding: 0.4rem 0.9rem;
          border-radius: 999px;
          letter-spacing: 0.01em;
        }

        .nav-logout-btn {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          background: #1A1A1A;
          color: #F5F5EF;
          border: none;
          padding: 0.45rem 1.1rem;
          border-radius: 999px;
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: 0.875rem;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.15s, transform 0.1s;
        }

        .nav-logout-btn:hover {
          background: #F5C518;
          color: #1A1A1A;
          transform: scale(1.03);
        }

        .nav-login-btn {
          display: flex;
          align-items: center;
          background: #F5C518;
          color: #1A1A1A;
          text-decoration: none;
          font-size: 0.875rem;
          font-weight: 800;
          padding: 0.5rem 1.4rem;
          border-radius: 999px;
          transition: background 0.15s, transform 0.1s;
        }

        .nav-login-btn:hover {
          background: #e6b800;
          transform: scale(1.03);
        }

        .nav-divider {
          width: 2px;
          height: 20px;
          background: #E0E0D8;
          border-radius: 99px;
          margin: 0 0.25rem;
        }

        @media (max-width: 640px) {
          .navbar {
            padding: 0.75rem 1rem;
          }
          .nav-link span {
            display: none;
          }
          .nav-user-badge {
            display: none;
          }
        }
      `}</style>

      <nav className="navbar">
        {/* Logo */}
        <Link href="/" className="navbar-logo">
          <div className="navbar-logo-pill">
            <div className="navbar-logo-icon">
              <BookOpen size={14} color="#1A1A1A" strokeWidth={2.5} />
            </div>
            Quiz App
          </div>
        </Link>

        {/* Links */}
        <div className="navbar-links">
          {user ? (
            <>
              <Link href="/" className="nav-link">
                <Home size={15} />
                <span>Home</span>
              </Link>

              {user.userRole === 'student' && (
                <>
                  <Link href="/quizzes" className="nav-link">
                    <FileText size={15} />
                    <span>Quizzes</span>
                  </Link>
                  <Link href="/leaderboard" className="nav-link">
                    <Trophy size={15} />
                    <span>Leaderboard</span>
                  </Link>
                </>
              )}

              {user.userRole === 'teacher' && (
                <Link href="/teacher" className="nav-link">
                  <LayoutDashboard size={15} />
                  <span>Dashboard</span>
                </Link>
              )}

              <div className="nav-divider" />

              <span className="nav-user-badge">@{user.userId}</span>

              <button className="nav-logout-btn" onClick={logout}>
                <LogOut size={14} />
                Logout
              </button>
            </>
          ) : (
            <Link href="/login" className="nav-login-btn">
              Login →
            </Link>
          )}
        </div>
      </nav>
    </>
  );
}
