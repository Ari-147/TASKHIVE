import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Avatar from './Avatar';
import Modal from './Modal';
import Button from './Button';
import './ProfileDropdown.css';

const ProfileDropdown = ({ className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const dropdownRef = useRef(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen]);

  const handleLogout = () => {
    setIsOpen(false);
    logout();
    navigate('/login');
  };

  const handleViewProfile = () => {
    setIsOpen(false);
    setShowProfileModal(true);
  };

  const getRoleBadgeColor = (role) => {
    return role === 'admin' ? 'admin' : 'user';
  };

  if (!user) return null;

  return (
    <>
      <div ref={dropdownRef} className={`profile-dropdown ${className}`}>
        <button 
          className="profile-trigger"
          onClick={() => setIsOpen(!isOpen)}
          aria-haspopup="true"
          aria-expanded={isOpen}
        >
          <Avatar 
            name={user.full_name || user.username} 
            size="sm"
            status="online"
          />
          <div className="profile-trigger-info">
            <span className="profile-trigger-name">
              {user.full_name?.split(' ')[0] || user.username}
            </span>
            <svg 
              className={`profile-trigger-chevron ${isOpen ? 'open' : ''}`}
              width="12" 
              height="12" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
            >
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </div>
        </button>

        {isOpen && (
          <div className="profile-menu" role="menu">
            {/* User Info Header */}
            <div className="profile-menu-header">
              <Avatar 
                name={user.full_name || user.username} 
                size="lg"
              />
              <div className="profile-menu-info">
                <span className="profile-menu-name">{user.full_name || user.username}</span>
                <span className="profile-menu-email">{user.email}</span>
                <span className={`profile-menu-role role-${getRoleBadgeColor(user.role)}`}>
                  {user.role === 'admin' ? 'Administrator' : 'Team Member'}
                </span>
              </div>
            </div>

            <div className="profile-menu-divider" />

            {/* Menu Items */}
            <button 
              className="profile-menu-item"
              onClick={handleViewProfile}
              role="menuitem"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              <span>View Profile</span>
            </button>

            <div className="profile-menu-divider" />

            {/* Logout */}
            <button 
              className="profile-menu-item profile-menu-item-danger"
              onClick={handleLogout}
              role="menuitem"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              <span>Log Out</span>
            </button>
          </div>
        )}
      </div>

      {/* Profile Modal */}
      <Modal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        title="Profile Information"
        size="sm"
      >
        <div className="profile-modal-content">
          <div className="profile-modal-header">
            <Avatar 
              name={user.full_name || user.username} 
              size="xl"
            />
            <div className="profile-modal-name-section">
              <h3 className="profile-modal-name">{user.full_name || user.username}</h3>
              <span className={`profile-modal-role role-${getRoleBadgeColor(user.role)}`}>
                {user.role === 'admin' ? 'Administrator' : 'Team Member'}
              </span>
            </div>
          </div>

          <div className="profile-modal-details">
            <div className="profile-detail-item">
              <div className="profile-detail-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
              </div>
              <div className="profile-detail-content">
                <span className="profile-detail-label">Username</span>
                <span className="profile-detail-value">{user.username}</span>
              </div>
            </div>

            <div className="profile-detail-item">
              <div className="profile-detail-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <div className="profile-detail-content">
                <span className="profile-detail-label">Email</span>
                <span className="profile-detail-value">{user.email}</span>
              </div>
            </div>

            <div className="profile-detail-item">
              <div className="profile-detail-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
              </div>
              <div className="profile-detail-content">
                <span className="profile-detail-label">Role</span>
                <span className="profile-detail-value">
                  {user.role === 'admin' ? 'Administrator' : 'Team Member'}
                </span>
              </div>
            </div>

            {user.full_name && (
              <div className="profile-detail-item">
                <div className="profile-detail-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
                  </svg>
                </div>
                <div className="profile-detail-content">
                  <span className="profile-detail-label">Full Name</span>
                  <span className="profile-detail-value">{user.full_name}</span>
                </div>
              </div>
            )}
          </div>

          <div className="profile-modal-actions">
            <Button 
              variant="ghost" 
              onClick={() => setShowProfileModal(false)}
              fullWidth
            >
              Close
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default ProfileDropdown;
