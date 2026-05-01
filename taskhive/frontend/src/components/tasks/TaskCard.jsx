import React from 'react';
import Badge from '../common/Badge';
import Avatar from '../common/Avatar';
import Dropdown from '../common/Dropdown';
import Tooltip from '../common/Tooltip';
import ProgressBar from '../common/ProgressBar';
import { formatDate, formatRelativeDate, getInitials } from '../../utils/helpers';
import { TASK_STATUS_CONFIG, PRIORITY_LEVELS } from '../../utils/constants';
import './TaskCard.css';

const TaskCard = ({
  task,
  onClick,
  onStatusChange,
  onEdit,
  onDelete,
  showAssignee = true,
  showProgress = false,
  compact = false,
  selected = false,
  className = ''
}) => {
  const {
    id,
    title,
    description,
    status,
    priority,
    due_date,
    assignee,
    subtasks = [],
    tags = []
  } = task;

  const priorityConfig = PRIORITY_LEVELS[priority?.toUpperCase()] || PRIORITY_LEVELS.MEDIUM;
  const statusConfig = TASK_STATUS_CONFIG[status?.toUpperCase()] || TASK_STATUS_CONFIG.NOT_STARTED;
  
  const completedSubtasks = subtasks.filter(st => st.completed).length;
  const progress = subtasks.length > 0 ? (completedSubtasks / subtasks.length) * 100 : 0;

  const isOverdue = due_date && new Date(due_date) < new Date() && status !== 'completed';
  const isDueSoon = due_date && !isOverdue && 
    new Date(due_date) <= new Date(Date.now() + 24 * 60 * 60 * 1000);

  const menuItems = [
    {
      id: 'edit',
      label: 'Edit task',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      ),
      onClick: () => onEdit?.(task)
    },
    {
      id: 'status',
      label: 'Change status',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="9,11 12,14 22,4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      ),
      submenu: Object.values(TASK_STATUS_CONFIG).map(s => ({
        id: s.value,
        label: s.label,
        onClick: () => onStatusChange?.(task.id, s.value)
      }))
    },
    { id: 'divider', divider: true },
    {
      id: 'delete',
      label: 'Delete task',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="3,6 5,6 21,6" />
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
      ),
      onClick: () => onDelete?.(task),
      danger: true
    }
  ];

  const handleCardClick = (e) => {
    // Don't trigger card click when clicking on menu or other interactive elements
    if (e.target.closest('.task-card-menu') || e.target.closest('.dropdown')) {
      return;
    }
    onClick?.(task);
  };

  return (
    <div 
      className={`task-card ${compact ? 'task-card-compact' : ''} ${selected ? 'selected' : ''} ${className}`}
      onClick={handleCardClick}
      role="article"
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.(task)}
    >
      {/* Header */}
      <div className="task-card-header">
        <div className="task-card-priority">
          <span 
            className="priority-dot"
            style={{ backgroundColor: priorityConfig.color }}
          />
          <span className="priority-label">{priorityConfig.label}</span>
        </div>
        
        <div className="task-card-actions">
          {(onEdit || onDelete) && (
            <Dropdown
              trigger={
                <button className="task-card-menu" aria-label="Task options">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="1" />
                    <circle cx="19" cy="12" r="1" />
                    <circle cx="5" cy="12" r="1" />
                  </svg>
                </button>
              }
              items={menuItems}
              position="bottom-right"
            />
          )}
        </div>
      </div>

      {/* Content */}
      <div className="task-card-content">
        <h3 className="task-card-title">{title}</h3>
        {description && !compact && (
          <p className="task-card-description">{description}</p>
        )}
      </div>

      {/* Tags */}
      {tags.length > 0 && !compact && (
        <div className="task-card-tags">
          {tags.slice(0, 3).map((tag, index) => (
            <span key={index} className="task-card-tag">{tag}</span>
          ))}
          {tags.length > 3 && (
            <span className="task-card-tag task-card-tag-more">+{tags.length - 3}</span>
          )}
        </div>
      )}

      {/* Progress */}
      {showProgress && subtasks.length > 0 && (
        <div className="task-card-progress">
          <div className="progress-info">
            <span className="progress-text">Progress</span>
            <span className="progress-count">{completedSubtasks}/{subtasks.length}</span>
          </div>
          <ProgressBar value={progress} size="sm" showLabel={false} />
        </div>
      )}

      {/* Footer */}
      <div className="task-card-footer">
        <div className="task-card-meta">
          {/* Status badge */}
          <Badge 
            variant={statusConfig.variant || 'default'} 
            size="sm"
            className="task-status-badge"
          >
            {statusConfig.label}
          </Badge>

          {/* Due date */}
          {due_date && (
            <Tooltip content={formatDate(due_date, 'MMMM d, yyyy')}>
              <span className={`task-card-due ${isOverdue ? 'overdue' : ''} ${isDueSoon ? 'due-soon' : ''}`}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12,6 12,12 16,14" />
                </svg>
                {formatRelativeDate(due_date)}
              </span>
            </Tooltip>
          )}
        </div>

        {/* Assignee */}
        {showAssignee && assignee && (
          <Tooltip content={assignee.username || assignee.name}>
            <Avatar
              name={assignee.username || assignee.name}
              src={assignee.avatar}
              size="xs"
              className="task-card-assignee"
            />
          </Tooltip>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
