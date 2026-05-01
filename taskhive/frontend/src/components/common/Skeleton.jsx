import React from 'react';
import './Skeleton.css';

const Skeleton = ({ 
  variant = 'rectangle', 
  width, 
  height, 
  className = '',
  count = 1,
  gap = 'var(--space-sm)'
}) => {
  const getStyles = () => {
    const styles = {};
    
    if (width) styles.width = typeof width === 'number' ? `${width}px` : width;
    if (height) styles.height = typeof height === 'number' ? `${height}px` : height;
    
    return styles;
  };

  const renderSkeleton = (index) => (
    <div
      key={index}
      className={`skeleton skeleton-${variant} ${className}`}
      style={getStyles()}
      aria-hidden="true"
    />
  );

  if (count > 1) {
    return (
      <div className="skeleton-group" style={{ gap }}>
        {Array.from({ length: count }, (_, i) => renderSkeleton(i))}
      </div>
    );
  }

  return renderSkeleton(0);
};

// Preset Skeletons
export const SkeletonText = ({ lines = 3, className = '' }) => (
  <div className={`skeleton-text ${className}`}>
    {Array.from({ length: lines }, (_, i) => (
      <Skeleton 
        key={i} 
        variant="text" 
        width={i === lines - 1 ? '60%' : '100%'}
      />
    ))}
  </div>
);

export const SkeletonAvatar = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 32,
    md: 42,
    lg: 56,
    xl: 80
  };
  
  return (
    <Skeleton 
      variant="circle" 
      width={sizes[size]} 
      height={sizes[size]} 
      className={className}
    />
  );
};

export const SkeletonCard = ({ className = '' }) => (
  <div className={`skeleton-card ${className}`}>
    <div className="skeleton-card-header">
      <SkeletonAvatar size="md" />
      <div className="skeleton-card-header-text">
        <Skeleton variant="text" width="60%" />
        <Skeleton variant="text" width="40%" />
      </div>
    </div>
    <SkeletonText lines={3} />
  </div>
);

export const SkeletonButton = ({ width = 100, height = 40, className = '' }) => (
  <Skeleton 
    variant="rectangle" 
    width={width} 
    height={height} 
    className={`skeleton-button ${className}`}
  />
);

export const SkeletonImage = ({ width = '100%', height = 200, className = '' }) => (
  <Skeleton 
    variant="rectangle" 
    width={width} 
    height={height} 
    className={`skeleton-image ${className}`}
  />
);

export default Skeleton;
