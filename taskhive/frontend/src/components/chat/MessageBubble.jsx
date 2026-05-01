import React from 'react';
import Avatar from '../common/Avatar';
import Tooltip from '../common/Tooltip';
import { formatDate } from '../../utils/helpers';
import './MessageBubble.css';

const MessageBubble = ({
  message,
  isOwn = false,
  showAvatar = true,
  showTimestamp = true,
  showName = false,
  grouped = false,
  status,
  onRetry,
  className = ''
}) => {
  const {
    id,
    content,
    sender,
    created_at,
    type = 'text',
    attachments = []
  } = message;

  const timestamp = formatDate(created_at, 'h:mm a');
  const fullDate = formatDate(created_at, 'MMMM d, yyyy h:mm a');

  const statusIcon = {
    sending: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12,6 12,12 16,14" />
      </svg>
    ),
    sent: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="20,6 9,17 4,12" />
      </svg>
    ),
    delivered: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="20,6 9,17 4,12" />
        <polyline points="20,12 9,23 4,18" />
      </svg>
    ),
    error: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    )
  };

  return (
    <div 
      className={`message-bubble ${isOwn ? 'message-own' : 'message-other'} ${grouped ? 'message-grouped' : ''} ${className}`}
    >
      {/* Avatar */}
      {showAvatar && !isOwn && !grouped && (
        <Avatar
          name={sender?.username || sender?.name}
          src={sender?.avatar}
          size="sm"
          className="message-avatar"
        />
      )}
      {showAvatar && !isOwn && grouped && (
        <div className="message-avatar-placeholder" />
      )}

      {/* Content */}
      <div className="message-content-wrapper">
        {/* Sender name */}
        {showName && !isOwn && !grouped && (
          <span className="message-sender">{sender?.username || sender?.name}</span>
        )}

        {/* Message bubble */}
        <div className="message-bubble-content">
          {/* Text content */}
          {type === 'text' && (
            <p className="message-text">{content}</p>
          )}

          {/* Image attachment */}
          {type === 'image' && attachments.length > 0 && (
            <div className="message-images">
              {attachments.map((img, index) => (
                <img 
                  key={index} 
                  src={img.url} 
                  alt={img.name || 'Image'} 
                  className="message-image"
                />
              ))}
            </div>
          )}

          {/* File attachment */}
          {type === 'file' && attachments.length > 0 && (
            <div className="message-files">
              {attachments.map((file, index) => (
                <a 
                  key={index}
                  href={file.url}
                  download={file.name}
                  className="message-file"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14,2 14,8 20,8" />
                  </svg>
                  <span className="file-name">{file.name}</span>
                  <span className="file-size">{file.size}</span>
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Timestamp and status */}
        <div className="message-meta">
          {showTimestamp && (
            <Tooltip content={fullDate}>
              <span className="message-time">{timestamp}</span>
            </Tooltip>
          )}
          
          {isOwn && status && (
            <span className={`message-status message-status-${status}`}>
              {statusIcon[status]}
            </span>
          )}

          {status === 'error' && onRetry && (
            <button className="message-retry" onClick={() => onRetry(message)}>
              Retry
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// Date separator component
export const MessageDateSeparator = ({ date }) => {
  const formattedDate = formatDate(date, 'MMMM d, yyyy');
  const isToday = new Date(date).toDateString() === new Date().toDateString();
  const isYesterday = new Date(date).toDateString() === 
    new Date(Date.now() - 86400000).toDateString();

  let displayDate = formattedDate;
  if (isToday) displayDate = 'Today';
  if (isYesterday) displayDate = 'Yesterday';

  return (
    <div className="message-date-separator">
      <span>{displayDate}</span>
    </div>
  );
};

// System message component
export const SystemMessage = ({ content }) => (
  <div className="system-message">
    <span>{content}</span>
  </div>
);

export default MessageBubble;
