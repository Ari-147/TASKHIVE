import React from 'react';
import Avatar from '../common/Avatar';
import './TypingIndicator.css';

const TypingIndicator = ({
  users = [],
  showAvatar = true,
  className = ''
}) => {
  if (users.length === 0) return null;

  const getTypingText = () => {
    if (users.length === 1) {
      return `${users[0].username || users[0].name} is typing`;
    } else if (users.length === 2) {
      return `${users[0].username || users[0].name} and ${users[1].username || users[1].name} are typing`;
    } else {
      return `${users.length} people are typing`;
    }
  };

  return (
    <div className={`typing-indicator ${className}`}>
      {showAvatar && users.length <= 2 && (
        <div className="typing-avatars">
          {users.slice(0, 2).map((user, index) => (
            <Avatar
              key={user.id || index}
              name={user.username || user.name}
              src={user.avatar}
              size="xs"
              className="typing-avatar"
            />
          ))}
        </div>
      )}
      
      <div className="typing-content">
        <div className="typing-dots">
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </div>
        <span className="typing-text">{getTypingText()}</span>
      </div>
    </div>
  );
};

// Simple version without user info
export const SimpleTypingIndicator = ({ className = '' }) => (
  <div className={`typing-indicator typing-indicator-simple ${className}`}>
    <div className="typing-dots">
      <span className="typing-dot" />
      <span className="typing-dot" />
      <span className="typing-dot" />
    </div>
  </div>
);

export default TypingIndicator;
