import React from 'react';
import './Badge.css';

const Badge = ({
  children,
  variant = 'primary',
  size = 'md',
  dot = false,
  outline = false,
  rounded = false,
  className = '',
  ...props
}) => {
  const classes = [
    'badge-component',
    `badge-${variant}`,
    `badge-size-${size}`,
    outline && 'badge-outline',
    rounded && 'badge-rounded',
    dot && 'badge-dot',
    className
  ].filter(Boolean).join(' ');

  if (dot) {
    return (
      <span className={classes} {...props}>
        <span className="badge-dot-indicator" />
        {children}
      </span>
    );
  }

  return (
    <span className={classes} {...props}>
      {children}
    </span>
  );
};

// Preset badges for common use cases
export const StatusBadge = ({ status, className = '' }) => {
  const statusConfig = {
    pending: { variant: 'warning', label: 'Pending' },
    'in-progress': { variant: 'info', label: 'In Progress' },
    completed: { variant: 'success', label: 'Completed' },
    overdue: { variant: 'danger', label: 'Overdue' },
    cancelled: { variant: 'secondary', label: 'Cancelled' }
  };

  const config = statusConfig[status] || { variant: 'secondary', label: status };

  return (
    <Badge variant={config.variant} size="sm" className={className}>
      {config.label}
    </Badge>
  );
};

export const PriorityBadge = ({ priority, className = '' }) => {
  const priorityConfig = {
    high: { variant: 'danger', label: 'High' },
    medium: { variant: 'warning', label: 'Medium' },
    low: { variant: 'success', label: 'Low' }
  };

  const config = priorityConfig[priority] || { variant: 'secondary', label: priority };

  return (
    <Badge variant={config.variant} size="sm" className={className}>
      {config.label}
    </Badge>
  );
};

export const RoleBadge = ({ role, className = '' }) => {
  const roleConfig = {
    admin: { variant: 'danger', label: 'Admin' },
    user: { variant: 'primary', label: 'User' },
    moderator: { variant: 'info', label: 'Moderator' }
  };

  const config = roleConfig[role] || { variant: 'secondary', label: role };

  return (
    <Badge variant={config.variant} size="sm" className={className}>
      {config.label}
    </Badge>
  );
};

export const CountBadge = ({ count, max = 99, className = '' }) => {
  const displayCount = count > max ? `${max}+` : count;

  return (
    <Badge variant="danger" size="sm" rounded className={`count-badge ${className}`}>
      {displayCount}
    </Badge>
  );
};

export default Badge;
