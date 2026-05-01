import React from 'react';
import './Card.css';

const Card = ({ 
  children, 
  className = '', 
  header = null,
  footer = null,
  variant = 'default',
  padding = 'md',
  hoverable = false,
  clickable = false,
  onClick,
  ...props 
}) => {
  const classes = [
    'card',
    `card-${variant}`,
    `card-padding-${padding}`,
    hoverable && 'card-hoverable',
    clickable && 'card-clickable',
    className
  ].filter(Boolean).join(' ');

  const CardWrapper = clickable ? 'button' : 'div';

  return (
    <CardWrapper 
      className={classes} 
      onClick={clickable ? onClick : undefined}
      type={clickable ? 'button' : undefined}
      {...props}
    >
      {header && <div className="card-header">{header}</div>}
      <div className="card-body">{children}</div>
      {footer && <div className="card-footer">{footer}</div>}
    </CardWrapper>
  );
};

// Card subcomponents
export const CardHeader = ({ children, className = '', actions, ...props }) => (
  <div className={`card-header ${className}`} {...props}>
    <div className="card-header-content">{children}</div>
    {actions && <div className="card-header-actions">{actions}</div>}
  </div>
);

export const CardBody = ({ children, className = '', ...props }) => (
  <div className={`card-body ${className}`} {...props}>
    {children}
  </div>
);

export const CardFooter = ({ children, className = '', ...props }) => (
  <div className={`card-footer ${className}`} {...props}>
    {children}
  </div>
);

export const CardTitle = ({ children, className = '', as: Component = 'h3', ...props }) => (
  <Component className={`card-title ${className}`} {...props}>
    {children}
  </Component>
);

export const CardDescription = ({ children, className = '', ...props }) => (
  <p className={`card-description ${className}`} {...props}>
    {children}
  </p>
);

export default Card;