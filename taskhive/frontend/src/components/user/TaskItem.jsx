import React, { useState } from 'react';
import { format, isPast, isToday, isTomorrow } from 'date-fns';
import Badge from '../common/Badge';
import Button from '../common/Button';
import ProgressBar from '../common/ProgressBar';
import { TASK_STATUS, TASK_STATUS_COLORS, TASK_STATUS_LABELS } from '../../utils/constants';
import './TaskItem.css';

const TaskItem = ({ task, onStatusUpdate, onViewDetails }) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleStatusChange = async (newStatus) => {
    if (newStatus === task.status) return;
    setIsUpdating(true);
    try {
      await onStatusUpdate(task.id, newStatus);
    } finally {
      setIsUpdating(false);
    }
  };

  const formatDueDate = (date) => {
    if (!date) return null;
    const d = new Date(date);
    if (isToday(d)) return 'Today';
    if (isTomorrow(d)) return 'Tomorrow';
    return format(d, 'MMM d, yyyy');
  };

  const getDueDateStatus = (date) => {
    if (!date) return null;
    const d = new Date(date);
    if (isPast(d) && !isToday(d)) return 'overdue';
    if (isToday(d)) return 'today';
    if (isTomorrow(d)) return 'soon';
    return 'normal';
  };

  const statusOptions = [
    { id: TASK_STATUS.NOT_STARTED, label: 'Not Started', icon: '○' },
    { id: TASK_STATUS.IN_PROGRESS, label: 'In Progress', icon: '◐' },
    { id: TASK_STATUS.COMPLETED, label: 'Completed', icon: '●' },
    { id: TASK_STATUS.ON_HOLD, label: 'On Hold', icon: '◫' },
  ];

  const getStatusProgress = (status) => {
    const progressMap = {
      [TASK_STATUS.NOT_STARTED]: 0,
      [TASK_STATUS.IN_PROGRESS]: 50,
      [TASK_STATUS.COMPLETED]: 100,
      [TASK_STATUS.ON_HOLD]: 25,
    };
    return progressMap[status] || 0;
  };

  const dueDateStatus = getDueDateStatus(task.due_date);
  const currentStatus = task.status || 'not_started';
  const statusLabel = TASK_STATUS_LABELS[currentStatus] || currentStatus.replace('_', ' ');
  const statusColor = TASK_STATUS_COLORS[currentStatus] || 'primary';

  return (
    <div className={`task-item ${currentStatus} ${expanded ? 'expanded' : ''}`}>
      <div className="task-item-main" onClick={() => setExpanded(!expanded)}>
        <div className="task-header">
          <div className="task-title-section">
            <h3 className="task-title">{task.title}</h3>
            {task.due_date && (
              <span className={`task-due-badge ${dueDateStatus}`}>
                {dueDateStatus === 'overdue' && '⚠ '}
                {formatDueDate(task.due_date)}
              </span>
            )}
          </div>
          <Badge variant={statusColor} size="sm">
            {statusLabel}
          </Badge>
        </div>

        {task.description && (
          <p className={`task-description ${expanded ? '' : 'truncated'}`}>
            {task.description}
          </p>
        )}

        <div className="task-progress">
          <ProgressBar
            value={getStatusProgress(currentStatus)}
            max={100}
            size="xs"
            variant={statusColor}
          />
        </div>
      </div>

      {expanded && (
        <div className="task-details">
          <div className="task-meta">
            {task.due_date && (
              <div className="task-meta-item">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>Due: {format(new Date(task.due_date), 'MMMM d, yyyy')}</span>
              </div>
            )}
            {task.creator?.full_name && (
              <div className="task-meta-item">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span>Assigned by: {task.creator?.full_name}</span>
              </div>
            )}
            {task.created_at && (
              <div className="task-meta-item">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>Created: {format(new Date(task.created_at), 'MMM d, yyyy')}</span>
              </div>
            )}
          </div>

          <div className="task-actions">
            <div className="status-buttons">
              <span className="status-label">Update Status:</span>
              <div className="status-btn-group">
                {statusOptions.map(option => (
                  <button
                    key={option.id}
                    className={`status-btn ${option.id} ${currentStatus === option.id ? 'active' : ''}`}
                    onClick={() => handleStatusChange(option.id)}
                    disabled={isUpdating || currentStatus === option.id}
                    title={option.label}
                  >
                    <span className="status-btn-icon">{option.icon}</span>
                    <span className="status-btn-label">{option.label}</span>
                  </button>
                ))}
              </div>
              {isUpdating && <span className="updating-indicator">Updating...</span>}
            </div>
          </div>
        </div>
      )}

      <button 
        className="task-expand-btn"
        onClick={() => setExpanded(!expanded)}
        aria-label={expanded ? 'Collapse task' : 'Expand task'}
      >
        <svg 
          width="16" 
          height="16" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2"
          style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
    </div>
  );
};

export default TaskItem;