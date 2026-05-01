import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';
import Badge from '../common/Badge';
import Dropdown from '../common/Dropdown';
import { TASK_STATUS_CONFIG, PRIORITY_LEVELS } from '../../utils/constants';
import { formatDate } from '../../utils/helpers';
import './TaskModal.css';

const TaskModal = ({
  isOpen,
  onClose,
  task = null,
  onSubmit,
  loading = false,
  users = [],
  mode = 'create' // 'create', 'edit', 'view'
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'not_started',
    priority: 'medium',
    due_date: '',
    assignee_id: '',
    tags: []
  });
  const [errors, setErrors] = useState({});
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'not_started',
        priority: task.priority || 'medium',
        due_date: task.due_date ? task.due_date.split('T')[0] : '',
        assignee_id: task.assignee_id || '',
        tags: task.tags || []
      });
    } else {
      setFormData({
        title: '',
        description: '',
        status: 'not_started',
        priority: 'medium',
        due_date: '',
        assignee_id: '',
        tags: []
      });
    }
    setErrors({});
  }, [task, isOpen]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(tagInput.trim())) {
        handleChange('tags', [...formData.tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag) => {
    handleChange('tags', formData.tags.filter(t => t !== tag));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  const isViewMode = mode === 'view';
  const title = mode === 'create' ? 'Create Task' : mode === 'edit' ? 'Edit Task' : 'Task Details';

  const statusOptions = Object.values(TASK_STATUS_CONFIG).map(status => ({
    id: status.value,
    label: status.label,
    onClick: () => handleChange('status', status.value)
  }));

  const priorityOptions = Object.values(PRIORITY_LEVELS).map(priority => ({
    id: priority.value,
    label: priority.label,
    icon: <span className="priority-dot" style={{ backgroundColor: priority.color }} />,
    onClick: () => handleChange('priority', priority.value)
  }));

  const assigneeOptions = [
    { id: '', label: 'Unassigned', onClick: () => handleChange('assignee_id', '') },
    ...users.map(user => ({
      id: user.id,
      label: user.username,
      onClick: () => handleChange('assignee_id', user.id)
    }))
  ];

  // Get status config by looking up the status value
  const getStatusConfig = (statusValue) => {
    const key = statusValue?.toUpperCase().replace('-', '_');
    return TASK_STATUS_CONFIG[key] || TASK_STATUS_CONFIG.NOT_STARTED;
  };
  
  const currentStatus = getStatusConfig(formData.status);
  const currentPriority = PRIORITY_LEVELS[formData.priority?.toUpperCase()] || PRIORITY_LEVELS.MEDIUM;
  const currentAssignee = users.find(u => u.id === formData.assignee_id);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="md"
      className="task-modal"
    >
      <form onSubmit={handleSubmit} className="task-modal-form">
        {/* Title */}
        <div className="task-modal-field">
          <Input
            label="Title"
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="Enter task title"
            error={errors.title}
            disabled={isViewMode}
            required
          />
        </div>

        {/* Description */}
        <div className="task-modal-field">
          <label className="task-modal-label">Description</label>
          <textarea
            className={`task-modal-textarea ${isViewMode ? 'disabled' : ''}`}
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Add a description..."
            rows={4}
            disabled={isViewMode}
          />
        </div>

        {/* Status & Priority row */}
        <div className="task-modal-row">
          <div className="task-modal-field">
            <label className="task-modal-label">Status</label>
            {isViewMode ? (
              <Badge variant={currentStatus.variant}>{currentStatus.label}</Badge>
            ) : (
              <Dropdown
                trigger={
                  <button type="button" className="task-modal-dropdown-trigger">
                    <Badge variant={currentStatus.variant}>{currentStatus.label}</Badge>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="6,9 12,15 18,9" />
                    </svg>
                  </button>
                }
                items={statusOptions}
              />
            )}
          </div>

          <div className="task-modal-field">
            <label className="task-modal-label">Priority</label>
            {isViewMode ? (
              <div className="task-modal-priority-display">
                <span className="priority-dot" style={{ backgroundColor: currentPriority.color }} />
                {currentPriority.label}
              </div>
            ) : (
              <Dropdown
                trigger={
                  <button type="button" className="task-modal-dropdown-trigger">
                    <span className="priority-dot" style={{ backgroundColor: currentPriority.color }} />
                    {currentPriority.label}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="6,9 12,15 18,9" />
                    </svg>
                  </button>
                }
                items={priorityOptions}
              />
            )}
          </div>
        </div>

        {/* Due date & Assignee row */}
        <div className="task-modal-row">
          <div className="task-modal-field">
            <Input
              type="date"
              label="Due Date"
              value={formData.due_date}
              onChange={(e) => handleChange('due_date', e.target.value)}
              disabled={isViewMode}
            />
          </div>

          <div className="task-modal-field">
            <label className="task-modal-label">Assignee</label>
            {isViewMode ? (
              <span className="task-modal-assignee-display">
                {currentAssignee?.username || 'Unassigned'}
              </span>
            ) : (
              <Dropdown
                trigger={
                  <button type="button" className="task-modal-dropdown-trigger">
                    {currentAssignee?.username || 'Unassigned'}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="6,9 12,15 18,9" />
                    </svg>
                  </button>
                }
                items={assigneeOptions}
              />
            )}
          </div>
        </div>

        {/* Tags */}
        <div className="task-modal-field">
          <label className="task-modal-label">Tags</label>
          <div className="task-modal-tags">
            {formData.tags.map((tag, index) => (
              <span key={index} className="task-modal-tag">
                {tag}
                {!isViewMode && (
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    aria-label={`Remove ${tag} tag`}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                )}
              </span>
            ))}
            {!isViewMode && (
              <input
                type="text"
                className="task-modal-tag-input"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder="Add tag..."
              />
            )}
          </div>
        </div>

        {/* Task metadata (view mode only) */}
        {isViewMode && task && (
          <div className="task-modal-metadata">
            <div className="metadata-item">
              <span className="metadata-label">Created</span>
              <span className="metadata-value">{formatDate(task.created_at, 'MMM d, yyyy h:mm a')}</span>
            </div>
            {task.updated_at && (
              <div className="metadata-item">
                <span className="metadata-label">Updated</span>
                <span className="metadata-value">{formatDate(task.updated_at, 'MMM d, yyyy h:mm a')}</span>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="task-modal-actions">
          <Button variant="ghost" type="button" onClick={onClose}>
            {isViewMode ? 'Close' : 'Cancel'}
          </Button>
          {!isViewMode && (
            <Button variant="primary" type="submit" loading={loading}>
              {mode === 'create' ? 'Create Task' : 'Save Changes'}
            </Button>
          )}
        </div>
      </form>
    </Modal>
  );
};

export default TaskModal;
