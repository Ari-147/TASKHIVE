import React from 'react';
import Tooltip from '../common/Tooltip';
import './StatsCard.css';

const StatsCard = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendLabel,
  color = 'default',
  size = 'md',
  loading = false,
  onClick,
  className = ''
}) => {
  const trendDirection = trend > 0 ? 'up' : trend < 0 ? 'down' : 'neutral';
  const trendValue = Math.abs(trend);

  const trendIcon = {
    up: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="23,6 13.5,15.5 8.5,10.5 1,18" />
        <polyline points="17,6 23,6 23,12" />
      </svg>
    ),
    down: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="23,18 13.5,8.5 8.5,13.5 1,6" />
        <polyline points="17,18 23,18 23,12" />
      </svg>
    ),
    neutral: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    )
  };

  if (loading) {
    return (
      <div className={`stats-card stats-card-${size} ${className}`}>
        <div className="stats-card-loading">
          <div className="skeleton skeleton-icon" />
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-value" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`stats-card stats-card-${size} stats-card-${color} ${onClick ? 'stats-card-clickable' : ''} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <div className="stats-card-header">
        {icon && (
          <div className="stats-card-icon">
            {icon}
          </div>
        )}
        <span className="stats-card-title">{title}</span>
      </div>

      <div className="stats-card-body">
        <span className="stats-card-value">{value}</span>
        {subtitle && (
          <span className="stats-card-subtitle">{subtitle}</span>
        )}
      </div>

      {trend !== undefined && (
        <div className={`stats-card-trend stats-card-trend-${trendDirection}`}>
          {trendIcon[trendDirection]}
          <span className="trend-value">
            {trendDirection !== 'neutral' && (trendDirection === 'up' ? '+' : '-')}
            {trendValue}%
          </span>
          {trendLabel && (
            <Tooltip content={trendLabel}>
              <span className="trend-label">{trendLabel}</span>
            </Tooltip>
          )}
        </div>
      )}
    </div>
  );
};

// Grid component for stats cards
export const StatsGrid = ({ children, columns = 4, className = '' }) => {
  return (
    <div 
      className={`stats-grid stats-grid-${columns} ${className}`}
      style={{ '--stats-columns': columns }}
    >
      {children}
    </div>
  );
};

export default StatsCard;
