import React, { useState, useMemo } from 'react';
import Button from '../common/Button';
import Dropdown from '../common/Dropdown';
import SearchInput from '../common/SearchInput';
import Badge from '../common/Badge';
import { TASK_STATUS_CONFIG, PRIORITY_LEVELS } from '../../utils/constants';
import './TaskFilters.css';

const TaskFilters = ({
  filters = {},
  onFilterChange,
  onClearFilters,
  showSearch = true,
  showStatusFilter = true,
  showPriorityFilter = true,
  showDateFilter = true,
  showSortOptions = true,
  compact = false,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.status && filters.status.length > 0) count++;
    if (filters.priority && filters.priority.length > 0) count++;
    if (filters.dateRange) count++;
    if (filters.search) count++;
    return count;
  }, [filters]);

  const statusOptions = Object.values(TASK_STATUS_CONFIG).map(status => ({
    id: status.value,
    label: status.label,
    selected: filters.status?.includes(status.value),
    onClick: () => {
      const current = filters.status || [];
      const updated = current.includes(status.value)
        ? current.filter(s => s !== status.value)
        : [...current, status.value];
      onFilterChange?.({ ...filters, status: updated });
    }
  }));

  const priorityOptions = Object.values(PRIORITY_LEVELS).map(priority => ({
    id: priority.value,
    label: priority.label,
    icon: (
      <span 
        className="priority-indicator" 
        style={{ backgroundColor: priority.color }}
      />
    ),
    selected: filters.priority?.includes(priority.value),
    onClick: () => {
      const current = filters.priority || [];
      const updated = current.includes(priority.value)
        ? current.filter(p => p !== priority.value)
        : [...current, priority.value];
      onFilterChange?.({ ...filters, priority: updated });
    }
  }));

  const dateRangeOptions = [
    { id: 'today', label: 'Today', value: 'today' },
    { id: 'tomorrow', label: 'Tomorrow', value: 'tomorrow' },
    { id: 'this_week', label: 'This week', value: 'this_week' },
    { id: 'next_week', label: 'Next week', value: 'next_week' },
    { id: 'overdue', label: 'Overdue', value: 'overdue' },
    { id: 'no_date', label: 'No due date', value: 'no_date' }
  ].map(option => ({
    ...option,
    selected: filters.dateRange === option.value,
    onClick: () => {
      onFilterChange?.({ 
        ...filters, 
        dateRange: filters.dateRange === option.value ? null : option.value 
      });
    }
  }));

  const sortOptions = [
    { id: 'newest', label: 'Newest first', value: { field: 'created_at', order: 'desc' } },
    { id: 'oldest', label: 'Oldest first', value: { field: 'created_at', order: 'asc' } },
    { id: 'due_asc', label: 'Due date (earliest)', value: { field: 'due_date', order: 'asc' } },
    { id: 'due_desc', label: 'Due date (latest)', value: { field: 'due_date', order: 'desc' } },
    { id: 'priority_high', label: 'Priority (high to low)', value: { field: 'priority', order: 'desc' } },
    { id: 'priority_low', label: 'Priority (low to high)', value: { field: 'priority', order: 'asc' } },
    { id: 'title', label: 'Alphabetical', value: { field: 'title', order: 'asc' } }
  ].map(option => ({
    ...option,
    selected: filters.sort?.field === option.value.field && filters.sort?.order === option.value.order,
    onClick: () => {
      onFilterChange?.({ ...filters, sort: option.value });
    }
  }));

  const handleSearchChange = (value) => {
    onFilterChange?.({ ...filters, search: value });
  };

  const handleClearAll = () => {
    onClearFilters?.();
  };

  return (
    <div className={`task-filters ${compact ? 'task-filters-compact' : ''} ${className}`}>
      {/* Main filters row */}
      <div className="task-filters-main">
        {/* Search */}
        {showSearch && (
          <SearchInput
            value={filters.search || ''}
            onChange={handleSearchChange}
            placeholder="Search tasks..."
            className="task-filters-search"
          />
        )}

        {/* Filter buttons */}
        <div className="task-filters-buttons">
          {/* Status filter */}
          {showStatusFilter && (
            <Dropdown
              trigger={
                <Button 
                  variant="ghost" 
                  size="sm"
                  className={filters.status?.length > 0 ? 'filter-active' : ''}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12,6 12,12 16,14" />
                  </svg>
                  Status
                  {filters.status?.length > 0 && (
                    <Badge variant="primary" size="sm">{filters.status.length}</Badge>
                  )}
                </Button>
              }
              items={statusOptions}
              position="bottom-left"
              multiSelect
            />
          )}

          {/* Priority filter */}
          {showPriorityFilter && (
            <Dropdown
              trigger={
                <Button 
                  variant="ghost" 
                  size="sm"
                  className={filters.priority?.length > 0 ? 'filter-active' : ''}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                  </svg>
                  Priority
                  {filters.priority?.length > 0 && (
                    <Badge variant="primary" size="sm">{filters.priority.length}</Badge>
                  )}
                </Button>
              }
              items={priorityOptions}
              position="bottom-left"
              multiSelect
            />
          )}

          {/* Date filter */}
          {showDateFilter && (
            <Dropdown
              trigger={
                <Button 
                  variant="ghost" 
                  size="sm"
                  className={filters.dateRange ? 'filter-active' : ''}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  Due date
                  {filters.dateRange && (
                    <Badge variant="primary" size="sm">1</Badge>
                  )}
                </Button>
              }
              items={dateRangeOptions}
              position="bottom-left"
            />
          )}

          {/* More filters toggle (mobile) */}
          <Button
            variant="ghost"
            size="sm"
            className="task-filters-more"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="4" y1="21" x2="4" y2="14" />
              <line x1="4" y1="10" x2="4" y2="3" />
              <line x1="12" y1="21" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12" y2="3" />
              <line x1="20" y1="21" x2="20" y2="16" />
              <line x1="20" y1="12" x2="20" y2="3" />
              <line x1="1" y1="14" x2="7" y2="14" />
              <line x1="9" y1="8" x2="15" y2="8" />
              <line x1="17" y1="16" x2="23" y2="16" />
            </svg>
            Filters
            {activeFiltersCount > 0 && (
              <Badge variant="primary" size="sm">{activeFiltersCount}</Badge>
            )}
          </Button>
        </div>

        {/* Sort */}
        {showSortOptions && (
          <Dropdown
            trigger={
              <Button variant="ghost" size="sm" className="task-filters-sort">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <polyline points="19,12 12,19 5,12" />
                </svg>
                Sort
              </Button>
            }
            items={sortOptions}
            position="bottom-right"
          />
        )}

        {/* Clear filters */}
        {activeFiltersCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
            className="task-filters-clear"
          >
            Clear all
          </Button>
        )}
      </div>

      {/* Active filters display */}
      {activeFiltersCount > 0 && (
        <div className="task-filters-active">
          {filters.status?.map(status => {
            const statusConfig = TASK_STATUS_CONFIG[status.toUpperCase().replace('-', '_')];
            return (
              <span key={status} className="active-filter-chip">
                {statusConfig?.label || status}
                <button
                  onClick={() => {
                    const updated = filters.status.filter(s => s !== status);
                    onFilterChange?.({ ...filters, status: updated });
                  }}
                  aria-label={`Remove ${statusConfig?.label || status} filter`}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </span>
            );
          })}
          {filters.priority?.map(priority => {
            const priorityConfig = PRIORITY_LEVELS[priority.toUpperCase()];
            return (
              <span key={priority} className="active-filter-chip">
                <span 
                  className="chip-priority-dot" 
                  style={{ backgroundColor: priorityConfig?.color }}
                />
                {priorityConfig?.label || priority}
                <button
                  onClick={() => {
                    const updated = filters.priority.filter(p => p !== priority);
                    onFilterChange?.({ ...filters, priority: updated });
                  }}
                  aria-label={`Remove ${priorityConfig?.label || priority} filter`}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </span>
            );
          })}
          {filters.dateRange && (
            <span className="active-filter-chip">
              {dateRangeOptions.find(o => o.value === filters.dateRange)?.label}
              <button
                onClick={() => onFilterChange?.({ ...filters, dateRange: null })}
                aria-label="Remove date filter"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskFilters;
