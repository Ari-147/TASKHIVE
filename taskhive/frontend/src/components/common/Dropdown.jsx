import React, { useState, useRef, useEffect, useCallback } from 'react';
import './Dropdown.css';

const Dropdown = ({
  trigger,
  items = [],
  align = 'left',
  width = 'auto',
  className = '',
  onSelect,
  closeOnSelect = true,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const dropdownRef = useRef(null);
  const menuRef = useRef(null);
  const itemRefs = useRef([]);

  // Filter out dividers for keyboard navigation
  const navigableItems = items.filter(item => item.type !== 'divider' && !item.disabled);

  const openDropdown = useCallback(() => {
    if (!disabled) {
      setIsOpen(true);
      setFocusedIndex(-1);
    }
  }, [disabled]);

  const closeDropdown = useCallback(() => {
    setIsOpen(false);
    setFocusedIndex(-1);
  }, []);

  const toggleDropdown = useCallback(() => {
    if (isOpen) {
      closeDropdown();
    } else {
      openDropdown();
    }
  }, [isOpen, openDropdown, closeDropdown]);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        closeDropdown();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen, closeDropdown]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((event) => {
    if (!isOpen) {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
        event.preventDefault();
        openDropdown();
      }
      return;
    }

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        closeDropdown();
        break;
      case 'ArrowDown':
        event.preventDefault();
        setFocusedIndex(prev => {
          const next = prev < navigableItems.length - 1 ? prev + 1 : 0;
          return next;
        });
        break;
      case 'ArrowUp':
        event.preventDefault();
        setFocusedIndex(prev => {
          const next = prev > 0 ? prev - 1 : navigableItems.length - 1;
          return next;
        });
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (focusedIndex >= 0 && focusedIndex < navigableItems.length) {
          handleItemClick(navigableItems[focusedIndex]);
        }
        break;
      case 'Tab':
        closeDropdown();
        break;
      case 'Home':
        event.preventDefault();
        setFocusedIndex(0);
        break;
      case 'End':
        event.preventDefault();
        setFocusedIndex(navigableItems.length - 1);
        break;
      default:
        // Type-ahead search
        const char = event.key.toLowerCase();
        if (char.length === 1) {
          const matchIndex = navigableItems.findIndex(
            (item, idx) => 
              idx > focusedIndex && 
              item.label?.toLowerCase().startsWith(char)
          );
          if (matchIndex !== -1) {
            setFocusedIndex(matchIndex);
          } else {
            // Wrap around search
            const wrapIndex = navigableItems.findIndex(
              item => item.label?.toLowerCase().startsWith(char)
            );
            if (wrapIndex !== -1) {
              setFocusedIndex(wrapIndex);
            }
          }
        }
        break;
    }
  }, [isOpen, focusedIndex, navigableItems, openDropdown, closeDropdown]);

  // Focus management
  useEffect(() => {
    if (isOpen && focusedIndex >= 0 && itemRefs.current[focusedIndex]) {
      itemRefs.current[focusedIndex].focus();
    }
  }, [focusedIndex, isOpen]);

  const handleItemClick = (item) => {
    if (item.disabled) return;
    
    if (item.onClick) {
      item.onClick(item);
    }
    if (onSelect) {
      onSelect(item);
    }
    if (closeOnSelect) {
      closeDropdown();
    }
  };

  const renderItem = (item, index) => {
    if (item.type === 'divider') {
      return <div key={`divider-${index}`} className="dropdown-divider" />;
    }

    if (item.type === 'header') {
      return (
        <div key={`header-${index}`} className="dropdown-header">
          {item.label}
        </div>
      );
    }

    const navigableIndex = navigableItems.indexOf(item);
    const isFocused = navigableIndex === focusedIndex;

    return (
      <button
        key={item.id || item.label || index}
        ref={el => itemRefs.current[navigableIndex] = el}
        className={`dropdown-item ${item.variant ? `dropdown-item-${item.variant}` : ''} ${isFocused ? 'focused' : ''} ${item.disabled ? 'disabled' : ''}`}
        onClick={() => handleItemClick(item)}
        disabled={item.disabled}
        role="menuitem"
        tabIndex={isFocused ? 0 : -1}
      >
        {item.icon && <span className="dropdown-item-icon">{item.icon}</span>}
        <span className="dropdown-item-label">{item.label}</span>
        {item.shortcut && <span className="dropdown-item-shortcut">{item.shortcut}</span>}
        {item.badge && <span className="dropdown-item-badge">{item.badge}</span>}
      </button>
    );
  };

  return (
    <div 
      ref={dropdownRef} 
      className={`dropdown-container ${className}`}
      onKeyDown={handleKeyDown}
    >
      <div 
        className={`dropdown-trigger ${disabled ? 'disabled' : ''}`}
        onClick={toggleDropdown}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        {trigger}
      </div>
      
      {isOpen && (
        <div 
          ref={menuRef}
          className={`dropdown-menu dropdown-align-${align}`}
          style={{ width: width !== 'auto' ? width : undefined }}
          role="menu"
          aria-orientation="vertical"
        >
          {items.map(renderItem)}
        </div>
      )}
    </div>
  );
};

// Dropdown with search
export const SearchableDropdown = ({
  trigger,
  items = [],
  searchPlaceholder = 'Search...',
  onSelect,
  emptyMessage = 'No results found',
  ...props
}) => {
  const [search, setSearch] = useState('');
  
  const filteredItems = items.filter(item => {
    if (item.type === 'divider' || item.type === 'header') return true;
    return item.label?.toLowerCase().includes(search.toLowerCase());
  });

  const searchInput = (
    <div className="dropdown-search">
      <input
        type="text"
        placeholder={searchPlaceholder}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="dropdown-search-input"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );

  const itemsWithSearch = [
    { type: 'custom', render: () => searchInput },
    { type: 'divider' },
    ...filteredItems,
    ...(filteredItems.filter(i => i.type !== 'divider' && i.type !== 'header').length === 0 
      ? [{ type: 'header', label: emptyMessage }] 
      : [])
  ];

  return (
    <Dropdown
      trigger={trigger}
      items={itemsWithSearch}
      onSelect={onSelect}
      {...props}
    />
  );
};

export default Dropdown;
