import React from 'react';

/**
 * Reusable clean UI primitives
 */

// Button Component
export function Button({ 
  children, 
  variant = 'default', 
  size = 'default', 
  className = '', 
  onClick, 
  disabled, 
  ...props 
}) {
  const baseStyle = 'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]';
  
  const variants = {
    default: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/10',
    secondary: 'bg-stone-100 text-stone-700 hover:bg-stone-200 border border-stone-200',
    outline: 'border border-stone-300 bg-transparent text-stone-700 hover:bg-stone-50',
    ghost: 'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-600/10',
  };

  const sizes = {
    default: 'h-10 px-4 py-2 text-sm',
    sm: 'h-8 rounded-md px-3 text-xs',
    lg: 'h-11 rounded-lg px-8 text-base',
    icon: 'h-10 w-10 p-0',
  };

  const currentVariant = variants[variant] || variants.default;
  const currentSize = sizes[size] || sizes.default;

  return (
    <button
      className={`${baseStyle} ${currentVariant} ${currentSize} ${className}`}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}

// Badge Component (Notification Types or Read status)
export function Badge({ 
  children, 
  variant = 'default', 
  className = '', 
  ...props 
}) {
  const baseStyle = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border transition-colors';
  
  const variants = {
    default: 'border-transparent bg-stone-100 text-stone-800',
    Placement: 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100', // Placement
    Result: 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100', // Result
    Event: 'border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100', // Event
    unread: 'border-emerald-200 bg-emerald-50 text-emerald-700', // Unread mark
    viewed: 'border-stone-200 bg-stone-50 text-stone-500', // Viewed/Read status
  };

  const currentVariant = variants[variant] || variants.default;

  return (
    <span className={`${baseStyle} ${currentVariant} ${className}`} {...props}>
      {children}
    </span>
  );
}

// Spinner component for Loading states
export function Spinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-3',
    lg: 'h-12 w-12 border-4',
  };

  const currentSize = sizes[size] || sizes.md;

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className={`animate-spin rounded-full border-t-emerald-600 border-stone-200 ${currentSize}`}></div>
    </div>
  );
}

// Alert Component for error display
export function Alert({ 
  title, 
  message, 
  variant = 'error', 
  className = '', 
  action 
}) {
  const variants = {
    error: 'bg-rose-50 border-rose-200 text-rose-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    info: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  };

  const currentVariant = variants[variant] || variants.error;

  return (
    <div className={`rounded-xl border p-4 shadow-sm ${currentVariant} ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          {title && <h5 className="font-semibold text-sm leading-tight mb-1">{title}</h5>}
          {message && <p className="text-xs opacity-90 leading-relaxed">{message}</p>}
        </div>
        {action && (
          <div className="flex-shrink-0">
            {action}
          </div>
        )}
      </div>
    </div>
  );
}

// Elegant Card primitive
export function Card({ className = '', children, onClick, ...props }) {
  return (
    <div 
      onClick={onClick}
      className={`bg-white rounded-xl border border-stone-200/80 shadow-sm transition-all duration-300 hover:shadow-md hover:border-stone-300/80 ${onClick ? 'cursor-pointer active:scale-[0.99]' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
