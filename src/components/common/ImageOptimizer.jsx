// src/components/common/ImageOptimizer.jsx
import React, { useState, useEffect } from 'react';
import { performanceMonitor } from '../../utils/performance';

const ImageOptimizer = ({
  src,
  alt,
  placeholderSrc = '/placeholder.jpg',
  width,
  height,
  className = '',
  lazyLoad = true,
  priority = false,
  onLoad,
  onError,
  ...props
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [imageSrc, setImageSrc] = useState(placeholderSrc);

  useEffect(() => {
    let isMounted = true;
    
    const loadImage = () => {
      if (!src) {
        setHasError(true);
        return;
      }

      const img = new Image();
      
      img.onload = () => {
        if (isMounted) {
          setIsLoaded(true);
          setImageSrc(src);
          if (onLoad) onLoad();
          
          // Performance tracking
          performanceMonitor.end('ImageLoad');
        }
      };
      
      img.onerror = () => {
        if (isMounted) {
          setHasError(true);
          setImageSrc(placeholderSrc);
          if (onError) onError();
        }
      };
      
      // Start performance tracking
      performanceMonitor.start('ImageLoad');
      
      img.src = src;
    };

    // If priority, load immediately
    if (priority) {
      loadImage();
    } else if (lazyLoad && 'IntersectionObserver' in window) {
      // Lazy load with IntersectionObserver
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && isMounted) {
              loadImage();
              observer.unobserve(entry.target);
            }
          });
        },
        {
          rootMargin: '50px',
          threshold: 0.1
        }
      );

      const element = document.getElementById(`image-${src}`);
      if (element) {
        observer.observe(element);
      }

      return () => {
        if (element) observer.unobserve(element);
        isMounted = false;
      };
    } else {
      // Fallback: load after a delay
      const timer = setTimeout(loadImage, 100);
      return () => {
        clearTimeout(timer);
        isMounted = false;
      };
    }

    return () => {
      isMounted = false;
    };
  }, [src, placeholderSrc, priority, lazyLoad, onLoad, onError]);

  // Generate srcset for responsive images
  const generateSrcSet = () => {
    if (!src || hasError) return null;
    
    // Assuming you have different image sizes
    const baseName = src.replace(/\.[^/.]+$/, "");
    const extension = src.split('.').pop();
    
    return `${baseName}-320w.${extension} 320w,
            ${baseName}-640w.${extension} 640w,
            ${baseName}-1024w.${extension} 1024w,
            ${baseName}-1920w.${extension} 1920w`;
  };

  // Generate sizes attribute for responsive images
  const generateSizes = () => {
    if (width) return `${width}px`;
    
    // Default responsive sizes
    return '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw';
  };

  const imageProps = {
    id: `image-${src}`,
    src: imageSrc,
    alt: alt || '',
    className: `${className} ${isLoaded ? 'image-loaded' : 'image-loading'} ${hasError ? 'image-error' : ''}`,
    loading: lazyLoad && !priority ? 'lazy' : 'eager',
    width: width,
    height: height,
    'data-src': src,
    'data-loaded': isLoaded,
    'data-error': hasError,
    ...props
  };

  // Add srcset and sizes if available
  if (src && !hasError) {
    const srcset = generateSrcSet();
    if (srcset) {
      imageProps.srcSet = srcset;
      imageProps.sizes = generateSizes();
    }
  }

  return (
    <div className="image-optimizer-container" style={{ position: 'relative' }}>
      <img {...imageProps} />
      
      {/* Loading overlay */}
      {!isLoaded && !hasError && (
        <div className="image-loading-overlay">
          <div className="spinner-border spinner-border-sm text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}
      
      {/* Error overlay */}
      {hasError && (
        <div className="image-error-overlay">
          <i className="fas fa-image text-muted"></i>
        </div>
      )}
      
      {/* CSS untuk efek loading */}
      <style jsx>{`
        .image-optimizer-container {
          display: inline-block;
          position: relative;
          overflow: hidden;
        }
        
        .image-loading {
          opacity: 0.3;
          filter: blur(5px);
          transition: opacity 0.3s ease, filter 0.3s ease;
        }
        
        .image-loaded {
          opacity: 1;
          filter: blur(0);
          animation: fadeIn 0.3s ease;
        }
        
        .image-error {
          opacity: 0.5;
          filter: grayscale(100%);
        }
        
        .image-loading-overlay {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 1;
        }
        
        .image-error-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(248, 249, 250, 0.8);
          z-index: 1;
        }
        
        @keyframes fadeIn {
          from { opacity: 0.3; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default React.memo(ImageOptimizer);