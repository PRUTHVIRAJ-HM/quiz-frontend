'use client';

import { useEffect, useRef, useState } from 'react';
import { useUser } from '@/context/UserContext';
import { LogOut, ChevronDown, UserRound, User, Phone, FileText, Save, X } from 'lucide-react';

export default function TopBar() {
  const { user, logout, updateProfile } = useUser();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);
  const [formState, setFormState] = useState({ name: '', gender: '', phone: '', bio: '' });
  const menuRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    setAvatarLoadFailed(false);
    setFormState({
      name: user.name || user.userId || '',
      gender: user.gender || '',
      phone: user.phone || '',
      bio: user.bio || '',
    });
  }, [user]);

  useEffect(() => {
    function onDocumentClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setIsProfileOpen(false);
    }
    document.addEventListener('mousedown', onDocumentClick);
    return () => document.removeEventListener('mousedown', onDocumentClick);
  }, []);

  function handleFieldChange(field, value) {
    setFormState((prev) => ({ ...prev, [field]: value }));
  }

  function handleSaveProfile(e) {
    e.preventDefault();
    updateProfile(formState);
    setIsProfileOpen(false);
  }

  function formatRole(role) {
    if (role === 'teacher') return 'Teacher';
    if (role === 'student') return 'Student';
    return 'User';
  }

  if (!user) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@10..48,100;10..48,200;10..48,300;10..48,400;10..48,500;10..48,600;10..48,700;10..48,800&display=swap');

        .topbar {
          padding: 0.75rem 1.5rem;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          border-bottom: 2px solid #E8E8E0;
          background: #F5F5EF;
          min-height: 68px;
          font-family: 'Bricolage Grotesque', sans-serif;
          gap: 0.75rem;
        }

        /* Profile trigger button */
        .topbar-profile-btn {
          background: #fff;
          border: 2px solid #E8E8E0;
          border-radius: 999px;
          display: flex;
          align-items: center;
          gap: 0.6rem;
          padding: 0.35rem 0.75rem 0.35rem 0.35rem;
          cursor: pointer;
          transition: border-color 0.15s, background 0.15s;
          font-family: 'Bricolage Grotesque', sans-serif;
        }

        .topbar-profile-btn:hover {
          border-color: #1A1A1A;
          background: #FAFAFA;
        }

        .topbar-avatar {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: #F5C518;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.85rem;
          font-weight: 800;
          color: #1A1A1A;
          flex-shrink: 0;
          overflow: hidden;
        }

        .topbar-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .topbar-user-name {
          font-size: 0.85rem;
          font-weight: 700;
          color: #1A1A1A;
          white-space: nowrap;
        }

        .topbar-chevron {
          color: #999;
          transition: transform 0.2s;
        }

        .topbar-chevron.open {
          transform: rotate(180deg);
        }

        /* Logout button */
        .topbar-logout-btn {
          background: #1A1A1A;
          border: none;
          border-radius: 999px;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #F5F5EF;
          flex-shrink: 0;
          transition: background 0.15s, transform 0.1s;
        }

        .topbar-logout-btn:hover {
          background: #F5C518;
          color: #1A1A1A;
          transform: scale(1.08);
        }

        /* Dropdown panel */
        .topbar-profile-wrap {
          position: relative;
        }

        .topbar-panel {
          position: absolute;
          right: 0;
          top: calc(100% + 10px);
          width: 320px;
          background: #F5F5EF;
          border: 2px solid #E8E8E0;
          border-radius: 20px;
          box-shadow: 0 16px 40px rgba(0,0,0,0.10);
          z-index: 50;
          overflow: hidden;
          animation: topbar-drop 0.18s ease;
        }

        @keyframes topbar-drop {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .topbar-panel-header {
          padding: 1.1rem 1.25rem 1rem;
          border-bottom: 2px solid #E8E8E0;
          background: #fff;
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .topbar-panel-avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: #F5C518;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1rem;
          font-weight: 800;
          color: #1A1A1A;
          flex-shrink: 0;
          overflow: hidden;
        }

        .topbar-panel-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .topbar-panel-name {
          font-size: 0.9rem;
          font-weight: 800;
          color: #1A1A1A;
        }

        .topbar-panel-email {
          font-size: 0.75rem;
          color: #999;
          font-weight: 600;
        }

        .topbar-role-badge {
          display: inline-flex;
          align-items: center;
          margin-top: 0.3rem;
          background: #1A1A1A;
          color: #F5C518;
          font-size: 0.68rem;
          font-weight: 800;
          padding: 0.18rem 0.6rem;
          border-radius: 999px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        /* Form body */
        .topbar-form {
          padding: 1rem 1.25rem 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }

        .topbar-field {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
        }

        .topbar-label {
          font-size: 0.72rem;
          font-weight: 800;
          color: #999;
          text-transform: uppercase;
          letter-spacing: 0.07em;
        }

        .topbar-input-wrap {
          position: relative;
        }

        .topbar-input-icon {
          position: absolute;
          left: 10px;
          top: 50%;
          transform: translateY(-50%);
          color: #bbb;
          display: flex;
          pointer-events: none;
        }

        .topbar-input-icon-top {
          position: absolute;
          left: 10px;
          top: 12px;
          color: #bbb;
          display: flex;
          pointer-events: none;
        }

        .topbar-input, .topbar-select, .topbar-textarea {
          width: 100%;
          border: 2px solid #E8E8E0;
          border-radius: 12px;
          padding: 0.55rem 0.75rem 0.55rem 2rem;
          font-size: 0.875rem;
          font-family: 'Bricolage Grotesque', sans-serif;
          font-weight: 600;
          color: #1A1A1A;
          background: #fff;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.15s;
        }

        .topbar-input:focus, .topbar-select:focus, .topbar-textarea:focus {
          border-color: #1A1A1A;
        }

        .topbar-select {
          appearance: none;
          cursor: pointer;
        }

        .topbar-textarea {
          min-height: 72px;
          resize: vertical;
          padding-top: 0.55rem;
          line-height: 1.5;
        }

        /* Actions */
        .topbar-actions {
          display: flex;
          gap: 0.5rem;
          justify-content: flex-end;
          padding-top: 0.25rem;
        }

        .topbar-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          border: 2px solid #E8E8E0;
          background: #fff;
          border-radius: 999px;
          padding: 0.45rem 1rem;
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: 0.82rem;
          font-weight: 700;
          color: #555;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s;
        }

        .topbar-btn:hover {
          background: #F5F5EF;
          border-color: #CCC;
        }

        .topbar-btn-save {
          background: #1A1A1A;
          border-color: #1A1A1A;
          color: #F5F5EF;
        }

        .topbar-btn-save:hover {
          background: #F5C518;
          border-color: #F5C518;
          color: #1A1A1A;
        }
      `}</style>

      <div className="topbar">
        <div className="topbar-profile-wrap" ref={menuRef}>
          {/* Trigger */}
          <button
            className="topbar-profile-btn"
            onClick={() => setIsProfileOpen((p) => !p)}
            title="Open profile settings"
          >
            <div className="topbar-avatar">
              {user.avatarUrl && !avatarLoadFailed ? (
                <img src={user.avatarUrl} alt="Profile" referrerPolicy="no-referrer" onError={() => setAvatarLoadFailed(true)} />
              ) : (
                (user.name || user.userId)?.charAt(0).toUpperCase() || 'U'
              )}
            </div>
            <span className="topbar-user-name">{user.name || user.userId}</span>
            <ChevronDown size={15} className={`topbar-chevron${isProfileOpen ? ' open' : ''}`} />
          </button>

          {/* Dropdown panel */}
          {isProfileOpen && (
            <div className="topbar-panel">
              {/* Header */}
              <div className="topbar-panel-header">
                <div className="topbar-panel-avatar">
                  {user.avatarUrl && !avatarLoadFailed ? (
                    <img src={user.avatarUrl} alt="Profile" referrerPolicy="no-referrer" onError={() => setAvatarLoadFailed(true)} />
                  ) : (
                    (user.name || user.userId)?.charAt(0).toUpperCase() || 'U'
                  )}
                </div>
                <div>
                  <div className="topbar-panel-name">{user.name || user.userId}</div>
                  <div className="topbar-panel-email">{user.email || 'user@example.com'}</div>
                  <div className="topbar-role-badge">{formatRole(user.userRole)}</div>
                </div>
              </div>

              {/* Form */}
              <form className="topbar-form" onSubmit={handleSaveProfile}>
                {/* Name */}
                <div className="topbar-field">
                  <label className="topbar-label">Name</label>
                  <div className="topbar-input-wrap">
                    <span className="topbar-input-icon"><UserRound size={14} /></span>
                    <input
                      className="topbar-input"
                      value={formState.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      placeholder="Your name"
                    />
                  </div>
                </div>

                {/* Gender */}
                <div className="topbar-field">
                  <label className="topbar-label">Gender</label>
                  <div className="topbar-input-wrap">
                    <span className="topbar-input-icon"><User size={14} /></span>
                    <select
                      className="topbar-select"
                      value={formState.gender}
                      onChange={(e) => handleFieldChange('gender', e.target.value)}
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="non-binary">Non-binary</option>
                      <option value="prefer-not-to-say">Prefer not to say</option>
                    </select>
                  </div>
                </div>

                {/* Phone */}
                <div className="topbar-field">
                  <label className="topbar-label">Phone</label>
                  <div className="topbar-input-wrap">
                    <span className="topbar-input-icon"><Phone size={14} /></span>
                    <input
                      className="topbar-input"
                      value={formState.phone}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                      placeholder="Phone number"
                    />
                  </div>
                </div>

                {/* Bio */}
                <div className="topbar-field">
                  <label className="topbar-label">Bio</label>
                  <div className="topbar-input-wrap">
                    <span className="topbar-input-icon-top"><FileText size={14} /></span>
                    <textarea
                      className="topbar-textarea"
                      value={formState.bio}
                      onChange={(e) => handleFieldChange('bio', e.target.value)}
                      placeholder="Tell us a bit about you"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="topbar-actions">
                  <button
                    type="button"
                    className="topbar-btn"
                    onClick={() => {
                      setFormState({
                        name: user.name || user.userId || '',
                        gender: user.gender || '',
                        phone: user.phone || '',
                        bio: user.bio || '',
                      });
                      setIsProfileOpen(false);
                    }}
                  >
                    <X size={13} /> Cancel
                  </button>
                  <button type="submit" className="topbar-btn topbar-btn-save">
                    <Save size={13} /> Save
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Logout */}
        <button className="topbar-logout-btn" onClick={logout} title="Logout">
          <LogOut size={16} />
        </button>
      </div>
    </>
  );
}
