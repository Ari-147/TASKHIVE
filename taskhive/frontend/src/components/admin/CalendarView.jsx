import React, { useState, useMemo } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { format, isSameDay, isToday, isPast, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import Badge from '../common/Badge';
import EmptyState from '../common/EmptyState';
import Avatar from '../common/Avatar';
import Tooltip from '../common/Tooltip';
import './CalendarView.css';

const CalendarView = ({ tasks = [], onTaskClick, onDateSelect }) => {
    const [date, setDate] = useState(new Date());
    const [viewMode, setViewMode] = useState('month'); // 'month' | 'week' | 'agenda'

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
            overdue: monthTasks.filter(t => t.status !== 'completed' && isPast(new Date(t.due_date)) && !isToday(new Date(t.due_date))).length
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

    // Get priority color
    const getPriorityClass = (priority) => {
        switch (priority) {
            case 'high': return 'priority-high';
            case 'medium': return 'priority-medium';
            case 'low': return 'priority-low';
            default: return '';
        }
    };

    // Get tooltip content for calendar tiles
    const getTooltipContent = (dayTasks) => {
        return (
            <div className="calendar-tooltip-content">
                <div className="tooltip-header">
                    <strong>{dayTasks.length} Task{dayTasks.length !== 1 ? 's' : ''}</strong>
                </div>
                <div className="tooltip-tasks">
                    {dayTasks.slice(0, 4).map((task, i) => (
                        <div key={i} className="tooltip-task">
                            <div className="tooltip-task-title">{task.title}</div>
                            {task.assignee && (
                                <div className="tooltip-task-assignee">
                                    <Avatar name={task.assignee.full_name} size="xs" />
                                    <span>{task.assignee.full_name}</span>
                                </div>
                            )}
                            {task.description && (
                                <div className="tooltip-task-desc">{task.description.slice(0, 60)}{task.description.length > 60 ? '...' : ''}</div>
                            )}
                            <div className="tooltip-task-status">
                                <span className={`status-badge ${getStatusVariant(task.status)}`}>
                                    {task.status.replace('_', ' ')}
                                </span>
                                {task.priority && (
                                    <span className={`priority-badge ${task.priority}`}>
                                        {task.priority}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                    {dayTasks.length > 4 && (
                        <div className="tooltip-more">+{dayTasks.length - 4} more</div>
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
        const hasHighPriority = dayTasks.some(t => t.priority === 'high');

        return (
            <Tooltip content={getTooltipContent(dayTasks)} position="top" maxWidth={320} delay={300}>
                <div className={`calendar-tile-indicator ${hasOverdue ? 'overdue' : ''} ${hasHighPriority ? 'high-priority' : ''}`}>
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
            </Tooltip>
        );
    };

    // Get tile class based on date
    const getTileClassName = ({ date: tileDate, view }) => {
        if (view !== 'month') return '';
        
        const dayTasks = getTasksForDate(tileDate);
        const classes = [];
        
        if (isToday(tileDate)) classes.push('is-today');
        if (dayTasks.some(t => t.priority === 'high')) classes.push('has-high-priority');
        if (dayTasks.some(t => t.status !== 'completed' && isPast(new Date(t.due_date)))) {
            classes.push('has-overdue');
        }
        
        return classes.join(' ');
    };

    const handleDateChange = (newDate) => {
        setDate(newDate);
        onDateSelect?.(newDate);
    };

    const handleTaskClick = (task) => {
        onTaskClick?.(task);
    };

    return (
        <div className="calendar-view">
            <div className="calendar-header">
                <div className="calendar-header-left">
                    <h2>Task Calendar</h2>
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
                            Month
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
                            Agenda
                        </button>
                    </div>
                </div>
            </div>

            {/* Monthly stats */}
            <div className="calendar-stats">
                <div className="calendar-stat">
                    <span className="stat-value">{monthlyStats.total}</span>
                    <span className="stat-label">Total Tasks</span>
                </div>
                <div className="calendar-stat completed">
                    <span className="stat-value">{monthlyStats.completed}</span>
                    <span className="stat-label">Completed</span>
                </div>
                <div className="calendar-stat in-progress">
                    <span className="stat-value">{monthlyStats.inProgress}</span>
                    <span className="stat-label">In Progress</span>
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
                    {/* Agenda view - show tasks grouped by date */}
                    <div className="agenda-list">
                        {tasks.filter(t => t.due_date).sort((a, b) => new Date(a.due_date) - new Date(b.due_date)).slice(0, 20).map(task => (
                            <div 
                                key={task.id} 
                                className={`agenda-item ${getPriorityClass(task.priority)}`}
                                onClick={() => handleTaskClick(task)}
                            >
                                <div className="agenda-date">
                                    <span className="agenda-day">{format(new Date(task.due_date), 'd')}</span>
                                    <span className="agenda-month">{format(new Date(task.due_date), 'MMM')}</span>
                                </div>
                                <div className="agenda-content">
                                    <h4 className="agenda-title">{task.title}</h4>
                                    <div className="agenda-meta">
                                        {task.assignee && (
                                            <span className="agenda-assignee">
                                                <Avatar 
                                                    name={task.assignee.full_name} 
                                                    size="xs" 
                                                />
                                                {task.assignee.full_name}
                                            </span>
                                        )}
                                        <Badge variant={getStatusVariant(task.status)} size="sm">
                                            {task.status.replace('_', ' ')}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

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
                            </svg>
                        }
                        title="No tasks"
                        description="No tasks are due on this date"
                        size="sm"
                    />
                ) : (
                    <ul className="task-items">
                        {selectedDateTasks.map(task => (
                            <li 
                                key={task.id} 
                                className={`task-item ${getPriorityClass(task.priority)}`}
                                onClick={() => handleTaskClick(task)}
                            >
                                <div className="task-item-header">
                                    <div className="task-title">{task.title}</div>
                                    {task.priority && (
                                        <Tooltip content={`${task.priority} priority`}>
                                            <span className={`task-priority-indicator ${task.priority}`}>
                                                {task.priority === 'high' && '!!!'}
                                                {task.priority === 'medium' && '!!'}
                                                {task.priority === 'low' && '!'}
                                            </span>
                                        </Tooltip>
                                    )}
                                </div>
                                
                                {task.description && (
                                    <p className="task-description">{task.description}</p>
                                )}
                                
                                <div className="task-item-footer">
                                    {task.assignee && (
                                        <div className="task-assignee">
                                            <Avatar 
                                                name={task.assignee.full_name} 
                                                size="xs" 
                                            />
                                            <span>{task.assignee.full_name}</span>
                                        </div>
                                    )}
                                    <Badge variant={getStatusVariant(task.status)} size="sm">
                                        {task.status.replace('_', ' ')}
                                    </Badge>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default CalendarView;