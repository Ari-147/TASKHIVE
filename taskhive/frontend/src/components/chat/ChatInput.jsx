import React, { useState, useRef, useEffect } from 'react';
import Button from '../common/Button';
import Tooltip from '../common/Tooltip';
import './ChatInput.css';

const ChatInput = ({
  onSend,
  onTyping,
  placeholder = 'Type a message...',
  disabled = false,
  maxLength = 2000,
  showAttachments = true,
  showEmoji = true,
  autoFocus = false,
  className = ''
}) => {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [message]);

  const handleChange = (e) => {
    const value = e.target.value;
    if (value.length <= maxLength) {
      setMessage(value);
      
      // Handle typing indicator
      if (onTyping) {
        onTyping(true);
        
        // Clear previous timeout
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }
        
        // Set new timeout to stop typing indicator
        typingTimeoutRef.current = setTimeout(() => {
          onTyping(false);
        }, 1000);
      }
    }
  };

  const handleSubmit = () => {
    const trimmedMessage = message.trim();
    if (trimmedMessage && !disabled) {
      onSend(trimmedMessage);
      setMessage('');
      
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
      
      // Clear typing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        onTyping?.(false);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleAttachmentClick = () => {
    // TODO: Implement file attachment
    console.log('Attachment clicked');
  };

  const handleEmojiClick = () => {
    // TODO: Implement emoji picker
    console.log('Emoji clicked');
  };

  const remainingChars = maxLength - message.length;
  const showCharCount = remainingChars <= 200;

  return (
    <div className={`chat-input ${isFocused ? 'focused' : ''} ${disabled ? 'disabled' : ''} ${className}`}>
      {/* Attachment button */}
      {showAttachments && (
        <Tooltip content="Attach file">
          <button
            type="button"
            className="chat-input-action"
            onClick={handleAttachmentClick}
            disabled={disabled}
            aria-label="Attach file"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
            </svg>
          </button>
        </Tooltip>
      )}

      {/* Text input */}
      <div className="chat-input-field">
        <textarea
          ref={textareaRef}
          value={message}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          disabled={disabled}
          rows={1}
          aria-label="Message input"
        />
        
        {showCharCount && (
          <span className={`chat-input-counter ${remainingChars < 50 ? 'warning' : ''}`}>
            {remainingChars}
          </span>
        )}
      </div>

      {/* Emoji button */}
      {showEmoji && (
        <Tooltip content="Add emoji">
          <button
            type="button"
            className="chat-input-action"
            onClick={handleEmojiClick}
            disabled={disabled}
            aria-label="Add emoji"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M8 14s1.5 2 4 2 4-2 4-2" />
              <line x1="9" y1="9" x2="9.01" y2="9" />
              <line x1="15" y1="9" x2="15.01" y2="9" />
            </svg>
          </button>
        </Tooltip>
      )}

      {/* Send button */}
      <Button
        variant="primary"
        size="sm"
        onClick={handleSubmit}
        disabled={disabled || !message.trim()}
        className="chat-input-send"
        aria-label="Send message"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="22" y1="2" x2="11" y2="13" />
          <polygon points="22,2 15,22 11,13 2,9" />
        </svg>
      </Button>
    </div>
  );
};

export default ChatInput;
