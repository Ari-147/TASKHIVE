import React, { useState, useRef, useEffect } from 'react';
import './Tabs.css';

const Tabs = ({
  tabs = [],
  activeTab,
  onChange,
  variant = 'default',
  size = 'md',
  fullWidth = false,
  className = '',
}) => {
  const [internalActiveTab, setInternalActiveTab] = useState(activeTab || tabs[0]?.id);
  const [indicatorStyle, setIndicatorStyle] = useState({});
  const tabsRef = useRef(null);
  const tabRefs = useRef([]);

  const currentTab = activeTab !== undefined ? activeTab : internalActiveTab;

  // Update indicator position
  useEffect(() => {
    const activeIndex = tabs.findIndex(tab => tab.id === currentTab);
    if (activeIndex !== -1 && tabRefs.current[activeIndex] && variant === 'default') {
      const activeTabElement = tabRefs.current[activeIndex];
      setIndicatorStyle({
        left: activeTabElement.offsetLeft,
        width: activeTabElement.offsetWidth,
      });
    }
  }, [currentTab, tabs, variant]);

  const handleTabClick = (tab) => {
    if (tab.disabled) return;
    
    if (activeTab === undefined) {
      setInternalActiveTab(tab.id);
    }
    if (onChange) {
      onChange(tab.id);
    }
  };

  const handleKeyDown = (e, index) => {
    const enabledTabs = tabs.filter(t => !t.disabled);
    const currentEnabledIndex = enabledTabs.findIndex(t => t.id === tabs[index].id);
    
    let nextIndex;
    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        nextIndex = currentEnabledIndex > 0 ? currentEnabledIndex - 1 : enabledTabs.length - 1;
        handleTabClick(enabledTabs[nextIndex]);
        const prevTabIndex = tabs.findIndex(t => t.id === enabledTabs[nextIndex].id);
        tabRefs.current[prevTabIndex]?.focus();
        break;
      case 'ArrowRight':
        e.preventDefault();
        nextIndex = currentEnabledIndex < enabledTabs.length - 1 ? currentEnabledIndex + 1 : 0;
        handleTabClick(enabledTabs[nextIndex]);
        const nextTabIndex = tabs.findIndex(t => t.id === enabledTabs[nextIndex].id);
        tabRefs.current[nextTabIndex]?.focus();
        break;
      case 'Home':
        e.preventDefault();
        handleTabClick(enabledTabs[0]);
        const firstTabIndex = tabs.findIndex(t => t.id === enabledTabs[0].id);
        tabRefs.current[firstTabIndex]?.focus();
        break;
      case 'End':
        e.preventDefault();
        handleTabClick(enabledTabs[enabledTabs.length - 1]);
        const lastTabIndex = tabs.findIndex(t => t.id === enabledTabs[enabledTabs.length - 1].id);
        tabRefs.current[lastTabIndex]?.focus();
        break;
    }
  };

  return (
    <div 
      ref={tabsRef}
      className={`tabs-container tabs-${variant} tabs-${size} ${fullWidth ? 'tabs-full-width' : ''} ${className}`}
      role="tablist"
    >
      {tabs.map((tab, index) => (
        <button
          key={tab.id}
          ref={el => tabRefs.current[index] = el}
          className={`tab-item ${currentTab === tab.id ? 'active' : ''} ${tab.disabled ? 'disabled' : ''}`}
          onClick={() => handleTabClick(tab)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          role="tab"
          aria-selected={currentTab === tab.id}
          aria-disabled={tab.disabled}
          tabIndex={currentTab === tab.id ? 0 : -1}
        >
          {tab.icon && <span className="tab-icon">{tab.icon}</span>}
          <span className="tab-label">{tab.label}</span>
          {tab.badge !== undefined && (
            <span className="tab-badge">{tab.badge}</span>
          )}
        </button>
      ))}
      
      {variant === 'default' && (
        <div 
          className="tabs-indicator" 
          style={indicatorStyle}
        />
      )}
    </div>
  );
};

// Tab Panel component for content
export const TabPanel = ({ 
  children, 
  value, 
  activeValue, 
  className = '',
  keepMounted = false,
}) => {
  const isActive = value === activeValue;
  
  if (!isActive && !keepMounted) {
    return null;
  }

  return (
    <div 
      role="tabpanel"
      className={`tab-panel ${isActive ? 'active' : ''} ${className}`}
      hidden={!isActive}
    >
      {children}
    </div>
  );
};

export default Tabs;
