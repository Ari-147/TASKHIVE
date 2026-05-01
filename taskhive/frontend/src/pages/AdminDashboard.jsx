import React, { useState, useEffect, useCallback } from 'react';
import { usersAPI, messagesAPI, tasksAPI } from '../services/api';
import { useSocket } from '../hooks/useSocket';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import UserList from '../components/admin/UserList';
import ChatSection from '../components/admin/ChatSection';
import CalendarView from '../components/admin/CalendarView';
import TaskConfirmation from '../components/admin/TaskConfirmation';
import StatsCard, { StatsGrid } from '../components/analytics/StatsCard';
import TaskChart from '../components/analytics/TaskChart';
import Tabs from '../components/common/Tabs';
import ProfileDropdown from '../components/common/ProfileDropdown';
import Badge from '../components/common/Badge';
import Avatar from '../components/common/Avatar';
import EmptyState from '../components/common/EmptyState';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [showTaskConfirmation, setShowTaskConfirmation] = useState(false);
  const [taskAnalysis, setTaskAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('chat');
  
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const { 
    socket, 
    joinChatRoom, 
    leaveChatRoom, 
    sendMessage, 
    getMessages,
    onMessageReceived, 
    onMessagesHistory 
  } = useSocket();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await usersAPI.getAll();
        setUsers(response.data.filter(user => user.role === 'user'));
        setLoading(false);
      } catch (error) {
        console.error('Error fetching users:', error);
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await tasksAPI.getAll();
        setTasks(response.data);
      } catch (error) {
        console.error('Error fetching tasks:', error);
      }
    };

    fetchTasks();
  }, []);

  // Setup socket connection with selected user
  useEffect(() => {
    if (!socket || !selectedUser) return;

    // Join chat room with selected user
    joinChatRoom(selectedUser.id);
    
    // Request message history
    getMessages(selectedUser.id);

    return () => {
      leaveChatRoom(selectedUser.id);
    };
  }, [socket, selectedUser, joinChatRoom, leaveChatRoom, getMessages]);

  // Listen for incoming messages
  useEffect(() => {
    if (!socket || !currentUser) return;

    const unsubscribeMessage = onMessageReceived((data) => {
      // Only add message if it's from/to the current conversation
      if (selectedUser && 
          ((data.sender_id === selectedUser.id && data.receiver_id === currentUser.id) ||
           (data.sender_id === currentUser.id && data.receiver_id === selectedUser.id))) {
        setMessages(prev => {
          // Check if message already exists to avoid duplicates
          const exists = prev.some(m => m.id === data.id);
          if (exists) return prev;
          return [...prev, data];
        });
        
        // Check for task analysis
        if (data.analysis && data.analysis.is_task && data.sender_id === currentUser.id) {
          setTaskAnalysis(data.analysis);
          setShowTaskConfirmation(true);
        }
      }
    });

    const unsubscribeHistory = onMessagesHistory((data) => {
      if (data.user_id === selectedUser?.id) {
        setMessages(data.messages);
      }
    });

    return () => {
      unsubscribeMessage();
      unsubscribeHistory();
    };
  }, [socket, selectedUser, currentUser, onMessageReceived, onMessagesHistory]);

  const handleSendMessage = useCallback(() => {
    if (!messageInput.trim() || !selectedUser) return;

    sendMessage(selectedUser.id, messageInput);
    setMessageInput('');
  }, [messageInput, selectedUser, sendMessage]);

  const handleConfirmTask = async (taskData) => {
    if (!selectedUser) return;

    try {
      // Format the due_date as ISO string if it exists
      const formattedDueDate = taskData.due_date 
        ? (taskData.due_date instanceof Date 
            ? taskData.due_date.toISOString() 
            : new Date(taskData.due_date).toISOString())
        : null;

      await tasksAPI.create({
        title: taskData.title,
        description: taskData.description,
        assignee_id: selectedUser.id,
        due_date: formattedDueDate
      });

      // Refresh tasks
      const response = await tasksAPI.getAll();
      setTasks(response.data);

      setShowTaskConfirmation(false);
      setTaskAnalysis(null);
      showToast('Task created successfully!', 'success');
    } catch (error) {
      console.error('Error creating task:', error);
      showToast('Failed to create task', 'error');
    }
  };

  const handleCancelTask = () => {
    setShowTaskConfirmation(false);
    setTaskAnalysis(null);
  };

  // Calculate stats
  const stats = {
    totalTasks: tasks.length,
    completedTasks: tasks.filter(t => t.status === 'completed').length,
    notStartedTasks: tasks.filter(t => t.status === 'not_started').length,
    activeUsers: users.length
  };

  const taskStatusData = [
    { label: 'Completed', value: stats.completedTasks, color: '#22c55e' },
    { label: 'In Progress', value: tasks.filter(t => t.status === 'in_progress').length, color: '#3b82f6' },
    { label: 'Not Started', value: stats.notStartedTasks, color: '#f59e0b' }
  ];

  const tabs = [
    { id: 'chat', label: 'Chat' },
    { id: 'tasks', label: 'Task Assignments' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'calendar', label: 'Calendar' }
  ];

  // Get status variant for badges
  const getStatusVariant = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in_progress': return 'warning';
      case 'on_hold': return 'danger';
      default: return 'default';
    }
  };

  // Format status label
  const formatStatus = (status) => {
    return status?.replace('_', ' ') || 'Unknown';
  };

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <div className="header-left">
          <h1>Admin Dashboard</h1>
          <p className="header-subtitle">Manage users, tasks, and communications</p>
        </div>
        <div className="header-right">
          <div className="admin-badge">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>
            </svg>
            Admin
          </div>
          <ProfileDropdown />
        </div>
      </div>

      {/* Stats Overview */}
      <StatsGrid columns={4} className="dashboard-stats">
        <StatsCard
          title="Total Tasks"
          value={stats.totalTasks}
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 11l3 3L22 4"/>
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
            </svg>
          }
          color="primary"
        />
        <StatsCard
          title="Completed"
          value={stats.completedTasks}
          subtitle={`${stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0}% completion rate`}
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20,6 9,17 4,12"/>
            </svg>
          }
          color="success"
        />
        <StatsCard
          title="Not Started"
          value={stats.notStartedTasks}
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12,6 12,12 16,14"/>
            </svg>
          }
          color="warning"
        />
        <StatsCard
          title="Active Users"
          value={stats.activeUsers}
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          }
          color="info"
        />
      </StatsGrid>
      
      <div className="dashboard-content">
        <div className="sidebar">
          <UserList
            users={users}
            selectedUser={selectedUser}
            onSelectUser={setSelectedUser}
            loading={loading}
          />
        </div>
        
        <div className="main-content">
          <Tabs 
            tabs={tabs} 
            activeTab={activeTab} 
            onChange={setActiveTab}
            className="main-tabs"
          />

          <div className="tab-content">
            {activeTab === 'chat' && (
              <div className="chat-section">
                <ChatSection
                  messages={messages}
                  selectedUser={selectedUser}
                  messageInput={messageInput}
                  setMessageInput={setMessageInput}
                  onSendMessage={handleSendMessage}
                  currentUserId={currentUser?.id}
                />
              </div>
            )}

            {activeTab === 'tasks' && (
              <div className="tasks-assignments-section">
                <div className="tasks-assignments-header">
                  <h3>All Task Assignments</h3>
                  <span className="tasks-count">{tasks.length} tasks</span>
                </div>
                {tasks.length === 0 ? (
                  <EmptyState
                    icon={
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M9 11l3 3L22 4"/>
                        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                      </svg>
                    }
                    title="No tasks yet"
                    description="Tasks will appear here when you assign them to users"
                  />
                ) : (
                  <div className="tasks-assignments-list">
                    {tasks.map(task => (
                      <div key={task.id} className="task-assignment-card">
                        <div className="task-assignment-main">
                          <div className="task-assignment-title">{task.title}</div>
                          {task.description && (
                            <p className="task-assignment-desc">{task.description}</p>
                          )}
                        </div>
                        <div className="task-assignment-meta">
                          <div className="task-assignee-info">
                            <Avatar 
                              name={task.assignee?.full_name || 'Unknown'} 
                              size="sm" 
                            />
                            <div className="assignee-details">
                              <span className="assignee-name">{task.assignee?.full_name || 'Unassigned'}</span>
                              <span className="assignee-email">{task.assignee?.email || ''}</span>
                            </div>
                          </div>
                          <div className="task-assignment-info">
                            <Badge variant={getStatusVariant(task.status)} size="sm">
                              {formatStatus(task.status)}
                            </Badge>
                            {task.due_date && (
                              <span className="task-due-date">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                                  <line x1="16" y1="2" x2="16" y2="6"/>
                                  <line x1="8" y1="2" x2="8" y2="6"/>
                                  <line x1="3" y1="10" x2="21" y2="10"/>
                                </svg>
                                {new Date(task.due_date).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {activeTab === 'analytics' && (
              <div className="analytics-section">
                <TaskChart
                  data={taskStatusData}
                  type="donut"
                  title="Task Status Distribution"
                  height={250}
                />
              </div>
            )}
            
            {activeTab === 'calendar' && (
              <div className="calendar-section">
                <CalendarView tasks={tasks} />
              </div>
            )}
          </div>
        </div>
      </div>
      
      {showTaskConfirmation && (
        <TaskConfirmation
          taskAnalysis={taskAnalysis}
          assignee={selectedUser}
          onConfirm={handleConfirmTask}
          onCancel={handleCancelTask}
        />
      )}
    </div>
  );
};

export default AdminDashboard;