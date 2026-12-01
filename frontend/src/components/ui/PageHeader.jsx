import React from 'react';

/**
 * Shared page header: title + subtitle + optional action.
 * Responsive design for Desktop and Mobile.
 */
export function PageHeader({ icon, title, subtitle, action, maxWidth = 1100 }) {
  return (
    <div className="page-header-wrap" style={{ maxWidth }}>
      <div className="page-header-text">
        <h1 className="page-header-title">
          {icon && <span className="page-header-icon" aria-hidden="true">{icon}</span>}
          <span>{title}</span>
        </h1>
        {subtitle && (
          <p className="page-header-subtitle">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="page-header-action">{action}</div>}
    </div>
  );
}

export default PageHeader;
