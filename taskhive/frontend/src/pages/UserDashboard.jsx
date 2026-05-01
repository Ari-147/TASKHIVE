import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import { useSocket } from '../hooks/useSocket';
import { useToast } from '../hooks/useToast';
import { usersAPI } from '../services/api';
import TaskCalendar from '../components/user/TaskCalendar';
import TaskList from '../components/user/TaskList';
import UserChatSection from '../components/user/UserChatSection';
import StatsCard, { StatsGrid } from '../components/analytics/StatsCard';
import ProgressBar from '../components/common/ProgressBar';
import Tabs from '../components/common/Tabs';
import ProfileDropdown from '../components/common/ProfileDropdown';
import WelcomeTour, { defaultWelcomeTour } from '../components/onboarding/WelcomeTour';
import './UserDashboard.css';

const UserDashboard = () => {
  const { user } = useAuth();
  const { tasks, loading, error, updateTaskStatus } = useTasks();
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
  
  const [adminUser, setAdminUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [activeView, setActiveView] = useState('tasks');
  const [showTour, setShowTour] = useState(false);

  // Check if first visit
  useEffect(() => {
    const hasSeenTour = localStorage.getItem('taskhive_tour_completed');
    if (!hasSeenTour) {
      // Small delay to ensure dashboard elements are rendered
      const timer = setTimeout(() => {
        setShowTour(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, []);

  // Fetch admin user
  useEffect(() => {
    const fetchAdminUser = async () => {
      try {
        const response = await usersAPI.getAdmin();
        if (response.data) {
          setAdminUser(response.data);
          console.log('Admin user found:', response.data);
        }
      } catch (error) {
        console.error('Error fetching admin user:', error);
        showToast('Could not connect to admin', 'error');
      }
    };

    fetchAdminUser();
  }, [showToast]);

  // Setup socket connection with admin
  useEffect(() => {
    if (!socket || !adminUser) return;

    // Join chat room with admin
    joinChatRoom(adminUser.id);
    
    // Request message history
    getMessages(adminUser.id);

    return () => {
      leaveChatRoom(adminUser.id);
    };
  }, [socket, adminUser, joinChatRoom, leaveChatRoom, getMessages]);

  // Listen for incoming messages
  useEffect(() => {
    if (!socket) return;

    const unsubscribeMessage = onMessageReceived((data) => {
      // Only add message if it's from/to the current conversation
      if (adminUser && 
          ((data.sender_id === adminUser.id && data.receiver_id === user?.id) ||
           (data.sender_id === user?.id && data.receiver_id === adminUser.id))) {
        setMessages(prev => {
          // Check if message already exists to avoid duplicates
          const exists = prev.some(m => m.id === data.id);
          if (exists) return prev;
          return [...prev, data];
        });
      }
    });

    const unsubscribeHistory = onMessagesHistory((data) => {
      if (data.user_id === adminUser?.id) {
        setMessages(data.messages);
      }
    });

    return () => {
      unsubscribeMessage();
      unsubscribeHistory();
    };
  }, [socket, adminUser, user, onMessageReceived, onMessagesHistory]);

  const handleStatusUpdate = async (taskId, newStatus) => {
    const result = await updateTaskStatus(taskId, newStatus);
    if (result.success) {
      showToast('Task updated successfully!', 'success');
    } else {
      showToast(`Error updating task: ${result.error}`, 'error');
    }
  };

  const handleSendMessage = () => {
    if (!messageInput.trim() || !adminUser) return;
    
    sendMessage(adminUser.id, messageInput);
    setMessageInput('');
  };

  const handleTourComplete = () => {
    localStorage.setItem('taskhive_tour_completed', 'true');
    setShowTour(false);
    // Ensure body overflow is reset
    document.body.style.overflow = '';
    showToast('Welcome to TaskHive! 🎉', 'success');
  };

  // Calculate stats
  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    notStarted: tasks.filter(t => t.status === 'not_started').length,
    overdue: tasks.filter(t => {
      if (!t.due_date || t.status === 'completed') return false;
      return new Date(t.due_date) < new Date();
    }).length
  };

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const tabs = [
    { id: 'tasks', label: 'My Tasks', badge: stats.notStarted > 0 ? stats.notStarted : undefined },
    { id: 'calendar', label: 'Calendar' },
    { id: 'chat', label: 'Chat' }
  ];

  return (
    <div className="user-dashboard">
      <div className="dashboard-header">
        <div className="header-left">
          <h1>Welcome back, {user?.full_name?.split(' ')[0] || user?.username}! 👋</h1>
          <p className="header-subtitle">
            {stats.notStarted > 0 
              ? `You have ${stats.notStarted} task${stats.notStarted > 1 ? 's' : ''} to start`
              : 'All caught up! Great work!'}
          </p>
        </div>
        <div className="header-right">
          <div className="completion-widget">
            <div className="completion-info">
              <span className="completion-label">Completion Rate </span>
              <span className="completion-value">{completionRate}%</span>
            </div>
            <ProgressBar value={completionRate} size="sm" showLabel={false} />
          </div>
          <ProfileDropdown />
        </div>
      </div>

      {/* Quick Stats */}
      <StatsGrid columns={4} className="dashboard-stats">
        <StatsCard
          title="Total Tasks"
          value={stats.total}
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <path d="M9 12l2 2 4-4"/>
            </svg>
          }
          size="sm"
        />
        <StatsCard
          title="Completed"
          value={stats.completed}
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20,6 9,17 4,12"/>
            </svg>
          }
          color="success"
          size="sm"
        />
        <StatsCard
          title="In Progress"
          value={stats.inProgress}
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12,6 12,12 16,14"/>
            </svg>
          }
          color="info"
          size="sm"
        />
        <StatsCard
          title="Overdue"
          value={stats.overdue}
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          }
          color={stats.overdue > 0 ? 'danger' : 'default'}
          size="sm"
        />
      </StatsGrid>

      {/* Main Content */}
      <div className="dashboard-content">
        <div className="main-section">
          <Tabs 
            tabs={tabs} 
            activeTab={activeView} 
            onChange={setActiveView}
            className="dashboard-tabs"
          />

          <div className="tab-content">
            {activeView === 'tasks' && (
              <div className="task-wrapper">
                <TaskList
                  tasks={tasks}
                  loading={loading}
                  error={error}
                  onStatusUpdate={handleStatusUpdate}
                />
              </div>
            )}
            
            {activeView === 'calendar' && (
              <div className="calendar-wrapper">
                <TaskCalendar tasks={tasks} loading={loading} />
              </div>
            )}
            
            {activeView === 'chat' && (
              <div className="chat-wrapper mobile-chat">
                <UserChatSection
                  messages={messages}
                  messageInput={messageInput}
                  setMessageInput={setMessageInput}
                  onSendMessage={handleSendMessage}
                  adminUser={adminUser}
                  currentUserId={user?.id}
                />
              </div>
            )}
          </div>
        </div>

        {/* Side panel - visible only on desktop, hidden when chat tab is active on mobile */}
        <div className="side-section desktop-chat">
          <UserChatSection
            messages={messages}
            messageInput={messageInput}
            setMessageInput={setMessageInput}
            onSendMessage={handleSendMessage}
            adminUser={adminUser}
            currentUserId={user?.id}
          />
        </div>
      </div>

      {/* Welcome Tour */}
      <WelcomeTour
        steps={defaultWelcomeTour}
        isOpen={showTour}
        onClose={() => {
          setShowTour(false);
          document.body.style.overflow = '';
        }}
        onComplete={handleTourComplete}
      />
    </div>
  );
};

export default UserDashboard;