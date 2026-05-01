import React, { useState, useRef, useEffect, useCallback } from 'react';
import './SearchInput.css';

const SearchInput = ({
  value = '',
  onChange,
  onSearch,
  placeholder = 'Search...',
  debounceMs = 300,
  showClearButton = true,
  showSearchIcon = true,
  shortcutKey = '/',
  enableShortcut = true,
  autoFocus = false,
  disabled = false,
  size = 'md',
  className = '',
  ...props
}) => {
  const [internalValue, setInternalValue] = useState(value);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

  // Sync internal value with prop
  useEffect(() => {
    setInternalValue(value);
  }, [value]);

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      if (onSearch) {
        onSearch(internalValue);
      }
    }, debounceMs);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [internalValue, debounceMs, onSearch]);

  // Keyboard shortcut
  useEffect(() => {
    if (!enableShortcut || !shortcutKey) return;

    const handleKeyDown = (e) => {
      // Don't trigger if already focused on an input
      if (
        e.key === shortcutKey &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.metaKey
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [enableShortcut, shortcutKey]);

  const handleChange = useCallback((e) => {
    const newValue = e.target.value;
    setInternalValue(newValue);
    if (onChange) {
      onChange(newValue);
    }
  }, [onChange]);

  const handleClear = useCallback(() => {
    setInternalValue('');
    if (onChange) {
      onChange('');
    }
    if (onSearch) {
      onSearch('');
    }
    inputRef.current?.focus();
  }, [onChange, onSearch]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      if (internalValue) {
        handleClear();
      } else {
        inputRef.current?.blur();
      }
    }
    if (e.key === 'Enter' && onSearch) {
      // Immediate search on Enter
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      onSearch(internalValue);
    }
  };

  const showClear = showClearButton && internalValue && !disabled;
  const showShortcutHint = enableShortcut && shortcutKey && !isFocused && !internalValue;

  return (
    <div 
      className={`search-input-container search-input-${size} ${isFocused ? 'focused' : ''} ${disabled ? 'disabled' : ''} ${className}`}
    >
      {showSearchIcon && (
        <span className="search-input-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
        </span>
      )}
      
      <input
        ref={inputRef}
        type="text"
        value={internalValue}
        onChange={handleChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        autoFocus={autoFocus}
        className="search-input-field"
        aria-label="Search"
        {...props}
      />

      {showShortcutHint && (
        <span className="search-input-shortcut">
          {shortcutKey}
        </span>
      )}

      {showClear && (
        <button
          type="button"
          onClick={handleClear}
          className="search-input-clear"
          aria-label="Clear search"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default SearchInput;
