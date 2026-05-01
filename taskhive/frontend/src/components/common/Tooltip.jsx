import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import './Tooltip.css';

const Tooltip = ({
  children,
  content,
  position = 'top',
  delay = 200,
  offset = 8,
  disabled = false,
  interactive = false,
  maxWidth = 250,
  className = '',
  ...props
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const [actualPosition, setActualPosition] = useState(position);
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const timeoutRef = useRef(null);

  const calculatePosition = useCallback(() => {
    if (!triggerRef.current || !tooltipRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    const scrollY = window.scrollY;
    const scrollX = window.scrollX;

    let newPosition = position;
    let top = 0;
    let left = 0;

    // Calculate initial position
    const positions = {
      top: {
        top: triggerRect.top + scrollY - tooltipRect.height - offset,
        left: triggerRect.left + scrollX + (triggerRect.width - tooltipRect.width) / 2
      },
      bottom: {
        top: triggerRect.bottom + scrollY + offset,
        left: triggerRect.left + scrollX + (triggerRect.width - tooltipRect.width) / 2
      },
      left: {
        top: triggerRect.top + scrollY + (triggerRect.height - tooltipRect.height) / 2,
        left: triggerRect.left + scrollX - tooltipRect.width - offset
      },
      right: {
        top: triggerRect.top + scrollY + (triggerRect.height - tooltipRect.height) / 2,
        left: triggerRect.right + scrollX + offset
      }
    };

    // Get initial coordinates
    ({ top, left } = positions[position]);

    // Check boundaries and flip if needed
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Flip vertical
    if (position === 'top' && triggerRect.top - tooltipRect.height - offset < 0) {
      newPosition = 'bottom';
      ({ top, left } = positions.bottom);
    } else if (position === 'bottom' && triggerRect.bottom + tooltipRect.height + offset > viewportHeight) {
      newPosition = 'top';
      ({ top, left } = positions.top);
    }

    // Flip horizontal
    if (position === 'left' && triggerRect.left - tooltipRect.width - offset < 0) {
      newPosition = 'right';
      ({ top, left } = positions.right);
    } else if (position === 'right' && triggerRect.right + tooltipRect.width + offset > viewportWidth) {
      newPosition = 'left';
      ({ top, left } = positions.left);
    }

    // Keep tooltip within viewport bounds (horizontal)
    if (left < 8) left = 8;
    if (left + tooltipRect.width > viewportWidth - 8) {
      left = viewportWidth - tooltipRect.width - 8;
    }

    setCoords({ top, left });
    setActualPosition(newPosition);
  }, [position, offset]);

  const showTooltip = useCallback(() => {
    if (disabled || !content) return;
    
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
    }, delay);
  }, [disabled, content, delay]);

  const hideTooltip = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  }, []);

  useEffect(() => {
    if (isVisible) {
      calculatePosition();
    }
  }, [isVisible, calculatePosition]);

  useEffect(() => {
    if (isVisible) {
      window.addEventListener('scroll', calculatePosition, true);
      window.addEventListener('resize', calculatePosition);
      
      return () => {
        window.removeEventListener('scroll', calculatePosition, true);
        window.removeEventListener('resize', calculatePosition);
      };
    }
  }, [isVisible, calculatePosition]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleMouseEnter = () => showTooltip();
  const handleMouseLeave = () => {
    if (!interactive) {
      hideTooltip();
    }
  };
  const handleFocus = () => showTooltip();
  const handleBlur = () => hideTooltip();

  const tooltipElement = isVisible && content && (
    <div
      ref={tooltipRef}
      className={`tooltip tooltip-${actualPosition} ${className}`}
      style={{
        top: `${coords.top}px`,
        left: `${coords.left}px`,
        maxWidth: `${maxWidth}px`
      }}
      role="tooltip"
      onMouseEnter={interactive ? () => {} : undefined}
      onMouseLeave={interactive ? hideTooltip : undefined}
      {...props}
    >
      <div className="tooltip-content">
        {content}
      </div>
      <div className="tooltip-arrow" />
    </div>
  );

  return (
    <>
      <div
        ref={triggerRef}
        className="tooltip-trigger"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        aria-describedby={isVisible ? 'tooltip' : undefined}
      >
        {children}
      </div>
      {createPortal(tooltipElement, document.body)}
    </>
  );
};

// Shorthand components for common positions
export const TooltipTop = (props) => <Tooltip {...props} position="top" />;
export const TooltipBottom = (props) => <Tooltip {...props} position="bottom" />;
export const TooltipLeft = (props) => <Tooltip {...props} position="left" />;
export const TooltipRight = (props) => <Tooltip {...props} position="right" />;

export default Tooltip;
