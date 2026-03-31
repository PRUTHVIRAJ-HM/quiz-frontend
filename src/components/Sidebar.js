'use client';

import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Award,
} from 'lucide-react';

export default function Sidebar() {
  const { user, logout } = useUser();

  const menuStyles = {
    sidebar: {
      width: '280px',
      background: 'var(--sidebar-bg)',
      borderRight: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      boxSizing: 'border-box',
      zIndex: 1000,
    },
    logo: {
      padding: '1.5rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontWeight: 600,
      fontSize: '1.1rem',
      borderBottom: '1px solid var(--border-color)',
    },
    menuContainer: {
      flex: 1,
      overflowY: 'auto',
      padding: '1rem 0',
    },
    menuItem: {
      padding: '0.75rem 1.5rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      cursor: 'pointer',
      color: 'var(--text-primary)',
      textDecoration: 'none',
      transition: 'background 0.2s',
      fontSize: '0.95rem',
      position: 'relative',
    },
    menuItemHover: {
      background: '#eff6ff',
    },
    submenuItem: {
      padding: '0.5rem 1.5rem 0.5rem 3rem',
      color: 'var(--text-muted)',
      fontSize: '0.9rem',
      cursor: 'pointer',
      textDecoration: 'none',
      display: 'flex',
      alignItems: 'center',
      transition: 'color 0.2s',
    },
  };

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
    <aside style={menuStyles.sidebar}>
      {/* Logo */}
      <div style={menuStyles.logo}>
        <div
          style={{
            width: '24px',
            height: '24px',
            background: 'var(--text-primary)',
            borderRadius: '4px',
          }}
        />
        <span>Nuexus</span>
      </div>

      {/* Menu Items */}
      <nav style={menuStyles.menuContainer}>
        {menuItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx}>
              <Link href={item.href} style={{ textDecoration: 'none' }}>
                <div
                  style={menuStyles.menuItem}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#eff6ff')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </div>
              </Link>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
