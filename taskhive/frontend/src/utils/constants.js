// Application constants

// Task status options - these match the backend enum exactly
export const TASK_STATUS = {
  NOT_STARTED: 'not_started',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  ON_HOLD: 'on_hold',
};

export const TASK_STATUS_LABELS = {
  [TASK_STATUS.NOT_STARTED]: 'Not Started',
  [TASK_STATUS.IN_PROGRESS]: 'In Progress',
  [TASK_STATUS.COMPLETED]: 'Completed',
  [TASK_STATUS.ON_HOLD]: 'On Hold',
};

export const TASK_STATUS_COLORS = {
  [TASK_STATUS.NOT_STARTED]: 'default',
  [TASK_STATUS.IN_PROGRESS]: 'warning',
  [TASK_STATUS.COMPLETED]: 'success',
  [TASK_STATUS.ON_HOLD]: 'danger',
};

// Task status config objects (for components that need value/label/variant)
export const TASK_STATUS_CONFIG = {
  NOT_STARTED: { value: 'not_started', label: 'Not Started', variant: 'default' },
  IN_PROGRESS: { value: 'in_progress', label: 'In Progress', variant: 'warning' },
  COMPLETED: { value: 'completed', label: 'Completed', variant: 'success' },
  ON_HOLD: { value: 'on_hold', label: 'On Hold', variant: 'danger' },
};

// Task priority levels
export const TASK_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
};

export const TASK_PRIORITY_LABELS = {
  [TASK_PRIORITY.LOW]: 'Low',
  [TASK_PRIORITY.MEDIUM]: 'Medium',
  [TASK_PRIORITY.HIGH]: 'High',
  [TASK_PRIORITY.URGENT]: 'Urgent',
};

export const TASK_PRIORITY_COLORS = {
  [TASK_PRIORITY.LOW]: 'info',
  [TASK_PRIORITY.MEDIUM]: 'primary',
  [TASK_PRIORITY.HIGH]: 'warning',
  [TASK_PRIORITY.URGENT]: 'danger',
};

// Priority levels config objects (for components that need value/label/color)
export const PRIORITY_LEVELS = {
  LOW: { value: 'low', label: 'Low', color: '#6b7280' },
  MEDIUM: { value: 'medium', label: 'Medium', color: '#3b82f6' },
  HIGH: { value: 'high', label: 'High', color: '#f59e0b' },
  URGENT: { value: 'urgent', label: 'Urgent', color: '#ef4444' },
};

// User roles
export const USER_ROLE = {
  USER: 'user',
  ADMIN: 'admin',
};

export const USER_ROLE_LABELS = {
  [USER_ROLE.USER]: 'User',
  [USER_ROLE.ADMIN]: 'Admin',
};

// User status
export const USER_STATUS = {
  ONLINE: 'online',
  OFFLINE: 'offline',
  AWAY: 'away',
  BUSY: 'busy',
};

// Message types
export const MESSAGE_TYPE = {
  TEXT: 'text',
  SYSTEM: 'system',
  TASK_CREATED: 'task_created',
  TASK_UPDATED: 'task_updated',
};

// Socket events
export const SOCKET_EVENTS = {
  // Connection
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  CONNECT_ERROR: 'connect_error',
  
  // Messages
  SEND_MESSAGE: 'send_message',
  NEW_MESSAGE: 'new_message',
  MESSAGE_HISTORY: 'message_history',
  
  // Tasks
  TASK_CREATED: 'task_created',
  TASK_UPDATED: 'task_updated',
  TASK_DELETED: 'task_deleted',
  
  // Users
  USER_JOINED: 'user_joined',
  USER_LEFT: 'user_left',
  USERS_ONLINE: 'users_online',
  
  // Typing indicators
  TYPING_START: 'typing_start',
  TYPING_STOP: 'typing_stop',
  USER_TYPING: 'user_typing',
};

// API endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  SIGNUP: '/auth/signup',
  VERIFY: '/auth/verify',
  
  // Users
  USERS: '/users',
  USER_BY_ID: (id) => `/users/${id}`,
  
  // Tasks
  TASKS: '/tasks',
  TASK_BY_ID: (id) => `/tasks/${id}`,
  USER_TASKS: (userId) => `/tasks/user/${userId}`,
  
  // Messages
  MESSAGES: '/messages',
  CONVERSATION: (userId) => `/messages/conversation/${userId}`,
};

// Local storage keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  THEME: 'theme',
  SIDEBAR_COLLAPSED: 'sidebar_collapsed',
};

// Theme options
export const THEMES = {
  DARK: 'dark',
  LIGHT: 'light',
  SYSTEM: 'system',
};

// Breakpoints (match CSS)
export const BREAKPOINTS = {
  xs: 480,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
};

// Date formats
export const DATE_FORMATS = {
  SHORT: 'MMM d',
  MEDIUM: 'MMM d, yyyy',
  LONG: 'MMMM d, yyyy',
  FULL: 'EEEE, MMMM d, yyyy',
  TIME: 'h:mm a',
  TIME_24: 'HH:mm',
  DATE_TIME: 'MMM d, yyyy h:mm a',
  ISO: "yyyy-MM-dd'T'HH:mm:ss",
};

// Pagination defaults
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

// Toast durations
export const TOAST_DURATION = {
  SHORT: 3000,
  MEDIUM: 5000,
  LONG: 8000,
};

// File upload limits
export const FILE_LIMITS = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
};

// Debounce delays
export const DEBOUNCE_DELAY = {
  SEARCH: 300,
  RESIZE: 100,
  SCROLL: 50,
};

export default {
  TASK_STATUS,
  TASK_PRIORITY,
  USER_ROLE,
  USER_STATUS,
  MESSAGE_TYPE,
  SOCKET_EVENTS,
  API_ENDPOINTS,
  STORAGE_KEYS,
  THEMES,
  BREAKPOINTS,
  DATE_FORMATS,
  PAGINATION,
  TOAST_DURATION,
  FILE_LIMITS,
  DEBOUNCE_DELAY,
};
