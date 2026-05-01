import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';
import Badge from '../common/Badge';
import Avatar from '../common/Avatar';
import './TaskConfirmation.css';

const TaskConfirmation = ({ 
  taskAnalysis, 
  assignee,
  onConfirm, 
  onCancel,
  isOpen = true 
}) => {
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('medium');
  const [editedTitle, setEditedTitle] = useState('');
  const [editedDescription, setEditedDescription] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (taskAnalysis) {
      setEditedTitle(taskAnalysis.task_title || '');
      setEditedDescription(taskAnalysis.task_description || '');
    }
  }, [taskAnalysis]);

  const handleConfirm = () => {
    onConfirm({
      title: editedTitle,
      description: editedDescription,
      due_date: dueDate ? new Date(dueDate) : null,
      priority
    });
  };

  const getPriorityIcon = (p) => {
    switch (p) {
      case 'high':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        );
      case 'medium':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        );
      case 'low':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        );
      default:
        return null;
    }
  };

  if (!taskAnalysis) return null;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onCancel} 
      title="Confirm Task Assignment"
      size="md"
    >
      <div className="task-confirmation">
        {/* AI Detection Badge */}
        <div className="task-confirmation-header">
          <div className="ai-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z" />
              <circle cx="7.5" cy="14.5" r="1.5" />
              <circle cx="16.5" cy="14.5" r="1.5" />
            </svg>
            <span>AI Detected Task</span>
          </div>
          
          {taskAnalysis.confidence && (
            <Badge variant="info" size="sm">
              {Math.round(taskAnalysis.confidence * 100)}% confident
            </Badge>
          )}
        </div>

        {/* Task Details */}
        <div className="task-analysis">
          <div className="task-field">
            <label className="task-field-label">
              Task Title
              <button 
                type="button" 
                className="edit-toggle"
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                    <path d="m15 5 4 4" />
                  </svg>
                )}
              </button>
            </label>
            {isEditing ? (
              <Input
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                placeholder="Task title"
              />
            ) : (
              <div className="task-field-value title">{editedTitle}</div>
            )}
          </div>

          <div className="task-field">
            <label className="task-field-label">Description</label>
            {isEditing ? (
              <textarea
                className="task-description-input"
                value={editedDescription}
                onChange={(e) => setEditedDescription(e.target.value)}
                placeholder="Task description"
                rows={3}
              />
            ) : (
              <div className="task-field-value description">{editedDescription}</div>
            )}
          </div>
        </div>

        {/* Assignee info */}
        {assignee && (
          <div className="task-assignee-section">
            <label className="task-field-label">Assign To</label>
            <div className="task-assignee-info">
              <Avatar name={assignee.full_name} size="md" />
              <div className="assignee-details">
                <span className="assignee-name">{assignee.full_name}</span>
                <span className="assignee-email">{assignee.email}</span>
              </div>
            </div>
          </div>
        )}

        {/* Task Options */}
        <div className="task-options">
          <div className="task-option">
            <label className="task-field-label">Due Date</label>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div className="task-option">
            <label className="task-field-label">Priority</label>
            <div className="priority-selector">
              {['low', 'medium', 'high'].map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`priority-option ${p} ${priority === p ? 'selected' : ''}`}
                  onClick={() => setPriority(p)}
                >
                  {getPriorityIcon(p)}
                  <span>{p.charAt(0).toUpperCase() + p.slice(1)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Actions */}
        <div className="task-confirmation-actions">
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleConfirm}
            disabled={!editedTitle.trim()}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Assign Task
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default TaskConfirmation;