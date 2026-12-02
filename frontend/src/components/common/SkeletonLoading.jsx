// src/components/common/SkeletonLoading.jsx
import React from 'react';

const SkeletonLoading = ({ type = 'table', rows = 5 }) => {
  if (type === 'table') {
    return (
      <div className="results-skeleton">
        <div className="skeleton-table">
          {/* Header Skeleton */}
          <div className="skeleton-table-header">
            {[...Array(6)].map((_, i) => (
              <div key={`header-${i}`} className="skeleton-cell"></div>
            ))}
          </div>
          
          {/* Rows Skeleton */}
          {[...Array(rows)].map((_, rowIndex) => (
            <div key={`row-${rowIndex}`} className="skeleton-table-row">
              {[...Array(6)].map((_, cellIndex) => (
                <div key={`cell-${rowIndex}-${cellIndex}`} className="skeleton-cell"></div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'card') {
    return (
      <div className="card skeleton-card p-3">
        {[...Array(rows)].map((_, i) => (
          <div key={i} className="skeleton-row"></div>
        ))}
      </div>
    );
  }

  return null;
};

export default SkeletonLoading;