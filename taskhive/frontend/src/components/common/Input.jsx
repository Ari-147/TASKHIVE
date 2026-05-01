import React, { useState, forwardRef } from 'react';
import './Input.css';

const Input = forwardRef(({ 
  label, 
  type = 'text', 
  placeholder = '', 
  value = '', 
  onChange,
  onBlur,
  className = '',
  error = '',
  helperText = '',
  required = false,
  disabled = false,
  size = 'md',
  icon,
  iconPosition = 'left',
  clearable = false,
  onClear,
  ...props 
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const inputType = type === 'password' && showPassword ? 'text' : type;

  const handleFocus = (e) => {
    setIsFocused(true);
    props.onFocus?.(e);
  };

  const handleBlur = (e) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const handleClear = () => {
    if (onClear) {
      onClear();
    } else if (onChange) {
      // Create synthetic event
      onChange({ target: { value: '' } });
    }
  };

  const containerClasses = [
    'input-wrapper',
    `input-${size}`,
    isFocused && 'input-focused',
    error && 'input-error',
    disabled && 'input-disabled',
    icon && iconPosition === 'left' && 'input-has-icon-left',
    icon && iconPosition === 'right' && 'input-has-icon-right',
    (type === 'password' || clearable) && 'input-has-action',
  ].filter(Boolean).join(' ');

  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="form-label-required">*</span>}
        </label>
      )}
      <div className={containerClasses}>
        {icon && iconPosition === 'left' && (
          <span className="input-icon input-icon-left">{icon}</span>
        )}
        
        <input
          ref={ref}
          type={inputType}
          className="form-input"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={error ? 'input-error' : helperText ? 'input-helper' : undefined}
          {...props}
        />
        
        {icon && iconPosition === 'right' && !type === 'password' && !clearable && (
          <span className="input-icon input-icon-right">{icon}</span>
        )}
        
        {type === 'password' && (
          <button
            type="button"
            className="input-action"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        )}
        
        {clearable && value && !disabled && type !== 'password' && (
          <button
            type="button"
            className="input-action"
            onClick={handleClear}
            tabIndex={-1}
            aria-label="Clear input"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
      
      {error && (
        <div id="input-error" className="input-message input-message-error">
          {error}
        </div>
      )}
      {helperText && !error && (
        <div id="input-helper" className="input-message">
          {helperText}
        </div>
      )}
    </div>
  );
});

Input.displayName = 'Input';

// Textarea variant
export const Textarea = forwardRef(({
  label,
  value = '',
  onChange,
  placeholder = '',
  error = '',
  helperText = '',
  required = false,
  disabled = false,
  rows = 4,
  maxLength,
  showCount = false,
  resize = 'vertical',
  className = '',
  ...props
}, ref) => {
  const [isFocused, setIsFocused] = useState(false);

  const containerClasses = [
    'input-wrapper',
    'textarea-wrapper',
    isFocused && 'input-focused',
    error && 'input-error',
    disabled && 'input-disabled',
  ].filter(Boolean).join(' ');

  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="form-label-required">*</span>}
        </label>
      )}
      <div className={containerClasses}>
        <textarea
          ref={ref}
          className="form-textarea"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          rows={rows}
          maxLength={maxLength}
          style={{ resize }}
          aria-invalid={!!error}
          {...props}
        />
      </div>
      
      <div className="textarea-footer">
        {error && (
          <div className="input-message input-message-error">{error}</div>
        )}
        {helperText && !error && (
          <div className="input-message">{helperText}</div>
        )}
        {showCount && maxLength && (
          <div className="textarea-count">
            {value.length}/{maxLength}
          </div>
        )}
      </div>
    </div>
  );
});

Textarea.displayName = 'Textarea';

export default Input;