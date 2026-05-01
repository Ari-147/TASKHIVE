import React, { useRef, useEffect, useState } from 'react';
import { format, isToday, isYesterday } from 'date-fns';
import Avatar from '../common/Avatar';
import Button from '../common/Button';
import EmptyState from '../common/EmptyState';
import Badge from '../common/Badge';
import './UserChatSection.css';

const UserChatSection = ({
  messages,
  messageInput,
  setMessageInput,
  onSendMessage,
  adminUser,
  currentUserId,
  isTyping = false,
  isAdminOnline = false
}) => {
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const messagesContainerRef = useRef(null);

  const scrollToBottom = (behavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (adminUser) {
      inputRef.current?.focus();
    }
  }, [adminUser]);

  const handleScroll = () => {
    if (messagesContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
      setShowScrollButton(scrollHeight - scrollTop - clientHeight > 100);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSendMessage();
    }
  };

  const formatMessageTime = (date) => {
    if (!date) return '';
    const d = new Date(date);
    if (isToday(d)) {
      return format(d, 'h:mm a');
    }
    if (isYesterday(d)) {
      return `Yesterday ${format(d, 'h:mm a')}`;
    }
    return format(d, 'MMM d, h:mm a');
  };

  const groupMessagesByDate = (messages) => {
    const groups = {};
    messages.forEach(msg => {
      const date = msg.created_at ? format(new Date(msg.created_at), 'yyyy-MM-dd') : 'unknown';
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(msg);
    });
    return groups;
  };

  const formatDateHeader = (dateStr) => {
    if (dateStr === 'unknown') return '';
    const date = new Date(dateStr);
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMMM d, yyyy');
  };

  const groupedMessages = groupMessagesByDate(messages);

  return (
    <div className="user-chat-section">
      <div className="user-chat-header">
        {adminUser ? (
          <div className="user-chat-user-info">
            <Avatar
              name={adminUser.full_name || 'Admin'}
              size="md"
              status={isAdminOnline ? 'online' : 'offline'}
            />
            <div className="user-chat-user-details">
              <div className="user-chat-user-name">{adminUser.full_name || 'Admin'}</div>
              <div className="user-chat-user-status">
                {isAdminOnline ? (
                  <span className="status-online">Online</span>
                ) : (
                  <span className="status-offline">Offline</span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="user-chat-placeholder">Connecting to admin...</div>
        )}
      </div>
      
      <div 
        className="user-chat-messages"
        ref={messagesContainerRef}
        onScroll={handleScroll}
      >
        {messages.length === 0 ? (
          <EmptyState
            variant="messages"
            title="No messages yet"
            description="Start a conversation with your admin to get help or discuss tasks"
          />
        ) : (
          Object.entries(groupedMessages).map(([date, msgs]) => (
            <div key={date} className="message-group">
              <div className="message-date-divider">
                <span>{formatDateHeader(date)}</span>
              </div>
              {msgs.map((message, index) => {
                const isSent = message.sender_id === currentUserId;
                const showAvatar = !isSent && (index === 0 || msgs[index - 1]?.sender_id !== message.sender_id);
                
                return (
                  <div
                    key={message.id || index}
                    className={`user-chat-message ${isSent ? 'sent' : 'received'}`}
                  >
                    {!isSent && showAvatar && (
                      <Avatar name={adminUser?.full_name || 'Admin'} size="sm" />
                    )}
                    {!isSent && !showAvatar && <div className="message-avatar-spacer" />}
                    <div className="message-bubble">
                      <div className="user-message-content">{message.content}</div>
                      {message.is_task && (
                        <Badge variant="primary" size="sm" className="message-task-badge">
                          📋 Task
                        </Badge>
                      )}
                      <div className="user-message-time">{formatMessageTime(message.created_at)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        )}
        
        {isTyping && adminUser && (
          <div className="typing-indicator">
            <Avatar name={adminUser.full_name || 'Admin'} size="sm" />
            <div className="typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {showScrollButton && (
        <button 
          className="scroll-to-bottom"
          onClick={() => scrollToBottom()}
          aria-label="Scroll to bottom"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M19 12l-7 7-7-7" />
          </svg>
        </button>
      )}
      
      <div className="user-chat-input">
        <div className="user-chat-input-container">
          <textarea
            ref={inputRef}
            placeholder={adminUser ? 'Type a message...' : 'Connecting...'}
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={!adminUser}
            rows={1}
            className="user-chat-textarea"
          />
          <Button
            onClick={onSendMessage}
            disabled={!adminUser || !messageInput.trim()}
            size="sm"
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
              </svg>
            }
          />
        </div>
      </div>
    </div>
  );
};

export default UserChatSection;