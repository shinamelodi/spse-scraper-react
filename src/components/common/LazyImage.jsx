// src/components/common/LazyImage.jsx
import React, { useState } from 'react';
import { Image, Spinner } from 'react-bootstrap';

const LazyImage = ({ src, alt, className, placeholder = null }) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  return (
    <div className="position-relative">
      {!loaded && !error && (
        <div className="d-flex justify-content-center align-items-center bg-light" 
             style={{ minHeight: '100px' }}>
          {placeholder || <Spinner size="sm" />}
        </div>
      )}
      
      <Image
        src={src}
        alt={alt}
        className={`${className} ${loaded ? 'visible' : 'invisible'}`}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
        style={{ transition: 'opacity 0.3s' }}
      />
    </div>
  );
};

export default React.memo(LazyImage);