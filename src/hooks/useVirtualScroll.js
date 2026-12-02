// hooks/useVirtualScroll.js
import { useRef, useMemo, useCallback, useState, useEffect } from 'react';

export const useVirtualScroll = (items, itemHeight = 50, overscan = 5) => {
  const containerRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);

  const updateContainerHeight = useCallback(() => {
    if (containerRef.current) {
      setContainerHeight(containerRef.current.clientHeight);
    }
  }, []);

  useEffect(() => {
    updateContainerHeight();
    window.addEventListener('resize', updateContainerHeight);
    return () => window.removeEventListener('resize', updateContainerHeight);
  }, [updateContainerHeight]);

  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
  }, []);

  const virtualItems = useMemo(() => {
    const startIndex = Math.floor(scrollTop / itemHeight);
    const endIndex = Math.min(
      items.length - 1,
      Math.floor((scrollTop + containerHeight) / itemHeight)
    );

    const start = Math.max(0, startIndex - overscan);
    const end = Math.min(items.length - 1, endIndex + overscan);

    return {
      start,
      end,
      items: items.slice(start, end + 1),
      totalHeight: items.length * itemHeight,
      offsetY: start * itemHeight
    };
  }, [items, scrollTop, containerHeight, itemHeight, overscan]);

  return {
    containerRef,
    handleScroll,
    virtualItems,
    updateContainerHeight
  };
};

// Component untuk Virtual Table
export const VirtualTable = ({ data, renderRow, itemHeight = 50, className = '' }) => {
  const { containerRef, handleScroll, virtualItems } = useVirtualScroll(data, itemHeight);

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      style={{ height: '500px', overflow: 'auto' }}
      className={`virtual-table-container ${className}`}
    >
      <div style={{ height: `${virtualItems.totalHeight}px`, position: 'relative' }}>
        <div style={{ transform: `translateY(${virtualItems.offsetY}px)` }}>
          {virtualItems.items.map((item, index) => (
            <div key={index} style={{ height: `${itemHeight}px` }}>
              {renderRow(item, virtualItems.start + index)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};