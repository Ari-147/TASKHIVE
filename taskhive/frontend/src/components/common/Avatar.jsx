import React, { useState } from 'react';
import './Avatar.css';

const Avatar = ({
  src,
  alt = '',
  name = '',
  size = 'md',
  status,
  border = false,
  className = '',
  onClick,
  ...props
}) => {
  const [imageError, setImageError] = useState(false);

  const getInitials = (name) => {
    if (!name) return '?';
    const words = name.trim().split(' ');
    if (words.length >= 2) {
      return (words[0][0] + words[words.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const getBackgroundColor = (name) => {
    if (!name) return 'var(--bg-tertiary)';
    const colors = [
      '#f44336', '#e91e63', '#9c27b0', '#673ab7',
      '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4',
      '#009688', '#4caf50', '#8bc34a', '#cddc39',
      '#ffc107', '#ff9800', '#ff5722', '#795548'
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const showImage = src && !imageError;
  const initials = getInitials(name);
  const bgColor = getBackgroundColor(name);

  const classes = [
    'avatar-component',
    `avatar-${size}`,
    border && 'avatar-bordered',
    status && 'avatar-with-status',
    onClick && 'avatar-clickable',
    className
  ].filter(Boolean).join(' ');

  return (
    <div 
      className={classes} 
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      {...props}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt || name}
          className="avatar-image"
          onError={() => setImageError(true)}
        />
      ) : (
        <div 
          className="avatar-initials"
          style={{ backgroundColor: bgColor }}
        >
          {initials}
        </div>
      )}
      {status && (
        <span className={`avatar-status avatar-status-${status}`} />
      )}
    </div>
  );
};

// Avatar Group for showing multiple avatars
export const AvatarGroup = ({ 
  avatars = [], 
  max = 4, 
  size = 'md',
  className = '' 
}) => {
  const visibleAvatars = avatars.slice(0, max);
  const remainingCount = avatars.length - max;

  return (
    <div className={`avatar-group avatar-group-${size} ${className}`}>
      {visibleAvatars.map((avatar, index) => (
        <Avatar
          key={avatar.id || index}
          src={avatar.src}
          name={avatar.name}
          size={size}
          border
          style={{ zIndex: visibleAvatars.length - index }}
        />
      ))}
      {remainingCount > 0 && (
        <div className={`avatar-component avatar-${size} avatar-bordered avatar-remaining`}>
          <span className="avatar-remaining-count">+{remainingCount}</span>
        </div>
      )}
    </div>
  );
};

export default Avatar;
