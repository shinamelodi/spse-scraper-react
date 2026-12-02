// src/utils/imageOptimizer.js
export const optimizeImages = () => {
  // Gunakan webp format, lazy loading images
  return {
    placeholder: 'data:image/svg+xml;base64,...',
    loading: 'lazy'
  };
};