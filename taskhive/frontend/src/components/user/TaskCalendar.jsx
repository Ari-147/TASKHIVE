import React, { useState, useMemo } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { format, isSameDay, isToday, isPast, startOfMonth, endOfMonth } from 'date-fns';
import Badge from '../common/Badge';
import EmptyState from '../common/EmptyState';
import Tooltip from '../common/Tooltip';
import './TaskCalendar.css';

const TaskCalendar = ({ tasks = [], loading, onTaskClick }) => {
  const [date, setDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('month'); // 'month' | 'agenda'

  // Filter tasks for the selected date
  const getTasksForDate = (targetDate) => {
    return tasks.filter(task => {
      if (!task.due_date) return false;
      const taskDate = new Date(task.due_date);
      return isSameDay(taskDate, targetDate);
    });
  };

  const selectedDateTasks = getTasksForDate(date);

  // Calculate monthly stats
  const monthlyStats = useMemo(() => {
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(date);
    const monthTasks = tasks.filter(task => {
      if (!task.due_date) return false;
      const taskDate = new Date(task.due_date);
      return taskDate >= monthStart && taskDate <= monthEnd;
    });

    return {
      total: monthTasks.length,
      completed: monthTasks.filter(t => t.status === 'completed').length,
      inProgress: monthTasks.filter(t => t.status === 'in_progress').length,
      overdue: monthTasks.filter(t => 
        t.status !== 'completed' && isPast(new Date(t.due_date)) && !isToday(new Date(t.due_date))
      ).length
    };
  }, [tasks, date]);

  // Get status color for task
  const getStatusVariant = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in_progress': return 'warning';
      case 'on_hold': return 'danger';
      default: return 'default';
    }
  };

  // Get status label
  const getStatusLabel = (status) => {
    switch (status) {
      case 'not_started': return 'Not Started';
      case 'in_progress': return 'In Progress';
      case 'completed': return 'Completed';
      case 'on_hold': return 'On Hold';
      default: return status;
    }
  };

  // Create tooltip content for tasks on a date
  const getTooltipContent = (dayTasks) => {
    if (dayTasks.length === 0) return null;
    
    return (
      <div className="calendar-tooltip-content">
        <div className="tooltip-header">
          {dayTasks.length} Task{dayTasks.length > 1 ? 's' : ''}
        </div>
        <div className="tooltip-tasks">
          {dayTasks.slice(0, 3).map((task, i) => (
            <div key={i} className={`tooltip-task ${getStatusVariant(task.status)}`}>
              <span className="tooltip-task-title">{task.title}</span>
              {task.description && (
                <span className="tooltip-task-desc">
                  {task.description.length > 50 
                    ? task.description.substring(0, 50) + '...' 
                    : task.description}
                </span>
              )}
              <Badge variant={getStatusVariant(task.status)} size="xs">
                {getStatusLabel(task.status)}
              </Badge>
            </div>
          ))}
          {dayTasks.length > 3 && (
            <div className="tooltip-more">+{dayTasks.length - 3} more</div>
          )}
        </div>
      </div>
    );
  };

  // Mark dates with tasks
  const getTileContent = ({ date: tileDate, view }) => {
    if (view !== 'month') return null;

    const dayTasks = getTasksForDate(tileDate);
    if (dayTasks.length === 0) return null;

    const hasOverdue = dayTasks.some(t => 
      t.status !== 'completed' && isPast(new Date(t.due_date)) && !isToday(new Date(t.due_date))
    );

    const indicatorContent = (
      <div className={`calendar-tile-indicator ${hasOverdue ? 'overdue' : ''}`}>
        <span className="indicator-count">{dayTasks.length}</span>
        {dayTasks.length <= 3 && (
          <div className="indicator-dots">
            {dayTasks.slice(0, 3).map((task, i) => (
              <span 
                key={i} 
                className={`indicator-dot ${getStatusVariant(task.status)}`}
              />
            ))}
          </div>
        )}
      </div>
    );

    return (
      <Tooltip 
        content={getTooltipContent(dayTasks)} 
        position="top"
        maxWidth={280}
        delay={300}
      >
        {indicatorContent}
      </Tooltip>
    );
  };

  // Get tile class based on date
  const getTileClassName = ({ date: tileDate, view }) => {
    if (view !== 'month') return '';
    
    const dayTasks = getTasksForDate(tileDate);
    const classes = [];
    
    if (isToday(tileDate)) classes.push('is-today');
    if (dayTasks.some(t => t.status !== 'completed' && isPast(new Date(t.due_date)))) {
      classes.push('has-overdue');
    }
    
    return classes.join(' ');
  };

  const handleDateChange = (newDate) => {
    setDate(newDate);
  };

  const handleTaskClick = (task) => {
    onTaskClick?.(task);
  };

  if (loading) {
    return (
      <div className="task-calendar-view">
        <div className="calendar-loading">
          <div className="loading-spinner"></div>
          <p>Loading your calendar...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="task-calendar-view">
      <div className="calendar-header">
        <div className="calendar-header-left">
          <h2>My Calendar</h2>
          <p className="calendar-current-date">{format(date, 'MMMM yyyy')}</p>
        </div>
        
        <div className="calendar-header-right">
          <div className="calendar-view-toggle">
            <button 
              className={`view-toggle-btn ${viewMode === 'month' ? 'active' : ''}`}
              onClick={() => setViewMode('month')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>Month</span>
            </button>
            <button 
              className={`view-toggle-btn ${viewMode === 'agenda' ? 'active' : ''}`}
              onClick={() => setViewMode('agenda')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="8" y1="6" x2="21" y2="6" />
                <line x1="8" y1="12" x2="21" y2="12" />
                <line x1="8" y1="18" x2="21" y2="18" />
                <line x1="3" y1="6" x2="3.01" y2="6" />
                <line x1="3" y1="12" x2="3.01" y2="12" />
                <line x1="3" y1="18" x2="3.01" y2="18" />
              </svg>
              <span>Agenda</span>
            </button>
          </div>
        </div>
      </div>

      {/* Monthly stats */}
      <div className="calendar-stats">
        <div className="calendar-stat">
          <span className="stat-value">{monthlyStats.total}</span>
          <span className="stat-label">Total</span>
        </div>
        <div className="calendar-stat completed">
          <span className="stat-value">{monthlyStats.completed}</span>
          <span className="stat-label">Done</span>
        </div>
        <div className="calendar-stat in-progress">
          <span className="stat-value">{monthlyStats.inProgress}</span>
          <span className="stat-label">Active</span>
        </div>
        <div className="calendar-stat overdue">
          <span className="stat-value">{monthlyStats.overdue}</span>
          <span className="stat-label">Overdue</span>
        </div>
      </div>

      {viewMode === 'month' && (
        <div className="calendar-container">
          <Calendar
            onChange={handleDateChange}
            value={date}
            tileContent={getTileContent}
            tileClassName={getTileClassName}
            className="task-calendar"
            prev2Label={null}
            next2Label={null}
            prevLabel={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            }
            nextLabel={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            }
          />
        </div>
      )}

      {viewMode === 'agenda' && (
        <div className="calendar-agenda">
          {tasks.filter(t => t.due_date).length === 0 ? (
            <EmptyState
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              }
              title="No upcoming tasks"
              description="Tasks with due dates will appear here"
              size="sm"
            />
          ) : (
            <div className="agenda-list">
              {tasks
                .filter(t => t.due_date)
                .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
                .map(task => {
                  const taskDate = new Date(task.due_date);
                  const isOverdue = task.status !== 'completed' && isPast(taskDate) && !isToday(taskDate);
                  
                  return (
                    <div 
                      key={task.id} 
                      className={`agenda-item ${isOverdue ? 'overdue' : ''}`}
                      onClick={() => handleTaskClick(task)}
                    >
                      <div className="agenda-date">
                        <span className="agenda-day">{format(taskDate, 'd')}</span>
                        <span className="agenda-month">{format(taskDate, 'MMM')}</span>
                      </div>
                      <div className="agenda-content">
                        <h4 className="agenda-title">{task.title}</h4>
                        <div className="agenda-meta">
                          {isOverdue && (
                            <Badge variant="danger" size="sm">Overdue</Badge>
                          )}
                          {isToday(taskDate) && !isOverdue && (
                            <Badge variant="info" size="sm">Today</Badge>
                          )}
                          <Badge variant={getStatusVariant(task.status)} size="sm">
                            {getStatusLabel(task.status)}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* Selected date tasks */}
      <div className="task-list">
        <div className="task-list-header">
          <h3>Tasks for {format(date, 'MMMM d, yyyy')}</h3>
          {isToday(date) && <Badge variant="info" size="sm">Today</Badge>}
        </div>
        
        {selectedDateTasks.length === 0 ? (
          <EmptyState
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
                <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
              </svg>
            }
            title="No tasks"
            description="No tasks are due on this date"
            size="sm"
          />
        ) : (
          <ul className="task-items">
            {selectedDateTasks.map(task => {
              const taskDate = new Date(task.due_date);
              const isOverdue = task.status !== 'completed' && isPast(taskDate) && !isToday(taskDate);
              
              return (
                <li 
                  key={task.id} 
                  className={`task-item ${task.status} ${isOverdue ? 'overdue' : ''}`}
                  onClick={() => handleTaskClick(task)}
                >
                  <div className="task-item-header">
                    <div className="task-title">{task.title}</div>
                    {isOverdue && (
                      <span className="overdue-badge">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                          <circle cx="12" cy="12" r="10"/>
                          <line x1="12" y1="8" x2="12" y2="12"/>
                          <line x1="12" y1="16" x2="12.01" y2="16"/>
                        </svg>
                        Overdue
                      </span>
                    )}
                  </div>
                  
                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}
                  
                  <div className="task-item-footer">
                    <Badge variant={getStatusVariant(task.status)} size="sm">
                      {getStatusLabel(task.status)}
                    </Badge>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default TaskCalendar;