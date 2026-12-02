// utils/lazyLoader.js
import React, { Suspense, lazy } from 'react';

// Lazy load images
export const LazyImage = ({ src, alt, className, ...props }) => {
  const [loaded, setLoaded] = React.useState(false);

  return (
    <div className={`lazy-image-container ${className || ''}`}>
      {!loaded && (
        <div className="lazy-image-placeholder">
          <div className="spinner-border spinner-border-sm" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}
      <img
        src={src}
        alt={alt}
        className={`lazy-image ${loaded ? 'loaded' : 'loading'}`}
        onLoad={() => setLoaded(true)}
        loading="lazy"
        {...props}
      />
    </div>
  );
};

// Higher Order Component untuk code splitting
export const withLazyLoading = (importFunc, LoadingComponent = null) => {
  const LazyComponent = lazy(importFunc);

  return function WithLazyLoading(props) {
    return (
      <Suspense fallback={LoadingComponent || <div className="text-center py-3">Loading...</div>}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };
};

// Intersection Observer untuk lazy load components
export const useLazyLoad = (ref, options = {}) => {
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(entry.target);
      }
    }, {
      threshold: 0.1,
      rootMargin: '50px',
      ...options
    });

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [ref, options]);

  return isVisible;
};