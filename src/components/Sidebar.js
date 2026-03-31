'use client';

import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Award,
  LogOut,
} from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function Sidebar() {
  const { user, logout } = useUser();
  const pathname = usePathname();

  if (!user) return null;

  const teacherMenuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/teacher' },
    { icon: FileText, label: 'Quiz', href: '/teacher/quiz' },
  ];

  const studentMenuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/' },
    { icon: BookOpen, label: 'Quizzes', href: '/quizzes' },
    { icon: Award, label: 'Leaderboard', href: '/leaderboard' },
  ];

  const menuItems = user.userRole === 'teacher' ? teacherMenuItems : studentMenuItems;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@10..48,100;10..48,200;10..48,300;10..48,400;10..48,500;10..48,600;10..48,700;10..48,800&display=swap');

        .sidebar {
          width: 260px;
          min-width: 260px;
          background: #F5F5EF;
          border-right: 2px solid #E8E8E0;
          display: flex;
          flex-direction: column;
          height: 100vh;
          box-sizing: border-box;
          font-family: 'Bricolage Grotesque', sans-serif;
          position: sticky;
          top: 0;
        }

        .sidebar-logo {
          padding: 1.5rem 1.25rem 1.25rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          border-bottom: 2px solid #E8E8E0;
          text-decoration: none;
        }

        .sidebar-logo-pill {
          background: #1A1A1A;
          color: #F5F5EF;
          display: flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.45rem 1rem;
          border-radius: 999px;
          font-size: 0.95rem;
          font-weight: 800;
          letter-spacing: -0.3px;
        }

        .sidebar-logo-icon {
          background: #F5C518;
          border-radius: 50%;
          width: 22px;
          height: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .sidebar-nav {
          flex: 1;
          overflow-y: auto;
          padding: 1.25rem 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
        }

        .sidebar-section-label {
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #999;
          padding: 0 0.5rem;
          margin: 0.5rem 0 0.4rem;
        }

        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.65rem 0.9rem;
          border-radius: 14px;
          text-decoration: none;
          color: #555;
          font-size: 0.9rem;
          font-weight: 600;
          border: 2px solid transparent;
          transition: background 0.15s, color 0.15s, border-color 0.15s;
          cursor: pointer;
        }

        .sidebar-link:hover {
          background: #EEEEE8;
          color: #1A1A1A;
        }

        .sidebar-link.active {
          background: #1A1A1A;
          color: #F5F5EF;
          border-color: #1A1A1A;
        }

        .sidebar-link.active .sidebar-link-icon {
          color: #F5C518;
        }

        .sidebar-link-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 9px;
          background: rgba(0,0,0,0.06);
          flex-shrink: 0;
          transition: background 0.15s;
        }

        .sidebar-link.active .sidebar-link-icon {
          background: rgba(245, 197, 24, 0.18);
        }

        .sidebar-link:hover .sidebar-link-icon {
          background: rgba(0,0,0,0.09);
        }

        .sidebar-footer {
          padding: 1rem;
          border-top: 2px solid #E8E8E0;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .sidebar-user-card {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          padding: 0.6rem 0.75rem;
          background: #fff;
          border: 2px solid #E8E8E0;
          border-radius: 14px;
        }

        .sidebar-user-avatar {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: #F5C518;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.8rem;
          font-weight: 800;
          color: #1A1A1A;
          flex-shrink: 0;
        }

        .sidebar-user-info {
          flex: 1;
          min-width: 0;
        }

        .sidebar-user-name {
          font-size: 0.82rem;
          font-weight: 700;
          color: #1A1A1A;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sidebar-user-role {
          font-size: 0.72rem;
          font-weight: 600;
          color: #999;
          text-transform: capitalize;
        }

        .sidebar-logout-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          width: 100%;
          background: #1A1A1A;
          color: #F5F5EF;
          border: none;
          padding: 0.6rem 1rem;
          border-radius: 999px;
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: 0.875rem;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.15s, transform 0.1s;
        }

        .sidebar-logout-btn:hover {
          background: #F5C518;
          color: #1A1A1A;
          transform: scale(1.02);
        }
      `}</style>

      <aside className="sidebar">
        {/* Logo */}
        <Link href="/" className="sidebar-logo">
          <div className="sidebar-logo-pill">
            <div className="sidebar-logo-icon">
              <BookOpen size={13} color="#1A1A1A" strokeWidth={2.5} />
            </div>
            Quiz App
          </div>
        </Link>

        {/* Nav */}
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Menu</div>
          {menuItems.map((item, idx) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={idx}
                href={item.href}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
              >
                <span className="sidebar-link-icon">
                  <Icon size={16} />
                </span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-user-card">
            <div className="sidebar-user-avatar">
              {user.userId?.[0]?.toUpperCase() ?? 'U'}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user.userId}</div>
              <div className="sidebar-user-role">{user.userRole}</div>
            </div>
          </div>
          <button className="sidebar-logout-btn" onClick={logout}>
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
