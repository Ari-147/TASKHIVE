import React, { forwardRef } from 'react';
import './Button.css';

const Button = forwardRef(({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  disabled = false,
  loading = false,
  fullWidth = false,
  icon,
  iconPosition = 'left',
  onClick,
  type = 'button',
  ...props 
}, ref) => {
  const classes = [
    'btn',
    `btn-${variant}`,
    `btn-${size}`,
    fullWidth && 'btn-full-width',
    loading && 'btn-loading',
    icon && !children && 'btn-icon-only',
    className
  ].filter(Boolean).join(' ');

  const handleClick = (e) => {
    if (loading || disabled) return;
    onClick?.(e);
  };

  const renderContent = () => {
    if (loading) {
      return (
        <>
          <span className="btn-spinner">
            <svg viewBox="0 0 24 24" fill="none" className="btn-spinner-svg">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="31.4 31.4" />
            </svg>
          </span>
          <span className="btn-loading-text">{children || 'Loading...'}</span>
        </>
      );
    }

    return (
      <>
        {icon && iconPosition === 'left' && <span className="btn-icon">{icon}</span>}
        {children && <span className="btn-text">{children}</span>}
        {icon && iconPosition === 'right' && <span className="btn-icon">{icon}</span>}
      </>
    );
  };

  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      onClick={handleClick}
      disabled={disabled || loading}
      {...props}
    >
      {renderContent()}
    </button>
  );
});

Button.displayName = 'Button';

export default Button;