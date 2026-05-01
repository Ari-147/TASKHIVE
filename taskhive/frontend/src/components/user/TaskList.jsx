import React, { useState, useMemo } from 'react';
import TaskItem from './TaskItem';
import SearchInput from '../common/SearchInput';
import Skeleton from '../common/Skeleton';
import EmptyState from '../common/EmptyState';
import Badge from '../common/Badge';
import Tabs from '../common/Tabs';
import { TASK_STATUS, TASK_STATUS_LABELS } from '../../utils/constants';
import './TaskList.css';

const TaskList = ({ tasks, loading, error, onStatusUpdate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const filterTabs = [
    { id: 'all', label: 'All', badge: tasks.length },
    { id: TASK_STATUS.NOT_STARTED, label: 'Not Started', badge: tasks.filter(t => t.status === TASK_STATUS.NOT_STARTED).length },
    { id: TASK_STATUS.IN_PROGRESS, label: 'In Progress', badge: tasks.filter(t => t.status === TASK_STATUS.IN_PROGRESS).length },
    { id: TASK_STATUS.COMPLETED, label: 'Completed', badge: tasks.filter(t => t.status === TASK_STATUS.COMPLETED).length },
  ];

  const filteredTasks = useMemo(() => {
    let filtered = tasks;

    // Filter by status
    if (activeFilter !== 'all') {
      filtered = filtered.filter(t => t.status === activeFilter);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(task =>
        task.title?.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [tasks, activeFilter, searchQuery]);

  if (loading) {
    return (
      <div className="task-list">
        <div className="task-list-header">
          <h2 className="task-list-title">My Tasks</h2>
        </div>
        <div className="task-items">
          {[1, 2, 3].map(i => (
            <div key={i} className="task-skeleton">
              <div className="task-skeleton-header">
                <Skeleton variant="text" width="60%" />
                <Skeleton variant="rectangle" width="80px" height="24px" />
              </div>
              <Skeleton variant="text" width="100%" />
              <Skeleton variant="text" width="80%" />
              <div className="task-skeleton-footer">
                <Skeleton variant="text" width="100px" size="sm" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="task-list">
        <EmptyState
          variant="error"
          title="Failed to load tasks"
          description={error}
          actionLabel="Retry"
          onAction={() => window.location.reload()}
        />
      </div>
    );
  }

  return (
    <div className="task-list">
      <div className="task-list-header">
        <div className="task-list-title-row">
          <h2 className="task-list-title">My Tasks</h2>
          <Badge variant="primary" size="sm">{tasks.length}</Badge>
        </div>
        
        <div className="task-list-filters">
          <SearchInput
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={setSearchQuery}
            size="sm"
          />
        </div>

        <Tabs
          tabs={filterTabs}
          activeTab={activeFilter}
          onChange={setActiveFilter}
          variant="pills"
          size="sm"
        />
      </div>

      {filteredTasks.length === 0 ? (
        <EmptyState
          variant="tasks"
          title={searchQuery ? 'No tasks found' : `No ${activeFilter !== 'all' ? TASK_STATUS_LABELS[activeFilter]?.toLowerCase() : ''} tasks`}
          description={searchQuery ? 'Try a different search term' : 'Tasks will appear here when assigned by admin'}
        />
      ) : (
        <div className="task-items">
          {filteredTasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              onStatusUpdate={onStatusUpdate}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskList;