import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Button from '../common/Button';
import ProgressBar from '../common/ProgressBar';
import './WelcomeTour.css';

const WelcomeTour = ({
  steps = [],
  isOpen = false,
  onClose,
  onComplete,
  showSkip = true,
  showProgress = true,
  className = ''
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [targetRect, setTargetRect] = useState(null);

  const step = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;
  const progress = ((currentStep + 1) / steps.length) * 100;

  useEffect(() => {
    if (!isOpen || !step?.target) {
      setTargetRect(null);
      return;
    }

    const updateTargetPosition = () => {
      const element = document.querySelector(step.target);
      if (element) {
        const rect = element.getBoundingClientRect();
        setTargetRect({
          top: rect.top + window.scrollY,
          left: rect.left + window.scrollX,
          width: rect.width,
          height: rect.height
        });

        // Scroll element into view if needed
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };

    updateTargetPosition();
    window.addEventListener('resize', updateTargetPosition);
    window.addEventListener('scroll', updateTargetPosition);

    return () => {
      window.removeEventListener('resize', updateTargetPosition);
      window.removeEventListener('scroll', updateTargetPosition);
    };
  }, [isOpen, step]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      setCurrentStep(0);
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleNext = () => {
    if (isLastStep) {
      onComplete?.();
      onClose?.();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSkip = () => {
    onClose?.();
  };

  const handleStepClick = (index) => {
    setCurrentStep(index);
  };

  if (!isOpen || !step) return null;

  const getTooltipPosition = () => {
    // Center the tooltip if no target or target not found
    if (!targetRect) {
      return { 
        top: '50%', 
        left: '50%', 
        transform: 'translate(-50%, -50%)',
        position: 'fixed'
      };
    }

    const position = step.position || 'bottom';
    const offset = 16;
    const tooltipWidth = 320;
    const tooltipHeight = 200;

    let style = { position: 'absolute' };

    switch (position) {
      case 'top':
        style = {
          top: targetRect.top - tooltipHeight - offset,
          left: targetRect.left + targetRect.width / 2 - tooltipWidth / 2
        };
        break;
      case 'bottom':
        style = {
          top: targetRect.top + targetRect.height + offset,
          left: targetRect.left + targetRect.width / 2 - tooltipWidth / 2
        };
        break;
      case 'left':
        style = {
          top: targetRect.top + targetRect.height / 2 - tooltipHeight / 2,
          left: targetRect.left - tooltipWidth - offset
        };
        break;
      case 'right':
        style = {
          top: targetRect.top + targetRect.height / 2 - tooltipHeight / 2,
          left: targetRect.left + targetRect.width + offset
        };
        break;
      default:
        style = {
          top: targetRect.top + targetRect.height + offset,
          left: targetRect.left + targetRect.width / 2 - tooltipWidth / 2
        };
    }

    // Keep tooltip within viewport
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    if (style.left < 16) style.left = 16;
    if (style.left + tooltipWidth > viewportWidth - 16) {
      style.left = viewportWidth - tooltipWidth - 16;
    }
    if (style.top < 16) style.top = 16;
    if (style.top + tooltipHeight > viewportHeight - 16) {
      style.top = viewportHeight - tooltipHeight - 16;
    }

    return style;
  };

  return createPortal(
    <div className={`welcome-tour ${className}`}>
      {/* Overlay */}
      <div className="tour-overlay" />

      {/* Spotlight */}
      {targetRect && (
        <div 
          className="tour-spotlight"
          style={{
            top: targetRect.top - 8,
            left: targetRect.left - 8,
            width: targetRect.width + 16,
            height: targetRect.height + 16
          }}
        />
      )}

      {/* Tooltip */}
      <div 
        className={`tour-tooltip tour-tooltip-${step.position || 'bottom'}`}
        style={getTooltipPosition()}
      >
        {/* Header */}
        <div className="tour-tooltip-header">
          {step.icon && <div className="tour-step-icon">{step.icon}</div>}
          <div className="tour-step-info">
            <span className="tour-step-count">
              Step {currentStep + 1} of {steps.length}
            </span>
            <h3 className="tour-step-title">{step.title}</h3>
          </div>
          {showSkip && (
            <button className="tour-close" onClick={handleSkip} aria-label="Skip tour">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>

        {/* Content */}
        <div className="tour-tooltip-content">
          <p>{step.content}</p>
          {step.image && (
            <img src={step.image} alt="" className="tour-step-image" />
          )}
        </div>

        {/* Progress */}
        {showProgress && (
          <div className="tour-progress">
            <ProgressBar value={progress} size="sm" showLabel={false} />
          </div>
        )}

        {/* Step indicators */}
        <div className="tour-steps">
          {steps.map((_, index) => (
            <button
              key={index}
              className={`tour-step-dot ${index === currentStep ? 'active' : ''} ${index < currentStep ? 'completed' : ''}`}
              onClick={() => handleStepClick(index)}
              aria-label={`Go to step ${index + 1}`}
            />
          ))}
        </div>

        {/* Actions */}
        <div className="tour-tooltip-actions">
          {currentStep > 0 && (
            <Button variant="ghost" size="sm" onClick={handlePrev}>
              Previous
            </Button>
          )}
          <Button variant="primary" size="sm" onClick={handleNext}>
            {isLastStep ? 'Get Started' : 'Next'}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
};

// Default welcome steps for TaskHive
export const defaultWelcomeTour = [
  {
    target: '.dashboard-header',
    title: 'Welcome to TaskHive! 🎉',
    content: 'Your intelligent task management platform. Let\'s take a quick tour to get you started.',
    position: 'bottom',
    icon: '👋'
  },
  {
    target: '.dashboard-stats',
    title: 'Your Statistics',
    content: 'Get a quick overview of your tasks - see completed, in progress, and overdue items at a glance.',
    position: 'bottom',
    icon: '📊'
  },
  {
    target: '.dashboard-tabs',
    title: 'Navigation Tabs',
    content: 'Switch between your Tasks list, Calendar view, and Chat with your admin using these tabs.',
    position: 'bottom',
    icon: '🗂️'
  },
  {
    target: '.tab-content',
    title: 'Your Tasks',
    content: 'View and manage all your assigned tasks here. Update status, check deadlines, and track your progress.',
    position: 'top',
    icon: '✅'
  },
  {
    target: '.completion-widget',
    title: 'Completion Rate',
    content: 'Track your overall progress. Aim for 100% to stay on top of your work!',
    position: 'bottom',
    icon: '🎯'
  }
];

export default WelcomeTour;
