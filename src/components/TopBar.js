'use client';

import { useEffect, useRef, useState } from 'react';
import { useUser } from '@/context/UserContext';
import { LogOut, ChevronDown, UserRound, User, Phone, FileText, Save, X } from 'lucide-react';

export default function TopBar() {
  const { user, logout, updateProfile } = useUser();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    gender: '',
    phone: '',
    bio: '',
  });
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
    function onDocumentClick(event) {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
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

  const styles = {
    topBar: {
      padding: '1rem 1.5rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
      borderBottom: '1px solid var(--border-color)',
      background: 'white',
      minHeight: '72px',
    },
    userSection: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
    },
    userInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      cursor: 'pointer',
    },
    profileMenuContainer: {
      position: 'relative',
    },
    avatar: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: 'var(--accent-blue)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontWeight: '600',
      fontSize: '1rem',
      overflow: 'hidden',
      flexShrink: 0,
    },
    avatarImage: {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
    },
    profileButton: {
      border: 'none',
      background: 'transparent',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      cursor: 'pointer',
      padding: '0.3rem 0.4rem',
      borderRadius: '10px',
    },
    profilePanel: {
      position: 'absolute',
      right: 0,
      top: '54px',
      width: '320px',
      background: 'white',
      border: '1px solid var(--border-color)',
      borderRadius: '12px',
      boxShadow: '0 14px 30px rgba(15, 23, 42, 0.12)',
      zIndex: 40,
      overflow: 'hidden',
    },
    panelHeader: {
      padding: '1rem',
      borderBottom: '1px solid var(--border-color)',
      background: '#f8fafc',
    },
    roleBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.35rem',
      marginTop: '0.5rem',
      fontSize: '0.78rem',
      fontWeight: '600',
      color: 'var(--accent-blue)',
      background: '#eff6ff',
      border: '1px solid #bfdbfe',
      borderRadius: '9999px',
      padding: '0.2rem 0.55rem',
    },
    panelBody: {
      padding: '1rem',
      display: 'grid',
      gap: '0.85rem',
    },
    fieldLabel: {
      fontSize: '0.8rem',
      color: 'var(--text-muted)',
      marginBottom: '0.25rem',
      display: 'block',
    },
    fieldWrap: {
      display: 'grid',
      gap: '0.25rem',
    },
    input: {
      width: '100%',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: '0.6rem 0.7rem',
      fontSize: '0.9rem',
      outline: 'none',
      boxSizing: 'border-box',
      fontFamily: 'Bricolage Grotesque, sans-serif',
      color: 'var(--text-primary)',
      background: 'white',
    },
    textarea: {
      width: '100%',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: '0.6rem 0.7rem',
      fontSize: '0.9rem',
      outline: 'none',
      boxSizing: 'border-box',
      fontFamily: 'Bricolage Grotesque, sans-serif',
      color: 'var(--text-primary)',
      background: 'white',
      minHeight: '70px',
      resize: 'vertical',
    },
    panelActions: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '0.5rem',
      marginTop: '0.25rem',
    },
    actionBtn: {
      border: '1px solid var(--border-color)',
      background: 'white',
      borderRadius: '8px',
      padding: '0.5rem 0.75rem',
      fontSize: '0.85rem',
      fontWeight: '600',
      color: 'var(--text-primary)',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.35rem',
      fontFamily: 'Bricolage Grotesque, sans-serif',
    },
    saveBtn: {
      border: '1px solid var(--btn-primary)',
      background: 'var(--btn-primary)',
      color: 'white',
    },
    userDetails: {
      display: 'flex',
      flexDirection: 'column',
      fontSize: '0.85rem',
    },
    userName: {
      fontWeight: '600',
      color: 'var(--text-primary)',
    },
    userEmail: {
      color: 'var(--text-muted)',
      fontSize: '0.8rem',
    },
    iconButton: {
      border: 'none',
      background: 'none',
      cursor: 'pointer',
      color: 'var(--text-muted)',
      padding: '0.5rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
  };

  if (!user) return null;

  return (
    <div style={styles.topBar}>
      <div style={styles.userSection}>
        <div style={styles.profileMenuContainer} ref={menuRef}>
          <button
            style={styles.profileButton}
            onClick={() => setIsProfileOpen((prev) => !prev)}
            title="Open profile settings"
          >
            <div style={styles.userInfo}>
              <div style={styles.avatar}>
                {user.avatarUrl && !avatarLoadFailed ? (
                  <img
                    src={user.avatarUrl}
                    alt="Profile"
                    style={styles.avatarImage}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarLoadFailed(true)}
                  />
                ) : (
                  (user.name || user.userId)?.charAt(0).toUpperCase() || 'U'
                )}
              </div>
              <div style={styles.userDetails}>
                <div style={styles.userName}>{user.name || user.userId}</div>
                <div style={styles.userEmail}>{user.email || 'user@example.com'}</div>
              </div>
            </div>
            <ChevronDown size={16} color="var(--text-muted)" />
          </button>

          {isProfileOpen && (
            <div style={styles.profilePanel}>
              <div style={styles.panelHeader}>
                <div style={styles.userName}>{user.name || user.userId}</div>
                <div style={styles.userEmail}>{user.email || 'user@example.com'}</div>
                <div style={styles.roleBadge}>{formatRole(user.userRole)}</div>
              </div>

              <form style={styles.panelBody} onSubmit={handleSaveProfile}>
                <div style={styles.fieldWrap}>
                  <label style={styles.fieldLabel}>Name</label>
                  <div style={{ position: 'relative' }}>
                    <UserRound size={15} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
                    <input
                      style={{ ...styles.input, paddingLeft: '2rem' }}
                      value={formState.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      placeholder="Enter your name"
                    />
                  </div>
                </div>

                <div style={styles.fieldWrap}>
                  <label style={styles.fieldLabel}>Gender</label>
                  <div style={{ position: 'relative' }}>
                    <User size={15} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
                    <select
                      style={{ ...styles.input, paddingLeft: '2rem' }}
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

                <div style={styles.fieldWrap}>
                  <label style={styles.fieldLabel}>Phone</label>
                  <div style={{ position: 'relative' }}>
                    <Phone size={15} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
                    <input
                      style={{ ...styles.input, paddingLeft: '2rem' }}
                      value={formState.phone}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                      placeholder="Enter phone number"
                    />
                  </div>
                </div>

                <div style={styles.fieldWrap}>
                  <label style={styles.fieldLabel}>Bio</label>
                  <div style={{ position: 'relative' }}>
                    <FileText size={15} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
                    <textarea
                      style={{ ...styles.textarea, paddingLeft: '2rem' }}
                      value={formState.bio}
                      onChange={(e) => handleFieldChange('bio', e.target.value)}
                      placeholder="Tell us a bit about you"
                    />
                  </div>
                </div>

                <div style={styles.panelActions}>
                  <button
                    type="button"
                    style={styles.actionBtn}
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
                    <X size={14} />
                    Cancel
                  </button>
                  <button type="submit" style={{ ...styles.actionBtn, ...styles.saveBtn }}>
                    <Save size={14} />
                    Save
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        <button
          onClick={logout}
          style={styles.iconButton}
          title="Logout"
        >
          <LogOut size={20} />
        </button>
      </div>
    </div>
  );
}
